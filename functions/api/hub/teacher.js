/**
 * ドパ勉ハブ - 教師用モニター API (V1.15 Cloudflare D1 詳細進捗対応版)
 * D1 バインディング名: DOPABEN_DB
 * 各プレイヤーの「匿名ID・最終ログイン・合計スコア・継続日数・6教科詳細進捗」を返す。
 */

const DEFAULT_TEACHER_PASSWORD = '19781007';

let schemaReady = false;
let cacheData = null;
let cacheTs = 0;
const CACHE_TTL_MS = 15000;

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, max-age=0'
    }
  });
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
  schemaReady = true;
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

  const db = env && env.DOPABEN_DB ? env.DOPABEN_DB : null;
  const players = [];

  if (db) {
    try {
      await ensureSchema(db);
      const res = await db.prepare(
        `SELECT anon_tag, score, streak, subjects_done, last_login_at, updated_at, progress_json
         FROM hub_players
         ORDER BY last_login_at DESC, score DESC
         LIMIT 500`
      ).all();
      const rows = (res && res.results) || [];
      for (const r of rows) {
        let progress = {};
        try {
          if (r.progress_json) progress = JSON.parse(r.progress_json);
        } catch (e) {}
        players.push({
          anonTag: String(r.anon_tag || 'プレイヤー #0000'),
          score: Math.max(0, Math.floor(Number(r.score || 0))),
          streak: Math.max(0, Math.floor(Number(r.streak || 0))),
          subjectsDone: Math.max(0, Math.floor(Number(r.subjects_done || 0))),
          lastLoginAt: Number(r.last_login_at || 0),
          updatedAt: Number(r.updated_at || r.last_login_at || 0),
          progress
        });
      }
    } catch (e) {
      return jsonResponse({
        ok: false,
        error: 'd1_error',
        message: String((e && e.message) || e)
      }, 500);
    }
  }

  const payload = {
    ok: true,
    mode: db ? 'd1' : 'memory',
    dbConnected: Boolean(db),
    totalPlayers: players.length,
    players,
    generatedAt: new Date().toISOString()
  };

  cacheData = payload;
  cacheTs = now;
  return jsonResponse(payload);
}
