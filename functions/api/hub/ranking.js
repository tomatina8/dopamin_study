/**
 * ドパ勉ハブ - 総合ランキング API (V1.13 超軽量・単一KVキー版)
 * 単一KVキー (hub:ranking:rank:board_v1) のみを使用。
 * Edgeキャッシュ(60s) + メモリキャッシュ(15s) + 未変更時KV書込スキップ + クォータ超過フォールバック。
 */

const BOARD_KEY = 'hub:ranking:rank:board_v1';
const CACHE_KEY_URL = 'https://dopaben-hub-ranking-v2.internal/v1/board';
const MAX_TOP = 50;
const MAX_STORED = 300;
const MEM_TTL_MS = 15000;

let memoryBoard = null;
let memoryBoardTs = 0;

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, max-age=0'
    }
  });
}

function sanitizeClientId(raw) {
  const s = String(raw || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  return s.length >= 6 ? s : '';
}

function clampInt(val, min, max) {
  const n = Math.floor(Number(val));
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
}

function anonTag(clientId) {
  const str = String(clientId || '');
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return 'プレイヤー #' + String((h >>> 0) % 10000).padStart(4, '0');
}

function pruneBoard(boardObj) {
  const entries = Object.entries(boardObj || {}).filter(([, v]) => v && typeof v === 'object');
  if (entries.length <= MAX_STORED) return Object.fromEntries(entries);
  entries.sort((a, b) =>
    (Number(b[1].score || 0) - Number(a[1].score || 0)) ||
    (Number(b[1].lastLoginAt || b[1].updatedAt || 0) - Number(a[1].lastLoginAt || a[1].updatedAt || 0))
  );
  return Object.fromEntries(entries.slice(0, MAX_STORED));
}

async function readEdgeCache() {
  try {
    if (typeof caches !== 'undefined' && caches.default) {
      const cached = await caches.default.match(new Request(CACHE_KEY_URL));
      if (cached) {
        const data = await cached.json();
        if (data && typeof data === 'object') return data;
      }
    }
  } catch (e) {}
  return null;
}

async function writeEdgeCache(boardObj) {
  try {
    if (typeof caches !== 'undefined' && caches.default) {
      const resp = new Response(JSON.stringify(boardObj), {
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=60' }
      });
      await caches.default.put(new Request(CACHE_KEY_URL), resp);
    }
  } catch (e) {}
}

async function loadBoard(kv, forceKv = false) {
  const now = Date.now();
  if (!forceKv && memoryBoard && (now - memoryBoardTs) < MEM_TTL_MS) {
    return memoryBoard;
  }
  if (!forceKv) {
    const edge = await readEdgeCache();
    if (edge) {
      memoryBoard = edge;
      memoryBoardTs = now;
      return edge;
    }
  }
  if (kv) {
    try {
      const raw = await kv.get(BOARD_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          memoryBoard = parsed;
          memoryBoardTs = now;
          await writeEdgeCache(parsed);
          return parsed;
        }
      }
      memoryBoard = {};
      memoryBoardTs = now;
      return {};
    } catch (e) {
      if (memoryBoard) return memoryBoard;
      const edge = await readEdgeCache();
      if (edge) return edge;
    }
  }
  return memoryBoard || {};
}

function boardToRecords(boardObj) {
  return Object.entries(boardObj || {}).map(([cid, obj]) => ({
    clientId: String((obj && obj.clientId) || cid),
    anonTag: (obj && obj.anonTag) || anonTag(cid),
    streak: clampInt(obj && obj.streak, 0, 3650),
    score: clampInt(obj && obj.score, 0, 50000000),
    lastLoginAt: Number((obj && (obj.lastLoginAt || obj.updatedAt)) || 0)
  }));
}

function buildLeaderboard(records, myClientId) {
  const byStreak = [...records].sort((a, b) => (b.streak - a.streak) || (b.score - a.score) || (b.lastLoginAt - a.lastLoginAt));
  const byScore = [...records].sort((a, b) => (b.score - a.score) || (b.streak - a.streak) || (b.lastLoginAt - a.lastLoginAt));

  let streakRank = null;
  let scoreRank = null;
  if (myClientId) {
    const si = byStreak.findIndex((r) => r.clientId === myClientId);
    const qi = byScore.findIndex((r) => r.clientId === myClientId);
    if (si >= 0) streakRank = si + 1;
    if (qi >= 0) scoreRank = qi + 1;
  }

  return {
    totalPlayers: records.length,
    myRank: { streakRank, scoreRank },
    streakTop: byStreak.slice(0, MAX_TOP).map((r, i) => ({
      rank: i + 1,
      anonTag: r.anonTag,
      streak: r.streak,
      score: r.score,
      isMe: Boolean(myClientId && r.clientId === myClientId)
    })),
    scoreTop: byScore.slice(0, MAX_TOP).map((r, i) => ({
      rank: i + 1,
      anonTag: r.anonTag,
      streak: r.streak,
      score: r.score,
      isMe: Boolean(myClientId && r.clientId === myClientId)
    }))
  };
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const clientId = sanitizeClientId(url.searchParams.get('clientId'));
  const kv = env && env.DOPABEN_KV ? env.DOPABEN_KV : null;
  const boardObj = await loadBoard(kv, false);
  const board = buildLeaderboard(boardToRecords(boardObj), clientId);
  return jsonResponse({
    ok: true,
    mode: kv ? 'kv' : 'memory',
    updatedAt: new Date().toISOString(),
    ...board
  });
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

  const clientId = sanitizeClientId(body.clientId);
  if (!clientId) {
    return jsonResponse({ ok: false, error: 'invalid_client_id' }, 400);
  }

  const action = String(body.action || 'upsert');
  const kv = env && env.DOPABEN_KV ? env.DOPABEN_KV : null;
  const boardObj = { ...(await loadBoard(kv, true)) };
  const now = Date.now();
  let dirty = false;

  if (action === 'leave' || action === 'delete') {
    if (boardObj[clientId]) {
      delete boardObj[clientId];
      dirty = true;
    }
  } else {
    const streak = clampInt(body.streak, 0, 3650);
    const score = clampInt(body.score, 0, 50000000);
    const prev = boardObj[clientId];
    const prevLogin = prev ? Number(prev.lastLoginAt || prev.updatedAt || 0) : 0;
    const sameScore = prev && Number(prev.score || 0) === score && Number(prev.streak || 0) === streak;
    const recentLogin = prevLogin > 0 && (now - prevLogin) < (12 * 60 * 60 * 1000);

    // スコアも継続日数も変わらず、かつ12時間以内に最終ログイン記録済みならKV書込をスキップ
    if (!(sameScore && recentLogin)) {
      boardObj[clientId] = {
        clientId,
        anonTag: anonTag(clientId),
        streak,
        score,
        lastLoginAt: now,
        updatedAt: now
      };
      dirty = true;
    }
  }

  let kvQuotaLimited = false;
  if (dirty) {
    const pruned = pruneBoard(boardObj);
    memoryBoard = pruned;
    memoryBoardTs = now;
    await writeEdgeCache(pruned);
    if (kv) {
      try {
        await kv.put(BOARD_KEY, JSON.stringify(pruned));
      } catch (e) {
        kvQuotaLimited = true;
      }
    }
  }

  const board = buildLeaderboard(boardToRecords(memoryBoard || boardObj), action === 'leave' ? '' : clientId);
  return jsonResponse({
    ok: true,
    mode: kv ? 'kv' : 'memory',
    kvQuotaLimited,
    skippedWrite: !dirty,
    updatedAt: new Date().toISOString(),
    ...board
  });
}
