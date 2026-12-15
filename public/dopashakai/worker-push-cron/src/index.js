/**
 * ドパシャカイ (DOPASHAKAI) - 今日の5問 バックグラウンドPush配信 Cron Worker
 *
 * 5分ごとの Cron Trigger で起動し、Cloudflare KV (`DOPASHAKAI_PUSH`) に登録された
 * 各端末の「ユーザー指定時刻」「最終実施日(lastDate)」「継続日数(streak)」を確認。
 * 今日まだ「今日の5問」を解いていない端末にだけ、Web Push でバックグラウンド通知を送ります。
 */

import { sendWebPush } from './webpush.js';

const SUB_KEY_PREFIX = 'sub:';
const SUB_TTL_SEC = 60 * 60 * 24 * 180;

/**
 * ユーザーのタイムゾーンオフセット (JS Date.getTimezoneOffset() と同じ符号: JST = -540)
 * から、ユーザー現地時刻の YYYY-MM-DD と HH:MM を算出
 */
function getUserLocalClock(nowMs, tzOffsetMin) {
  const offsetMin = Number.isFinite(Number(tzOffsetMin)) ? Number(tzOffsetMin) : -540;
  const localMs = nowMs - offsetMin * 60 * 1000;
  const d = new Date(localMs);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  return {
    today: `${y}-${m}-${day}`,
    hhmm: `${hh}:${mm}`
  };
}

function diffCalendarDays(fromYmd, toYmd) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fromYmd || '') || !/^\d{4}-\d{2}-\d{2}$/.test(toYmd || '')) {
    return 999;
  }
  const [fy, fm, fd] = fromYmd.split('-').map(Number);
  const [ty, tm, td] = toYmd.split('-').map(Number);
  const a = Date.UTC(fy, fm - 1, fd);
  const b = Date.UTC(ty, tm - 1, td);
  return Math.round((b - a) / 86400000);
}

function buildReminderPayload(record, today) {
  const streak = Number(record.streak) || 0;
  const diff = record.lastDate ? diffCalendarDays(record.lastDate, today) : 999;

  let title = '🔥 ドパシャカイ「今日の5問」の時間です！';
  let body = '各学年の全単元から毎日ランダム5問。今日クリアして継続日数を伸ばそう！';

  if (streak > 0 && diff === 2) {
    title = '⚠️ 連続記録リセットのピンチ！';
    body = `昨日お休み中！今日「今日の5問」を解かないと ${streak}日継続がリセットされます。`;
  } else if (streak > 0 && diff === 1) {
    body = `現在 ${streak}日継続中！今日も5問クリアして ${streak + 1}日目に伸ばそう！`;
  }

  return {
    title,
    body,
    url: './',
    tag: 'dopashakai-daily-reminder'
  };
}

async function runDailyPushSweep(env) {
  const kv = env && env.DOPASHAKAI_PUSH ? env.DOPASHAKAI_PUSH : null;
  const publicKey = env && env.VAPID_PUBLIC_KEY ? String(env.VAPID_PUBLIC_KEY).trim() : '';
  const privateKey = env && env.VAPID_PRIVATE_KEY ? String(env.VAPID_PRIVATE_KEY).trim() : '';
  const subject = env && env.VAPID_SUBJECT ? String(env.VAPID_SUBJECT).trim() : 'mailto:admin@example.com';

  if (!kv || !publicKey || !privateKey) {
    return { ok: false, error: 'missing_kv_or_vapid', checked: 0, sent: 0, expired: 0, skipped: 0 };
  }

  const nowMs = Date.now();
  let cursor = undefined;
  let guard = 0;
  let checked = 0;
  let sent = 0;
  let expired = 0;
  let skipped = 0;
  let failed = 0;

  do {
    const listRes = await kv.list({ prefix: SUB_KEY_PREFIX, cursor, limit: 1000 });
    for (const item of listRes.keys) {
      checked += 1;
      let record = null;
      try {
        record = await kv.get(item.name, 'json');
      } catch (e) {
        skipped += 1;
        continue;
      }
      if (!record || !record.subscription || !record.subscription.endpoint) {
        skipped += 1;
        continue;
      }

      const { today, hhmm } = getUserLocalClock(nowMs, record.tzOffsetMin);

      // すでに今日「今日の5問」を実施済みならスキップ
      if (record.lastDate === today) {
        skipped += 1;
        continue;
      }
      // 今日すでに通知を送信済みなら二重送信しない
      if (record.lastNotifiedDate === today) {
        skipped += 1;
        continue;
      }
      // ユーザー指定時刻より前ならまだ送らない
      const targetTime = /^\d{2}:\d{2}$/.test(record.time || '') ? record.time : '20:00';
      if (hhmm < targetTime) {
        skipped += 1;
        continue;
      }

      const payload = buildReminderPayload(record, today);
      try {
        const res = await sendWebPush(record.subscription, payload, { publicKey, privateKey, subject });
        if (res.ok) {
          sent += 1;
          record.lastNotifiedDate = today;
          record.updatedAt = new Date(nowMs).toISOString();
          await kv.put(item.name, JSON.stringify(record), { expirationTtl: SUB_TTL_SEC });
        } else if (res.expired) {
          expired += 1;
          await kv.delete(item.name);
        } else {
          failed += 1;
        }
      } catch (e) {
        failed += 1;
      }
    }

    cursor = listRes.list_complete ? undefined : listRes.cursor;
    guard += 1;
  } while (cursor && guard < 20);

  return { ok: true, checked, sent, expired, skipped, failed, at: new Date(nowMs).toISOString() };
}

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(runDailyPushSweep(env));
  },

  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/health') {
      return new Response(JSON.stringify({ ok: true, service: 'dopashakai-push-cron' }), {
        headers: { 'Content-Type': 'application/json; charset=utf-8' }
      });
    }
    return new Response('DOPASHAKAI Push Cron Worker is running.', { status: 200 });
  }
};
