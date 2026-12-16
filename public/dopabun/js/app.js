/* ドパブン (DOPABUN) - 中学3年間英文法 3ステップ学習エンジン & 品詞ガイド & 教師用モニター */
(function () {
  const STORAGE_KEY = 'dopabun_save_v1';
  const ALL_UNITS = [].concat(window.DopabunG1 || [], window.DopabunG2 || [], window.DopabunG3 || []);
  // 全24単元の追加バリエーション演習問題を統合（各単元20問プール化・計480問）
  (function mergeExtraDrills() {
    const sources = [
      window.DOPABUN_EXTRA_DRILLS || {},
      window.DOPABUN_EXTRA_DRILLS_G1 || {},
      window.DOPABUN_EXTRA_DRILLS_G2 || {},
      window.DOPABUN_EXTRA_DRILLS_G3 || {}
    ];
    ALL_UNITS.forEach(u => {
      sources.forEach(src => {
        if (Array.isArray(src[u.id]) && src[u.id].length) {
          u.drills = (u.drills || []).concat(src[u.id]);
        }
      });
    });
  })();
  const EXAM_SETS = (window.DopabunExamData && window.DopabunExamData.sets) || [];
  const POS_DATA = window.DopabunPosData;
  const ILLUS = window.DopabunIllustrations;
  const SOUND = window.DopatanSound;
  const PRESENCE = window.DopabunPresence;
  const DICT = window.DopabunDict;

  const GRADE_META = [
    { id: 'g1', title: '中学1年 — Here We Go! 1', badge: '中1・基礎', badgeClass: '' },
    { id: 'g2', title: '中学2年 — Here We Go! 2', badge: '中2・標準', badgeClass: 'indigo' },
    { id: 'g3', title: '中学3年 — Here We Go! 3', badge: '中3・高校入試', badgeClass: 'emerald' }
  ];

  // 今日の5問 継続日数アンロック称号（全8段階）
  const DAILY_TITLES = [
    { id: 't1',   days: 1,   icon: '🌱', name: 'はじめの一歩',         desc: '今日の5問を初クリア' },
    { id: 't3',   days: 3,   icon: '🔥', name: '3日坊主突破',          desc: '3日継続達成' },
    { id: 't7',   days: 7,   icon: '⚡', name: 'ウィークリー・マスター', desc: '7日継続達成' },
    { id: 't14',  days: 14,  icon: '🛡️', name: '習慣化の達人',          desc: '14日継続達成' },
    { id: 't21',  days: 21,  icon: '💎', name: '文法リズム覚醒',        desc: '21日継続達成' },
    { id: 't30',  days: 30,  icon: '👑', name: '月間グランドマスター',  desc: '30日継続達成' },
    { id: 't60',  days: 60,  icon: '🚀', name: '英文法エリート',        desc: '60日継続達成' },
    { id: 't100', days: 100, icon: '🌟', name: 'ドパブン・レジェンド',  desc: '100日継続達成' }
  ];

  // 永続セーブデータ
  let saveData = {
    unitProgress: {}, // { [unitId]: { lesson: bool, check: bool, drill: bool } }
    unitStats: {}, // { [unitId]: { attempts: number, wrong: number, streakOk: number, lastWrongTs: number } }
    examRecords: {}, // { [examId]: { bestAcc: number, bestRank: string, tries: number } }
    bestCombo: 0,
    totalScore: 0,
    daily: {
      streak: 0,
      bestStreak: 0,
      lastDate: '',
      completedDates: {}, // { 'YYYY-MM-DD': { g1: true, ... } }
      unlockedTitles: [],
      equippedTitle: '',
      notify: {
        enabled: false,
        time: '20:00',
        lastNotifiedDate: ''
      }
    }
  };

  // 実行時ステート
  const state = {
    view: 'home',
    gradeFilter: 'all',
    unitSearch: '',
    posTab: 'guide',

    // 単元学習状態
    activeUnit: null,
    activeStep: 'lesson', // 'lesson' | 'check' | 'drill'
    isExamMode: false,
    isDailyMode: false,
    dailyGrade: '',
    dailyShowTitles: false,
    dailyShowNotify: false,
    dailyJustReset: false,
    pushServerEnabled: false,
    pushVapidKey: '',
    pushSubscribed: false,
    pushBusy: false,
    examId: '',
    examTitle: '',
    examGrade: 'all',

    // STEP 2 内容確認
    checkIndex: 0,
    checkCorrect: 0,
    checkAnswered: false,

    // STEP 3 演習問題
    drillQueue: [],
    drillIndex: 0,
    score: 0,
    combo: 0,
    maxCombo: 0,
    correctCount: 0,
    missed: [],
    answered: false,
    locked: false,
    currentChoices: [],
    orderTiles: [],
    orderSelected: [],
    inputHintShown: false,
    lastFullSentence: '',
    dictMode: false,

    // 品詞クイズ
    pqQueue: [],
    pqIndex: 0,
    pqScore: 0,
    pqAnswered: false,

    // 教師用モニター
    teacherPassword: '',
    teacherPollTimer: null
  };

  function loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && typeof p === 'object') {
          saveData.unitProgress = p.unitProgress || {};
          saveData.unitStats = (p.unitStats && typeof p.unitStats === 'object') ? p.unitStats : {};
          saveData.examRecords = p.examRecords || {};
          saveData.bestCombo = Number(p.bestCombo) || 0;
          saveData.totalScore = Number(p.totalScore) || 0;
          if (p.daily && typeof p.daily === 'object') {
            saveData.daily = {
              streak: Number(p.daily.streak) || 0,
              bestStreak: Number(p.daily.bestStreak) || 0,
              lastDate: String(p.daily.lastDate || ''),
              completedDates: p.daily.completedDates || {},
              unlockedTitles: Array.isArray(p.daily.unlockedTitles) ? p.daily.unlockedTitles : [],
              equippedTitle: String(p.daily.equippedTitle || ''),
              notify: {
                enabled: !!(p.daily.notify && p.daily.notify.enabled),
                time: (p.daily.notify && /^\d{2}:\d{2}$/.test(p.daily.notify.time)) ? p.daily.notify.time : '20:00',
                lastNotifiedDate: String((p.daily.notify && p.daily.notify.lastNotifiedDate) || '')
              }
            };
          }
        }
      }
    } catch (e) {}
    evaluateDailyStreak();
  }

  // ===== 今日の5問：日付・2日連続未実施リセット・称号・問題抽出ロジック =====
  function getLocalDateStr(d) {
    const dt = d || new Date();
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const day = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function diffCalendarDays(fromStr, toStr) {
    if (!fromStr || !toStr) return 9999;
    const a = fromStr.split('-').map(Number);
    const b = toStr.split('-').map(Number);
    if (a.length !== 3 || b.length !== 3) return 9999;
    const t1 = Date.UTC(a[0], a[1] - 1, a[2]);
    const t2 = Date.UTC(b[0], b[1] - 1, b[2]);
    return Math.round((t2 - t1) / 86400000);
  }

  // 2日連続未実施（前回実施日から3日以上経過）なら継続日数をリセット
  function evaluateDailyStreak() {
    const D = saveData.daily;
    const today = getLocalDateStr();
    if (!D.lastDate || D.streak <= 0) {
      return { status: 'fresh', diff: 9999, today };
    }
    const diff = diffCalendarDays(D.lastDate, today);
    if (diff === 0) return { status: 'done_today', diff, today };
    if (diff === 1) return { status: 'active', diff, today };
    if (diff === 2) return { status: 'warning', diff, today }; // 1日休みはセーフ！今日やれば継続
    // diff >= 3 → 2日連続で取り組めなかったためリセット
    D.streak = 0;
    state.dailyJustReset = true;
    persistSave();
    return { status: 'reset', diff, today };
  }

  function recordDailyCompletion(gradeId) {
    const info = evaluateDailyStreak();
    const D = saveData.daily;
    const today = info.today;
    if (!D.completedDates[today]) D.completedDates[today] = {};
    D.completedDates[today][gradeId] = true;

    let streakIncreased = false;
    if (D.lastDate !== today) {
      D.streak = (D.streak || 0) + 1;
      D.lastDate = today;
      if (D.streak > (D.bestStreak || 0)) D.bestStreak = D.streak;
      state.dailyJustReset = false;
      streakIncreased = true;
    }

    const newlyUnlocked = [];
    const maxAchieved = Math.max(D.streak, D.bestStreak || 0);
    DAILY_TITLES.forEach(t => {
      if (maxAchieved >= t.days && !D.unlockedTitles.includes(t.id)) {
        D.unlockedTitles.push(t.id);
        newlyUnlocked.push(t);
      }
    });
    if (newlyUnlocked.length > 0) {
      D.equippedTitle = newlyUnlocked[newlyUnlocked.length - 1].id;
    } else if (!D.equippedTitle && D.unlockedTitles.length > 0) {
      D.equippedTitle = D.unlockedTitles[D.unlockedTitles.length - 1];
    }

    // 古い日付履歴は直近30日分だけ保持
    const keys = Object.keys(D.completedDates).sort();
    if (keys.length > 30) {
      keys.slice(0, keys.length - 30).forEach(k => delete D.completedDates[k]);
    }

    persistSave();
    if (typeof syncWebPushState === 'function') syncWebPushState();
    return { streak: D.streak, bestStreak: D.bestStreak, streakIncreased, newlyUnlocked };
  }

  function hashSeed(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function seededShuffle(arr, seedStr) {
    const a = arr.slice();
    let s = hashSeed(seedStr) || 1;
    const rand = () => {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function getStudiedUnitsForGrade(gradeId) {
    const gradeUnits = ALL_UNITS.filter(u => u.grade === gradeId);
    const studied = gradeUnits.filter(u => {
      const p = saveData.unitProgress[u.id];
      return !!(p && (p.lesson || p.check || p.drill));
    });
    return {
      studiedCount: studied.length,
      units: studied.length > 0 ? studied : gradeUnits.slice(0, 1),
      usedFallback: studied.length === 0
    };
  }

  function getCumulativeGradesForDaily(gradeId) {
    if (gradeId === 'g1') return [{ grade: 'g1', count: 5 }];
    if (gradeId === 'g2') return [{ grade: 'g2', count: 3 }, { grade: 'g1', count: 2 }];
    return [{ grade: 'g3', count: 3 }, { grade: 'g2', count: 1 }, { grade: 'g1', count: 1 }];
  }

  function getCumulativeStudiedCount(gradeId) {
    const allowed = new Set(getCumulativeGradesForDaily(gradeId).map(x => x.grade));
    const pool = ALL_UNITS.filter(u => allowed.has(u.grade));
    const studied = pool.filter(u => {
      const pr = saveData.unitProgress[u.id];
      return !!(pr && (pr.lesson || pr.check || pr.drill));
    });
    return { studiedCount: studied.length, totalUnits: pool.length };
  }

  function recordUnitOutcome(unitId, isCorrect) {
    if (!unitId) return;
    if (!saveData.unitStats || typeof saveData.unitStats !== 'object') saveData.unitStats = {};
    const st = saveData.unitStats[unitId] || { attempts: 0, wrong: 0, streakOk: 0, lastWrongTs: 0 };
    st.attempts = (st.attempts || 0) + 1;
    if (isCorrect) {
      st.streakOk = (st.streakOk || 0) + 1;
    } else {
      st.wrong = (st.wrong || 0) + 1;
      st.streakOk = 0;
      st.lastWrongTs = Date.now();
    }
    saveData.unitStats[unitId] = st;
    persistSave();
  }

  function getUnitWeaknessScore(unitId) {
    const st = saveData.unitStats && saveData.unitStats[unitId];
    if (!st || !st.wrong) return 0;
    const attempts = Math.max(1, st.attempts || st.wrong);
    const wrongRate = st.wrong / attempts;
    const ageDays = st.lastWrongTs ? Math.max(0, (Date.now() - st.lastWrongTs) / 86400000) : 30;
    const recencyBoost = ageDays <= 3 ? 1.0 : (ageDays <= 14 ? 0.5 : 0.15);
    const streakDecay = (st.streakOk || 0) * 0.35;
    const score = wrongRate * 2.0 + Math.min(st.wrong, 5) * 0.25 + recencyBoost - streakDecay;
    return score > 0.25 ? Number(score.toFixed(3)) : 0;
  }

  function getWeakUnitsForDaily(gradeId) {
    const allowed = new Set(getCumulativeGradesForDaily(gradeId).map(x => x.grade));
    return ALL_UNITS
      .filter(u => allowed.has(u.grade))
      .map(u => ({ unit: u, score: getUnitWeaknessScore(u.id) }))
      .filter(x => x.score > 0)
      .sort((a, b) => b.score - a.score);
  }

  function buildDailyQuestions(gradeId) {
    const today = getLocalDateStr();
    const quotas = getCumulativeGradesForDaily(gradeId);
    const allowedGrades = new Set(quotas.map(q => q.grade));
    const eligibleUnits = ALL_UNITS.filter(u => allowedGrades.has(u.grade));
    const picked = [];
    const usedUnitIds = new Set();
    const usedKeys = new Set();

    const pickOneFromUnit = (u, isWeakFocus) => {
      const drills = u.drills || [];
      if (!drills.length) return false;
      const qList = seededShuffle(
        drills.map((q, idx) => Object.assign({}, q, {
          _sourceUnitId: u.id,
          _sourceUnitLabel: u.unitLabel,
          _sourceUnitTitle: u.title,
          _isWeakFocus: !!isWeakFocus,
          _dailyKey: `${u.id}_${idx}`
        })),
        `${today}:${gradeId}:${u.id}`
      );
      const chosen = qList.find(q => !usedKeys.has(q._dailyKey));
      if (!chosen) return false;
      usedKeys.add(chosen._dailyKey);
      usedUnitIds.add(u.id);
      picked.push(chosen);
      return true;
    };

    // 1. まず該当学年以前の「苦手単元」を優先枠として最大4問選出
    const weakList = getWeakUnitsForDaily(gradeId);
    const maxWeakSlots = Math.min(4, weakList.length);
    const weakUnitNames = [];
    for (let i = 0; i < weakList.length && picked.length < maxWeakSlots; i++) {
      const u = weakList[i].unit;
      if (pickOneFromUnit(u, true)) {
        weakUnitNames.push(`${u.unitLabel}`);
      }
    }

    // 2. 残りの枠を、該当学年＋前学年のバランス配分で未選出単元から補充
    const remainingTarget = 5 - picked.length;
    if (remainingTarget > 0) {
      // 各学年の既選出数をカウントして残枠を均等に割り振る
      for (const qSpec of quotas) {
        if (picked.length >= 5) break;
        const alreadyInGrade = picked.filter(q => q._sourceUnitId.startsWith(`${qSpec.grade}_`)).length;
        const need = Math.max(0, qSpec.count - alreadyInGrade);
        if (need <= 0) continue;
        const gUnits = ALL_UNITS.filter(u => u.grade === qSpec.grade && !usedUnitIds.has(u.id));
        const shuffledUnits = seededShuffle(gUnits, `${today}:${gradeId}:${qSpec.grade}:units`);
        let taken = 0;
        for (const u of shuffledUnits) {
          if (taken >= need || picked.length >= 5) break;
          if (pickOneFromUnit(u, false)) taken += 1;
        }
      }
    }

    // 3. 万一5問未満なら対象全学年の未選出単元→全プールから補充
    if (picked.length < 5) {
      const restUnits = seededShuffle(
        eligibleUnits.filter(u => !usedUnitIds.has(u.id)),
        `${today}:${gradeId}:rest_units`
      );
      for (const u of restUnits) {
        if (picked.length >= 5) break;
        pickOneFromUnit(u, false);
      }
    }
    if (picked.length < 5) {
      const rest = [];
      eligibleUnits.forEach(u => {
        (u.drills || []).forEach((q, idx) => {
          const key = `${u.id}_${idx}`;
          if (!usedKeys.has(key)) {
            rest.push(Object.assign({}, q, {
              _sourceUnitId: u.id,
              _sourceUnitLabel: u.unitLabel,
              _sourceUnitTitle: u.title,
              _isWeakFocus: false,
              _dailyKey: key
            }));
          }
        });
      });
      seededShuffle(rest, `${today}:${gradeId}:rest`).slice(0, 5 - picked.length).forEach(q => picked.push(q));
    }

    const finalQuestions = seededShuffle(picked, `${today}:${gradeId}:mix`);
    return {
      questions: finalQuestions,
      totalUnits: eligibleUnits.length,
      weakCount: weakUnitNames.length,
      weakTotal: weakList.length,
      today
    };
  }

  function startDailyChallenge(gradeId) {
    const gradeLabel = gradeId === 'g1' ? '中1' : gradeId === 'g2' ? '中2' : '中3';
    const { questions, totalUnits, weakCount } = buildDailyQuestions(gradeId);
    if (!questions.length) return;

    state.isExamMode = true;
    state.isDailyMode = true;
    state.dailyGrade = gradeId;
    state.examId = `daily_${gradeId}`;
    state.examTitle = `今日の5問（${gradeLabel}）`;
    state.examGrade = gradeId;
    state.activeUnit = null;
    state.activeStep = 'drill';

    const baseScope = gradeId === 'g1'
      ? `中1 全${totalUnits}単元`
      : gradeId === 'g2'
        ? `中1〜中2 全${totalUnits}単元`
        : `中1〜中3 全${totalUnits}単元`;
    const scopeText = weakCount > 0 ? `${baseScope}・🎯苦手${weakCount}単元優先` : `${baseScope}ランダム`;
    document.getElementById('unit-badge-label').textContent = `🔥 今日の5問 — ${gradeLabel}（${scopeText}）`;
    document.getElementById('unit-title-text').textContent = `今日の5問チャレンジ（${gradeLabel}）`;
    document.querySelector('.stepper-bar').style.display = 'none';
    document.querySelectorAll('.step-panel').forEach(p => p.classList.remove('active'));
    document.getElementById('panel-drill').classList.add('active');

    startDrillSession(questions, true);
    switchView('unit');
  }

  // ===== 今日の5問 Web Push（バックグラウンド通知）＋ ローカル通知＆カレンダー登録 =====
  function urlBase64ToUint8Array(base64String) {
    const clean = String(base64String || '').replace(/-/g, '+').replace(/_/g, '/');
    const pad = '='.repeat((4 - (clean.length % 4)) % 4);
    const raw = atob(clean + pad);
    const out = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }

  function isWebPushSupported() {
    return !window.DOPABUN_SINGLE_FILE
      && location.protocol !== 'file:'
      && 'serviceWorker' in navigator
      && 'PushManager' in window
      && typeof Notification !== 'undefined';
  }

  async function getActivePushSubscription() {
    if (!isWebPushSupported()) return null;
    try {
      const reg = await navigator.serviceWorker.ready;
      if (!reg || !reg.pushManager) return null;
      return await reg.pushManager.getSubscription();
    } catch (e) {
      return null;
    }
  }

  async function initWebPush() {
    if (!isWebPushSupported()) return;
    try {
      const res = await fetch('/api/dopabun/push', { method: 'GET', cache: 'no-store' });
      if (res.ok) {
        const cfg = await res.json();
        state.pushServerEnabled = !!(cfg && cfg.enabled && cfg.vapidPublicKey);
        state.pushVapidKey = (cfg && cfg.vapidPublicKey) || '';
      }
    } catch (e) {
      state.pushServerEnabled = false;
    }

    const existingSub = await getActivePushSubscription();
    state.pushSubscribed = !!(existingSub && state.pushServerEnabled);

    if (existingSub && state.pushServerEnabled && saveData.daily.notify && saveData.daily.notify.enabled) {
      syncWebPushState();
    }
    if (state.view === 'home') renderDailyCard();
  }

  async function subscribeWebPush() {
    if (!isWebPushSupported() || !state.pushServerEnabled || !state.pushVapidKey) {
      return { ok: false, mode: 'local' };
    }
    try {
      const reg = await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(state.pushVapidKey)
        });
      }
      const D = saveData.daily;
      const res = await fetch('/api/dopabun/push', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'subscribe',
          subscription: sub.toJSON(),
          time: (D.notify && D.notify.time) || '20:00',
          tzOffsetMin: new Date().getTimezoneOffset(),
          lastDate: D.lastDate || '',
          streak: D.streak || 0
        })
      });
      if (res.ok) {
        state.pushSubscribed = true;
        return { ok: true, mode: 'push' };
      }
      return { ok: false, mode: 'local' };
    } catch (e) {
      return { ok: false, mode: 'local', error: String(e && e.message || e) };
    }
  }

  async function syncWebPushState() {
    if (!isWebPushSupported() || !state.pushServerEnabled) return;
    const sub = await getActivePushSubscription();
    if (!sub) return;
    const D = saveData.daily;
    try {
      await fetch('/api/dopabun/push', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'sync',
          subscription: sub.toJSON(),
          time: (D.notify && D.notify.time) || '20:00',
          tzOffsetMin: new Date().getTimezoneOffset(),
          lastDate: D.lastDate || '',
          streak: D.streak || 0
        })
      });
    } catch (e) {}
  }

  async function unsubscribeWebPush() {
    const sub = await getActivePushSubscription();
    if (!sub) {
      state.pushSubscribed = false;
      return;
    }
    const endpoint = sub.endpoint;
    try {
      await sub.unsubscribe();
    } catch (e) {}
    state.pushSubscribed = false;
    if (state.pushServerEnabled) {
      try {
        await fetch('/api/dopabun/push', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'unsubscribe', endpoint })
        });
      } catch (e) {}
    }
  }

  async function sendWebPushTest() {
    if (!state.pushServerEnabled) return { ok: false, fallback: true };
    const sub = await getActivePushSubscription();
    if (!sub) return { ok: false, fallback: true };
    try {
      const res = await fetch('/api/dopabun/push', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'test',
          subscription: sub.toJSON(),
          time: (saveData.daily.notify && saveData.daily.notify.time) || '20:00'
        })
      });
      return { ok: res.ok, fallback: false };
    } catch (e) {
      return { ok: false, fallback: true };
    }
  }

  function getNowHHMM(d) {
    const dt = d || new Date();
    return `${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`;
  }

  function sendBrowserNotification(title, body) {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return Promise.resolve(false);
    const opts = {
      body,
      icon: 'icons/icon-192.png',
      badge: 'icons/icon-192.png',
      tag: 'dopabun-daily-reminder',
      renotify: true
    };
    if ('serviceWorker' in navigator) {
      return navigator.serviceWorker.ready
        .then(reg => {
          if (reg && typeof reg.showNotification === 'function') {
            return reg.showNotification(title, opts).then(() => true);
          }
          new Notification(title, opts);
          return true;
        })
        .catch(() => {
          try { new Notification(title, opts); return true; } catch (e) { return false; }
        });
    }
    try { new Notification(title, opts); return Promise.resolve(true); } catch (e) { return Promise.resolve(false); }
  }

  function checkAndFireDailyNotification() {
    const D = saveData.daily;
    if (!D || !D.notify || !D.notify.enabled) return;
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    // バックグラウンドWeb Push登録済みの場合はサーバー側Cron配信に任せて二重通知を防ぐ
    if (state.pushSubscribed) return;

    const info = evaluateDailyStreak();
    const today = info.today;
    if (D.lastDate === today) return;
    if (D.notify.lastNotifiedDate === today) return;

    const nowHHMM = getNowHHMM();
    if (nowHHMM < (D.notify.time || '20:00')) return;

    let title = '🔥 ドパブン「今日の5問」の時間です！';
    let body = '各学年の全単元から毎日ランダム5問。今日クリアして継続日数を伸ばそう！';
    if (info.status === 'warning' && D.streak > 0) {
      title = '⚠️ 連続記録リセットのピンチ！';
      body = `昨日お休み中！今日「今日の5問」を解かないと ${D.streak}日継続がリセットされます。`;
    } else if (info.status === 'active' && D.streak > 0) {
      body = `現在 ${D.streak}日継続中！今日も5問クリアして ${D.streak + 1}日目に伸ばそう！`;
    }

    D.notify.lastNotifiedDate = today;
    persistSave();
    sendBrowserNotification(title, body);
  }

  function downloadDailyCalendarIcs(timeStr) {
    const parts = (timeStr || '20:00').split(':').map(Number);
    const hh = String(isFinite(parts[0]) ? parts[0] : 20).padStart(2, '0');
    const mm = String(isFinite(parts[1]) ? parts[1] : 0).padStart(2, '0');
    const now = new Date();
    const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
    const endH = String((Number(hh) + (Number(mm) + 15 >= 60 ? 1 : 0)) % 24).padStart(2, '0');
    const endM = String((Number(mm) + 15) % 60).padStart(2, '0');
    const url = location.href.split('#')[0];
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//DOPABUN//Daily5//JA',
      'BEGIN:VEVENT',
      `UID:dopabun-daily5-${ymd}@dopabun`,
      `DTSTAMP:${ymd}T${hh}${mm}00`,
      `DTSTART:${ymd}T${hh}${mm}00`,
      `DTEND:${ymd}T${endH}${endM}00`,
      'RRULE:FREQ=DAILY',
      'SUMMARY:🔥 ドパブン「今日の5問」',
      `DESCRIPTION:毎日5問の中学英文法チャレンジ！2日連続お休みで継続日数がリセットされます。\n${url}`,
      'BEGIN:VALARM',
      'TRIGGER:-PT0M',
      'ACTION:DISPLAY',
      'DESCRIPTION:ドパブン「今日の5問」の時間です！',
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'dopabun-daily5-reminder.ics';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 500);
    showToast(`毎日 ${hh}:${mm} のカレンダーリマインダーを作成しました`);
  }

  let dailyNotifyTimer = null;
  function startDailyNotificationLoop() {
    if (dailyNotifyTimer) clearInterval(dailyNotifyTimer);
    initWebPush();
    checkAndFireDailyNotification();
    dailyNotifyTimer = setInterval(checkAndFireDailyNotification, 30000);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        checkAndFireDailyNotification();
        if (state.pushSubscribed && saveData.daily.notify && saveData.daily.notify.enabled) {
          syncWebPushState();
        }
      }
    });
  }

  function renderDailyCard() {
    const card = document.getElementById('daily-challenge-card');
    if (!card) return;
    const info = evaluateDailyStreak();
    const D = saveData.daily;
    const today = info.today;
    const todayMap = D.completedDates[today] || {};
    const equipped = DAILY_TITLES.find(t => t.id === D.equippedTitle) || null;
    const unlockedList = DAILY_TITLES.filter(t => D.unlockedTitles.includes(t.id));
    const currentTitle = equipped || unlockedList.slice(-1)[0] || { icon: '📘', name: '英文法チャレンジャー見習い' };
    const nextTitle = DAILY_TITLES.find(t => !D.unlockedTitles.includes(t.id)) || null;
    const prevUnlocked = unlockedList.slice(-1)[0];
    const baseReq = prevUnlocked ? prevUnlocked.days : 0;
    const pct = nextTitle
      ? Math.max(0, Math.min(100, Math.round(((D.streak - baseReq) / Math.max(1, nextTitle.days - baseReq)) * 100)))
      : 100;
    const nextHint = nextTitle
      ? (D.streak === 0
          ? `まずは1日クリアで「${nextTitle.name}」解放！`
          : `あと ${Math.max(1, nextTitle.days - D.streak)}日 で「${nextTitle.name}」解放！`)
      : '🌟 全8種類の称号をコンプリート！';

    const statusCls = info.status === 'done_today' ? 'done' : (info.status === 'warning' ? 'warn' : '');
    const statusLabel = info.status === 'done_today'
      ? '本日クリア済み ✓'
      : (info.status === 'warning' ? '今日やれば継続キープ' : '未挑戦');

    const grades = [
      { id: 'g1', label: '中1 今日の5問' },
      { id: 'g2', label: '中2 今日の5問' },
      { id: 'g3', label: '中3 今日の5問' }
    ];

    const gradeBtnsHtml = grades.map(g => {
      const st = getCumulativeStudiedCount(g.id);
      const isDone = !!todayMap[g.id];
      const rangeDesc = g.id === 'g1'
        ? '中1 全8単元から毎日5問'
        : g.id === 'g2'
          ? '中1〜中2 全16単元（中2:3＋中1:2）'
          : '中1〜中3 全24単元（中3:3＋中2:1＋中1:1）';
      const wk = getWeakUnitsForDaily(g.id);
      const subText = wk.length > 0
        ? `🎯 苦手${wk.length}単元を優先（${wk.slice(0, 2).map(x => x.unit.unitLabel).join('・')}${wk.length > 2 ? ' 他' : ''}）`
        : `${rangeDesc}・学習済 ${st.studiedCount}/${st.totalUnits}`;
      return `
        <button type="button" class="daily-grade-btn ${isDone ? 'done' : ''}" data-daily-grade="${g.id}">
          <div class="daily-grade-top">
            <span class="daily-grade-name">${g.label}</span>
            <span class="daily-grade-tag">${isDone ? '✓ 本日済' : '挑戦する →'}</span>
          </div>
          <span class="daily-grade-sub">${subText}</span>
        </button>`;
    }).join('');

    const nf = D.notify || { enabled: false, time: '20:00' };
    const perm = typeof Notification !== 'undefined' ? Notification.permission : 'unsupported';
    let notifyStatusText = '通知オフ';
    let notifyStatusCls = '';
    if (nf.enabled) {
      notifyStatusText = state.pushSubscribed
        ? `毎日 ${escapeHtml(nf.time || '20:00')} に通知オン（Web Push登録済み）`
        : `毎日 ${escapeHtml(nf.time || '20:00')} に通知オン`;
      notifyStatusCls = 'on';
    } else if (perm === 'denied') {
      notifyStatusText = 'ブラウザ設定で通知がブロックされています';
      notifyStatusCls = 'err';
    } else if (perm === 'unsupported') {
      notifyStatusText = 'この環境では通知非対応（カレンダー登録可）';
    }

    const todayDisp = today.replace(/-/g, '/');
    card.innerHTML = `
      <div class="dt-daily-head">
        <div class="dt-daily-title-wrap">
          <span class="dt-daily-badge">毎日ランダム出題</span>
          <h2 class="dt-daily-title">今日の5問</h2>
          <span class="dt-daily-date">${todayDisp}</span>
        </div>
        <span class="dt-daily-status-pill ${statusCls}">${statusLabel}</span>
      </div>

      <div class="dt-daily-metrics">
        <div class="dt-daily-streak-box">
          <div class="dt-daily-streak-num"><strong>${D.streak || 0}</strong><span>日連続</span></div>
          <div class="dt-daily-streak-rule">2日連続で未実施だとリセット</div>
        </div>
        <div class="dt-daily-title-box">
          <span class="dt-daily-title-lbl">現在の称号</span>
          <div class="dt-daily-current-title">${currentTitle.icon} ${escapeHtml(currentTitle.name)}</div>
          <div class="dt-daily-next-hint">${escapeHtml(nextHint)}</div>
        </div>
      </div>

      <div class="dt-daily-progress-track" aria-hidden="true">
        <div class="dt-daily-progress-fill" style="width:${pct}%"></div>
      </div>

      <div class="daily-grade-grid">${gradeBtnsHtml}</div>

      <div class="dt-daily-actions">
        <button type="button" class="dt-daily-titles-btn" id="daily-titles-toggle-btn" aria-expanded="${state.dailyShowTitles ? 'true' : 'false'}">称号一覧 (${D.unlockedTitles.length}/${DAILY_TITLES.length})</button>
      </div>

      <div class="dt-daily-notify-box" id="daily-notify-box">
        <div class="dt-daily-notify-top">
          <div class="dt-daily-notify-label">
            <strong>未実施リマインダー通知</strong>
            <span class="dt-daily-notify-status ${notifyStatusCls}" id="daily-notify-status">${notifyStatusText}</span>
          </div>
          <button type="button" id="daily-notify-enable-btn" class="dt-daily-notify-toggle ${nf.enabled ? 'on' : ''}" aria-pressed="${nf.enabled ? 'true' : 'false'}" ${state.pushBusy ? 'disabled' : ''}>${state.pushBusy ? '…' : (nf.enabled ? 'ON' : 'OFF')}</button>
        </div>
        <div class="dt-daily-notify-controls">
          <label for="daily-notify-time" class="dt-daily-notify-time-lbl">通知時刻：</label>
          <input type="time" id="daily-notify-time" class="dt-daily-notify-time" value="${escapeHtml(nf.time || '20:00')}">
          <button type="button" id="daily-notify-test-btn" class="dt-daily-notify-test-btn">テスト通知</button>
          <button type="button" id="daily-notify-ics-btn" class="dt-daily-notify-test-btn">📅 カレンダー登録</button>
        </div>
      </div>

      <div class="dt-titles-drawer" id="titles-drawer" style="display:${state.dailyShowTitles ? 'block' : 'none'};">
        <div class="dt-titles-drawer-head">
          <strong>継続日数でアンロックできる称号</strong>
          <span>最高記録：${Math.max(D.bestStreak || 0, D.streak || 0)}日</span>
        </div>
        <div class="dt-titles-grid">
          ${DAILY_TITLES.map(t => {
            const unlocked = D.unlockedTitles.includes(t.id);
            const isEq = D.equippedTitle === t.id;
            return `
              <div class="dt-title-chip ${unlocked ? 'unlocked' : ''}">
                <div class="dt-title-chip-days">${unlocked ? '✓ ' : '🔒 '}${t.days}日継続</div>
                <div class="dt-title-chip-name">${t.icon} ${escapeHtml(t.name)}</div>
                <div class="dt-title-chip-desc">${escapeHtml(t.desc)}</div>
                ${unlocked ? `<button type="button" class="title-equip-btn ${isEq ? 'active' : ''}" data-equip-title="${t.id}" style="margin-top:4px;">${isEq ? '装備中 ✓' : '装備する'}</button>` : ''}
              </div>`;
          }).join('')}
        </div>
      </div>
    `;

    card.querySelectorAll('.daily-grade-btn').forEach(btn => {
      btn.addEventListener('click', () => startDailyChallenge(btn.dataset.dailyGrade));
    });
    const toggleBtn = document.getElementById('daily-titles-toggle-btn');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        state.dailyShowTitles = !state.dailyShowTitles;
        renderDailyCard();
      });
    }
    card.querySelectorAll('.title-equip-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        saveData.daily.equippedTitle = btn.dataset.equipTitle;
        persistSave();
        const t = DAILY_TITLES.find(x => x.id === btn.dataset.equipTitle);
        if (t) showToast(`称号「${t.icon} ${t.name}」を装備しました！`);
        renderDailyCard();
      });
    });
    const timeInp = document.getElementById('daily-notify-time');
    if (timeInp) {
      timeInp.addEventListener('change', () => {
        if (/^\d{2}:\d{2}$/.test(timeInp.value)) {
          saveData.daily.notify.time = timeInp.value;
          saveData.daily.notify.lastNotifiedDate = '';
          persistSave();
          if (state.pushSubscribed) syncWebPushState();
          showToast(`通知時刻を毎日 ${timeInp.value} に設定しました`);
          renderDailyCard();
          checkAndFireDailyNotification();
        }
      });
    }
    const enableBtn = document.getElementById('daily-notify-enable-btn');
    if (enableBtn) {
      enableBtn.addEventListener('click', async () => {
        if (state.pushBusy) return;
        const nf2 = saveData.daily.notify;
        if (nf2.enabled) {
          state.pushBusy = true;
          renderDailyCard();
          await unsubscribeWebPush();
          nf2.enabled = false;
          state.pushBusy = false;
          persistSave();
          showToast('リマインダー通知をOFFにしました');
          renderDailyCard();
          return;
        }
        if (typeof Notification === 'undefined') {
          showToast('このブラウザは通知非対応です。カレンダー登録をご利用ください');
          return;
        }
        let perm2 = Notification.permission;
        if (perm2 === 'default') {
          try { perm2 = await Notification.requestPermission(); } catch (e) {}
        }
        if (perm2 === 'granted') {
          state.pushBusy = true;
          renderDailyCard();
          const pushRes = await subscribeWebPush();
          nf2.enabled = true;
          state.pushBusy = false;
          persistSave();
          if (pushRes.ok && pushRes.mode === 'push') {
            showToast(`🌐 バックグラウンドPush登録完了！毎日 ${nf2.time} に未実施なら通知が届きます`);
          } else {
            showToast(`毎日 ${nf2.time} の通知をONにしました！`);
          }
          renderDailyCard();
          checkAndFireDailyNotification();
        } else {
          showToast('通知が許可されませんでした（ブラウザ設定を確認してください）');
          renderDailyCard();
        }
      });
    }
    const testBtn = document.getElementById('daily-notify-test-btn');
    if (testBtn) {
      testBtn.addEventListener('click', async () => {
        if (typeof Notification === 'undefined') {
          showToast('このブラウザは通知非対応です');
          return;
        }
        let perm2 = Notification.permission;
        if (perm2 === 'default') {
          try { perm2 = await Notification.requestPermission(); } catch (e) {}
        }
        if (perm2 !== 'granted') {
          showToast('先に通知を許可してください');
          renderDailyCard();
          return;
        }
        if (state.pushSubscribed) {
          const res = await sendWebPushTest();
          if (res.ok) {
            showToast('🌐 サーバー経由のバックグラウンドPushテストを送信しました！');
            return;
          }
        }
        const ok = await sendBrowserNotification(
          '🔥 ドパブン テスト通知',
          `設定時刻（毎日 ${saveData.daily.notify.time}）に未実施ならこのように通知されます！`
        );
        showToast(ok ? 'テスト通知を送信しました！' : '通知を送信できませんでした');
      });
    }
    const icsBtn = document.getElementById('daily-notify-ics-btn');
    if (icsBtn) {
      icsBtn.addEventListener('click', () => {
        downloadDailyCalendarIcs(saveData.daily.notify.time);
      });
    }
  }
  function persistSave() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saveData)); if (window.DopaRanking) window.DopaRanking.scheduleSync();
    } catch (e) {}
  }

  function getUnitProg(unitId) {
    if (!saveData.unitProgress[unitId]) {
      saveData.unitProgress[unitId] = { lesson: false, check: false, drill: false };
    }
    return saveData.unitProgress[unitId];
  }

  function isUnitCleared(unitId) {
    const p = saveData.unitProgress[unitId];
    return !!(p && p.drill);
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast-banner');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  const POS_BADGE_MAP = {
    noun: 'pos-noun', verb: 'pos-verb', adj: 'pos-adj', adv: 'pos-adv',
    prep: 'pos-prep', pron: 'pos-pron', conj: 'pos-conj', aux: 'pos-aux',
    interrog: 'pos-interrog', phrase: 'pos-interrog'
  };

  function linkifyEnglish(str) {
    const escaped = escapeHtml(str);
    if (!DICT) return escaped;
    return escaped.replace(/[A-Za-z]+(?:&#39;'|'[A-Za-z]+)?/g, (tok) => {
      const clean = tok.replace(/&apos;/g, "'");
      if (DICT.lookup(clean)) {
        return `<span class="w-tok" data-word="${clean}">${tok}</span>`;
      }
      return tok;
    });
  }

  // ===== 英単語の意味ポップアップ表示 =====
  let activeTokEl = null;
  function hideWordPopover() {
    const pop = document.getElementById('word-popover');
    if (pop) pop.style.display = 'none';
    if (activeTokEl) {
      activeTokEl.classList.remove('active-tok');
      activeTokEl = null;
    }
  }

  function showWordPopover(rawWord, anchorEl) {
    if (!DICT) return false;
    const entry = DICT.lookup(rawWord);
    if (!entry) {
      showToast(`「${rawWord}」の辞書データが見つかりませんでした`);
      return false;
    }
    if (activeTokEl) activeTokEl.classList.remove('active-tok');
    if (anchorEl && anchorEl.classList && anchorEl.classList.contains('w-tok')) {
      activeTokEl = anchorEl;
      activeTokEl.classList.add('active-tok');
    }

    const pop = document.getElementById('word-popover');
    document.getElementById('wp-word').textContent = entry.word;
    document.getElementById('wp-kana').textContent = entry.kana ? `(${entry.kana})` : '';
    const posEl = document.getElementById('wp-pos');
    posEl.textContent = entry.pos;
    posEl.className = `pos-badge ${POS_BADGE_MAP[entry.posKey] || 'pos-noun'}`;
    const noteEl = document.getElementById('wp-note');
    if (entry.note) {
      noteEl.textContent = entry.note;
      noteEl.style.display = 'inline-block';
    } else {
      noteEl.style.display = 'none';
    }
    document.getElementById('wp-meaning').textContent = entry.meaning;
    document.getElementById('wp-speak').dataset.word = entry.word;

    pop.style.display = 'block';
    if (window.innerWidth <= 640) {
      pop.style.left = '';
      pop.style.top = '';
    } else {
      const rect = anchorEl ? anchorEl.getBoundingClientRect() : { left: window.innerWidth / 2, bottom: 120, top: 100, width: 0 };
      const pw = pop.offsetWidth || 280;
      const ph = pop.offsetHeight || 130;
      let left = rect.left + rect.width / 2 - pw / 2;
      left = Math.max(12, Math.min(window.innerWidth - pw - 12, left));
      let top = rect.bottom + 8;
      if (top + ph > window.innerHeight - 12) {
        top = Math.max(12, rect.top - ph - 8);
      }
      pop.style.left = `${Math.round(left)}px`;
      pop.style.top = `${Math.round(top)}px`;
    }
    return true;
  }

  function lookupFirstWordInText(text, anchorEl) {
    const words = String(text || '').match(/[A-Za-z]+(?:'[A-Za-z]+)?/g) || [];
    for (const w of words) {
      if (DICT && DICT.lookup(w)) {
        return showWordPopover(w, anchorEl);
      }
    }
    return false;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function normalizeEnglish(str) {
    return String(str || '')
      // 全角英数字・全角記号を半角に変換
      .replace(/[\uFF01-\uFF5E]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xFEE0))
      .replace(/\u3000/g, ' ')
      .toLowerCase()
      // 各種アポストロフィ・クォートを半角 ' に統一
      .replace(/[’‘`´]/g, "'")
      // アポストロフィ前後の誤スペース除去 (例: can 't -> can't)
      .replace(/\s*'\s*/g, "'")
      // 末尾の句読点・記号を無視
      .replace(/[.,?!。、？！]+$/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  const CONTRACTION_PAIRS = [
    ["can't", 'cannot'],
    ["can't", 'can not'],
    ["don't", 'do not'],
    ["doesn't", 'does not'],
    ["didn't", 'did not'],
    ["isn't", 'is not'],
    ["aren't", 'are not'],
    ["wasn't", 'was not'],
    ["weren't", 'were not'],
    ["won't", 'will not'],
    ["haven't", 'have not'],
    ["hasn't", 'has not'],
    ["couldn't", 'could not'],
    ["wouldn't", 'would not'],
    ["shouldn't", 'should not'],
    ["let's", 'let us'],
    ["i'm", 'i am'],
    ["you're", 'you are'],
    ["he's", 'he is'],
    ["she's", 'she is'],
    ["it's", 'it is'],
    ["we're", 'we are'],
    ["they're", 'they are'],
    ["that's", 'that is'],
    ["there's", 'there is'],
    ["what's", 'what is'],
    ["who's", 'who is'],
    ["where's", 'where is']
  ];

  function expandEnglishVariants(raw) {
    const base = normalizeEnglish(raw);
    const out = new Set();
    if (!base) return out;
    out.add(base);
    CONTRACTION_PAIRS.forEach(([shortForm, longForm]) => {
      const reShort = new RegExp(`(^|\s)${shortForm.replace("'", "'")}(?=\s|$)`, 'g');
      const reLong = new RegExp(`(^|\s)${longForm}(?=\s|$)`, 'g');
      Array.from(out).forEach((v) => {
        if (reShort.test(v)) out.add(v.replace(reShort, `$1${longForm}`));
        if (reLong.test(v)) out.add(v.replace(reLong, `$1${shortForm}`));
      });
    });
    return out;
  }

  function stripJapaneseHint(prompt) {
    return String(prompt || '')
      .replace(/[（(][^）)]*[ぁ-んァ-ヶ一-龠〜ー][^）)]*[）)]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // ===== ドパミン演出 (Canvas パーティクル & カットイン) =====
  const fxCanvas = document.getElementById('fx-canvas');
  const fxCtx = fxCanvas.getContext('2d');
  const fxFlash = document.getElementById('fx-flash');
  const fxCutin = document.getElementById('fx-cutin');
  const appShell = document.getElementById('app-shell');

  let particles = [];
  let rings = [];
  let rays = [];
  let fxRafId = null;

  function resizeFx() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    fxCanvas.width = Math.floor(window.innerWidth * dpr);
    fxCanvas.height = Math.floor(window.innerHeight * dpr);
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawStar(ctx, cx, cy, spikes, outerR, innerR) {
    let rot = (Math.PI / 2) * 3;
    const step = Math.PI / spikes;
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerR);
    for (let i = 0; i < spikes; i++) {
      ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
      rot += step;
      ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
      rot += step;
    }
    ctx.closePath();
    ctx.fill();
  }

  function triggerDopamineBurst(originX, originY, combo) {
    const x = originX || window.innerWidth / 2;
    const y = originY || window.innerHeight * 0.42;
    const palette = combo >= 8
      ? ['#f59e0b', '#ec4899', '#38bdf8', '#10b981', '#a855f7', '#fde047']
      : combo >= 5
        ? ['#f59e0b', '#fbbf24', '#ef4444', '#38bdf8', '#10b981']
        : combo >= 3
          ? ['#2563eb', '#38bdf8', '#f59e0b', '#10b981']
          : ['#2563eb', '#10b981', '#fbbf24'];

    if (particles.length > 90) particles.length = 45;
    const count = Math.min(28 + combo * 5, 64);
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const speed = 5.5 + Math.random() * (combo >= 5 ? 12 : 8.5);
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.2,
        size: 4 + Math.random() * 6,
        color: palette[i % palette.length],
        shape: i % 3 === 0 ? 'star' : i % 3 === 1 ? 'rect' : 'circle',
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.35,
        life: 1,
        decay: 0.028 + Math.random() * 0.02
      });
    }

    rings.push({ x, y, r: 14, maxR: combo >= 5 ? 190 : 135, color: combo >= 5 ? '#f59e0b' : '#2563eb', life: 1, decay: 0.045 });
    if (combo >= 3) rings.push({ x, y, r: 6, maxR: 230, color: '#38bdf8', life: 1, decay: 0.038 });

    const rayCount = combo >= 5 ? 14 : 8;
    for (let i = 0; i < rayCount; i++) {
      const ang = (Math.PI * 2 * i) / rayCount + Math.random() * 0.2;
      rays.push({ x, y, ang, len: 24, maxLen: combo >= 5 ? 145 : 92, color: palette[i % palette.length], life: 1, decay: 0.06 });
    }

    fxFlash.classList.add('active');
    setTimeout(() => fxFlash.classList.remove('active'), 110);

    appShell.classList.remove('app-shake');
    void appShell.offsetWidth;
    appShell.classList.add('app-shake');

    let label = 'NICE!';
    let bg = 'linear-gradient(135deg, #2563eb, #10b981)';
    let fontSize = '1.35rem';
    if (combo >= 8) {
      label = `DOPAMINE MAX! ${combo} COMBO`;
      bg = 'linear-gradient(135deg, #ec4899, #f59e0b, #2563eb)';
      fontSize = '1.52rem';
    } else if (combo >= 5) {
      label = `FEVER! ${combo} COMBO`;
      bg = 'linear-gradient(135deg, #f59e0b, #ef4444)';
      fontSize = '1.46rem';
    } else if (combo >= 3) {
      label = `GREAT! ${combo} COMBO`;
      bg = 'linear-gradient(135deg, #2563eb, #f59e0b)';
      fontSize = '1.4rem';
    }

    fxCutin.textContent = label;
    fxCutin.style.background = bg;
    fxCutin.style.fontSize = fontSize;
    fxCutin.classList.remove('pop');
    void fxCutin.offsetWidth;
    fxCutin.classList.add('pop');

    if (!fxRafId) fxRafId = requestAnimationFrame(stepFx);
  }

  function stepFx() {
    fxCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (let i = rays.length - 1; i >= 0; i--) {
      const r = rays[i];
      r.len += (r.maxLen - r.len) * 0.28;
      r.life -= r.decay;
      if (r.life <= 0) { rays.splice(i, 1); continue; }
      fxCtx.save();
      fxCtx.globalAlpha = Math.max(0, r.life * 0.7);
      fxCtx.strokeStyle = r.color;
      fxCtx.lineWidth = 3;
      fxCtx.lineCap = 'round';
      fxCtx.beginPath();
      fxCtx.moveTo(r.x + Math.cos(r.ang) * (r.len * 0.45), r.y + Math.sin(r.ang) * (r.len * 0.45));
      fxCtx.lineTo(r.x + Math.cos(r.ang) * r.len, r.y + Math.sin(r.ang) * r.len);
      fxCtx.stroke();
      fxCtx.restore();
    }

    for (let i = rings.length - 1; i >= 0; i--) {
      const rg = rings[i];
      rg.r += (rg.maxR - rg.r) * 0.24;
      rg.life -= rg.decay;
      if (rg.life <= 0) { rings.splice(i, 1); continue; }
      fxCtx.save();
      fxCtx.globalAlpha = Math.max(0, rg.life * 0.75);
      fxCtx.strokeStyle = rg.color;
      fxCtx.lineWidth = 5 * rg.life;
      fxCtx.beginPath();
      fxCtx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
      fxCtx.stroke();
      fxCtx.restore();
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.94;
      p.vy = p.vy * 0.94 + 0.28;
      p.rot += p.vrot;
      p.life -= p.decay;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      fxCtx.save();
      fxCtx.globalAlpha = Math.max(0, p.life);
      fxCtx.translate(p.x, p.y);
      fxCtx.rotate(p.rot);
      fxCtx.fillStyle = p.color;
      if (p.shape === 'star') drawStar(fxCtx, 0, 0, 5, p.size, p.size * 0.46);
      else if (p.shape === 'rect') fxCtx.fillRect(-p.size * 0.7, -p.size * 0.4, p.size * 1.4, p.size * 0.8);
      else { fxCtx.beginPath(); fxCtx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2); fxCtx.fill(); }
      fxCtx.restore();
    }

    if (particles.length || rings.length || rays.length) {
      fxRafId = requestAnimationFrame(stepFx);
    } else {
      fxRafId = null;
      fxCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  // ===== ビュー切替 =====
  function switchView(viewName) {
    if (window.DopabunVideoPlayer && viewName !== 'unit' && viewName !== 'pos') window.DopabunVideoPlayer.stop();
    state.view = viewName;
    document.querySelectorAll('.view').forEach(el => {
      el.classList.toggle('active', el.id === `view-${viewName}`);
    });
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });

    if (viewName === 'home') {
      renderHome();
      PRESENCE.setContext('home', 'none', 'none');
    } else if (viewName === 'pos') {
      renderPosView();
      PRESENCE.setContext('pos', 'none', state.posTab);
    } else if (viewName === 'exam') {
      renderExamView();
      PRESENCE.setContext('exam', 'all', 'none');
    } else if (viewName === 'correct') {
      renderCorrectView();
      PRESENCE.setContext('correct', 'all', 'none');
    } else if (viewName === 'unit') {
      const g = state.isExamMode ? state.examGrade : (state.activeUnit ? state.activeUnit.grade : 'none');
      PRESENCE.setContext('unit', g, state.activeStep);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ===== ホーム画面（単元一覧） =====
  function renderHome() {
    const clearedCount = ALL_UNITS.filter(u => isUnitCleared(u.id)).length;
    document.getElementById('stat-cleared').textContent = `${clearedCount}/${ALL_UNITS.length}`;
    document.getElementById('stat-combo').textContent = String(saveData.bestCombo);
    document.getElementById('stat-score').textContent = saveData.totalScore.toLocaleString();
    renderDailyCard();

    document.querySelectorAll('.grade-filter-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.grade === state.gradeFilter);
    });

    const q = state.unitSearch.trim().toLowerCase();
    const container = document.getElementById('home-unit-sections');
    let html = '';

    for (const gm of GRADE_META) {
      if (state.gradeFilter !== 'all' && state.gradeFilter !== gm.id) continue;
      const units = ALL_UNITS.filter(u => {
        if (u.grade !== gm.id) return false;
        if (!q) return true;
        return `${u.title} ${u.subtitle} ${u.unitLabel} ${u.lesson.summary}`.toLowerCase().includes(q);
      });
      if (!units.length) continue;

      const gradeCleared = units.filter(u => isUnitCleared(u.id)).length;
      html += `
        <div class="grade-section-header">
          <h2 class="section-heading">
            <span class="grade-pill ${gm.badgeClass}">${gm.badge}</span>
            <span>${gm.title}</span>
          </h2>
          <span style="font-size:0.8rem;font-weight:800;color:var(--ink-soft);">クリア ${gradeCleared}/${units.length}</span>
        </div>
        <div class="stage-grid">
          ${units.map(u => {
            const p = saveData.unitProgress[u.id] || {};
            return `
              <button type="button" class="stage-card ${p.drill ? 'cleared' : ''}" data-unit-id="${u.id}">
                <div class="stage-top">
                  <span class="stage-tag ${u.tagClass}">${escapeHtml(u.unitLabel)}</span>
                  <span style="font-size:0.75rem;font-weight:800;color:${p.drill ? '#059669' : 'var(--ink-soft)'};">
                    ${p.drill ? '★ クリア済' : '3ステップ'}
                  </span>
                </div>
                <h3 class="stage-title">${escapeHtml(u.title)}</h3>
                <p class="stage-desc">${escapeHtml(u.subtitle)}</p>
                <div class="step-chips">
                  <span class="mini-chip ${p.lesson ? 'done' : ''}">①解説${p.lesson ? '✓' : ''}</span>
                  <span class="mini-chip ${p.check ? 'done' : ''}">②確認${p.check ? '✓' : ''}</span>
                  <span class="mini-chip ${p.drill ? 'done' : ''}">③演習${p.drill ? '✓' : ''}</span>
                </div>
                <div class="stage-footer">
                  <span>確認3問・演習5問</span>
                  <span class="stage-play-cta">学習をはじめる →</span>
                </div>
              </button>`;
          }).join('')}
        </div>`;
    }

    if (!html) {
      html = `<div class="lesson-card" style="text-align:center;color:var(--ink-muted);">条件に一致する文法単元が見つかりませんでした。</div>`;
    }

    container.innerHTML = html;
    container.querySelectorAll('[data-unit-id]').forEach(btn => {
      btn.addEventListener('click', () => openUnit(btn.dataset.unitId, 'lesson'));
    });
  }

  // ===== 単元を開く（3ステップ学習） =====

  // ===== 関連単元の振り返りレコメンド =====
  const REVIEW_RULES = [
    // 中3
    { id: 'g3_u7', reason: '仮定法過去（If I were / had ...・I wish ...）のルールを振り返ろう',
      re: /仮定法|I wish|If I were|If I had|would\s+[a-z]+|could\s+(?:fly|drive|help|play|live|speak)/i },
    { id: 'g3_u6', reason: '分詞の後置修飾（〜ing / 過去分詞）と間接疑問文の語順を振り返ろう',
      re: /間接疑問|現在分詞|過去分詞.*修飾|後ろから修飾|sleeping on|written in|spoken in|called\s+[A-Z]|singing on|where he lives|where she lives|when the train leaves|how old she is|what he did|what he has/i },
    { id: 'g3_u5', reason: '関係代名詞（目的格）と接触節（省略）の語順を振り返ろう',
      re: /目的格|接触節|関係代名詞.*省略|book I have ever|photo I took|souvenir I bought|cake my mother|pictures he took|book.*I borrowed|movie.*we watched|letter.*she wrote/i },
    { id: 'g3_u4', reason: '関係代名詞（主格 who / which / that）の使い分けを振り返ろう',
      re: /主格|先行詞|関係代名詞|doctor\s+who|student\s+who|sister\s+who|girl\s+who|friend\s+who|bus\s+which|story\s+which|robot\s+which/i },
    { id: 'g3_u3', reason: '現在完了（継続 for / since）・現在完了進行形・疑問詞+to を振り返ろう',
      re: /現在完了進行形|have been\s+[a-z]+ing|has been\s+[a-z]+ing|How long|since\s+\d|since\s+early|since\s+I was|for\s+(?:ten|five|three|two|20)\s+(?:years|hours|minutes)|疑問詞.*to|how to\s|what to\s|where to\s/i },
    { id: 'g3_u2', reason: '現在完了形（完了・経験：have/has + 過去分詞）を振り返ろう',
      re: /現在完了|have\s+(?:just|already|never|ever)|has\s+(?:just|already|never|ever)|haven't.*yet|have been to|has.*been to/i },
    { id: 'g3_u1', reason: '助動詞＋受動態・使役（let / help＋人＋原形）・tell＋人＋that を振り返ろう',
      re: /助動詞.*受動態|can be\s+[a-z]+|must be\s+[a-z]+|let\s+me\s+|help\s+(?:me|you)\s+|tell.*that節|told me that/i },
    // 中2
    { id: 'g2_u8', reason: '受動態（be動詞＋過去分詞）と SVOC（make / call / want 人 to）を振り返ろう',
      re: /受動態|受け身|過去分詞|was built|was broken|was written|is spoken|is loved|SVOC|make.*形容詞|made\s+(?:me|us|all)|want\s+(?:you|me)\s+to|wanted\s+me\s+to|ask.*to|tell.*to/i },
    { id: 'g2_u7', reason: '比較級・最上級・as ~ as の形とルールを振り返ろう',
      re: /比較級|最上級|同等比較|as\s+[a-z]+\s+as|than\s|the\s+(?:most|longest|fastest|best)|better,\s|taller/i },
    { id: 'g2_u6', reason: '不定詞（副詞的用法：目的・感情の原因）と接続詞 because を振り返ろう',
      re: /副詞的用法|感情の原因|because|surprised to|glad to|sad to|to catch|to borrow|to walk/i },
    { id: 'g2_u5', reason: '助動詞（must / have to / should）と It is ~ (for 人) to V を振り返ろう',
      re: /must\s+not|don't have to|has to|had to|have to|should|形式主語|It is\s+(?:not\s+)?(?:very\s+)?(?:easy|fun|important|difficult|useful|exciting)\s+(?:for\s+)?/i },
    { id: 'g2_u4', reason: 'There is/are・SVOO（人＋モノ）・不定詞（形容詞的用法）を振り返ろう',
      re: /There\s+(?:is|are)|SVOO|形容詞的用法|something\s+(?:warm\s+)?to|pictures to|bought\s+(?:me|a nice watch)|taught\s+the boys/i },
    { id: 'g2_u3', reason: '未来の表現（be going to / will）と接続詞 if のルールを振り返ろう',
      re: /be going to|going to\s|未来|if\s*節|If it\s|will\s|won't/i },
    { id: 'g2_u2', reason: '動名詞（~ing）・不定詞（名詞的用法）・接続詞 that を振り返ろう',
      re: /動名詞|前置詞.*後ろ|good at\s|Thank you for\s|enjoy(?:ed)?\s+[a-z]+ing|finish(?:ed)?\s+[a-z]+ing|名詞的用法|I think that|I'm sure that/i },
    { id: 'g2_u1', reason: '接続詞 when と look / sound + 形容詞の使い方を振り返ろう',
      re: /接続詞\s*when|When\s+I\s|when\s+I\s|when\s+the\s|when\s+it\s|look\s*＋?\s*形容詞|looks?\s+(?:very\s+)?(?:happy|nice|cool|delicious|tired)|sounds?\s+great/i },
    // 中1
    { id: 'g1_u8', reason: '現在進行形・過去進行形（be動詞＋~ing）の作り方を振り返ろう',
      re: /現在進行形|過去進行形|ing形|is reading|is making|is playing|is running|are playing|are you doing|are you writing|were you doing|were studying|was sleeping|were walking|was watching|were you watching/i },
    { id: 'g1_u7', reason: '一般動詞・be動詞の過去形（規則/不規則・Did・was/were）を振り返ろう',
      re: /過去形|不規則|yesterday|last\s+(?:night|Sunday|Saturday|week|winter)|Did\s+you|didn't\s|was\s|were\s/i },
    { id: 'g1_u6', reason: '三人称単数現在（三単現の -s / does / doesn\'t）を振り返ろう',
      re: /三単現|三人称単数|does\s|doesn't\s|teaches|studies|drinks|gets\s+up|goes\s+to/i },
    { id: 'g1_u5', reason: '疑問詞（Where / When / Whose）と命令文・Let\'s を振り返ろう',
      re: /命令文|Don't\s+be|Don't\s+run|Be\s+quiet|Please\s+open|Let's\s|Whose\s|Where\s|When\s+is/i },
    { id: 'g1_u4', reason: '3人称の be動詞（He / She / This / That is）と Who を振り返ろう',
      re: /Who\s+is|This is|That is|She is|He is|My brother is|isn't/i },
    { id: 'g1_u3', reason: '疑問詞（What / How many）と like ~ing / want to を振り返ろう',
      re: /How many|What\s+(?:subject|do you)|want to\s|like\s+[a-z]+ing/i },
    { id: 'g1_u2', reason: 'be動詞・一般動詞・can の疑問文の作り方を振り返ろう',
      re: /Are you|Do you|Can you|疑問文/i },
    { id: 'g1_u1', reason: 'be動詞・一般動詞・助動詞 can の基本ルールを振り返ろう',
      re: /助動詞.*原形|動詞の原形|can't\s|don't\s|I am from/i }
  ];

  // 単元ごとの代表的な前提・関連単元マップ（他の単元のルールが絡む誤答時の補完用）
  const UNIT_PREREQS = {
    g1_u2: [{ id: 'g1_u1', reason: 'be動詞・一般動詞・canの基本の違いを振り返ろう' }],
    g1_u3: [{ id: 'g1_u2', reason: 'Do you ~? の疑問文の語順を振り返ろう' }],
    g1_u4: [{ id: 'g1_u1', reason: 'be動詞（am / are / is）の基本を振り返ろう' }],
    g1_u6: [{ id: 'g1_u2', reason: '一般動詞の疑問文（Do / Does）の語順を振り返ろう' }],
    g1_u7: [{ id: 'g1_u2', reason: '一般動詞の疑問文・否定文の基本を振り返ろう' }],
    g1_u8: [{ id: 'g1_u7', reason: 'be動詞の過去形（was / were）を振り返ろう' }],
    g2_u1: [{ id: 'g1_u8', reason: '過去進行形（was / were + ~ing）を振り返ろう' }, { id: 'g1_u7', reason: '動詞の過去形（一般動詞・be動詞）を振り返ろう' }],
    g2_u2: [{ id: 'g1_u3', reason: '中1の like ~ing / want to の基本を振り返ろう' }],
    g2_u3: [{ id: 'g1_u6', reason: 'if節の中で使う現在形（三単現の -s）を振り返ろう' }],
    g2_u5: [{ id: 'g1_u1', reason: '助動詞の後ろは動詞の原形という基本を振り返ろう' }],
    g2_u6: [{ id: 'g2_u2', reason: '不定詞（to + 動詞の原形）の基本を振り返ろう' }],
    g2_u8: [{ id: 'g1_u7', reason: '動詞の過去形・不規則変化と be動詞の過去形を振り返ろう' }],
    g3_u1: [{ id: 'g2_u8', reason: '中2で学んだ受動態（be動詞＋過去分詞）の基本を振り返ろう' }],
    g3_u2: [{ id: 'g2_u8', reason: '過去分詞の形（規則・不規則変化）を振り返ろう' }],
    g3_u3: [{ id: 'g3_u2', reason: '現在完了形（have / has + 過去分詞）の基本を振り返ろう' }],
    g3_u4: [{ id: 'g1_u6', reason: '先行詞に合わせた動詞の形（三単現など）を振り返ろう' }],
    g3_u5: [{ id: 'g3_u4', reason: '関係代名詞（主格）と先行詞のつなぎ方を振り返ろう' }],
    g3_u6: [{ id: 'g2_u8', reason: '過去分詞（〜される）の意味と形を振り返ろう' }],
    g3_u7: [{ id: 'g1_u7', reason: '仮定法過去で使う動詞の過去形（were / had）を振り返ろう' }, { id: 'g2_u3', reason: '接続詞 if の基本（直説法との違い）を振り返ろう' }]
  };

  function getUnitById(unitId) {
    return ALL_UNITS.find(u => u.id === unitId) || null;
  }

  function findRelatedUnits(item, currentUnitId, wrongChoice) {
    const isExam = !currentUnitId;
    const fullEn = item.type === 'order'
      ? (item.answer || '')
      : (item.prompt ? item.prompt.replace('___', item.answer || '') : (item.answer || ''));
    const textPool = [
      item.q || '',
      item.prompt || '',
      fullEn,
      item.explain || '',
      wrongChoice || ''
    ].join(' ');

    const hits = [];
    const seen = new Set();
    if (currentUnitId) seen.add(currentUnitId);

    // 誤答選択肢に特有のミスを最優先で検出
    const wc = String(wrongChoice || '').trim();
    if (wc) {
      if (/\b(?:was|were|wasn't|weren't|did|didn't)\b/i.test(wc) && !seen.has('g1_u7')) {
        if (!/過去形|過去進行形/.test(currentUnitId ? (getUnitById(currentUnitId)?.title || '') : '')) {
          // 過去形との混同
          hits.push({ id: 'g1_u7', reason: '過去形（was / were・Did）の使い方との違いを振り返ろう' });
          seen.add('g1_u7');
        }
      }
      if (/\b(?:does|doesn't)\b/i.test(wc) && !seen.has('g1_u6')) {
        hits.push({ id: 'g1_u6', reason: '三人称単数現在（does / -s）のルールを振り返ろう' });
        seen.add('g1_u6');
      }
      if (/\bwill\b/i.test(wc) && !seen.has('g2_u3')) {
        hits.push({ id: 'g2_u3', reason: '未来表現（will）と if 節のルールを振り返ろう' });
        seen.add('g2_u3');
      }
      if (/\b(?:must not|don't have to)\b/i.test(wc) && !seen.has('g2_u5')) {
        hits.push({ id: 'g2_u5', reason: 'must not（禁止）と don\'t have to（不要）の違いを振り返ろう' });
        seen.add('g2_u5');
      }
    }

    // 今日の5問など出題元単元(_sourceUnitId)が明示されている場合は、最優先で該当Unitの復習を促す
    if (item && item._sourceUnitId && !seen.has(item._sourceUnitId)) {
      hits.unshift({ id: item._sourceUnitId, reason: 'この問題が出題された該当Unit（まずここを復習！）' });
      seen.add(item._sourceUnitId);
    }

    // ルールベースで関連する他単元を抽出
    for (const rule of REVIEW_RULES) {
      if (seen.has(rule.id)) continue;
      if (rule.re.test(textPool)) {
        // 演習中の単元より上位学年の文法は「他単元の振り返り」として出さない（未習のため）
        if (currentUnitId) {
          const curIdx = ALL_UNITS.findIndex(u => u.id === currentUnitId);
          const ruleIdx = ALL_UNITS.findIndex(u => u.id === rule.id);
          if (curIdx >= 0 && ruleIdx > curIdx) continue;
        }
        hits.push({ id: rule.id, reason: rule.reason });
        seen.add(rule.id);
        if (hits.length >= (isExam ? 2 : 2)) break;
      }
    }

    // 単元モードで該当がない場合、前提単元があれば1つ提示（g1_u1 は最初なので無し）
    if (!isExam && hits.length === 0 && currentUnitId && UNIT_PREREQS[currentUnitId]) {
      for (const pre of UNIT_PREREQS[currentUnitId]) {
        if (!seen.has(pre.id)) {
          hits.push(pre);
          seen.add(pre.id);
          break;
        }
      }
    }

    return hits.slice(0, 2).map(h => {
      const u = getUnitById(h.id);
      return u ? { unit: u, reason: h.reason } : null;
    }).filter(Boolean);
  }

  function renderReviewPromptBox(el, related, isExam) {
    if (!el) return;
    if (!related || related.length === 0) {
      el.style.display = 'none';
      el.innerHTML = '';
      return;
    }
    const heading = isExam
      ? 'この問題に対応する単元を振り返ろう'
      : '関連する他の単元も振り返ってみよう';
    const desc = isExam
      ? 'つまずいた文法の解説ページをすぐ開いて確認できます。'
      : '今回のミスは、別の単元で学ぶルールとつながっています。タップして解説を確認しよう！';
    el.innerHTML = `
      <div class="review-prompt-head">🔁 ${heading}</div>
      <p class="review-prompt-desc">${desc}</p>
      <div class="review-unit-list">
        ${related.map(r => `
          <button type="button" class="review-unit-btn" data-review-unit="${r.unit.id}">
            <span class="review-unit-meta">
              <span class="review-unit-tag">${escapeHtml(r.unit.unitLabel)}</span>
              <span>${escapeHtml(r.unit.title)}</span>
              <span class="review-unit-reason">${escapeHtml(r.reason)}</span>
            </span>
            <span class="review-unit-arrow">解説を見る →</span>
          </button>
        `).join('')}
      </div>`;
    el.style.display = 'block';
    el.querySelectorAll('.review-unit-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.isExamMode = false;
        openUnit(btn.dataset.reviewUnit, 'lesson');
      });
    });
  }

  function openUnit(unitId, initialStep) {
    const unit = ALL_UNITS.find(u => u.id === unitId);
    if (!unit) return;
    state.isExamMode = false;
    state.isDailyMode = false;
    state.activeUnit = unit;
    state.activeStep = initialStep || 'lesson';

    document.getElementById('unit-badge-label').textContent = unit.unitLabel;
    document.getElementById('unit-title-text').textContent = unit.title;
    document.querySelector('.stepper-bar').style.display = 'flex';

    renderLesson(unit);
    switchStep(state.activeStep);
    switchView('unit');
  }

  function updateStepperUI() {
    const prog = state.activeUnit ? getUnitProg(state.activeUnit.id) : {};
    ['lesson', 'check', 'drill'].forEach(st => {
      const tab = document.getElementById(`step-tab-${st}`);
      const mark = document.getElementById(`step-mark-${st}`);
      tab.classList.toggle('active', state.activeStep === st);
      tab.classList.toggle('completed', !!prog[st]);
      mark.textContent = prog[st] ? '✓' : '';
      document.getElementById(`panel-${st}`).classList.toggle('active', state.activeStep === st);
    });
  }

  function switchStep(step) {
    if (window.DopabunVideoPlayer && step !== 'lesson') window.DopabunVideoPlayer.stop();
    state.activeStep = step;
    updateStepperUI();

    if (step === 'lesson' && state.activeUnit) {
      getUnitProg(state.activeUnit.id).lesson = true;
      persistSave();
      updateStepperUI();
    } else if (step === 'check' && state.activeUnit) {
      startCheckStep();
    } else if (step === 'drill' && state.activeUnit && !state.isExamMode) {
      startDrillSession(state.activeUnit.drills, false);
    }

    if (state.view === 'unit') {
      const g = state.isExamMode ? state.examGrade : (state.activeUnit ? state.activeUnit.grade : 'none');
      PRESENCE.setContext('unit', g, step);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ===== STEP 1: 文法の解説レンダリング =====
  function renderLesson(unit) {
    if (window.DopabunVideoPlayer) window.DopabunVideoPlayer.loadUnit(unit);
    const lessonSummaryEl = document.getElementById('lesson-summary');
    if (lessonSummaryEl && ILLUS && ILLUS.getUnitIllustrationHtml) {
      let imgSlot = document.getElementById('lesson-gen-viz-slot');
      if (!imgSlot) { imgSlot = document.createElement('div'); imgSlot.id = 'lesson-gen-viz-slot'; lessonSummaryEl.parentNode.insertBefore(imgSlot, lessonSummaryEl); }
      imgSlot.innerHTML = ILLUS.getUnitIllustrationHtml(unit.id);
    }
    const L = unit.lesson;
    document.getElementById('lesson-summary').textContent = L.summary;

    document.getElementById('lesson-formulas').innerHTML = L.formulas.map(f => `
      <div class="formula-row">
        <span class="formula-label">${escapeHtml(f.label)}</span>
        <div class="formula-blocks">
          ${f.blocks.map(b => `<span class="f-block f-${b.role || 's'}">${escapeHtml(b.text)}</span>`).join('')}
        </div>
      </div>
    `).join('');

    document.getElementById('lesson-points').innerHTML = L.points.map(pt =>
      `<li>${escapeHtml(pt)}</li>`
    ).join('');

    const tableWrap = document.getElementById('lesson-table-wrap');
    if (L.table) {
      tableWrap.style.display = 'block';
      document.getElementById('lesson-table').innerHTML = `
        <thead><tr>${L.table.headers.map(h => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead>
        <tbody>${L.table.rows.map(r => `<tr>${r.map(c => `<td>${linkifyEnglish(c)}</td>`).join('')}</tr>`).join('')}</tbody>
      `;
    } else {
      tableWrap.style.display = 'none';
    }

    document.getElementById('lesson-examples').innerHTML = L.examples.map(ex => {
      let enHtml = linkifyEnglish(ex.en);
      if (ex.highlight) {
        const parts = ex.highlight.split('/').map(s => s.trim()).filter(Boolean);
        for (const p of parts) {
          const escP = linkifyEnglish(p);
          enHtml = enHtml.replace(escP, `<span class="ex-hl">${escP}</span>`);
        }
      }
      return `
        <div class="lesson-ex-item">
          <div>
            <div class="lesson-ex-en">${enHtml}</div>
            <div class="lesson-ex-ja">${escapeHtml(ex.ja)}</div>
          </div>
          <button type="button" class="speak-btn lesson-speak" data-text="${escapeHtml(ex.en)}">発音</button>
        </div>`;
    }).join('');

    document.querySelectorAll('.lesson-speak').forEach(btn => {
      btn.addEventListener('click', () => SOUND.speak(btn.dataset.text));
    });

    const pit = L.pitfall;
    document.getElementById('lesson-pitfall').innerHTML = `
      <div class="pitfall-title">ここがテストの落とし穴！（よくあるミス）</div>
      <div class="pitfall-compare">
        <div class="pitfall-bad">× ${linkifyEnglish(pit.bad)}</div>
        <div class="pitfall-good">○ ${linkifyEnglish(pit.good)}</div>
      </div>
      <p class="pitfall-note">${escapeHtml(pit.note)}</p>
    `;
  }

  // ===== STEP 2: 内容の確認 =====
  function startCheckStep() {
    state.checkIndex = 0;
    state.checkCorrect = 0;
    state.checkAnswered = false;
    document.getElementById('check-question-card').style.display = 'block';
    document.getElementById('check-done-card').style.display = 'none';
    renderCheckQuestion();
  }

  function renderCheckQuestion() {
    const checks = state.activeUnit.checks;
    if (state.checkIndex >= checks.length) {
      document.getElementById('check-question-card').style.display = 'none';
      document.getElementById('check-done-card').style.display = 'block';
      document.getElementById('check-progress-bar').style.width = '100%';
      document.getElementById('check-done-summary').textContent =
        `${checks.length}問中 ${state.checkCorrect}問 正解！ポイントが整理できたら演習問題へ進もう。`;
      getUnitProg(state.activeUnit.id).check = true;
      persistSave();
      updateStepperUI();
      SOUND.playFanfare();
      return;
    }

    state.checkAnswered = false;
    const item = checks[state.checkIndex];
    document.getElementById('check-progress-txt').textContent = `${state.checkIndex + 1} / ${checks.length} 問`;
    document.getElementById('check-progress-bar').style.width = `${(state.checkIndex / checks.length) * 100}%`;
    document.getElementById('check-q-text').innerHTML = linkifyEnglish(item.q);
    document.getElementById('check-feedback').style.display = 'none';
    const crb = document.getElementById('check-review-box'); if (crb) { crb.style.display = 'none'; crb.innerHTML = ''; }

    const choices = shuffle(item.choices);
    const wrap = document.getElementById('check-choices');
    wrap.innerHTML = choices.map((c, idx) => `
      <button type="button" class="choice-btn" data-val="${escapeHtml(c)}">
        <span class="choice-key">${idx + 1}</span>
        <span>${escapeHtml(c)}</span>
      </button>
    `).join('');

    wrap.querySelectorAll('.choice-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        if (state.checkAnswered) return;
        state.checkAnswered = true;
        const picked = btn.dataset.val;
        const isOk = picked === item.answer;

        wrap.querySelectorAll('.choice-btn').forEach(b => {
          b.disabled = true;
          if (b.dataset.val === item.answer) b.classList.add('correct');
          else if (b === btn && !isOk) b.classList.add('wrong');
        });

        const fb = document.getElementById('check-feedback');
        fb.className = `check-feedback ${isOk ? 'ok' : 'ng'}`;
        fb.style.display = 'block';
        document.getElementById('check-verdict').textContent = isOk ? '正解！ポイントOK！' : `おしい！ 正解は「${item.answer}」`;
        document.getElementById('check-explain').innerHTML = linkifyEnglish(item.explain);
        const crb = document.getElementById('check-review-box');
        if (!isOk && state.activeUnit) {
          const rel = findRelatedUnits(item, state.activeUnit.id, picked);
          renderReviewPromptBox(crb, rel, false);
        } else if (crb) {
          crb.style.display = 'none'; crb.innerHTML = '';
        }
        document.getElementById('check-next-btn').textContent =
          state.checkIndex + 1 >= checks.length ? '確認を完了する →' : 'つぎの確認へ →';

        if (isOk) {
          state.checkCorrect += 1;
          try { SOUND.playCorrect(state.checkCorrect); } catch (e) {}
          try {
            const rect = btn.getBoundingClientRect();
            triggerDopamineBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, state.checkCorrect);
          } catch (e) {}
        } else {
          try { SOUND.playWrong(); } catch (e) {}
        }
      });
    });
  }

  // ===== STEP 3: 演習問題（4択 / 並び替え / 入力） =====
  function pickBalancedRandomDrills(items, count) {
    if (items.length <= count) return shuffle(items);
    const byType = { choice: [], order: [], input: [] };
    shuffle(items).forEach(q => {
      if (byType[q.type]) byType[q.type].push(q);
      else byType.choice.push(q);
    });
    const picked = [];
    // 各形式（4択・並び替え・入力）からまず最低1問ずつバランス選出
    ['choice', 'order', 'input'].forEach(tp => {
      if (byType[tp].length && picked.length < count) {
        picked.push(byType[tp].shift());
      }
    });
    const rest = shuffle([].concat(byType.choice, byType.order, byType.input));
    while (picked.length < count && rest.length) {
      picked.push(rest.shift());
    }
    return shuffle(picked);
  }


  function startDrillSession(items, isReview) {
    // 通常単元の演習は毎回ランダムに5問出題（豊富なバリエーションプールからバランス選出）
    const shouldPick5 = !isReview && !state.isExamMode && !state.isDailyMode && items.length > 5;
    state.drillQueue = isReview
      ? items.slice()
      : (shouldPick5 ? pickBalancedRandomDrills(items, 5) : shuffle(items));
    state.drillIndex = 0;
    state.score = 0;
    state.combo = 0;
    state.maxCombo = 0;
    state.correctCount = 0;
    state.missed = [];
    state.answered = false;
    state.locked = false;
    renderDrillQuestion();
  }

  function renderDrillQuestion() {
    const item = state.drillQueue[state.drillIndex];
    if (!item) return finishDrill();

    state.answered = false;
    state.locked = false;
    state.inputHintShown = false;

    const total = state.drillQueue.length;
    document.getElementById('hud-count').textContent = `${state.drillIndex + 1}/${total}`;
    document.getElementById('hud-score').textContent = String(state.score);
    document.getElementById('hud-combo').textContent = String(state.combo);
    document.getElementById('hud-combo-wrap').classList.toggle('hot', state.combo >= 3);
    document.getElementById('quiz-progress-inner').style.width = `${(state.drillIndex / total) * 100}%`;

    const explainCard = document.getElementById('explain-card');
    explainCard.classList.remove('show', 'is-correct', 'is-wrong');
    const erbReset = document.getElementById('explain-review-box'); if (erbReset) { erbReset.style.display = 'none'; erbReset.innerHTML = ''; }

    const choicesBox = document.getElementById('drill-choices');
    const orderBox = document.getElementById('drill-order-box');
    const inputBox = document.getElementById('drill-input-box');
    const promptEl = document.getElementById('drill-prompt');
    const jaEl = document.getElementById('drill-ja');
    const badgeEl = document.getElementById('drill-type-badge');

    choicesBox.style.display = 'none';
    orderBox.style.display = 'none';
    inputBox.style.display = 'none';

    jaEl.textContent = item.ja;

    const weakSuffix = item._isWeakFocus ? ' ・ 🎯 苦手克服' : '';
    if (item.type === 'choice') {
      badgeEl.textContent = '4択穴埋め' + weakSuffix;
      promptEl.innerHTML = linkifyEnglish(item.prompt).replace('___', '<span class="q-blank">？</span>');
      choicesBox.style.display = 'grid';

      const choices = shuffle(item.choices);
      state.currentChoices = choices;
      choicesBox.innerHTML = choices.map((text, idx) => `
        <button class="choice-btn" data-idx="${idx}" type="button">
          <span class="choice-key">${idx + 1}</span>
          <span>${escapeHtml(text)}</span>
        </button>
      `).join('');

      choicesBox.querySelectorAll('.choice-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          if (state.dictMode) { e.stopPropagation(); lookupFirstWordInText(state.currentChoices[Number(btn.dataset.idx)], btn); return; }
          handleDrillChoice(Number(btn.dataset.idx), e);
        });
      });
    } else if (item.type === 'order') {
      badgeEl.textContent = '語順並び替え（整序）' + weakSuffix;
      promptEl.textContent = '正しい英文になるように単語を並べかえよう';
      orderBox.style.display = 'block';

      state.orderTiles = shuffle(item.words.map((w, i) => ({ id: i, text: w })));
      state.orderSelected = [];
      document.getElementById('order-clear-btn').disabled = false;
      document.getElementById('order-submit-btn').disabled = false;
      renderOrderZones();
    } else if (item.type === 'input') {
      badgeEl.textContent = '英語入力・書き換え' + weakSuffix;
      promptEl.innerHTML = linkifyEnglish(item.prompt).replace('___', '<span class="q-blank">？</span>');
      inputBox.style.display = 'block';
      document.getElementById('drill-input-hint').textContent = '空欄に入る英語を入力して解答しよう';

      const field = document.getElementById('drill-input-field');
      field.value = '';
      field.disabled = false;
      field.classList.remove('ok', 'ng');
      document.getElementById('drill-input-submit').disabled = false;
      document.getElementById('drill-hint-btn').disabled = false;
      document.getElementById('drill-giveup-btn').disabled = false;
      if (window.innerWidth > 640) setTimeout(() => field.focus(), 50);
    }
  }

  function renderOrderZones() {
    const ansZone = document.getElementById('order-answer-zone');
    const bankZone = document.getElementById('order-bank-zone');
    const selectedIds = new Set(state.orderSelected.map(t => t.id));

    ansZone.classList.toggle('empty', state.orderSelected.length === 0);
    ansZone.innerHTML = state.orderSelected.map((t, pos) =>
      `<button type="button" class="word-tile placed" data-remove-pos="${pos}" ${state.answered ? 'disabled' : ''}>${escapeHtml(t.text)}</button>`
    ).join('');

    bankZone.innerHTML = state.orderTiles.map(t =>
      `<button type="button" class="word-tile ${selectedIds.has(t.id) ? 'used' : ''}" data-tile-id="${t.id}" ${state.answered ? 'disabled' : ''}>${escapeHtml(t.text)}</button>`
    ).join('');

    if (!state.answered) {
      ansZone.querySelectorAll('[data-remove-pos]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.orderSelected.splice(Number(btn.dataset.removePos), 1);
          renderOrderZones();
        });
      });
      bankZone.querySelectorAll('[data-tile-id]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const tid = Number(btn.dataset.tileId);
          const tile = state.orderTiles.find(t => t.id === tid);
          if (state.dictMode && tile) { e.stopPropagation(); lookupFirstWordInText(tile.text, btn); return; }
          if (tile && !selectedIds.has(tid)) {
            state.orderSelected.push(tile);
            renderOrderZones();
          }
        });
      });
    }
  }

  function handleDrillChoice(idx, event) {
    if (state.answered || state.locked) return;
    state.answered = true;
    state.locked = true;

    const item = state.drillQueue[state.drillIndex];
    const picked = state.currentChoices[idx];
    const isOk = picked === item.answer;

    document.querySelectorAll('#drill-choices .choice-btn').forEach((btn, i) => {
      btn.disabled = true;
      const v = state.currentChoices[i];
      if (v === item.answer) btn.classList.add('correct');
      else if (i === idx && !isOk) btn.classList.add('wrong');
    });

    const fullSentence = stripJapaneseHint(item.prompt).replace('___', item.answer);
    document.getElementById('drill-prompt').innerHTML =
      linkifyEnglish(item.prompt).replace('___', `<span class="q-blank">${linkifyEnglish(item.answer)}</span>`);

    finalizeDrillAnswer(item, isOk, event, fullSentence, item.answer, picked);
  }

  function handleOrderSubmit(event) {
    if (state.answered || state.locked) return;
    const item = state.drillQueue[state.drillIndex];
    if (state.orderSelected.length < item.words.length) {
      showToast('すべての単語タイルを並べてから解答しよう！');
      return;
    }

    state.answered = true;
    state.locked = true;
    document.getElementById('order-clear-btn').disabled = true;
    document.getElementById('order-submit-btn').disabled = true;
    renderOrderZones();

    const built = state.orderSelected.map(t => t.text).join(' ');
    const isOk = normalizeEnglish(built) === normalizeEnglish(item.answer);
    finalizeDrillAnswer(item, isOk, event, item.answer, item.answer, built);
  }

  function handleInputSubmit(giveUp, event) {
    if (state.answered || state.locked) return;
    const item = state.drillQueue[state.drillIndex];
    const field = document.getElementById('drill-input-field');
    const typed = normalizeEnglish(field.value);

    if (!giveUp && !typed) {
      field.focus();
      return;
    }

    state.answered = true;
    state.locked = true;
    field.disabled = true;
    document.getElementById('drill-input-submit').disabled = true;
    document.getElementById('drill-hint-btn').disabled = true;
    document.getElementById('drill-giveup-btn').disabled = true;

    const baseAnswers = [item.answer]
      .concat(Array.isArray(item.altAnswers) ? item.altAnswers : [])
      .concat(Array.isArray(item.accept) ? item.accept : [])
      .filter(Boolean);
    const validSet = new Set();
    const cleanPrompt = stripJapaneseHint(item.prompt);
    baseAnswers.forEach((ans) => {
      expandEnglishVariants(ans).forEach((v) => validSet.add(v));
      // 生徒が空欄だけでなく英文全体を入力した場合も正解として許容
      if (cleanPrompt.includes('___')) {
        expandEnglishVariants(cleanPrompt.replace('___', ans)).forEach((v) => validSet.add(v));
      }
    });
    const isOk = !giveUp && Array.from(expandEnglishVariants(typed)).some((v) => validSet.has(v));
    field.classList.add(isOk ? 'ok' : 'ng');
    if (!isOk) field.value = item.answer;

    const fullSentence = stripJapaneseHint(item.prompt).replace('___', item.answer);
    document.getElementById('drill-prompt').innerHTML =
      linkifyEnglish(item.prompt).replace('___', `<span class="q-blank">${linkifyEnglish(item.answer)}</span>`);

    finalizeDrillAnswer(item, isOk, event, fullSentence, item.answer, typed);
  }

  function finalizeDrillAnswer(item, isOk, event, fullSentence, displayAns, wrongChoice) {
    state.lastFullSentence = fullSentence;
    const trackedUnitId = item._sourceUnitId || (!state.isExamMode && state.activeUnit ? state.activeUnit.id : null);
    if (trackedUnitId) {
      recordUnitOutcome(trackedUnitId, isOk);
    }
    if (isOk) {
      state.combo += 1;
      state.correctCount += 1;
      if (state.combo > state.maxCombo) state.maxCombo = state.combo;
      const bonus = 100 + Math.min(state.combo - 1, 10) * 25;
      state.score += bonus;

      if (state.combo > saveData.bestCombo) saveData.bestCombo = state.combo;
      saveData.totalScore += bonus;
      persistSave();

      let ox = window.innerWidth / 2;
      let oy = window.innerHeight * 0.42;
      if (event && event.currentTarget && event.currentTarget.getBoundingClientRect) {
        const rect = event.currentTarget.getBoundingClientRect();
        ox = rect.left + rect.width / 2;
        oy = rect.top + rect.height / 2;
      }
      try { SOUND.playCorrect(state.combo); } catch (e) {}
      try { triggerDopamineBurst(ox, oy, state.combo); } catch (e) {}
    } else {
      state.combo = 0;
      const curUid = state.isExamMode ? null : (state.activeUnit ? state.activeUnit.id : null);
      let relatedUnits = [];
      try { relatedUnits = findRelatedUnits(item, curUid, wrongChoice); } catch (e) {}
      if (!trackedUnitId && relatedUnits.length > 0 && relatedUnits[0].unit) {
        recordUnitOutcome(relatedUnits[0].unit.id, false);
      }
      state.missed.push({ ...item, _relatedUnits: relatedUnits });
      try { SOUND.playWrong(); } catch (e) {}
    }

    document.getElementById('hud-score').textContent = String(state.score);
    document.getElementById('hud-combo').textContent = String(state.combo);
    document.getElementById('hud-combo-wrap').classList.toggle('hot', state.combo >= 3);

    const card = document.getElementById('explain-card');
    card.classList.remove('is-correct', 'is-wrong');
    card.classList.add('show', isOk ? 'is-correct' : 'is-wrong');

    const verdict = document.getElementById('explain-verdict');
    verdict.className = `explain-verdict ${isOk ? 'ok' : 'ng'}`;
    verdict.textContent = isOk
      ? `正解！ +${100 + Math.min(state.combo - 1, 10) * 25} pt`
      : `おしい！ 正解：${displayAns}`;

    document.getElementById('explain-full-en').innerHTML = linkifyEnglish(fullSentence);
    document.getElementById('explain-text').innerHTML = linkifyEnglish(item.explain);
    const erb = document.getElementById('explain-review-box');
    if (!isOk) {
      const curUid = state.isExamMode ? null : (state.activeUnit ? state.activeUnit.id : null);
      const rel = findRelatedUnits(item, curUid, wrongChoice);
      renderReviewPromptBox(erb, rel, state.isExamMode);
    } else if (erb) {
      erb.style.display = 'none'; erb.innerHTML = '';
    }
    document.getElementById('next-q-btn').textContent =
      state.drillIndex + 1 >= state.drillQueue.length ? '結果を見る →' : 'つぎの問題へ →';

    setTimeout(() => { state.locked = false; }, 80);
  }

  function nextDrillQuestion() {
    if (!state.answered || state.locked) return;
    state.drillIndex += 1;
    if (state.drillIndex >= state.drillQueue.length) finishDrill();
    else {
      renderDrillQuestion();
      if (window.innerWidth <= 640 && window.scrollY > 120) window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function finishDrill() {
    document.getElementById('quiz-progress-inner').style.width = '100%';
    SOUND.playFanfare();

    const total = state.drillQueue.length || 1;
    const acc = Math.min(100, Math.round((state.correctCount / total) * 100));
    let rank = 'C';
    if (acc >= 90) rank = 'S';
    else if (acc >= 75) rank = 'A';
    else if (acc >= 50) rank = 'B';

    const dailyBanner = document.getElementById('result-daily-banner');
    if (dailyBanner) {
      dailyBanner.style.display = 'none';
      dailyBanner.innerHTML = '';
    }

    if (state.isDailyMode && state.dailyGrade) {
      const resDaily = recordDailyCompletion(state.dailyGrade);
      if (dailyBanner) {
        const unlockHtml = resDaily.newlyUnlocked.length > 0
          ? resDaily.newlyUnlocked.map(t => `<div class="result-daily-unlock">🏆 新しい称号をアンロック！ ${t.icon} ${escapeHtml(t.name)}</div>`).join('')
          : '';
        const nextT = DAILY_TITLES.find(t => !saveData.daily.unlockedTitles.includes(t.id));
        const nextMsg = nextT
          ? `<div style="font-size:0.78rem;color:#78350f;margin-top:6px;font-weight:700;">次の称号「${nextT.icon} ${escapeHtml(nextT.name)}」まであと ${Math.max(0, nextT.days - resDaily.streak)}日！</div>`
          : `<div style="font-size:0.78rem;color:#065f46;margin-top:6px;font-weight:800;">🌟 全8種類の称号をコンプリート中！</div>`;
        dailyBanner.innerHTML = `
          <div class="result-daily-streak">🔥 今日の5問 継続 ${resDaily.streak}日目達成！（最長 ${resDaily.bestStreak}日）</div>
          ${unlockHtml}
          ${nextMsg}
        `;
        dailyBanner.style.display = 'block';
      }
      if (resDaily.newlyUnlocked.length > 0) {
        try { SOUND.playClear(); } catch (e) {}
        setTimeout(() => triggerDopamineBurst(window.innerWidth / 2, window.innerHeight * 0.25, 14), 250);
      }
    } else if (!state.isExamMode && state.activeUnit) {
      getUnitProg(state.activeUnit.id).drill = true;
      persistSave();
    } else if (state.isExamMode && state.examId) {
      const prev = saveData.examRecords[state.examId] || { bestAcc: 0, bestRank: '', tries: 0 };
      prev.tries = (prev.tries || 0) + 1;
      if (acc >= prev.bestAcc) {
        prev.bestAcc = acc;
        prev.bestRank = rank;
      }
      saveData.examRecords[state.examId] = prev;
      persistSave();
    }

    document.getElementById('res-rank').textContent = rank;
    document.getElementById('res-heading').textContent = state.isExamMode
      ? `${state.examTitle} クリア！`
      : `${state.activeUnit.title} 演習クリア！`;
    document.getElementById('res-score').textContent = String(state.score);
    document.getElementById('res-acc').textContent = `${acc}% (${state.correctCount}/${total})`;
    document.getElementById('res-combo').textContent = `${state.maxCombo} COMBO`;

    const retryMissedBtn = document.getElementById('retry-missed-btn');
    const missedWrap = document.getElementById('missed-list-wrap');
    if (state.missed.length > 0) {
      retryMissedBtn.style.display = 'inline-flex';
      missedWrap.style.display = 'block';
      const uniqueRelMap = new Map();
      const curUidRes = state.isExamMode ? null : (state.activeUnit ? state.activeUnit.id : null);
      document.getElementById('missed-items').innerHTML = state.missed.map(m => {
        const full = m.type === 'order' ? m.answer : m.prompt.replace('___', m.answer);
        const rels = m._relatedUnits || findRelatedUnits(m, curUidRes, '');
        rels.forEach(r => { if (!uniqueRelMap.has(r.unit.id)) uniqueRelMap.set(r.unit.id, r); });
        const pills = rels.length > 0
          ? `<div class="missed-review-row">${rels.map(r => `<button type="button" class="missed-review-pill" data-review-unit="${r.unit.id}">🔁 ${escapeHtml(r.unit.unitLabel)}：${escapeHtml(r.unit.title)} を振り返る →</button>`).join('')}</div>`
          : '';
        return `
          <div class="missed-item">
            <div style="font-weight:900;color:var(--ink);">${escapeHtml(full)}</div>
            <div style="color:var(--primary-dark);font-weight:700;font-size:0.82rem;">${escapeHtml(m.ja)}</div>
            <div style="color:var(--ink-muted);font-size:0.8rem;margin-top:2px;">${escapeHtml(m.explain)}</div>
            ${pills}
          </div>`;
      }).join('');
      document.querySelectorAll('#missed-items .missed-review-pill').forEach(btn => {
        btn.addEventListener('click', () => {
          state.isExamMode = false;
          openUnit(btn.dataset.reviewUnit, 'lesson');
        });
      });
      const resSummary = document.getElementById('result-review-summary');
      const uniqueRels = Array.from(uniqueRelMap.values()).slice(0, 4);
      renderReviewPromptBox(resSummary, uniqueRels, state.isExamMode);
    } else {
      retryMissedBtn.style.display = 'none';
      missedWrap.style.display = 'none';
    }

    const nextUnitBtn = document.getElementById('next-unit-btn');
    if (!state.isExamMode && state.activeUnit) {
      const idx = ALL_UNITS.findIndex(u => u.id === state.activeUnit.id);
      if (idx >= 0 && idx + 1 < ALL_UNITS.length) {
        nextUnitBtn.style.display = 'inline-flex';
        nextUnitBtn.dataset.nextId = ALL_UNITS[idx + 1].id;
      } else {
        nextUnitBtn.style.display = 'none';
      }
    } else {
      nextUnitBtn.style.display = 'none';
    }

    switchView('result');
    if (acc >= 80) triggerDopamineBurst(window.innerWidth / 2, window.innerHeight * 0.32, 8);
  }

  // ===== 品詞の役割ページ =====
  function renderPosView() {
    document.querySelectorAll('.sub-tab').forEach(t => {
      t.classList.toggle('active', t.dataset.ptab === state.posTab);
    });
    document.getElementById('pos-panel-guide').style.display = state.posTab === 'guide' ? 'block' : 'none';
    document.getElementById('pos-panel-quiz').style.display = state.posTab === 'quiz' ? 'block' : 'none';
    document.getElementById('pos-panel-tables').style.display = state.posTab === 'tables' ? 'block' : 'none';
    if (window.DopabunVideoPlayer) {
      if (state.posTab === 'guide') window.DopabunVideoPlayer.loadPosGuide();
      else window.DopabunVideoPlayer.stop();
    }

    // 設計図SVG & 9品詞カード
    document.getElementById('sentence-blueprint-box').innerHTML = ILLUS.getSentenceBlueprintSvg();
    const posGrid = document.getElementById('pos-grid');
    posGrid.innerHTML = POS_DATA.partsOfSpeech.map(p => `
      <article class="pos-card">
        <div class="pos-card-head">
          <h3 class="pos-card-title">${escapeHtml(p.name)}</h3>
          <span class="pos-badge ${p.badgeClass}">${escapeHtml(p.name.split(' ')[0])}</span>
        </div>
        <div class="pos-roles-row">
          ${p.grammaticalRoles.map(r => `<span class="role-chip">${escapeHtml(r)}</span>`).join('')}
        </div>
        <div class="pos-diagram">${ILLUS.getPosSvg(p.key)}</div>
        <p class="pos-role">${escapeHtml(p.shortRole)}</p>
        <p class="pos-detail">${escapeHtml(p.detail)}</p>
        <div class="pos-formula">${escapeHtml(p.formula)}</div>
        <div class="lesson-ex-item" style="padding:8px 10px;">
          <div>
            <div style="font-size:0.86rem;font-weight:800;">${linkifyEnglish(p.exampleEn)}</div>
            <div style="font-size:0.77rem;color:var(--ink-muted);">${escapeHtml(p.exampleJa)}</div>
          </div>
          <button type="button" class="speak-btn pos-speak" data-text="${escapeHtml(p.exampleEn)}">発音</button>
        </div>
        <div class="pos-tip">入試ポイント：${escapeHtml(p.examTip)}</div>
      </article>
    `).join('');

    posGrid.querySelectorAll('.pos-speak').forEach(btn => {
      btn.addEventListener('click', () => SOUND.speak(btn.dataset.text));
    });

    // 代名詞表 & 不規則動詞表
    const tbody = document.getElementById('pronoun-tbody');
    tbody.innerHTML = POS_DATA.pronounRows.map((row, rIdx) => `
      <tr>
        <th scope="row">${escapeHtml(row.label)}</th>
        ${row.forms.map((f, cIdx) => `
          <td><button type="button" class="pronoun-cell-btn" data-r="${rIdx}" data-c="${cIdx}">${escapeHtml(f.word)}</button></td>
        `).join('')}
      </tr>
    `).join('');

    tbody.querySelectorAll('.pronoun-cell-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        tbody.querySelectorAll('.pronoun-cell-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        showPronounDetail(POS_DATA.pronounRows[Number(btn.dataset.r)].forms[Number(btn.dataset.c)]);
      });
    });
    showPronounDetail(POS_DATA.pronounRows[0].forms[0]);

    const irregBody = document.getElementById('irregular-tbody');
    irregBody.innerHTML = POS_DATA.irregularVerbs.map(v => {
      const speakPhrase = `${v[0].split(' ')[0]}, ${v[1].split(' ')[0]}, ${v[2].split(' ')[0]}`;
      return `
        <tr>
          <td><strong>${escapeHtml(v[0])}</strong></td>
          <td>${escapeHtml(v[1])}</td>
          <td>${escapeHtml(v[2])}</td>
          <td>${escapeHtml(v[3])}</td>
          <td><span class="mini-chip">${escapeHtml(v[4])}</span></td>
          <td><button type="button" class="speak-btn irreg-speak" data-text="${escapeHtml(speakPhrase)}">発音</button></td>
        </tr>`;
    }).join('');
    irregBody.querySelectorAll('.irreg-speak').forEach(btn => {
      btn.addEventListener('click', () => SOUND.speak(btn.dataset.text));
    });

    if (state.posTab === 'quiz' && !state.pqQueue.length) {
      startPosQuiz();
    }
  }

  function showPronounDetail(form) {
    document.getElementById('pron-ins-word').textContent = `${form.word}（${form.role}）`;
    document.getElementById('pron-ins-ex').innerHTML = `${linkifyEnglish(form.ex)} — ${escapeHtml(form.ja)}`;
    document.getElementById('pron-ins-tip').textContent = `コツ：${form.tip}`;
    const btn = document.getElementById('pron-ins-speak');
    btn.style.display = form.word === '—' ? 'none' : 'inline-flex';
    btn.dataset.speakText = form.ex;
  }

  // 品詞クイズ
  function startPosQuiz() {
    state.pqQueue = shuffle(POS_DATA.posQuiz).slice(0, 10);
    state.pqIndex = 0;
    state.pqScore = 0;
    state.pqAnswered = false;
    document.getElementById('pq-body').style.display = 'block';
    document.getElementById('pq-done').style.display = 'none';
    renderPosQuizQuestion();
  }

  function renderPosQuizQuestion() {
    if (state.pqIndex >= state.pqQueue.length) {
      document.getElementById('pq-body').style.display = 'none';
      document.getElementById('pq-done').style.display = 'block';
      document.getElementById('pq-done-title').textContent = `品詞の役割クイズ結果：${state.pqScore} / ${state.pqQueue.length} 問正解！`;
      document.getElementById('pq-done-sub').textContent = state.pqScore >= 8
        ? 'すばらしい！英語の文のしくみがしっかり見えています！'
        : '間違えた品詞の役割を図鑑で復習してもう一度挑戦しよう！';
      SOUND.playFanfare();
      return;
    }

    state.pqAnswered = false;
    const item = state.pqQueue[state.pqIndex];
    document.getElementById('pq-count').textContent = `${state.pqIndex + 1}/${state.pqQueue.length}`;
    document.getElementById('pq-score').textContent = String(state.pqScore);

    const formatted = linkifyEnglish(item.sentence).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    document.getElementById('pq-sentence').innerHTML = formatted;
    document.getElementById('pq-question').textContent = item.question;
    document.getElementById('pq-feedback').style.display = 'none';

    const choices = shuffle(item.choices);
    const wrap = document.getElementById('pq-choices');
    wrap.innerHTML = choices.map((c, idx) => `
      <button type="button" class="choice-btn" data-val="${escapeHtml(c)}">
        <span class="choice-key">${idx + 1}</span>
        <span>${escapeHtml(c)}</span>
      </button>
    `).join('');

    wrap.querySelectorAll('.choice-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (state.pqAnswered) return;
        state.pqAnswered = true;
        const isOk = btn.dataset.val === item.answer;

        wrap.querySelectorAll('.choice-btn').forEach(b => {
          b.disabled = true;
          if (b.dataset.val === item.answer) b.classList.add('correct');
          else if (b === btn && !isOk) b.classList.add('wrong');
        });

        const fb = document.getElementById('pq-feedback');
        fb.className = `check-feedback ${isOk ? 'ok' : 'ng'}`;
        fb.style.display = 'block';
        document.getElementById('pq-verdict').textContent = isOk ? '正解！品詞の役割バッチリ！' : `おしい！ 正解は「${item.answer}」`;
        document.getElementById('pq-explain').textContent = item.explain;
        document.getElementById('pq-next-btn').textContent =
          state.pqIndex + 1 >= state.pqQueue.length ? '結果を見る →' : 'つぎの問題へ →';

        if (isOk) {
          state.pqScore += 1;
          document.getElementById('pq-score').textContent = String(state.pqScore);
          SOUND.playCorrect(state.pqScore);
          const rect = btn.getBoundingClientRect();
          triggerDopamineBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, state.pqScore);
        } else {
          SOUND.playWrong();
        }
      });
    });
  }

  // ===== 学年別・3年間 総演習問題画面 =====
  function startExamSet(examId, title, grade, questions) {
    state.isExamMode = true;
    state.activeUnit = null;
    state.examId = examId;
    state.examGrade = grade;
    state.examTitle = title;
    state.activeStep = 'drill';

    document.getElementById('unit-badge-label').textContent = '総演習問題';
    document.getElementById('unit-title-text').textContent = title;
    document.querySelector('.stepper-bar').style.display = 'none';
    ['lesson', 'check', 'drill'].forEach(st => {
      document.getElementById(`panel-${st}`).classList.toggle('active', st === 'drill');
    });

    startDrillSession(questions, true);
    switchView('unit');
  }

  function getWeakUnitsByScope(gradeScope) {
    const units = gradeScope === 'all' ? ALL_UNITS : ALL_UNITS.filter(u => u.grade === gradeScope);
    return units
      .map(u => ({ unit: u, score: getUnitWeaknessScore(u.id) }))
      .filter(x => x.score > 0)
      .sort((a, b) => b.score - a.score);
  }

  function buildWeakPriorityExam(gradeScope, baseQuestions, targetCount, weakOnly) {
    const weakList = getWeakUnitsByScope(gradeScope);
    const picked = [];
    const used = new Set();
    const keyOf = q => (q.prompt || q.ja || '') + '|' + (q.answer || '');

    if (weakList.length > 0) {
      const weakTarget = weakOnly ? targetCount : Math.min(targetCount, Math.max(1, Math.round(targetCount * 0.65)));
      const topWeak = weakList.slice(0, Math.min(weakList.length, 6));
      let guard = 0;
      while (picked.length < weakTarget && guard < targetCount * 4) {
        const u = topWeak[guard % topWeak.length].unit;
        const candidates = shuffle((u.drills || []).filter(q => !used.has(keyOf(q))));
        if (candidates.length) {
          const q = candidates[0];
          used.add(keyOf(q));
          picked.push({ ...q, unitId: u.id, _isWeakFocus: true });
        }
        guard++;
      }
    }

    for (const q of shuffle((baseQuestions || []).slice())) {
      if (picked.length >= targetCount) break;
      const k = keyOf(q);
      if (used.has(k)) continue;
      used.add(k);
      picked.push({ ...q });
    }

    if (picked.length < targetCount) {
      const scopeUnits = gradeScope === 'all' ? ALL_UNITS : ALL_UNITS.filter(u => u.grade === gradeScope);
      const fallback = shuffle(scopeUnits.flatMap(u => (u.drills || []).map(q => ({ ...q, unitId: u.id }))));
      for (const q of fallback) {
        if (picked.length >= targetCount) break;
        const k = keyOf(q);
        if (used.has(k)) continue;
        used.add(k);
        picked.push(q);
      }
    }
    return { questions: shuffle(picked), weakCount: picked.filter(q => q._isWeakFocus).length };
  }

  function renderExamView() {
    const grid = document.getElementById('exam-grid');
    const allUnitDrills = ALL_UNITS.flatMap(u => (u.drills || []).map(q => ({ ...q, unitId: u.id })));
    const allExamQs = EXAM_SETS.flatMap(s => s.questions);
    const totalPoolCount = allUnitDrills.length + allExamQs.length;
    const allWeak = getWeakUnitsByScope('all');

    const weakCardHtml = `
      <article class="stage-card" style="cursor:default;border:2px solid #f43f5e;background:linear-gradient(180deg,#fff1f2 0%,#ffffff 100%);">
        <div class="stage-top">
          <span class="stage-tag" style="background:#ffe4e6;color:#be123c;">🎯 苦手単元 集中克服</span>
          <span style="font-size:0.75rem;font-weight:800;color:#be123c;">${allWeak.length ? `苦手 ${allWeak.length}単元を検出中` : '自動分析'}</span>
        </div>
        <h3 class="stage-title">🎯 苦手単元 集中特訓（15問）</h3>
        <p class="stage-desc">${allWeak.length ? `間違いの多い苦手単元を中心に集中出題：${allWeak.slice(0, 3).map(x => escapeHtml(x.unit.unitLabel + ' ' + x.unit.title)).join('・')}${allWeak.length > 3 ? ` 他${allWeak.length - 3}単元` : ''}` : '通常演習で間違えた単元を自動記録し、苦手単元から優先的に15問を出題します。'}</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px;">
          <button type="button" class="btn-primary exam-weak-btn" style="padding:8px 14px;font-size:0.82rem;flex:1;">苦手集中 15問に挑戦 →</button>
        </div>
      </article>`;

    const cardsHtml = EXAM_SETS.map(s => {
      const rec = saveData.examRecords[s.id];
      const badgeRight = rec
        ? `最高 ${rec.bestAcc}% (ランク${rec.bestRank})`
        : `オリジナル ${s.questions.length}問`;
      const fWeak = getWeakUnitsByScope(s.grade);
      const weakNote = fWeak.length
        ? `<p style="margin:4px 0 6px;font-size:0.76rem;font-weight:800;color:#be123c;">🎯 苦手単元（${escapeHtml(fWeak[0].unit.unitLabel)}${fWeak.length > 1 ? ` 他${fWeak.length - 1}` : ''}）を優先出題</p>`
        : '';
      return `
        <article class="stage-card ${rec && rec.bestAcc >= 80 ? 'cleared' : ''}" style="cursor:default;">
          <div class="stage-top">
            <span class="stage-tag ${s.tagClass}">${escapeHtml(s.tag)}</span>
            <span style="font-size:0.75rem;font-weight:800;color:${rec && rec.bestAcc >= 80 ? '#059669' : 'var(--ink-soft)'};">${badgeRight}</span>
          </div>
          <h3 class="stage-title">${escapeHtml(s.title)}</h3>
          <p class="stage-desc">${escapeHtml(s.desc)}</p>
          ${weakNote}
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px;">
            <button type="button" class="btn-primary exam-start-btn" data-exam-id="${s.id}" data-mode="full" style="padding:8px 14px;font-size:0.82rem;flex:1;">全${s.questions.length}問に挑戦 →</button>
            <button type="button" class="btn-secondary exam-start-btn" data-exam-id="${s.id}" data-mode="quick" style="padding:8px 12px;font-size:0.82rem;">ハーフ ${s.quickCount}問</button>
          </div>
        </article>`;
    }).join('');

    const mixRec = saveData.examRecords['exam_mix_all'];
    const mixCardHtml = `
      <article class="stage-card ${mixRec && mixRec.bestAcc >= 80 ? 'cleared' : ''}" style="cursor:default;">
        <div class="stage-top">
          <span class="stage-tag amber">エンドレス特訓</span>
          <span style="font-size:0.75rem;font-weight:800;color:var(--ink-soft);">${mixRec ? `最高 ${mixRec.bestAcc}% (ランク${mixRec.bestRank})` : `全${totalPoolCount}問プール`}</span>
        </div>
        <h3 class="stage-title">全単元＋総演習 20問特訓（苦手優先）</h3>
        <p class="stage-desc">全24単元の演習問題と総演習問題（合計${totalPoolCount}問）から、苦手単元を優先して毎回20問を出題！テスト前の腕試しに最適です。</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px;">
          <button type="button" class="btn-primary exam-mix-btn" style="padding:8px 14px;font-size:0.82rem;flex:1;">20問特訓に挑戦 →</button>
        </div>
      </article>`;

    grid.innerHTML = weakCardHtml + cardsHtml + mixCardHtml;

    const weakBtn = grid.querySelector('.exam-weak-btn');
    if (weakBtn) {
      weakBtn.addEventListener('click', () => {
        const built = buildWeakPriorityExam('all', allUnitDrills.concat(allExamQs), 15, true);
        startExamSet('exam_weak_focus', '🎯 苦手単元 集中特訓（15問）', 'all', built.questions);
      });
    }

    grid.querySelectorAll('.exam-start-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const setObj = EXAM_SETS.find(s => s.id === btn.dataset.examId);
        if (!setObj) return;
        const isQuick = btn.dataset.mode === 'quick';
        const cnt = isQuick ? setObj.quickCount : setObj.questions.length;
        const built = buildWeakPriorityExam(setObj.grade, setObj.questions, cnt, false);
        const label = isQuick ? `${setObj.title}（${cnt}問）` : `${setObj.title}（全${cnt}問）`;
        startExamSet(setObj.id, label, setObj.grade, built.questions);
      });
    });

    const mixBtn = grid.querySelector('.exam-mix-btn');
    if (mixBtn) {
      mixBtn.addEventListener('click', () => {
        const built = buildWeakPriorityExam('all', allUnitDrills.concat(allExamQs), 20, false);
        startExamSet('exam_mix_all', '全範囲20問特訓（苦手優先）', 'all', built.questions);
      });
    }
  }

  // ===== 教師用アクティブユーザーモニター =====
  function openTeacherModal() {
    document.getElementById('teacher-modal').classList.add('open');
    if (state.teacherPassword) {
      showTeacherDashboard();
      refreshTeacherStats();
      startTeacherPolling();
    } else {
      document.getElementById('teacher-auth-view').style.display = 'block';
      document.getElementById('teacher-dash-view').style.display = 'none';
      document.getElementById('teacher-auth-error').style.display = 'none';
      const inp = document.getElementById('teacher-password-input');
      inp.value = '';
      setTimeout(() => inp.focus(), 50);
    }
  }

  function closeTeacherModal() {
    document.getElementById('teacher-modal').classList.remove('open');
    stopTeacherPolling();
  }

  function showTeacherDashboard() {
    document.getElementById('teacher-auth-view').style.display = 'none';
    document.getElementById('teacher-dash-view').style.display = 'block';
  }

  function startTeacherPolling() {
    stopTeacherPolling();
    state.teacherPollTimer = setInterval(() => {
      if (state.teacherPassword) refreshTeacherStats();
    }, 10000);
  }

  function stopTeacherPolling() {
    if (state.teacherPollTimer) {
      clearInterval(state.teacherPollTimer);
      state.teacherPollTimer = null;
    }
  }

  async function refreshTeacherStats() {
    if (!state.teacherPassword) return;
    const res = await PRESENCE.fetchTeacherStats(state.teacherPassword);
    if (!res || !res.ok) {
      if (res && res.error === 'unauthorized') {
        state.teacherPassword = '';
        stopTeacherPolling();
        openTeacherModal();
      }
      return;
    }

    document.getElementById('teacher-active-count').textContent = String(res.activeUsers ?? 0);
    const dt = res.updatedAt ? new Date(res.updatedAt) : new Date();
    const hh = String(dt.getHours()).padStart(2, '0');
    const mm = String(dt.getMinutes()).padStart(2, '0');
    const ss = String(dt.getSeconds()).padStart(2, '0');
    document.getElementById('teacher-updated-at').textContent = `最終更新：${hh}:${mm}:${ss}`;

    const bd = res.breakdown || {};
    document.getElementById('tb-g1').textContent = String(bd.g1 || 0);
    document.getElementById('tb-g2').textContent = String(bd.g2 || 0);
    document.getElementById('tb-g3').textContent = String(bd.g3 || 0);
    document.getElementById('tb-pos').textContent = String(bd.pos || 0);
    document.getElementById('tb-home').textContent = String(bd.home || 0);
    document.getElementById('tb-other').textContent = String(bd.other || 0);

    const modeBadge = document.getElementById('teacher-mode-badge');
    const modeNote = document.getElementById('teacher-mode-note');
    if (res.mode === 'kv') {
      modeBadge.textContent = 'Cloudflare KV リアルタイム集計';
      modeNote.textContent = 'Cloudflare KV を使用して、全端末のアクティブユーザー数をリアルタイム集計しています（10秒ごとに自動更新）。';
    } else if (res.mode === 'memory') {
      modeBadge.textContent = 'Cloudflare Functions 簡易集計';
      modeNote.textContent = 'Cloudflare Functions のメモリ計測で動作中です。Cloudflare管理画面で KV Namespace「DOPABUN_PRESENCE」を紐付けると、複数エッジ拠点をまたいで完全集計できます。';
    } else {
      modeBadge.textContent = 'ローカル動作モード';
      modeNote.textContent = '現在はローカル環境のため同一ブラウザ内のアクティブタブ数を表示しています。Cloudflare Pages へデプロイすると、全生徒のアクティブ人数を自動計測します。';
    }
  }


  // ===== AI英文添削ビュー =====
  let correctInitialized = false;
  let lastCorrectedText = '';

  function renderCorrectView() {
    const AC = window.DopabunAICorrector;
    if (!AC) return;

    const badge = document.getElementById('correct-engine-badge');
    if (!AC.isServerChecked()) {
      AC.checkServerStatus().then((st) => {
        if (badge) {
          badge.textContent = st && st.aiEnabled
            ? '🤖 Gemini AI 英文添削コーチ（オンラインAI稼働中）'
            : '⚡ AI英文添削コーチ（内蔵文法診断モード）';
        }
      });
    } else if (badge) {
      badge.textContent = AC.isServerAiEnabled()
        ? '🤖 Gemini AI 英文添削コーチ（オンラインAI稼働中）'
        : '⚡ AI英文添削コーチ（内蔵文法診断モード）';
    }

    if (!correctInitialized) {
      correctInitialized = true;
      const sampleRow = document.getElementById('correct-sample-chips');
      if (sampleRow) {
        sampleRow.innerHTML = AC.SAMPLE_MISTAKES.map((s, idx) =>
          `<button type="button" class="correct-chip" data-sample-idx="${idx}">${escapeHtml(s.label)}</button>`
        ).join('');
        sampleRow.querySelectorAll('[data-sample-idx]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const s = AC.SAMPLE_MISTAKES[Number(btn.dataset.sampleIdx)];
            if (!s) return;
            document.getElementById('correct-en-input').value = s.en;
            document.getElementById('correct-ja-input').value = s.ja;
            document.getElementById('correct-grade-select').value = s.grade;
            runAiCorrection();
          });
        });
      }

      const promptGrid = document.getElementById('correct-prompt-chips');
      if (promptGrid) {
        promptGrid.innerHTML = AC.WRITING_PROMPTS.map((p, idx) => `
          <button type="button" class="correct-prompt-item" data-prompt-idx="${idx}">
            <span class="correct-prompt-grade">${escapeHtml(p.label)}</span>
            <div class="correct-prompt-ja">${escapeHtml(p.ja)}</div>
            <div class="correct-prompt-hint">💡 ${escapeHtml(p.hint)}</div>
          </button>
        `).join('');
        promptGrid.querySelectorAll('[data-prompt-idx]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const p = AC.WRITING_PROMPTS[Number(btn.dataset.promptIdx)];
            if (!p) return;
            document.getElementById('correct-ja-input').value = p.ja;
            document.getElementById('correct-grade-select').value = p.grade;
            const enEl = document.getElementById('correct-en-input');
            enEl.value = '';
            enEl.focus();
            showToast(`お題をセットしました！英語で書いてみよう`);
          });
        });
      }

      const form = document.getElementById('correct-form');
      if (form) {
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          runAiCorrection();
        });
      }
      const clearBtn = document.getElementById('correct-clear-btn');
      if (clearBtn) {
        clearBtn.addEventListener('click', () => {
          document.getElementById('correct-en-input').value = '';
          document.getElementById('correct-ja-input').value = '';
          const wrap = document.getElementById('correct-result-wrap');
          if (wrap) wrap.style.display = 'none';
          document.getElementById('correct-en-input').focus();
        });
      }
      const clearHistBtn = document.getElementById('correct-history-clear');
      if (clearHistBtn) {
        clearHistBtn.addEventListener('click', () => {
          AC.clearHistory();
          renderCorrectHistory();
          showToast('添削履歴を消去しました');
        });
      }
    }

    renderCorrectHistory();
  }

  let pendingCorrectPhoto = null;

  function clearCorrectPhoto() {
    pendingCorrectPhoto = null;
    const inp = document.getElementById('correct-photo-input');
    const wrap = document.getElementById('correct-photo-preview-wrap');
    const img = document.getElementById('correct-photo-preview');
    const clr = document.getElementById('correct-photo-clear');
    if (inp) inp.value = '';
    if (img) img.removeAttribute('src');
    if (wrap) wrap.style.display = 'none';
    if (clr) clr.style.display = 'none';
  }

  function initCorrectPhotoEvents() {
    const inp = document.getElementById('correct-photo-input');
    const wrap = document.getElementById('correct-photo-preview-wrap');
    const img = document.getElementById('correct-photo-preview');
    const clr = document.getElementById('correct-photo-clear');
    if (clr) clr.addEventListener('click', clearCorrectPhoto);
    if (!inp) return;
    inp.addEventListener('change', async () => {
      const file = inp.files && inp.files[0];
      if (!file) return;
      const AC = window.DopabunAICorrector;
      if (!AC || typeof AC.compressImageFile !== 'function') return;
      try {
        const compressed = await AC.compressImageFile(file);
        pendingCorrectPhoto = compressed;
        if (img && compressed.dataUrl) img.src = compressed.dataUrl;
        if (wrap) wrap.style.display = 'block';
        if (clr) clr.style.display = 'inline-flex';
        showToast('写真を読み込みました。「AI添削する」を押してください');
      } catch (e) {
        clearCorrectPhoto();
        showToast('写真の読み込みに失敗しました。別の画像をお試しください');
      }
    });
  }

  async function runAiCorrection() {
    const AC = window.DopabunAICorrector;
    if (!AC) return;
    const enInput = document.getElementById('correct-en-input');
    const jaInput = document.getElementById('correct-ja-input');
    const gradeSel = document.getElementById('correct-grade-select');
    const submitBtn = document.getElementById('correct-submit-btn');

    const text = (enInput.value || '').trim();
    if (!text && !pendingCorrectPhoto) {
      showToast('添削したい英文を入力するか、ノートの写真を選択してください');
      enInput.focus();
      return;
    }

    submitBtn.disabled = true;
    const prevLabel = submitBtn.textContent;
    submitBtn.textContent = '✨ AIが添削中…';

    try {
      const resp = await AC.correctSentence(text, jaInput.value, gradeSel.value, pendingCorrectPhoto);
      if (resp && resp.result) {
        renderCorrectResult(resp.result.transcribedText || text || '📷 写真から読み取った英文', resp.result, resp.engine, resp.reason);
        renderCorrectHistory();
      }
    } catch (e) {
      showToast('添削処理でエラーが発生しました。もう一度お試しください');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = prevLabel;
    }
  }

  function renderCorrectResult(originalText, res, engine, fallbackReason) {
    const wrap = document.getElementById('correct-result-wrap');
    if (!wrap) return;
    lastCorrectedText = res.corrected || originalText;

    const unitMap = new Map(ALL_UNITS.map((u) => [u.id, u]));
    const recUnits = [];
    const seenIds = new Set();
    const pushUnit = (id) => {
      if (id && unitMap.has(id) && !seenIds.has(id)) {
        seenIds.add(id);
        recUnits.push(unitMap.get(id));
      }
    };
    (res.issues || []).forEach((iss) => {
      pushUnit(iss.unitId);
      if (iss.unitId && unitMap.has(iss.unitId)) recordUnitOutcome(iss.unitId, false);
    });
    (res.recommendedUnits || []).forEach((id) => pushUnit(id));

    const issuesHtml = (res.issues && res.issues.length > 0)
      ? `<div class="correct-issues-list">${res.issues.map((iss) => {
          const u = iss.unitId ? unitMap.get(iss.unitId) : null;
          const unitBtn = u
            ? `<div style="margin-top:8px;"><button type="button" class="missed-review-pill" data-correct-unit="${u.id}" data-correct-step="lesson">🔁 ${escapeHtml(u.unitLabel)}：${escapeHtml(u.title)} を確認する →</button></div>`
            : '';
          return `
            <div class="correct-issue-item">
              <div class="correct-diff-row">
                <span class="diff-before">${escapeHtml(iss.before)}</span>
                <span>→</span>
                <span class="diff-after">${escapeHtml(iss.after)}</span>
              </div>
              <div class="correct-issue-reason">${escapeHtml(iss.reason)}</div>
              ${unitBtn}
            </div>`;
        }).join('')}</div>`
      : '';

    const reviewBoxHtml = recUnits.length > 0
      ? `
        <div class="correct-review-box">
          <div class="correct-review-title">🔁 この指摘に該当する単元を今すぐ復習しよう！</div>
          <div class="correct-review-units">
            ${recUnits.map((u) => `
              <div class="correct-review-unit-row">
                <div class="correct-review-unit-name">${escapeHtml(u.unitLabel)}：${escapeHtml(u.title)}</div>
                <div class="correct-review-unit-btns">
                  <button type="button" class="btn-secondary" style="padding:6px 12px;font-size:0.78rem;" data-correct-unit="${u.id}" data-correct-step="lesson">①解説を見る</button>
                  <button type="button" class="btn-primary" style="padding:6px 12px;font-size:0.78rem;" data-correct-unit="${u.id}" data-correct-step="drill">③演習で定着 →</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>`
      : '';

    const reasonMap = {
      api_key_not_configured: 'GEMINI_API_KEY未設定',
      gemini_http_400: 'APIキー形式エラー(400)',
      gemini_http_403: 'APIキー権限エラー(403)',
      gemini_http_404: 'モデル未検出(404)',
      gemini_http_429: 'API利用上限(429)',
      single_file_preview: 'プレビュー版'
    };
    const reasonHint = fallbackReason ? (reasonMap[fallbackReason] || fallbackReason) : '';
    const engineBadge = engine === 'gemini'
      ? '<span class="correct-engine-pill gemini">🤖 Gemini AI 添削</span>'
      : `<span class="correct-engine-pill">⚡ 簡易文法チェック${reasonHint ? `（${escapeHtml(reasonHint)}）` : ''}</span>`;

    const scoreHtml = res.score != null
      ? `<div class="correct-score-badge ${res.score >= 95 ? 'perfect' : ''}">
           <span class="correct-score-num">${res.score}</span>
           <span>点</span>
         </div>`
      : `<div class="correct-score-badge" style="background:linear-gradient(135deg,#475569,#334155);">
           <span style="font-size:0.95rem;">✓ 簡易チェック完了</span>
         </div>`;

    wrap.innerHTML = `
      <div class="correct-result-card">
        <div class="correct-res-head">
          ${scoreHtml}
          ${engineBadge}
        </div>
        <div class="correct-praise">✨ ${escapeHtml(res.praise)}</div>
        <div class="correct-sentence-box">
          <div class="correct-sentence-label">添削後の英文（単語をタップで辞書表示）</div>
          <div class="correct-sentence-text">${linkifyEnglish(lastCorrectedText)}</div>
          ${res.japaneseTranslation ? `<div class="correct-sentence-sub">日本語訳：${escapeHtml(res.japaneseTranslation)}</div>` : ''}
          ${res.naturalAlt && res.naturalAlt !== lastCorrectedText ? `<div class="correct-sentence-sub">💡 より自然な別表現：${linkifyEnglish(res.naturalAlt)}</div>` : ''}
          <div class="correct-sentence-btns">
            <button type="button" id="correct-speak-btn" class="btn-secondary" style="padding:7px 14px;font-size:0.82rem;">🔊 添削後の英文を聞く</button>
            <button type="button" id="correct-copy-btn" class="btn-secondary" style="padding:7px 14px;font-size:0.82rem;">📋 英文をコピー</button>
          </div>
        </div>
        ${issuesHtml}
        ${reviewBoxHtml}
      </div>
    `;
    wrap.style.display = 'block';

    const speakBtn = document.getElementById('correct-speak-btn');
    if (speakBtn) speakBtn.addEventListener('click', () => SOUND.speak(lastCorrectedText));
    const copyBtn = document.getElementById('correct-copy-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(lastCorrectedText).then(() => showToast('添削後の英文をコピーしました')).catch(() => {});
        }
      });
    }
    wrap.querySelectorAll('[data-correct-unit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openUnit(btn.dataset.correctUnit, btn.dataset.correctStep || 'lesson');
      });
    });

    wrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function renderCorrectHistory() {
    const AC = window.DopabunAICorrector;
    const wrap = document.getElementById('correct-history-wrap');
    const listEl = document.getElementById('correct-history-list');
    if (!AC || !wrap || !listEl) return;
    const hist = AC.loadHistory();
    if (!hist.length) {
      wrap.style.display = 'none';
      return;
    }
    wrap.style.display = 'block';
    listEl.innerHTML = hist.map((h, idx) => `
      <div class="correct-history-item" data-hist-idx="${idx}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;">
          <span style="font-weight:800;font-size:0.8rem;color:#2563eb;">${h.score != null ? `${h.score}点` : '簡易チェック'}（指摘 ${h.issueCount}件）</span>
          <span style="font-size:0.74rem;color:#64748b;">${h.engine === 'gemini' ? '🤖 Gemini AI' : '⚡ 文法チェック'}</span>
        </div>
        <div style="font-size:0.84rem;color:#64748b;text-decoration:${h.issueCount ? 'line-through' : 'none'};">${escapeHtml(h.original)}</div>
        <div style="font-size:0.88rem;font-weight:800;color:#0f172a;margin-top:2px;">→ ${escapeHtml(h.corrected)}</div>
      </div>
    `).join('');
    listEl.querySelectorAll('[data-hist-idx]').forEach((el) => {
      el.addEventListener('click', () => {
        const h = hist[Number(el.dataset.histIdx)];
        if (!h) return;
        document.getElementById('correct-en-input').value = h.original;
        document.getElementById('correct-ja-input').value = h.jaIntent || '';
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
  }

  // ===== 初期化 =====
  function init() {
    loadSave();
    resizeFx();
    window.addEventListener('resize', resizeFx);
    PRESENCE.start();

    // ヘッダナビ
    document.getElementById('brand-home-btn').addEventListener('click', () => switchView('home'));
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });

    // 効果音・英語発音トグル
    const sfxBtn = document.getElementById('toggle-sfx');
    const voiceBtn = document.getElementById('toggle-voice');
    sfxBtn.addEventListener('click', () => {
      SOUND.setSfx(!SOUND.isSfx());
      sfxBtn.classList.toggle('on', SOUND.isSfx());
      sfxBtn.setAttribute('aria-pressed', String(SOUND.isSfx()));
    });
    voiceBtn.addEventListener('click', () => {
      SOUND.setVoice(!SOUND.isVoice());
      voiceBtn.classList.toggle('on', SOUND.isVoice());
      voiceBtn.setAttribute('aria-pressed', String(SOUND.isVoice()));
    });

    // ホーム：学年フィルタ＆検索
    document.querySelectorAll('.grade-filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.gradeFilter = btn.dataset.grade;
        renderHome();
      });
    });
    document.getElementById('unit-search').addEventListener('input', (e) => {
      state.unitSearch = e.target.value;
      renderHome();
    });

    // 単元画面：戻る & ステッパー
    document.getElementById('unit-back-btn').addEventListener('click', () => {
      switchView(state.isDailyMode ? 'home' : (state.isExamMode ? 'exam' : 'home'));
    });
    document.querySelectorAll('.step-tab').forEach(tab => {
      tab.addEventListener('click', () => switchStep(tab.dataset.step));
    });

    // STEP 1 ボタン
    document.getElementById('lesson-next-btn').addEventListener('click', () => switchStep('check'));
    document.getElementById('lesson-to-pos-btn').addEventListener('click', () => {
      state.posTab = 'guide';
      switchView('pos');
    });

    // STEP 2 ボタン
    document.getElementById('check-next-btn').addEventListener('click', () => {
      state.checkIndex += 1;
      renderCheckQuestion();
    });
    document.getElementById('check-retry-btn').addEventListener('click', startCheckStep);
    document.getElementById('check-to-drill-btn').addEventListener('click', () => switchStep('drill'));

    // STEP 3 ボタン
    document.getElementById('order-clear-btn').addEventListener('click', () => {
      state.orderSelected = [];
      renderOrderZones();
    });
    document.getElementById('order-submit-btn').addEventListener('click', (e) => handleOrderSubmit(e));

    document.getElementById('drill-input-form').addEventListener('submit', (e) => {
      e.preventDefault();
      handleInputSubmit(false, e);
    });
    document.getElementById('drill-hint-btn').addEventListener('click', () => {
      const item = state.drillQueue[state.drillIndex];
      if (!item || state.answered) return;
      state.inputHintShown = true;
      document.getElementById('drill-input-hint').textContent = `ヒント：${item.hint || `最初の文字は "${item.answer[0]}"`}`;
      document.getElementById('drill-input-field').focus();
    });
    document.getElementById('drill-giveup-btn').addEventListener('click', (e) => handleInputSubmit(true, e));

    document.getElementById('explain-speak-btn').addEventListener('click', () => {
      if (state.lastFullSentence) SOUND.speak(state.lastFullSentence);
    });
    document.getElementById('next-q-btn').addEventListener('click', nextDrillQuestion);

    // リザルトボタン
    document.getElementById('retry-missed-btn').addEventListener('click', () => {
      if (!state.missed.length) return;
      switchView('unit');
      startDrillSession(state.missed, true);
    });
    document.getElementById('next-unit-btn').addEventListener('click', (e) => {
      const nextId = e.currentTarget.dataset.nextId;
      if (nextId) openUnit(nextId, 'lesson');
    });
    document.getElementById('retry-drill-btn').addEventListener('click', () => {
      if (state.isDailyMode && state.dailyGrade) {
        startDailyChallenge(state.dailyGrade);
      } else if (state.isExamMode) {
        switchView('exam');
      } else if (state.activeUnit) {
        openUnit(state.activeUnit.id, 'drill');
      }
    });
    document.getElementById('result-home-btn').addEventListener('click', () => switchView('home'));

    // 品詞ページ
    document.querySelectorAll('.sub-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        state.posTab = tab.dataset.ptab;
        renderPosView();
        PRESENCE.setContext('pos', 'none', state.posTab);
      });
    });
    document.getElementById('pq-next-btn').addEventListener('click', () => {
      state.pqIndex += 1;
      renderPosQuizQuestion();
    });
    document.getElementById('pq-restart-btn').addEventListener('click', startPosQuiz);
    document.getElementById('pron-ins-speak').addEventListener('click', (e) => {
      SOUND.speak(e.currentTarget.dataset.speakText);
    });

    // 教師用モーダル
    const _tBtn = document.getElementById('open-teacher-btn'); if (_tBtn) _tBtn.addEventListener('click', openTeacherModal);
    document.getElementById('close-teacher-modal').addEventListener('click', closeTeacherModal);
    document.getElementById('teacher-modal').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) closeTeacherModal();
    });
    document.getElementById('teacher-auth-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const pw = document.getElementById('teacher-password-input').value.trim();
      const errEl = document.getElementById('teacher-auth-error');
      const submitBtn = document.getElementById('teacher-auth-submit');
      errEl.style.display = 'none';
      submitBtn.disabled = true;

      const res = await PRESENCE.fetchTeacherStats(pw);
      submitBtn.disabled = false;

      if (!res || !res.ok) {
        errEl.textContent = (res && res.message) || 'パスワードが正しくありません。';
        errEl.style.display = 'block';
        return;
      }

      state.teacherPassword = pw;
      showTeacherDashboard();
      await refreshTeacherStats();
      startTeacherPolling();
    });
    document.getElementById('teacher-refresh-btn').addEventListener('click', refreshTeacherStats);
    document.getElementById('teacher-lock-btn').addEventListener('click', () => {
      state.teacherPassword = '';
      stopTeacherPolling();
      closeTeacherModal();
      showToast('教師用モニターをロックしました');
    });

    // キーボードショートカット（演習中）
    window.addEventListener('keydown', (e) => {
      if (state.view !== 'unit' || state.activeStep !== 'drill') return;
      if (e.isComposing || e.keyCode === 229) return;
      if (document.activeElement && document.activeElement.id === 'drill-input-field') {
        if (state.answered && e.key === 'Enter') {
          e.preventDefault();
          nextDrillQuestion();
        }
        return;
      }
      const item = state.drillQueue[state.drillIndex];
      if (!item) return;
      if (item.type === 'choice' && !state.answered && ['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        const btn = document.querySelector(`#drill-choices .choice-btn[data-idx="${idx}"]`);
        if (btn) handleDrillChoice(idx, { currentTarget: btn });
      } else if (state.answered && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        nextDrillQuestion();
      }
    });

    // 英単語タップ辞書ポップアップ & 辞書モードトグル
    document.addEventListener('click', (e) => {
      const tok = e.target.closest('.w-tok');
      if (tok) {
        e.stopPropagation();
        showWordPopover(tok.dataset.word || tok.textContent, tok);
        return;
      }
      if (!e.target.closest('#word-popover')) {
        hideWordPopover();
      }
    });
    document.getElementById('wp-close').addEventListener('click', hideWordPopover);
    document.getElementById('wp-speak').addEventListener('click', (e) => {
      const w = e.currentTarget.dataset.word;
      if (w) SOUND.speak(w);
    });
    const dictToggleBtn = document.getElementById('drill-dict-toggle');
    if (dictToggleBtn) {
      dictToggleBtn.addEventListener('click', () => {
        state.dictMode = !state.dictMode;
        dictToggleBtn.classList.toggle('on', state.dictMode);
        dictToggleBtn.setAttribute('aria-pressed', String(state.dictMode));
        dictToggleBtn.textContent = state.dictMode ? '📖 辞書モード: ON' : '📖 辞書モード: OFF';
        showToast(state.dictMode ? '辞書モードON：選択肢やタイルをタップして単語の意味を確認できます' : '辞書モードOFF：通常の解答モードに戻りました');
      });
    }
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') hideWordPopover();
    });
    window.addEventListener('scroll', () => { if (window.innerWidth > 640) hideWordPopover(); }, { passive: true });

    if (window.DopabunVideoPlayer) window.DopabunVideoPlayer.initControls();
    initCorrectPhotoEvents();
    startDailyNotificationLoop();
    renderHome();
  }

  window.addEventListener('load', init);
})();
