/**
 * ドパ勉ハブ - 教師用 全体稼働・他ユーザー進捗モニター Cloudflare Pages Function (V1.7)
 * エンドポイント:
 *   POST /api/hub/teacher  body: { password, groupCode? }
 *
 * DOPABEN_KV から全5教科および他ユーザーの進捗を一括集計して返却します：
 * - リアルタイムオンライン人数（presence）
 * - 5教科別の参加人数・平均スコア・最高継続日数・通知登録数
 * - クラスコード（groupCode）別の参加人数・平均/最高スコア
 * - 生徒（他ユーザー）別の総合スコア・継続日数・5教科進捗内訳・最終更新日時
 */

const DEFAULT_TEACHER_PASSWORD = '19781007';
const SUBJECTS = [
  { slug: 'dopatan', name: 'ドパタン（英単語）' },
  { slug: 'dopabun', name: 'ドパブン（英文法）' },
  { slug: 'dopasuu', name: 'ドパスウ（中学数学）' },
  { slug: 'doparika', name: 'ドパリカ（中学理科）' },
  { slug: 'dopashakai', name: 'ドパシャカイ（中学社会）' }
];

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, max-age=0'
    }
  });
}

function makeAnonTag(rawId) {
  const str = String(rawId || '');
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return 'プレイヤー #' + String((h >>> 0) % 10000).padStart(4, '0');
}

function sanitizeGroup(raw) {
  return String(raw || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 12);
}

