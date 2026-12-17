/* ドパ勉シリーズ 共通モチベーションエンジン (motivation.js) V1.7
 * - 5教科横断 今日のドパ勉ミッション & ハブ総合ストリーク
 * - ストリーク凍結（🛡️ お休みガード券：7日連続ごとに獲得・最大3枚）
 * - 週間/月間ヒートマップ（56日） & 先週の自分との比較
 * - 入試・テスト本番カウントダウン & 今日の合格力ゲージ
 * - 60秒スピードアタック & ボス戦の戦績保存
 * - 忘却曲線リベンジ復習 (1日後 -> 3日後 -> 7日後 -> 完全定着)
 * - クラス／グループコード & 端末間データ引き継ぎ
 * - 先生からの課題（課題リンク受信・進捗追跡）
 * - 問題ごとの ⭐要復習ブックマーク & ひとことメモ（マイ苦手帳）
 * - 5教科ミニ模試履歴
 */
window.DopabenMotivation = (function () {
  'use strict';

  const KEY = 'dopaben_motivation_v1';
  const SNAP_KEY = 'dopaben_motivation_snap_v1';
  const APP_SLUGS = ['dopatan', 'dopabun', 'dopasuu', 'doparika', 'dopashakai', 'dopakoku'];
  const APP_META = {
    dopatan: { name: 'ドパタン', short: '英単語', color: '#f59e0b', url: './dopatan/' },
    dopabun: { name: 'ドパブン', short: '英文法', color: '#2563eb', url: './dopabun/' },
    dopasuu: { name: 'ドパスウ', short: '数学', color: '#4f46e5', url: './dopasuu/' },
    doparika: { name: 'ドパリカ', short: '理科', color: '#0891b2', url: './doparika/' },
    dopashakai: { name: 'ドパシャカイ', short: '社会', color: '#059669', url: './dopashakai/' },
    dopakoku: { name: 'ドパコク', short: '国語', color: '#e11d48', url: './dopakoku/' }
  };

  function pad2(n) { return String(n).padStart(2, '0'); }

  function dateKey(d) {
    const dt = d || new Date();
    return dt.getFullYear() + '-' + pad2(dt.getMonth() + 1) + '-' + pad2(dt.getDate());
  }

  function addDays(baseDateStr, delta) {
    const [y, m, d] = baseDateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d + delta);
    return dateKey(dt);
  }

  function daysBetween(aStr, bStr) {
    if (!aStr || !bStr) return 9999;
    const [ay, am, ad] = aStr.split('-').map(Number);
    const [by, bm, bd] = bStr.split('-').map(Number);
    const ta = Date.UTC(ay, am - 1, ad);
    const tb = Date.UTC(by, bm - 1, bd);
    return Math.round((tb - ta) / 86400000);
  }

  function defaultExamDate() {
    const now = new Date();
    let y = now.getFullYear();
    if (now.getMonth() >= 2) y += 1;
    return y + '-03-01';
  }

  function defaultData() {
    return {
      version: 1,
      dailyLog: {},
      streak: 0,
      bestStreak: 0,
      lastActiveDate: '',
      shields: 1,
      lastShieldMilestone: 0,
      shieldUsedDates: [],
      lastShieldNotice: '',
      goal: {
        title: '高校入試本番',
        date: defaultExamDate(),
        dailyTarget: 20
      },
      battle: {
        speedBest: { all: 0, dopatan: 0, dopabun: 0, dopasuu: 0, doparika: 0, dopashakai: 0, dopakoku: 0 },
        bossesDefeated: [],
        totalBossWins: 0
      },
      revengeQueue: [],
      groupCode: '',
      bookmarks: [],
      assignments: [],
      mockHistory: []
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return defaultData();
      const d = JSON.parse(raw);
      const base = defaultData();
      const merged = Object.assign({}, base, d);
      merged.dailyLog = d.dailyLog && typeof d.dailyLog === 'object' ? d.dailyLog : {};
      merged.shieldUsedDates = Array.isArray(d.shieldUsedDates) ? d.shieldUsedDates : [];
      merged.goal = Object.assign({}, base.goal, d.goal || {});
      merged.battle = Object.assign({}, base.battle, d.battle || {});
      merged.battle.speedBest = Object.assign({}, base.battle.speedBest, (d.battle && d.battle.speedBest) || {});
      merged.battle.bossesDefeated = Array.isArray(merged.battle.bossesDefeated) ? merged.battle.bossesDefeated : [];
      merged.revengeQueue = Array.isArray(d.revengeQueue) ? d.revengeQueue : [];
      merged.groupCode = typeof d.groupCode === 'string' ? d.groupCode : '';
      merged.bookmarks = Array.isArray(d.bookmarks) ? d.bookmarks : [];
      merged.assignments = Array.isArray(d.assignments) ? d.assignments : [];
      merged.mockHistory = Array.isArray(d.mockHistory) ? d.mockHistory : [];
      return merged;
    } catch (e) {
      return defaultData();
    }
  }

  function save(data) {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch (e) {}
  }

  function ensureDay(data, dk) {
    if (!data.dailyLog[dk]) {
      data.dailyLog[dk] = {
        total: 0,
        correct: 0,
        apps: { dopatan: 0, dopabun: 0, dopasuu: 0, doparika: 0, dopashakai: 0, dopakoku: 0 },
        dailyCleared: []
      };
    }
    const day = data.dailyLog[dk];
    if (!day.apps) day.apps = { dopatan: 0, dopabun: 0, dopasuu: 0, doparika: 0, dopashakai: 0, dopakoku: 0 };
    if (!Array.isArray(day.dailyCleared)) day.dailyCleared = [];
    return day;
  }

  function getCumulativeSubjectTotal(data, slug) {
    let sum = 0;
    Object.values(data.dailyLog || {}).forEach((d) => {
      if (d && d.apps) {
        if (slug === 'all') {
          sum += Number(d.total || 0);
        } else {
          sum += Number(d.apps[slug] || 0);
        }
      }
    });
    return sum;
  }

  // 各アプリ既存の localStorage 変化を自動検知してモチベーションログへ同期
  function syncFromAppStorages() {
    const data = load();
    const today = dateKey();
    let snap = {};
    try { snap = JSON.parse(localStorage.getItem(SNAP_KEY) || '{}') || {}; } catch (e) { snap = {}; }

    const readers = {
      dopatan: () => {
        const raw = localStorage.getItem('dopatan_save_v2') || localStorage.getItem('dopatan_save_v1');
        if (!raw) return null;
        const p = JSON.parse(raw);
        const score = Number(p.totalScore || 0);
        const d = p.daily || {};
        const cleared = !!(
          d.lastDate === today ||
          d.lastCompletedDate === today ||
          (d.completedByDate && d.completedByDate[today])
        );
        return { score, cleared, ptsPerQ: 120 };
      },
      dopabun: () => {
        const raw = localStorage.getItem('dopabun_save_v1');
        if (!raw) return null;
        const p = JSON.parse(raw);
        const score = Number(p.totalScore || 0);
        const todayMap = p.daily && p.daily.completedDates && p.daily.completedDates[today];
        const cleared = !!(todayMap && Object.keys(todayMap).length > 0);
        return { score, cleared };
      },
      dopasuu: () => {
        const raw = localStorage.getItem('dopasuu_state_v1');
        if (!raw) return null;
        const p = JSON.parse(raw);
        const score = Number(p.totalScore || 0);
        const cleared = !!(p.daily && p.daily.lastDate === today);
        return { score, cleared };
      },
      doparika: () => {
        const raw = localStorage.getItem('doparika_progress_v1');
        if (!raw) return null;
        const p = JSON.parse(raw);
        const score = Number(p.totalScore || 0);
        const cleared = !!(p.daily && p.daily.lastDate === today);
        return { score, cleared };
      },
      dopakoku: () => {
        const raw = localStorage.getItem('dopakoku_save_v1');
        if (!raw) return null;
        const p = JSON.parse(raw);
        const score = Number(p.score || 0);
        const cleared = !!(p && p.dailyDate === today && p.dailyDone);
        return { score, cleared };
      },
      dopashakai: () => {
        const raw = localStorage.getItem('dopashakai_progress_v1');
        if (!raw) return null;
        const p = JSON.parse(raw);
        const score = Number(p.totalScore || 0);
        const cleared = !!(p.daily && p.daily.lastDate === today);
        return { score, cleared };
      }
    };

    let changed = false;
    APP_SLUGS.forEach((slug) => {
      try {
        const cur = readers[slug]();
        if (!cur) return;
        const prev = snap[slug];
        const prevScore = prev ? Number(prev.score || 0) : 0;
        if (cur.score > prevScore) {
          const diffPts = cur.score - prevScore;
          const unitPts = cur.ptsPerQ || 12;
          const estQ = Math.max(1, Math.min(30, Math.round(diffPts / unitPts)));
          const day = ensureDay(data, today);
          day.total += estQ;
          day.correct += estQ;
          day.apps[slug] = (day.apps[slug] || 0) + estQ;
          touchStreak(data, today);
          changed = true;
        }
        if (cur.cleared) {
          const day = ensureDay(data, today);
          if (!day.dailyCleared.includes(slug)) {
            day.dailyCleared.push(slug);
            if ((day.apps[slug] || 0) === 0) {
              day.apps[slug] = 5;
              day.total += 5;
              day.correct += 4;
            }
            touchStreak(data, today);
            changed = true;
          }
        }
        snap[slug] = { score: cur.score, date: today };
      } catch (e) {}
    });

    evaluateStreakAndShield(data, today);
    if (changed) save(data);
    try { localStorage.setItem(SNAP_KEY, JSON.stringify(snap)); } catch (e) {}
    return data;
  }

  function evaluateStreakAndShield(data, today) {
    if (!data.lastActiveDate || data.streak <= 0) return;
    const gap = daysBetween(data.lastActiveDate, today);
    if (gap <= 1) return;
    if (gap === 2) {
      const yesterday = addDays(today, -1);
      if (data.shieldUsedDates.includes(yesterday)) return;
      if ((data.shields || 0) >= 1) {
        data.shields -= 1;
        data.shieldUsedDates.push(yesterday);
        data.lastActiveDate = yesterday;
        data.lastShieldNotice = `🛡️ お休みガード券を1枚自動使用し、連続記録（${data.streak}日）を保護しました！`;
        save(data);
        return;
      }
    }
    if (gap >= 2) {
      data.streak = 0;
      data.lastShieldMilestone = 0;
      save(data);
    }
  }

  function touchStreak(data, today) {
    evaluateStreakAndShield(data, today);
    if (data.lastActiveDate === today) return;
    if (data.lastActiveDate && daysBetween(data.lastActiveDate, today) === 1) {
      data.streak = (data.streak || 0) + 1;
    } else {
      data.streak = 1;
    }
    data.lastActiveDate = today;
    if (data.streak > (data.bestStreak || 0)) data.bestStreak = data.streak;

    const milestone = Math.floor(data.streak / 7);
    if (milestone > (data.lastShieldMilestone || 0)) {
      data.lastShieldMilestone = milestone;
      if ((data.shields || 0) < 3) {
        data.shields = Math.min(3, (data.shields || 0) + 1);
        data.lastShieldNotice = `🎉 ${data.streak}日連続達成！🛡️ お休みガード券を1枚獲得しました！`;
      }
    }
  }

  function recordActivity(slug, totalDelta, correctDelta, dailyCleared) {
    const data = load();
    const today = dateKey();
    const day = ensureDay(data, today);
    const t = Math.max(0, Math.floor(Number(totalDelta) || 0));
    const c = Math.max(0, Math.min(t, Math.floor(Number(correctDelta) || 0)));
    day.total += t;
    day.correct += c;
    if (slug && APP_SLUGS.includes(slug)) {
      day.apps[slug] = (day.apps[slug] || 0) + t;
      if (dailyCleared && !day.dailyCleared.includes(slug)) {
        day.dailyCleared.push(slug);
      }
    }
    if (t > 0 || dailyCleared) touchStreak(data, today);
    save(data);
    return data;
  }

  function useShieldForToday() {
    const data = load();
    const today = dateKey();
    if (data.lastActiveDate === today) {
      return { ok: false, message: '今日はすでに学習記録があるため、お休みガード券は不要です！' };
    }
    if ((data.shields || 0) < 1) {
      return { ok: false, message: 'お休みガード券がありません（7日連続学習で1枚獲得できます）' };
    }
    data.shields -= 1;
    if (!data.shieldUsedDates.includes(today)) data.shieldUsedDates.push(today);
    data.lastActiveDate = today;
    data.lastShieldNotice = `🛡️ 本日（${today}）をお休み保護にしました。連続記録（${data.streak}日）は守られます！`;
    save(data);
    return { ok: true, message: data.lastShieldNotice };
  }

  function updateGoal(title, dateStr, dailyTarget) {
    const data = load();
    if (title) data.goal.title = String(title).trim().slice(0, 30);
    if (/^\d{4}-\d{2}-\d{2}$/.test(String(dateStr || ''))) data.goal.date = dateStr;
    const tgt = Math.max(5, Math.min(200, Math.floor(Number(dailyTarget) || 20)));
    data.goal.dailyTarget = tgt;
    save(data);
    return data.goal;
  }

  function recordBattleResult(mode, subject, score, solved, correct, bossWon) {
    const data = load();
    const subj = subject || 'all';
    if (mode === 'speed') {
      const prev = Number(data.battle.speedBest[subj] || 0);
      if (score > prev) data.battle.speedBest[subj] = score;
    } else if (mode === 'boss' && bossWon) {
      data.battle.totalBossWins = (data.battle.totalBossWins || 0) + 1;
      if (!data.battle.bossesDefeated.includes(subj)) {
        data.battle.bossesDefeated.push(subj);
      }
    }
    save(data);
    const appSlug = APP_SLUGS.includes(subj) ? subj : 'dopatan';
    recordActivity(appSlug, solved, correct, false);
    return load();
  }

  function getTodaySummary() {
    const data = syncFromAppStorages();
    const today = dateKey();
    const day = ensureDay(data, today);
    const activeApps = APP_SLUGS.filter((s) => (day.apps[s] || 0) > 0 || day.dailyCleared.includes(s));
    const target = data.goal.dailyTarget || 20;
    const gaugePct = Math.min(100, Math.round((day.total / target) * 100));
    const acc = day.total > 0 ? Math.round((day.correct / day.total) * 100) : 0;

    const missions = [
      { id: 'm_10q', label: '合計10問以上解く', done: day.total >= 10, progress: `${Math.min(10, day.total)}/10` },
      { id: 'm_2subj', label: '2教科以上に挑戦する', done: activeApps.length >= 2, progress: `${Math.min(2, activeApps.length)}/2` },
      { id: 'm_daily', label: '「今日の5問/10問」を1教科クリア', done: day.dailyCleared.length >= 1, progress: `${Math.min(1, day.dailyCleared.length)}/1` }
    ];

    const daysLeft = Math.max(0, daysBetween(today, data.goal.date));

    return {
      today,
      day,
      activeApps,
      target,
      gaugePct,
      acc,
      missions,
      missionsDone: missions.filter((m) => m.done).length,
      streak: data.streak || 0,
      bestStreak: data.bestStreak || 0,
      shields: data.shields || 0,
      lastShieldNotice: data.lastShieldNotice || '',
      goal: data.goal,
      daysLeft,
      battle: data.battle
    };
  }

  function getWeeklyComparison() {
    const data = load();
    const today = dateKey();
    const sumRange = (startOffset, endOffset) => {
      let total = 0, correct = 0, activeDays = 0;
      const appSet = new Set();
      for (let i = startOffset; i <= endOffset; i++) {
        const dk = addDays(today, -i);
        const d = data.dailyLog[dk];
        if (d && d.total > 0) {
          total += d.total;
          correct += d.correct || 0;
          activeDays += 1;
          APP_SLUGS.forEach((s) => { if (d.apps && d.apps[s] > 0) appSet.add(s); });
        }
      }
      return { total, correct, acc: total > 0 ? Math.round((correct / total) * 100) : 0, activeDays, subjects: appSet.size };
    };
    const thisWeek = sumRange(0, 6);
    const lastWeek = sumRange(7, 13);
    return {
      thisWeek,
      lastWeek,
      diffTotal: thisWeek.total - lastWeek.total,
      diffAcc: thisWeek.acc - lastWeek.acc,
      diffDays: thisWeek.activeDays - lastWeek.activeDays
    };
  }

  function getHeatmap(daysCount) {
    const n = daysCount || 56;
    const data = load();
    const today = dateKey();
    const out = [];
    for (let i = n - 1; i >= 0; i--) {
      const dk = addDays(today, -i);
      const d = data.dailyLog[dk];
      const total = d ? (d.total || 0) : 0;
      const shielded = data.shieldUsedDates.includes(dk);
      let level = 0;
      if (total >= 30) level = 4;
      else if (total >= 15) level = 3;
      else if (total >= 6) level = 2;
      else if (total >= 1) level = 1;
      out.push({ date: dk, total, level, shielded });
    }
    return out;
  }

  function clearShieldNotice() {
    const data = load();
    data.lastShieldNotice = '';
    save(data);
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('DOMContentLoaded', () => {
      setTimeout(syncFromAppStorages, 400);
    });
    window.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') syncFromAppStorages();
    });
  }

  // ===== 忘却曲線リベンジ復習 (1日後 -> 3日後 -> 7日後 -> 完全定着) =====
  const REVENGE_INTERVALS = [1, 3, 7];

  function makeQuestionId(prompt) {
    return String(prompt || '').trim().slice(0, 80);
  }

  function addRevengeItem(item) {
    if (!item || !item.prompt || !item.answer || !Array.isArray(item.choices)) return;
    const data = load();
    const today = dateKey();
    const id = makeQuestionId(item.prompt);
    const existing = data.revengeQueue.find(x => x.id === id);
    if (existing) {
      existing.stage = 0;
      existing.nextDue = addDays(today, 1);
      existing.wrongCount = (existing.wrongCount || 1) + 1;
      existing.mastered = false;
    } else {
      data.revengeQueue.unshift({
        id,
        tag: String(item.tag || '復習'),
        subject: String(item.subject || 'all'),
        prompt: String(item.prompt),
        choices: item.choices.slice(0, 4),
        answer: String(item.answer),
        explain: String(item.explain || ''),
        stage: 0,
        nextDue: addDays(today, 1),
        addedDate: today,
        wrongCount: 1,
        mastered: false
      });
      if (data.revengeQueue.length > 120) data.revengeQueue = data.revengeQueue.slice(0, 120);
    }
    save(data);
  }

  function recordRevengeResult(id, isCorrect) {
    const data = load();
    const today = dateKey();
    const item = data.revengeQueue.find(x => x.id === id);
    if (!item) return null;
    if (isCorrect) {
      item.stage = (item.stage || 0) + 1;
      if (item.stage >= REVENGE_INTERVALS.length) {
        item.mastered = true;
        item.nextDue = '9999-12-31';
      } else {
        item.nextDue = addDays(today, REVENGE_INTERVALS[item.stage]);
      }
    } else {
      item.stage = 0;
      item.nextDue = addDays(today, 1);
      item.wrongCount = (item.wrongCount || 1) + 1;
    }
    save(data);
    return item;
  }

  function getDueRevengeItems(includeUpcoming) {
    const data = load();
    const today = dateKey();
    const active = data.revengeQueue.filter(x => !x.mastered);
    const due = active.filter(x => x.nextDue <= today);
    if (due.length > 0 || !includeUpcoming) return due;
    return active.slice(0, 15);
  }

  function getRevengeStats() {
    const data = load();
    const today = dateKey();
    const active = data.revengeQueue.filter(x => !x.mastered);
    const due = active.filter(x => x.nextDue <= today);
    const mastered = data.revengeQueue.filter(x => x.mastered);
    return { dueCount: due.length, totalActive: active.length, masteredCount: mastered.length };
  }

  // ===== 問題ごとの ⭐ 要復習ブックマーク & ひとことメモ（マイ苦手帳） =====
  function getBookmark(promptOrId) {
    const id = makeQuestionId(promptOrId);
    const data = load();
    return data.bookmarks.find(b => b.id === id) || null;
  }

  function toggleBookmark(item) {
    if (!item || !item.prompt) return { bookmarked: false };
    const data = load();
    const id = makeQuestionId(item.id || item.prompt);
    const idx = data.bookmarks.findIndex(b => b.id === id);
    if (idx >= 0) {
      data.bookmarks.splice(idx, 1);
      save(data);
      return { bookmarked: false, id };
    }
    const entry = {
      id,
      subject: APP_SLUGS.includes(item.subject) ? item.subject : (item.subject || 'all'),
      tag: String(item.tag || '要復習').slice(0, 40),
      prompt: String(item.prompt),
      choices: Array.isArray(item.choices) ? item.choices.slice(0, 4) : [],
      answer: String(item.answer || ''),
      explain: String(item.explain || ''),
      note: String(item.note || '').trim().slice(0, 120),
      createdAt: dateKey()
    };
    data.bookmarks.unshift(entry);
    if (data.bookmarks.length > 150) data.bookmarks = data.bookmarks.slice(0, 150);
    save(data);
    return { bookmarked: true, item: entry };
  }

  function saveBookmarkNote(itemOrId, noteText) {
    const data = load();
    const isObj = itemOrId && typeof itemOrId === 'object';
    const id = makeQuestionId(isObj ? (itemOrId.id || itemOrId.prompt) : itemOrId);
    const cleanNote = String(noteText || '').trim().slice(0, 120);
    let existing = data.bookmarks.find(b => b.id === id);
    if (existing) {
      existing.note = cleanNote;
      existing.updatedAt = dateKey();
    } else if (isObj && itemOrId.prompt) {
      existing = {
        id,
        subject: APP_SLUGS.includes(itemOrId.subject) ? itemOrId.subject : (itemOrId.subject || 'all'),
        tag: String(itemOrId.tag || '要復習').slice(0, 40),
        prompt: String(itemOrId.prompt),
        choices: Array.isArray(itemOrId.choices) ? itemOrId.choices.slice(0, 4) : [],
        answer: String(itemOrId.answer || ''),
        explain: String(itemOrId.explain || ''),
        note: cleanNote,
        createdAt: dateKey()
      };
      data.bookmarks.unshift(existing);
      if (data.bookmarks.length > 150) data.bookmarks = data.bookmarks.slice(0, 150);
    }
    save(data);
    return existing || null;
  }

  function getBookmarks(subjectFilter) {
    const data = load();
    if (!subjectFilter || subjectFilter === 'all') return data.bookmarks.slice();
    return data.bookmarks.filter(b => b.subject === subjectFilter);
  }

  function removeBookmark(id) {
    const data = load();
    data.bookmarks = data.bookmarks.filter(b => b.id !== id);
    save(data);
    return data.bookmarks.length;
  }

  // ===== 先生からの課題（課題リンク） =====
  function acceptAssignment(payload) {
    if (!payload || typeof payload !== 'object') return null;
    const data = load();
    const subj = APP_SLUGS.includes(payload.subject) ? payload.subject : 'all';
    const unit = String(payload.unit || '').trim().slice(0, 40);
    const target = Math.max(1, Math.min(100, Math.floor(Number(payload.target) || 10)));
    const note = String(payload.note || '').trim().slice(0, 80);
    const due = /^\d{4}-\d{2}-\d{2}$/.test(String(payload.due || '')) ? payload.due : '';
    const groupCode = String(payload.groupCode || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 12);
    const id = String(payload.id || `${subj}_${unit || 'general'}_${target}_${due || 'nodue'}`).slice(0, 64);

    if (groupCode && !getGroupCode()) {
      setGroupCode(groupCode);
    }

    const existing = data.assignments.find(a => a.id === id);
    if (existing) {
      return existing;
    }

    const entry = {
      id,
      subject: subj,
      unit,
      target,
      note,
      due,
      groupCode,
      acceptedDate: dateKey(),
      baselineSolved: getCumulativeSubjectTotal(data, subj),
      manualDone: false
    };
    data.assignments.unshift(entry);
    if (data.assignments.length > 10) data.assignments = data.assignments.slice(0, 10);
    save(data);
    return entry;
  }

  function getAssignments() {
    const data = syncFromAppStorages();
    return (data.assignments || []).map(a => {
      const currentTotal = getCumulativeSubjectTotal(data, a.subject);
      const doneCount = Math.max(0, currentTotal - Number(a.baselineSolved || 0));
      const pct = a.manualDone ? 100 : Math.min(100, Math.round((doneCount / Math.max(1, a.target)) * 100));
      const completed = Boolean(a.manualDone || doneCount >= a.target);
      return Object.assign({}, a, { doneCount, pct, completed });
    });
  }

  function toggleAssignmentDone(id) {
    const data = load();
    const item = data.assignments.find(a => a.id === id);
    if (item) {
      item.manualDone = !item.manualDone;
      save(data);
    }
    return getAssignments();
  }

  function removeAssignment(id) {
    const data = load();
    data.assignments = data.assignments.filter(a => a.id !== id);
    save(data);
    return getAssignments();
  }

  // ===== 5教科ミニ模試履歴 =====
  function recordMockExamResult(result) {
    if (!result || typeof result !== 'object') return [];
    const data = load();
    const entry = {
      id: 'mock_' + Date.now().toString(36),
      date: dateKey(),
      mode: String(result.mode || '5教科バランス'),
      totalQ: Number(result.totalQ || 0),
      correctQ: Number(result.correctQ || 0),
      score100: Number(result.score100 || 0),
      deviation: Number(result.deviation || 50),
      rank: String(result.rank || 'B'),
      bySubject: result.bySubject || {},
      weakUnits: Array.isArray(result.weakUnits) ? result.weakUnits.slice(0, 3) : []
    };
    data.mockHistory.unshift(entry);
    if (data.mockHistory.length > 20) data.mockHistory = data.mockHistory.slice(0, 20);
    save(data);

    // 各教科の学習ログにも反映
    APP_SLUGS.forEach(slug => {
      const sub = entry.bySubject[slug];
      if (sub && sub.total > 0) {
        recordActivity(slug, sub.total, sub.correct, false);
      }
    });
    return load().mockHistory;
  }

  function getMockHistory() {
    return load().mockHistory || [];
  }

  // ===== クラス／グループコード =====
  function getGroupCode() {
    try {
      return String(localStorage.getItem('dopa_group_code_v1') || load().groupCode || '').toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 12);
    } catch (e) { return ''; }
  }
  function setGroupCode(raw) {
    const clean = String(raw || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 12);
    try { localStorage.setItem('dopa_group_code_v1', clean); } catch (e) {}
    const data = load();
    data.groupCode = clean;
    save(data);
    return clean;
  }

  // ===== 全5教科＋ハブ 学習データ引き継ぎ =====
  const TRANSFER_KEYS = [
    KEY,
    'dopatan_save_v2',
    'dopatan_save_v1',
    'dopabun_save_v1',
    'dopasuu_state_v1',
    'doparika_progress_v1',
    'dopashakai_progress_v1',
    'dopakoku_save_v1',
    'dopa_group_code_v1'
  ];

  function exportAllData() {
    const dump = { app: 'dopaben', version: 1, exportedAt: new Date().toISOString(), items: {} };
    TRANSFER_KEYS.forEach(k => {
      try {
        const v = localStorage.getItem(k);
        if (v !== null) dump.items[k] = v;
      } catch (e) {}
    });
    return dump;
  }

  function encodeTransferCode() {
    const json = JSON.stringify(exportAllData());
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    bytes.forEach(b => { bin += String.fromCharCode(b); });
    return 'DOPABEN1:' + btoa(bin);
  }

  function importAllData(input) {
    try {
      let obj = input;
      if (typeof input === 'string') {
        const s = input.trim();
        if (s.startsWith('DOPABEN1:')) {
          const bin = atob(s.slice(9).replace(/\s+/g, ''));
          const bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          obj = JSON.parse(new TextDecoder().decode(bytes));
        } else {
          obj = JSON.parse(s);
        }
      }
      if (!obj || obj.app !== 'dopaben' || !obj.items || typeof obj.items !== 'object') {
        return { ok: false, message: '引き継ぎコードまたはJSONの形式が正しくありません。' };
      }
      let restored = 0;
      TRANSFER_KEYS.forEach(k => {
        if (typeof obj.items[k] === 'string') {
          localStorage.setItem(k, obj.items[k]);
          restored++;
        }
      });
      return { ok: true, restored, message: `${restored}件の学習データを復元しました！ページを再読み込みします。` };
    } catch (e) {
      return { ok: false, message: '復元に失敗しました（コードが途中で切れている可能性があります）。' };
    }
  }


  /* =========================================================
   * V1.16: 離脱時自動同期（ハブ＋全6教科アプリ共通）
   * visibilitychange / pagehide / beforeunload で sendBeacon + fetch(keepalive) 送信
   * ========================================================= */
  const HUB_CID_KEY = 'dopa_rank_cid_hub';
  const HUB_SYNC_KEY = 'dopa_sync_hub_v3';
  const HUB_SYNC_API = '/api/hub/ranking';
  let lastBeaconSig = '';
  let lastBeaconTs = 0;

  function getHubClientId() {
    try {
      let id = localStorage.getItem(HUB_CID_KEY);
      if (id && id.length >= 6) return id;
      id = 'u_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
      localStorage.setItem(HUB_CID_KEY, id);
      return id;
    } catch (e) {
      return 'u_anon_0001';
    }
  }

  function readAppProgressForSync(slug) {
    try {
      if (slug === 'dopatan') {
        const p = JSON.parse(localStorage.getItem('dopatan_save_v2') || localStorage.getItem('dopatan_save_v1') || 'null');
        if (!p) return { score: 0, streak: 0, cleared: 0, total: 2620, wrong: 0 };
        const cleared = p.mastered
          ? Object.values(p.mastered).filter(Boolean).length
          : (p.clearedStages ? Object.values(p.clearedStages).filter(Boolean).length : 0);
        const wrong = Array.isArray(p.wrongIds) ? p.wrongIds.length : (p.weak ? Object.keys(p.weak).length : (p.wrong ? Object.keys(p.wrong).length : 0));
        return { score: Number(p.totalScore || 0), streak: Number((p.daily && p.daily.streak) || 0), cleared, total: 2620, wrong };
      }
      if (slug === 'dopabun') {
        const p = JSON.parse(localStorage.getItem('dopabun_save_v1') || 'null');
        if (!p) return { score: 0, streak: 0, cleared: 0, total: 24, wrong: 0 };
        const cleared = p.unitProgress
          ? Object.values(p.unitProgress).filter(u => u && (u.drill || u.drillDone || u.cleared)).length
          : 0;
        const wrong = Array.isArray(p.wrongIds) ? p.wrongIds.length : 0;
        return { score: Number(p.totalScore || 0), streak: Number((p.daily && p.daily.streak) || 0), cleared, total: 24, wrong };
      }
      if (slug === 'dopasuu') {
        const p = JSON.parse(localStorage.getItem('dopasuu_state_v1') || 'null');
        if (!p) return { score: 0, streak: 0, cleared: 0, total: 24, wrong: 0 };
        const cleared = p.cleared ? Object.values(p.cleared).filter(Boolean).length : 0;
        const wrong = Array.isArray(p.wrongIds) ? p.wrongIds.length : 0;
        return { score: Number(p.totalScore || 0), streak: Number((p.daily && p.daily.streak) || 0), cleared, total: 24, wrong };
      }
      if (slug === 'doparika') {
        const p = JSON.parse(localStorage.getItem('doparika_progress_v1') || 'null');
        if (!p) return { score: 0, streak: 0, cleared: 0, total: 24, wrong: 0 };
        const cleared = p.cleared ? Object.values(p.cleared).filter(Boolean).length : 0;
        const wrong = Array.isArray(p.wrongIds) ? p.wrongIds.length : 0;
        return { score: Number(p.totalScore || 0), streak: Number((p.daily && p.daily.streak) || 0), cleared, total: 24, wrong };
      }
      if (slug === 'dopashakai') {
        const p = JSON.parse(localStorage.getItem('dopashakai_progress_v1') || 'null');
        if (!p) return { score: 0, streak: 0, cleared: 0, total: 24, wrong: 0 };
        const cleared = p.cleared ? Object.values(p.cleared).filter(Boolean).length : 0;
        const wrong = Array.isArray(p.wrongIds) ? p.wrongIds.length : 0;
        return { score: Number(p.totalScore || 0), streak: Number((p.daily && p.daily.streak) || 0), cleared, total: 24, wrong };
      }
      if (slug === 'dopakoku') {
        const p = JSON.parse(localStorage.getItem('dopakoku_save_v1') || 'null');
        if (!p) return { score: 0, streak: 0, cleared: 0, total: 18, wrong: 0, mqSolved: 0 };
        const cleared = p.clearedUnits ? Object.keys(p.clearedUnits).length : 0;
        const wrong = Array.isArray(p.wrongIds) ? p.wrongIds.length : 0;
        const mqSolved = p.catStats
          ? Object.values(p.catStats).reduce((acc, c) => acc + Number((c && c.solved) || 0), 0)
          : 0;
        return { score: Number(p.score || 0), streak: Number(p.streak || 0), cleared, total: 18, wrong, mqSolved };
      }
    } catch (e) {}
    return { score: 0, streak: 0, cleared: 0, total: 0, wrong: 0 };
  }

  function buildProgressPayload() {
    try { syncFromAppStorages(); } catch (e) {}
    const subs = APP_SLUGS.map(s => Object.assign({ slug: s }, readAppProgressForSync(s)));
    const totalScore = subs.reduce((a, b) => a + b.score, 0);
    const maxAppStreak = Math.max(...subs.map(s => s.streak), 0);
    const mot = getTodaySummary();
    const wk = getWeeklyComparison();
    const hist = getMockHistory();
    const rev = getRevengeStats();
    const bms = getBookmarks('all');
    const streak = Math.max(mot.streak || 0, maxAppStreak);
    const subjectsDone = subs.filter(s => s.score > 0 || s.cleared > 0 || (s.mqSolved || 0) > 0).length;
    const speedBest = Math.max(0, ...Object.values((mot.battle && mot.battle.speedBest) || {}));
    const bossesWon = (mot.battle && Array.isArray(mot.battle.bossesDefeated)) ? mot.battle.bossesDefeated.length : 0;

    const breakdown = {
      todaySolved: (mot.day && mot.day.total) || 0,
      weeklySolved: (wk.thisWeek && wk.thisWeek.total) || 0,
      weeklyAcc: (wk.thisWeek && wk.thisWeek.acc) || 0,
      revengeCount: rev.totalActive || 0,
      bookmarkCount: bms.length || 0,
      bossesWon,
      speedBest,
      mockLatest: hist.length ? { score100: hist[0].score100, rank: hist[0].rank, date: hist[0].date } : null
    };
    subs.forEach(s => {
      const entry = { score: s.score, streak: s.streak, cleared: s.cleared, total: s.total, wrong: s.wrong || 0 };
      if (s.mqSolved != null) entry.mqSolved = s.mqSolved;
      breakdown[s.slug] = entry;
    });

    return {
      clientId: getHubClientId(),
      streak,
      score: totalScore,
      subjectsDone,
      breakdown
    };
  }

  function syncProgressToServer(options) {
    const opts = options || {};
    const useBeacon = Boolean(opts.beacon);
    const force = Boolean(opts.force);
    try {
      if (typeof location !== 'undefined' && location.protocol === 'file:') return false;
      if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;
      const payload = buildProgressPayload();
      if (payload.score <= 0 && payload.streak <= 0 && payload.subjectsDone <= 0 && (payload.breakdown.todaySolved || 0) <= 0) {
        return false;
      }
      const sig = JSON.stringify(payload);
      const now = Date.now();
      if (!force) {
        if (lastBeaconSig === sig && (now - lastBeaconTs) < 2000) return false;
        try {
          const prev = JSON.parse(localStorage.getItem(HUB_SYNC_KEY) || 'null');
          if (prev && prev.sig === sig && (now - Number(prev.ts || 0)) < 12 * 60 * 60 * 1000) {
            return false;
          }
        } catch (e) {}
      }

      lastBeaconSig = sig;
      lastBeaconTs = now;

      if (useBeacon && typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
        const blob = new Blob([sig], { type: 'application/json' });
        const queued = navigator.sendBeacon(HUB_SYNC_API, blob);
        if (queued) {
          try { localStorage.setItem(HUB_SYNC_KEY, JSON.stringify({ sig, ts: now })); } catch (e) {}
          return true;
        }
      }

      if (typeof fetch === 'function') {
        fetch(HUB_SYNC_API, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: sig,
          keepalive: true
        }).then((res) => {
          if (res && res.ok) {
            try { localStorage.setItem(HUB_SYNC_KEY, JSON.stringify({ sig, ts: Date.now() })); } catch (e) {}
          }
        }).catch(() => {});
        return true;
      }
    } catch (e) {}
    return false;
  }

  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        syncProgressToServer({ beacon: true });
      }
    });
    window.addEventListener('pagehide', () => {
      syncProgressToServer({ beacon: true });
    });
    window.addEventListener('beforeunload', () => {
      syncProgressToServer({ beacon: true });
    });
    window.addEventListener('online', () => {
      syncProgressToServer({ beacon: false });
    });
  }

  return {
    APP_SLUGS,
    APP_META,
    load,
    syncFromAppStorages,
    recordActivity,
    recordBattleResult,
    useShieldForToday,
    updateGoal,
    clearShieldNotice,
    getTodaySummary,
    getWeeklyComparison,
    getHeatmap,
    makeQuestionId,
    addRevengeItem,
    recordRevengeResult,
    getDueRevengeItems,
    getRevengeStats,
    getBookmark,
    toggleBookmark,
    saveBookmarkNote,
    getBookmarks,
    removeBookmark,
    acceptAssignment,
    getAssignments,
    toggleAssignmentDone,
    removeAssignment,
    recordMockExamResult,
    getMockHistory,
    getGroupCode,
    setGroupCode,
    exportAllData,
    encodeTransferCode,
    importAllData,
    buildProgressPayload,
    syncProgressToServer
  };
})();
