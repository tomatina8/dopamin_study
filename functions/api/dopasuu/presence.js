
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
 * ドパスウ (DOPASUGAKU) - アクティブユーザー計測 Cloudflare Pages Function
 * エンドポイント: POST /api/presence
 *
 * 動作モード:
 * 1. KVバインディング `DOPASUGAKU_PRESENCE` が設定されている場合:
 *    Cloudflare KV にセッションを保存 (TTL: 120秒) し、全エッジ拠点で正確なアクティブ人数を集計。
 * 2. KV未設定の場合:
 *    Worker Isolate 内メモリ (Map) に保持 (有効期限: 90秒) する簡易モードで自動動作。
 */

const DEFAULT_TEACHER_PASSWORD = '19781007';
const MEMORY_TTL_MS = 90 * 1000;
const KV_TTL_SEC = 120; // Cloudflare KVの最小TTLは60秒

// KV未設定時のフォールバック用インメモリストア
const memorySessions = new Map();

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, max-age=0'
    }
  });
}

function sanitizeSessionId(raw) {
  const s = String(raw || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  return s.length >= 6 ? s : '';
}

function sanitizeLabel(raw, fallback = 'home') {
  const s = String(raw || fallback).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
  return s || fallback;
}

function pruneMemory(now) {
  for (const [key, val] of memorySessions.entries()) {
    if (!val || now - val.ts > MEMORY_TTL_MS) {
      memorySessions.delete(key);
    }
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

  const action = String(body.action || 'heartbeat');
  const kv = env && env.DOPASUGAKU_PRESENCE ? env.DOPASUGAKU_PRESENCE : null || createScopedKv(env.DOPABEN_KV, 'dopasuu:presence');
  const now = Date.now();

  // 1. クライアントからの生存報告 (heartbeat)
  if (action === 'heartbeat') {
    const sid = sanitizeSessionId(body.sessionId);
    if (!sid) {
      return jsonResponse({ ok: false, error: 'invalid_session' }, 400);
    }
    const view = sanitizeLabel(body.view, 'home');
    const grade = sanitizeLabel(body.grade, 'none');
    const step = sanitizeLabel(body.step, 'none');

    const meta = { view, grade, step, ts: now };

    if (kv) {
      try {
        await kv.put(`active:${sid}`, JSON.stringify(meta), {
          expirationTtl: KV_TTL_SEC,
          metadata: meta
        });
        return jsonResponse({ ok: true, mode: 'kv' });
      } catch (e) {
        // KV書き込みエラー時はメモリへフォールバック
      }
    }

    pruneMemory(now);
    memorySessions.set(sid, meta);
    return jsonResponse({ ok: true, mode: 'memory' });
  }

  // 2. ページ離脱通知 (leave)
  if (action === 'leave') {
    const sid = sanitizeSessionId(body.sessionId);
    if (!sid) return jsonResponse({ ok: true });

    if (kv) {
      try {
        await kv.delete(`active:${sid}`);
      } catch (e) {}
    }
    memorySessions.delete(sid);
    return jsonResponse({ ok: true });
  }

  // 3. 教師用アクティブ人数取得 (stats)
  if (action === 'stats') {
    const expected = (env && env.TEACHER_PASSWORD) ? String(env.TEACHER_PASSWORD) : DEFAULT_TEACHER_PASSWORD;
    const provided = String(body.password || '');

    if (provided !== expected) {
      return jsonResponse({ ok: false, error: 'unauthorized', message: 'パスワードが正しくありません。' }, 401);
    }

    const breakdown = {
      home: 0,
      phy: 0,
      che: 0,
      bio: 0,
      ear: 0,
      flow: 0,
      other: 0
    };

    const tally = (meta) => {
      if (!meta) {
        breakdown.other += 1;
        return;
      }
      if (meta.view === 'phy') breakdown.phy += 1;
      else if (meta.view === 'che') breakdown.che += 1;
      else if (meta.view === 'bio') breakdown.bio += 1;
      else if (meta.view === 'ear') breakdown.ear += 1;
      else if (meta.view === 'flow') breakdown.flow += 1;
      else if (meta.view === 'home') breakdown.home += 1;
      else breakdown.other += 1;
    };

    if (kv) {
      try {
        let count = 0;
        let cursor = undefined;
        let guard = 0;
        do {
          const listRes = await kv.list({ prefix: 'active:', cursor, limit: 1000 });
          for (const key of listRes.keys) {
            const m = key.metadata || null;
            if (m && m.ts && now - m.ts > KV_TTL_SEC * 1000) continue;
            count += 1;
            tally(m);
          }
          cursor = listRes.list_complete ? undefined : listRes.cursor;
          guard += 1;
        } while (cursor && guard < 10);

        return jsonResponse({
          ok: true,
          mode: 'kv',
          activeUsers: count,
          breakdown,
          updatedAt: new Date(now).toISOString()
        });
      } catch (e) {
        // KV読み取り失敗時はメモリへフォールバック
      }
    }

    pruneMemory(now);
    let count = 0;
    for (const meta of memorySessions.values()) {
      count += 1;
      tally(meta);
    }

    return jsonResponse({
      ok: true,
      mode: 'memory',
      activeUsers: count,
      breakdown,
      updatedAt: new Date(now).toISOString()
    });
  }

  return jsonResponse({ ok: false, error: 'unknown_action' }, 400);
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    }
  });
}