async function listKeysCount(kv, prefix) {
  if (!kv) return { count: 0, keys: [] };
  let keys = [];
  let cursor = undefined;
  let pages = 0;
  do {
    const res = await kv.list({ prefix, limit: 1000, cursor });
    if (res && Array.isArray(res.keys)) keys = keys.concat(res.keys);
    cursor = res && !res.list_complete ? res.cursor : undefined;
    pages++;
  } while (cursor && pages < 5);
  return { count: keys.length, keys };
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

  const filterGroup = sanitizeGroup(body.groupCode || '');
  const kv = env && env.DOPABEN_KV;
  const kvConnected = Boolean(kv);

  const subjectStudentFallback = [];

  const summary = await Promise.all(SUBJECTS.map(async (subj) => {
    if (!kv) {
      return {
        slug: subj.slug,
        name: subj.name,
        onlineCount: 0,
        rankingPlayers: 0,
        pushSubscribers: 0,
        topScore: 0,
        topStreak: 0,
        avgScore: 0
      };
    }

    const [pres, rankList, pushList] = await Promise.all([
      listKeysCount(kv, `${subj.slug}:presence:`),
      listKeysCount(kv, `${subj.slug}:ranking:`),
      listKeysCount(kv, `${subj.slug}:push:`)
    ]);

    let topScore = 0;
    let topStreak = 0;
    let sumScore = 0;
    let validRank = 0;

    const sampleKeys = rankList.keys.slice(0, 150);
    const vals = await Promise.all(sampleKeys.map(async (k) => {
      try {
        const raw = await kv.get(k.name);
        return raw ? { key: k.name, val: JSON.parse(raw) } : null;
      } catch (e) { return null; }
    }));

    vals.forEach((entry) => {
      if (!entry || !entry.val || typeof entry.val !== 'object') return;
      const v = entry.val;
      const gc = sanitizeGroup(v.groupCode);
      if (filterGroup && gc !== filterGroup) return;
      const sc = Number(v.score || 0);
      const st = Number(v.streak || 0);
      if (sc > topScore) topScore = sc;
      if (st > topStreak) topStreak = st;
      sumScore += sc;
      validRank += 1;

      const rawId = v.clientId || entry.key.split(':').pop();
      subjectStudentFallback.push({
        slug: subj.slug,
        anonTag: v.anonTag || makeAnonTag(rawId),
        groupCode: gc || '未設定',
        score: sc,
        streak: st,
        updatedAt: Number(v.updatedAt) || 0
      });
    });

    return {
      slug: subj.slug,
      name: subj.name,
      onlineCount: pres.count,
      rankingPlayers: filterGroup ? validRank : rankList.count,
      pushSubscribers: pushList.count,
      topScore,
      topStreak,
      avgScore: validRank > 0 ? Math.round(sumScore / validRank) : 0
    };
  }));

  const hubRank = kv ? await listKeysCount(kv, 'hub:ranking:') : { count: 0, keys: [] };
  const classMap = {};
  const students = [];

  if (kv && hubRank.keys.length) {
    const hubSample = hubRank.keys.slice(0, 200);
    const hubVals = await Promise.all(hubSample.map(async (k) => {
      try {
        const raw = await kv.get(k.name);
        return raw ? { key: k.name, val: JSON.parse(raw) } : null;
      } catch (e) { return null; }
    }));

    hubVals.forEach((entry) => {
      if (!entry || !entry.val || typeof entry.val !== 'object') return;
      const v = entry.val;
      const gc = sanitizeGroup(v.groupCode) || '未設定';
      const sc = Number(v.score || 0);
      const st = Number(v.streak || 0);
      const sd = Number(v.subjectsDone || 0);
      const rawId = v.clientId || entry.key.split(':').pop();
      const upd = Number(v.updatedAt) || 0;

      if (!classMap[gc]) {
        classMap[gc] = { code: gc, players: 0, sumScore: 0, topScore: 0, topStreak: 0, sumSubjects: 0 };
      }
      const c = classMap[gc];
      c.players += 1;
      c.sumScore += sc;
      c.sumSubjects += sd;
      if (sc > c.topScore) c.topScore = sc;
      if (st > c.topStreak) c.topStreak = st;

      if (!filterGroup || gc === filterGroup) {
        students.push({
          source: 'hub',
          anonTag: v.anonTag || makeAnonTag(rawId),
          groupCode: gc,
          score: sc,
          streak: st,
          subjectsDone: sd,
          breakdown: v.breakdown || null,
          updatedAt: upd
        });
      }
    });
  }

  // ハブ未登録でも各教科ランキングに登録されている生徒を補完表示
  if (!students.length && subjectStudentFallback.length) {
    const mergedByTag = {};
    subjectStudentFallback.forEach((row) => {
      const k = `${row.anonTag}__${row.groupCode}`;
      if (!mergedByTag[k]) {
        mergedByTag[k] = {
          source: 'subject',
          anonTag: row.anonTag,
          groupCode: row.groupCode,
          score: 0,
          streak: 0,
          subjectsDone: 0,
          breakdown: {},
          updatedAt: 0
        };
      }
      const m = mergedByTag[k];
      m.score += row.score;
      if (row.streak > m.streak) m.streak = row.streak;
      if (row.updatedAt > m.updatedAt) m.updatedAt = row.updatedAt;
      if (!m.breakdown[row.slug]) {
        m.subjectsDone += 1;
        m.breakdown[row.slug] = { score: row.score, streak: row.streak };
      }
    });
    Object.values(mergedByTag).forEach((s) => {
      students.push(s);
      const gc = s.groupCode || '未設定';
      if (!classMap[gc]) {
        classMap[gc] = { code: gc, players: 0, sumScore: 0, topScore: 0, topStreak: 0, sumSubjects: 0 };
      }
      const c = classMap[gc];
      c.players += 1;
      c.sumScore += s.score;
      c.sumSubjects += s.subjectsDone;
      if (s.score > c.topScore) c.topScore = s.score;
      if (s.streak > c.topStreak) c.topStreak = s.streak;
    });
  }

  const classes = Object.values(classMap).map((c) => ({
    code: c.code,
    players: c.players,
    avgScore: c.players > 0 ? Math.round(c.sumScore / c.players) : 0,
    topScore: c.topScore,
    topStreak: c.topStreak,
    avgSubjects: c.players > 0 ? Number((c.sumSubjects / c.players).toFixed(1)) : 0
  })).sort((a, b) => {
    if (a.code === '未設定') return 1;
    if (b.code === '未設定') return -1;
    return b.players - a.players || a.code.localeCompare(b.code);
  });

  students.sort((a, b) => b.score - a.score || b.streak - a.streak || b.updatedAt - a.updatedAt);

  return jsonResponse({
    ok: true,
    kvConnected,
    checkedAt: new Date().toISOString(),
    filterGroup,
    totals: {
      onlineCount: summary.reduce((a, b) => a + b.onlineCount, 0),
      hubRankingPlayers: Math.max(hubRank.count, students.length),
      pushSubscribers: summary.reduce((a, b) => a + b.pushSubscribers, 0),
      classCount: classes.filter((c) => c.code !== '未設定').length
    },
    subjects: summary,
    classes,
    students: students.slice(0, 200)
  });
}
