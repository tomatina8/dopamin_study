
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

/* Cloudflare Pages Functions: ドパタン オンラインアクティブユーザー集計 API (/api/presence)
 *
 * 1. KV Namespace バインディング "DOPATAN_PRESENCE" がある場合:
 *    世界中の全エッジサーバー間でリアルタイムにオンライン人数を集計（cursorページング対応）
 * 2. KV 未設定の場合:
 *    Cloudflare PoP 共有キャッシュ (caches.default) + Worker メモリのハイブリッド集計で
 *    同じ地域・学校の複数端末間でもオンライン人数を自動共有
 */
const TEACHER_PASSWORD = '19781007';
const ACTIVE_WINDOW_MS = 90 * 1000; // 90秒以内のハートビートをアクティブとみなす
const CACHE_KEY_URL = 'https://dopatan-presence.internal/v1/sessions';

const memoryStore = new Map();

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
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

function pruneMap(map, now) {
  for (const [key, val] of map.entries()) {
    if (!val || now - Number(val.ts || 0) > ACTIVE_WINDOW_MS) {
      map.delete(key);
    }
  }
}

async function readPopSharedStore(now) {
  const merged = new Map();
  pruneMap(memoryStore, now);
  for (const [k, v] of memoryStore.entries()) {
    merged.set(k, v);
  }
  try {
    if (typeof caches !== 'undefined' && caches.default) {
      const cached = await caches.default.match(new Request(CACHE_KEY_URL));
      if (cached) {
        const obj = await cached.json();
        if (obj && typeof obj === 'object') {
          for (const [k, v] of Object.entries(obj)) {
            if (!v || now - Number(v.ts || 0) > ACTIVE_WINDOW_MS) continue;
            const prev = merged.get(k);
            if (!prev || Number(v.ts) > Number(prev.ts)) {
              merged.set(k, v);
            }
          }
        }
      }
    }
  } catch (e) {
    // キャッシュ未対応環境ではメモリのみ使用
  }
  return merged;
}

async function writePopSharedStore(map, now) {
  pruneMap(map, now);
  memoryStore.clear();
  const obj = {};
  for (const [k, v] of map.entries()) {
    memoryStore.set(k, v);
    obj[k] = v;
  }
  try {
    if (typeof caches !== 'undefined' && caches.default) {
      const resp = new Response(JSON.stringify(obj), {
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'public, max-age=120'
        }
      });
      await caches.default.put(new Request(CACHE_KEY_URL), resp);
    }
  } catch (e) {}
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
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

  const now = Date.now();
  const kv = env && env.DOPATAN_PRESENCE || createScopedKv(env.DOPABEN_KV, 'dopatan:presence');

  // 1. 教師用統計取得
  if (body.action === 'stats') {
    if (String(body.password || '') !== TEACHER_PASSWORD) {
      return jsonResponse({ ok: false, error: 'パスワードが正しくありません。' }, 401);
    }

    const byStage = {};
    const byMode = {};
    let activeCount = 0;

    if (kv) {
      let cursor = undefined;
      do {
        const list = await kv.list({ prefix: 'sess:', cursor, limit: 1000 });
        const keys = list.keys || [];
        for (const k of keys) {
          const meta = k.metadata || {};
          if (meta.ts && now - Number(meta.ts) > ACTIVE_WINDOW_MS) continue;
          activeCount += 1;
          const st = meta.stage || 'home';
          const md = meta.mode || 'choice';
          byStage[st] = (byStage[st] || 0) + 1;
          byMode[md] = (byMode[md] || 0) + 1;
        }
        cursor = list.list_complete ? undefined : list.cursor;
      } while (cursor);

      return jsonResponse({
        ok: true,
        online: true,
        source: 'cloudflare-kv',
        activeUsers: activeCount,
        byStage,
        byMode,
        windowSeconds: Math.round(ACTIVE_WINDOW_MS / 1000),
        updatedAt: new Date(now).toISOString()
      });
    } else {
      const store = await readPopSharedStore(now);
      activeCount = store.size;
      for (const val of store.values()) {
        const st = val.stage || 'home';
        const md = val.mode || 'choice';
        byStage[st] = (byStage[st] || 0) + 1;
        byMode[md] = (byMode[md] || 0) + 1;
      }
      return jsonResponse({
        ok: true,
        online: true,
        source: 'cloudflare-pop-cache',
        activeUsers: activeCount,
        byStage,
        byMode,
        windowSeconds: Math.round(ACTIVE_WINDOW_MS / 1000),
        updatedAt: new Date(now).toISOString()
      });
    }
  }

  // 2. 離脱通知（タブを閉じたとき即座に減算）
  const sessionId = String(body.sessionId || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
  if (!sessionId) {
    return jsonResponse({ ok: false, error: 'Missing sessionId' }, 400);
  }

  if (body.action === 'leave') {
    if (kv) {
      await kv.delete(`sess:${sessionId}`);
    } else {
      const store = await readPopSharedStore(now);
      store.delete(sessionId);
      await writePopSharedStore(store, now);
    }
    return jsonResponse({ ok: true, left: true });
  }

  // 3. 通常ユーザーのオンラインハートビート登録
  const stage = String(body.stage || 'home').slice(0, 32);
  const mode = String(body.mode || 'choice').slice(0, 20);

  if (kv) {
    await kv.put(`sess:${sessionId}`, JSON.stringify({ ts: now, stage, mode }), {
      expirationTtl: 120,
      metadata: { ts: now, stage, mode }
    });
  } else {
    const store = await readPopSharedStore(now);
    store.set(sessionId, { ts: now, stage, mode });
    await writePopSharedStore(store, now);
  }

  return jsonResponse({
    ok: true,
    online: true,
    source: kv ? 'cloudflare-kv' : 'cloudflare-pop-cache',
    recorded: true,
    ts: now
  });
}