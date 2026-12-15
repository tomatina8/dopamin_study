
function createScopedKv(rawKv, prefix) {
  if (!rawKv) return null;
  const p = `${prefix}:`;
  return {
    get: (k, opt) => rawKv.get(p + k, opt),
    put: (k, v, opt) => rawKv.put(p + k, v, opt),
    delete: (k) => rawKv.delete(p + k),
    list: async (opts = {}) => {
      const res = await rawKv.list({ ...opts, prefix: p + (opts.prefix || '') });
      return {
        ...res,
        keys: (res.keys || []).map((item) => ({
          ...item,
          name: item.name.startsWith(p) ? item.name.slice(p.length) : item.name
        }))
      };
    }
  };
}

/* Cloudflare Pages Functions: ドパタン Web Push (VAPID / RFC 8291 aes128gcm) 購読管理 & テスト配信 API (/api/push)
 *
 * 必要な環境変数（Cloudflare Pages Settings -> Environment variables）:
 *   - VAPID_PUBLIC_KEY  : Base64URL 65バイト非圧縮 P-256 公開鍵
 *   - VAPID_PRIVATE_KEY : Base64URL 32バイト P-256 秘密鍵
 *   - VAPID_SUBJECT     : 任意（例: mailto:admin@example.com）
 *
 * 必要な KV Namespace バインディング（Settings -> Functions -> KV namespace bindings）:
 *   - DOPATAN_PUSH（未設定時は DOPATAN_PRESENCE を自動利用）
 */

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...CORS_HEADERS
    }
  });
}

function getKv(env) {
  return (env && (env.DOPATAN_PUSH || env.DOPATAN_PRESENCE)) || null;
}

