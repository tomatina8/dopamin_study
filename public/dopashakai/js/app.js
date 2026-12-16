/* ドパシャカイ (DOPASHAKAI) - メインアプリケーションロジック */
(function () {
  const STORAGE_KEY = 'dopashakai_progress_v1';
  const DAILY_TITLES = [
    { min: 0, icon: '🌱', name: '社会科ビギナー' },
    { min: 1, icon: '🧭', name: '地図と時代の旅人' },
    { min: 3, icon: '📜', name: '歴史ウォッチャー' },
    { min: 7, icon: '🔥', name: '連続7日！社会マニア' },
    { min: 14, icon: '⚡', name: '因果マスター' },
    { min: 30, icon: '🏆', name: '3分野エキスパート' },
    { min: 60, icon: '👑', name: '中学社会レジェンド' },
    { min: 100, icon: '🌟', name: 'ドパシャカイ神' }
  ];

  const ALL_UNITS = [
    ...(window.DopashakaiGeo || []),
    ...(window.DopashakaiHis || []),
    ...(window.DopashakaiCiv || [])
  ];
  const UNIT_MAP = {};
  ALL_UNITS.forEach(u => { UNIT_MAP[u.id] = u; });

  const FIELD_META = {
    geo: { label: '地理', icon: '🌏', badge: 'geo' },
    his: { label: '歴史', icon: '⏳', badge: 'his' },
    civ: { label: '公民', icon: '🏛️', badge: 'civ' }
  };
  const GRADE_META = { g1: '中学1年', g2: '中学2年', g3: '中学3年' };

  let state = loadState();
  let filterField = 'all';
  let filterGrade = 'all';
  let searchQuery = '';

  let currentUnit = null;
  let unitDrillCount = 20; // 各単元20問フル演習（5問サクッと切替可）
  let currentStep = 'lesson';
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
  let orderSelected = [];

  let fqQuestions = [];
  let fqIdx = 0;
  let fqScore = 0;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed.myTerms)) parsed.myTerms = [];
        if (!parsed.unitStats || typeof parsed.unitStats !== 'object') parsed.unitStats = {};
        if (!parsed.cleared || typeof parsed.cleared !== 'object') parsed.cleared = {};
        if (!parsed.daily || typeof parsed.daily !== 'object') {
          parsed.daily = { field: 'all', streak: 0, maxStreak: 0, lastDate: '', reminderEnabled: false, reminderTime: '19:30' };
        }
        return parsed;
      }
    } catch (e) {}
    return {
      cleared: {},
      bestCombo: 0,
      totalScore: 0,
      sfx: true,
      myTerms: [],
      unitStats: {},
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
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function daysDiff(a, b) {
    if (!a || !b) return 999;
    return Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000);
  }
  function toast(msg) {
    const el = document.getElementById('toast-banner');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('show'), 2600);
  }

  // ===== ドパミン演出 (Confetti + Flash + Cutin) =====
  const fxCanvas = document.getElementById('fx-canvas');
  const fxCtx = fxCanvas ? fxCanvas.getContext('2d') : null;
  let particles = [];
  function resizeFx() {
    if (!fxCanvas) return;
    fxCanvas.width = window.innerWidth;
    fxCanvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeFx);
  resizeFx();

  function spawnConfetti(count) {
    if (!fxCtx) return;
    const cols = ['#059669', '#2563eb', '#f59e0b', '#ec4899', '#8b5cf6', '#10b981'];
    const cx = window.innerWidth / 2, cy = window.innerHeight * 0.35;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 4 + Math.random() * 10;
      particles.push({
        x: cx, y: cy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 4,
        size: 5 + Math.random() * 6, color: cols[i % cols.length], life: 1, rot: Math.random() * 6
      });
    }
    if (!spawnConfetti._running) {
      spawnConfetti._running = true;
      const loop = () => {
        fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
        particles = particles.filter(p => p.life > 0.02);
        particles.forEach(p => {
          p.x += p.vx; p.y += p.vy; p.vy += 0.28; p.life -= 0.022; p.rot += 0.14;
          fxCtx.save();
          fxCtx.globalAlpha = Math.max(0, p.life);
          fxCtx.translate(p.x, p.y);
          fxCtx.rotate(p.rot);
          fxCtx.fillStyle = p.color;
          fxCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
          fxCtx.restore();
        });
        if (particles.length) requestAnimationFrame(loop);
        else { spawnConfetti._running = false; fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height); }
      };
      requestAnimationFrame(loop);
    }
  }

  function triggerDopamine(combo) {
    const flash = document.getElementById('fx-flash');
    const cutin = document.getElementById('fx-cutin');
    if (flash) { flash.classList.add('active'); setTimeout(() => flash.classList.remove('active'), 140); }
    spawnConfetti(combo >= 3 ? 42 : 22);
    if (cutin) {
      cutin.classList.remove('pop');
      void cutin.offsetWidth;
      cutin.textContent = combo >= 5 ? `🔥 ${combo} COMBO!! UNSTOPPABLE!` : combo >= 3 ? `⚡ ${combo} COMBO! GREAT!` : '✨ NICE! 正解！';
      cutin.style.background = combo >= 5 ? 'linear-gradient(135deg,#f59e0b,#ef4444)' : combo >= 3 ? 'linear-gradient(135deg,#059669,#2563eb)' : 'linear-gradient(135deg,#2563eb,#4f46e5)';
      cutin.classList.add('pop');
    }
    if (state.sfx && window.DopashakaiSound && window.DopashakaiSound.playCorrect) {
      window.DopashakaiSound.playCorrect(combo);
    }
  }

  // ===== 重要用語ワンタップ辞書 ＆ マイドパシャカイ =====
  const GLOSSARY = window.DOPASHAKAI_GLOSSARY || [];
  const DICT = window.DOPASHAKAI_TERM_DICT || {};
  const DICT_KEYS = Object.keys(DICT).filter(k => k.length >= 2).sort((a, b) => b.length - a.length);
  function escapeRegex(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
  const TERM_REGEX = DICT_KEYS.length ? new RegExp(DICT_KEYS.map(k => escapeRegex(esc(k))).join('|'), 'g') : null;
  function annotateTerms(text) {
    const escaped = esc(text);
    if (!TERM_REGEX) return escaped;
    return escaped.replace(TERM_REGEX, (matched) => `<span class="term-tap" data-term="${matched}">${matched}</span>`);
  }

  function isMyTerm(term) {
    return Array.isArray(state.myTerms) && state.myTerms.includes(term);
  }
  function updateMyTermBadges() {
    const cnt = (state.myTerms || []).length;
    const navBadge = document.getElementById('nav-my-badge');
    if (navBadge) {
      navBadge.textContent = String(cnt);
      navBadge.style.display = cnt > 0 ? 'inline-flex' : 'none';
    }
    const heroCnt = document.getElementById('glossary-my-count');
    if (heroCnt) heroCnt.textContent = String(cnt);
    const pillCnt = document.getElementById('glossary-my-pill-cnt');
    if (pillCnt) pillCnt.textContent = String(cnt);
    const clearBtn = document.getElementById('glossary-clear-my-btn');
    if (clearBtn) clearBtn.style.display = (glossaryField === 'my' && cnt > 0) ? 'inline-flex' : 'none';
    document.querySelectorAll('.my-term-btn[data-my-term]').forEach(btn => {
      const saved = isMyTerm(btn.dataset.myTerm);
      btn.classList.toggle('saved', saved);
      btn.textContent = saved ? '★ マイ登録済み' : '☆ マイ追加';
      btn.setAttribute('aria-pressed', saved ? 'true' : 'false');
    });
  }
  function toggleMyTerm(term, silent) {
    if (!term) return false;
    if (!Array.isArray(state.myTerms)) state.myTerms = [];
    const idx = state.myTerms.indexOf(term);
    let added = false;
    if (idx >= 0) {
      state.myTerms.splice(idx, 1);
      if (!silent) toast(`「${term}」をマイドパシャカイから外しました`);
    } else {
      state.myTerms.push(term);
      added = true;
      if (!silent) toast(`⭐「${term}」をマイドパシャカイに追加しました`);
    }
    saveState();
    updateMyTermBadges();
    const gv = document.getElementById('view-glossary');
    if (gv && gv.classList.contains('active') && (glossaryField === 'my' || glossarySort === 'myfirst')) {
      renderGlossary();
    }
    return added;
  }
  function addMyTermsBulk(terms) {
    if (!Array.isArray(state.myTerms)) state.myTerms = [];
    let added = 0;
    (terms || []).forEach(t => {
      if (t && !state.myTerms.includes(t)) {
        state.myTerms.push(t);
        added++;
      }
    });
    saveState();
    updateMyTermBadges();
    return added;
  }

  let activeTermAnchor = null;
  let lastPopoverCloseAt = 0;

  function closeTermPopover() {
    const pop = document.getElementById('word-popover');
    const bd = document.getElementById('word-popover-backdrop');
    const wasOpen = (pop && pop.style.display === 'block') || (bd && bd.style.display === 'block');
    if (pop) pop.style.display = 'none';
    if (bd) bd.style.display = 'none';
    activeTermAnchor = null;
    if (wasOpen) lastPopoverCloseAt = Date.now();
  }

  function showTermPopover(term, anchorEl) {
    const rawInfo = DICT[term];
    const pop = document.getElementById('word-popover');
    const bd = document.getElementById('word-popover-backdrop');
    if (!rawInfo || !pop) return;

    // 同じ用語を再タップしたら閉じる
    if (pop.style.display === 'block' && activeTermAnchor === anchorEl) {
      closeTermPopover();
      return;
    }
    activeTermAnchor = anchorEl;

    const info = typeof rawInfo === 'string'
      ? { r: '', f: '社会', d: rawInfo, unitId: '' }
      : rawInfo;
    document.getElementById('wp-word').textContent = term;
    document.getElementById('wp-kana').textContent = info.r ? `（${info.r}）` : '';
    document.getElementById('wp-pos').textContent = info.f || '社会';
    document.getElementById('wp-meaning').textContent = info.d || '';

    const myBtn = document.getElementById('wp-my-btn');
    if (myBtn) {
      myBtn.dataset.myTerm = term;
      const saved = isMyTerm(term);
      myBtn.classList.toggle('saved', saved);
      myBtn.textContent = saved ? '★ マイ登録済み' : '☆ マイドパシャカイに追加';
      myBtn.onclick = (e) => {
        e.stopPropagation();
        toggleMyTerm(term);
        const nowSaved = isMyTerm(term);
        myBtn.classList.toggle('saved', nowSaved);
        myBtn.textContent = nowSaved ? '★ マイ登録済み' : '☆ マイドパシャカイに追加';
      };
    }
    const unitBtn = document.getElementById('wp-unit-btn');
    if (unitBtn) {
      if (info.unitId && UNIT_MAP[info.unitId]) {
        unitBtn.style.display = 'inline-flex';
        unitBtn.onclick = (e) => {
          e.stopPropagation();
          closeTermPopover();
          openUnit(info.unitId, 'lesson');
        };
      } else {
        unitBtn.style.display = 'none';
      }
    }

    if (bd) bd.style.display = 'block';
    pop.style.display = 'block';
    const rect = anchorEl.getBoundingClientRect();
    const popH = pop.offsetHeight || 180;
    const popW = pop.offsetWidth || 320;
    const minTop = window.innerWidth > 640 ? 74 : 16;
    const maxTop = Math.max(minTop, window.innerHeight - popH - 16);
    const preferredTop = rect.bottom + 8 <= maxTop ? rect.bottom + 8 : Math.max(minTop, rect.top - popH - 8);
    const top = Math.min(maxTop, Math.max(minTop, preferredTop));
    const left = Math.min(Math.max(12, window.innerWidth - popW - 12), Math.max(12, rect.left));
    pop.style.top = `${top}px`;
    pop.style.left = `${left}px`;
  }

  document.addEventListener('click', (e) => {
    if (e.target.closest('#wp-close') || e.target.closest('#wp-close-footer') || e.target.id === 'word-popover-backdrop') {
      e.preventDefault();
      e.stopPropagation();
      closeTermPopover();
      return;
    }
    const tap = e.target.closest('.term-tap');
    if (tap) {
      if (Date.now() - lastPopoverCloseAt < 260) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      showTermPopover(tap.dataset.term, tap);
      return;
    }
    const pop = document.getElementById('word-popover');
    if (pop && pop.style.display === 'block' && !pop.contains(e.target)) {
      closeTermPopover();
    }
  });
  const wpBackdrop = document.getElementById('word-popover-backdrop');
  if (wpBackdrop) {
    wpBackdrop.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      closeTermPopover();
    });
  }
  const wpClose = document.getElementById('wp-close');
  if (wpClose) {
    wpClose.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      closeTermPopover();
    });
  }
  const wpCloseFooter = document.getElementById('wp-close-footer');
  if (wpCloseFooter) {
    wpCloseFooter.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      closeTermPopover();
    });
  }

  // ===== ビュー切替 =====
  function switchView(viewName) {
    closeTermPopover();
    if (window.DopashakaiVideoPlayer) window.DopashakaiVideoPlayer.pause();
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    const target = document.getElementById(`view-${viewName}`);
    if (target) target.classList.add('active');
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === viewName));
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (window.DopashakaiPresence && window.DopashakaiPresence.setPage) {
      const pKey = viewName === 'unit' && currentUnit ? currentUnit.field : viewName;
      window.DopashakaiPresence.setPage(pKey);
    }
    if (viewName === 'home') { updateHeroStats(); renderDailyCard(); renderHomeUnits(); }
    if (viewName === 'flow') { initFlowView(); }
    if (viewName === 'glossary') { initGlossaryView(); renderGlossary(); }
    if (viewName === 'exam') { renderExamGrid(); }
  }

  function updateHeroStats() {
    const clearedCnt = Object.keys(state.cleared || {}).length;
    document.getElementById('stat-cleared').textContent = `${clearedCnt}/${ALL_UNITS.length}`;
    document.getElementById('stat-combo').textContent = String(state.bestCombo || 0);
    document.getElementById('stat-score').textContent = String(state.totalScore || 0);
  }

  // ===== 今日の5問カード =====
  function getDailyTitle(streak) {
    let t = DAILY_TITLES[0];
    DAILY_TITLES.forEach(item => { if (streak >= item.min) t = item; });
    return t;
  }

  function recordUnitAttempt(unitId, ok, missedPrompt) {
    if (!unitId || !UNIT_MAP[unitId]) return;
    if (!state.unitStats || typeof state.unitStats !== 'object') state.unitStats = {};
    const s = state.unitStats[unitId] || (state.unitStats[unitId] = { attempted: 0, correct: 0, wrong: 0, missedPrompts: [], lastPlayed: 0 });
    s.attempted = (s.attempted || 0) + 1;
    if (ok) s.correct = (s.correct || 0) + 1;
    else s.wrong = (s.wrong || 0) + 1;
    s.lastPlayed = Date.now();
    if (!Array.isArray(s.missedPrompts)) s.missedPrompts = [];
    if (missedPrompt) {
      const idx = s.missedPrompts.indexOf(missedPrompt);
      if (!ok) {
        if (idx >= 0) s.missedPrompts.splice(idx, 1);
        s.missedPrompts.push(missedPrompt);
        if (s.missedPrompts.length > 30) s.missedPrompts.shift();
      } else if (idx >= 0) {
        s.missedPrompts.splice(idx, 1);
      }
    }
    saveState();
  }

  function getUnitWeaknessList(fieldFilter) {
    const f = fieldFilter || 'all';
    const stats = state.unitStats || {};
    return ALL_UNITS
      .filter(u => f === 'all' || u.field === f)
      .map(u => {
        const s = stats[u.id] || {};
        const attempted = s.attempted || 0;
        const correct = s.correct || 0;
        const wrong = s.wrong || 0;
        const missedPrompts = Array.isArray(s.missedPrompts) ? s.missedPrompts : [];
        const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : null;
        const cleared = !!(state.cleared && state.cleared[u.id]);
        const isWeak = attempted > 0 && (accuracy < 80 || missedPrompts.length > 0);
        let priority = 0;
        if (isWeak) {
          priority = (100 - accuracy) * 2 + Math.min(wrong, 20) * 3 + Math.min(missedPrompts.length, 10) * 5 + (cleared ? 0 : 12);
        } else if (attempted === 0) {
          priority = cleared ? 15 : 35;
        } else {
          priority = Math.max(5, 100 - accuracy);
        }
        return { unit: u, attempted, correct, wrong, accuracy, missedPrompts, cleared, isWeak, priority };
      })
      .sort((a, b) => b.priority - a.priority);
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
    { days: 1, icon: '🧭', name: '地図と時代の旅人', desc: '今日の5問を初クリア' },
    { days: 3, icon: '📜', name: '歴史ウォッチャー', desc: '3日連続で達成' },
    { days: 7, icon: '🌏', name: '地理・気候ナビゲーター', desc: '1週間（7日）継続達成' },
    { days: 14, icon: '⚖️', name: '公民・現代の論客', desc: '2週間（14日）継続達成' },
    { days: 30, icon: '🏯', name: '因果マスター・3分野エース', desc: '30日継続達成' },
    { days: 60, icon: '🏛️', name: '歴史と社会の鉄人', desc: '60日継続達成' },
    { days: 100, icon: '🏆', name: '中学社会レジェンド', desc: '100日継続達成' },
    { days: 365, icon: '👑', name: 'ドパシャカイ・大賢者', desc: '365日継続の頂点' }
  ];
    const unlockedCount = DAILY_TITLES_LIST.filter(t => bestStreak >= t.days).length;
    let currentTitle = { icon: "🌱", name: "社会チャレンジャー見習い" };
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

    const ranked = getUnitWeaknessList(d.field);
    const weakUnits = ranked.filter(x => x.isWeak);
    const hasAnyAttempt = ranked.some(x => x.attempted > 0);
    let weakFocusHtml = '';
    if (weakUnits.length) {
      const topWeak = weakUnits.slice(0, 3);
      weakFocusHtml = `<div class="daily-weak-box"><span class="daily-weak-label">🎯 苦手単元を重点出題中：</span><div class="daily-weak-chips">${topWeak.map(w => `<span class="daily-weak-chip">${esc(w.unit.title)}（正答率${w.accuracy}%・あと${Math.max(1, Math.ceil(3 * (w.attempted || 2) - 4 * (w.correct || 0)))}問で克服!）</span>`).join('')}</div></div>`;
    } else if (!hasAnyAttempt) {
      weakFocusHtml = `<div class="daily-weak-box is-hint">💡 演習や用語チェックを解くと苦手な単元を自動分析し、今日の5問で優先出題します！</div>`;
    } else {
      weakFocusHtml = `<div class="daily-weak-box is-good">✨ 苦手単元なし！未クリア単元・ランダム復習から5問を出題します。</div>`;
    }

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

    const showTitles = !!window.__dopaShowTitles_dopashakai;

    el.style.setProperty('--dt-accent', '#c2410c');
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
        ${[['all', '全分野'], ['geo', '🌏 地理'], ['his', '⏳ 歴史'], ['civ', '🏛️ 公民']].map(([k, lbl]) => `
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
      window.__dopaShowTitles_dopashakai = !window.__dopaShowTitles_dopashakai;
      renderDailyCard();
    });
    const timeInput = document.getElementById('daily-rem-time');
    if (timeInput) timeInput.addEventListener('change', async () => {
      d.reminderTime = timeInput.value;
      saveState();
      if (d.reminderEnabled && window.DopashakaiPWA && window.DopashakaiPWA.syncPushReminder) {
        const res = await window.DopashakaiPWA.syncPushReminder({ enabled: true, time: d.reminderTime, lastDate: d.lastDate });
        if (res && res.message) toast(res.message);
      }
      renderDailyCard();
    });
    const remBtn = document.getElementById('daily-rem-btn');
    if (remBtn) remBtn.addEventListener('click', async () => {
      const nextEnabled = !d.reminderEnabled;
      if (window.DopashakaiPWA && window.DopashakaiPWA.syncPushReminder) {
        const res = await window.DopashakaiPWA.syncPushReminder({ enabled: nextEnabled, time: d.reminderTime || '20:00', lastDate: d.lastDate });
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
      if (window.DopashakaiPWA && window.DopashakaiPWA.sendTestNotification) {
        const res = await window.DopashakaiPWA.sendTestNotification({ time: d.reminderTime || '20:00' });
        toast((res && res.message) || 'テスト通知を実行しました');
      }
    });
  }
  function startDailyChallenge() {
    const f = (state.daily && state.daily.field) || 'all';
    const ranked = getUnitWeaknessList(f);
    const weakUnits = ranked.filter(x => x.isWeak);
    const picked = [];
    const seenPrompts = new Set();

    const addQuestion = (q, unitId, isWeakFocus) => {
      if (!q || seenPrompts.has(q.prompt)) return false;
      seenPrompts.add(q.prompt);
      picked.push({ ...q, unitId, _weakFocus: !!isWeakFocus });
      return true;
    };

    if (weakUnits.length > 0) {
      // 苦手単元から最大4問を重点出題（過去に間違えた問題を最優先）
      const weakTarget = weakUnits.length >= 2 ? 4 : 3;
      const topWeak = weakUnits.slice(0, 4);
      const missedPool = [];
      const weakOtherPool = [];
      topWeak.forEach(w => {
        const missedSet = new Set(w.missedPrompts || []);
        (w.unit.drills || []).forEach(q => {
          if (missedSet.has(q.prompt)) missedPool.push({ q, unitId: w.unit.id });
          else weakOtherPool.push({ q, unitId: w.unit.id });
        });
      });
      shuffle(missedPool).forEach(item => {
        if (picked.length < weakTarget) addQuestion(item.q, item.unitId, true);
      });
      shuffle(weakOtherPool).forEach(item => {
        if (picked.length < weakTarget) addQuestion(item.q, item.unitId, true);
      });
    }

    // 残りの枠は未クリア・他単元からバランスよく補充
    const restPool = [];
    const nonWeak = ranked.filter(x => !x.isWeak);
    const primaryRest = nonWeak.length ? nonWeak : ranked;
    primaryRest.forEach(item => {
      (item.unit.drills || []).forEach(q => restPool.push({ q, unitId: item.unit.id }));
    });
    shuffle(restPool).forEach(item => {
      if (picked.length < 5) addQuestion(item.q, item.unitId, false);
    });
    // 万一5問未満なら全単元から補充
    if (picked.length < 5) {
      const allPool = [];
      ranked.forEach(item => (item.unit.drills || []).forEach(q => allPool.push({ q, unitId: item.unit.id })));
      shuffle(allPool).forEach(item => {
        if (picked.length < 5) addQuestion(item.q, item.unitId, false);
      });
    }

    const fieldLbl = f === 'all' ? '全分野ミックス' : FIELD_META[f].label;
    const focusNames = weakUnits.slice(0, 2).map(w => w.unit.title);
    drillMode = 'daily';
    drillContext = {
      title: weakUnits.length ? '🔥 今日の5問（苦手単元 重点出題）' : '🔥 今日の5問',
      badge: weakUnits.length ? `🎯 苦手重点：${focusNames.join('・')}` : `${fieldLbl}（ランダム）`
    };
    startDrillSession(shuffle(picked));
  }

  // ===== 単元一覧レンダリング =====
  function renderHomeUnits() {
    const container = document.getElementById('home-unit-sections');
    if (!container) return;
    const q = searchQuery.trim().toLowerCase();
    const filtered = ALL_UNITS.filter(u => {
      if (filterField !== 'all' && u.field !== filterField) return false;
      if (filterGrade !== 'all' && u.grade !== filterGrade) return false;
      if (q) {
        const secTxt = (u.lesson.sections || []).map(s => `${s.title} ${s.body} ${(s.keywords || []).join(' ')}`).join(' ');
        const exTxt = (u.lesson.examples || []).map(e => `${e.term} ${e.desc}`).join(' ');
        const hay = `${u.title} ${u.subtitle} ${u.unitLabel} ${u.lesson.summary} ${(u.lesson.points || []).join(' ')} ${secTxt} ${exTxt}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (!filtered.length) {
      container.innerHTML = `<div class="lesson-card" style="text-align:center;padding:32px;"><p style="margin:0;color:var(--ink-muted);font-weight:700;">該当する単元が見つかりませんでした。</p></div>`;
      return;
    }

    const groups = [
      { key: 'geo', title: '🌏 地理分野（世界地理・日本地理）', sub: '中1（世界）・中2（日本） 全8単元' },
      { key: 'his', title: '⏳ 歴史分野（原始〜現代の流れ）', sub: '中1（古代〜中世）・中2（近世〜近代）・中3（現代） 全10単元' },
      { key: 'civ', title: '🏛️ 公民分野（人権・政治・経済・国際）', sub: '中3 全6単元' }
    ];

    let html = '';
    groups.forEach(g => {
      const items = filtered.filter(u => u.field === g.key);
      if (!items.length) return;
      html += `
        <div class="grade-section section-${g.key}">
          <div class="grade-section-head">
            <h2 class="grade-heading">${g.title}</h2>
            <span class="grade-sub">${g.sub}</span>
          </div>
          <div class="unit-grid">
            ${items.map(u => {
              const cleared = !!state.cleared[u.id];
              const fm = FIELD_META[u.field];
              return `
                <article class="unit-card field-${u.field} ${cleared ? 'cleared' : ''}" data-uid="${u.id}" role="button" tabindex="0">
                  <div class="unit-card-top">
                    <span class="field-pill ${fm.badge}">${fm.icon} ${esc(u.unitLabel)}</span>
                    ${cleared ? '<span class="cleared-badge">✓ クリア済み</span>' : '<span class="video-mini-badge">🎬 動画解説あり</span>'}
                  </div>
                  <h3 class="unit-card-title">${esc(u.title)}</h3>
                  <p class="unit-card-sub">${esc(u.subtitle)}</p>
                  ${u.eraSpan ? `<div class="unit-era-pill">⏳ ${esc(u.eraSpan)}</div>` : ''}
                  ${(() => {
                    const us = (state.unitStats || {})[u.id];
                    if (!us || !us.attempted) return '';
                    const pct = Math.round((us.correct / us.attempted) * 100);
                    const cls = pct < 70 ? 'is-weak' : (pct >= 85 ? 'is-strong' : 'is-mid');
                    return `<div class="unit-acc-row"><span class="unit-acc-badge ${cls}">${pct < 70 ? '🎯 苦手' : (pct >= 85 ? '✨ 得意' : '📊 復習')} 正答率 ${pct}%（${us.attempted}問）</span></div>`;
                  })()}
                  <div class="unit-card-footer">
                    <span class="unit-meta-count">📝 演習 ${(u.drills || []).length}問ストック ・ 🔤 用語 ${(u.termChecks || u.lesson.examples || []).length}語</span>
                    <span class="unit-start-cta">学習する →</span>
                  </div>
                </article>`;
            }).join('')}
          </div>
        </div>`;
    });

    container.innerHTML = html;
    container.querySelectorAll('.unit-card').forEach(card => {
      const open = () => openUnit(card.dataset.uid, 'lesson');
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
  }

  // ===== 単元学習画面 =====
  function openUnit(unitId, initialStep) {
    const unit = UNIT_MAP[unitId];
    if (!unit) return;
    currentUnit = unit;
    drillMode = 'unit';
    drillContext = unit;
    const tabsEl = document.querySelector('.step-tabs');
    if (tabsEl) tabsEl.style.display = '';
    switchView('unit');

    document.getElementById('unit-badge-label').textContent = `${unit.unitLabel}${unit.eraSpan ? ' ・ ' + unit.eraSpan : ''}`;
    document.getElementById('unit-title-text').textContent = unit.title;

    renderLessonPanel(unit);
    setUnitStep(initialStep || 'lesson');
  }

  function isReasonQuestion(q) {
    if (!q) return false;
    if (q.tag) return true;
    const p = q.prompt || '';
    return p.includes('なぜ') || p.includes('理由') || p.includes('背景') || p.includes('目的');
  }

  function launchUnitDrill(unit, count) {
    drillMode = 'unit';
    drillContext = unit;
    unitDrillCount = count || 20;
    const st = (state.unitStats && state.unitStats[unit.id]) || {};
    const missedSet = new Set(Array.isArray(st.missedPrompts) ? st.missedPrompts : []);
    const pool = (unit.drills || []).map(q => ({ ...q, unitId: q.unitId || unit.id, _missedRetry: missedSet.has(q.prompt) }));
    const targetN = Math.min(unitDrillCount, pool.length);
    let picked = [];
    if (targetN >= pool.length) {
      picked = shuffle(pool.slice());
    } else {
      const missedPool = shuffle(pool.filter(q => q._missedRetry));
      const freshPool = pool.filter(q => !q._missedRetry);
      const maxMissed = Math.min(missedPool.length, Math.ceil(targetN * 0.5));
      for (let i = 0; i < maxMissed; i++) picked.push(missedPool[i]);
      const reasons = shuffle(freshPool.filter(q => isReasonQuestion(q) && q.type !== 'order'));
      const orders = shuffle(freshPool.filter(q => q.type === 'order'));
      const rest = shuffle(freshPool.filter(q => !isReasonQuestion(q) && q.type !== 'order'));
      if (orders.length && picked.length < targetN) picked.push(orders.shift());
      while (picked.length < Math.min(maxMissed + 3, targetN) && reasons.length) picked.push(reasons.shift());
      const remaining = shuffle([...missedPool.slice(maxMissed), ...reasons, ...orders, ...rest]);
      while (picked.length < targetN && remaining.length) picked.push(remaining.shift());
      picked = shuffle(picked);
    }
    startDrillSession(picked);
  }

  function setUnitStep(step) {
    closeTermPopover();
    currentStep = step;
    if (step !== 'lesson' && window.DopashakaiVideoPlayer) window.DopashakaiVideoPlayer.pause();
    document.querySelectorAll('.step-tab').forEach(t => t.classList.toggle('active', t.dataset.step === step));
    document.querySelectorAll('.step-panel').forEach(p => p.classList.remove('active'));
    const panel = document.getElementById(`panel-${step}`);
    if (panel) panel.classList.add('active');

    if (step === 'lesson' && currentUnit && window.DopashakaiVideoPlayer) {
      window.DopashakaiVideoPlayer.load(currentUnit, 'unit-video-slot');
    }
    if (step === 'terms' && currentUnit) startTermCheckStep(currentUnit);
    if (step === 'check' && currentUnit) startCheckStep(currentUnit);
    if (step === 'drill' && currentUnit) {
      launchUnitDrill(currentUnit, unitDrillCount);
    }
  }

  function renderDiagramCard(container, diagramId) {
    if (!container) return;
    const map = window.DOPASHAKAI_DIAGRAMS || {};
    const dg = map[diagramId];
    if (!dg) { container.style.display = 'none'; container.innerHTML = ''; return; }
    container.style.display = 'block';
    container.innerHTML = `
      <div class="dg-card">
        <div class="dg-head">
          <div class="dg-title-wrap">
            <span class="dg-badge">🎨 動く図解</span>
            <h3 class="dg-title">${esc(dg.title)}</h3>
          </div>
          <button type="button" class="dg-toggle-btn" aria-pressed="false">⏸ アニメ一時停止</button>
        </div>
        <div class="dg-stage">${dg.svg}</div>
        ${dg.caption ? `<p class="dg-caption">${annotateTerms(dg.caption)}</p>` : ''}
      </div>`;
    const btn = container.querySelector('.dg-toggle-btn');
    const card = container.querySelector('.dg-card');
    if (btn && card) {
      btn.addEventListener('click', () => {
        const paused = card.classList.toggle('dg-paused');
        btn.setAttribute('aria-pressed', paused ? 'true' : 'false');
        btn.textContent = paused ? '▶ アニメ再生' : '⏸ アニメ一時停止';
      });
    }
  }

  function renderLessonPanel(unit) {
    const L = unit.lesson;
    const bridgeEl = document.getElementById('history-flow-bridge');
    if (unit.field === 'his' && unit.flowBridge) {
      const prevU = unit.prevUnit ? UNIT_MAP[unit.prevUnit] : null;
      const nextU = unit.nextUnit ? UNIT_MAP[unit.nextUnit] : null;
      bridgeEl.style.display = 'block';
      bridgeEl.innerHTML = `
        <div class="flow-bridge-card">
          <div class="flow-bridge-head">
            <span class="flow-bridge-badge">⏳ 歴史のつながりリレー</span>
            <span class="flow-bridge-span">${esc(unit.eraSpan || '')}</span>
          </div>
          <div class="flow-bridge-grid">
            <div class="flow-bridge-box"><span class="flow-bridge-lbl">◀ 前の時代からの流れ</span>${esc(unit.flowBridge.from)}</div>
            <div class="flow-bridge-box core"><span class="flow-bridge-lbl">★ この単元の核（因果）</span>${esc(unit.flowBridge.core)}</div>
            <div class="flow-bridge-box"><span class="flow-bridge-lbl">▶ 次の時代へのバトン</span>${esc(unit.flowBridge.to)}</div>
          </div>
          <div class="flow-bridge-nav">
            ${prevU ? `<button type="button" class="flow-jump-btn" data-jump="${prevU.id}">← 前の時代：${esc(prevU.title)}</button>` : '<span></span>'}
            ${nextU ? `<button type="button" class="flow-jump-btn" data-jump="${nextU.id}">次の時代：${esc(nextU.title)} →</button>` : `<button type="button" class="flow-jump-btn" id="jump-to-civ-btn">🏛️ 現代の「公民」分野へ進む →</button>`}
          </div>
        </div>`;
      bridgeEl.querySelectorAll('[data-jump]').forEach(b => b.addEventListener('click', () => openUnit(b.dataset.jump, 'lesson')));
      const toCiv = document.getElementById('jump-to-civ-btn');
      if (toCiv) toCiv.addEventListener('click', () => openUnit('civ_g3_u1', 'lesson'));
    } else {
      bridgeEl.style.display = 'none';
      bridgeEl.innerHTML = '';
    }

    document.getElementById('lesson-summary').innerHTML = annotateTerms(L.summary);
    renderDiagramCard(document.getElementById('lesson-diagram-wrap'), unit.id);
    document.getElementById('lesson-block-heading').textContent = L.blockHeading || 'しくみ・因果関係フロー';

    document.querySelectorAll('.lesson-drawer').forEach(d => { d.open = false; });

    document.getElementById('lesson-formulas').innerHTML = (L.formulas || []).map((f, fIdx) => `
      <div class="formula-row">
        <div class="formula-label">${esc(f.label)}</div>
        <div class="formula-blocks">
          ${f.blocks.map((b, bIdx) => `<span class="block-chip role-${esc(b.role || 'cause')}" style="animation-delay:${(fIdx * 0.1 + bIdx * 0.05).toFixed(2)}s;">${esc(b.text)}</span>`).join('')}
        </div>
      </div>`).join('');

    const secWrap = document.getElementById('lesson-sections-wrap');
    const secEl = document.getElementById('lesson-sections');
    const secCount = document.getElementById('drawer-sec-count');
    if (secWrap && secEl) {
      if (Array.isArray(L.sections) && L.sections.length) {
        secWrap.style.display = 'block';
        if (secCount) secCount.textContent = `全${L.sections.length}テーマ`;
        secEl.innerHTML = L.sections.map((s, idx) => `
          <article class="lesson-sec-card">
            <div class="lesson-sec-head">
              <span class="lesson-sec-num">${idx + 1}</span>
              <h4 class="lesson-sec-title">${esc(String(s.title || "").replace(/^[①②③④⑤⑥⑦⑧⑨⑩]\s*/, ""))}</h4>
            </div>
            <p class="lesson-sec-body">${annotateTerms(s.body)}</p>
            ${Array.isArray(s.keywords) && s.keywords.length ? `
              <div class="lesson-kw-row">
                ${s.keywords.map(kw => `<span class="lesson-kw-chip">${annotateTerms(kw)}</span>`).join('')}
              </div>` : ''}
          </article>`).join('');
      } else {
        secWrap.style.display = 'none';
        secEl.innerHTML = '';
      }
    }

    document.getElementById('lesson-points').innerHTML = (L.points || []).map((p, idx) => `
      <li class="lesson-point-card" style="animation-delay:${(idx * 0.06).toFixed(2)}s;">
        <span class="lp-num">${idx + 1}</span>
        <span class="lp-txt">${annotateTerms(p)}</span>
      </li>`).join('');

    const tblWrap = document.getElementById('lesson-table-wrap');
    const tbl = document.getElementById('lesson-table');
    const tblCount = document.getElementById('drawer-tbl-count');
    if (L.table && L.table.headers && L.table.rows) {
      tblWrap.style.display = 'block';
      if (tblCount) tblCount.textContent = `${L.table.rows.length}項目`;
      tbl.innerHTML = `<thead><tr>${L.table.headers.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
        <tbody>${L.table.rows.map(r => `<tr>${r.map(c => `<td>${annotateTerms(c)}</td>`).join('')}</tr>`).join('')}</tbody>`;
    } else {
      tblWrap.style.display = 'none';
    }

    const exCount = document.getElementById('drawer-ex-count');
    if (exCount) exCount.textContent = `全${(L.examples || []).length}語`;
    const exEl = document.getElementById('lesson-examples');
    exEl.innerHTML = (L.examples || []).map(e => {
      const saved = isMyTerm(e.term);
      return `
      <div class="example-row">
        <div class="example-head-row">
          <div class="example-en" style="font-size:1.02rem;">${esc(e.term)} <span style="font-size:0.8rem;color:var(--ink-soft);font-weight:600;">（${esc(e.reading || '')}）</span></div>
          <button type="button" class="my-term-btn ${saved ? 'saved' : ''}" data-my-term="${esc(e.term)}" aria-pressed="${saved ? 'true' : 'false'}">${saved ? '★ マイ登録済み' : '☆ マイ追加'}</button>
        </div>
        <div class="example-ja">${annotateTerms(e.desc)}</div>
      </div>`;
    }).join('');
    exEl.querySelectorAll('.my-term-btn').forEach(btn => {
      btn.addEventListener('click', () => toggleMyTerm(btn.dataset.myTerm));
    });
    const toTermsBtn = document.getElementById('lesson-to-terms-btn');
    if (toTermsBtn) {
      const tcLen = (unit.termChecks || L.examples || []).length;
      toTermsBtn.textContent = `🔤 この単元の用語チェック（全${tcLen}語から1回10問ランダム）に挑戦する →`;
      toTermsBtn.onclick = () => setUnitStep('terms');
    }

    const edWrap = document.getElementById('lesson-exam-desc-wrap');
    const edEl = document.getElementById('lesson-exam-desc');
    const edCount = document.getElementById('drawer-ed-count');
    if (edWrap && edEl) {
      if (Array.isArray(L.examDesc) && L.examDesc.length) {
        edWrap.style.display = 'block';
        if (edCount) edCount.textContent = `${L.examDesc.length}問`;
        edEl.innerHTML = L.examDesc.map((d, idx) => `
          <div class="exam-desc-card">
            <div class="exam-desc-q"><span class="exam-desc-tag">記述 ${idx + 1}</span><span>${annotateTerms(d.q)}</span></div>
            <button type="button" class="exam-desc-toggle" data-ed-idx="${idx}">👁️ 模範解答・必須キーワードを見る</button>
            <div class="exam-desc-ans" id="exam-desc-ans-${idx}" style="display:none;">
              <div class="exam-desc-ans-lbl">模範解答例</div>
              <p class="exam-desc-ans-txt">${annotateTerms(d.a)}</p>
              ${Array.isArray(d.must) && d.must.length ? `
                <div class="exam-must-row">
                  <span class="exam-must-lbl">採点必須語：</span>
                  ${d.must.map(m => `<span class="exam-must-chip">${esc(m)}</span>`).join('')}
                </div>` : ''}
            </div>
          </div>`).join('');
        edEl.querySelectorAll('.exam-desc-toggle').forEach(btn => {
          btn.addEventListener('click', () => {
            const box = document.getElementById(`exam-desc-ans-${btn.dataset.edIdx}`);
            if (!box) return;
            const open = box.style.display !== 'none';
            box.style.display = open ? 'none' : 'block';
            btn.textContent = open ? '👁️ 模範解答・必須キーワードを見る' : '🙈 模範解答を隠す';
          });
        });
      } else {
        edWrap.style.display = 'none';
        edEl.innerHTML = '';
      }
    }

    const pf = L.pitfall || {};
    document.getElementById('lesson-pitfall').innerHTML = `
      <div class="pitfall-title">⚠️ テストの落とし穴</div>
      <div class="pitfall-compare">
        <div class="pitfall-bad"><strong>× よくあるミス：</strong>${esc(pf.bad || '')}</div>
        <div class="pitfall-good"><strong>○ 正しい理解：</strong>${esc(pf.good || '')}</div>
      </div>
      <p class="pitfall-note">${annotateTerms(pf.note || '')}</p>`;
  }

  // ===== STEP 2: 用語チェック ＆ 用語集・マイドパシャカイ クイズ共通ランナー =====
  let termMode = 'unit'; // 'unit' | 'glossary'
  let termCustomTitle = '';
  let termCustomSourcePool = [];
  let termSession = [];
  let termIdx = 0;
  let termCorrect = 0;
  let termCombo = 0;
  let termMissed = [];

  function buildTermCheckPool(unit) {
    if (Array.isArray(unit.termChecks) && unit.termChecks.length) return unit.termChecks;
    const exs = (unit.lesson && unit.lesson.examples) || [];
    const terms = exs.map(e => e.term);
    return exs.map((e, i) => {
      const dist = terms.filter(t => t !== e.term);
      return {
        term: e.term,
        reading: e.reading || '',
        desc: e.desc,
        choices: [e.term, ...shuffle(dist).slice(0, 3)],
        answer: e.term,
        explain: `【${e.term}${e.reading ? '（' + e.reading + '）' : ''}】${e.desc}`
      };
    });
  }

  function buildGlossaryQuizItems(items) {
    return items.map(e => {
      const sameField = GLOSSARY.filter(g => g.field === e.field && g.term !== e.term);
      const fallback = GLOSSARY.filter(g => g.term !== e.term);
      const distPool = sameField.length >= 3 ? sameField : fallback;
      const distractors = shuffle(distPool).slice(0, 3).map(g => g.term);
      return {
        term: e.term,
        reading: e.reading || '',
        desc: e.desc,
        choices: [e.term, ...distractors],
        answer: e.term,
        explain: `【${e.term}${e.reading ? '（' + e.reading + '）' : ''}】${e.desc}`
      };
    });
  }

  function launchGlossaryQuiz(items, title) {
    if (!items || !items.length) {
      toast('出題できる用語がありません');
      return;
    }
    termMode = 'glossary';
    termCustomTitle = title || '📖 用語集クイズ';
    termCustomSourcePool = buildGlossaryQuizItems(items);
    const pool = shuffle(termCustomSourcePool.slice()).slice(0, Math.min(10, termCustomSourcePool.length));
    termSession = pool;
    termIdx = 0;
    termCorrect = 0;
    termCombo = 0;
    termMissed = [];

    currentStep = 'terms';
    switchView('unit');
    const tabsEl = document.querySelector('.step-tabs');
    if (tabsEl) tabsEl.style.display = 'none';
    document.getElementById('unit-badge-label').textContent = `用語集クイズ（対象${termCustomSourcePool.length}語）`;
    document.getElementById('unit-title-text').textContent = termCustomTitle;
    document.querySelectorAll('.step-tab').forEach(t => t.classList.toggle('active', t.dataset.step === 'terms'));
    document.querySelectorAll('.step-panel').forEach(p => p.classList.remove('active'));
    document.getElementById('panel-terms').classList.add('active');
    const badge = document.getElementById('terms-pool-badge');
    if (badge) badge.textContent = `🔤 ${termCustomTitle}（対象${termCustomSourcePool.length}語 → ${pool.length}問出題）`;
    document.getElementById('terms-question-card').style.display = 'block';
    document.getElementById('terms-done-card').style.display = 'none';
    renderTermCheckQuestion();
  }

  function startTermCheckStep(unit, customPool) {
    if (!unit && termMode === 'glossary') {
      const pool = customPool
        ? customPool.slice()
        : shuffle(termCustomSourcePool.slice()).slice(0, Math.min(10, termCustomSourcePool.length));
      termSession = pool;
      termIdx = 0; termCorrect = 0; termCombo = 0; termMissed = [];
      const badge = document.getElementById('terms-pool-badge');
      if (badge) {
        badge.textContent = customPool
          ? `🔤 ${termCustomTitle}・復習モード（全${pool.length}問）`
          : `🔤 ${termCustomTitle}（対象${termCustomSourcePool.length}語 → ${pool.length}問出題）`;
      }
      document.getElementById('terms-question-card').style.display = 'block';
      document.getElementById('terms-done-card').style.display = 'none';
      renderTermCheckQuestion();
      return;
    }
    termMode = 'unit';
    const fullPool = buildTermCheckPool(unit);
    const pool = customPool ? customPool.slice() : shuffle(fullPool.slice()).slice(0, Math.min(10, fullPool.length));
    termSession = pool;
    termIdx = 0;
    termCorrect = 0;
    termCombo = 0;
    termMissed = [];
    const badge = document.getElementById('terms-pool-badge');
    if (badge) {
      badge.textContent = customPool
        ? `🔤 用語チェック・復習モード（全${pool.length}問）`
        : `🔤 用語チェック（全${fullPool.length}語ストック → 1回${pool.length}問出題）`;
    }
    const qCard = document.getElementById('terms-question-card');
    const dCard = document.getElementById('terms-done-card');
    if (qCard) qCard.style.display = 'block';
    if (dCard) dCard.style.display = 'none';
    renderTermCheckQuestion();
  }

  function renderTermCheckQuestion() {
    closeTermPopover();
    const item = termSession[termIdx];
    if (!item) return;
    document.getElementById('terms-count').textContent = `${termIdx + 1}/${termSession.length}`;
    document.getElementById('terms-combo').textContent = String(termCombo);
    document.getElementById('terms-score').textContent = String(termCorrect);
    document.getElementById('terms-progress-bar').style.width = `${(termIdx / termSession.length) * 100}%`;
    document.getElementById('terms-q-desc').textContent = item.desc;

    const hintBtn = document.getElementById('terms-hint-btn');
    const hintTxt = document.getElementById('terms-hint-txt');
    if (hintBtn && hintTxt) {
      hintTxt.style.display = 'none';
      const rd = item.reading || '';
      hintTxt.textContent = rd ? `読みのヒント：「${rd.slice(0, 2)}…」` : `最初の文字：「${item.term.slice(0, 1)}…」`;
      hintBtn.style.display = 'inline-flex';
      hintBtn.onclick = () => {
        hintTxt.style.display = 'inline-block';
        hintBtn.style.display = 'none';
      };
    }

    const fb = document.getElementById('terms-feedback');
    if (fb) fb.style.display = 'none';

    const choicesEl = document.getElementById('terms-choices');
    const cKeys = ['A', 'B', 'C', 'D'];
    choicesEl.innerHTML = shuffle(item.choices.slice()).map((c, idx) => `
      <button type="button" class="choice-btn" data-val="${esc(c)}">
        <span class="choice-key">${cKeys[idx] || (idx + 1)}</span>
        <span class="choice-text">${esc(c)}</span>
      </button>`).join('');

    choicesEl.querySelectorAll('.choice-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const ok = btn.dataset.val === item.answer;
        choicesEl.querySelectorAll('.choice-btn').forEach(b => {
          b.disabled = true;
          if (b.dataset.val === item.answer) b.classList.add('correct');
          else if (b === btn && !ok) b.classList.add('wrong');
        });
        if (termMode === 'unit' && currentUnit) {
          recordUnitAttempt(currentUnit.id, ok, null);
        }
        if (ok) {
          termCorrect++;
          termCombo++;
          triggerDopamine(termCombo);
        } else {
          termCombo = 0;
          termMissed.push(item);
          if (state.sfx && window.DopashakaiSound && window.DopashakaiSound.playWrong) window.DopashakaiSound.playWrong();
        }
        document.getElementById('terms-combo').textContent = String(termCombo);
        document.getElementById('terms-score').textContent = String(termCorrect);
        if (fb) fb.style.display = 'block';
        const v = document.getElementById('terms-verdict');
        v.textContent = ok ? '○ 正解！' : `× もう一歩！ 正解は「${item.answer}」`;
        v.className = `check-verdict ${ok ? 'ok' : 'ng'}`;
        document.getElementById('terms-explain').textContent = item.explain;
        document.getElementById('terms-next-btn').textContent = termIdx < termSession.length - 1 ? 'つぎの用語へ →' : '用語チェックの結果を見る →';
      });
    });
  }

  const termsNextBtn = document.getElementById('terms-next-btn');
  if (termsNextBtn) {
    termsNextBtn.addEventListener('click', () => {
      termIdx++;
      if (termIdx < termSession.length) {
        renderTermCheckQuestion();
      } else {
        document.getElementById('terms-progress-bar').style.width = '100%';
        document.getElementById('terms-question-card').style.display = 'none';
        document.getElementById('terms-done-card').style.display = 'block';
        const fullLen = termMode === 'glossary' ? termCustomSourcePool.length : buildTermCheckPool(currentUnit).length;
        const pct = Math.round((termCorrect / termSession.length) * 100);
        document.getElementById('terms-done-icon').textContent = pct === 100 ? '🏆' : (pct >= 80 ? '🌟' : '🔤');
        document.getElementById('terms-done-title').textContent = pct === 100 ? '用語チェック パーフェクト！' : '用語チェック完了！';
        document.getElementById('terms-done-summary').textContent = `${termSession.length}問中 ${termCorrect}問正解（正答率 ${pct}% ／ 対象${fullLen}語）`;
        const mWrap = document.getElementById('terms-missed-wrap');
        const mItems = document.getElementById('terms-missed-items');
        const mRetryBtn = document.getElementById('terms-retry-missed-btn');
        const mAddBtn = document.getElementById('terms-add-missed-btn');
        if (termMissed.length && mWrap && mItems) {
          mWrap.style.display = 'block';
          mItems.innerHTML = termMissed.map(m => {
            const saved = isMyTerm(m.term);
            return `
            <div class="missed-item">
              <div class="example-head-row">
                <div class="missed-q">${esc(m.term)}${m.reading ? '（' + esc(m.reading) + '）' : ''}</div>
                <button type="button" class="my-term-btn ${saved ? 'saved' : ''}" data-my-term="${esc(m.term)}">${saved ? '★ マイ登録済み' : '☆ マイ追加'}</button>
              </div>
              <div class="missed-a">${esc(m.desc)}</div>
            </div>`;
          }).join('');
          mItems.querySelectorAll('.my-term-btn').forEach(btn => {
            btn.addEventListener('click', () => toggleMyTerm(btn.dataset.myTerm));
          });
          if (mRetryBtn) mRetryBtn.style.display = 'inline-flex';
          if (mAddBtn) {
            mAddBtn.style.display = 'inline-flex';
            mAddBtn.onclick = () => {
              const n = addMyTermsBulk(termMissed.map(m => m.term));
              toast(n > 0 ? `⭐ ${n}語をマイドパシャカイに追加しました！` : 'すべてマイドパシャカイに登録済みです');
            };
          }
        } else {
          if (mWrap) mWrap.style.display = 'none';
          if (mRetryBtn) mRetryBtn.style.display = 'none';
          if (mAddBtn) mAddBtn.style.display = 'none';
        }
        const retryBtn = document.getElementById('terms-retry-btn');
        if (retryBtn) retryBtn.textContent = `もう1回ランダムで挑戦（対象${fullLen}語）`;
        const toCheck = document.getElementById('terms-to-check-btn');
        const toDrill = document.getElementById('terms-to-drill-btn');
        const backGl = document.getElementById('terms-back-glossary-btn');
        if (toCheck) toCheck.style.display = termMode === 'glossary' ? 'none' : 'inline-flex';
        if (toDrill) toDrill.style.display = termMode === 'glossary' ? 'none' : 'inline-flex';
        if (backGl) backGl.style.display = termMode === 'glossary' ? 'inline-flex' : 'none';
      }
    });
  }
  const termsRetryMissedBtn = document.getElementById('terms-retry-missed-btn');
  if (termsRetryMissedBtn) termsRetryMissedBtn.addEventListener('click', () => startTermCheckStep(termMode === 'glossary' ? null : currentUnit, termMissed));
  const termsRetryBtn = document.getElementById('terms-retry-btn');
  if (termsRetryBtn) termsRetryBtn.addEventListener('click', () => startTermCheckStep(termMode === 'glossary' ? null : currentUnit));
  const termsBackGlossaryBtn = document.getElementById('terms-back-glossary-btn');
  if (termsBackGlossaryBtn) termsBackGlossaryBtn.addEventListener('click', () => switchView('glossary'));
  const termsToCheckBtn = document.getElementById('terms-to-check-btn');
  if (termsToCheckBtn) termsToCheckBtn.addEventListener('click', () => setUnitStep('check'));
  const termsToDrillBtn = document.getElementById('terms-to-drill-btn');
  if (termsToDrillBtn) termsToDrillBtn.addEventListener('click', () => setUnitStep('drill'));

  // ===== STEP 3: 内容の確認 =====
  function startCheckStep(unit) {
    checkIdx = 0; checkCorrect = 0;
    document.getElementById('check-question-card').style.display = 'block';
    document.getElementById('check-done-card').style.display = 'none';
    renderCheckQuestion();
  }

  function renderCheckQuestion() {
    closeTermPopover();
    const checks = currentUnit.checks || [];
    const item = checks[checkIdx];
    if (!item) return;
    document.getElementById('check-progress-txt').textContent = `${checkIdx + 1} / ${checks.length} 問`;
    document.getElementById('check-progress-bar').style.width = `${(checkIdx / checks.length) * 100}%`;
    document.getElementById('check-q-text').innerHTML = annotateTerms(item.q);
    document.getElementById('check-feedback').style.display = 'none';

    const choicesEl = document.getElementById('check-choices');
    const cKeys = ['A', 'B', 'C', 'D', 'E'];
    choicesEl.innerHTML = shuffle(item.choices).map((c, idx) => `<button type="button" class="check-choice-btn" data-val="${esc(c)}"><span class="choice-key">${cKeys[idx] || (idx+1)}</span><span class="choice-text">${esc(c)}</span></button>`).join('');
    choicesEl.querySelectorAll('.check-choice-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const ok = btn.dataset.val === item.answer;
        choicesEl.querySelectorAll('.check-choice-btn').forEach(b => {
          b.disabled = true;
          if (b.dataset.val === item.answer) b.classList.add('correct');
          else if (b === btn && !ok) b.classList.add('wrong');
        });
        if (currentUnit) recordUnitAttempt(currentUnit.id, ok, null);
        if (ok) { checkCorrect++; triggerDopamine(checkCorrect); }
        else if (state.sfx && window.DopashakaiSound && window.DopashakaiSound.playWrong) window.DopashakaiSound.playWrong();

        const fb = document.getElementById('check-feedback');
        fb.style.display = 'block';
        const v = document.getElementById('check-verdict');
        v.textContent = ok ? '○ 正解！' : '× もう一歩！';
        v.className = `check-verdict ${ok ? 'ok' : 'ng'}`;
        document.getElementById('check-explain').innerHTML = annotateTerms(item.explain);
        document.getElementById('check-next-btn').textContent = checkIdx < checks.length - 1 ? 'つぎの確認へ →' : '結果を見る →';
      });
    });
  }

  document.getElementById('check-next-btn').addEventListener('click', () => {
    const checks = currentUnit.checks || [];
    checkIdx++;
    if (checkIdx < checks.length) renderCheckQuestion();
    else {
      document.getElementById('check-progress-bar').style.width = '100%';
      document.getElementById('check-question-card').style.display = 'none';
      document.getElementById('check-done-card').style.display = 'block';
      document.getElementById('check-done-summary').textContent = `${checks.length}問中 ${checkCorrect}問正解！このまま STEP 4 演習問題へ進もう。`;
    }
  });
  document.getElementById('check-retry-btn').addEventListener('click', () => startCheckStep(currentUnit));
  document.getElementById('check-to-drill-btn').addEventListener('click', () => setUnitStep('drill'));

  // ===== STEP 3: 演習問題（単元 / 今日の5問 / 総演習 共通） =====
  function startDrillSession(questions) {
    closeTermPopover();
    drillQuestions = questions;
    drillIdx = 0; drillScore = 0; drillCombo = 0; drillMaxCombo = 0; drillCorrect = 0; drillMissed = [];
    currentStep = 'drill';
    const unitView = document.getElementById('view-unit');
    if (unitView && !unitView.classList.contains('active')) {
      switchView('unit');
    }
    const tabsEl = document.querySelector('.step-tabs');
    if (drillMode !== 'unit') {
      if (tabsEl) tabsEl.style.display = 'none';
      document.getElementById('unit-badge-label').textContent = drillContext.badge || '総合演習';
      document.getElementById('unit-title-text').textContent = drillContext.title || '演習チャレンジ';
    } else if (tabsEl) {
      tabsEl.style.display = '';
    }
    document.querySelectorAll('.step-tab').forEach(t => t.classList.toggle('active', t.dataset.step === 'drill'));
    document.querySelectorAll('.step-panel').forEach(p => p.classList.remove('active'));
    document.getElementById('panel-drill').classList.add('active');
    renderDrillQuestion();
  }

  function renderDrillQuestion() {
    closeTermPopover();
    const q = drillQuestions[drillIdx];
    if (!q) return;
    drillAnswered = false;
    orderSelected = [];

    document.getElementById('hud-count').textContent = `${drillIdx + 1}/${drillQuestions.length}`;
    document.getElementById('hud-combo').textContent = String(drillCombo);
    document.getElementById('hud-score').textContent = String(drillScore);
    document.getElementById('quiz-progress-inner').style.width = `${(drillIdx / drillQuestions.length) * 100}%`;

    const badgeMap = { choice: '4択問題', order: '⏳ 流れ・順番並び替え', input: '✏️ 重要用語入力' };
    const weakTag = q._weakFocus ? ' ・ 🎯 苦手単元' : (q._missedRetry ? ' ・ 🔁 前回ミス復習' : '');
    document.getElementById('drill-type-badge').textContent = (badgeMap[q.type] || '4択問題') + weakTag;
    document.getElementById('drill-prompt').innerHTML = annotateTerms(q.prompt);
    const promptEl = document.getElementById('drill-prompt');
    // 単元演習モード切替バー（全20問 / サクッと5問）
    const drillPanel = document.getElementById('panel-drill');
    if (drillPanel) {
      let modeBar = document.getElementById('drill-mode-bar');
      if (drillMode === 'unit' && currentUnit) {
        if (!modeBar) {
          modeBar = document.createElement('div');
          modeBar.id = 'drill-mode-bar';
          modeBar.className = 'drill-mode-bar';
          drillPanel.insertBefore(modeBar, drillPanel.firstChild);
        }
        const totalPool = (currentUnit.drills || []).length;
        const reasonCnt = (currentUnit.drills || []).filter(isReasonQuestion).length;
        modeBar.style.display = 'flex';
        modeBar.innerHTML = `
          <div class="drill-mode-info">📚 この単元の問題ストック：全${totalPool}問（理由・背景問題 ${reasonCnt}問収録）</div>
          <div class="drill-mode-actions">
            <button type="button" class="drill-count-btn ${unitDrillCount === 20 ? 'active' : ''}" data-cnt="20">ランダム20問</button>
            <button type="button" class="drill-count-btn ${unitDrillCount === 10 ? 'active' : ''}" data-cnt="10">サクッと10問</button>
            <button type="button" class="drill-count-btn ${unitDrillCount >= totalPool ? 'active' : ''}" data-cnt="${totalPool}">全${totalPool}問に挑戦</button>
          </div>
        `;
        modeBar.querySelectorAll('.drill-count-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const c = parseInt(btn.dataset.cnt, 10) || totalPool;
            launchUnitDrill(currentUnit, c);
          });
        });
      } else if (modeBar) {
        modeBar.style.display = 'none';
      }
    }

    // 理由・背景・因果バッジ表示
    const qCardEl = promptEl ? promptEl.closest('.question-card') : null;
    if (qCardEl) {
      let rBadge = qCardEl.querySelector('.reason-badge');
      if (isReasonQuestion(q)) {
        if (!rBadge) {
          rBadge = document.createElement('div');
          rBadge.className = 'reason-badge';
          promptEl.parentNode.insertBefore(rBadge, promptEl);
        }
        rBadge.textContent = q.tag ? `💡 ${q.tag}を問う問題` : '💡 理由・背景を問う問題';
        rBadge.style.display = 'inline-flex';
      } else if (rBadge) {
        rBadge.style.display = 'none';
      }
    }

    const cBox = document.getElementById('drill-choices');
    const oBox = document.getElementById('drill-order-box');
    const iBox = document.getElementById('drill-input-box');
    const eCard = document.getElementById('explain-card');
    cBox.style.display = 'none'; oBox.style.display = 'none'; iBox.style.display = 'none';
    eCard.classList.remove('show');

    if (q.type === 'choice') {
      cBox.style.display = 'grid';
      const dKeys = ['A', 'B', 'C', 'D', 'E'];
      cBox.innerHTML = shuffle(q.choices).map((ch, idx) => `<button type="button" class="choice-btn" data-val="${esc(ch)}"><span class="choice-key">${dKeys[idx] || (idx+1)}</span><span class="choice-text">${esc(ch)}</span></button>`).join('');
      cBox.querySelectorAll('.choice-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          if (drillAnswered) return;
          const ok = btn.dataset.val === q.answer;
          cBox.querySelectorAll('.choice-btn').forEach(b => {
            b.disabled = true;
            if (b.dataset.val === q.answer) b.classList.add('correct');
            else if (b === btn && !ok) b.classList.add('wrong');
          });
          finishDrillQuestion(ok, q);
        });
      });
    } else if (q.type === 'order') {
      oBox.style.display = 'block';
      const bank = shuffle(q.words.map((w, i) => ({ id: i, text: w })));
      renderOrderZones(bank, q);
    } else if (q.type === 'input') {
      iBox.style.display = 'block';
      const field = document.getElementById('drill-input-field');
      field.value = '';
      field.disabled = false;
      document.getElementById('drill-input-hint').textContent = '';
      setTimeout(() => field.focus(), 50);
    }
  }

  function getOrderInstruction(q) {
    const p = (q && q.prompt) ? q.prompt : '';
    // 地理の具体的な並べ替え基準
    if (p.includes('時刻が早い順') || p.includes('東（時刻')) return '下のタイルを「時刻が早い順（東 → 西）」にタップしよう';
    if (p.includes('面積が大きい順')) return '下のタイルを「面積が大きい順」にタップしよう';
    if (p.includes('赤道') && p.includes('北極')) return '下のタイルを「赤道から北極へ向かう順（低緯度 → 高緯度）」にタップしよう';
    if (p.includes('年間降水量が少ない')) return '下のタイルを「年間降水量が少ない順（乾燥 → 多雨）」にタップしよう';
    if (p.includes('総人口が多い順')) return '下のタイルを「総人口が多い順」にタップしよう';
    if (p.includes('北→東→南→西') || p.includes('時計回り')) return '下のタイルを「北 → 東 → 南 → 西（時計回り）の順」にタップしよう';
    if (p.includes('就業人口の割合が多い順')) return '下のタイルを「就業人口の割合が多い順」にタップしよう';
    if (p.includes('工業製品出荷額が大きい順')) return '下のタイルを「工業製品出荷額が大きい順」にタップしよう';
    if (p.includes('実際の距離が短い順')) return '下のタイルを「実際の距離が短い順」にタップしよう';
    // 公民の手続き・経済波及の流れ
    if (p.includes('法律案') || p.includes('解散から') || p.includes('刑事事件') || p.includes('金融緩和') || p.includes('予算が編成')) {
      return '下のタイルを「手続き・流れが進む順番」にタップしよう';
    }
    // 歴史の出来事・時代・因果・国際史（デフォルトで「出来事が起きた順番に」）
    if (p.includes('古い順') || p.includes('起きた順') || p.includes('時代') || p.includes('出来事') || p.includes('歴史') || p.includes('歩み') || p.includes('因果') || p.includes('流れ')) {
      return '下のタイルを「出来事が起きた順番（古い順）」にタップしよう';
    }
    return '下のタイルを「出来事が起きた順番」にタップしよう';
  }

  function renderOrderZones(bank, q) {
    const ansZone = document.getElementById('order-answer-zone');
    const bankZone = document.getElementById('order-bank-zone');
    const guideText = getOrderInstruction(q);
    let guideBanner = document.getElementById('order-guide-banner');
    const oBox = document.getElementById('drill-order-box');
    if (oBox && !guideBanner) {
      guideBanner = document.createElement('div');
      guideBanner.id = 'order-guide-banner';
      guideBanner.className = 'order-guide-banner';
      oBox.insertBefore(guideBanner, oBox.firstChild);
    }
    if (guideBanner) guideBanner.textContent = `🧭 ${guideText}`;

    ansZone.innerHTML = orderSelected.length
      ? orderSelected.map((item, idx) => `${idx > 0 ? '<span class="order-arrow" aria-hidden="true">→</span>' : ''}<button type="button" class="order-tile selected" data-oidx="${idx}">${idx + 1}. ${esc(item.text)}</button>`).join('')
      : `<span style="color:var(--ink-soft);font-size:0.9rem;font-weight:800;">${esc(guideText)}</span>`;

    const usedIds = new Set(orderSelected.map(x => x.id));
    bankZone.innerHTML = bank.map(item => `
      <button type="button" class="order-tile ${usedIds.has(item.id) ? 'used' : ''}" data-bid="${item.id}" ${usedIds.has(item.id) ? 'disabled' : ''}>${esc(item.text)}</button>
    `).join('');

    ansZone.querySelectorAll('.order-tile').forEach(b => b.addEventListener('click', () => {
      if (drillAnswered) return;
      orderSelected.splice(Number(b.dataset.oidx), 1);
      renderOrderZones(bank, q);
    }));
    bankZone.querySelectorAll('.order-tile:not([disabled])').forEach(b => b.addEventListener('click', () => {
      if (drillAnswered) return;
      const found = bank.find(x => x.id === Number(b.dataset.bid));
      if (found) { orderSelected.push(found); renderOrderZones(bank, q); }
    }));

    document.getElementById('order-clear-btn').onclick = () => {
      if (drillAnswered) return;
      orderSelected = []; renderOrderZones(bank, q);
    };
    const clearBtn = document.getElementById('order-clear-btn');
    const submitBtn = document.getElementById('order-submit-btn');
    if (clearBtn) clearBtn.disabled = false;
    if (submitBtn) submitBtn.disabled = false;
    ansZone.classList.remove('order-zone-ok', 'order-zone-ng');
    submitBtn.onclick = () => {
      if (drillAnswered || orderSelected.length < q.words.length) {
        if (!drillAnswered) toast('すべてのタイルを並べてから解答してください');
        return;
      }
      const joined = orderSelected.map(x => x.text).join(q.joiner || ' → ');
      const ok = joined === q.answer;
      ansZone.classList.add(ok ? 'order-zone-ok' : 'order-zone-ng');
      if (clearBtn) clearBtn.disabled = true;
      if (submitBtn) submitBtn.disabled = true;
      finishDrillQuestion(ok, q);
    };
  }

  document.getElementById('drill-input-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (drillAnswered) return;
    const q = drillQuestions[drillIdx];
    const val = document.getElementById('drill-input-field').value.trim();
    if (!val) return;
    const norm = (s) => s.replace(/\s+/g, '').toLowerCase();
    const candidates = [q.answer, ...(q.altAnswers || [])].map(norm);
    const ok = candidates.includes(norm(val));
    document.getElementById('drill-input-field').disabled = true;
    finishDrillQuestion(ok, q);
  });
  document.getElementById('drill-hint-btn').addEventListener('click', () => {
    const q = drillQuestions[drillIdx];
    document.getElementById('drill-input-hint').textContent = `💡 ヒント：${q.hint || q.answer[0] + '…'}`;
  });
  document.getElementById('drill-giveup-btn').addEventListener('click', () => {
    if (drillAnswered) return;
    const q = drillQuestions[drillIdx];
    document.getElementById('drill-input-field').disabled = true;
    finishDrillQuestion(false, q);
  });

  function finishDrillQuestion(ok, q) {
    drillAnswered = true;
    const trackedUid = q.unitId || (drillMode === 'unit' && currentUnit ? currentUnit.id : '');
    if (trackedUid) recordUnitAttempt(trackedUid, ok, q.prompt);
    if (ok) {
      drillCorrect++;
      drillCombo++;
      if (drillCombo > drillMaxCombo) drillMaxCombo = drillCombo;
      drillScore += 100 + (drillCombo - 1) * 20;
      triggerDopamine(drillCombo);
    } else {
      drillCombo = 0;
      drillMissed.push(q);
      if (state.sfx && window.DopashakaiSound && window.DopashakaiSound.playWrong) window.DopashakaiSound.playWrong();
    }
    document.getElementById('hud-combo').textContent = String(drillCombo);
    document.getElementById('hud-score').textContent = String(drillScore);

    const eCard = document.getElementById('explain-card');
    const v = document.getElementById('explain-verdict');
    v.textContent = ok ? '🎉 正解！' : '惜しい！ポイント確認';
    v.className = `explain-verdict ${ok ? 'ok' : 'ng'}`;
    document.getElementById('explain-answer-box').textContent = `正解：${q.answer}`;
    document.getElementById('explain-text').innerHTML = annotateTerms(q.explain || '');

    const revBox = document.getElementById('explain-review-box');
    const refUnit = q.unitId && UNIT_MAP[q.unitId];
    if (!ok && refUnit && drillMode !== 'unit') {
      revBox.style.display = 'block';
      revBox.innerHTML = `関連単元を復習しよう：<button type="button" class="flow-jump-btn" id="rev-jump-btn">${esc(refUnit.unitLabel)}「${esc(refUnit.title)}」へ ↗</button>`;
      document.getElementById('rev-jump-btn').addEventListener('click', () => openUnit(refUnit.id, 'lesson'));
    } else {
      revBox.style.display = 'none';
    }
    document.getElementById('next-q-btn').textContent = drillIdx < drillQuestions.length - 1 ? 'つぎの問題へ →' : '結果を見る →';
    eCard.classList.add('show');
  }

  document.getElementById('next-q-btn').addEventListener('click', () => {
    drillIdx++;
    if (drillIdx < drillQuestions.length) renderDrillQuestion();
    else showResultView();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const pop = document.getElementById('word-popover');
      if (pop && pop.style.display === 'block') {
        e.preventDefault();
        closeTermPopover();
        return;
      }
      const tm = document.getElementById('teacher-modal');
      if (tm && tm.classList.contains('open')) {
        e.preventDefault();
        tm.classList.remove('open');
        return;
      }
    }
    if (e.key === 'Enter') {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      const unitView = document.getElementById('view-unit');
      if (!unitView || !unitView.classList.contains('active')) return;
      if (currentStep === 'drill' && drillAnswered) {
        e.preventDefault();
        document.getElementById('next-q-btn').click();
      } else if (currentStep === 'terms') {
        const fb = document.getElementById('terms-feedback');
        if (fb && fb.style.display !== 'none') {
          e.preventDefault();
          const nb = document.getElementById('terms-next-btn');
          if (nb) nb.click();
        }
      } else if (currentStep === 'check') {
        const fb = document.getElementById('check-feedback');
        if (fb && fb.style.display !== 'none') {
          e.preventDefault();
          const nb = document.getElementById('check-next-btn');
          if (nb) nb.click();
        }
      }
    }
  });

  // ===== リザルト画面 =====
  function showResultView() {
    const total = drillQuestions.length || 1;
    const acc = Math.round((drillCorrect / total) * 100);
    const rank = acc === 100 ? 'S' : acc >= 80 ? 'A' : acc >= 60 ? 'B' : 'C';

    state.totalScore = (state.totalScore || 0) + drillScore;
    if (drillMaxCombo > (state.bestCombo || 0)) state.bestCombo = drillMaxCombo;

    if (drillMode === 'unit' && currentUnit && acc >= 60) {
      state.cleared[currentUnit.id] = true;
    }

    const dailyBanner = document.getElementById('result-daily-banner');
    if (drillMode === 'daily') {
      const today = todayKey();
      const d = state.daily;
      if (d.lastDate !== today) {
        d.streak = (d.lastDate && daysDiff(d.lastDate, today) <= 1) ? d.streak + 1 : 1;
        if (d.streak > (d.maxStreak || 0)) d.maxStreak = d.streak;
        d.lastDate = today;
      }
      const titleObj = getDailyTitle(d.streak);
      dailyBanner.style.display = 'block';
      dailyBanner.innerHTML = `🔥 <strong>今日の5問クリア！</strong> 連続記録 <strong>${d.streak}日目</strong>（称号：${titleObj.icon} ${titleObj.name}）`;
    } else {
      dailyBanner.style.display = 'none';
    }
    saveState();

    switchView('result');
    document.getElementById('res-rank').textContent = rank;
    document.getElementById('res-heading').textContent = acc >= 80 ? 'すばらしい！演習クリア！' : 'おつかれさま！復習で定着させよう';
    document.getElementById('res-score').textContent = String(drillScore);
    document.getElementById('res-acc').textContent = `${acc}%`;
    document.getElementById('res-combo').textContent = `${drillMaxCombo} COMBO`;

    const retryMissed = document.getElementById('retry-missed-btn');
    retryMissed.style.display = drillMissed.length ? 'inline-flex' : 'none';
    retryMissed.onclick = () => startDrillSession(shuffle(drillMissed));

    const nextUnitBtn = document.getElementById('next-unit-btn');
    if (drillMode === 'unit' && currentUnit) {
      const idx = ALL_UNITS.findIndex(u => u.id === currentUnit.id);
      const nextU = idx >= 0 && idx < ALL_UNITS.length - 1 ? ALL_UNITS[idx + 1] : null;
      if (nextU) {
        nextUnitBtn.style.display = 'inline-flex';
        nextUnitBtn.textContent = `次の単元「${nextU.title}」へ →`;
        nextUnitBtn.onclick = () => openUnit(nextU.id, 'lesson');
      } else nextUnitBtn.style.display = 'none';
    } else nextUnitBtn.style.display = 'none';

    document.getElementById('retry-drill-btn').onclick = () => {
      if (drillMode === 'unit' && currentUnit) openUnit(currentUnit.id, 'drill');
      else if (drillMode === 'daily') startDailyChallenge();
      else startDrillSession(shuffle(drillQuestions));
    };

    const mWrap = document.getElementById('missed-list-wrap');
    const mItems = document.getElementById('missed-items');
    if (drillMissed.length) {
      mWrap.style.display = 'block';
      mItems.innerHTML = drillMissed.map(m => `
        <div class="missed-item">
          <div style="font-weight:800;font-size:0.88rem;">${esc(m.prompt)}</div>
          <div style="color:#059669;font-weight:800;font-size:0.84rem;margin-top:3px;">正解：${esc(m.answer)}</div>
          <div style="color:var(--ink-muted);font-size:0.8rem;margin-top:2px;">${esc(m.explain)}</div>
        </div>`).join('');
    } else mWrap.style.display = 'none';

    if (acc >= 80) spawnConfetti(60);
  }

  // ===== 歴史の流れマップ =====
  let flowInitialized = false;
  function initFlowView() {
    const flowData = window.DopashakaiFlow;
    if (!flowData) return;
    if (window.DopashakaiVideoPlayer) {
      window.DopashakaiVideoPlayer.load(flowData.guideUnit, 'flow-video-slot');
    }
    renderDiagramCard(document.getElementById('flow-diagram-slot'), 'his_flow_guide');
    if (flowInitialized) return;
    flowInitialized = true;

    // 時代リレー年表
    const relayEl = document.getElementById('era-relay-list');
    relayEl.innerHTML = flowData.eraRelay.map((item, idx) => `
      <div class="era-relay-card">
        <div class="era-relay-top">
          <span class="era-step-badge">STAGE ${item.step} ・ ${esc(item.stage)}（${esc(item.span)}）</span>
          <span class="era-leader-chip">政治の主役：${esc(item.leader)}</span>
        </div>
        <h3 class="era-relay-title">${esc(item.era)}</h3>
        <p class="era-relay-desc">${annotateTerms(item.summary)}</p>
        <button type="button" class="flow-jump-btn" data-fjump="${item.unitId}">📖 この単元の解説動画＆演習へ →</button>
      </div>
      ${idx < flowData.eraRelay.length - 1 ? `<div class="era-relay-arrow">⬇️ <span>【次の時代への転換点】${esc(item.triggerToNext)}</span></div>` : ''}
    `).join('');
    relayEl.querySelectorAll('[data-fjump]').forEach(b => b.addEventListener('click', () => openUnit(b.dataset.fjump, 'lesson')));

    // 文化史・年号表
    document.getElementById('culture-tbody').innerHTML = flowData.cultureTable.map(r => `
      <tr><td><strong>${esc(r.era)}</strong></td><td>${esc(r.name)}</td><td>${esc(r.feature)}</td><td>${esc(r.works)}</td></tr>
    `).join('');
    document.getElementById('keyyears-tbody').innerHTML = flowData.keyYearsTable.map(r => `
      <tr><td><strong>${esc(r.year)}</strong></td><td>${esc(r.event)}</td><td>${esc(r.link)}</td></tr>
    `).join('');

    // サブタブ切替
    document.querySelectorAll('[data-ftab]').forEach(btn => btn.addEventListener('click', () => {
      document.querySelectorAll('[data-ftab]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const tab = btn.dataset.ftab;
      document.getElementById('flow-panel-relay').style.display = tab === 'relay' ? 'block' : 'none';
      document.getElementById('flow-panel-quiz').style.display = tab === 'quiz' ? 'block' : 'none';
      document.getElementById('flow-panel-tables').style.display = tab === 'tables' ? 'block' : 'none';
      if (tab === 'quiz') startFlowQuiz();
    }));

    document.getElementById('fq-restart-btn').addEventListener('click', startFlowQuiz);
  }

  function startFlowQuiz() {
    fqQuestions = shuffle(window.DopashakaiFlow.flowQuizzes || []).slice(0, 10);
    fqIdx = 0; fqScore = 0;
    document.getElementById('fq-body').style.display = 'block';
    document.getElementById('fq-done').style.display = 'none';
    renderFlowQuizQ();
  }

  function renderFlowQuizQ() {
    closeTermPopover();
    const q = fqQuestions[fqIdx];
    if (!q) return;
    document.getElementById('fq-count').textContent = `${fqIdx + 1}/${fqQuestions.length}`;
    document.getElementById('fq-score').textContent = String(fqScore);
    document.getElementById('fq-question').textContent = q.question;
    document.getElementById('fq-feedback').style.display = 'none';

    const cEl = document.getElementById('fq-choices');
    const fKeys = ['A', 'B', 'C', 'D', 'E'];
    cEl.innerHTML = shuffle(q.choices).map((c, idx) => `<button type="button" class="choice-btn" data-val="${esc(c)}"><span class="choice-key">${fKeys[idx] || (idx+1)}</span><span class="choice-text">${esc(c)}</span></button>`).join('');
    cEl.querySelectorAll('.choice-btn').forEach(btn => btn.addEventListener('click', () => {
      const ok = btn.dataset.val === q.answer;
      cEl.querySelectorAll('.choice-btn').forEach(b => {
        b.disabled = true;
        if (b.dataset.val === q.answer) b.classList.add('correct');
        else if (b === btn && !ok) b.classList.add('wrong');
      });
      if (ok) { fqScore++; triggerDopamine(fqScore); }
      document.getElementById('fq-score').textContent = String(fqScore);
      const fb = document.getElementById('fq-feedback');
      fb.style.display = 'block';
      const v = document.getElementById('fq-verdict');
      v.textContent = ok ? '○ 正解！流れがつながってます！' : '× 因果関係を確認しよう';
      v.className = `check-verdict ${ok ? 'ok' : 'ng'}`;
      document.getElementById('fq-explain').textContent = q.explain;
      document.getElementById('fq-next-btn').textContent = fqIdx < fqQuestions.length - 1 ? 'つぎの問題へ →' : '結果を見る →';
    }));
  }
  document.getElementById('fq-next-btn').addEventListener('click', () => {
    fqIdx++;
    if (fqIdx < fqQuestions.length) renderFlowQuizQ();
    else {
      document.getElementById('fq-body').style.display = 'none';
      document.getElementById('fq-done').style.display = 'block';
      document.getElementById('fq-done-sub').textContent = `${fqQuestions.length}問中 ${fqScore}問正解！`;
    }
  });

  // ===== 用語集 ＆ マイドパシャカイ =====
  let glossaryInitialized = false;
  let glossaryField = 'all'; // 'all' | 'geo' | 'his' | 'civ' | 'my'
  let glossaryGrade = 'all'; // 'all' | 'g1' | 'g2' | 'g3'
  let glossarySearch = '';
  let glossarySort = 'unit'; // 'unit' | 'kana' | 'myfirst'
  let glossaryRedSheet = false;
  let lastFilteredGlossary = [];

  function normalizeKana(str) {
    return String(str || '').toLowerCase().replace(/[\u30a1-\u30f6]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0x60));
  }

  function initGlossaryView() {
    if (glossaryInitialized) return;
    glossaryInitialized = true;
    const totalEl = document.getElementById('glossary-total-count');
    if (totalEl) totalEl.textContent = String(GLOSSARY.length);

    const searchInput = document.getElementById('glossary-search');
    const clearBtn = document.getElementById('glossary-search-clear');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        glossarySearch = e.target.value;
        if (clearBtn) clearBtn.style.display = glossarySearch ? 'inline-flex' : 'none';
        renderGlossary();
      });
    }
    if (clearBtn && searchInput) {
      clearBtn.addEventListener('click', () => {
        glossarySearch = '';
        searchInput.value = '';
        clearBtn.style.display = 'none';
        renderGlossary();
        searchInput.focus();
      });
    }
    document.querySelectorAll('.gl-field-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        glossaryField = btn.dataset.gfield;
        document.querySelectorAll('.gl-field-btn').forEach(b => b.classList.toggle('active', b === btn));
        renderGlossary();
      });
    });
    document.querySelectorAll('.gl-grade-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        glossaryGrade = btn.dataset.ggrade;
        document.querySelectorAll('.gl-grade-btn').forEach(b => b.classList.toggle('active', b === btn));
        renderGlossary();
      });
    });
    const sortSel = document.getElementById('glossary-sort');
    if (sortSel) {
      sortSel.addEventListener('change', () => {
        glossarySort = sortSel.value;
        renderGlossary();
      });
    }
    const redBtn = document.getElementById('glossary-redsheet-btn');
    if (redBtn) {
      redBtn.addEventListener('click', () => {
        glossaryRedSheet = !glossaryRedSheet;
        redBtn.classList.toggle('active', glossaryRedSheet);
        redBtn.setAttribute('aria-pressed', glossaryRedSheet ? 'true' : 'false');
        redBtn.textContent = glossaryRedSheet ? '🔴 暗記モード ON（解説を隠中）' : '🔴 解説を隠す（暗記モード）';
        const hint = document.getElementById('glossary-redsheet-hint');
        if (hint) hint.style.display = glossaryRedSheet ? 'inline' : 'none';
        renderGlossary();
      });
    }
    const myQuizBtn = document.getElementById('glossary-my-quiz-btn');
    if (myQuizBtn) {
      myQuizBtn.addEventListener('click', () => {
        const myItems = GLOSSARY.filter(g => isMyTerm(g.term));
        if (!myItems.length) {
          toast('まずは用語の「☆ マイ追加」でマイドパシャカイに登録しよう！');
          return;
        }
        launchGlossaryQuiz(myItems, '⭐ マイドパシャカイ クイズ');
      });
    }
    const filteredQuizBtn = document.getElementById('glossary-filtered-quiz-btn');
    if (filteredQuizBtn) {
      filteredQuizBtn.addEventListener('click', () => {
        if (!lastFilteredGlossary.length) {
          toast('表示中の用語がありません');
          return;
        }
        const label = glossaryField === 'my' ? '⭐ マイドパシャカイ クイズ' : '📖 用語集 ランダム10問クイズ';
        launchGlossaryQuiz(lastFilteredGlossary, label);
      });
    }
    const clearMyBtn = document.getElementById('glossary-clear-my-btn');
    if (clearMyBtn) {
      clearMyBtn.addEventListener('click', () => {
        if (!(state.myTerms || []).length) return;
        if (!window.confirm(`マイドパシャカイに登録された ${state.myTerms.length}語 をすべて解除しますか？`)) return;
        state.myTerms = [];
        saveState();
        updateMyTermBadges();
        toast('マイドパシャカイをクリアしました');
        renderGlossary();
      });
    }
  }

  function renderGlossary() {
    updateMyTermBadges();
    const listEl = document.getElementById('glossary-list');
    const metaEl = document.getElementById('glossary-result-meta');
    if (!listEl) return;

    const qNorm = normalizeKana(glossarySearch.trim());
    let items = GLOSSARY.filter(item => {
      if (glossaryField === 'my') {
        if (!isMyTerm(item.term)) return false;
      } else if (glossaryField !== 'all' && item.field !== glossaryField) {
        return false;
      }
      if (glossaryGrade !== 'all' && item.grade !== glossaryGrade) return false;
      if (qNorm) {
        const hay = normalizeKana(`${item.term} ${item.reading} ${item.desc} ${item.unitTitle} ${item.fieldLabel}`);
        if (!hay.includes(qNorm)) return false;
      }
      return true;
    });

    if (glossarySort === 'kana') {
      items = items.slice().sort((a, b) => (a.reading || a.term).localeCompare(b.reading || b.term, 'ja'));
    } else if (glossarySort === 'myfirst') {
      items = items.slice().sort((a, b) => {
        const am = isMyTerm(a.term) ? 0 : 1;
        const bm = isMyTerm(b.term) ? 0 : 1;
        if (am !== bm) return am - bm;
        return a.id.localeCompare(b.id);
      });
    }

    lastFilteredGlossary = items;
    if (metaEl) {
      const fText = glossaryField === 'my' ? '⭐ マイドパシャカイ' : (glossaryField === 'all' ? '全分野' : FIELD_META[glossaryField].label);
      metaEl.textContent = `${fText}：${items.length}語を表示中（全${GLOSSARY.length}語収録）`;
    }

    if (!items.length) {
      listEl.innerHTML = glossaryField === 'my'
        ? `<div class="glossary-empty">
             <div style="font-size:2rem;margin-bottom:8px;">⭐</div>
             <h3>マイドパシャカイはまだ空です</h3>
             <p>用語集や単元の解説で「☆ マイ追加」ボタンを押すと、自分専用の暗記リストに登録されます。</p>
             <button type="button" id="gl-empty-all-btn" class="btn-primary">すべての用語（${GLOSSARY.length}語）を見る</button>
           </div>`
        : `<div class="glossary-empty">
             <div style="font-size:2rem;margin-bottom:8px;">🔍</div>
             <h3>条件に合う用語が見つかりませんでした</h3>
             <p>キーワードや分野・学年フィルタを変更してみてください。</p>
           </div>`;
      const allBtn = document.getElementById('gl-empty-all-btn');
      if (allBtn) {
        allBtn.addEventListener('click', () => {
          glossaryField = 'all';
          document.querySelectorAll('.gl-field-btn').forEach(b => b.classList.toggle('active', b.dataset.gfield === 'all'));
          renderGlossary();
        });
      }
      return;
    }

    const gradeShort = { g1: '中1', g2: '中2', g3: '中3' };
    listEl.innerHTML = items.map(item => {
      const saved = isMyTerm(item.term);
      const fm = FIELD_META[item.field] || { icon: '📘', label: '社会', badge: 'geo' };
      return `
        <article class="glossary-card ${saved ? 'is-my' : ''}">
          <div class="gl-card-top">
            <div class="gl-badges">
              <span class="gl-field-badge gl-${item.field}">${fm.icon} ${esc(item.fieldLabel)}</span>
              <span class="gl-grade-badge">${gradeShort[item.grade] || ''}</span>
            </div>
            <button type="button" class="my-term-btn ${saved ? 'saved' : ''}" data-my-term="${esc(item.term)}" aria-pressed="${saved ? 'true' : 'false'}">${saved ? '★ マイ登録済み' : '☆ マイ追加'}</button>
          </div>
          <div class="gl-term-head">
            <h3 class="gl-term">${esc(item.term)}</h3>
            <span class="gl-reading">${esc(item.reading)}</span>
          </div>
          <p class="gl-desc ${glossaryRedSheet ? 'redsheet-mask' : ''}" ${glossaryRedSheet ? 'title="タップで解説を表示"' : ''}>${esc(item.desc)}</p>
          <div class="gl-card-foot">
            <span class="gl-unit-name">${esc(item.unitTitle || '')}</span>
            ${item.unitId && UNIT_MAP[item.unitId] ? `<button type="button" class="gl-jump-btn" data-gl-unit="${esc(item.unitId)}">単元へ →</button>` : ''}
          </div>
        </article>`;
    }).join('');

    listEl.querySelectorAll('.my-term-btn').forEach(btn => {
      btn.addEventListener('click', () => toggleMyTerm(btn.dataset.myTerm));
    });
    listEl.querySelectorAll('.gl-jump-btn').forEach(btn => {
      btn.addEventListener('click', () => openUnit(btn.dataset.glUnit, 'lesson'));
    });
    if (glossaryRedSheet) {
      listEl.querySelectorAll('.gl-desc.redsheet-mask').forEach(p => {
        p.addEventListener('click', () => p.classList.toggle('revealed'));
      });
    }
  }

  // ===== 苦手単元優先の演習問題ビルダー =====
  function buildWeakPriorityExam(fieldKey, count, weakOnly) {
    const EX = window.DopashakaiExam || {};
    const scopeField = fieldKey === 'weak' ? 'all' : fieldKey;
    const ranked = getUnitWeaknessList(scopeField);
    const weakEntries = ranked.filter(r => r.isWeak);
    const picked = [];
    const used = new Set();

    function pushFromUnit(entry, isWeakFlag) {
      const missedSet = new Set(entry.missedPrompts || []);
      const drills = (entry.unit.drills || []).filter(q => q && q.prompt && !used.has(q.prompt));
      if (!drills.length) return false;
      const missedFirst = shuffle(drills.filter(q => missedSet.has(q.prompt)));
      const rest = shuffle(drills.filter(q => !missedSet.has(q.prompt)));
      const chosen = missedFirst[0] || rest[0];
      if (!chosen) return false;
      used.add(chosen.prompt);
      picked.push({ ...chosen, unitId: entry.unit.id, _weakFocus: !!isWeakFlag, _missedRetry: missedSet.has(chosen.prompt) });
      return true;
    }

    if (weakEntries.length > 0) {
      const weakTarget = weakOnly ? count : Math.min(count, Math.max(1, Math.round(count * 0.65)));
      const topWeak = weakEntries.slice(0, Math.min(weakEntries.length, 6));
      let guard = 0;
      while (picked.length < weakTarget && guard < count * 4) {
        const entry = topWeak[guard % topWeak.length];
        pushFromUnit(entry, true);
        guard++;
      }
    }

    const baseExamPool = shuffle((EX[scopeField] || EX.all || []).slice());
    for (const q of baseExamPool) {
      if (picked.length >= count) break;
      if (!q || !q.prompt || used.has(q.prompt)) continue;
      used.add(q.prompt);
      picked.push({ ...q });
    }

    if (picked.length < count) {
      const fallbackEntries = shuffle(ranked.slice());
      let guard = 0;
      while (picked.length < count && fallbackEntries.length && guard < count * 4) {
        pushFromUnit(fallbackEntries[guard % fallbackEntries.length], false);
        guard++;
      }
    }
    return { questions: shuffle(picked), weakCount: picked.filter(q => q._weakFocus).length, weakUnits: weakEntries };
  }

  // ===== 総演習問題グリッド =====
  function renderExamGrid() {
    const grid = document.getElementById('exam-grid');
    if (!grid) return;
    const EX = window.DopashakaiExam || {};
    const allWeak = getUnitWeaknessList('all').filter(r => r.isWeak);
    const weakTopChips = allWeak.slice(0, 3).map(r => `${esc(r.unit.title)}（${r.accuracy}%）`).join('・');
    const weakCardHtml = `
      <div class="stage-card" style="border:2px solid #f43f5e;background:linear-gradient(180deg,#fff1f2 0%,#ffffff 100%);">
        <span class="q-badge" style="margin-bottom:8px;background:#ffe4e6;color:#be123c;">🎯 苦手単元 集中克服</span>
        <h3 style="margin:0 0 6px;font-size:1.08rem;font-weight:900;">🎯 苦手単元 集中克服演習</h3>
        <p style="margin:0 0 14px;font-size:0.84rem;color:var(--ink-muted);">${allWeak.length ? `苦手単元・過去に間違えた問題を集中出題：<strong>${weakTopChips}</strong>${allWeak.length > 3 ? ` 他${allWeak.length - 3}単元` : ''}` : '正答率の低い苦手単元・間違えた問題を自動で優先出題します（まずは通常演習を解くと苦手分析が有効になります）。'}</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn-secondary exam-start-btn" data-ekey="weak" data-ecnt="10" style="padding:8px 14px;font-size:0.82rem;">集中 10問</button>
          <button type="button" class="btn-primary exam-start-btn" data-ekey="weak" data-ecnt="20" style="padding:8px 16px;font-size:0.82rem;">徹底 20問</button>
        </div>
      </div>`;

    const sets = [
      { key: 'geo', title: '🌏 地理 総仕上げ演習', desc: '世界地理・日本地理・時差・地形図の頻出20問', badge: '地理 20問', count: (EX.geo || []).length },
      { key: 'his', title: '⏳ 歴史「流れ」総仕上げ演習', desc: '原始〜現代の因果関係＆年代並び替え20問', badge: '歴史 20問', count: (EX.his || []).length },
      { key: 'civ', title: '🏛️ 公民 総仕上げ演習', desc: '憲法・三権分立・経済・財政・国際社会20問', badge: '公民 20問', count: (EX.civ || []).length },
      { key: 'all', title: '🏆 3分野総合 高校入試対策', desc: '地理・歴史・公民すべてを横断する総合30問', badge: '総合 30問', count: (EX.all || []).length }
    ];
    grid.innerHTML = weakCardHtml + sets.map(s => {
      const fWeak = getUnitWeaknessList(s.key).filter(r => r.isWeak);
      const weakNote = fWeak.length ? `<div style="margin:-6px 0 10px;font-size:0.76rem;font-weight:800;color:#be123c;">🎯 苦手単元（${esc(fWeak[0].unit.title)}${fWeak.length > 1 ? ` 他${fWeak.length - 1}` : ''}）を優先出題</div>` : '';
      return `
      <div class="stage-card">
        <span class="q-badge" style="margin-bottom:8px;">${esc(s.badge)}</span>
        <h3 style="margin:0 0 6px;font-size:1.08rem;font-weight:900;">${esc(s.title)}</h3>
        <p style="margin:0 0 14px;font-size:0.84rem;color:var(--ink-muted);">${esc(s.desc)}</p>
        ${weakNote}
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn-secondary exam-start-btn" data-ekey="${s.key}" data-ecnt="10" style="padding:8px 14px;font-size:0.82rem;">ハーフ (10問)</button>
          <button type="button" class="btn-primary exam-start-btn" data-ekey="${s.key}" data-ecnt="${s.count}" style="padding:8px 16px;font-size:0.82rem;">全問挑戦 (${s.count}問)</button>
        </div>
      </div>`;
    }).join('');
    grid.querySelectorAll('.exam-start-btn').forEach(btn => btn.addEventListener('click', () => {
      const k = btn.dataset.ekey;
      const cnt = Number(btn.dataset.ecnt);
      const setMeta = sets.find(x => x.key === k) || { title: '🎯 苦手単元 集中克服演習', badge: '苦手集中' };
      const built = buildWeakPriorityExam(k, cnt, k === 'weak');
      drillMode = 'exam';
      drillContext = {
        title: setMeta.title,
        badge: built.weakCount > 0 ? `🎯 苦手単元優先（${built.weakCount}/${built.questions.length}問）` : `${setMeta.badge}（${cnt}問）`
      };
      startDrillSession(built.questions);
    }));
  }

  // ===== イベント登録 =====
  document.getElementById('brand-home-btn').addEventListener('click', () => switchView('home'));
  document.querySelectorAll('.nav-btn').forEach(b => b.addEventListener('click', () => switchView(b.dataset.view)));
  document.getElementById('unit-back-btn').addEventListener('click', () => switchView('home'));
  document.getElementById('result-home-btn').addEventListener('click', () => switchView('home'));
  document.getElementById('lesson-next-btn').addEventListener('click', () => setUnitStep('terms'));
  document.getElementById('lesson-to-flow-btn').addEventListener('click', () => switchView('flow'));
  document.querySelectorAll('.step-tab').forEach(t => t.addEventListener('click', () => {
    if (drillMode === 'unit' && currentUnit) setUnitStep(t.dataset.step);
  }));

  document.querySelectorAll('.field-filter-btn').forEach(b => b.addEventListener('click', () => {
    filterField = b.dataset.field;
    document.querySelectorAll('.field-filter-btn').forEach(x => x.classList.toggle('active', x === b));
    renderHomeUnits();
  }));
  document.querySelectorAll('.grade-filter-btn').forEach(b => b.addEventListener('click', () => {
    filterGrade = b.dataset.grade;
    document.querySelectorAll('.grade-filter-btn').forEach(x => x.classList.toggle('active', x === b));
    renderHomeUnits();
  }));
  document.getElementById('unit-search').addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderHomeUnits();
  });

  const sfxBtn = document.getElementById('toggle-sfx');
  if (sfxBtn) {
    sfxBtn.classList.toggle('on', !!state.sfx);
    sfxBtn.addEventListener('click', () => {
      state.sfx = !state.sfx; saveState();
      sfxBtn.classList.toggle('on', state.sfx);
      toast(state.sfx ? '効果音 ON' : '効果音 OFF');
    });
  }

  // ===== 教師用モニター =====
  (function initTeacherMonitor() {
    const openBtn = document.getElementById('open-teacher-btn');
    const modal = document.getElementById('teacher-modal');
    const closeBtn = document.getElementById('close-teacher-modal');
    const authView = document.getElementById('teacher-auth-view');
    const dashView = document.getElementById('teacher-dash-view');
    const authForm = document.getElementById('teacher-auth-form');
    const pwInput = document.getElementById('teacher-password-input');
    const authErr = document.getElementById('teacher-auth-error');
    const lockBtn = document.getElementById('teacher-lock-btn');
    const refreshBtn = document.getElementById('teacher-refresh-btn');
    if (!openBtn || !modal) return;

    let cachedPw = '';
    let pollTimer = null;

    function renderStats(data) {
      const b = data.breakdown || {};
      document.getElementById('teacher-active-count').textContent = String(data.activeUsers ?? 0);
      document.getElementById('tb-geo').textContent = String(b.geo || 0);
      document.getElementById('tb-his').textContent = String(b.his || 0);
      document.getElementById('tb-civ').textContent = String(b.civ || 0);
      document.getElementById('tb-flow').textContent = String(b.flow || 0);
      document.getElementById('tb-home').textContent = String(b.home || 0);
      document.getElementById('tb-other').textContent = String(b.other || 0);
      const t = data.updatedAt ? new Date(data.updatedAt) : new Date();
      document.getElementById('teacher-updated-at').textContent = `最終更新：${t.toLocaleTimeString('ja-JP')}`;
      const badge = document.getElementById('teacher-mode-badge');
      const note = document.getElementById('teacher-mode-note');
      if (data.mode === 'kv' || data.mode === 'memory') {
        badge.textContent = 'オンライン計測中';
        note.textContent = 'Cloudflare Pages Functions 経由で全端末のアクティブ人数をリアルタイム集計しています。';
      } else {
        badge.textContent = 'ローカル計測';
        note.textContent = 'プレビュー／ローカル環境のため、このブラウザ内のタブ数のみ表示しています。';
      }
    }

    async function refresh() {
      if (!cachedPw || !window.DopashakaiPresence) return;
      const res = await window.DopashakaiPresence.fetchTeacherStats(cachedPw);
      if (res && res.ok) renderStats(res);
    }

    function openModal() { modal.classList.add('open'); if (!cachedPw && pwInput) setTimeout(() => pwInput.focus(), 60); }
    function closeModal() {
      modal.classList.remove('open');
      if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
    }

    openBtn.addEventListener('click', openModal);
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

    if (authForm) {
      authForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const pw = pwInput ? pwInput.value.trim() : '';
        if (authErr) authErr.style.display = 'none';
        if (!window.DopashakaiPresence) return;
        const res = await window.DopashakaiPresence.fetchTeacherStats(pw);
        if (res && res.ok) {
          cachedPw = pw;
          authView.style.display = 'none';
          dashView.style.display = 'block';
          renderStats(res);
          if (pollTimer) clearInterval(pollTimer);
          pollTimer = setInterval(refresh, 15000);
        } else {
          if (authErr) {
            authErr.textContent = (res && res.message) || 'パスワードが正しくありません。';
            authErr.style.display = 'block';
          }
        }
      });
    }
    if (refreshBtn) refreshBtn.addEventListener('click', refresh);
    if (lockBtn) {
      lockBtn.addEventListener('click', () => {
        cachedPw = '';
        if (pwInput) pwInput.value = '';
        if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
        dashView.style.display = 'none';
        authView.style.display = 'block';
      });
    }
  })();

  if (window.DopashakaiPresence && window.DopashakaiPresence.start) {
    window.DopashakaiPresence.start();
  }

  // 初期描画
  updateMyTermBadges();
  switchView('home');
})();

