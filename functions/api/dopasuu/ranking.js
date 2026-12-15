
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

/**
 * ドパスウ - オンラインランキング Cloudflare Pages Function（ニックネーム不要・匿名）
 * エンドポイント:
 *   GET  /api/ranking?clientId=<id>
 *   POST /api/ranking  body: { clientId, streak, score }
 *
 * 継続日数（streak）と合計スコア（score）の2部門ランキングを返却します。
 * ニックネームは保存・表示しません（本人の行のみ isMe: true で識別）。
 */

const PREFIX = 'rank:dopasuu:';
const MAX_TOP = 50;
const memoryStore = new Map();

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


function sanitizeGroupCode(raw) {
  return String(raw || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 12);
}

function clampInt(val, min, max) {
  const n = Math.floor(Number(val));
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
}

function getKv(env) {
  return (env && env.DOPASUU_RANKING) || (env && env.DOPASUGAKU_RANKING) || (env && env.DOPASUU_PRESENCE) || (env && env.DOPASUGAKU_PRESENCE) || (env && env.DOPASUU_PUSH) || null;
}

async function listAllRecords(kv) {
  const records = [];
  if (kv) {
    let cursor = undefined;
    let pages = 0;
    do {
      const res = await kv.list({ prefix: PREFIX, limit: 1000, cursor });
      const keys = (res && res.keys) ? res.keys : [];
      const fetched = await Promise.all(
        keys.map(async (k) => {
          try {
            const raw = await kv.get(k.name);
            if (!raw) return null;
            const obj = JSON.parse(raw);
            return {
              clientId: String(obj.clientId || k.name.slice(PREFIX.length)),
              streak: clampInt(obj.streak, 0, 3650),
              score: clampInt(obj.score, 0, 10000000),
              groupCode: sanitizeGroupCode(obj.groupCode),
              updatedAt: Number(obj.updatedAt) || 0
            };
          } catch (e) {
            return null;
          }
        })
      );
      for (const r of fetched) {
        if (r) records.push(r);
      }
      cursor = (res && !res.list_complete) ? res.cursor : undefined;
      pages += 1;
    } while (cursor && pages < 5);
  } else {
    for (const [cid, val] of memoryStore.entries()) {
      if (val) {
        records.push({
          clientId: cid,
          streak: clampInt(val.streak, 0, 3650),
          score: clampInt(val.score, 0, 10000000),
          updatedAt: Number(val.updatedAt) || 0
        });
      }
    }
  }
  return records;
}

function buildLeaderboard(records, myClientId, groupFilter) {
  const gf = sanitizeGroupCode(groupFilter);
  const filtered = gf ? records.filter((r) => sanitizeGroupCode(r.groupCode) === gf) : records;
  records = filtered;
  const byStreak = [...records].sort((a, b) =>
    (b.streak - a.streak) || (b.score - a.score) || (b.updatedAt - a.updatedAt)
  );
  const byScore = [...records].sort((a, b) =>
    (b.score - a.score) || (b.streak - a.streak) || (b.updatedAt - a.updatedAt)
  );

  let myStreakRank = null;
  let myScoreRank = null;
  let myRecord = null;

  byStreak.forEach((r, idx) => {
    if (myClientId && r.clientId === myClientId) {
      myStreakRank = idx + 1;
      myRecord = r;
    }
  });
  byScore.forEach((r, idx) => {
    if (myClientId && r.clientId === myClientId) {
      myScoreRank = idx + 1;
      if (!myRecord) myRecord = r;
    }
  });

  const mapRow = (r, idx) => ({
    rank: idx + 1,
    streak: r.streak,
    score: r.score,
    isMe: !!(myClientId && r.clientId === myClientId),
    updatedAt: r.updatedAt
  });

  return {
    ok: true,
    totalPlayers: records.length,
    streakRanking: byStreak.slice(0, MAX_TOP).map(mapRow),
    scoreRanking: byScore.slice(0, MAX_TOP).map(mapRow),
    myRank: myRecord ? {
      streakRank: myStreakRank,
      scoreRank: myScoreRank,
      streak: myRecord.streak,
      score: myRecord.score,
      totalPlayers: records.length
    } : null
  };
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const clientId = sanitizeClientId(url.searchParams.get('clientId'));
  const groupFilter = sanitizeGroupCode(url.searchParams.get('group'));
  const kv = getKv(env) || createScopedKv(env.DOPABEN_KV, 'dopasuu:ranking');
  const records = await listAllRecords(kv);
  return jsonResponse(buildLeaderboard(records, clientId, typeof groupFilter !== "undefined" ? groupFilter : ""));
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

  if (body.action === 'leave') {
  const kv = getKv(env) || createScopedKv(env.DOPABEN_KV, 'dopasuu:ranking');
    if (kv) {
      await kv.delete(PREFIX + clientId);
    } else {
      memoryStore.delete(clientId);
    }
    const records = await listAllRecords(kv);
    return jsonResponse({ ...buildLeaderboard(records, clientId), left: true });
  }

  const streak = clampInt(body.streak, 0, 3650);
  const score = clampInt(body.score, 0, 10000000);
  const now = Date.now();
  const groupCode = sanitizeGroupCode(body.groupCode);
  const record = { clientId, streak, score, groupCode, updatedAt: now };

  const kv = getKv(env) || createScopedKv(env.DOPABEN_KV, 'dopasuu:ranking');
  if (kv) {
    await kv.put(PREFIX + clientId, JSON.stringify(record));
  } else {
    memoryStore.set(clientId, record);
  }

  const records = await listAllRecords(kv);
  return jsonResponse(buildLeaderboard(records, clientId, typeof groupFilter !== "undefined" ? groupFilter : ""));
}