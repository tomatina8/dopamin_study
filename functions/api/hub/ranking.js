/**
 * ドパ勉ハブ - 総合ランキング＆詳細進捗同期 API (V1.15 Cloudflare D1版)
 * D1 バインディング名: DOPABEN_DB
 * 初回アクセス時にテーブル＆追加カラムを自動作成/移行し、1ユーザー1行で全教科進捗を管理。
 */

const MAX_TOP = 50;
const MEM_TTL_MS = 10000;

let schemaReady = false;
let boardCache = null;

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

function sanitizeBreakdown(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out = {};
  const intKeys = ['todaySolved', 'weeklySolved', 'weeklyAcc', 'revengeCount', 'bookmarkCount', 'bossesWon', 'speedBest'];
  for (const k of intKeys) {
    if (raw[k] != null) out[k] = clampInt(raw[k], 0, 1000000);
  }
  if (raw.mockLatest && typeof raw.mockLatest === 'object') {
    out.mockLatest = {
      score100: clampInt(raw.mockLatest.score100, 0, 100),
      rank: String(raw.mockLatest.rank || '').slice(0, 8),
      date: String(raw.mockLatest.date || '').slice(0, 16)
    };
  }
  const subjs = ['dopatan', 'dopabun', 'dopasuu', 'doparika', 'dopashakai', 'dopakoku'];
  for (const s of subjs) {
    const b = raw[s];
    if (b && typeof b === 'object') {
      out[s] = {
        score: clampInt(b.score, 0, 10000000),
        streak: clampInt(b.streak, 0, 3650),
        cleared: clampInt(b.cleared, 0, 10000),
        total: clampInt(b.total, 0, 10000),
        wrong: clampInt(b.wrong, 0, 10000)
      };
      if (b.mqSolved != null) out[s].mqSolved = clampInt(b.mqSolved, 0, 100000);
    }
  }
  return out;
}

