/* =========================================================
   DOPASUU (ドパスウ) Main Application Engine
   - 24 Units (数と式・関数・図形・データの活用と確率)
   - Unit Study (STEP 1-3): Definitions, Concepts & Basics ONLY
   - Practice Drills (STEP 4 & Exam): Basic / Standard / Advanced (入試発展)
     with Notebook/Memo Prompt & Optional Handwritten Photo Grading
   - Gemini Notebook-Style 2-Speaker Podcasts (all 25 tracks)
   - Weak-Unit Adaptive Daily 5 Challenge (Bayesian error-rate scoring)
   ========================================================= */
(function () {
  'use strict';

  const STORAGE_KEY = 'dopasuu_state_v1';
  const ALL_UNITS = []
    .concat(window.DopasugakuNum || [])
    .concat(window.DopasugakuFunc || [])
    .concat(window.DopasugakuGeo || [])
    .concat(window.DopasugakuStat || []);

  const FIELD_META = {
    num: { label: '数と式', icon: '🔢', badge: 'num' },
    func: { label: '関数', icon: '📈', badge: 'func' },
    geo: { label: '図形', icon: '📐', badge: 'geo' },
    stat: { label: 'データ・確率', icon: '🎲', badge: 'stat' }
  };
  const GRADE_META = { g1: '中学1年', g2: '中学2年', g3: '中学3年' };
  const LEVEL_META = {
    basic: { label: '基礎', cls: 'basic' },
    standard: { label: '標準', cls: 'standard' },
    advanced: { label: '🔥 入試発展', cls: 'advanced' }
  };

  let state = loadState();
  let filterField = 'all';
  let filterGrade = 'all';
  let searchQuery = '';
  let glossaryOnlyMine = false;
  let glossaryQuery = '';

  let currentUnit = null;
  let currentStep = 'lesson';
  let drillLevelFilter = 'all'; // 'all' | 'basic' | 'standard' | 'advanced' | 'quick5'
  let checkIdx = 0;
  let checkCorrect = 0;

  let drillMode = 'unit'; // 'unit' | 'exam' | 'daily'
  let drillContext = null;
  let drillQuestions = [];
  let drillIdx = 0;
  let drillScore = 0;
  let drillCombo = 0;
  let drillMaxCombo = 0;
  let drillCorrect = 0;
  let drillMissed = [];
  let drillAnswered = false;

  let fqIdx = 0;
  let fqScore = 0;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (!p.cleared) p.cleared = {};
        if (!p.unitStats) p.unitStats = {};
        if (!p.missedPrompts) p.missedPrompts = {};
        if (!Array.isArray(p.myTerms)) p.myTerms = [];
        if (!p.daily) p.daily = { field: 'all', streak: 0, maxStreak: 0, lastDate: '', reminderEnabled: false, reminderTime: '19:30' };
        return p;
      }
    } catch (e) {}
    return {
      cleared: {},
      unitStats: {},
      missedPrompts: {},
      bestCombo: 0,
      totalScore: 0,
      sfx: true,
      myTerms: [],
      daily: { field: 'all', streak: 0, maxStreak: 0, lastDate: '', reminderEnabled: false, reminderTime: '19:30' }
    };
  }
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); if (window.DopaRanking) window.DopaRanking.scheduleSync(); } catch (e) {}
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function todayKey() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function daysDiff(a, b) {
    if (!a || !b) return 999;
    return Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000);
  }
  function getDailyTitle(streak) {
    if (streak >= 30) return { icon: '👑', name: '入試数学マスター' };
    if (streak >= 14) return { icon: '🔥', name: '証明と計算の達人' };
    if (streak >= 7) return { icon: '⚡', name: '1週間継続チャレンジャー' };
    if (streak >= 3) return { icon: '🌱', name: '毎日コツコツ学習中' };
    return { icon: '📐', name: 'スタートライン' };
  }

  function playSfx(kind) {
    if (!state.sfx || !window.DopasugakuSound) return;
    try {
      if (kind === 'ok' && window.DopasugakuSound.correct) window.DopasugakuSound.correct();
      else if (kind === 'ng' && window.DopasugakuSound.wrong) window.DopasugakuSound.wrong();
      else if (kind === 'fanfare' && window.DopasugakuSound.fanfare) window.DopasugakuSound.fanfare();
      else if (kind === 'click' && window.DopasugakuSound.click) window.DopasugakuSound.click();
    } catch (e) {}
  }

  function toast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => { el.hidden = true; }, 2600);
  }

  // ==================== WEAK-UNIT ADAPTIVE SCORING ====================
  function recordUnitAnswer(unitId, isOk, promptText) {
    if (!unitId) return;
    const st = state.unitStats[unitId] || { ok: 0, ng: 0, lastWrongAt: 0 };
    if (isOk) {
      st.ok = (st.ok || 0) + 1;
      if (promptText && state.missedPrompts[unitId]) {
        state.missedPrompts[unitId] = state.missedPrompts[unitId].filter(p => p !== promptText);
      }
    } else {
      st.ng = (st.ng || 0) + 1;
      st.lastWrongAt = Date.now();
      if (promptText) {
        const list = state.missedPrompts[unitId] || [];
        if (!list.includes(promptText)) {
          list.unshift(promptText);
          state.missedPrompts[unitId] = list.slice(0, 30);
        }
      }
    }
    state.unitStats[unitId] = st;
    saveState();
  }

  function getWeakUnitRanking(fieldFilter) {
    const candidates = ALL_UNITS.filter(u => fieldFilter === 'all' || u.field === fieldFilter);
    const stats = state.unitStats || {};
    const now = Date.now();
    return candidates.map(u => {
      const st = stats[u.id] || { ok: 0, ng: 0, lastWrongAt: 0 };
      const ok = st.ok || 0;
      const ng = st.ng || 0;
      const total = ok + ng;
      const cleared = !!(state.cleared && state.cleared[u.id]);
      const acc = total > 0 ? Math.round((ok / total) * 100) : null;
      let weakScore = 30; // 未挑戦単元
      let isWeak = false;
      if (ng > 0) {
        const bayesianErr = (ng + 1) / (total + 2);
        const recencyBonus = st.lastWrongAt && (now - st.lastWrongAt) < 7 * 86400000 ? 8 : 0;
        weakScore = bayesianErr * 100 + Math.min(ng * 4, 24) + (cleared ? 0 : 12) + recencyBonus;
        isWeak = acc < 80 || !cleared;
      } else if (total > 0) {
        weakScore = cleared ? 5 : 15;
      }
      return { unit: u, ok, ng, total, acc, cleared, weakScore, isWeak };
    }).sort((a, b) => b.weakScore - a.weakScore);
  }

  // ==================== NAVIGATION ====================
  function showView(name) {
    ['home', 'unit', 'flow', 'glossary', 'exam', 'grader'].forEach(v => {
      const sec = document.getElementById('view-' + v);
      if (sec) sec.hidden = (v !== name);
    });
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === name));
    if (name === 'home') renderHome();
    else if (name === 'flow') renderFlowView();
    else if (name === 'glossary') renderGlossary();
    else if (name === 'exam') renderExamMenu();
    else if (name === 'grader' && window.DopasugakuGrader) {
      window.DopasugakuGrader.mountTab(document.getElementById('grader-tab-stage'));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ==================== HOME VIEW ====================
  function renderHome() {
    const clearedCount = ALL_UNITS.filter(u => state.cleared[u.id]).length;
    const totalQuestions = ALL_UNITS.reduce((s, u) => s + (u.checks ? u.checks.length : 0) + (u.drills ? u.drills.length : 0), 0)
      + Object.values(window.DopasugakuExam || {}).reduce((s, arr) => s + arr.length, 0);
    const statsEl = document.getElementById('home-stats-row');
    if (statsEl) {
      statsEl.innerHTML = `
        <span>✅ クリア単元: <strong>${clearedCount} / ${ALL_UNITS.length}</strong></span>
        <span>📝 収録問題: <strong>${totalQuestions}問</strong>（基礎〜入試発展）</span>
        <span>🎙 ポッドキャスト: <strong>25本</strong></span>
        <span>🔥 最大コンボ: <strong>${state.bestCombo || 0}</strong></span>
      `;
    }
    renderDailyCard();
    renderUnitGrid();
  }

  function renderDailyCard() {
    const el = document.getElementById('daily-challenge-card');
    if (!el) return;
    const d = state.daily || (state.daily = { field: 'all', streak: 0, maxStreak: 0, lastDate: '', reminderEnabled: false, reminderTime: '20:00' });
    const today = todayKey();
    if (d.lastDate && daysDiff(d.lastDate, today) >= 2) {
      d.streak = 0; saveState();
    }
    const bestStreak = Math.max(d.maxStreak || 0, d.streak || 0);
    if (bestStreak > (d.maxStreak || 0)) { d.maxStreak = bestStreak; saveState(); }

    const DAILY_TITLES_LIST = [
    { days: 1, icon: '📐', name: '計算ルーキー', desc: '今日の5問を初クリア' },
    { days: 3, icon: '✏️', name: '方程式ハンター', desc: '3日連続で達成' },
    { days: 7, icon: '📊', name: '関数グラフの達人', desc: '1週間（7日）継続達成' },
    { days: 14, icon: '🔺', name: '図形・証明チャレンジャー', desc: '2週間（14日）継続達成' },
    { days: 30, icon: '⚡', name: '入試数学エース', desc: '30日継続達成' },
    { days: 60, icon: '🧮', name: '論理思考の鉄人', desc: '60日継続達成' },
    { days: 100, icon: '🏆', name: '百日制覇・数学マスター', desc: '100日継続達成' },
    { days: 365, icon: '👑', name: 'ドパスウ・グランドマスター', desc: '365日継続の頂点' }
  ];
    const unlockedCount = DAILY_TITLES_LIST.filter(t => bestStreak >= t.days).length;
    let currentTitle = { icon: "📐", name: "数学チャレンジャー見習い" };
    DAILY_TITLES_LIST.forEach(t => { if ((d.streak || 0) >= t.days) currentTitle = t; });
    const nextTitle = DAILY_TITLES_LIST.find(t => (d.streak || 0) < t.days) || null;
    const prevReq = DAILY_TITLES_LIST.filter(t => (d.streak || 0) >= t.days).slice(-1)[0];
    const baseReq = prevReq ? prevReq.days : 0;
    const pct = nextTitle
      ? Math.max(0, Math.min(100, Math.round(((d.streak - baseReq) / Math.max(1, nextTitle.days - baseReq)) * 100)))
      : 100;
    const nextHint = nextTitle
      ? (d.streak === 0
          ? `まずは1日クリアで「${nextTitle.name}」解放！`
          : `あと ${Math.max(1, nextTitle.days - d.streak)}日 で「${nextTitle.name}」解放！`)
      : '🌟 全8種類の称号をコンプリート！';

    const doneToday = d.lastDate === today;
    const missedYesterday = !doneToday && d.lastDate && daysDiff(d.lastDate, today) === 1 && d.streak > 0;
    const statusCls = doneToday ? 'done' : (missedYesterday ? 'warn' : '');
    const statusLabel = doneToday ? '本日クリア済み ✓' : (missedYesterday ? '今日やれば継続キープ' : '未挑戦');
    const [dy, dm, dd] = today.split('-'); const dateLabel = `${dy}年${Number(dm)}月${Number(dd)}日`;

    const ranked = getWeakUnitRanking(d.field || 'all');
    const weakTop = ranked.filter(r => r.isWeak).slice(0, 3);
    const weakFocusHtml = weakTop.length
      ? `<div class="daily-weak-focus" style="margin-top:6px;font-size:0.78rem;">🎯 <strong>苦手単元を重点出題中：</strong>${weakTop.map(r => `<span class="daily-weak-chip" style="display:inline-block;background:#fef2f2;color:#b91c1c;border:1px solid #fecaca;padding:2px 8px;border-radius:999px;margin:2px 4px 0 0;font-weight:700;">${esc(r.unit.title.split('（')[0])}（正答率${r.acc}%・あと${Math.max(1, Math.ceil(3 * (r.total || r.attempts || 2) - 4 * (r.ok || r.correct || 0)))}問で克服!）</span>`).join('')}</div>`
      : `<div class="daily-weak-focus" style="margin-top:6px;font-size:0.78rem;color:#64748b;">🎯 基礎確認や演習を解くと、正答率の低い苦手単元・間違えた問題を自動で優先出題します。</div>`;

    const perm = typeof Notification !== 'undefined' ? Notification.permission : 'unsupported';
    let notifyStatusText = '通知オフ';
    let notifyStatusCls = '';
    if (d.reminderEnabled) {
      notifyStatusText = `毎日 ${esc(d.reminderTime || '20:00')} に通知オン`;
      notifyStatusCls = 'on';
    } else if (perm === 'denied') {
      notifyStatusText = 'ブラウザ設定で通知がブロックされています';
      notifyStatusCls = 'err';
    } else if (perm === 'unsupported') {
      notifyStatusText = 'この環境では通知非対応（ホーム画面追加で対応可）';
    }

    const showTitles = !!window.__dopaShowTitles_dopasuu;

    el.style.setProperty('--dt-accent', '#4f46e5');
    el.innerHTML = `
      <div class="dt-daily-head">
        <div class="dt-daily-title-wrap">
          <span class="dt-daily-badge">毎日ランダム出題</span>
          <h2 class="dt-daily-title">今日の5問</h2>
          <span class="dt-daily-date">${dateLabel}</span>
        </div>
        <span class="dt-daily-status-pill ${statusCls}">${statusLabel}</span>
      </div>

      <div class="dt-daily-metrics">
        <div class="dt-daily-streak-box">
          <div class="dt-daily-streak-num"><strong>${d.streak || 0}</strong><span>日連続</span></div>
          <div class="dt-daily-streak-rule">2日連続で未実施だとリセット</div>
        </div>
        <div class="dt-daily-title-box">
          <span class="dt-daily-title-lbl">現在の称号</span>
          <div class="dt-daily-current-title">${currentTitle.icon} ${esc(currentTitle.name)}</div>
          <div class="dt-daily-next-hint">${esc(nextHint)}</div>
        </div>
      </div>

      <div class="dt-daily-progress-track" aria-hidden="true">
        <div class="dt-daily-progress-fill" style="width:${pct}%"></div>
      </div>

      <div class="dt-daily-field-row mode-pill-row">
        ${[['all', '全分野'], ['num', '🔢 数と式'], ['func', '📈 関数'], ['geo', '📐 図形'], ['stat', '🎲 データ・確率']].map(([k, lbl]) => `
          <button type="button" class="seg-btn daily-field-btn ${d.field === k ? 'active' : ''}" data-dfield="${k}">${lbl}</button>
        `).join('')}
      </div>
      ${weakFocusHtml}

      <div class="dt-daily-actions">
        <button type="button" id="start-daily-btn" class="btn-primary">${doneToday ? 'もう1回 今日の5問に挑戦 →' : '今日の5問に挑戦 →'}</button>
        <button type="button" id="toggle-titles-btn" class="dt-daily-titles-btn" aria-expanded="${showTitles ? 'true' : 'false'}">称号一覧 (${unlockedCount}／${DAILY_TITLES_LIST.length})</button>
      </div>

      <div class="dt-daily-notify-box" id="daily-notify-box">
        <div class="dt-daily-notify-top">
          <div class="dt-daily-notify-label">
            <strong>未実施リマインダー通知</strong>
            <span class="dt-daily-notify-status ${notifyStatusCls}" id="daily-notify-status">${notifyStatusText}</span>
          </div>
          <button type="button" id="daily-rem-btn" class="dt-daily-notify-toggle ${d.reminderEnabled ? 'on' : ''}" aria-pressed="${d.reminderEnabled ? 'true' : 'false'}">${d.reminderEnabled ? 'ON' : 'OFF'}</button>
        </div>
        <div class="dt-daily-notify-controls">
          <label for="daily-rem-time" class="dt-daily-notify-time-lbl">通知時刻：</label>
          <input type="time" id="daily-rem-time" class="dt-daily-notify-time" value="${esc(d.reminderTime || '20:00')}">
          <button type="button" id="daily-rem-test-btn" class="dt-daily-notify-test-btn">テスト通知</button>
        </div>
      </div>

      <div class="dt-titles-drawer" id="titles-drawer" style="display:${showTitles ? 'block' : 'none'};">
        <div class="dt-titles-drawer-head">
          <strong>継続日数でアンロックできる称号</strong>
          <span>最高記録：${bestStreak}日</span>
        </div>
        <div class="dt-titles-grid">
          ${DAILY_TITLES_LIST.map(t => {
            const unlocked = bestStreak >= t.days;
            return `
              <div class="dt-title-chip ${unlocked ? 'unlocked' : ''}">
                <div class="dt-title-chip-days">${unlocked ? '✓ ' : '🔒 '}${t.days}日継続</div>
                <div class="dt-title-chip-name">${t.icon} ${esc(t.name)}</div>
                <div class="dt-title-chip-desc">${esc(t.desc)}</div>
              </div>`;
          }).join('')}
        </div>
      </div>
    `;

    el.querySelectorAll('.daily-field-btn').forEach(b => b.addEventListener('click', () => {
      d.field = b.dataset.dfield; saveState(); renderDailyCard();
    }));
    const startBtn = document.getElementById('start-daily-btn');
    if (startBtn) startBtn.addEventListener('click', startDailyChallenge);
    const toggleTitlesBtn = document.getElementById('toggle-titles-btn');
    if (toggleTitlesBtn) toggleTitlesBtn.addEventListener('click', () => {
      window.__dopaShowTitles_dopasuu = !window.__dopaShowTitles_dopasuu;
      renderDailyCard();
    });
    const timeInput = document.getElementById('daily-rem-time');
    if (timeInput) timeInput.addEventListener('change', async () => {
      d.reminderTime = timeInput.value;
      saveState();
      if (d.reminderEnabled && window.DopasugakuPWA && window.DopasugakuPWA.syncPushReminder) {
        const res = await window.DopasugakuPWA.syncPushReminder({ enabled: true, time: d.reminderTime, lastDate: d.lastDate });
        if (res && res.message) toast(res.message);
      }
      renderDailyCard();
    });
    const remBtn = document.getElementById('daily-rem-btn');
    if (remBtn) remBtn.addEventListener('click', async () => {
      const nextEnabled = !d.reminderEnabled;
      if (window.DopasugakuPWA && window.DopasugakuPWA.syncPushReminder) {
        const res = await window.DopasugakuPWA.syncPushReminder({ enabled: nextEnabled, time: d.reminderTime || '20:00', lastDate: d.lastDate });
        if (!res || !res.ok) {
          toast((res && res.message) || '通知の設定に失敗しました');
          return;
        }
        d.reminderEnabled = nextEnabled;
        saveState();
        toast(res.message || (nextEnabled ? `毎日 ${d.reminderTime} のリマインダーを設定しました` : 'リマインダーをOFFにしました'));
      } else {
        d.reminderEnabled = nextEnabled;
        saveState();
        toast(nextEnabled ? `毎日 ${d.reminderTime} のリマインダーを設定しました` : 'リマインダーをOFFにしました');
      }
      renderDailyCard();
    });
    const testBtn = document.getElementById('daily-rem-test-btn');
    if (testBtn) testBtn.addEventListener('click', async () => {
      if (window.DopasugakuPWA && window.DopasugakuPWA.sendTestNotification) {
        const res = await window.DopasugakuPWA.sendTestNotification({ time: d.reminderTime || '20:00' });
        toast((res && res.message) || 'テスト通知を実行しました');
      }
    });
  }
  function startDailyChallenge() {
    const f = (state.daily && state.daily.field) || 'all';
    const ranked = getWeakUnitRanking(f);
    const weakEntries = ranked.filter(r => r.isWeak);
    const otherEntries = ranked.filter(r => !r.isWeak);
    const missedMap = state.missedPrompts || {};
    const picked = [];
    const usedPrompts = new Set();

    function pickFromUnit(u, preferMissed) {
      const drills = (u.drills || []).map(q => Object.assign({}, q, { unitId: u.id, unitTitle: u.title }));
      if (preferMissed) {
        const missedSet = new Set(missedMap[u.id] || []);
        const missedPool = shuffle(drills.filter(q => missedSet.has(q.prompt) && !usedPrompts.has(q.prompt)));
        if (missedPool.length) {
          usedPrompts.add(missedPool[0].prompt);
          return missedPool[0];
        }
      }
      const rest = shuffle(drills.filter(q => !usedPrompts.has(q.prompt)));
      if (rest.length) {
        usedPrompts.add(rest[0].prompt);
        return rest[0];
      }
      return null;
    }

    if (weakEntries.length > 0) {
      const weakTarget = otherEntries.length > 0 ? 4 : 5;
      const topWeak = weakEntries.slice(0, Math.min(weakEntries.length, 4));
      let guard = 0;
      while (picked.length < weakTarget && guard < 30) {
        const entry = topWeak[guard % topWeak.length];
        const q = pickFromUnit(entry.unit, true);
        if (q) picked.push(Object.assign({}, q, { weakPick: true }));
        guard++;
      }
    }

    // Fill remaining up to 5 from unchallenged/other units
    const fillPool = shuffle(otherEntries.length ? otherEntries : ranked);
    let idx = 0;
    while (picked.length < 5 && idx < 40) {
      const entry = fillPool[idx % fillPool.length];
      const q = pickFromUnit(entry.unit, false);
      if (q) picked.push(q);
      idx++;
    }

    drillMode = 'daily';
    drillContext = {
      title: '🔥 今日の5問（苦手単元優先チャレンジ）',
      weakCount: picked.filter(q => q.weakPick).length
    };
    startDrillSession(picked, 'exam');
  }

  function renderUnitGrid() {
    const grid = document.getElementById('unit-grid');
    if (!grid) return;
    const q = searchQuery.trim().toLowerCase();
    const list = ALL_UNITS.filter(u => {
      if (filterField !== 'all' && u.field !== filterField) return false;
      if (filterGrade !== 'all' && u.grade !== filterGrade) return false;
      if (q) {
        const hay = (u.title + ' ' + u.subtitle + ' ' + u.unitLabel).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (!list.length) {
      grid.innerHTML = '<div class="card"><p style="margin:0;color:#64748b;">条件に一致する単元が見つかりませんでした。</p></div>';
      return;
    }

    grid.innerHTML = list.map(u => {
      const fm = FIELD_META[u.field];
      const cleared = !!state.cleared[u.id];
      const st = state.unitStats[u.id];
      const tot = st ? (st.ok + st.ng) : 0;
      const acc = tot > 0 ? Math.round((st.ok / tot) * 100) : null;
      const isWeak = st && st.ng > 0 && (acc < 80 || !cleared);
      return `
        <article class="unit-card ${cleared ? 'cleared' : ''}" data-uid="${u.id}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;flex-wrap:wrap;">
            <span class="field-badge ${fm.badge}">${fm.icon} ${fm.label} ・ ${GRADE_META[u.grade]}</span>
            <div style="display:flex;gap:4px;flex-wrap:wrap;">
              ${isWeak ? `<span class="level-pill advanced">🎯 苦手 (${acc}%)</span>` : ''}
              ${cleared ? `<span class="level-pill basic">✅ クリア済</span>` : (acc !== null && !isWeak ? `<span class="level-pill standard">正答率 ${acc}%</span>` : '')}
            </div>
          </div>
          <h3 style="margin:0 0 4px;font-size:0.98rem;color:#0f172a;line-height:1.4;">${esc(u.title)}</h3>
          <p style="margin:0 0 10px;font-size:0.79rem;color:#475569;line-height:1.5;">${esc(u.subtitle)}</p>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:0.76rem;color:#64748b;">
            <span>基礎5問 ＋ 演習24問（入試発展あり）</span>
            <span style="color:#4f46e5;font-weight:800;">学ぶ →</span>
          </div>
        </article>
      `;
    }).join('');

    grid.querySelectorAll('.unit-card').forEach(card => {
      card.addEventListener('click', () => openUnit(card.dataset.uid, 'lesson'));
    });
  }

  // ==================== UNIT VIEW (4 STEPS) ====================
  function openUnit(unitId, step) {
    const u = ALL_UNITS.find(x => x.id === unitId);
    if (!u) return;
    currentUnit = u;
    currentStep = step || 'lesson';
    showView('unit');
    renderUnitHeader();
    renderUnitStep();
  }

  function renderUnitHeader() {
    const u = currentUnit;
    const fm = FIELD_META[u.field];
    const hb = document.getElementById('unit-header-box');
    hb.innerHTML = `
      <div class="unit-head-top">
        <div class="unit-head-info">
          <span class="field-badge ${fm.badge}">${fm.icon} ${esc(u.unitLabel)}</span>
          <h2 class="unit-head-title">${esc(u.title)}</h2>
          <p class="unit-head-sub">${esc(u.subtitle)}</p>
        </div>
        <button type="button" id="open-unit-podcast" class="btn-primary unit-podcast-btn">
          🎬 解説動画を見る (MP4)
        </button>
      </div>
      ${u.flowBridge ? `
        <details class="lesson-bridge-details">
          <summary>🔗 既習とのつながり・入試への発展を見る</summary>
          <div class="lesson-bridge-body">
            <div><strong>⬅ 既習：</strong>${esc(u.flowBridge.from)}</div>
            <div><strong>🎯 核心：</strong>${esc(u.flowBridge.core)}</div>
            <div><strong>➡ 発展：</strong>${esc(u.flowBridge.to)}</div>
          </div>
        </details>
      ` : ''}
    `;
    document.getElementById('open-unit-podcast').addEventListener('click', () => {
      if (window.DopasugakuVideoPlayer) window.DopasugakuVideoPlayer.open(u);
    });

    const nav = document.getElementById('unit-nav-links');
    nav.innerHTML = '';
    if (u.prevUnit) {
      const pb = document.createElement('button');
      pb.className = 'btn-secondary'; pb.textContent = '← 前へ';
      pb.addEventListener('click', () => openUnit(u.prevUnit, 'lesson'));
      nav.appendChild(pb);
    }
    if (u.nextUnit) {
      const nb = document.createElement('button');
      nb.className = 'btn-secondary'; nb.textContent = '次へ →';
      nb.addEventListener('click', () => openUnit(u.nextUnit, 'lesson'));
      nav.appendChild(nb);
    }
  }

  function renderUnitStep() {
    document.querySelectorAll('#unit-step-tabs .seg-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.step === currentStep);
    });
    const stage = document.getElementById('unit-stage');
    if (currentStep === 'lesson') renderLessonStep(stage);
    else if (currentStep === 'terms') renderTermsStep(stage);
    else if (currentStep === 'check') renderCheckStep(stage);
    else if (currentStep === 'drill') renderDrillLauncher(stage);
  }

  // STEP 1: Concise Mobile-First Lesson (Diagram + Key Rules + Worked Examples + Pitfalls)
  function renderLessonStep(stage) {
    const u = currentUnit;
    const les = u.lesson || {};
    const examples = Array.isArray(les.examples) ? les.examples.filter(ex => ex && (ex.q || ex.a)) : [];

    let pitfallHtml = '';
    if (les.pitfall) {
      if (typeof les.pitfall === 'object') {
        pitfallHtml = `
          <div class="lesson-pitfall-box">
            <div class="lesson-block-title danger">⚠️ よくあるミスに注意</div>
            ${les.pitfall.bad ? `<div class="pitfall-row bad"><span class="pitfall-tag bad">❌ NG</span><span>${esc(les.pitfall.bad)}</span></div>` : ''}
            ${les.pitfall.good ? `<div class="pitfall-row good"><span class="pitfall-tag good">⭕ OK</span><span>${esc(les.pitfall.good)}</span></div>` : ''}
          </div>
        `;
      } else {
        pitfallHtml = `
          <div class="lesson-pitfall-box">
            <div class="lesson-block-title danger">⚠️ よくあるミスに注意</div>
            <p class="pitfall-plain">${esc(les.pitfall)}</p>
          </div>
        `;
      }
    }

    let html = `
      <div class="card lesson-main-card">
        <div class="lesson-summary-box">${esc(les.summary || '')}</div>

        ${window.DopasugakuViz ? window.DopasugakuViz.renderLessonViz(u.id) : ''}

        ${les.sections && les.sections.length ? `
          <div class="lesson-section-block">
            <h3 class="lesson-block-title">📌 重要ルール</h3>
            <div class="lesson-sec-grid">
              ${les.sections.map(s => `
                <div class="lesson-sec-card">
                  <h4>${esc(s.title)}</h4>
                  <p>${esc(s.body)}</p>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        ${examples.length ? `
          <div class="lesson-section-block" id="lesson-examples-block">
            <div class="lesson-ex-header">
              <h3 class="lesson-block-title" style="margin:0;">✏️ 例題で確認（${examples.length}問）</h3>
              <button type="button" id="toggle-ex-answers" class="seg-btn lesson-ex-toggle">🙈 答えを隠して練習</button>
            </div>
            <div class="lesson-ex-list">
              ${examples.map((ex, idx) => `
                <div class="lesson-ex-card">
                  <div class="lesson-ex-title">${esc(ex.title || ('例題 ' + (idx + 1)))}</div>
                  <div class="lesson-ex-q"><span class="ex-pill q">問題</span><span>${esc(ex.q)}</span></div>
                  <div class="lesson-ex-solution">
                    ${Array.isArray(ex.steps) && ex.steps.length ? `
                      <div class="lesson-ex-steps">
                        ${ex.steps.map(st => `<div class="lesson-ex-step">${esc(st)}</div>`).join('')}
                      </div>
                    ` : ''}
                    <div class="lesson-ex-a"><span class="ex-pill a">答え</span><strong>${esc(ex.a)}</strong></div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        ${pitfallHtml}

        ${les.points && les.points.length ? `
          <div class="lesson-points-box">
            <div class="lesson-block-title success">💡 ここだけ暗記ポイント</div>
            <ul>${les.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>
          </div>
        ` : ''}

        ${((les.table && les.table.headers) || (les.formulas && les.formulas.length)) ? `
          <details class="lesson-extra-details">
            <summary>📊 整理表・公式の流れを詳しく見る</summary>
            <div class="lesson-extra-body">
              ${les.formulas && les.formulas.length ? les.formulas.map(f => `
                <div class="lesson-flow-box">
                  <div class="lesson-flow-label">${esc(f.label)}</div>
                  <div class="vp-flow-row">${(f.blocks || []).map(b => b.role === 'arrow' ? `<span class="vp-flow-arr">${esc(b.text)}</span>` : `<span class="vp-flow-pill">${esc(b.text)}</span>`).join('')}</div>
                </div>
              `).join('') : ''}
              ${les.table && les.table.headers ? `
                <div class="lesson-table-wrap">
                  <table class="data-table lesson-table">
                    <thead><tr>${les.table.headers.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
                    <tbody>${(les.table.rows || []).map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody>
                  </table>
                </div>
              ` : ''}
            </div>
          </details>
        ` : ''}

        <div class="lesson-next-row">
          <button type="button" id="goto-step2" class="btn-primary">STEP 2 用語チェックへ →</button>
          <button type="button" id="goto-step3-quick" class="btn-secondary">STEP 3 基礎5問へ</button>
        </div>
      </div>
    `;
    stage.innerHTML = html;
    if (window.DopasugakuTex) window.DopasugakuTex.typeset(stage);

    const toggleBtn = document.getElementById('toggle-ex-answers');
    const exBlock = document.getElementById('lesson-examples-block');
    if (toggleBtn && exBlock) {
      toggleBtn.addEventListener('click', () => {
        const hidden = exBlock.classList.toggle('hide-solutions');
        toggleBtn.textContent = hidden ? '👀 答えを表示する' : '🙈 答えを隠して練習';
        toggleBtn.classList.toggle('active', hidden);
      });
    }
    document.getElementById('goto-step2').addEventListener('click', () => { currentStep = 'terms'; renderUnitStep(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
    document.getElementById('goto-step3-quick').addEventListener('click', () => { currentStep = 'check'; checkIdx = 0; checkCorrect = 0; renderUnitStep(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
  }

  // STEP 2: Term & Formula Understanding Check
  function renderTermsStep(stage) {
    const u = currentUnit;
    const terms = (window.DOPASUGAKU_GLOSSARY || []).filter(t => t.unitId === u.id);
    stage.innerHTML = `
      <div class="study-scope-bar">
        <span>🔑 <strong>用語・公式の理解確認</strong>：カードをタップして定義を確認！あいまいな用語は ⭐ で「マイドパスウ」に登録しよう。</span>
      </div>
      <div class="glossary-grid">
        ${terms.length ? terms.map(t => {
          const saved = state.myTerms.includes(t.term);
          return `
            <div class="card term-card" style="padding:14px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
                <strong style="font-size:0.96rem;color:#312e81;">${esc(t.term)}</strong>
                <button type="button" class="seg-btn my-term-btn ${saved ? 'active' : ''}" data-term="${esc(t.term)}" style="padding:3px 9px;font-size:0.75rem;">${saved ? '⭐ 登録済' : '☆ マイ登録'}</button>
              </div>
              <p style="margin:0;font-size:0.84rem;color:#334155;line-height:1.55;">${esc(t.desc)}</p>
            </div>
          `;
        }).join('') : '<div class="card"><p style="margin:0;">この単元の重要用語は STEP 1 のまとめ表を確認してください。</p></div>'}
      </div>
      <div style="margin-top:14px;display:flex;justify-content:flex-end;">
        <button type="button" id="goto-step3" class="btn-primary">STEP 3 基礎確認（5問）へ →</button>
      </div>
    `;
    stage.querySelectorAll('.my-term-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const term = btn.dataset.term;
        if (state.myTerms.includes(term)) state.myTerms = state.myTerms.filter(x => x !== term);
        else state.myTerms.push(term);
        saveState();
        renderTermsStep(stage);
      });
    });
    document.getElementById('goto-step3').addEventListener('click', () => {
      currentStep = 'check'; checkIdx = 0; checkCorrect = 0; renderUnitStep();
    });
  }

  // STEP 3: Basic Understanding Check (5 basic questions ONLY)
  function renderCheckStep(stage) {
    const u = currentUnit;
    const checks = u.checks || [];
    if (checkIdx >= checks.length) {
      stage.innerHTML = `
        <div class="card" style="text-align:center;padding:24px;">
          <div style="font-size:2.4rem;">🎉</div>
          <h3 style="margin:6px 0;">基礎確認クリア！（${checkCorrect} / ${checks.length} 正解）</h3>
          <p style="font-size:0.88rem;color:#475569;margin-bottom:16px;">定義と基礎がしっかり確認できました！次はノートとメモを用意して、標準〜高校入試発展レベルを含む STEP 4 演習問題に挑戦しよう。</p>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button type="button" id="retry-check" class="btn-secondary">もう1回 基礎確認</button>
            <button type="button" id="goto-step4" class="btn-primary">STEP 4 演習問題（基礎〜🔥入試発展）へ →</button>
          </div>
        </div>
      `;
      document.getElementById('retry-check').addEventListener('click', () => { checkIdx = 0; checkCorrect = 0; renderCheckStep(stage); });
      document.getElementById('goto-step4').addEventListener('click', () => { currentStep = 'drill'; renderUnitStep(); });
      return;
    }

    const item = checks[checkIdx];
    const choices = shuffle(item.choices);
    stage.innerHTML = `
      <div class="study-scope-bar">
        <span>✅ <strong>STEP 3 基礎確認（${checkIdx + 1} / ${checks.length}）</strong>：定義と基本計算の確認です。</span>
        <span class="level-pill basic">基礎</span>
      </div>
      <div class="card">
        <p style="font-size:1rem;font-weight:700;line-height:1.6;margin:0 0 14px;">${esc(item.prompt)}</p>
        <div class="choices-col" style="display:grid;gap:8px;">
          ${choices.map(c => `<button type="button" class="choice-btn" data-val="${esc(c)}">${esc(c)}</button>`).join('')}
        </div>
        <div id="check-feedback" style="margin-top:14px;"></div>
      </div>
    `;

    let locked = false;
    stage.querySelectorAll('.choice-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (locked) return;
        locked = true;
        const ok = btn.dataset.val === item.answer;
        recordUnitAnswer(u.id, ok, item.prompt);
        if (ok) { checkCorrect++; playSfx('ok'); } else { playSfx('ng'); }
        stage.querySelectorAll('.choice-btn').forEach(b => {
          b.disabled = true;
          if (b.dataset.val === item.answer) b.classList.add('correct');
          else if (b === btn && !ok) b.classList.add('wrong');
        });
        document.getElementById('check-feedback').innerHTML = `
          <div style="padding:12px 14px;border-radius:12px;background:${ok ? '#ecfdf5' : '#fef2f2'};border:1px solid ${ok ? '#a7f3d0' : '#fecaca'};">
            <strong style="color:${ok ? '#047857' : '#b91c1c'};">${ok ? '⭕ 正解！' : '❌ おしい！ 正解は「' + esc(item.answer) + '」'}</strong>
            <p style="margin:6px 0 0;font-size:0.85rem;color:#334155;line-height:1.55;">${esc(item.explain)}</p>
            <button type="button" id="next-check-btn" class="btn-primary" style="margin-top:10px;">${checkIdx + 1 < checks.length ? '次の基礎問題へ →' : '結果を見る →'}</button>
          </div>
        `;
        document.getElementById('next-check-btn').addEventListener('click', () => { checkIdx++; renderCheckStep(stage); });
      });
    });
  }

  // STEP 4: Drills Launcher (Basic / Standard / Advanced + Notebook Prompt!)
  function renderDrillLauncher(stage) {
    const u = currentUnit;
    const drills = u.drills || [];
    const cntB = drills.filter(d => d.level === 'basic').length;
    const cntS = drills.filter(d => d.level === 'standard').length;
    const cntA = drills.filter(d => d.level === 'advanced').length;

    stage.innerHTML = `
      <div class="notebook-banner">
        <div class="notebook-banner-icon">📓</div>
        <div>
          <strong>演習を始める前に：ノートとメモ・筆記用具を用意しよう！</strong>
          <p>頭の中だけで解かず、途中式・図・6×6の表・座標をノートに書き出すことで、高校入試の発展問題が確実に解けるようになります。書いた手書き答案は、各問題の「📸 手書き答案を添削（任意）」ボタンから写真でチェックできます。</p>
        </div>
      </div>

      <div class="card">
        <h3 style="margin:0 0 8px;font-size:1.05rem;">🔥 STEP 4 単元演習（全${drills.length}問：基礎${cntB}・標準${cntS}・入試発展${cntA}）</h3>
        <p style="margin:0 0 12px;font-size:0.84rem;color:#475569;">目的に合わせて難易度を選んでスタートしよう。高校入試レベルの実戦力をつけるには「🔥 入試発展のみ」や「全レベル24問」がおすすめです。</p>
        <div class="mode-pill-row" id="drill-level-pills" style="margin-bottom:14px;">
          <button type="button" class="seg-btn ${drillLevelFilter === 'all' ? 'active' : ''}" data-lv="all">全レベル (${drills.length}問)</button>
          <button type="button" class="seg-btn ${drillLevelFilter === 'basic' ? 'active' : ''}" data-lv="basic">基礎のみ (${cntB}問)</button>
          <button type="button" class="seg-btn ${drillLevelFilter === 'standard' ? 'active' : ''}" data-lv="standard">標準のみ (${cntS}問)</button>
          <button type="button" class="seg-btn ${drillLevelFilter === 'advanced' ? 'active' : ''}" data-lv="advanced">🔥 入試発展のみ (${cntA}問)</button>
          <button type="button" class="seg-btn ${drillLevelFilter === 'quick5' ? 'active' : ''}" data-lv="quick5">⚡ ランダム5問</button>
        </div>
        <button type="button" id="start-unit-drill" class="btn-primary">✏️ ノートを用意して演習スタート！</button>
      </div>
    `;

    stage.querySelectorAll('#drill-level-pills .seg-btn').forEach(b => {
      b.addEventListener('click', () => {
        drillLevelFilter = b.dataset.lv;
        renderDrillLauncher(stage);
      });
    });

    document.getElementById('start-unit-drill').addEventListener('click', () => {
      let pool = drills.map(q => Object.assign({}, q, { unitId: u.id, unitTitle: u.title }));
      if (drillLevelFilter === 'basic' || drillLevelFilter === 'standard' || drillLevelFilter === 'advanced') {
        pool = pool.filter(q => q.level === drillLevelFilter);
      } else if (drillLevelFilter === 'quick5') {
        pool = shuffle(pool).slice(0, 5);
      }
      drillMode = 'unit';
      drillContext = { unit: u, title: u.title };
      startDrillSession(pool, 'unit-stage');
    });
  }

  // ==================== SHARED DRILL / EXAM ENGINE ====================
  function startDrillSession(questions, targetContainerId) {
    drillQuestions = questions;
    drillIdx = 0;
    drillScore = 0;
    drillCombo = 0;
    drillMaxCombo = 0;
    drillCorrect = 0;
    drillMissed = [];
    drillAnswered = false;
    if (targetContainerId === 'exam') {
      showView('exam');
      renderDrillQuestion(document.getElementById('exam-stage'));
    } else {
      renderDrillQuestion(document.getElementById(targetContainerId));
    }
  }

  function renderDrillQuestion(stage) {
    if (!stage) return;
    if (drillIdx >= drillQuestions.length) {
      renderDrillResult(stage);
      return;
    }

    const item = drillQuestions[drillIdx];
    const lv = LEVEL_META[item.level || 'standard'] || LEVEL_META.standard;
    const choices = shuffle(item.choices);
    drillAnswered = false;

    stage.innerHTML = `
      <div class="notebook-banner" style="padding:10px 14px;margin-bottom:12px;">
        <div class="notebook-banner-icon" style="font-size:1.25rem;">📓</div>
        <div>
          <strong>ノート・メモに途中式や図を書いて解こう！</strong>
          ${item.noteHint ? `<p>💡 ノートメモのヒント：${esc(item.noteHint)}</p>` : '<p>式変形や条件整理を書き出すとケアレスミスが激減します。</p>'}
        </div>
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span style="font-weight:800;font-size:0.86rem;color:#312e81;">第 ${drillIdx + 1} 問 / 全 ${drillQuestions.length} 問</span>
            <span class="level-pill ${lv.cls}">${lv.label}</span>
            ${item.tag ? `<span class="tag">${esc(item.tag)}</span>` : ''}
            ${item.weakPick ? `<span class="level-pill advanced">🎯 苦手単元</span>` : ''}
          </div>
          <div style="font-size:0.8rem;font-weight:700;color:#4f46e5;">コンボ ${drillCombo} ・ スコア ${drillScore}</div>
        </div>

        <p style="font-size:1.02rem;font-weight:700;line-height:1.65;margin:0 0 14px;color:#0f172a;">${esc(item.prompt)}</p>

        <div class="choices-col" style="display:grid;gap:8px;">
          ${choices.map(c => `<button type="button" class="choice-btn" data-val="${esc(c)}">${esc(c)}</button>`).join('')}
        </div>

        <div style="margin-top:12px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <button type="button" class="grader-btn-inline" id="open-inline-grader">📸 手書き答案を写真で添削（任意）</button>
          <span style="font-size:0.75rem;color:#64748b;">※ 選択問題だけで進めることもできます</span>
        </div>

        <div id="drill-feedback" style="margin-top:14px;"></div>
      </div>
    `;

    document.getElementById('open-inline-grader').addEventListener('click', () => {
      if (window.DopasugakuGrader) {
        window.DopasugakuGrader.openModal({
          prompt: item.prompt,
          answer: item.answer,
          explain: item.explain,
          rubric: item.rubric || [],
          unitTitle: item.unitTitle || (drillContext && drillContext.title) || '演習問題'
        });
      }
    });

    stage.querySelectorAll('.choice-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (drillAnswered) return;
        drillAnswered = true;
        const ok = btn.dataset.val === item.answer;
        if (item.unitId) recordUnitAnswer(item.unitId, ok, item.prompt);

        if (ok) {
          drillCorrect++;
          drillCombo++;
          if (drillCombo > drillMaxCombo) drillMaxCombo = drillCombo;
          if (drillCombo > (state.bestCombo || 0)) state.bestCombo = drillCombo;
          const pts = (item.level === 'advanced' ? 150 : item.level === 'standard' ? 120 : 100) + drillCombo * 10;
          drillScore += pts;
          state.totalScore = (state.totalScore || 0) + pts;
          playSfx('ok');
        } else {
          drillCombo = 0;
          drillMissed.push(item);
          playSfx('ng');
        }
        saveState();

        stage.querySelectorAll('.choice-btn').forEach(b => {
          b.disabled = true;
          if (b.dataset.val === item.answer) b.classList.add('correct');
          else if (b === btn && !ok) b.classList.add('wrong');
        });

        const miniViz = item.unitId && window.DopasugakuViz ? window.DopasugakuViz.renderMiniViz(item.unitId) : '';
        document.getElementById('drill-feedback').innerHTML = `
          <div style="padding:14px;border-radius:14px;background:${ok ? '#ecfdf5' : '#fef2f2'};border:1.5px solid ${ok ? '#a7f3d0' : '#fecaca'};">
            <strong style="color:${ok ? '#047857' : '#b91c1c'};font-size:0.95rem;">
              ${ok ? '⭕ 正解！' : '❌ 不正解… 正解は「' + esc(item.answer) + '」'}
            </strong>
            <p style="margin:6px 0 0;font-size:0.86rem;color:#334155;line-height:1.6;">${esc(item.explain)}</p>
            ${miniViz ? `<details style="margin-top:8px;"><summary style="font-size:0.8rem;font-weight:700;color:#4f46e5;cursor:pointer;">📐 この単元の図解を確認する</summary>${miniViz}</details>` : ''}
            <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" id="next-drill-btn" class="btn-primary">${drillIdx + 1 < drillQuestions.length ? '次の問題へ →' : '結果を見る →'}</button>
            </div>
          </div>
        `;
        document.getElementById('next-drill-btn').addEventListener('click', () => {
          drillIdx++;
          renderDrillQuestion(stage);
        });
      });
    });
  }

  function renderDrillResult(stage) {
    const total = drillQuestions.length;
    const acc = Math.round((drillCorrect / Math.max(1, total)) * 100);
    if (acc >= 80) playSfx('fanfare');

    if (drillMode === 'unit' && drillContext && drillContext.unit && acc >= 70) {
      state.cleared[drillContext.unit.id] = true;
      saveState();
    }
    if (drillMode === 'daily') {
      const today = todayKey();
      if (state.daily.lastDate !== today) {
        const diff = daysDiff(state.daily.lastDate, today);
        state.daily.streak = (diff === 1) ? (state.daily.streak + 1) : 1;
        if (state.daily.streak > (state.daily.maxStreak || 0)) state.daily.maxStreak = state.daily.streak;
        state.daily.lastDate = today;
        saveState();
      }
    }

    stage.innerHTML = `
      <div class="card" style="text-align:center;padding:24px;">
        <div style="font-size:2.6rem;">${acc >= 80 ? '🏆' : acc >= 60 ? '👏' : '💪'}</div>
        <h2 style="margin:6px 0 4px;">${esc((drillContext && drillContext.title) || '演習結果')}</h2>
        <div style="font-size:1.5rem;font-weight:900;color:#4f46e5;margin:8px 0;">${drillCorrect} / ${total} 問正解（正答率 ${acc}%）</div>
        <p style="font-size:0.86rem;color:#475569;margin:0 0 16px;">獲得スコア ${drillScore} ・ 最大コンボ ${drillMaxCombo}${drillMode === 'daily' ? ' ・ 連続学習 ' + state.daily.streak + '日！' : ''}</p>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
          ${drillMissed.length ? `<button type="button" id="retry-missed-btn" class="btn-primary">🔁 間違えた ${drillMissed.length}問だけを解き直す</button>` : ''}
          <button type="button" id="result-back-btn" class="btn-secondary">${drillMode === 'unit' ? '単元メニューに戻る' : 'ホームへ戻る'}</button>
        </div>
      </div>
    `;

    const rm = document.getElementById('retry-missed-btn');
    if (rm) rm.addEventListener('click', () => startDrillSession(drillMissed.slice(), stage.id));
    document.getElementById('result-back-btn').addEventListener('click', () => {
      if (drillMode === 'unit') renderDrillLauncher(stage);
      else showView('home');
    });
  }

  // ==================== FLOW & FORMULA MAP VIEW ====================
  function renderFlowView() {
    const fd = window.DopasugakuFlow;
    const stage = document.getElementById('flow-stage');
    if (!fd || !stage) return;

    stage.innerHTML = `
      <div class="card" style="margin-bottom:14px;">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;">
          <div>
            <span class="vp-notebook-pill">🧭 中学数学3年間の全体像</span>
            <h2 style="margin:6px 0 4px;font-size:1.2rem;">${esc(fd.guideUnit.title)}</h2>
            <p style="margin:0;font-size:0.84rem;color:#475569;">${esc(fd.guideUnit.subtitle)}</p>
          </div>
          <button type="button" id="flow-open-podcast" class="btn-primary">🎙 全体マップのポッドキャストを聴く</button>
        </div>
        ${window.DopasugakuViz ? window.DopasugakuViz.renderLessonViz('math_flow_guide') : ''}
      </div>

      <div class="card" style="margin-bottom:14px;">
        <h3 style="margin:0 0 10px;font-size:1.04rem;">🚀 12ステップ 中学数学カリキュラムリレー</h3>
        <div style="display:grid;gap:8px;">
          ${(fd.eraRelay || []).map(r => `
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding:10px 12px;border-radius:12px;background:#f8fafc;border:1px solid #e2e8f0;">
              <div style="flex:1;min-width:220px;">
                <span style="font-size:0.74rem;font-weight:800;color:#4f46e5;">STEP ${r.step} ・ ${esc(r.stage)}</span>
                <div style="font-weight:800;font-size:0.92rem;color:#0f172a;">${esc(r.span)}（${esc(r.leader)}）</div>
                <div style="font-size:0.8rem;color:#475569;">${esc(r.summary)}</div>
              </div>
              <button type="button" class="btn-secondary relay-go-btn" data-uid="${r.unitId}" style="padding:6px 10px;font-size:0.78rem;">この単元へ →</button>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="card" style="margin-bottom:14px;">
        <h3 style="margin:0 0 10px;font-size:1.04rem;">📚 高校入試 必須公式・定理まとめ表</h3>
        <div class="mode-pill-row" id="flow-table-tabs" style="margin-bottom:10px;">
          <button type="button" class="seg-btn active" data-ftab="formula">必須公式 (18)</button>
          <button type="button" class="seg-btn" data-ftab="proof">合同・相似・円証明 (12)</button>
          <button type="button" class="seg-btn" data-ftab="ratio">特別比・入試裏ワザ (10)</button>
          <button type="button" class="seg-btn" data-ftab="stat">データ・確率ルール (10)</button>
        </div>
        <div id="flow-table-body" style="overflow-x:auto;"></div>
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <div>
            <h3 style="margin:0 0 4px;font-size:1.04rem;">⚡ 公式・定理スピードチェック（20問）</h3>
            <p style="margin:0;font-size:0.82rem;color:#475569;">入試で必須の公式・合同条件・相似比・確率ルールを一気に確認しよう！</p>
          </div>
          <button type="button" id="start-flow-quiz" class="btn-primary">⚡ 20問チェックを始める</button>
        </div>
        <div id="flow-quiz-stage" style="margin-top:12px;"></div>
      </div>
    `;

    document.getElementById('flow-open-podcast').addEventListener('click', () => {
      if (window.DopasugakuVideoPlayer) window.DopasugakuVideoPlayer.open(fd.guideUnit);
    });
    stage.querySelectorAll('.relay-go-btn').forEach(b => b.addEventListener('click', () => openUnit(b.dataset.uid, 'lesson')));

    function renderRefTable(kind) {
      const tb = document.getElementById('flow-table-body');
      let headers = [], rows = [];
      if (kind === 'formula') {
        headers = ['公式名', '公式', '学年・分野', '入試ポイント'];
        rows = (fd.formulaTable || []).map(x => [x.name, x.formula, x.unit, x.note]);
      } else if (kind === 'proof') {
        headers = ['定理・条件', '内容', '使いどころ'];
        rows = (fd.proofTable || []).map(x => [x.name, x.cond, x.note]);
      } else if (kind === 'ratio') {
        headers = ['項目', '比・公式', '入試活用メモ'];
        rows = (fd.ratioTable || []).map(x => [x.name, x.ratio, x.note]);
      } else {
        headers = ['項目', '重要ルール', '注意点'];
        rows = (fd.statTable || []).map(x => [x.name, x.rule, x.note]);
      }
      tb.innerHTML = `<table style="width:100%;border-collapse:collapse;font-size:0.82rem;">
        <thead><tr>${headers.map(h => `<th style="background:#eef2ff;color:#312e81;padding:7px 10px;border:1px solid #c7d2fe;text-align:left;">${esc(h)}</th>`).join('')}</tr></thead>
        <tbody>${rows.map(r => `<tr>${r.map(c => `<td style="padding:7px 10px;border:1px solid #e2e8f0;">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody>
      </table>`;
    }
    renderRefTable('formula');
    stage.querySelectorAll('#flow-table-tabs .seg-btn').forEach(b => {
      b.addEventListener('click', () => {
        stage.querySelectorAll('#flow-table-tabs .seg-btn').forEach(x => x.classList.remove('active'));
        b.classList.add('active');
        renderRefTable(b.dataset.ftab);
      });
    });

    document.getElementById('start-flow-quiz').addEventListener('click', () => {
      drillMode = 'exam';
      drillContext = { title: '⚡ 公式・定理スピードチェック（20問）' };
      startDrillSession(shuffle(fd.flowQuizzes || []), 'flow-quiz-stage');
    });
  }

  // ==================== GLOSSARY VIEW ====================
  function renderGlossary() {
    const list = (window.DOPASUGAKU_GLOSSARY || []).filter(g => {
      if (glossaryOnlyMine && !state.myTerms.includes(g.term)) return false;
      if (glossaryQuery.trim()) {
        const q = glossaryQuery.trim().toLowerCase();
        return (g.term + ' ' + g.desc + ' ' + g.fieldLabel + ' ' + g.unitTitle).toLowerCase().includes(q);
      }
      return true;
    });

    const el = document.getElementById('glossary-list');
    if (!el) return;
    if (!list.length) {
      el.innerHTML = '<div class="card"><p style="margin:0;color:#64748b;">該当する用語がありません。</p></div>';
      return;
    }
    el.innerHTML = list.map(g => {
      const saved = state.myTerms.includes(g.term);
      return `
        <div class="card" style="padding:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
            <div>
              <span class="field-badge ${g.field}" style="font-size:0.7rem;">${esc(g.fieldLabel)}・${esc(g.gradeLabel)}</span>
              <strong style="display:block;margin-top:4px;font-size:0.96rem;color:#1e1b4b;">${esc(g.term)}</strong>
            </div>
            <button type="button" class="seg-btn gl-my-btn ${saved ? 'active' : ''}" data-term="${esc(g.term)}" style="padding:3px 9px;font-size:0.75rem;">${saved ? '⭐ 登録済' : '☆ マイ登録'}</button>
          </div>
          <p style="margin:0 0 8px;font-size:0.83rem;color:#334155;line-height:1.55;">${esc(g.desc)}</p>
          <button type="button" class="btn-secondary gl-unit-btn" data-uid="${g.unitId}" style="padding:4px 9px;font-size:0.74rem;">単元で復習 →</button>
        </div>
      `;
    }).join('');

    el.querySelectorAll('.gl-my-btn').forEach(b => b.addEventListener('click', () => {
      const t = b.dataset.term;
      if (state.myTerms.includes(t)) state.myTerms = state.myTerms.filter(x => x !== t);
      else state.myTerms.push(t);
      saveState();
      renderGlossary();
    }));
    el.querySelectorAll('.gl-unit-btn').forEach(b => b.addEventListener('click', () => openUnit(b.dataset.uid, 'lesson')));
  }

  // ==================== EXAM VIEW ====================
  function buildWeakPriorityExam(fieldKey, targetCount, weakOnly) {
    const ex = window.DopasugakuExam || {};
    const scopeField = fieldKey === 'weak' ? 'all' : fieldKey;
    const ranked = getWeakUnitRanking(scopeField);
    const weakEntries = ranked.filter(r => r.isWeak);
    const picked = [];
    const used = new Set();

    function pickFromEntry(entry, isWeakFlag) {
      const drills = (entry.unit.drills || []).filter(q => q && q.prompt && !used.has(q.prompt));
      if (!drills.length) return false;
      const st = (state.unitStats && state.unitStats[entry.unit.id]) || {};
      const missedSet = new Set(Array.isArray(st.missed) ? st.missed : []);
      const missedFirst = shuffle(drills.filter(q => missedSet.has(q.prompt)));
      const advStd = shuffle(drills.filter(q => !missedSet.has(q.prompt) && q.level !== 'basic'));
      const rest = shuffle(drills.filter(q => !missedSet.has(q.prompt) && q.level === 'basic'));
      const chosen = missedFirst[0] || advStd[0] || rest[0];
      if (!chosen) return false;
      used.add(chosen.prompt);
      picked.push(Object.assign({}, chosen, { unitId: entry.unit.id, unitTitle: entry.unit.title, weakPick: !!isWeakFlag }));
      return true;
    }

    if (weakEntries.length > 0) {
      const weakTarget = weakOnly ? targetCount : Math.min(targetCount, Math.max(1, Math.round(targetCount * 0.65)));
      const topWeak = weakEntries.slice(0, Math.min(weakEntries.length, 6));
      let guard = 0;
      while (picked.length < weakTarget && guard < targetCount * 4) {
        pickFromEntry(topWeak[guard % topWeak.length], true);
        guard++;
      }
    }

    const baseExam = shuffle((ex[scopeField] || ex.all || []).slice());
    for (const q of baseExam) {
      if (picked.length >= targetCount) break;
      if (!q || !q.prompt || used.has(q.prompt)) continue;
      used.add(q.prompt);
      picked.push(Object.assign({}, q));
    }

    if (picked.length < targetCount) {
      const fallback = shuffle(ranked.slice());
      let guard = 0;
      while (picked.length < targetCount && fallback.length && guard < targetCount * 4) {
        pickFromEntry(fallback[guard % fallback.length], false);
        guard++;
      }
    }
    return { questions: shuffle(picked), weakCount: picked.filter(q => q.weakPick).length };
  }

  function renderExamMenu() {
    const stage = document.getElementById('exam-stage');
    const ex = window.DopasugakuExam || {};
    const allWeak = getWeakUnitRanking('all').filter(r => r.isWeak);
    const weakDesc = allWeak.length
      ? `苦手単元を中心に集中出題：${allWeak.slice(0, 3).map(r => `${r.unit.title.split('（')[0]}（${r.acc}%）`).join('・')}${allWeak.length > 3 ? ` 他${allWeak.length - 3}` : ''}`
      : '正答率の低い苦手単元・間違えた問題を自動で優先出題します（まず基礎確認や演習を解くと自動分析されます）。';

    const examDefs = [
      ['weak', '🎯 苦手単元 集中克服演習（15問）', weakDesc, 'advanced', 15],
      ['all', '🏆 全分野 総合入試実戦模試（30問）', '数と式・関数・図形・データ確率の4分野ミックス！苦手単元を優先しつつ本番シミュレーション。', 'advanced', 30],
      ['num', '🔢 数と式 入試演習（20問）', '累乗・平方根・因数分解・連立＆2次方程式・文章題を徹底演習。', 'standard', 20],
      ['func', '📈 関数 入試演習（20問）', '1次関数・放物線と直線・面積・等積変形・動点・ダイヤグラム。', 'standard', 20],
      ['geo', '📐 図形 入試演習（20問）', '角度・相似・円周角・三平方の定理・折り返し・空間図形の最短距離。', 'standard', 20],
      ['stat', '🎲 データ・確率 入試演習（20問）', '箱ひげ図・四分位範囲・さいころ2個融合・捕獲再捕獲法。', 'standard', 20]
    ];

    stage.innerHTML = `
      <div class="notebook-banner">
        <div class="notebook-banner-icon">📓</div>
        <div>
          <strong>高校入試実戦模試：ノートとメモ・筆記用具を用意して挑もう！</strong>
          <p>各分野の入試演習では、正答率の低い<strong>苦手単元を優先出題</strong>します。途中式や図をノートに書きながら解き、「📸 手書き答案を添削（任意）」で確認できます。</p>
        </div>
      </div>

      <div class="unit-grid">
        ${examDefs.map(([k, title, desc, lv, cnt]) => {
          const fWeak = k === 'weak' ? allWeak : getWeakUnitRanking(k).filter(r => r.isWeak);
          const weakChip = (k !== 'weak' && fWeak.length)
            ? `<div style="margin-bottom:8px;font-size:0.75rem;font-weight:800;color:#b91c1c;">🎯 苦手優先：${esc(fWeak[0].unit.title.split('（')[0])}${fWeak.length > 1 ? ` 他${fWeak.length - 1}` : ''}</div>`
            : '';
          const cardStyle = k === 'weak' ? ' style="border:2px solid #f43f5e;background:linear-gradient(180deg,#fff1f2 0%,#ffffff 100%);"' : '';
          return `
          <div class="unit-card exam-pick-card" data-ekey="${k}" data-ecnt="${cnt}"${cardStyle}>
            <span class="level-pill ${lv}">${k === 'weak' ? '🎯 苦手集中' : (k === 'all' ? '🔥 本番形式' : '入試レベル')}</span>
            <h3 style="margin:8px 0 4px;font-size:1rem;">${title}</h3>
            <p style="margin:0 0 10px;font-size:0.82rem;color:#475569;line-height:1.55;">${esc(desc)}</p>
            ${weakChip}
            <span style="color:#4f46e5;font-weight:800;font-size:0.82rem;">演習をスタート →</span>
          </div>`;
        }).join('')}
      </div>
    `;

    stage.querySelectorAll('.exam-pick-card').forEach(c => {
      c.addEventListener('click', () => {
        const k = c.dataset.ekey;
        const cnt = Number(c.dataset.ecnt) || 20;
        const built = buildWeakPriorityExam(k, cnt, k === 'weak');
        drillMode = 'exam';
        drillContext = {
          title: c.querySelector('h3').textContent,
          weakCount: built.weakCount
        };
        startDrillSession(built.questions, 'exam-stage');
      });
    });
  }

  // ==================== TEACHER ACTIVE MONITOR ====================
  function openTeacherMonitor() {
    const modal = document.getElementById('teacher-modal');
    if (!modal) return;
    modal.innerHTML = `
      <div class="vp-backdrop" id="tm-backdrop"></div>
      <div class="vp-shell" style="max-width:520px;">
        <div class="vp-topbar">
          <div>
            <span class="vp-notebook-pill">👩‍🏫 先生用アクティブモニター</span>
            <h2 class="vp-title">現在の学習中ユーザー数を確認</h2>
          </div>
          <button type="button" class="vp-close-btn" id="tm-close">✕</button>
        </div>
        <div style="display:flex;gap:8px;margin-bottom:12px;">
          <input type="password" id="tm-pass" placeholder="先生用パスワードを入力" style="flex:1;padding:8px 10px;border:1px solid #cbd5e1;border-radius:10px;">
          <button type="button" id="tm-check" class="btn-primary">確認</button>
        </div>
        <div id="tm-out" style="font-size:0.86rem;color:#334155;"></div>
      </div>
    `;
    modal.hidden = false;
    const closeTm = () => { modal.hidden = true; modal.innerHTML = ''; };
    document.getElementById('tm-close').addEventListener('click', closeTm);
    document.getElementById('tm-backdrop').addEventListener('click', closeTm);
    document.getElementById('tm-check').addEventListener('click', async () => {
      const pw = document.getElementById('tm-pass').value.trim();
      const out = document.getElementById('tm-out');
      out.textContent = '照会中...';
      try {
        const r = await fetch('/api/dopasuu/presence?password=' + encodeURIComponent(pw));
        const d = await r.json();
        if (!r.ok) { out.innerHTML = '<span style="color:#dc2626;">' + esc(d.error || '認証に失敗しました') + '</span>'; return; }
        out.innerHTML = `<strong>🟢 アクティブ学習者：${d.activeCount}人</strong><br>（過去2分以内にアクセスしたユーザー数）`;
      } catch (e) {
        out.innerHTML = '<span style="color:#b45309;">ローカル環境では /api/dopasuu/presence に接続できません（Cloudflare Pagesデプロイ後に有効になります）。</span>';
      }
    });
  }

  // ==================== INIT ====================

  // Auto-typeset mathematical formulas with KaTeX / TeX formatter whenever dynamic stages update

  // ==================== INLINE MATH TERM REFERENCE & POPOVER ====================
  const MATH_TERM_MAP = {};
  (function buildMathTermMap() {
    const gl = window.DOPASUGAKU_GLOSSARY || [];
    const td = window.DOPASUGAKU_TERM_DICT || {};
    gl.forEach(item => {
      if (!item || !item.term) return;
      const key = String(item.term).trim();
      if (key.length >= 2) MATH_TERM_MAP[key] = item;
      // Also index clean base / parenthetical alias for terms like "中央値（メジアン）" or "変化の割合 a(p＋q)"
      const mParen = key.match(/^([^（(]+)[（(]([^）)]+)[）)]$/);
      if (mParen) {
        const base = mParen[1].trim();
        const inner = mParen[2].trim();
        if (base.length >= 2 && !MATH_TERM_MAP[base]) MATH_TERM_MAP[base] = item;
        const BLOCKED_INNER = { 'レンジ': 1, 'モード': 1, 'データ読み取り': 1 };
        if (inner.length >= 3 && !BLOCKED_INNER[inner] && !/^[A-Za-z0-9√]+$/.test(inner) && !MATH_TERM_MAP[inner]) MATH_TERM_MAP[inner] = item;
      } else if (key.includes(' ')) {
        const head = key.split(/\s+/)[0].trim();
        if (head.length >= 3 && !MATH_TERM_MAP[head]) MATH_TERM_MAP[head] = item;
      }
    });
    Object.keys(td).forEach(k => {
      const key = String(k).trim();
      if (key.length >= 2 && !MATH_TERM_MAP[key]) {
        MATH_TERM_MAP[key] = { term: key, reading: '', desc: td[k], fieldLabel: '数学', gradeLabel: '', unitId: '' };
      }
    });
  })();

  const MATH_TERM_KEYS = Object.keys(MATH_TERM_MAP).sort((a, b) => b.length - a.length);
  const MATH_TERM_RE = MATH_TERM_KEYS.length
    ? new RegExp('(' + MATH_TERM_KEYS.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'g')
    : null;

  const TERM_SKIP_SELECTOR = '.katex, .math-tex-done, .term-tap, .word-popover, #lesson-video-player, .mp4p-card, [data-no-tex], script, style, code, pre, textarea, input, select, button, a, svg, h1';

  let isAnnotatingTerms = false;

  function annotateMathTerms(rootEl) {
    if (!rootEl || !MATH_TERM_RE || isAnnotatingTerms) return;
    isAnnotatingTerms = true;
    try {
      const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          if (!node.nodeValue || node.nodeValue.trim().length < 2) return NodeFilter.FILTER_REJECT;
          const p = node.parentElement;
          if (!p || p.closest(TERM_SKIP_SELECTOR)) return NodeFilter.FILTER_REJECT;
          // In glossary view, skip term titles so cards stay clean, but still link descriptions
          if (p.closest('#glossary-list') && p.closest('strong, h3, h4')) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      });
      const textNodes = [];
      let n;
      while ((n = walker.nextNode())) textNodes.push(n);

      textNodes.forEach(node => {
        const txt = node.nodeValue;
        MATH_TERM_RE.lastIndex = 0;
        if (!MATH_TERM_RE.test(txt)) return;
        MATH_TERM_RE.lastIndex = 0;
        const frag = document.createDocumentFragment();
        let last = 0;
        let m;
        while ((m = MATH_TERM_RE.exec(txt)) !== null) {
          if (m.index > last) frag.appendChild(document.createTextNode(txt.slice(last, m.index)));
          const matched = m[1];
          const span = document.createElement('span');
          span.className = 'term-tap';
          span.dataset.term = matched;
          span.setAttribute('role', 'button');
          span.setAttribute('tabindex', '0');
          span.setAttribute('title', 'タップして用語の意味を確認');
          span.textContent = matched;
          frag.appendChild(span);
          last = m.index + matched.length;
        }
        if (last < txt.length) frag.appendChild(document.createTextNode(txt.slice(last)));
        if (node.parentNode) node.parentNode.replaceChild(frag, node);
      });
    } finally {
      isAnnotatingTerms = false;
    }
  }

  function showTermPopover(termKey, anchorEl) {
    const info = MATH_TERM_MAP[termKey];
    const pop = document.getElementById('word-popover');
    if (!info || !pop) return;

    const canonicalTerm = info.term || termKey;
    const wEl = document.getElementById('wp-word');
    const kEl = document.getElementById('wp-kana');
    const pEl = document.getElementById('wp-pos');
    const mEl = document.getElementById('wp-meaning');
    const myBtn = document.getElementById('wp-my-btn');
    const unitBtn = document.getElementById('wp-unit-btn');

    if (wEl) wEl.textContent = canonicalTerm;
    const rd = (info.reading || '').trim();
    if (kEl) kEl.textContent = (rd && rd !== canonicalTerm) ? `（${rd}）` : '';
    const badge = [info.gradeLabel, info.fieldLabel].filter(Boolean).join('・') || '数学';
    if (pEl) pEl.textContent = badge;
    if (mEl) {
      mEl.textContent = info.desc || '';
      if (window.DopasugakuTex) window.DopasugakuTex.typeset(mEl);
    }

    if (myBtn) {
      const updateBtn = () => {
        const saved = state.myTerms.includes(canonicalTerm);
        myBtn.classList.toggle('saved', saved);
        myBtn.textContent = saved ? '★ マイ登録済み' : '☆ マイドパスウに追加';
      };
      updateBtn();
      myBtn.onclick = (ev) => {
        ev.stopPropagation();
        if (state.myTerms.includes(canonicalTerm)) {
          state.myTerms = state.myTerms.filter(x => x !== canonicalTerm);
          showToast(`「${canonicalTerm}」をマイドパスウから外しました`);
        } else {
          state.myTerms.push(canonicalTerm);
          showToast(`⭐ 「${canonicalTerm}」をマイドパスウに登録しました`);
        }
        saveState();
        updateBtn();
      };
    }

    if (unitBtn) {
      const targetUnit = info.unitId && ALL_UNITS.find(u => u.id === info.unitId);
      if (targetUnit && (!currentUnit || currentUnit.id !== info.unitId)) {
        unitBtn.style.display = 'inline-flex';
        unitBtn.onclick = (ev) => {
          ev.stopPropagation();
          pop.style.display = 'none';
          openUnit(info.unitId, 'lesson');
        };
      } else {
        unitBtn.style.display = 'none';
      }
    }

    pop.style.display = 'block';
    const rect = anchorEl.getBoundingClientRect();
    const popW = pop.offsetWidth || 310;
    const popH = pop.offsetHeight || 160;
    let top = rect.bottom + 8;
    if (top + popH > window.innerHeight - 12) {
      top = Math.max(12, rect.top - popH - 8);
    }
    const left = Math.min(window.innerWidth - popW - 12, Math.max(12, rect.left));
    pop.style.top = `${Math.round(top)}px`;
    pop.style.left = `${Math.round(left)}px`;
  }

  document.addEventListener('click', (e) => {
    const tap = e.target.closest('.term-tap');
    if (tap) {
      e.stopPropagation();
      showTermPopover(tap.dataset.term, tap);
      return;
    }
    const pop = document.getElementById('word-popover');
    if (pop && pop.style.display !== 'none') {
      if (e.target.closest('#wp-close') || !e.target.closest('#word-popover')) {
        pop.style.display = 'none';
      }
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const pop = document.getElementById('word-popover');
      if (pop) pop.style.display = 'none';
    } else if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.classList && e.target.classList.contains('term-tap')) {
      e.preventDefault();
      showTermPopover(e.target.dataset.term, e.target);
    }
  });

  function initTexObserver() {
    if (typeof MutationObserver === 'undefined') return;
    const targets = ['daily-challenge-card', 'unit-header-box', 'unit-stage', 'exam-stage', 'glossary-list', 'flow-stage', 'grader-tab-stage', 'grader-modal'];
    let scheduled = false;
    const pending = new Set();
    const processEl = (el) => {
      if (!el || !document.body.contains(el)) return;
      if (window.DopasugakuTex) window.DopasugakuTex.typeset(el);
      annotateMathTerms(el);
    };
    const flush = () => {
      scheduled = false;
      pending.forEach(processEl);
      pending.clear();
    };
    const obs = new MutationObserver(muts => {
      if (isAnnotatingTerms) return;
      for (const m of muts) {
        if (m.target && m.addedNodes && m.addedNodes.length) {
          const tgt = m.target.nodeType === 1 ? m.target : m.target.parentElement;
          if (tgt && !tgt.closest('.katex, .word-popover, #lesson-video-player')) {
            pending.add(tgt);
          }
        }
      }
      if (pending.size && !scheduled) {
        scheduled = true;
        requestAnimationFrame(flush);
      }
    });
    targets.forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        obs.observe(el, { childList: true, subtree: true });
        processEl(el);
      }
    });
  }

  function init() {
    initTexObserver();
    document.querySelectorAll('.nav-btn').forEach(b => {
      b.addEventListener('click', () => { playSfx('click'); showView(b.dataset.view); });
    });
    const brand = document.getElementById('brand-home');
    if (brand) brand.addEventListener('click', () => showView('home'));

    const heroPod = document.getElementById('hero-flow-podcast-btn');
    if (heroPod) heroPod.addEventListener('click', () => {
      if (window.DopasugakuVideoPlayer && window.DopasugakuFlow) {
        window.DopasugakuVideoPlayer.open(window.DopasugakuFlow.guideUnit);
      }
    });

    const sfxBtn = document.getElementById('sfx-toggle');
    if (sfxBtn) {
      sfxBtn.textContent = state.sfx ? '🔊' : '🔇';
      sfxBtn.addEventListener('click', () => {
        state.sfx = !state.sfx; saveState();
        sfxBtn.textContent = state.sfx ? '🔊' : '🔇';
        toast(state.sfx ? '効果音をONにしました' : '効果音をOFFにしました');
      });
    }

    const tmBtn = document.getElementById('teacher-btn');
    if (tmBtn) tmBtn.addEventListener('click', openTeacherMonitor);

    document.querySelectorAll('#field-filters .seg-btn').forEach(b => {
      b.addEventListener('click', () => {
        document.querySelectorAll('#field-filters .seg-btn').forEach(x => x.classList.remove('active'));
        b.classList.add('active');
        filterField = b.dataset.field;
        renderUnitGrid();
      });
    });
    document.querySelectorAll('#grade-filters .seg-btn').forEach(b => {
      b.addEventListener('click', () => {
        document.querySelectorAll('#grade-filters .seg-btn').forEach(x => x.classList.remove('active'));
        b.classList.add('active');
        filterGrade = b.dataset.grade;
        renderUnitGrid();
      });
    });
    const uSearch = document.getElementById('unit-search');
    if (uSearch) uSearch.addEventListener('input', (e) => { searchQuery = e.target.value; renderUnitGrid(); });

    const backHome = document.getElementById('back-to-home');
    if (backHome) backHome.addEventListener('click', () => showView('home'));

    document.querySelectorAll('#unit-step-tabs .seg-btn').forEach(b => {
      b.addEventListener('click', () => {
        currentStep = b.dataset.step;
        if (currentStep === 'check') { checkIdx = 0; checkCorrect = 0; }
        renderUnitStep();
      });
    });

    const gSearch = document.getElementById('glossary-search');
    if (gSearch) gSearch.addEventListener('input', (e) => { glossaryQuery = e.target.value; renderGlossary(); });
    const gMy = document.getElementById('glossary-my-toggle');
    if (gMy) gMy.addEventListener('click', () => {
      glossaryOnlyMine = !glossaryOnlyMine;
      gMy.classList.toggle('active', glossaryOnlyMine);
      renderGlossary();
    });

    renderHome();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