function b64urlToBytes(str) {
  const clean = String(str || '').replace(/-/g, '+').replace(/_/g, '/');
  const pad = '='.repeat((4 - (clean.length % 4)) % 4);
  const bin = atob(clean + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function bytesToB64url(bytes) {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let bin = '';
  for (let i = 0; i < u8.length; i++) bin += String.fromCharCode(u8[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function concatBytes(...arrays) {
  let total = 0;
  for (const a of arrays) total += a.length;
  const out = new Uint8Array(total);
  let offset = 0;
  for (const a of arrays) {
    out.set(a, offset);
    offset += a.length;
  }
  return out;
}

async function createVapidJwt(endpoint, publicKeyB64, privateKeyB64, subject) {
  const origin = new URL(endpoint).origin;
  const pubBytes = b64urlToBytes(publicKeyB64);
  if (pubBytes.length !== 65 || pubBytes[0] !== 0x04) {
    throw new Error('Invalid VAPID_PUBLIC_KEY format');
  }
  const x = bytesToB64url(pubBytes.slice(1, 33));
  const y = bytesToB64url(pubBytes.slice(33, 65));
  const jwk = { kty: 'EC', crv: 'P-256', x, y, d: privateKeyB64 };

  const signingKey = await crypto.subtle.importKey(
    'jwk',
    jwk,
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign']
  );

  const enc = new TextEncoder();
  const header = bytesToB64url(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const exp = Math.floor(Date.now() / 1000) + 12 * 3600;
  const payload = bytesToB64url(enc.encode(JSON.stringify({
    aud: origin,
    exp,
    sub: subject || 'mailto:admin@dopatan.local'
  })));
  const unsigned = `${header}.${payload}`;
  const sigBuf = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    signingKey,
    enc.encode(unsigned)
  );
  return `${unsigned}.${bytesToB64url(new Uint8Array(sigBuf))}`;
}

async function encryptWebPushPayload(subscription, payloadJson) {
  const uaPubBytes = b64urlToBytes(subscription.keys && subscription.keys.p256dh);
  const authBytes = b64urlToBytes(subscription.keys && subscription.keys.auth);
  if (uaPubBytes.length !== 65 || authBytes.length !== 16) {
    throw new Error('Invalid subscription keys');
  }

  const uaPubKey = await crypto.subtle.importKey(
    'raw',
    uaPubBytes,
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    []
  );

  const asKeyPair = await crypto.subtle.generateKey(
    { name: 'ECDH', namedCurve: 'P-256' },
    true,
    ['deriveBits']
  );
  const asPubBytes = new Uint8Array(await crypto.subtle.exportKey('raw', asKeyPair.publicKey));
  const ecdhSecret = new Uint8Array(await crypto.subtle.deriveBits(
    { name: 'ECDH', public: uaPubKey },
    asKeyPair.privateKey,
    256
  ));

  const enc = new TextEncoder();
  const keyInfo = concatBytes(enc.encode('WebPush: info\0'), uaPubBytes, asPubBytes);
  const ecdhKey = await crypto.subtle.importKey('raw', ecdhSecret, 'HKDF', false, ['deriveBits']);
  const ikm = new Uint8Array(await crypto.subtle.deriveBits(
    { name: 'HKDF', hash: 'SHA-256', salt: authBytes, info: keyInfo },
    ecdhKey,
    256
  ));

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const ikmKey = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  const cekBytes = new Uint8Array(await crypto.subtle.deriveBits(
    { name: 'HKDF', hash: 'SHA-256', salt, info: enc.encode('Content-Encoding: aes128gcm\0') },
    ikmKey,
    128
  ));
  const nonceBytes = new Uint8Array(await crypto.subtle.deriveBits(
    { name: 'HKDF', hash: 'SHA-256', salt, info: enc.encode('Content-Encoding: nonce\0') },
    ikmKey,
    96
  ));

  const cek = await crypto.subtle.importKey('raw', cekBytes, { name: 'AES-GCM' }, false, ['encrypt']);
  const plainBytes = enc.encode(typeof payloadJson === 'string' ? payloadJson : JSON.stringify(payloadJson));
  const padded = concatBytes(plainBytes, new Uint8Array([0x02]));
  const ciphertext = new Uint8Array(await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: nonceBytes },
    cek,
    padded
  ));

  const rsBytes = new Uint8Array(4);
  new DataView(rsBytes.buffer).setUint32(0, 4096, false);
  const header = concatBytes(salt, rsBytes, new Uint8Array([asPubBytes.length]), asPubBytes);
  return concatBytes(header, ciphertext);
}

export async function sendWebPush(subscription, payloadObj, env) {
  const pub = env && env.VAPID_PUBLIC_KEY;
  const priv = env && env.VAPID_PRIVATE_KEY;
  const sub = (env && env.VAPID_SUBJECT) || 'mailto:admin@dopatan.local';
  if (!pub || !priv) {
    return { ok: false, status: 500, error: 'VAPID keys not configured' };
  }
  const jwt = await createVapidJwt(subscription.endpoint, pub, priv, sub);
  const body = await encryptWebPushPayload(subscription, payloadObj);
  const resp = await fetch(subscription.endpoint, {
    method: 'POST',
    headers: {
      'Authorization': `vapid t=${jwt}, k=${pub}`,
      'Content-Encoding': 'aes128gcm',
      'Content-Type': 'application/octet-stream',
      'TTL': '86400',
      'Urgency': 'normal'
    },
    body
  });
  return { ok: resp.ok, status: resp.status };
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestGet(context) {
  const { env } = context;
  const kv = getKv(env) || createScopedKv(env.DOPABEN_KV, 'dopatan:push');
  const pub = env && env.VAPID_PUBLIC_KEY ? String(env.VAPID_PUBLIC_KEY).trim() : '';
  const priv = env && env.VAPID_PRIVATE_KEY ? String(env.VAPID_PRIVATE_KEY).trim() : '';
  const configured = Boolean(kv && pub && priv);
  return jsonResponse({
    ok: true,
    configured,
    hasKv: Boolean(kv),
    vapidPublicKey: configured ? pub : null
  });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  let body = {};
  try {
    const text = await request.text();
    body = text ? JSON.parse(text) : {};
  } catch (e) {
    return jsonResponse({ ok: false, error: 'Invalid JSON' }, 400);
  }

  const kv = getKv(env) || createScopedKv(env.DOPABEN_KV, 'dopatan:push');
  if (!kv) {
    return jsonResponse({ ok: false, configured: false, error: 'KV namespace not bound (DOPATAN_PUSH or DOPATAN_PRESENCE)' }, 503);
  }

  const deviceId = String(body.deviceId || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  if (!deviceId) {
    return jsonResponse({ ok: false, error: 'Missing deviceId' }, 400);
  }
  const key = `push:${deviceId}`;

  if (body.action === 'unsubscribe') {
    await kv.delete(key);
    return jsonResponse({ ok: true, unsubscribed: true });
  }

  if (body.action === 'subscribe') {
    const sub = body.subscription;
    if (!sub || !sub.endpoint || !sub.keys || !sub.keys.p256dh || !sub.keys.auth) {
      return jsonResponse({ ok: false, error: 'Invalid subscription' }, 400);
    }
    const existingRaw = await kv.get(key);
    let existing = {};
    try { if (existingRaw) existing = JSON.parse(existingRaw); } catch (e) {}

    const notifyTime = typeof body.notifyTime === 'string' && /^\d{2}:\d{2}$/.test(body.notifyTime)
      ? body.notifyTime
      : (existing.notifyTime || '20:00');
    const tzOffsetMin = Number.isFinite(Number(body.tzOffsetMin)) ? Number(body.tzOffsetMin) : -540;
    const lastCompletedDate = typeof body.lastCompletedDate === 'string' ? body.lastCompletedDate.slice(0, 10) : (existing.lastCompletedDate || '');
    const streak = Number.isFinite(Number(body.streak)) ? Math.max(0, Math.floor(Number(body.streak))) : (existing.streak || 0);
    const timeChanged = existing.notifyTime && existing.notifyTime !== notifyTime;

    const record = {
      deviceId,
      subscription: {
        endpoint: String(sub.endpoint),
        keys: {
          p256dh: String(sub.keys.p256dh),
          auth: String(sub.keys.auth)
        }
      },
      enabled: true,
      notifyTime,
      tzOffsetMin,
      lastCompletedDate,
      streak,
      lastNotifiedDate: timeChanged ? '' : (existing.lastNotifiedDate || ''),
      updatedAt: Date.now()
    };
    await kv.put(key, JSON.stringify(record));
    return jsonResponse({ ok: true, subscribed: true, notifyTime });
  }

  if (body.action === 'sync') {
    const existingRaw = await kv.get(key);
    if (!existingRaw) {
      return jsonResponse({ ok: true, synced: false, reason: 'not_subscribed' });
    }
    let record = {};
    try { record = JSON.parse(existingRaw); } catch (e) {
      return jsonResponse({ ok: false, error: 'Corrupt record' }, 500);
    }
    if (typeof body.notifyTime === 'string' && /^\d{2}:\d{2}$/.test(body.notifyTime)) {
      if (record.notifyTime !== body.notifyTime) {
        record.lastNotifiedDate = '';
      }
      record.notifyTime = body.notifyTime;
    }
    if (Number.isFinite(Number(body.tzOffsetMin))) {
      record.tzOffsetMin = Number(body.tzOffsetMin);
    }
    if (typeof body.lastCompletedDate === 'string') {
      record.lastCompletedDate = body.lastCompletedDate.slice(0, 10);
    }
    if (Number.isFinite(Number(body.streak))) {
      record.streak = Math.max(0, Math.floor(Number(body.streak)));
    }
    if (typeof body.enabled === 'boolean') {
      record.enabled = body.enabled;
    }
    record.updatedAt = Date.now();
    await kv.put(key, JSON.stringify(record));
    return jsonResponse({ ok: true, synced: true });
  }

  if (body.action === 'test') {
    const existingRaw = await kv.get(key);
    if (!existingRaw) {
      return jsonResponse({ ok: false, error: 'Subscription not found' }, 404);
    }
    const record = JSON.parse(existingRaw);
    const res = await sendWebPush(record.subscription, {
      title: 'ドパタン｜バックグラウンドテスト通知',
      body: `設定時刻（${record.notifyTime || '20:00'}）に「今日の10問」が未実施なら、アプリを閉じていてもこのようにお知らせします。`,
      tag: 'dopatan-daily10-test',
      url: '/dopatan/'
    }, env);
    if (res.status === 404 || res.status === 410) {
      await kv.delete(key);
    }
    return jsonResponse({ ok: res.ok, pushStatus: res.status }, res.ok ? 200 : 502);
  }

  return jsonResponse({ ok: false, error: 'Unknown action' }, 400);
}