async function ensureSchema(db) {
  if (!db || schemaReady) return;
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS hub_players (
      client_id TEXT PRIMARY KEY,
      anon_tag TEXT NOT NULL,
      streak INTEGER NOT NULL DEFAULT 0,
      score INTEGER NOT NULL DEFAULT 0,
      subjects_done INTEGER NOT NULL DEFAULT 0,
      last_login_at INTEGER NOT NULL DEFAULT 0,
      updated_at INTEGER NOT NULL DEFAULT 0,
      progress_json TEXT NOT NULL DEFAULT '{}'
    )`
  ).run();

  // V1.14テーブルからの自動マイグレーション
  try {
    const info = await db.prepare(`PRAGMA table_info(hub_players)`).all();
    const cols = new Set(((info && info.results) || []).map((c) => c.name));
    if (!cols.has('subjects_done')) {
      await db.prepare(`ALTER TABLE hub_players ADD COLUMN subjects_done INTEGER NOT NULL DEFAULT 0`).run();
    }
    if (!cols.has('progress_json')) {
      await db.prepare(`ALTER TABLE hub_players ADD COLUMN progress_json TEXT NOT NULL DEFAULT '{}'`).run();
    }
  } catch (e) {}

  await db.prepare(`CREATE INDEX IF NOT EXISTS idx_hub_players_score ON hub_players(score DESC, streak DESC, last_login_at DESC)`).run();
  await db.prepare(`CREATE INDEX IF NOT EXISTS idx_hub_players_streak ON hub_players(streak DESC, score DESC, last_login_at DESC)`).run();
  await db.prepare(`CREATE INDEX IF NOT EXISTS idx_hub_players_login ON hub_players(last_login_at DESC, score DESC)`).run();
  schemaReady = true;
}

const memFallback = new Map();

function buildMemoryLeaderboard(myClientId) {
  const records = Array.from(memFallback.values());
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

async function fetchD1Board(db, myClientId, forceFresh = false) {
  const now = Date.now();
  let base = boardCache;
  if (forceFresh || !base || (now - base.ts) >= MEM_TTL_MS) {
    const countRow = await db.prepare(`SELECT COUNT(*) AS cnt FROM hub_players`).first();
    const totalPlayers = Number((countRow && countRow.cnt) || 0);

    const streakRes = await db.prepare(
      `SELECT client_id, anon_tag, streak, score FROM hub_players ORDER BY streak DESC, score DESC, last_login_at DESC LIMIT ?`
    ).bind(MAX_TOP).all();

    const scoreRes = await db.prepare(
      `SELECT client_id, anon_tag, streak, score FROM hub_players ORDER BY score DESC, streak DESC, last_login_at DESC LIMIT ?`
    ).bind(MAX_TOP).all();

    base = {
      totalPlayers,
      streakTopRaw: (streakRes && streakRes.results) || [],
      scoreTopRaw: (scoreRes && scoreRes.results) || [],
      ts: now
    };
    boardCache = base;
  }

  let streakRank = null;
  let scoreRank = null;

  if (myClientId) {
    const si = base.streakTopRaw.findIndex((r) => r.client_id === myClientId);
    const qi = base.scoreTopRaw.findIndex((r) => r.client_id === myClientId);
    if (si >= 0) streakRank = si + 1;
    if (qi >= 0) scoreRank = qi + 1;

    if (streakRank === null || scoreRank === null) {
      const me = await db.prepare(
        `SELECT streak, score, last_login_at FROM hub_players WHERE client_id = ?`
      ).bind(myClientId).first();

      if (me) {
        if (scoreRank === null) {
          const r1 = await db.prepare(
            `SELECT COUNT(*) AS ahead FROM hub_players WHERE score > ? OR (score = ? AND streak > ?) OR (score = ? AND streak = ? AND last_login_at > ?)`
          ).bind(me.score, me.score, me.streak, me.score, me.streak, me.last_login_at).first();
          scoreRank = Number((r1 && r1.ahead) || 0) + 1;
        }
        if (streakRank === null) {
          const r2 = await db.prepare(
            `SELECT COUNT(*) AS ahead FROM hub_players WHERE streak > ? OR (streak = ? AND score > ?) OR (streak = ? AND score = ? AND last_login_at > ?)`
          ).bind(me.streak, me.streak, me.score, me.streak, me.score, me.last_login_at).first();
          streakRank = Number((r2 && r2.ahead) || 0) + 1;
        }
      }
    }
  }

  return {
    totalPlayers: base.totalPlayers,
    myRank: { streakRank, scoreRank },
    streakTop: base.streakTopRaw.map((r, i) => ({
      rank: i + 1,
      anonTag: r.anon_tag,
      streak: Number(r.streak || 0),
      score: Number(r.score || 0),
      isMe: Boolean(myClientId && r.client_id === myClientId)
    })),
    scoreTop: base.scoreTopRaw.map((r, i) => ({
      rank: i + 1,
      anonTag: r.anon_tag,
      streak: Number(r.streak || 0),
      score: Number(r.score || 0),
      isMe: Boolean(myClientId && r.client_id === myClientId)
    }))
  };
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const clientId = sanitizeClientId(url.searchParams.get('clientId'));
  const db = env && env.DOPABEN_DB ? env.DOPABEN_DB : null;

  if (!db) {
    return jsonResponse({
      ok: true,
      mode: 'memory',
      updatedAt: new Date().toISOString(),
      ...buildMemoryLeaderboard(clientId)
    });
  }

  try {
    await ensureSchema(db);
    const board = await fetchD1Board(db, clientId, false);
    return jsonResponse({
      ok: true,
      mode: 'd1',
      updatedAt: new Date().toISOString(),
      ...board
    });
  } catch (e) {
    return jsonResponse({
      ok: false,
      mode: 'd1',
      error: 'd1_error',
      message: String((e && e.message) || e)
    }, 500);
  }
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
  const db = env && env.DOPABEN_DB ? env.DOPABEN_DB : null;
  const now = Date.now();
  const subjectsDone = clampInt(body.subjectsDone, 0, 6);
  const progressObj = sanitizeBreakdown(body.breakdown);
  const progressJson = JSON.stringify(progressObj).slice(0, 8192);

  if (!db) {
    let skippedWrite = false;
    if (action === 'leave' || action === 'delete') {
      memFallback.delete(clientId);
    } else {
      const streak = clampInt(body.streak, 0, 3650);
      const score = clampInt(body.score, 0, 50000000);
      const prev = memFallback.get(clientId);
      const sameData = prev && prev.score === score && prev.streak === streak && prev.progressJson === progressJson;
      const recentLogin = prev && (now - prev.lastLoginAt) < (12 * 60 * 60 * 1000);
      if (sameData && recentLogin) {
        skippedWrite = true;
      } else {
        memFallback.set(clientId, {
          clientId,
          anonTag: anonTag(clientId),
          streak,
          score,
          subjectsDone,
          progressJson,
          lastLoginAt: now
        });
      }
    }
    return jsonResponse({
      ok: true,
      mode: 'memory',
      skippedWrite,
      updatedAt: new Date().toISOString(),
      ...buildMemoryLeaderboard(action === 'leave' ? '' : clientId)
    });
  }

  try {
    await ensureSchema(db);
    let skippedWrite = false;

    if (action === 'leave' || action === 'delete') {
      await db.prepare(`DELETE FROM hub_players WHERE client_id = ?`).bind(clientId).run();
      boardCache = null;
    } else {
      const streak = clampInt(body.streak, 0, 3650);
      const score = clampInt(body.score, 0, 50000000);
      const prev = await db.prepare(
        `SELECT streak, score, subjects_done, last_login_at, progress_json FROM hub_players WHERE client_id = ?`
      ).bind(clientId).first();

      const sameData = prev &&
        Number(prev.score) === score &&
        Number(prev.streak) === streak &&
        Number(prev.subjects_done || 0) === subjectsDone &&
        String(prev.progress_json || '{}') === progressJson;
      const recentLogin = prev && (now - Number(prev.last_login_at || 0)) < (12 * 60 * 60 * 1000);

      if (sameData && recentLogin) {
        skippedWrite = true;
      } else {
        await db.prepare(
          `INSERT INTO hub_players (client_id, anon_tag, streak, score, subjects_done, last_login_at, updated_at, progress_json)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(client_id) DO UPDATE SET
             anon_tag = excluded.anon_tag,
             streak = excluded.streak,
             score = excluded.score,
             subjects_done = excluded.subjects_done,
             last_login_at = excluded.last_login_at,
             updated_at = excluded.updated_at,
             progress_json = excluded.progress_json`
        ).bind(clientId, anonTag(clientId), streak, score, subjectsDone, now, now, progressJson).run();
        boardCache = null;
      }
    }

    const board = await fetchD1Board(db, action === 'leave' ? '' : clientId, !skippedWrite);
    return jsonResponse({
      ok: true,
      mode: 'd1',
      skippedWrite,
      updatedAt: new Date().toISOString(),
      ...board
    });
  } catch (e) {
    return jsonResponse({
      ok: false,
      mode: 'd1',
      error: 'd1_error',
      message: String((e && e.message) || e)
    }, 500);
  }
}
