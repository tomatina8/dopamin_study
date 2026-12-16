/**
 * ドパ勉ハブ - シンプル教師用モニター API (V1.13 超軽量版)
 * 総合ランキングと同一の単一KVキー (hub:ranking:rank:board_v1) を1回だけ kv.get() し、
 * 各プレイヤーの「匿名ID・最終ログイン時間・合計スコア」のみを返す（kv.list 0回）。
 */

const DEFAULT_TEACHER_PASSWORD = '19781007';
const BOARD_KEY = 'hub:ranking:rank:board_v1';

let cacheData = null;
let cacheTs = 0;
const CACHE_TTL_MS = 20000;

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, max-age=0'
    }
  });
}

function anonTag(rawId) {
  const str = String(rawId || '');
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return 'プレイヤー #' + String((h >>> 0) % 10000).padStart(4, '0');
}

export async function onRequestPost(context) {
  const { request, env } = context;
  let body = {};
  try {
    const text = await request.text();
    if (text) body = JSON.parse(text);
  } catch (e) {
    return jsonResponse({ ok: false, error: 'invalid_json' }, 400);
  }

  const expected = (env && env.TEACHER_PASSWORD) ? String(env.TEACHER_PASSWORD).trim() : DEFAULT_TEACHER_PASSWORD;
  const given = String(body.password || '').trim();
  if (!given || given !== expected) {
    return jsonResponse({ ok: false, error: 'unauthorized', message: '教師用パスワードが正しくありません。' }, 401);
  }

  const force = Boolean(body.force);
  const now = Date.now();
  if (!force && cacheData && (now - cacheTs) < CACHE_TTL_MS) {
    return jsonResponse({ ...cacheData, cached: true });
  }

  const kv = env && env.DOPABEN_KV ? env.DOPABEN_KV : null;
  const players = [];

  if (kv) {
    try {
      const raw = await kv.get(BOARD_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          Object.entries(parsed).forEach(([cid, obj]) => {
            if (!obj || typeof obj !== 'object') return;
            players.push({
              anonTag: obj.anonTag || anonTag(obj.clientId || cid),
              score: Math.max(0, Math.floor(Number(obj.score || 0))),
              lastLoginAt: Number(obj.lastLoginAt || obj.updatedAt || 0)
            });
          });
        }
      }
    } catch (e) {}
  }

  players.sort((a, b) => (b.lastLoginAt - a.lastLoginAt) || (b.score - a.score));

  const payload = {
    ok: true,
    kvConnected: Boolean(kv),
    totalPlayers: players.length,
    players,
    generatedAt: new Date().toISOString()
  };

  cacheData = payload;
  cacheTs = now;
  return jsonResponse(payload);
}
