/* ドパリカ (DOPARIKA) - メインアプリケーションロジック */
(function () {
  const STORAGE_KEY = 'doparika_progress_v1';
  const DAILY_TITLES = [
    { min: 0, icon: '🌱', name: '理科ビギナー' },
    { min: 1, icon: '🔬', name: '観察・実験の探求者' },
    { min: 3, icon: '⚗️', name: '原理ウォッチャー' },
    { min: 7, icon: '🔥', name: '連続7日！理科マニア' },
    { min: 14, icon: '⚡', name: '法則・計算マスター' },
    { min: 30, icon: '🏆', name: '4分野エキスパート' },
    { min: 60, icon: '👑', name: '中学理科レジェンド' },
    { min: 100, icon: '🌟', name: 'ドパリカ神' }
  ];

  const ALL_UNITS = [
    ...(window.DoparikaPhy || []),
    ...(window.DoparikaChe || []),
    ...(window.DoparikaBio || []),
    ...(window.DoparikaEar || [])
  ];
  const UNIT_MAP = {};
  ALL_UNITS.forEach(u => { UNIT_MAP[u.id] = u; });

  const FIELD_META = {
    phy: { label: '物理', icon: '⚡', badge: 'phy' },
    che: { label: '化学', icon: '🧪', badge: 'che' },
    bio: { label: '生物', icon: '🌿', badge: 'bio' },
    ear: { label: '地学', icon: '🌏', badge: 'ear' }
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
        if (!parsed.missedPrompts || typeof parsed.missedPrompts !== 'object') parsed.missedPrompts = {};
        return parsed;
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
    if (state.sfx && window.DoparikaSound && window.DoparikaSound.playCorrect) {
      window.DoparikaSound.playCorrect(combo);
    }
  }

  // ===== 重要用語ワンタップ辞書 ＆ マイドパリカ =====
  const GLOSSARY = window.DOPARIKA_GLOSSARY || [];
  const DICT = window.DOPARIKA_TERM_DICT || {};
  const INLINE_EXCLUDE_TERMS = new Set(['なぎ', '三日月', '発生']);
  const DICT_KEYS = Object.keys(DICT)
    .filter(k => k.length >= 2 && !INLINE_EXCLUDE_TERMS.has(k) && !/[・（）()／/＝=：:、。,\s「」『』]/.test(k))
    .sort((a, b) => b.length - a.length);
  function escapeRegex(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
  const TERM_REGEX = DICT_KEYS.length ? new RegExp(DICT_KEYS.map(k => escapeRegex(esc(k))).join('|'), 'g') : null;
  const KANJI_RE = /[\u4E00-\u9FFF]/;
  const STRICT_BOUNDARY_2CHAR = new Set(['酸化', '比例', '反射', '原子', '水素', '酸素', '焦点', '圧力', '質量', '体積', '密度', '分子', '単体', '化合', '中和', '燃焼', '呼吸', '進化', '仕事', '電流', '電圧', '電力', '酸性', '塩基', '溶解', '気体', '液体', '固体', '溶液', '溶媒', '溶質', '導体', '慣性', '気孔', '道管', '師管', '動脈', '静脈', '肝臓', '腎臓', '尿素', '胆汁', '柔毛', '肺胞', '震度', '震源', '震央', '露点', '湿度', '凝結', '気団', '自転', '公転', '黒点', '日食', '月食', '金星', '新月', '満月', '断層', '砂岩', '泥岩', '子房', '胚珠', '果実', '種子', '柱頭', '門歯', '犬歯', '臼歯', '脱皮', '魚類', '鳥類', '地軸', '陽子', '液胞', '溶岩', '海溝', '露頭', '黄道', '白夜', '光軸', '合力', '分力', '重力', '融点', '沸点', '硫化', '触媒', '根毛', '仮根', '受粉', '蒸散', '電離', '還元', '蒸留', '昇華', '磁界', '浮力', '水圧', '音速', '振幅', '実像', '虚像', '直流', '交流']);
  function annotateTerms(text) {
    const escaped = esc(text);
    if (!TERM_REGEX) return escaped;
    return escaped.replace(TERM_REGEX, (matched, offset, fullStr) => {
      if (STRICT_BOUNDARY_2CHAR.has(matched)) {
        const prev = offset > 0 ? fullStr[offset - 1] : '';
        const next = offset + matched.length < fullStr.length ? fullStr[offset + matched.length] : '';
        // 熟語・化合物の途中を切り裂く不自然なマッチを防止
        if (matched === '酸化' && (/[過二水再非抗]/.test(prev) || /[物銅銀鉄炭水]/.test(next))) return matched;
        if (matched === '比例' && /[反定正]/.test(prev)) return matched;
        if (matched === '反射' && (/[乱全]/.test(prev) || /[光鏡角面]/.test(next))) return matched;
        if (matched === '原子' && /[力核番量]/.test(next)) return matched;
        if (matched === '水素' && /[化水炭]/.test(prev)) return matched;
        if (matched === '酸素' && /[化炭]/.test(prev)) return matched;
        if (matched === '化合' && next === '物') return matched;
        if (matched === '中和' && /[点熱]/.test(next)) return matched;
        if (matched === '仕事' && next === '率') return matched;
        if (matched === '電力' && next === '量') return matched;
        if (matched === '電流' && next === '計') return matched;
        if (matched === '電圧' && next === '計') return matched;
        if (matched === '動脈' && next === '血') return matched;
        if (matched === '静脈' && next === '血') return matched;
        if (matched === '焦点' && next === '距') return matched;
        if (matched === '圧力' && prev === '大') return matched;
        if (matched === '導体' && prev === '不') return matched;
        if (matched === '震源' && next === '距') return matched;
        if (matched === '呼吸' && /[膚管器]/.test(prev)) return matched;
        if (matched === '公転' && /[面軌周]/.test(next)) return matched;
        if (matched === '自転' && /[軸周]/.test(next)) return matched;
        if (matched === '蒸散' && next === '量') return matched;
        if (matched === '質量' && (/[総大]/.test(prev) || /[比数保]/.test(next))) return matched;
        if (matched === '体積' && next === '比') return matched;
        if (matched === '密度' && next === '差') return matched;
        if (matched === '分子' && prev === '水') return matched;
      }
      return `<span class="term-tap" data-term="${matched}">${matched}</span>`;
    });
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
      if (!silent) toast(`「${term}」をマイドパリカから外しました`);
    } else {
      state.myTerms.push(term);
      added = true;
      if (!silent) toast(`⭐「${term}」をマイドパリカに追加しました`);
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

  function showTermPopover(term, anchorEl) {
    const rawInfo = DICT[term];
    const pop = document.getElementById('word-popover');
    if (!rawInfo || !pop) return;
    const info = typeof rawInfo === 'string'
      ? { r: '', f: '理科', d: rawInfo, unitId: '' }
      : rawInfo;
    document.getElementById('wp-word').textContent = term;
    const kana = info.reading || info.r || '';
    const fieldLbl = info.fieldLabel || info.f || '理科';
    const descTxt = info.desc || info.d || '';
    document.getElementById('wp-kana').textContent = kana ? `（${kana}）` : '';
    document.getElementById('wp-pos').textContent = fieldLbl;
    document.getElementById('wp-meaning').textContent = descTxt;

    const canonicalTerm = info.canonical || term;
    const myBtn = document.getElementById('wp-my-btn');
    if (myBtn) {
      myBtn.dataset.myTerm = canonicalTerm;
      const saved = isMyTerm(canonicalTerm);
      myBtn.classList.toggle('saved', saved);
      myBtn.textContent = saved ? '★ マイ登録済み' : '☆ マイドパリカに追加';
      myBtn.onclick = (e) => {
        e.stopPropagation();
        toggleMyTerm(term);
        const nowSaved = isMyTerm(term);
        myBtn.classList.toggle('saved', nowSaved);
        myBtn.textContent = nowSaved ? '★ マイ登録済み' : '☆ マイドパリカに追加';
      };
    }
    const unitBtn = document.getElementById('wp-unit-btn');
    if (unitBtn) {
      if (info.unitId && UNIT_MAP[info.unitId]) {
        unitBtn.style.display = 'inline-flex';
        unitBtn.onclick = (e) => {
          e.stopPropagation();
          pop.style.display = 'none';
          openUnit(info.unitId, 'lesson');
        };
      } else {
        unitBtn.style.display = 'none';
      }
    }

    pop.style.display = 'block';
    const rect = anchorEl.getBoundingClientRect();
    const top = Math.min(window.innerHeight - pop.offsetHeight - 16, Math.max(16, rect.bottom + 8));
    const left = Math.min(window.innerWidth - pop.offsetWidth - 16, Math.max(16, rect.left));
    pop.style.top = `${top}px`;
    pop.style.left = `${left}px`;
  }
  document.addEventListener('click', (e) => {
    const tap = e.target.closest('.term-tap');
    if (tap) { e.stopPropagation(); showTermPopover(tap.dataset.term, tap); return; }
    const pop = document.getElementById('word-popover');
    if (pop && pop.style.display === 'block' && !pop.contains(e.target)) pop.style.display = 'none';
  });
  const wpClose = document.getElementById('wp-close');
  if (wpClose) wpClose.addEventListener('click', () => { document.getElementById('word-popover').style.display = 'none'; });

  // ===== ビュー切替 =====
  function switchView(viewName) {
    if (window.DoparikaVideoPlayer) window.DoparikaVideoPlayer.pause();
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    const target = document.getElementById(`view-${viewName}`);
    if (target) target.classList.add('active');
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === viewName));
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (window.DoparikaPresence && window.DoparikaPresence.setPage) {
      const pKey = viewName === 'unit' && currentUnit ? currentUnit.field : viewName;
      window.DoparikaPresence.setPage(pKey);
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

  function recordUnitAttempt(unitId, ok, promptText) {
    if (!unitId || !UNIT_MAP[unitId]) return;
    if (!state.unitStats || typeof state.unitStats !== 'object') state.unitStats = {};
    if (!state.missedPrompts || typeof state.missedPrompts !== 'object') state.missedPrompts = {};
    const st = state.unitStats[unitId] || { ok: 0, ng: 0, lastWrongAt: 0 };
    if (ok) {
      st.ok = (st.ok || 0) + 1;
      if (promptText && Array.isArray(state.missedPrompts[unitId])) {
        state.missedPrompts[unitId] = state.missedPrompts[unitId].filter(p => p !== promptText);
      }
    } else {
      st.ng = (st.ng || 0) + 1;
      st.lastWrongAt = Date.now();
      if (promptText) {
        const list = Array.isArray(state.missedPrompts[unitId]) ? state.missedPrompts[unitId] : [];
        if (!list.includes(promptText)) list.unshift(promptText);
        state.missedPrompts[unitId] = list.slice(0, 20);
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
    { days: 1, icon: '🔬', name: '観察・実験の探求者', desc: '今日の5問を初クリア' },
    { days: 3, icon: '⚗️', name: '化学反応ウォッチャー', desc: '3日連続で達成' },
    { days: 7, icon: '🌿', name: '自然界のナチュラリスト', desc: '1週間（7日）継続達成' },
    { days: 14, icon: '⚡', name: '法則・計算マスター', desc: '2週間（14日）継続達成' },
    { days: 30, icon: '🔭', name: '4分野サイエンティスト', desc: '30日継続達成' },
    { days: 60, icon: '🧪', name: '実験室の鉄人', desc: '60日継続達成' },
    { days: 100, icon: '🏆', name: '中学理科レジェンド', desc: '100日継続達成' },
    { days: 365, icon: '🌟', name: 'ドパリカ・ノーベル級マスター', desc: '365日継続の頂点' }
  ];
    const unlockedCount = DAILY_TITLES_LIST.filter(t => bestStreak >= t.days).length;
    let currentTitle = { icon: "🌱", name: "理科チャレンジャー見習い" };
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
      ? `<div class="daily-weak-focus">🎯 <strong>苦手単元を重点出題中：</strong>${weakTop.map(r => `<span class="daily-weak-chip">${esc(r.unit.title)}（正答率${r.acc}%・あと${Math.max(1, Math.ceil(3 * (r.total || r.attempts || 2) - 4 * (r.ok || r.correct || 0)))}問で克服!）</span>`).join('')}</div>`
      : `<div class="daily-weak-focus muted">🎯 演習や用語チェックを解くと、正答率の低い苦手単元を自動で優先出題します。</div>`;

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

    const showTitles = !!window.__dopaShowTitles_doparika;

    el.style.setProperty('--dt-accent', '#0284c7');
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
        ${[['all', '全分野'], ['phy', '⚡ 物理'], ['che', '🧪 化学'], ['bio', '🌿 生物'], ['ear', '🌏 地学']].map(([k, lbl]) => `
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
      window.__dopaShowTitles_doparika = !window.__dopaShowTitles_doparika;
      renderDailyCard();
    });
    const timeInput = document.getElementById('daily-rem-time');
    if (timeInput) timeInput.addEventListener('change', async () => {
      d.reminderTime = timeInput.value;
      saveState();
      if (d.reminderEnabled && window.DoparikaPWA && window.DoparikaPWA.syncPushReminder) {
        const res = await window.DoparikaPWA.syncPushReminder({ enabled: true, time: d.reminderTime, lastDate: d.lastDate });
        if (res && res.message) toast(res.message);
      }
      renderDailyCard();
    });
    const remBtn = document.getElementById('daily-rem-btn');
    if (remBtn) remBtn.addEventListener('click', async () => {
      const nextEnabled = !d.reminderEnabled;
      if (window.DoparikaPWA && window.DoparikaPWA.syncPushReminder) {
        const res = await window.DoparikaPWA.syncPushReminder({ enabled: nextEnabled, time: d.reminderTime || '20:00', lastDate: d.lastDate });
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
      if (window.DoparikaPWA && window.DoparikaPWA.sendTestNotification) {
        const res = await window.DoparikaPWA.sendTestNotification({ time: d.reminderTime || '20:00' });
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
      const drills = (u.drills || []).map(q => ({ ...q, unitId: u.id }));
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
      // 苦手単元から中心的に4問（苦手単元が4つ以上なら上位から分散、1〜3つなら重点的に反復出題）
      const weakTarget = otherEntries.length > 0 ? 4 : 5;
      const topWeak = weakEntries.slice(0, Math.min(weakEntries.length, 4));
      let guard = 0;
      while (picked.length < weakTarget && guard < 30) {
        const entry = topWeak[guard % topWeak.length];
        const q = pickFromUnit(entry.unit, true);
        if (q) picked.push(q);
        guard++;
      }
      // 残り1問は未クリア・未挑戦優先でバランスよく復習出題
      if (picked.length < 5 && otherEntries.length > 0) {
        const unCleared = otherEntries.filter(r => !r.cleared);
        const poolEntries = unCleared.length ? unCleared : otherEntries;
        const chosen = poolEntries[Math.floor(Math.random() * poolEntries.length)];
        const q = pickFromUnit(chosen.unit, false);
        if (q) picked.push(q);
      }
    }

    // 未学習時または不足分は未クリア優先→全体から補完
    if (picked.length < 5) {
      const unCleared = ranked.filter(r => !r.cleared).map(r => r.unit);
      const fallbackUnits = unCleared.length ? unCleared : ranked.map(r => r.unit);
      const fallbackPool = [];
      fallbackUnits.forEach(u => {
        (u.drills || []).forEach(q => {
          if (!usedPrompts.has(q.prompt)) fallbackPool.push({ ...q, unitId: u.id });
        });
      });
      shuffle(fallbackPool).forEach(q => {
        if (picked.length < 5 && !usedPrompts.has(q.prompt)) {
          usedPrompts.add(q.prompt);
          picked.push(q);
        }
      });
    }

    const fieldLabel = f === 'all' ? '全分野' : FIELD_META[f].label;
    drillMode = 'daily';
    drillContext = {
      title: '🔥 今日の5問',
      badge: weakEntries.length > 0 ? `🎯 苦手単元中心（${fieldLabel}）` : `${fieldLabel}ミックス`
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
      { key: 'phy', title: '⚡ 物理分野（光・音・力・電流・運動・エネルギー）', sub: '中1〜中3 全6単元（各50問・計算＆作図＆原理）' },
      { key: 'che', title: '🧪 化学分野（物質・気体・化学変化・イオン・中和）', sub: '中1〜中3 全6単元（各50問・粒子モデル＆反応式）' },
      { key: 'bio', title: '🌿 生物分野（植物・動物・細胞・人体・遺伝・生態系）', sub: '中1〜中3 全6単元（各50問・しくみ＆実験考察）' },
      { key: 'ear', title: '🌏 地学分野（火山・地震・地層・気象・天体）', sub: '中1〜中3 全6単元（各50問・観測＆計算＆図解）' }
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
    const missedSet = new Set(Array.isArray(st.missed) ? st.missed : []);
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
    currentStep = step;
    if (step !== 'lesson' && window.DoparikaVideoPlayer) window.DoparikaVideoPlayer.pause();
    document.querySelectorAll('.step-tab').forEach(t => t.classList.toggle('active', t.dataset.step === step));
    document.querySelectorAll('.step-panel').forEach(p => p.classList.remove('active'));
    const panel = document.getElementById(`panel-${step}`);
    if (panel) panel.classList.add('active');

    if (step === 'lesson' && currentUnit && window.DoparikaVideoPlayer) {
      window.DoparikaVideoPlayer.load(currentUnit, 'unit-video-slot');
    }
    if (step === 'terms' && currentUnit) startTermCheckStep(currentUnit);
    if (step === 'check' && currentUnit) startCheckStep(currentUnit);
    if (step === 'drill' && currentUnit) {
      launchUnitDrill(currentUnit, unitDrillCount);
    }
  }

  function distillSectionBody(body) {
    const raw = String(body || '').trim();
    if (!raw) return { def: '', reason: '', hasMore: false };
    // Split on 【...】 headers if present
    const parts = raw.split(/(?=【[^】]+】)/).map(p => p.trim()).filter(Boolean);
    const clip = (txt, maxLen) => {
      const clean = txt.replace(/^【[^】]+】\s*/, '').trim();
      const firstSent = clean.split('。')[0];
      const base = firstSent.length >= 16 && firstSent.length <= maxLen ? firstSent + '。' : clean;
      return base.length > maxLen ? base.slice(0, maxLen - 1) + '…' : base;
    };
    let defLabel = '定義・コア';
    let defText = '';
    let reasonLabel = '理屈・ポイント';
    let reasonText = '';

    if (parts.length >= 2) {
      const m0 = parts[0].match(/^【([^】]+)】/);
      if (m0) defLabel = m0[1];
      defText = clip(parts[0], 68);
      const m1 = parts[1].match(/^【([^】]+)】/);
      if (m1) reasonLabel = m1[1];
      reasonText = clip(parts[1], 72);
    } else {
      const sents = raw.split('。').map(x => x.trim()).filter(Boolean);
      defText = clip(sents[0] ? sents[0] + '。' : raw, 68);
      if (sents.length >= 2) reasonText = clip(sents[1] + '。', 72);
    }
    const hasMore = raw.length > (defText.length + reasonText.length + 18);
    return { defLabel, defText, reasonLabel, reasonText, hasMore };
  }

  function splitPitfallItems(str) {
    const raw = String(str || '').trim();
    if (!raw) return [];
    const quoted = raw.match(/「[^」]+」/g);
    if (quoted && quoted.length >= 2) return quoted.map(s => s.slice(1, -1));
    return [raw.replace(/^「|」$/g, '')];
  }

  function renderLessonPanel(unit) {
    const L = unit.lesson;
    const bridgeEl = document.getElementById('history-flow-bridge');
    if (unit.flowBridge) {
      const prevU = unit.prevUnit ? UNIT_MAP[unit.prevUnit] : null;
      const nextU = unit.nextUnit ? UNIT_MAP[unit.nextUnit] : null;
      bridgeEl.style.display = 'block';
      bridgeEl.innerHTML = `
        <div class="flow-bridge-card flow-ribbon-compact">
          <div class="flow-ribbon-row">
            <span class="flow-ribbon-pill">◀ ${esc(unit.flowBridge.from)}</span>
            <span class="flow-ribbon-arrow">➔</span>
            <span class="flow-ribbon-pill core">★ ${esc(unit.flowBridge.core)}</span>
            <span class="flow-ribbon-arrow">➔</span>
            <span class="flow-ribbon-pill">▶ ${esc(unit.flowBridge.to)}</span>
          </div>
          <div class="flow-bridge-nav">
            ${prevU ? `<button type="button" class="flow-jump-btn" data-jump="${prevU.id}">← 前の単元：${esc(prevU.title)}</button>` : '<span></span>'}
            ${nextU ? `<button type="button" class="flow-jump-btn" data-jump="${nextU.id}">次の単元：${esc(nextU.title)} →</button>` : `<button type="button" class="flow-jump-btn" id="jump-to-flow-btn">⚗️ 公式・実験マップへ進む →</button>`}
          </div>
        </div>`;
      bridgeEl.querySelectorAll('[data-jump]').forEach(b => b.addEventListener('click', () => openUnit(b.dataset.jump, 'lesson')));
      const toFlow = document.getElementById('jump-to-flow-btn');
      if (toFlow) toFlow.addEventListener('click', () => switchView('flow'));
    } else {
      bridgeEl.style.display = 'none';
      bridgeEl.innerHTML = '';
    }

    const vizSlot = document.getElementById('lesson-viz-slot');
    if (vizSlot && window.DoparikaViz) vizSlot.innerHTML = window.DoparikaViz.renderUnitStage(unit.id);

    // 1行コア要約（長文を避けて一目でわかる形に）
    const shortSum = (unit.flowBridge && unit.flowBridge.core)
      ? `💡 この単元の核：${unit.flowBridge.core}`
      : (L.summary.split('。')[0] + '。');
    document.getElementById('lesson-summary').innerHTML = annotateTerms(shortSum);
    document.getElementById('lesson-block-heading').textContent = L.blockHeading || '⚡ しくみ・因果関係フロー';

    // わかりやすい縦ステップ型の原理フロー（二重矢印を除去し、番号＋役割ラベル＋用語タップ対応）
    const ROLE_LABELS = {
      cause: '前提・きっかけ',
      event: 'おきる現象',
      result: '結果・法則',
      next: '入試ポイント',
      condition: '条件',
      formula: '公式・関係'
    };
    document.getElementById('lesson-formulas').innerHTML = (L.formulas || []).map(f => {
      const items = [];
      let stepIdx = 0;
      let pendingConn = '';
      (f.blocks || []).forEach(b => {
        if (!b) return;
        const txt = String(b.text || '').trim();
        if (!txt) return;
        const isPlainArrow = /^[→➔⇒➜➡]+$/.test(txt);
        if (b.role === 'arrow' || isPlainArrow) {
          if (!isPlainArrow) {
            const clean = txt.replace(/^[→➔⇒➜➡]+|[→➔⇒➜➡]+$/g, '').trim();
            if (clean) pendingConn = clean;
          }
          return;
        }
        if (stepIdx > 0 && pendingConn) {
          items.push(`<li class="flow-step-conn-row" aria-hidden="true"><span class="flow-step-conn">${esc(pendingConn)}</span></li>`);
          pendingConn = '';
        }
        stepIdx++;
        const roleTxt = ROLE_LABELS[b.role] || `ステップ ${stepIdx}`;
        const readable = txt.replace(/→/g, ' ➔ ');
        items.push(`
          <li class="flow-step-item">
            <span class="flow-step-num">${stepIdx}</span>
            <div class="flow-step-body">
              <span class="flow-step-role">${esc(roleTxt)}</span>
              <div class="flow-step-text">${annotateTerms(readable)}</div>
            </div>
          </li>`);
      });
      return `
      <div class="formula-row flow-clean-card">
        <div class="formula-label flow-clean-title">${esc(f.label)}</div>
        <ol class="flow-step-list">
          ${items.join('')}
        </ol>
      </div>`;
    }).join('');

    // 図解＋2行要点のビジュアルセクションカード（詳しい解説は1タップ展開）
    const secWrap = document.getElementById('lesson-sections-wrap');
    const secEl = document.getElementById('lesson-sections');
    if (secWrap && secEl) {
      if (Array.isArray(L.sections) && L.sections.length) {
        secWrap.style.display = 'block';
        secEl.innerHTML = L.sections.map((s, idx) => {
          const d = distillSectionBody(s.body);
          const miniViz = (window.DoparikaViz && window.DoparikaViz.renderSectionMiniViz)
            ? window.DoparikaViz.renderSectionMiniViz(unit.id, s.title, s.body) : '';
          return `
          <article class="lesson-sec-card lesson-sec-visual-card">
            <div class="lesson-sec-head">
              <span class="lesson-sec-num">${idx + 1}</span>
              <h4 class="lesson-sec-title">${esc(s.title)}</h4>
            </div>
            <div class="lesson-sec-split">
              ${miniViz}
              <div class="lesson-sec-distill">
                <div class="distill-line def"><span class="distill-tag">${esc(d.defLabel)}</span><span>${annotateTerms(d.defText)}</span></div>
                ${d.reasonText ? `<div class="distill-line reason"><span class="distill-tag">${esc(d.reasonLabel)}</span><span>${annotateTerms(d.reasonText)}</span></div>` : ''}
                ${d.hasMore ? `
                  <button type="button" class="sec-detail-toggle" data-sec-idx="${idx}" aria-expanded="false">📖 詳しい解説を読む ▾</button>
                  <p class="lesson-sec-body sec-detail-body" id="sec-detail-${idx}" style="display:none;">${annotateTerms(s.body)}</p>
                ` : ''}
              </div>
            </div>
            ${Array.isArray(s.keywords) && s.keywords.length ? `
              <div class="lesson-kw-row">
                ${s.keywords.map(kw => `<span class="lesson-kw-chip">${annotateTerms(kw)}</span>`).join('')}
              </div>` : ''}
          </article>`;
        }).join('');
        secEl.querySelectorAll('.sec-detail-toggle').forEach(btn => {
          btn.addEventListener('click', () => {
            const box = document.getElementById(`sec-detail-${btn.dataset.secIdx}`);
            if (!box) return;
            const open = box.style.display === 'none';
            box.style.display = open ? 'block' : 'none';
            btn.setAttribute('aria-expanded', open ? 'true' : 'false');
            btn.textContent = open ? '▲ 詳しい解説をとじる' : '📖 詳しい解説を読む ▾';
          });
        });
      } else {
        secWrap.style.display = 'none';
        secEl.innerHTML = '';
      }
    }

    // 重要ポイント（まず上位3つを表示、残りは1タップ展開）
    const pts = L.points || [];
    const ptsEl = document.getElementById('lesson-points');
    const moreWrap = document.getElementById('lesson-points-more-wrap');
    const moreBtn = document.getElementById('lesson-points-more-btn');
    ptsEl.innerHTML = pts.map((p, idx) => `<li class="${idx >= 3 ? 'point-extra' : ''}" style="${idx >= 3 ? 'display:none;' : ''}">${annotateTerms(p)}</li>`).join('');
    if (moreWrap && moreBtn) {
      if (pts.length > 3) {
        moreWrap.style.display = 'block';
        moreBtn.textContent = `＋ 残り ${pts.length - 3} 個の入試ポイントを見る ▾`;
        moreBtn.dataset.open = '0';
        moreBtn.onclick = () => {
          const open = moreBtn.dataset.open !== '1';
          moreBtn.dataset.open = open ? '1' : '0';
          ptsEl.querySelectorAll('.point-extra').forEach(li => { li.style.display = open ? '' : 'none'; });
          moreBtn.textContent = open ? '▲ 追加ポイントをとじる' : `＋ 残り ${pts.length - 3} 個の入試ポイントを見る ▾`;
        };
      } else {
        moreWrap.style.display = 'none';
      }
    }

    const tblWrap = document.getElementById('lesson-table-wrap');
    const tbl = document.getElementById('lesson-table');
    if (L.table && L.table.headers && L.table.rows) {
      tblWrap.style.display = 'block';
      tbl.innerHTML = `<thead><tr>${L.table.headers.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
        <tbody>${L.table.rows.map(r => `<tr>${r.map(c => `<td>${annotateTerms(c)}</td>`).join('')}</tr>`).join('')}</tbody>`;
    } else {
      tblWrap.style.display = 'none';
    }

    // 重要用語リスト（ドロワーに格納してスッキリ表示）
    const exList = L.examples || [];
    const exDrawer = document.getElementById('lesson-examples-drawer');
    const exLbl = document.getElementById('lesson-examples-summary-lbl');
    if (exDrawer) exDrawer.open = false;
    if (exLbl) exLbl.textContent = `📌 重要用語チェックリスト（全${exList.length}語・マイ登録可）を開く`;
    const exEl = document.getElementById('lesson-examples');
    exEl.innerHTML = exList.map(e => {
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

    // 入試記述テンプレート（ドロワー格納）
    const edWrap = document.getElementById('lesson-exam-desc-wrap');
    const edDrawer = document.getElementById('lesson-exam-desc-drawer');
    const edLbl = document.getElementById('lesson-exam-desc-summary-lbl');
    const edEl = document.getElementById('lesson-exam-desc');
    if (edWrap && edEl) {
      if (Array.isArray(L.examDesc) && L.examDesc.length) {
        edWrap.style.display = 'block';
        if (edDrawer) edDrawer.open = false;
        if (edLbl) edLbl.textContent = `✍️ 入試記述テンプレート（${L.examDesc.length}問）を見る`;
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
            const open = box.style.display === 'none';
            box.style.display = open ? 'block' : 'none';
            btn.textContent = open ? '🙈 模範解答をかくす' : '👁️ 模範解答・必須キーワードを見る';
          });
        });
      } else {
        edWrap.style.display = 'none';
        edEl.innerHTML = '';
      }
    }

    // NG vs OK 2カラム視覚比較カード
    const pf = document.getElementById('lesson-pitfall');
    if (L.pitfall) {
      const badItems = splitPitfallItems(L.pitfall.bad);
      const goodItems = splitPitfallItems(L.pitfall.good);
      pf.style.display = 'block';
      pf.innerHTML = `
        <div class="pitfall-grid">
          <div class="pitfall-col bad">
            <div class="pitfall-col-head">❌ よくある誤解</div>
            <ul>${badItems.map(x => `<li>${annotateTerms(x)}</li>`).join('')}</ul>
          </div>
          <div class="pitfall-col good">
            <div class="pitfall-col-head">⭕ 正しい理屈</div>
            <ul>${goodItems.map(x => `<li>${annotateTerms(x)}</li>`).join('')}</ul>
          </div>
        </div>`;
    } else {
      pf.style.display = 'none';
    }
  }

  // ===== STEP 2: 用語チェック ＆ 用語集・マイドパリカ クイズ共通ランナー =====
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

    switchView('unit');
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
      const buildScienceHint = (it) => {
        const term = String(it.term || it.answer || '');
        const cleanLen = term.replace(/[・（）()\s]/g, '').length;
        const gMatch = (typeof GLOSSARY !== 'undefined' && Array.isArray(GLOSSARY))
          ? GLOSSARY.find(g => g.term === term)
          : null;
        const parts = [];
        if (gMatch && gMatch.fieldLabel) {
          parts.push(`${gMatch.fieldLabel}${gMatch.gradeLabel ? '・' + gMatch.gradeLabel : ''}の重要用語`);
        } else if (currentUnit && currentUnit.fieldLabel) {
          parts.push(`${currentUnit.fieldLabel}の重要用語`);
        }
        if (cleanLen > 0) parts.push(`全${cleanLen}文字`);
        if (/[ァ-ヶー]/.test(term) && /[一-龥]/.test(term)) parts.push('漢字＋カタカナ表記');
        else if (/^[ァ-ヶー・]+$/.test(term)) parts.push('カタカナ表記');
        else if (/[A-Za-z0-9₀-₉⁺⁻]/.test(term)) parts.push('記号・英数字を含む表記');
        else if (/^[一-龥・]+$/.test(term)) parts.push('漢字表記');
        parts.push('誤答を1つ除外しました');
        return '💡 ヒント：' + parts.join(' ／ ');
      };
      hintTxt.textContent = buildScienceHint(item);
      hintBtn.style.display = 'inline-flex';
      hintBtn.onclick = () => {
        const wrongBtns = Array.from(document.querySelectorAll('#terms-choices .choice-btn'))
          .filter(b => !b.disabled && b.dataset.val !== item.answer);
        if (wrongBtns.length) {
          const drop = wrongBtns[Math.floor(Math.random() * wrongBtns.length)];
          drop.disabled = true;
          drop.classList.add('choice-eliminated');
        }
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
        if (termMode !== 'glossary' && currentUnit) recordUnitAttempt(currentUnit.id, ok);
        if (ok) {
          termCorrect++;
          termCombo++;
          triggerDopamine(termCombo);
        } else {
          termCombo = 0;
          termMissed.push(item);
          if (state.sfx && window.DoparikaSound && window.DoparikaSound.playWrong) window.DoparikaSound.playWrong();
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
              toast(n > 0 ? `⭐ ${n}語をマイドパリカに追加しました！` : 'すべてマイドパリカに登録済みです');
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
        if (currentUnit) recordUnitAttempt(currentUnit.id, ok);
        if (ok) { checkCorrect++; triggerDopamine(checkCorrect); }
        else if (state.sfx && window.DoparikaSound && window.DoparikaSound.playWrong) window.DoparikaSound.playWrong();

        const fb = document.getElementById('check-feedback');
        fb.style.display = 'block';
        const v = document.getElementById('check-verdict');
        v.textContent = ok ? '○ 正解！' : '× もう一歩！';
        v.className = `check-verdict ${ok ? 'ok' : 'ng'}`;
        document.getElementById('check-explain').innerHTML = annotateTerms(item.explain) + (window.DoparikaViz ? window.DoparikaViz.renderExplainCard(currentUnit && currentUnit.id, item.q, item.explain) : '');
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
    drillQuestions = questions;
    drillIdx = 0; drillScore = 0; drillCombo = 0; drillMaxCombo = 0; drillCorrect = 0; drillMissed = [];
    if (drillMode !== 'unit') {
      switchView('unit');
      document.getElementById('unit-badge-label').textContent = drillContext.badge || '総合演習';
      document.getElementById('unit-title-text').textContent = drillContext.title || '演習チャレンジ';
      document.querySelectorAll('.step-tab').forEach(t => t.classList.toggle('active', t.dataset.step === 'drill'));
      document.querySelectorAll('.step-panel').forEach(p => p.classList.remove('active'));
      document.getElementById('panel-drill').classList.add('active');
    }
    renderDrillQuestion();
  }

  function renderDrillQuestion() {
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

  function renderOrderZones(bank, q) {
    const ansZone = document.getElementById('order-answer-zone');
    const bankZone = document.getElementById('order-bank-zone');
    ansZone.innerHTML = orderSelected.length
      ? orderSelected.map((item, idx) => `<button type="button" class="order-tile selected" data-oidx="${idx}">${idx + 1}. ${esc(item.text)}</button>`).join('')
      : '<span style="color:var(--ink-soft);font-size:0.84rem;font-weight:700;">下のタイルを正しい順番にタップしよう</span>';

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
    document.getElementById('order-submit-btn').onclick = () => {
      if (drillAnswered || orderSelected.length < q.words.length) {
        if (!drillAnswered) toast('すべてのタイルを並べてから解答してください');
        return;
      }
      const joined = orderSelected.map(x => x.text).join(q.joiner || ' → ');
      const ok = joined === q.answer;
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
    const attemptUid = (q && q.unitId) || (currentUnit && currentUnit.id);
    if (attemptUid) recordUnitAttempt(attemptUid, ok, q && q.prompt);
    if (ok) {
      drillCorrect++;
      drillCombo++;
      if (drillCombo > drillMaxCombo) drillMaxCombo = drillCombo;
      drillScore += 100 + (drillCombo - 1) * 20;
      triggerDopamine(drillCombo);
    } else {
      drillCombo = 0;
      drillMissed.push(q);
      if (state.sfx && window.DoparikaSound && window.DoparikaSound.playWrong) window.DoparikaSound.playWrong();
    }
    document.getElementById('hud-combo').textContent = String(drillCombo);
    document.getElementById('hud-score').textContent = String(drillScore);

    const eCard = document.getElementById('explain-card');
    const v = document.getElementById('explain-verdict');
    v.textContent = ok ? '🎉 正解！' : '惜しい！ポイント確認';
    v.className = `explain-verdict ${ok ? 'ok' : 'ng'}`;
    document.getElementById('explain-answer-box').textContent = `正解：${q.answer}`;
    document.getElementById('explain-text').innerHTML = annotateTerms(q.explain || '') + (window.DoparikaViz ? window.DoparikaViz.renderExplainCard(q.unitId || (currentUnit && currentUnit.id), q.prompt, q.explain) : '');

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
    if (e.key === 'Enter' && drillAnswered && document.getElementById('view-unit').classList.contains('active') && currentStep === 'drill') {
      e.preventDefault();
      document.getElementById('next-q-btn').click();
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

  // ===== 公式・実験・原理マップ =====
  let flowInitialized = false;
  function initFlowView() {
    const flowData = window.DoparikaFlow;
    if (!flowData) return;
    if (window.DoparikaVideoPlayer) {
      window.DoparikaVideoPlayer.load(flowData.guideUnit, 'flow-video-slot');
    }
    if (flowInitialized) return;
    flowInitialized = true;

    // 4分野 原理リレーマップ
    const relayEl = document.getElementById('era-relay-list');
    relayEl.innerHTML = flowData.eraRelay.map((item, idx) => `
      <div class="era-relay-card">
        <div class="era-relay-top">
          <span class="era-step-badge">STAGE ${item.step} ・ ${esc(item.stage)}（${esc(item.span)}）</span>
          <span class="era-leader-chip">核心テーマ：${esc(item.leader)}</span>
        </div>
        <h3 class="era-relay-title">${esc(item.era)}</h3>
        <p class="era-relay-desc">${annotateTerms(item.summary)}</p>
        <button type="button" class="flow-jump-btn" data-fjump="${item.unitId}">📖 この単元の解説動画＆演習へ →</button>
      </div>
      ${idx < flowData.eraRelay.length - 1 ? `<div class="era-relay-arrow">⬇️ <span>【次の単元へのつながり】${esc(item.triggerToNext)}</span></div>` : ''}
    `).join('');
    relayEl.querySelectorAll('[data-fjump]').forEach(b => b.addEventListener('click', () => openUnit(b.dataset.fjump, 'lesson')));

    // 入試必出4大まとめ表
    const fTb = document.getElementById('formula-tbody');
    if (fTb && flowData.formulaTable) {
      fTb.innerHTML = flowData.formulaTable.map(r => `
        <tr><td><strong>${esc(r.name)}</strong></td><td><strong>${esc(r.formula)}</strong></td><td>${esc(r.unit)}</td><td>${esc(r.note)}</td></tr>
      `).join('');
    }
    const gTb = document.getElementById('gas-tbody');
    if (gTb && flowData.gasTable) {
      gTb.innerHTML = flowData.gasTable.map(r => `
        <tr><td><strong>${esc(r.gas)}</strong></td><td>${esc(r.method)}</td><td>${esc(r.collect)}</td><td>${esc(r.test)}</td></tr>
      `).join('');
    }
    const eTb = document.getElementById('eq-tbody');
    if (eTb && flowData.eqTable) {
      eTb.innerHTML = flowData.eqTable.map(r => `
        <tr><td><strong>${esc(r.name)}</strong></td><td><code>${esc(r.eq)}</code></td><td>${esc(r.point)}</td></tr>
      `).join('');
    }
    const iTb = document.getElementById('indicator-tbody');
    if (iTb && flowData.indicatorTable) {
      iTb.innerHTML = flowData.indicatorTable.map(r => `
        <tr><td><strong>${esc(r.name)}</strong></td><td>${esc(r.target)}</td><td>${esc(r.change)}</td><td>${esc(r.note)}</td></tr>
      `).join('');
    }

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
    fqQuestions = shuffle(window.DoparikaFlow.flowQuizzes || []).slice(0, 10);
    fqIdx = 0; fqScore = 0;
    document.getElementById('fq-body').style.display = 'block';
    document.getElementById('fq-done').style.display = 'none';
    renderFlowQuizQ();
  }

  function renderFlowQuizQ() {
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
      document.getElementById('fq-explain').innerHTML = annotateTerms(q.explain || '') + (window.DoparikaViz ? window.DoparikaViz.renderExplainCard(null, q.prompt, q.explain) : '');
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

  // ===== 用語集 ＆ マイドパリカ =====
  let glossaryInitialized = false;
  let glossaryField = 'all'; // 'all' | 'phy' | 'che' | 'bio' | 'ear' | 'my'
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
          toast('まずは用語の「☆ マイ追加」でマイドパリカに登録しよう！');
          return;
        }
        launchGlossaryQuiz(myItems, '⭐ マイドパリカ クイズ');
      });
    }
    const filteredQuizBtn = document.getElementById('glossary-filtered-quiz-btn');
    if (filteredQuizBtn) {
      filteredQuizBtn.addEventListener('click', () => {
        if (!lastFilteredGlossary.length) {
          toast('表示中の用語がありません');
          return;
        }
        const label = glossaryField === 'my' ? '⭐ マイドパリカ クイズ' : '📖 用語集 ランダム10問クイズ';
        launchGlossaryQuiz(lastFilteredGlossary, label);
      });
    }
    const clearMyBtn = document.getElementById('glossary-clear-my-btn');
    if (clearMyBtn) {
      clearMyBtn.addEventListener('click', () => {
        if (!(state.myTerms || []).length) return;
        if (!window.confirm(`マイドパリカに登録された ${state.myTerms.length}語 をすべて解除しますか？`)) return;
        state.myTerms = [];
        saveState();
        updateMyTermBadges();
        toast('マイドパリカをクリアしました');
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
      const fText = glossaryField === 'my' ? '⭐ マイドパリカ' : (glossaryField === 'all' ? '全分野' : FIELD_META[glossaryField].label);
      metaEl.textContent = `${fText}：${items.length}語を表示中（全${GLOSSARY.length}語収録）`;
    }

    if (!items.length) {
      listEl.innerHTML = glossaryField === 'my'
        ? `<div class="glossary-empty">
             <div style="font-size:2rem;margin-bottom:8px;">⭐</div>
             <h3>マイドパリカはまだ空です</h3>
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
      const fm = FIELD_META[item.field] || { icon: '🔬', label: '理科', badge: 'phy' };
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
    const EX = window.DoparikaExam || {};
    const scopeField = fieldKey === 'weak' ? 'all' : fieldKey;
    const ranked = getWeakUnitRanking(scopeField);
    const weakEntries = ranked.filter(r => r.isWeak);
    const picked = [];
    const used = new Set();

    function pushFromUnit(entry, isWeakFlag) {
      const st = (state.unitStats && state.unitStats[entry.unit.id]) || {};
      const missedSet = new Set(Array.isArray(st.missed) ? st.missed : []);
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
    const EX = window.DoparikaExam || {};
    const allWeak = getWeakUnitRanking('all').filter(r => r.isWeak);
    const weakTopChips = allWeak.slice(0, 3).map(r => `${esc(r.unit.title)}（${r.acc}%）`).join('・');
    const weakCardHtml = `
      <div class="stage-card" style="border:2px solid #f43f5e;background:linear-gradient(180deg,#fff1f2 0%,#ffffff 100%);">
        <span class="q-badge" style="margin-bottom:8px;background:#ffe4e6;color:#be123c;">🎯 苦手単元 集中克服</span>
        <h3 style="margin:0 0 6px;font-size:1.08rem;font-weight:900;">🎯 苦手単元 集中克服演習</h3>
        <p style="margin:0 0 14px;font-size:0.84rem;color:var(--ink-muted);">${allWeak.length ? `苦手単元を中心に集中出題：<strong>${weakTopChips}</strong>${allWeak.length > 3 ? ` 他${allWeak.length - 3}単元` : ''}` : '正答率の低い苦手単元・間違えた問題を自動で優先出題します（まずは通常演習を解くと苦手分析が有効になります）。'}</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn-secondary exam-start-btn" data-ekey="weak" data-ecnt="10" style="padding:8px 14px;font-size:0.82rem;">集中 10問</button>
          <button type="button" class="btn-primary exam-start-btn" data-ekey="weak" data-ecnt="20" style="padding:8px 16px;font-size:0.82rem;">徹底 20問</button>
        </div>
      </div>`;

    const sets = [
      { key: 'phy', title: '⚡ 物理 総仕上げ演習', desc: '光・音・圧力・オームの法則・磁界・運動・仕事とエネルギーの頻出25問', badge: '物理 25問', count: (EX.phy || []).length },
      { key: 'che', title: '🧪 化学 総仕上げ演習', desc: '密度・濃度・気体・化学反応式・質量比計算・イオン・中和の頻出25問', badge: '化学 25問', count: (EX.che || []).length },
      { key: 'bio', title: '🌿 生物 総仕上げ演習', desc: '植物・動物分類・光合成・人体・細胞分裂・メンデルの遺伝・生態系の25問', badge: '生物 25問', count: (EX.bio || []).length },
      { key: 'ear', title: '🌏 地学 総仕上げ演習', desc: '火山・地震計算・地層・湿度と露点・前線・天体（日周/年周/月・金星）の25問', badge: '地学 25問', count: (EX.ear || []).length },
      { key: 'all', title: '🏆 4分野総合 高校入試本番模試', desc: '物理・化学・生物・地学すべてを横断する高校入試レベルの総合30問', badge: '総合 30問', count: (EX.all || []).length }
    ];
    grid.innerHTML = weakCardHtml + sets.map(s => {
      const fWeak = getWeakUnitRanking(s.key).filter(r => r.isWeak);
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
      document.getElementById('tb-phy').textContent = String(b.phy || 0);
      document.getElementById('tb-che').textContent = String(b.che || 0);
      document.getElementById('tb-bio').textContent = String(b.bio || 0);
      document.getElementById('tb-ear').textContent = String(b.ear || 0);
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
      if (!cachedPw || !window.DoparikaPresence) return;
      const res = await window.DoparikaPresence.fetchTeacherStats(cachedPw);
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
        if (!window.DoparikaPresence) return;
        const res = await window.DoparikaPresence.fetchTeacherStats(pw);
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

  if (window.DoparikaPresence && window.DoparikaPresence.start) {
    window.DoparikaPresence.start();
  }

  // 初期描画
  updateMyTermBadges();
  switchView('home');
})();

