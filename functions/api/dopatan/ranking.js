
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

/* Cloudflare Pages Functions: ドパタン オンラインランキング API (/api/ranking)
 *
 * 継続日数（streak）および累計スコア（score）の2部門オンラインランキングを提供。
 * 1. KV Namespace バインディング（DOPATAN_RANKING / DOPATAN_PRESENCE / DOPATAN_PUSH のいずれか）がある場合:
 *    全地域間でリアルタイム共有・永続化
 * 2. KV 未設定の場合:
 *    Cloudflare PoP 共有キャッシュ (caches.default) + Worker メモリのハイブリッドで動作
 */

const BOARD_KEY = 'rank:board_v1';
const CACHE_KEY_URL = 'https://dopatan-ranking.internal/v1/board';
const MAX_STORED_PLAYERS = 300;
const TOP_LIMIT = 50;

const memoryBoard = new Map();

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
  return (env && (env.DOPATAN_RANKING || env.DOPATAN_PRESENCE || env.DOPATAN_PUSH)) || null;
}

function cleanText(str, maxLen) {
  return String(str || '')
    .replace(/[\u0000-\u001F\u007F<>]/g, '')
    .trim()
    .slice(0, maxLen);
}

function clampInt(val, min, max) {
  const n = Math.floor(Number(val) || 0);
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
}

async function readBoard(env) {
  const kv = getKv(env) || createScopedKv(env.DOPABEN_KV, 'dopatan:ranking');
  if (kv) {
    try {
      const raw = await kv.get(BOARD_KEY);
      if (raw) {
        const obj = JSON.parse(raw);
        if (obj && typeof obj === 'object') return { board: obj, source: 'cloudflare-kv' };
      }
    } catch (e) {}
    return { board: {}, source: 'cloudflare-kv' };
  }

  const merged = {};
  for (const [k, v] of memoryBoard.entries()) merged[k] = v;
  try {
    if (typeof caches !== 'undefined' && caches.default) {
      const cached = await caches.default.match(new Request(CACHE_KEY_URL));
      if (cached) {
        const obj = await cached.json();
        if (obj && typeof obj === 'object') {
          for (const [k, v] of Object.entries(obj)) {
            if (!merged[k] || Number(v.updatedAt || 0) > Number(merged[k].updatedAt || 0)) {
              merged[k] = v;
            }
          }
        }
      }
    }
  } catch (e) {}
  return { board: merged, source: 'cloudflare-pop-cache' };
}

function pruneBoard(board) {
  const entries = Object.values(board).filter(e => e && e.id && e.name);
  if (entries.length <= MAX_STORED_PLAYERS) return board;

  const byStreak = entries.slice().sort(compareStreak).slice(0, Math.floor(MAX_STORED_PLAYERS / 2));
  const byScore = entries.slice().sort(compareScore).slice(0, Math.floor(MAX_STORED_PLAYERS / 2));
  const keep = {};
  for (const e of byStreak) keep[e.id] = e;
  for (const e of byScore) keep[e.id] = e;
  return keep;
}

async function writeBoard(env, board) {
  const pruned = pruneBoard(board);
  const kv = getKv(env) || createScopedKv(env.DOPABEN_KV, 'dopatan:ranking');
  if (kv) {
    await kv.put(BOARD_KEY, JSON.stringify(pruned));
    return 'cloudflare-kv';
  }
  memoryBoard.clear();
  for (const [k, v] of Object.entries(pruned)) memoryBoard.set(k, v);
  try {
    if (typeof caches !== 'undefined' && caches.default) {
      const resp = new Response(JSON.stringify(pruned), {
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'public, max-age=86400'
        }
      });
      await caches.default.put(new Request(CACHE_KEY_URL), resp);
    }
  } catch (e) {}
  return 'cloudflare-pop-cache';
}

