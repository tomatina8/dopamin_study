/**
 * ドパ勉ハブ - 総合オンラインランキング Cloudflare Pages Function (V1.7)
 * エンドポイント:
 *   GET  /api/hub/ranking?clientId=<id>&group=<CODE>
 *   POST /api/hub/ranking  body: { clientId, streak, score, subjectsDone, groupCode?, breakdown?, action?: 'leave' }
 *
 * DOPABEN_KV の `hub:ranking:` スコープに全5教科合算の総合記録および各教科別進捗内訳を保存します。
 */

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

const PREFIX = 'rank:hub:';
const MAX_TOP = 50;
const SUBJECT_SLUGS = ['dopatan', 'dopabun', 'dopasuu', 'doparika', 'dopashakai'];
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

function sanitizeBreakdown(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const out = {};
  SUBJECT_SLUGS.forEach((slug) => {
    const s = raw[slug];
    if (s && typeof s === 'object') {
      out[slug] = {
        score: clampInt(s.score, 0, 10000000),
        streak: clampInt(s.streak, 0, 3650),
        cleared: clampInt(s.cleared, 0, 100),
        total: clampInt(s.total, 0, 100)
      };
    }
  });
  out.todaySolved = clampInt(raw.todaySolved, 0, 5000);
  out.weeklySolved = clampInt(raw.weeklySolved, 0, 50000);
  out.weeklyAcc = clampInt(raw.weeklyAcc, 0, 100);
  if (raw.mockLatest && typeof raw.mockLatest === 'object') {
    out.mockLatest = {
      score100: clampInt(raw.mockLatest.score100, 0, 100),
      rank: String(raw.mockLatest.rank || '').slice(0, 4),
      date: String(raw.mockLatest.date || '').slice(0, 10)
    };
  }
  return out;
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
              score: clampInt(obj.score, 0, 50000000),
              subjectsDone: clampInt(obj.subjectsDone, 0, 5),
              groupCode: sanitizeGroupCode(obj.groupCode),
              breakdown: obj.breakdown || null,
              updatedAt: Number(obj.updatedAt) || 0
            };
          } catch (e) {
            return null;
          }
        })
      );
      fetched.forEach((r) => { if (r) records.push(r); });
      cursor = res && !res.list_complete ? res.cursor : undefined;
      pages++;
    } while (cursor && pages < 5);
  } else {
    memoryStore.forEach((v) => records.push(v));
  }
  return records;
}

function buildLeaderboard(records, myClientId, groupFilter) {
  const gf = sanitizeGroupCode(groupFilter);
  const filtered = gf ? records.filter((r) => sanitizeGroupCode(r.groupCode) === gf) : records;
  records = filtered;
  const byStreak = [...records].sort((a, b) => (b.streak - a.streak) || (b.score - a.score) || (b.updatedAt - a.updatedAt));
  const byScore = [...records].sort((a, b) => (b.score - a.score) || (b.streak - a.streak) || (b.updatedAt - a.updatedAt));

  let myStreakRank = null;
  let myScoreRank = null;
  if (myClientId) {
    const si = byStreak.findIndex((r) => r.clientId === myClientId);
    const qi = byScore.findIndex((r) => r.clientId === myClientId);
    if (si >= 0) myStreakRank = si + 1;
    if (qi >= 0) myScoreRank = qi + 1;
  }

  return {
    ok: true,
    totalPlayers: records.length,
    myRank: { streakRank: myStreakRank, scoreRank: myScoreRank },
    streakTop: byStreak.slice(0, MAX_TOP).map((r, i) => ({
      rank: i + 1,
      streak: r.streak,
      score: r.score,
      subjectsDone: r.subjectsDone || 0,
      anonTag: anonTag(r.clientId),
      isMe: Boolean(myClientId && r.clientId === myClientId)
    })),
    scoreTop: byScore.slice(0, MAX_TOP).map((r, i) => ({
      rank: i + 1,
      streak: r.streak,
      score: r.score,
      subjectsDone: r.subjectsDone || 0,
      anonTag: anonTag(r.clientId),
      isMe: Boolean(myClientId && r.clientId === myClientId)
    }))
  };
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const clientId = sanitizeClientId(url.searchParams.get('clientId'));
  const groupFilter = sanitizeGroupCode(url.searchParams.get('group'));
  const kv = createScopedKv(env && env.DOPABEN_KV, 'hub:ranking');
  const records = await listAllRecords(kv);
  return jsonResponse(buildLeaderboard(records, clientId, groupFilter));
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

  const kv = createScopedKv(env && env.DOPABEN_KV, 'hub:ranking');
  if (body.action === 'leave') {
    if (kv) await kv.delete(PREFIX + clientId);
    else memoryStore.delete(clientId);
    const records = await listAllRecords(kv);
    return jsonResponse({ ...buildLeaderboard(records, clientId), left: true });
  }

  const streak = clampInt(body.streak, 0, 3650);
  const score = clampInt(body.score, 0, 50000000);
  const subjectsDone = clampInt(body.subjectsDone, 0, 5);
  const groupCode = sanitizeGroupCode(body.groupCode);
  const breakdown = sanitizeBreakdown(body.breakdown);

  const rec = {
    clientId,
    streak,
    score,
    subjectsDone,
    groupCode,
    breakdown,
    updatedAt: Date.now()
  };

  if (kv) {
    await kv.put(PREFIX + clientId, JSON.stringify(rec), { expirationTtl: 60 * 60 * 24 * 120 });
  } else {
    memoryStore.set(clientId, rec);
  }

  const records = await listAllRecords(kv);
  return jsonResponse(buildLeaderboard(records, clientId, body.groupOnly ? groupCode : ''));
}
