/**
 * ドパシャカイ (DOPASHAKAI) - ゼロ依存 Web Push 送信ユーティリティ
 * RFC 8292 (VAPID / ES256 JWT) & RFC 8291 (aes128gcm ペイロード暗号化)
 * Cloudflare Workers / Pages Functions / Node.js 18+ の標準 Web Crypto API のみで動作
 */

export function base64UrlEncode(input) {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function base64UrlDecode(str) {
  const clean = String(str || '').replace(/-/g, '+').replace(/_/g, '/');
  const pad = '='.repeat((4 - (clean.length % 4)) % 4);
  const binary = atob(clean + pad);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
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

async function hmacSha256(keyBytes, dataBytes) {
  const key = await crypto.subtle.importKey(
    'raw',
    keyBytes,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, dataBytes);
  return new Uint8Array(sig);
}

/**
 * RFC 5869 HKDF-SHA256 (extract + single-block expand, length <= 32)
 */
async function hkdfSha256(salt, ikm, info, length) {
  const prk = await hmacSha256(salt, ikm);
  const t1 = await hmacSha256(prk, concatBytes(info, new Uint8Array([1])));
  return t1.slice(0, length);
}

/**
 * VAPID ES256 JWT を生成 (RFC 8292)
 */
export async function createVapidAuthHeader(endpoint, vapidPublicKey, vapidPrivateKey, subject) {
  const pubBytes = base64UrlDecode(vapidPublicKey);
  const privBytes = base64UrlDecode(vapidPrivateKey);
  if (pubBytes.length !== 65 || pubBytes[0] !== 4) {
    throw new Error('Invalid VAPID public key (expected 65-byte uncompressed P-256 point)');
  }
  if (privBytes.length !== 32) {
    throw new Error('Invalid VAPID private key (expected 32-byte raw P-256 scalar)');
  }

  const x = base64UrlEncode(pubBytes.slice(1, 33));
  const y = base64UrlEncode(pubBytes.slice(33, 65));
  const d = base64UrlEncode(privBytes);

  const signingKey = await crypto.subtle.importKey(
    'jwk',
    { kty: 'EC', crv: 'P-256', x, y, d, ext: false },
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign']
  );

  const url = new URL(endpoint);
  const aud = `${url.protocol}//${url.host}`;
  const exp = Math.floor(Date.now() / 1000) + 12 * 60 * 60; // 12時間有効
  const sub = subject && /^(mailto:|https?:\/\/)/.test(subject) ? subject : 'mailto:admin@example.com';

  const encoder = new TextEncoder();
  const headerB64 = base64UrlEncode(encoder.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const payloadB64 = base64UrlEncode(encoder.encode(JSON.stringify({ aud, exp, sub })));
  const unsignedToken = `${headerB64}.${payloadB64}`;

  const sigBuf = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    signingKey,
    encoder.encode(unsignedToken)
  );
  const jwt = `${unsignedToken}.${base64UrlEncode(new Uint8Array(sigBuf))}`;
  return `vapid t=${jwt}, k=${vapidPublicKey}`;
}

/**
 * RFC 8291 (aes128gcm) ペイロード暗号化
 */
export async function encryptWebPushPayload(payloadBytes, p256dhBase64Url, authBase64Url) {
  const uaPublicBytes = base64UrlDecode(p256dhBase64Url);
  const authSecret = base64UrlDecode(authBase64Url);
  if (uaPublicBytes.length !== 65 || uaPublicBytes[0] !== 4) {
    throw new Error('Invalid subscriber p256dh key');
  }
  if (authSecret.length !== 16) {
    throw new Error('Invalid subscriber auth secret');
  }

  // エフェメラル P-256 ECDH 鍵ペア生成
  const asKeyPair = await crypto.subtle.generateKey(
    { name: 'ECDH', namedCurve: 'P-256' },
    true,
    ['deriveBits']
  );
  const asPublicBytes = new Uint8Array(await crypto.subtle.exportKey('raw', asKeyPair.publicKey));

  const uaPublicKey = await crypto.subtle.importKey(
    'raw',
    uaPublicBytes,
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    []
  );

  const ecdhSecret = new Uint8Array(
    await crypto.subtle.deriveBits({ name: 'ECDH', public: uaPublicKey }, asKeyPair.privateKey, 256)
  );

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const encoder = new TextEncoder();

  // RFC 8291 §3.3: IKM = HKDF(salt=auth_secret, ikm=ecdh_secret, info="WebPush: info\0" || ua_public || as_public, 32)
  const keyInfo = concatBytes(encoder.encode('WebPush: info\0'), uaPublicBytes, asPublicBytes);
  const ikm = await hkdfSha256(authSecret, ecdhSecret, keyInfo, 32);

  // RFC 8188 §2.2: CEK & NONCE
  const cek = await hkdfSha256(salt, ikm, encoder.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdfSha256(salt, ikm, encoder.encode('Content-Encoding: nonce\0'), 12);

  // 平文 + デリミタ 0x02 (最終レコード)
  const paddedPlaintext = concatBytes(payloadBytes, new Uint8Array([2]));

  const aesKey = await crypto.subtle.importKey('raw', cek, { name: 'AES-GCM' }, false, ['encrypt']);
  const ciphertext = new Uint8Array(
    await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, aesKey, paddedPlaintext)
  );

  // RFC 8188 ヘッダー: salt(16) || rs(4, BE) || idlen(1=65) || asPublic(65)
  const rsBytes = new Uint8Array(4);
  new DataView(rsBytes.buffer).setUint32(0, 4096, false);
  const header = concatBytes(salt, rsBytes, new Uint8Array([asPublicBytes.length]), asPublicBytes);

  return concatBytes(header, ciphertext);
}

/**
 * Web Push 通知を1件送信
 * @returns {Promise<{ ok: boolean, status: number, expired: boolean, body?: string }>}
 */
export async function sendWebPush(subscription, payloadObj, vapidConfig) {
  if (!subscription || !subscription.endpoint || !subscription.keys) {
    return { ok: false, status: 400, expired: false, body: 'invalid_subscription' };
  }
  const { publicKey, privateKey, subject } = vapidConfig || {};
  if (!publicKey || !privateKey) {
    return { ok: false, status: 500, expired: false, body: 'vapid_not_configured' };
  }

  const payloadBytes = new TextEncoder().encode(JSON.stringify(payloadObj));
  const encryptedBody = await encryptWebPushPayload(
    payloadBytes,
    subscription.keys.p256dh,
    subscription.keys.auth
  );
  const authHeader = await createVapidAuthHeader(
    subscription.endpoint,
    publicKey,
    privateKey,
    subject
  );

  const res = await fetch(subscription.endpoint, {
    method: 'POST',
    headers: {
      Authorization: authHeader,
      TTL: '86400',
      Urgency: 'normal',
      'Content-Encoding': 'aes128gcm',
      'Content-Type': 'application/octet-stream'
    },
    body: encryptedBody
  });

  const expired = res.status === 404 || res.status === 410;
  let respText = '';
  try {
    respText = await res.text();
  } catch (e) {}

  return {
    ok: res.status >= 200 && res.status < 300,
    status: res.status,
    expired,
    body: respText.slice(0, 200)
  };
}

/**
 * Pushエンドポイントから安全なKVキーを生成 (SHA-256)
 */
export async function hashEndpoint(endpoint) {
  const data = new TextEncoder().encode(String(endpoint || ''));
  const digest = await crypto.subtle.digest('SHA-256', data);
  return base64UrlEncode(new Uint8Array(digest)).slice(0, 32);
}