function compareStreak(a, b) {
  const s = (b.streak || 0) - (a.streak || 0);
  if (s !== 0) return s;
  const bs = (b.bestStreak || 0) - (a.bestStreak || 0);
  if (bs !== 0) return bs;
  const sc = (b.score || 0) - (a.score || 0);
  if (sc !== 0) return sc;
  return (b.updatedAt || 0) - (a.updatedAt || 0);
}

function compareScore(a, b) {
  const sc = (b.score || 0) - (a.score || 0);
  if (sc !== 0) return sc;
  const s = (b.streak || 0) - (a.streak || 0);
  if (s !== 0) return s;
  const m = (b.mastered || 0) - (a.mastered || 0);
  if (m !== 0) return m;
  return (b.updatedAt || 0) - (a.updatedAt || 0);
}

function buildPayload(board, playerId, source) {
  const entries = Object.values(board).filter(e => e && e.id && e.name);
  const sortedStreak = entries.slice().sort(compareStreak);
  const sortedScore = entries.slice().sort(compareScore);

  const streakTop = sortedStreak.slice(0, TOP_LIMIT).map((e, idx) => ({
    rank: idx + 1,
    id: e.id,
    name: e.name,
    grade: e.grade || 'g1',
    title: e.title || 'チャレンジャー見習い',
    streak: e.streak || 0,
    bestStreak: e.bestStreak || 0,
    score: e.score || 0,
    mastered: e.mastered || 0
  }));

  const scoreTop = sortedScore.slice(0, TOP_LIMIT).map((e, idx) => ({
    rank: idx + 1,
    id: e.id,
    name: e.name,
    grade: e.grade || 'g1',
    title: e.title || 'チャレンジャー見習い',
    streak: e.streak || 0,
    bestStreak: e.bestStreak || 0,
    score: e.score || 0,
    mastered: e.mastered || 0
  }));

  let myRank = null;
  if (playerId && board[playerId]) {
    const sIdx = sortedStreak.findIndex(e => e.id === playerId);
    const scIdx = sortedScore.findIndex(e => e.id === playerId);
    myRank = {
      streakRank: sIdx >= 0 ? sIdx + 1 : null,
      scoreRank: scIdx >= 0 ? scIdx + 1 : null,
      entry: board[playerId]
    };
  }

  return {
    ok: true,
    online: true,
    source,
    totalPlayers: entries.length,
    streakTop,
    scoreTop,
    myRank,
    updatedAt: new Date().toISOString()
  };
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const playerId = cleanText(url.searchParams.get('playerId') || '', 64).replace(/[^a-zA-Z0-9_-]/g, '');
  const { board, source } = await readBoard(env);
  return jsonResponse(buildPayload(board, playerId, source));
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

  const playerId = String(body.playerId || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  if (!playerId || playerId.length < 6) {
    return jsonResponse({ ok: false, error: 'Invalid playerId' }, 400);
  }

  const { board } = await readBoard(env);

  if (body.action === 'remove') {
    delete board[playerId];
    const source = await writeBoard(env, board);
    return jsonResponse({ ...buildPayload(board, '', source), removed: true });
  }

  const tag = playerId.replace(/[^a-zA-Z0-9]/g, '').slice(-4).toUpperCase().padStart(4, '0');
  const name = `プレイヤー #${tag}`;

  const grade = ['g1', 'g2', 'g3'].includes(body.grade) ? body.grade : 'g1';
  const streak = clampInt(body.streak, 0, 3650);
  const bestStreak = Math.max(streak, clampInt(body.bestStreak, 0, 3650));
  const score = clampInt(body.score, 0, 99999999);
  const mastered = clampInt(body.mastered, 0, 5000);
  const title = cleanText(body.title || 'チャレンジャー見習い', 24) || 'チャレンジャー見習い';

  board[playerId] = {
    id: playerId,
    name,
    grade,
    title,
    streak,
    bestStreak,
    score,
    mastered,
    updatedAt: Date.now()
  };

  const source = await writeBoard(env, board);
  return jsonResponse({ ...buildPayload(board, playerId, source), submitted: true });
}