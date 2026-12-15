/**
 * ドパシャカイ (DOPASHAKAI) - Web Push 購読管理 Cloudflare Pages Function
 * エンドポイント: GET / POST /api/push
 *
 * 必要なバインディング・環境変数 (Cloudflare Pages > Settings):
 * - KV Namespace バインディング: DOPASHAKAI_PUSH
 * - 環境変数 / Secret:
 *   - VAPID_PUBLIC_KEY  (Base64URL 65バイト非圧縮P-256公開鍵)
 *   - VAPID_PRIVATE_KEY (Base64URL 32バイトP-256秘密鍵)
 *   - VAPID_SUBJECT     (例: mailto:your-email@example.com)
 */

import { hashEndpoint, sendWebPush } from './_webpush.js';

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


const SUB_KEY_PREFIX = 'sub:';
const SUB_TTL_SEC = 60 * 60 * 24 * 180; // 180日間アクセスがなければ自動期限切れ

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, max-age=0'
    }
  });
}

function sanitizeTime(raw) {
  const s = String(raw || '').trim();
  return /^\d{2}:\d{2}$/.test(s) ? s : '20:00';
}

function sanitizeDate(raw) {
  const s = String(raw || '').trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : '';
}

function sanitizeTzOffset(raw) {
  const n = Number(raw);
  if (!Number.isFinite(n) || n < -840 || n > 840) return -540; // デフォルト日本時間 (UTC+9 => -540)
  return Math.round(n);
}

function sanitizeStreak(raw) {
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 && n <= 10000 ? Math.floor(n) : 0;
}

function isValidSubscription(sub) {
  return !!(
    sub &&
    typeof sub.endpoint === 'string' &&
    /^https:\/\//.test(sub.endpoint) &&
    sub.keys &&
    typeof sub.keys.p256dh === 'string' &&
    typeof sub.keys.auth === 'string'
  );
}

export async function onRequestGet(context) {
  const { env } = context;
  const kv = env && env.DOPASHAKAI_PUSH ? env.DOPASHAKAI_PUSH : null || createScopedKv(env.DOPABEN_KV, 'dopashakai:push');
  const publicKey = env && env.VAPID_PUBLIC_KEY ? String(env.VAPID_PUBLIC_KEY).trim() : '';
  const hasPrivate = !!(env && env.VAPID_PRIVATE_KEY);

  return jsonResponse({
    ok: true,
    enabled: !!(kv && publicKey && hasPrivate),
    vapidPublicKey: publicKey,
    hasKv: !!kv,
    hasVapid: !!(publicKey && hasPrivate)
  });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const kv = env && env.DOPASHAKAI_PUSH ? env.DOPASHAKAI_PUSH : null || createScopedKv(env.DOPABEN_KV, 'dopashakai:push');
  const publicKey = env && env.VAPID_PUBLIC_KEY ? String(env.VAPID_PUBLIC_KEY).trim() : '';
  const privateKey = env && env.VAPID_PRIVATE_KEY ? String(env.VAPID_PRIVATE_KEY).trim() : '';
  const subject = env && env.VAPID_SUBJECT ? String(env.VAPID_SUBJECT).trim() : 'mailto:admin@example.com';

  let body = {};
  try {
    const text = await request.text();
    if (text) body = JSON.parse(text);
  } catch (e) {
    return jsonResponse({ ok: false, error: 'invalid_json' }, 400);
  }

  const action = String(body.action || '');

  // 1. 購読登録・設定保存
  if (action === 'subscribe') {
    if (!kv || !publicKey || !privateKey) {
      return jsonResponse({ ok: false, error: 'push_not_configured' }, 503);
    }
    if (!isValidSubscription(body.subscription)) {
      return jsonResponse({ ok: false, error: 'invalid_subscription' }, 400);
    }
    const key = SUB_KEY_PREFIX + (await hashEndpoint(body.subscription.endpoint));
    let existing = null;
    try {
      existing = await kv.get(key, 'json');
    } catch (e) {}

    const newTime = sanitizeTime(body.time);
    const timeChanged = existing && existing.time !== newTime;
    const record = {
      subscription: {
        endpoint: body.subscription.endpoint,
        keys: {
          p256dh: body.subscription.keys.p256dh,
          auth: body.subscription.keys.auth
        }
      },
      time: newTime,
      tzOffsetMin: sanitizeTzOffset(body.tzOffsetMin),
      lastDate: sanitizeDate(body.lastDate),
      streak: sanitizeStreak(body.streak),
      lastNotifiedDate: timeChanged ? '' : sanitizeDate(existing && existing.lastNotifiedDate),
      updatedAt: new Date().toISOString()
    };

    await kv.put(key, JSON.stringify(record), { expirationTtl: SUB_TTL_SEC });
    return jsonResponse({ ok: true, mode: 'push', time: record.time });
  }

  // 2. 進捗・時刻の同期（今日の5問クリア時や時刻変更時に呼ばれる）
  if (action === 'sync') {
    if (!kv) return jsonResponse({ ok: false, error: 'kv_not_configured' }, 503);
    const endpoint = body.endpoint || (body.subscription && body.subscription.endpoint);
    if (!endpoint || typeof endpoint !== 'string') {
      return jsonResponse({ ok: false, error: 'missing_endpoint' }, 400);
    }
    const key = SUB_KEY_PREFIX + (await hashEndpoint(endpoint));
    const existing = await kv.get(key, 'json');
    if (!existing) {
      if (isValidSubscription(body.subscription)) {
        const record = {
          subscription: {
            endpoint: body.subscription.endpoint,
            keys: {
              p256dh: body.subscription.keys.p256dh,
              auth: body.subscription.keys.auth
            }
          },
          time: sanitizeTime(body.time),
          tzOffsetMin: sanitizeTzOffset(body.tzOffsetMin),
          lastDate: sanitizeDate(body.lastDate),
          streak: sanitizeStreak(body.streak),
          lastNotifiedDate: '',
          updatedAt: new Date().toISOString()
        };
        await kv.put(key, JSON.stringify(record), { expirationTtl: SUB_TTL_SEC });
        return jsonResponse({ ok: true, created: true });
      }
      return jsonResponse({ ok: false, error: 'not_found' }, 404);
    }

    const newTime = body.time ? sanitizeTime(body.time) : existing.time;
    const timeChanged = newTime !== existing.time;
    const updated = {
      ...existing,
      time: newTime,
      tzOffsetMin: body.tzOffsetMin !== undefined ? sanitizeTzOffset(body.tzOffsetMin) : existing.tzOffsetMin,
      lastDate: body.lastDate !== undefined ? sanitizeDate(body.lastDate) : existing.lastDate,
      streak: body.streak !== undefined ? sanitizeStreak(body.streak) : existing.streak,
      lastNotifiedDate: timeChanged ? '' : (existing.lastNotifiedDate || ''),
      updatedAt: new Date().toISOString()
    };

    await kv.put(key, JSON.stringify(updated), { expirationTtl: SUB_TTL_SEC });
    return jsonResponse({ ok: true, synced: true });
  }

  // 3. 購読解除
  if (action === 'unsubscribe') {
    if (!kv) return jsonResponse({ ok: true });
    const endpoint = body.endpoint || (body.subscription && body.subscription.endpoint);
    if (endpoint && typeof endpoint === 'string') {
      const key = SUB_KEY_PREFIX + (await hashEndpoint(endpoint));
      await kv.delete(key);
    }
    return jsonResponse({ ok: true, unsubscribed: true });
  }

  // 4. バックグラウンドWeb Pushの疎通テスト送信
  if (action === 'test') {
    if (!publicKey || !privateKey) {
      return jsonResponse({ ok: false, error: 'vapid_not_configured' }, 503);
    }
    if (!isValidSubscription(body.subscription)) {
      return jsonResponse({ ok: false, error: 'invalid_subscription' }, 400);
    }
    const timeLabel = sanitizeTime(body.time);
    const res = await sendWebPush(
      body.subscription,
      {
        title: '🔥 ドパシャカイ バックグラウンド通知テスト',
        body: `サーバーからのWeb Push受信成功！毎日 ${timeLabel} に未実施ならアプリを閉じていても通知が届きます。`,
        url: '/dopashakai/',
        tag: 'dopashakai-push-test'
      },
      { publicKey, privateKey, subject }
    );
    if (!res.ok) {
      if (res.expired && kv) {
        const key = SUB_KEY_PREFIX + (await hashEndpoint(body.subscription.endpoint));
        await kv.delete(key);
      }
      return jsonResponse({ ok: false, status: res.status, expired: res.expired, error: res.body || 'push_failed' }, 502);
    }
    return jsonResponse({ ok: true, status: res.status });
  }

  return jsonResponse({ ok: false, error: 'unknown_action' }, 400);
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    }
  });
}