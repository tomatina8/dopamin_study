/* ドパタン (DOPATAN) v2 - 1,000語エンジン・3出題形式・マイドパタン・画像追加対応 */
(function () {
  const STORAGE_KEY = 'dopatan_save_v2';
  const BASE_WORDS = window.DopatanWords.items;
  const STAGES = window.DopatanWords.stages;
  const IRREG_TABLE = window.DopatanWords.irregularTable || [];
  const POS_LABEL = window.DopatanWords.POS_LABEL;
  const GRAMMAR = window.DopatanGrammar;
  const ILLUS = window.DopatanIllustrations;
  const SOUND = window.DopatanSound;

  const POS_CLASS = {
    noun: 'pos-noun',
    verb: 'pos-verb',
    adj: 'pos-adj',
    adv: 'pos-adv',
    prep: 'pos-prep',
    pron: 'pos-pron',
    phrase: 'pos-phrase',
    conj: 'pos-conj',
    aux: 'pos-aux'
  };

  // 永続セーブ状態
  let saveData = {
    mastered: {},
    weak: {},
    bestCombo: 0,
    totalScore: 0,
    decks: [
      { id: 'deck_default', name: 'マイドパタン #1', wordIds: [] }
    ],
    activeDeckId: 'deck_default',
    customWords: [],
    daily: {
      grade: 'g1',
      streak: 0,
      bestStreak: 0,
      lastCompletedDate: '',
      completedByDate: {},
      unlockedTitles: [],
      notifyEnabled: false,
      notifyTime: '20:00',
      lastNotifiedDate: ''
    },
    ranking: {
      playerId: '',
      joined: true
    }
  };

  // 実行時状態
  const state = {
    view: 'home',
    studyMode: 'choice', // 'choice' | 'spelling' | 'flashcard'
    questionLimit: 10,
    grammarTab: 'pos',
    irregPattern: 'all',
    prepCat: 'all',
    rankingTab: 'streak',
    activeStageId: 's1',
    activeCustomTitle: '',
    queue: [],
    index: 0,
    score: 0,
    combo: 0,
    maxCombo: 0,
    correctCount: 0,
    missed: [],
    answered: false,
    locked: false,
    currentChoices: [],
    spellHintStep: 0,
    fcFlipped: false,
    codexVisibleCount: 50,
    pendingCustomImg: ''
  };

  function getAllWords() {
    return BASE_WORDS.concat(saveData.customWords || []);
  }

  // ===== 変化形（複数形・過去形・過去分詞・現在分詞・三単現・比較級・最上級）生成 =====
  // ※ 単語図鑑・検索の表示専用（クイズ・今日の10問・マイドパタン出題には一切含めない）
  const UNCOUNTABLE_NOUNS = new Set([
    'water','milk','tea','coffee','juice','music','homework','information','advice','news','money',
    'rice','bread','sugar','salt','air','weather','rain','snow','furniture','luggage','traffic',
    'english','japanese','math','science','history','geography','soccer','tennis','baseball',
    'basketball','volleyball','badminton','golf','judo','kendo','fun','love','peace','luck','health',
    'energy','electricity','pollution','nature','paper','wood','glass','plastic','metal','gold',
    'silver','ice','soup','butter','cheese','meat','beef','pork','chicken','fish','fruit','food',
    'time','work','sleep','help','knowledge','progress','equipment','software','data','research'
  ]);

  const IRREGULAR_PLURALS = {
    child: 'children', man: 'men', woman: 'women', person: 'people', foot: 'feet', tooth: 'teeth',
    mouse: 'mice', goose: 'geese', ox: 'oxen', knife: 'knives', leaf: 'leaves', life: 'lives',
    wife: 'wives', wolf: 'wolves', shelf: 'shelves', half: 'halves', loaf: 'loaves', thief: 'thieves',
    potato: 'potatoes', tomato: 'tomatoes', hero: 'heroes', piano: 'pianos', photo: 'photos',
    radio: 'radios', zoo: 'zoos', studio: 'studios', video: 'videos', sheep: 'sheep', deer: 'deer',
    species: 'species', series: 'series'
  };

  const CVC_DOUBLE_VERBS = new Set([
    'stop','plan','drop','shop','clap','chat','skip','slip','step','trip','wrap','grab','nod','rob',
    'rub','hug','beg','fit','hit','cut','put','set','let','get','sit','run','win','swim','begin',
    'prefer','occur','regret','admit','permit','travel','control','cancel'
  ]);

  const IRREGULAR_ADJ = {
    good: ['better', 'best'],
    well: ['better', 'best'],
    bad: ['worse', 'worst'],
    many: ['more', 'most'],
    much: ['more', 'most'],
    little: ['less', 'least'],
    far: ['farther', 'farthest']
  };

  const SHORT_GRADABLE_ADJ = new Set([
    'big','hot','sad','thin','wet','fat','red','happy','easy','early','busy','heavy','pretty','funny',
    'lucky','angry','dirty','hungry','sleepy','healthy','noisy','cloudy','rainy','sunny','windy','snowy',
    'lazy','crazy','tiny','scary','fast','tall','small','young','old','long','short','high','low','new',
    'nice','large','cute','cold','warm','strong','weak','kind','clean','cheap','rich','poor','safe',
    'slow','smart','sweet','wide','wise','hard','soft','bright','dark','deep','loud','quiet','brave',
    'close','cool','great','late','light','near','quick','simple','clear','fresh','pure','sharp','thick',
    'wild','calm','dry','free','full','proud','rare','rough','smooth','strange','strict','tight','tough'
  ]);

  function isVowel(ch) { return 'aeiou'.includes(ch); }

  function makePlural(word) {
    if (IRREGULAR_PLURALS[word]) return IRREGULAR_PLURALS[word];
    if (UNCOUNTABLE_NOUNS.has(word)) return null;
    if (word.endsWith('s') || word.endsWith('sh') || word.endsWith('ch') || word.endsWith('x') || word.endsWith('z')) {
      return word + 'es';
    }
    if (word.endsWith('y') && word.length >= 2 && !isVowel(word[word.length - 2])) {
      return word.slice(0, -1) + 'ies';
    }
    return word + 's';
  }

  function makeThirdPerson(word) {
    if (word === 'have') return 'has';
    if (word === 'be') return 'is';
    if (word === 'do') return 'does';
    if (word === 'go') return 'goes';
    if (word.endsWith('s') || word.endsWith('sh') || word.endsWith('ch') || word.endsWith('x') || word.endsWith('z') || word.endsWith('o')) {
      return word + 'es';
    }
    if (word.endsWith('y') && word.length >= 2 && !isVowel(word[word.length - 2])) {
      return word.slice(0, -1) + 'ies';
    }
    return word + 's';
  }

  function makeRegularPast(word) {
    if (word.endsWith('e')) return word + 'd';
    if (word.endsWith('y') && word.length >= 2 && !isVowel(word[word.length - 2])) {
      return word.slice(0, -1) + 'ied';
    }
    if (CVC_DOUBLE_VERBS.has(word)) return word + word[word.length - 1] + 'ed';
    return word + 'ed';
  }

  function makeIng(word) {
    if (word === 'be') return 'being';
    if (word.endsWith('ie')) return word.slice(0, -2) + 'ying';
    if (word.endsWith('e') && !word.endsWith('ee') && !word.endsWith('ye') && !word.endsWith('oe')) {
      return word.slice(0, -1) + 'ing';
    }
    if (CVC_DOUBLE_VERBS.has(word)) return word + word[word.length - 1] + 'ing';
    return word + 'ing';
  }

  function makeCompSup(word) {
    if (IRREGULAR_ADJ[word]) return IRREGULAR_ADJ[word];
    if (!SHORT_GRADABLE_ADJ.has(word)) return null;
    if (word.endsWith('e')) return [word + 'r', word + 'st'];
    if (word.endsWith('y') && word.length >= 2 && !isVowel(word[word.length - 2])) {
      const stem = word.slice(0, -1) + 'i';
      return [stem + 'er', stem + 'est'];
    }
    if (['big','hot','sad','thin','wet','fat','red'].includes(word)) {
      const doubled = word + word[word.length - 1];
      return [doubled + 'er', doubled + 'est'];
    }
    return [word + 'er', word + 'est'];
  }

  function buildInflectionIndex() {
    const irregMap = new Map();
    for (const r of IRREG_TABLE) {
      irregMap.set(String(r.base || '').toLowerCase(), r);
    }
    const existingHeadwords = new Set(
      BASE_WORDS.filter(w => w.mode === 'word').map(w => String(w.word || '').trim().toLowerCase())
    );
    const seenForms = new Set();
    const list = [];
    const byBaseId = new Map();

    const addForm = (baseItem, formWord, formLabel) => {
      const fw = String(formWord || '').trim();
      const fwLower = fw.toLowerCase();
      if (!fw || fwLower === String(baseItem.word || '').trim().toLowerCase()) return;
      if (!byBaseId.has(baseItem.id)) byBaseId.set(baseItem.id, []);
      const arr = byBaseId.get(baseItem.id);
      if (!arr.includes(`${formLabel}: ${fw}`)) arr.push(`${formLabel}: ${fw}`);

      // すでに基本見出し語として存在する語や重複変化形は別カードにしない
      if (existingHeadwords.has(fwLower)) return;
      const dedupKey = `${fwLower}::${baseItem.posKey}`;
      if (seenForms.has(dedupKey)) return;
      seenForms.add(dedupKey);

      list.push({
        id: `infl_${baseItem.id}_${fwLower.replace(/[^a-z0-9]/g, '')}`,
        stage: 'inflections',
        word: fw,
        kana: '',
        pos: baseItem.pos,
        posKey: baseItem.posKey,
        meaning: `${baseItem.meaning}（${baseItem.word} の${formLabel}）`,
        source: `変化形・出題対象外（原形：${baseItem.word}）`,
        exampleEn: baseItem.exampleEn || '',
        exampleJa: baseItem.exampleJa || '',
        isInflection: true,
        noQuiz: true,
        baseWord: baseItem.word,
        baseId: baseItem.id,
        formLabel
      });
    };

    for (const w of BASE_WORDS) {
      if (w.mode !== 'word') continue;
      const raw = String(w.word || '').trim();
      if (!/^[a-z]{2,}$/.test(raw)) continue;

      if (w.posKey === 'noun') {
        const pl = makePlural(raw);
        if (pl && pl !== raw) addForm(w, pl, '複数形');
      } else if (w.posKey === 'verb') {
        const s3 = makeThirdPerson(raw);
        if (s3) addForm(w, s3, '三単現');
        const ir = irregMap.get(raw);
        if (ir) {
          String(ir.past || '').split('/').forEach(p => {
            const c = p.trim();
            if (c) addForm(w, c, '過去形');
          });
          if (ir.pp && ir.pp !== ir.past) addForm(w, ir.pp.trim(), '過去分詞');
        } else {
          const past = makeRegularPast(raw);
          addForm(w, past, '過去形・過去分詞');
        }
        const ing = makeIng(raw);
        if (ing) addForm(w, ing, '現在分詞(-ing)');
      } else if (w.posKey === 'adj') {
        const cs = makeCompSup(raw);
        if (cs) {
          addForm(w, cs[0], '比較級');
          addForm(w, cs[1], '最上級');
        }
      }
    }
    return { list, byBaseId };
  }

  const INFLECTION_INDEX = buildInflectionIndex();
  const INFLECTION_WORDS = INFLECTION_INDEX.list;
  const BASE_INFLECTIONS_MAP = INFLECTION_INDEX.byBaseId;

  function getCodexWords() {
    return getAllWords().concat(INFLECTION_WORDS);
  }


  function findWordById(id) {
    return getAllWords().find(w => w.id === id) || null;
  }

  function getActiveDeck() {
    if (!saveData.decks || !saveData.decks.length) {
      saveData.decks = [{ id: 'deck_default', name: 'マイドパタン #1', wordIds: [] }];
      saveData.activeDeckId = 'deck_default';
    }
    return saveData.decks.find(d => d.id === saveData.activeDeckId) || saveData.decks[0];
  }

  function isSavedInActiveDeck(wordId) {
    const deck = getActiveDeck();
    return deck.wordIds.includes(wordId);
  }

  function toggleSaveInActiveDeck(wordId) {
    const deck = getActiveDeck();
    const idx = deck.wordIds.indexOf(wordId);
    let added = false;
    if (idx >= 0) {
      deck.wordIds.splice(idx, 1);
    } else {
      deck.wordIds.unshift(wordId);
      added = true;
    }
    persistSave();
    showToast(added ? `「${deck.name}」に保存しました` : `「${deck.name}」から外しました`);
    return added;
  }

  function loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('dopatan_save_v1');
      if (raw) {
        const p = JSON.parse(raw);
        if (p && typeof p === 'object') {
          saveData.mastered = p.mastered || {};
          saveData.weak = (p.weak && typeof p.weak === 'object') ? p.weak : {};
          saveData.bestCombo = Number(p.bestCombo) || 0;
          saveData.totalScore = Number(p.totalScore) || 0;
          if (Array.isArray(p.decks) && p.decks.length) saveData.decks = p.decks;
          if (p.activeDeckId) saveData.activeDeckId = p.activeDeckId;
          if (Array.isArray(p.customWords)) saveData.customWords = p.customWords;
          if (p.daily && typeof p.daily === 'object') {
            saveData.daily = {
              grade: p.daily.grade || 'g1',
              streak: Number(p.daily.streak) || 0,
              bestStreak: Number(p.daily.bestStreak) || 0,
              lastCompletedDate: String(p.daily.lastCompletedDate || ''),
              completedByDate: (p.daily.completedByDate && typeof p.daily.completedByDate === 'object') ? p.daily.completedByDate : {},
              unlockedTitles: Array.isArray(p.daily.unlockedTitles) ? p.daily.unlockedTitles : [],
              notifyEnabled: Boolean(p.daily.notifyEnabled),
              notifyTime: typeof p.daily.notifyTime === 'string' && /^\d{2}:\d{2}$/.test(p.daily.notifyTime) ? p.daily.notifyTime : '20:00',
              lastNotifiedDate: String(p.daily.lastNotifiedDate || '')
            };
          }
          if (p.ranking && typeof p.ranking === 'object') {
            saveData.ranking = {
              playerId: typeof p.ranking.playerId === 'string' ? p.ranking.playerId : '',
              joined: typeof p.ranking.joined === 'boolean' ? p.ranking.joined : true
            };
          }
        }
      }
    } catch (e) {}
    getActiveDeck();
  }

  function persistSave() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saveData));
    } catch (e) {
      showToast('保存容量がいっぱいです。画像のサイズを小さくするか古い項目を削除してください');
    }
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast-banner');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2100);
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ===== Canvas 短時間・高爽快パーティクル演出 =====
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

    const count = Math.min(34 + combo * 7, 88);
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

    rings.push({
      x, y, r: 14, maxR: combo >= 5 ? 190 : 135,
      color: combo >= 5 ? '#f59e0b' : '#2563eb',
      life: 1, decay: 0.045
    });
    if (combo >= 3) {
      rings.push({ x, y, r: 6, maxR: 240, color: '#38bdf8', life: 1, decay: 0.038 });
    }

    const rayCount = combo >= 5 ? 14 : 8;
    for (let i = 0; i < rayCount; i++) {
      const ang = (Math.PI * 2 * i) / rayCount + Math.random() * 0.2;
      rays.push({
        x, y, ang, len: 24, maxLen: combo >= 5 ? 150 : 96,
        color: palette[i % palette.length],
        life: 1, decay: 0.06
      });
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
      fontSize = '1.55rem';
    } else if (combo >= 5) {
      label = `FEVER! ${combo} COMBO`;
      bg = 'linear-gradient(135deg, #f59e0b, #ef4444)';
      fontSize = '1.48rem';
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
  function switchView(viewName, highlightPosKey) {
    state.view = viewName;
    document.querySelectorAll('.view').forEach(el => {
      el.classList.toggle('active', el.id === `view-${viewName}`);
    });
    document.querySelectorAll('.nav-btn').forEach(btn => {
      const isAct = btn.dataset.view === viewName;
      btn.classList.toggle('active', isAct);
      if (isAct && btn.parentElement) {
        const nav = btn.parentElement;
        const targetLeft = Math.max(0, btn.offsetLeft - (nav.clientWidth - btn.offsetWidth) / 2);
        if (typeof nav.scrollTo === 'function') {
          nav.scrollTo({ left: targetLeft, behavior: 'smooth' });
        } else {
          nav.scrollLeft = targetLeft;
        }
      }
    });

    sendPresenceHeartbeat();
    if (viewName === 'home') renderHome();
    if (viewName === 'my') renderMyDopatan();
    if (viewName === 'codex') {
      state.codexVisibleCount = 50;
      renderCodex();
    }
    if (viewName === 'grammar') renderGrammar(highlightPosKey);
    if (viewName === 'prepositions') renderPrepositions();
    if (viewName === 'ranking') renderRanking(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }


  // ===== 今日の10問（学年別既習範囲・毎日ランダム）＆継続日数・称号システム =====
  const DAILY_GRADES = {
    g1: {
      label: '中1（既習）',
      desc: '出題範囲：中1基礎単語・代名詞（苦手単語を優先出題）',
      stages: ['s1', 's5']
    },
    g2: {
      label: '中2（既習）',
      desc: '出題範囲：中1〜中2単語・代名詞・不規則動詞（苦手単語を優先出題）',
      stages: ['s1', 's2', 's5', 's_irreg']
    },
    g3: {
      label: '中3（既習）',
      desc: '出題範囲：中1〜中3・高校入試・連語・代名詞・不規則動詞（苦手単語を優先出題）',
      stages: ['s1', 's2', 's3', 's4', 's5', 's_irreg']
    }
  };

  const DAILY_TITLES = [
    { id: 't1', days: 1, name: 'ルーキー挑戦者', desc: '今日の10問を初クリア' },
    { id: 't3', days: 3, name: '三日坊主ブレイカー', desc: '3日連続で達成' },
    { id: 't7', days: 7, name: 'ウィークリーマスター', desc: '1週間（7日）継続達成' },
    { id: 't14', days: 14, name: '英語習慣ランナー', desc: '2週間（14日）継続達成' },
    { id: 't30', days: 30, name: 'ドパタン常連エース', desc: '30日継続達成' },
    { id: 't60', days: 60, name: '語彙力の鉄人', desc: '60日継続達成' },
    { id: 't100', days: 100, name: '百日制覇レジェンド', desc: '100日継続達成' },
    { id: 't365', days: 365, name: '英単語グランドマスター', desc: '365日継続の頂点' }
  ];

  function getLocalDateStr(d = new Date()) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function diffCalendarDays(fromYmd, toYmd) {
    if (!fromYmd || !toYmd) return null;
    const a = fromYmd.split('-').map(Number);
    const b = toYmd.split('-').map(Number);
    if (a.length !== 3 || b.length !== 3) return null;
    const t1 = Date.UTC(a[0], a[1] - 1, a[2]);
    const t2 = Date.UTC(b[0], b[1] - 1, b[2]);
    return Math.round((t2 - t1) / 86400000);
  }

  function seededRandom(seedStr) {
    let h = 2166136261;
    for (let i = 0; i < seedStr.length; i++) {
      h ^= seedStr.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    let a = h >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function ensureDailyState() {
    if (!saveData.daily || typeof saveData.daily !== 'object') {
      saveData.daily = { grade: 'g1', streak: 0, bestStreak: 0, lastCompletedDate: '', completedByDate: {}, unlockedTitles: [] };
    }
    const d = saveData.daily;
    if (!DAILY_GRADES[d.grade]) d.grade = 'g1';
    if (!Array.isArray(d.unlockedTitles)) d.unlockedTitles = [];
    if (!d.completedByDate || typeof d.completedByDate !== 'object') d.completedByDate = {};
    if (typeof d.notifyEnabled !== 'boolean') d.notifyEnabled = false;
    if (typeof d.notifyTime !== 'string' || !/^\d{2}:\d{2}$/.test(d.notifyTime)) d.notifyTime = '20:00';
    if (typeof d.lastNotifiedDate !== 'string') d.lastNotifiedDate = '';
    return d;
  }

  // 2日連続で取り組めなければリセット（diff >= 3 で前日・前々日の2日連続未実施）
  function syncDailyStreak() {
    const d = ensureDailyState();
    const today = getLocalDateStr();
    let wasReset = false;
    if (d.lastCompletedDate) {
      const diff = diffCalendarDays(d.lastCompletedDate, today);
      if (diff !== null && diff >= 3 && d.streak > 0) {
        d.streak = 0;
        wasReset = true;
        persistSave();
      }
    }
    return { d, today, wasReset };
  }

  function recordWordPerformance(wordId, isCorrect) {
    if (!wordId) return;
    if (!saveData.weak || typeof saveData.weak !== 'object') saveData.weak = {};
    if (!isCorrect) {
      const prev = saveData.weak[wordId] || { score: 0, misses: 0, lastWrongAt: 0 };
      saveData.weak[wordId] = {
        score: Math.min(20, (Number(prev.score) || 0) + 2),
        misses: (Number(prev.misses) || 0) + 1,
        lastWrongAt: Date.now()
      };
    } else if (saveData.weak[wordId]) {
      const nextScore = (Number(saveData.weak[wordId].score) || 0) - 1;
      if (nextScore <= 0) delete saveData.weak[wordId];
      else saveData.weak[wordId].score = nextScore;
    }
  }

  function isWeakWord(wordId) {
    return Boolean(saveData.weak && saveData.weak[wordId] && Number(saveData.weak[wordId].score) > 0);
  }

  function getDailyWeakWords(grade) {
    const cfg = DAILY_GRADES[grade] || DAILY_GRADES.g1;
    const stageSet = new Set(cfg.stages);
    return BASE_WORDS.filter(w => stageSet.has(w.stage) && isWeakWord(w.id));
  }

  function seededShuffle(items, seedStr) {
    const rng = seededRandom(seedStr);
    const arr = items.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  }

  function getDaily5Items(grade, dateStr) {
    const cfg = DAILY_GRADES[grade] || DAILY_GRADES.g1;
    const stageSet = new Set(cfg.stages);
    const pool = BASE_WORDS.filter(w => stageSet.has(w.stage));

    // Tier 1: 苦手単語（苦手スコア降順 → 直近ミス降順 → 日付シードでタイブレーク）
    const tieRng = seededRandom(`dopatan-daily10:${dateStr}:${grade}:weak`);
    const weakTagged = pool
      .filter(w => isWeakWord(w.id))
      .map(w => ({ w, info: saveData.weak[w.id], tie: tieRng() }));
    weakTagged.sort((a, b) => {
      const sDiff = (Number(b.info.score) || 0) - (Number(a.info.score) || 0);
      if (sDiff !== 0) return sDiff;
      const tDiff = (Number(b.info.lastWrongAt) || 0) - (Number(a.info.lastWrongAt) || 0);
      if (tDiff !== 0) return tDiff;
      return a.tie - b.tie;
    });

    const MAX_WEAK = 7;
    const selected = weakTagged.slice(0, MAX_WEAK).map(x => x.w);
    const selectedIds = new Set(selected.map(w => w.id));

    // Tier 2: 未習得単語 → Tier 3: 習得済み復習単語 で残りを10問まで補完
    if (selected.length < 10) {
      const unmastered = seededShuffle(
        pool.filter(w => !selectedIds.has(w.id) && !saveData.mastered[w.id]),
        `dopatan-daily10:${dateStr}:${grade}:unm`
      );
      for (const w of unmastered) {
        if (selected.length >= 10) break;
        selected.push(w);
        selectedIds.add(w.id);
      }
    }
    if (selected.length < 10) {
      const review = seededShuffle(
        pool.filter(w => !selectedIds.has(w.id)),
        `dopatan-daily10:${dateStr}:${grade}:rev`
      );
      for (const w of review) {
        if (selected.length >= 10) break;
        selected.push(w);
        selectedIds.add(w.id);
      }
    }

    return seededShuffle(selected, `dopatan-daily10:${dateStr}:${grade}:order`);
  }

  function getActiveTitleForStreak(streak, unlockedIds) {
    let best = null;
    for (const t of DAILY_TITLES) {
      if (streak >= t.days || (unlockedIds && unlockedIds.includes(t.id))) {
        best = t;
      }
    }
    return best;
  }

  function renderDailyCard() {
    const card = document.getElementById('daily-card');
    if (!card) return;
    const { d, today, wasReset } = syncDailyStreak();
    const now = new Date();
    const dateEl = document.getElementById('daily-date-label');
    if (dateEl) dateEl.textContent = `${now.getMonth() + 1}月${now.getDate()}日`;

    const diff = d.lastCompletedDate ? diffCalendarDays(d.lastCompletedDate, today) : null;
    const doneToday = diff === 0;
    const missedYesterday = diff === 2 && d.streak > 0;

    const statusPill = document.getElementById('daily-status-pill');
    const streakNote = document.getElementById('daily-streak-note');
    if (statusPill) {
      statusPill.className = 'daily-status-pill' + (doneToday ? ' done' : missedYesterday ? ' warn' : '');
      statusPill.textContent = doneToday ? '本日クリア済み' : missedYesterday ? '今日クリアで継続セーフ' : '未挑戦';
    }
    if (streakNote) {
      streakNote.className = 'daily-streak-rule' + (missedYesterday || wasReset ? ' warn' : '');
      streakNote.textContent = wasReset
        ? '2日連続未実施のためリセットされました'
        : missedYesterday
          ? '昨日お休み！今日取り組めば継続します'
          : '2日連続で未実施だとリセット';
    }

    const numEl = document.getElementById('daily-streak-num');
    if (numEl) numEl.textContent = String(d.streak);

    const unlockedSet = new Set(d.unlockedTitles);
    const activeTitle = getActiveTitleForStreak(d.streak, d.unlockedTitles);
    const curTitleEl = document.getElementById('daily-current-title');
    if (curTitleEl) curTitleEl.textContent = activeTitle ? activeTitle.name : 'チャレンジャー見習い';

    const nextTitle = DAILY_TITLES.find(t => d.streak < t.days);
    const nextEl = document.getElementById('daily-next-hint');
    const fillEl = document.getElementById('daily-progress-fill');
    if (nextTitle) {
      const rem = Math.max(1, nextTitle.days - d.streak);
      if (nextEl) nextEl.textContent = `次「${nextTitle.name}」まであと ${rem}日`;
      const prevDays = DAILY_TITLES.filter(t => t.days < nextTitle.days).reduce((m, t) => Math.max(m, t.days), 0);
      const span = Math.max(1, nextTitle.days - prevDays);
      const pct = Math.max(0, Math.min(100, Math.round(((d.streak - prevDays) / span) * 100)));
      if (fillEl) fillEl.style.width = `${pct}%`;
    } else {
      if (nextEl) nextEl.textContent = 'すべての称号をコンプリート！';
      if (fillEl) fillEl.style.width = '100%';
    }

    document.querySelectorAll('#daily-grade-row .daily-grade-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.dgrade === d.grade);
    });
    const scopeEl = document.getElementById('daily-scope-desc');
    if (scopeEl) {
      const weakCnt = getDailyWeakWords(d.grade).length;
      const weakNote = weakCnt > 0
        ? `｜苦手単語 ${Math.min(weakCnt, 7)}語を優先出題中（登録計${weakCnt}語）`
        : '｜間違えた単語は自動で苦手登録され優先出題されます';
      scopeEl.textContent = DAILY_GRADES[d.grade].desc + weakNote;
    }

    const startBtn = document.getElementById('start-daily5-btn');
    if (startBtn) {
      startBtn.textContent = doneToday ? '今日の10問をもう一度練習 →' : '今日の10問に挑戦 →';
    }

    const titlesBtn = document.getElementById('toggle-titles-btn');
    if (titlesBtn) titlesBtn.textContent = `称号一覧 (${unlockedSet.size}/${DAILY_TITLES.length})`;

    const bestEl = document.getElementById('daily-best-streak-label');
    if (bestEl) bestEl.textContent = `最高記録：${d.bestStreak || 0}日`;

    const tGrid = document.getElementById('titles-grid');
    if (tGrid) {
      tGrid.innerHTML = DAILY_TITLES.map(t => {
        const ok = unlockedSet.has(t.id);
        return `
          <div class="title-chip ${ok ? 'unlocked' : ''}">
            <div class="title-chip-days">${t.days}日達成 ${ok ? '・解放済み' : '・未解放'}</div>
            <div class="title-chip-name">${escapeHtml(t.name)}</div>
            <div class="title-chip-desc">${escapeHtml(t.desc)}</div>
          </div>
        `;
      }).join('');
    }
    renderDailyNotifyUI();
  }

  function startDaily5Quiz() {
    const { d, today } = syncDailyStreak();
    const grade = d.grade || 'g1';
    const items = getDaily5Items(grade, today);
    const label = DAILY_GRADES[grade].label;
    startStage('daily_5', items, `今日の10問・${label}`);
  }

  function recordDaily5Completion() {
    const { d, today } = syncDailyStreak();
    const diff = d.lastCompletedDate ? diffCalendarDays(d.lastCompletedDate, today) : null;
    const alreadyToday = diff === 0;
    const newlyUnlocked = [];

    if (!alreadyToday) {
      if (diff === 1 || diff === 2) {
        d.streak = (d.streak || 0) + 1;
      } else {
        d.streak = 1;
      }
      d.lastCompletedDate = today;
      d.bestStreak = Math.max(d.bestStreak || 0, d.streak);
    }

    if (!Array.isArray(d.completedByDate[today])) d.completedByDate[today] = [];
    if (!d.completedByDate[today].includes(d.grade)) d.completedByDate[today].push(d.grade);

    for (const t of DAILY_TITLES) {
      if (d.streak >= t.days && !d.unlockedTitles.includes(t.id)) {
        d.unlockedTitles.push(t.id);
        newlyUnlocked.push(t);
      }
    }
    persistSave();
    syncBackgroundPushState(d);
    return { streak: d.streak, alreadyToday, newlyUnlocked };
  }

  const PUSH_DEVICE_KEY = 'dopatan_push_device_id_v1';
  const pushServerState = {
    checked: false,
    configured: false,
    vapidPublicKey: null,
    subscribed: false
  };

  function getOrCreatePushDeviceId() {
    try {
      let id = localStorage.getItem(PUSH_DEVICE_KEY);
      if (id && /^[a-zA-Z0-9_-]{8,64}$/.test(id)) return id;
      id = 'dev_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 12);
      localStorage.setItem(PUSH_DEVICE_KEY, id);
      return id;
    } catch (e) {
      return 'dev_' + Math.random().toString(36).slice(2, 14);
    }
  }

  function urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const raw = atob(base64);
    const out = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }

  function canUsePushApi() {
    return (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')
      && 'serviceWorker' in navigator
      && 'PushManager' in window;
  }

  async function initPushServerStatus() {
    if (!canUsePushApi()) {
      pushServerState.checked = true;
      renderDailyNotifyUI();
      return;
    }
    try {
      const res = await fetch('/api/dopatan/push', { method: 'GET', cache: 'no-store' });
      if (!res.ok) throw new Error('push api unavailable');
      const data = await res.json();
      pushServerState.checked = true;
      pushServerState.configured = Boolean(data && data.configured && data.vapidPublicKey);
      pushServerState.vapidPublicKey = pushServerState.configured ? data.vapidPublicKey : null;

      if (pushServerState.configured) {
        const reg = await navigator.serviceWorker.ready;
        const sub = await reg.pushManager.getSubscription();
        pushServerState.subscribed = Boolean(sub);
        const d = ensureDailyState();
        if (d.notifyEnabled && Notification.permission === 'granted') {
          if (sub) {
            syncBackgroundPushState(d);
          } else {
            await subscribeBackgroundPush(d);
          }
        }
      }
    } catch (e) {
      pushServerState.checked = true;
      pushServerState.configured = false;
    }
    renderDailyNotifyUI();
  }

  async function subscribeBackgroundPush(d) {
    if (!pushServerState.configured || !pushServerState.vapidPublicKey || !canUsePushApi()) {
      return false;
    }
    try {
      const reg = await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(pushServerState.vapidPublicKey)
        });
      }
      const res = await fetch('/api/dopatan/push', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'subscribe',
          deviceId: getOrCreatePushDeviceId(),
          subscription: sub.toJSON(),
          notifyTime: d.notifyTime || '20:00',
          tzOffsetMin: new Date().getTimezoneOffset(),
          lastCompletedDate: d.lastCompletedDate || '',
          streak: d.streak || 0
        })
      });
      const data = await res.json();
      pushServerState.subscribed = Boolean(res.ok && data && data.ok);
      renderDailyNotifyUI();
      return pushServerState.subscribed;
    } catch (e) {
      pushServerState.subscribed = false;
      renderDailyNotifyUI();
      return false;
    }
  }

  async function unsubscribeBackgroundPush() {
    pushServerState.subscribed = false;
    if (!canUsePushApi()) return;
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        try { await sub.unsubscribe(); } catch (e) {}
      }
      if (pushServerState.configured) {
        await fetch('/api/dopatan/push', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'unsubscribe',
            deviceId: getOrCreatePushDeviceId()
          })
        });
      }
    } catch (e) {}
    renderDailyNotifyUI();
  }

  async function syncBackgroundPushState(d) {
    if (!pushServerState.configured || !d || !d.notifyEnabled) return;
    try {
      await fetch('/api/dopatan/push', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'sync',
          deviceId: getOrCreatePushDeviceId(),
          notifyTime: d.notifyTime || '20:00',
          tzOffsetMin: new Date().getTimezoneOffset(),
          lastCompletedDate: d.lastCompletedDate || '',
          streak: d.streak || 0,
          enabled: Boolean(d.notifyEnabled)
        })
      });
    } catch (e) {}
  }

  function renderDailyNotifyUI() {
    const d = ensureDailyState();
    const toggleBtn = document.getElementById('daily-notify-toggle');
    const timeInput = document.getElementById('daily-notify-time');
    const statusEl = document.getElementById('daily-notify-status');
    const supported = typeof window.Notification !== 'undefined';

    if (timeInput && timeInput.value !== d.notifyTime) {
      timeInput.value = d.notifyTime;
    }
    if (toggleBtn) {
      const isOn = Boolean(d.notifyEnabled) && supported && Notification.permission === 'granted';
      toggleBtn.classList.toggle('on', isOn);
      toggleBtn.textContent = isOn ? 'ON' : 'OFF';
      toggleBtn.setAttribute('aria-pressed', isOn ? 'true' : 'false');
    }
    if (statusEl) {
      if (!supported) {
        statusEl.className = 'daily-notify-status';
        statusEl.textContent = 'この環境では通知非対応（iPhoneはホーム画面に追加したアプリから利用可能）';
      } else if (Notification.permission === 'denied') {
        statusEl.className = 'daily-notify-status';
        statusEl.textContent = 'ブラウザ設定で通知がブロックされています';
      } else if (d.notifyEnabled && Notification.permission === 'granted') {
        statusEl.className = 'daily-notify-status on';
        if (pushServerState.subscribed) {
          statusEl.textContent = `バックグラウンド配信ON（毎日 ${d.notifyTime} 頃に未実施なら通知）`;
        } else if (pushServerState.configured) {
          statusEl.textContent = `毎日 ${d.notifyTime} 頃に未実施なら通知します（Push同期中）`;
        } else {
          statusEl.textContent = `毎日 ${d.notifyTime} 以降に未実施なら通知（バックグラウンド配信はKV/VAPID設定後に自動有効化）`;
        }
      } else {
        statusEl.className = 'daily-notify-status';
        statusEl.textContent = pushServerState.configured
          ? '通知オフ（ONにするとアプリ終了中でも指定時刻に配信）'
          : '通知オフ（ONにすると設定時刻にリマインド）';
      }
    }
  }

  function showDailyNotification(title, body) {
    if (typeof window.Notification === 'undefined' || Notification.permission !== 'granted') return;
    const opts = {
      body,
      icon: './icons/icon-192.png',
      badge: './icons/icon-192.png',
      tag: 'dopatan-daily10-reminder',
      renotify: true
    };
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.ready
        .then((reg) => reg.showNotification(title, opts))
        .catch(() => { try { new Notification(title, opts); } catch (e) {} });
    } else {
      try { new Notification(title, opts); } catch (e) {}
    }
  }

  function checkAndFireDailyReminder() {
    const { d, today } = syncDailyStreak();
    if (!d.notifyEnabled) return;
    if (pushServerState.subscribed) return; // バックグラウンドPush有効時はサーバー配信に任せる
    if (typeof window.Notification === 'undefined' || Notification.permission !== 'granted') return;
    // 今日すでにクリア済みなら通知しない
    if (d.lastCompletedDate === today) return;
    // 今日すでに通知済みなら重複通知しない
    if (d.lastNotifiedDate === today) return;

    const parts = String(d.notifyTime || '20:00').split(':').map(Number);
    const targetMin = (parts[0] || 0) * 60 + (parts[1] || 0);
    const now = new Date();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    if (nowMin < targetMin) return;

    const diff = d.lastCompletedDate ? diffCalendarDays(d.lastCompletedDate, today) : null;
    const body = (diff === 2 && d.streak > 0)
      ? `昨日お休みでした！今日「今日の10問」をクリアすると連続 ${d.streak}日が継続します。`
      : '「今日の10問」がまだ未実施です！今すぐ挑戦して連続記録を伸ばしましょう。';

    showDailyNotification('ドパタン｜今日の10問リマインダー', body);
    d.lastNotifiedDate = today;
    persistSave();
  }

  let dailyNotifyTimer = null;
  function startDailyNotifyScheduler() {
    if (dailyNotifyTimer) clearInterval(dailyNotifyTimer);
    initPushServerStatus();
    checkAndFireDailyReminder();
    dailyNotifyTimer = setInterval(checkAndFireDailyReminder, 30000);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        renderDailyCard();
        checkAndFireDailyReminder();
      }
    });
  }



  // ===== オンラインランキング（継続日数・スコア） =====
  const rankingCache = {
    online: false,
    source: 'local',
    loaded: false,
    streakTop: [],
    scoreTop: [],
    myRank: null,
    totalPlayers: 0
  };

  function getAnonDisplayName(playerId) {
    const tag = String(playerId || '').replace(/[^a-zA-Z0-9]/g, '').slice(-4).toUpperCase().padStart(4, '0');
    return `プレイヤー #${tag}`;
  }

  function ensureRankingProfile() {
    if (!saveData.ranking || typeof saveData.ranking !== 'object') {
      saveData.ranking = { playerId: '', joined: true };
    }
    if (typeof saveData.ranking.joined !== 'boolean') {
      saveData.ranking.joined = true;
    }
    if (!saveData.ranking.playerId || saveData.ranking.playerId.length < 8) {
      saveData.ranking.playerId = 'plr_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
      persistSave();
    }
    return saveData.ranking;
  }

  function buildMyRankingPayload() {
    const r = ensureRankingProfile();
    const { d } = syncDailyStreak();
    const activeTitle = getActiveTitleForStreak(d.streak, d.unlockedTitles);
    const masteredCount = getAllWords().filter(w => saveData.mastered[w.id]).length;
    return {
      playerId: r.playerId,
      name: getAnonDisplayName(r.playerId),
      grade: d.grade || 'g1',
      title: activeTitle ? activeTitle.name : 'チャレンジャー見習い',
      streak: Number(d.streak) || 0,
      bestStreak: Number(d.bestStreak) || 0,
      score: Number(saveData.totalScore) || 0,
      mastered: masteredCount
    };
  }

  function applyRankingData(data) {
    rankingCache.loaded = true;
    rankingCache.online = Boolean(data && data.online);
    rankingCache.source = (data && data.source) || 'local';
    rankingCache.streakTop = Array.isArray(data && data.streakTop) ? data.streakTop : [];
    rankingCache.scoreTop = Array.isArray(data && data.scoreTop) ? data.scoreTop : [];
    rankingCache.myRank = (data && data.myRank) || null;
    rankingCache.totalPlayers = Number(data && data.totalPlayers) || 0;
  }

  async function fetchOnlineRanking() {
    const r = ensureRankingProfile();
    if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
      rankingCache.online = false;
      rankingCache.loaded = true;
      return false;
    }
    try {
      const res = await fetch(`/api/dopatan/ranking?playerId=${encodeURIComponent(r.playerId)}`, {
        method: 'GET',
        cache: 'no-store'
      });
      if (!res.ok) throw new Error('ranking fetch failed');
      const data = await res.json();
      if (data && data.ok) {
        applyRankingData(data);
        return true;
      }
    } catch (e) {}
    rankingCache.online = false;
    rankingCache.loaded = true;
    return false;
  }

  async function submitOnlineRanking(showFeedback) {
    const r = ensureRankingProfile();
    if (!r.joined) return false;
    const payload = buildMyRankingPayload();
    if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
      rankingCache.online = false;
      rankingCache.loaded = true;
      if (showFeedback) showToast('ローカル環境のため端末内に保存しました（公開サイトで自動同期）');
      renderRanking(false);
      return false;
    }
    try {
      const res = await fetch('/api/dopatan/ranking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'submit', ...payload })
      });
      const data = await res.json();
      if (res.ok && data && data.ok) {
        applyRankingData(data);
        if (showFeedback) showToast('オンラインランキングに記録を更新しました！');
        renderRanking(false);
        return true;
      }
    } catch (e) {}
    rankingCache.online = false;
    if (showFeedback) showToast('オンライン接続できなかったためローカル表示中です');
    renderRanking(false);
    return false;
  }

  async function removeFromOnlineRanking() {
    const r = ensureRankingProfile();
    r.joined = false;
    persistSave();
    if (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1') {
      try {
        const res = await fetch('/api/dopatan/ranking', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'remove', playerId: r.playerId })
        });
        const data = await res.json();
        if (res.ok && data && data.ok) applyRankingData(data);
      } catch (e) {}
    }
    rankingCache.myRank = null;
    showToast('ランキングから退出しました');
    renderRanking(false);
  }

  function syncRankingAuto() { return;
    const r = ensureRankingProfile();
    if (r.joined) {
      submitOnlineRanking(false);
    }
  }

  function renderRanking(shouldFetch) {
    const r = ensureRankingProfile();
    const { d } = syncDailyStreak();
    const myStreakEl = document.getElementById('rank-my-streak');
    const myScoreEl = document.getElementById('rank-my-score');
    const myPosEl = document.getElementById('rank-my-pos');
    const anonIdEl = document.getElementById('rank-my-anon-id');
    const submitBtn = document.getElementById('ranking-submit-btn');
    const leaveBtn = document.getElementById('ranking-leave-btn');
    const connPill = document.getElementById('ranking-conn-pill');
    const boardTitle = document.getElementById('ranking-board-title');
    const totalEl = document.getElementById('ranking-total-players');
    const listEl = document.getElementById('ranking-list');

    if (myStreakEl) myStreakEl.textContent = `${d.streak || 0}日`;
    if (myScoreEl) myScoreEl.textContent = `${(saveData.totalScore || 0).toLocaleString()} pt`;
    if (anonIdEl) anonIdEl.textContent = getAnonDisplayName(r.playerId);
    if (submitBtn) submitBtn.textContent = r.joined ? '記録を送信・更新' : 'ランキングに参加する';
    if (leaveBtn) leaveBtn.style.display = r.joined ? 'inline-flex' : 'none';

    document.querySelectorAll('#ranking-tab-bar .ranking-tab').forEach(btn => {
      const act = btn.dataset.rtab === state.rankingTab;
      btn.classList.toggle('active', act);
      btn.setAttribute('aria-selected', act ? 'true' : 'false');
    });

    if (shouldFetch) {
      if (connPill) {
        connPill.className = 'ranking-conn-pill';
        connPill.textContent = '同期中…';
      }
      fetchOnlineRanking().then(() => renderRanking(false));
    }

    if (connPill) {
      if (rankingCache.online) {
        connPill.className = 'ranking-conn-pill online';
        connPill.textContent = rankingCache.source === 'cloudflare-kv' ? 'オンライン同期中（KV）' : 'オンライン同期中';
      } else {
        connPill.className = 'ranking-conn-pill';
        connPill.textContent = 'ローカル表示（公開サイトで自動同期）';
      }
    }

    const isStreak = state.rankingTab === 'streak';
    if (boardTitle) boardTitle.textContent = isStreak ? '継続日数トップ50' : '累計スコアトップ50';

    let rows = [];
    let totalPlayers = rankingCache.totalPlayers;
    let streakRankText = '-';
    let scoreRankText = '-';

    if (rankingCache.online) {
      rows = isStreak ? rankingCache.streakTop : rankingCache.scoreTop;
      if (rankingCache.myRank) {
        if (rankingCache.myRank.streakRank) streakRankText = `${rankingCache.myRank.streakRank}位`;
        if (rankingCache.myRank.scoreRank) scoreRankText = `${rankingCache.myRank.scoreRank}位`;
      }
    } else if (r.joined) {
      const me = buildMyRankingPayload();
      rows = [{ rank: 1, id: me.playerId, name: me.name, grade: me.grade, title: me.title, streak: me.streak, bestStreak: me.bestStreak, score: me.score, mastered: me.mastered }];
      totalPlayers = 1;
      streakRankText = '1位(ローカル)';
      scoreRankText = '1位(ローカル)';
    }

    if (myPosEl) myPosEl.textContent = `${streakRankText} / ${scoreRankText}`;
    if (totalEl) totalEl.textContent = `参加者：${totalPlayers}人`;

    if (!listEl) return;
    if (!rows.length) {
      listEl.innerHTML = `<div class="ranking-empty">現在ランキングは非表示設定です。「ランキングに参加する」を押すと匿名IDで参加できます。</div>`;
      return;
    }

    const gradeMap = { g1: '中1', g2: '中2', g3: '中3' };
    listEl.innerHTML = rows.map(row => {
      const isMe = row.id === r.playerId;
      const badgeCls = row.rank === 1 ? 'r1' : row.rank === 2 ? 'r2' : row.rank === 3 ? 'r3' : '';
      const mainVal = isStreak ? `${row.streak}日連続` : `${Number(row.score || 0).toLocaleString()} pt`;
      const subVal = isStreak ? `${Number(row.score || 0).toLocaleString()} pt` : `${row.streak}日連続`;
      return `
        <div class="ranking-row ${isMe ? 'is-me' : ''}">
          <div class="ranking-rank-badge ${badgeCls}">${row.rank}</div>
          <div class="ranking-user-info">
            <div class="ranking-user-top">
              <span class="ranking-user-name">${escapeHtml(row.name)}</span>
              <span class="ranking-grade-tag">${gradeMap[row.grade] || '中1'}</span>
              ${isMe ? '<span class="ranking-me-tag">あなた</span>' : ''}
            </div>
            <div class="ranking-user-title">${escapeHtml(row.title || 'チャレンジャー見習い')}</div>
          </div>
          <div class="ranking-metric-col">
            <div class="ranking-metric-main">${mainVal}</div>
            <div class="ranking-metric-sub">${subVal}</div>
          </div>
        </div>
      `;
    }).join('');
  }

  // ===== ホーム画面 =====
  function renderHome() {
    const allWords = getAllWords();
    const masteredCount = allWords.filter(w => saveData.mastered[w.id]).length;
    document.getElementById('stat-mastered').textContent = `${masteredCount}/${allWords.length}`;
    document.getElementById('stat-combo').textContent = String(saveData.bestCombo);
    document.getElementById('stat-score').textContent = saveData.totalScore.toLocaleString();
    renderDailyCard();

    document.querySelectorAll('.mode-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mode === state.studyMode);
    });
    document.querySelectorAll('.limit-btn').forEach(btn => {
      btn.classList.toggle('active', Number(btn.dataset.limit) === state.questionLimit);
    });

    const modeName = state.studyMode === 'spelling' ? '綴り入力で挑戦 →'
      : state.studyMode === 'flashcard' ? 'カードで暗記 →' : '4択で挑戦 →';

    const grid = document.getElementById('stage-grid');
    grid.innerHTML = STAGES.map(st => {
      const pool = st.id === 's6' ? BASE_WORDS : BASE_WORDS.filter(w => w.stage === st.id);
      const done = pool.filter(w => saveData.mastered[w.id]).length;
      const pct = pool.length ? Math.round((done / pool.length) * 100) : 0;
      return `
        <button class="stage-card" data-stage="${st.id}" type="button">
          <div class="stage-top">
            <span class="stage-tag ${st.tagClass}">${escapeHtml(st.tag)}</span>
            <span class="stage-count">収録 ${pool.length}語</span>
          </div>
          <h3 class="stage-title">${escapeHtml(st.title)}</h3>
          <p class="stage-desc">${escapeHtml(st.desc)}</p>
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
          <div class="stage-footer">
            <span>習得 ${done}/${pool.length} (${pct}%)</span>
            <span class="stage-play-cta">${modeName}</span>
          </div>
        </button>`;
    }).join('');

    grid.querySelectorAll('.stage-card').forEach(card => {
      card.addEventListener('click', () => startStage(card.dataset.stage));
    });
  }

  // ===== ダミー選択肢の自動生成 (1,000語対応) =====
  function buildChoicesForItem(item) {
    if (Array.isArray(item.distractors) && item.distractors.length >= 3) {
      return shuffle([item.answer, ...item.distractors.slice(0, 3)]);
    }
    const all = getAllWords();
    const samePos = all.filter(w => w.id !== item.id && w.posKey === item.posKey && w.meaning !== item.meaning);
    const others = all.filter(w => w.id !== item.id && w.meaning !== item.meaning);
    const picked = [];
    const used = new Set([item.meaning]);
    for (const pool of [shuffle(samePos), shuffle(others)]) {
      for (const cand of pool) {
        if (picked.length >= 3) break;
        if (!used.has(cand.meaning)) {
          used.add(cand.meaning);
          picked.push(cand.meaning);
        }
      }
      if (picked.length >= 3) break;
    }
    return shuffle([item.answer || item.meaning, ...picked]);
  }

  // 綴り入力用の正解テキスト正規化
  function getSpellingTarget(item) {
    if (item.mode === 'fill') {
      return String(item.answer || item.word).trim();
    }
    return String(item.word)
      .replace(/\s*~\s*/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function normalizeSpell(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[’']/g, "'")
      .replace(/\s+/g, ' ')
      .trim();
  }

  function buildSpellMask(target, step) {
    if (step <= 0) return '';
    const chars = target.split('');
    return chars.map((ch, idx) => {
      if (ch === ' ' || ch === '-' || ch === "'") return ch;
      if (idx === 0) return ch;
      if (step >= 2 && idx % 2 === 0) return ch;
      return '_';
    }).join(' ');
  }

  // ===== クイズ開始 =====
  function startStage(stageId, customItems, customTitle, overrideMode) {
    if (overrideMode) state.studyMode = overrideMode;
    state.activeStageId = stageId;
    state.activeCustomTitle = customTitle || '';

    const pool = customItems
      ? customItems.slice()
      : (stageId === 's6' ? BASE_WORDS.slice() : BASE_WORDS.filter(w => w.stage === stageId));

    if (!pool.length) {
      showToast('出題できる単語がありません。単語を追加してください。');
      return;
    }

    const limit = customItems
      ? pool.length
      : (state.questionLimit === 0 ? pool.length : Math.min(state.questionLimit, pool.length));

    if (customItems) {
      state.queue = shuffle(pool).slice(0, limit);
    } else {
      // 通常ステージ演習でも苦手単語を優先出題（最大65%）
      const weakInPool = pool.filter(w => isWeakWord(w.id));
      weakInPool.sort((a, b) => {
        const ia = saveData.weak[a.id] || {};
        const ib = saveData.weak[b.id] || {};
        const scDiff = (Number(ib.score) || 0) - (Number(ia.score) || 0);
        if (scDiff !== 0) return scDiff;
        return (Number(ib.lastWrongAt) || 0) - (Number(ia.lastWrongAt) || 0);
      });
      const restInPool = shuffle(pool.filter(w => !isWeakWord(w.id)));
      const maxWeak = Math.min(weakInPool.length, Math.round(limit * 0.65));
      const picked = weakInPool.slice(0, maxWeak).concat(restInPool.slice(0, limit - maxWeak));
      if (picked.length < limit) {
        picked.push(...weakInPool.slice(maxWeak, maxWeak + (limit - picked.length)));
      }
      state.queue = shuffle(picked);
    }
    state.index = 0;
    state.score = 0;
    state.combo = 0;
    state.maxCombo = 0;
    state.correctCount = 0;
    state.missed = [];
    state.answered = false;
    state.locked = false;

    const stObj = STAGES.find(s => s.id === stageId);
    const modeTag = state.studyMode === 'spelling' ? '【綴り】'
      : state.studyMode === 'flashcard' ? '【カード】' : '【4択】';
    document.getElementById('hud-stage-name').textContent =
      `${modeTag}${customTitle || (stObj ? stObj.title : 'ドパタン')}`;

    switchView('quiz');
    renderQuestion();
  }

  function updateSaveButtonUI(btn, wordId) {
    const saved = isSavedInActiveDeck(wordId);
    btn.classList.toggle('saved', saved);
    btn.textContent = saved ? '★ 保存済み' : '＋ マイドパタン';
  }

  function renderReadingSpoiler(container, label, kana) {
    if (!kana) {
      container.textContent = '';
      return;
    }
    container.innerHTML = `
      <button type="button" class="reading-spoiler" aria-expanded="false" title="タップして読みを表示">
        <span class="reading-spoiler-label">${escapeHtml(label)}：</span>
        <span class="reading-spoiler-mask">タップして表示</span>
        <span class="reading-spoiler-text">${escapeHtml(kana)}</span>
      </button>
    `;
    const btn = container.querySelector('.reading-spoiler');
    if (btn) {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (btn.classList.contains('revealed')) return;
        btn.classList.add('revealed');
        btn.setAttribute('aria-expanded', 'true');
      });
    }
  }

  function stripPromptHint(text) {
    if (!text) return '';
    return String(text)
      .replace(/【[A-C]-[A-C]-[A-C]型】/g, '')
      .replace(/[（(][A-C]-[A-C]-[A-C]型[）)]/g, '')
      .replace(/[（(][^）)]*[A-Za-z][^）)]*[）)]/g, '')
      .replace(/[（(](?:[123１２３]人称[^）)]*|複数再帰代名詞|再帰代名詞|所有代名詞|所有格|目的格|主格|複数形)[）)]/g, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  function renderQuestion() {
    const item = state.queue[state.index];
    if (!item) return finishQuiz();

    state.answered = false;
    state.locked = false;
    state.spellHintStep = 0;
    state.fcFlipped = false;

    const total = state.queue.length;
    document.getElementById('hud-count').textContent = `${state.index + 1}/${total}`;
    document.getElementById('hud-score').textContent = String(state.score);
    document.getElementById('hud-combo').textContent = String(state.combo);
    document.getElementById('hud-combo-wrap').classList.toggle('hot', state.combo >= 3);
    document.getElementById('quiz-progress-inner').style.width = `${(state.index / total) * 100}%`;

    const stdCard = document.getElementById('standard-question-card');
    const choicesGrid = document.getElementById('choices-grid');
    const spellingBox = document.getElementById('spelling-box');
    const fcStage = document.getElementById('flashcard-stage');
    const explainCard = document.getElementById('explain-card');

    explainCard.classList.remove('show', 'is-correct', 'is-wrong');

    if (state.studyMode === 'flashcard') {
      stdCard.style.display = 'none';
      choicesGrid.style.display = 'none';
      spellingBox.style.display = 'none';
      fcStage.style.display = 'block';
      renderFlashcard(item);
      return;
    }

    stdCard.style.display = 'block';
    fcStage.style.display = 'none';

    const promptEl = document.getElementById('q-prompt');
    const subEl = document.getElementById('q-sub');
    const speakBtn = document.getElementById('q-speak-btn');
    const posHint = document.getElementById('q-pos-hint');

    document.getElementById('q-source').textContent = (isWeakWord(item.id) ? '【苦手優先】' : '') + stripPromptHint(item.source);

    if (state.studyMode === 'spelling') {
      choicesGrid.style.display = 'none';
      spellingBox.style.display = 'block';

      document.getElementById('q-type').textContent = '綴り入力クイズ';
      posHint.style.display = 'inline-flex';
      posHint.className = `pos-badge ${POS_CLASS[item.posKey] || 'pos-noun'}`;
      posHint.textContent = item.pos;

      if (item.mode === 'fill') {
        promptEl.classList.add('sentence');
        promptEl.innerHTML = escapeHtml(item.questionText).replace('___', '<span class="q-blank">？</span>');
        subEl.textContent = stripPromptHint(item.questionHint);
        speakBtn.style.display = 'none';
      } else {
        promptEl.classList.remove('sentence');
        promptEl.textContent = stripPromptHint(item.meaning) || item.meaning;
        renderReadingSpoiler(subEl, '読みのヒント', item.kana);
        speakBtn.style.display = 'inline-flex';
      }

      const target = getSpellingTarget(item);
      document.getElementById('spell-hint-mask').textContent = `文字数：${target.replace(/\s/g, '').length}文字`;
      const input = document.getElementById('spell-input');
      input.value = '';
      input.disabled = false;
      input.classList.remove('ok', 'ng');
      document.getElementById('spell-submit-btn').disabled = false;
      document.getElementById('spell-hint-btn').disabled = false;
      document.getElementById('spell-giveup-btn').disabled = false;
      setTimeout(() => input.focus(), 50);
    } else {
      // 4択クイズ
      choicesGrid.style.display = 'grid';
      spellingBox.style.display = 'none';
      posHint.style.display = 'none';
      document.getElementById('q-type').textContent = item.mode === 'fill' ? '空欄穴埋め4択' : '4択クイズ';

      if (item.mode === 'fill') {
        promptEl.classList.add('sentence');
        promptEl.innerHTML = escapeHtml(item.questionText).replace('___', '<span class="q-blank">？</span>');
        subEl.textContent = stripPromptHint(item.questionHint);
        speakBtn.style.display = 'none';
      } else {
        promptEl.classList.remove('sentence');
        promptEl.textContent = item.word;
        renderReadingSpoiler(subEl, '読みのヒント', item.kana);
        speakBtn.style.display = 'inline-flex';
      }

      const choices = buildChoicesForItem(item);
      state.currentChoices = choices;
      choicesGrid.innerHTML = choices.map((text, idx) => `
        <button class="choice-btn" data-idx="${idx}" type="button">
          <span class="choice-key">${idx + 1}</span>
          <span>${escapeHtml(text)}</span>
        </button>
      `).join('');

      choicesGrid.querySelectorAll('.choice-btn').forEach(btn => {
        btn.addEventListener('click', (e) => handleChoiceAnswer(Number(btn.dataset.idx), e));
      });
    }
  }

  // ===== フラッシュカード =====
  function renderFlashcard(item) {
    const card = document.getElementById('flashcard-card');
    card.classList.remove('flipped');
    document.getElementById('fc-front').style.display = 'block';
    document.getElementById('fc-back').style.display = 'none';
    document.getElementById('fc-controls').style.display = 'none';

    document.getElementById('fc-source').textContent = (isWeakWord(item.id) ? '【苦手優先】' : '') + item.source;
    const pf = document.getElementById('fc-pos-front');
    pf.className = `pos-badge ${POS_CLASS[item.posKey] || 'pos-noun'}`;
    pf.textContent = item.pos;

    document.getElementById('fc-word').textContent = item.word;
    renderReadingSpoiler(document.getElementById('fc-kana'), '読みのヒント', item.kana);

    document.getElementById('fc-back-meaning').textContent = item.meaning;
    document.getElementById('fc-back-word').textContent = item.word;
    document.getElementById('fc-back-kana').textContent = item.kana ? `(${item.kana})` : '';
    document.getElementById('fc-illus').innerHTML = ILLUS.getWordVisual(item);
    document.getElementById('fc-ex-en').textContent = item.exampleEn || '';
    document.getElementById('fc-ex-ja').textContent = item.exampleJa || '';
    document.getElementById('fc-tip').textContent = item.tip ? `ポイント：${item.tip}` : '';

    const pb = document.getElementById('fc-pos-back');
    pb.className = `pos-badge ${POS_CLASS[item.posKey] || 'pos-noun'}`;
    pb.textContent = `品詞：${item.pos} ↗`;
    pb.dataset.posKey = item.posKey;

    updateSaveButtonUI(document.getElementById('fc-save-btn'), item.id);
  }

  function flipFlashcard() {
    if (state.fcFlipped || state.studyMode !== 'flashcard') return;
    state.fcFlipped = true;
    document.getElementById('flashcard-card').classList.add('flipped');
    document.getElementById('fc-front').style.display = 'none';
    document.getElementById('fc-back').style.display = 'block';
    document.getElementById('fc-controls').style.display = 'grid';
  }

  function handleFlashcardGrade(gotIt, event) {
    if (!state.fcFlipped || state.locked) return;
    state.locked = true;
    const item = state.queue[state.index];

    if (gotIt) {
      state.combo += 1;
      state.correctCount += 1;
      if (state.combo > state.maxCombo) state.maxCombo = state.combo;
      const bonus = 100 + Math.min(state.combo - 1, 10) * 25;
      state.score += bonus;
      saveData.mastered[item.id] = true;
      recordWordPerformance(item.id, true);
      if (state.combo > saveData.bestCombo) saveData.bestCombo = state.combo;
      saveData.totalScore += bonus;
      persistSave();

      let ox = window.innerWidth / 2;
      let oy = window.innerHeight * 0.45;
      if (event && event.currentTarget) {
        const rect = event.currentTarget.getBoundingClientRect();
        ox = rect.left + rect.width / 2;
        oy = rect.top + rect.height / 2;
      }
      SOUND.playCorrect(state.combo);
      triggerDopamineBurst(ox, oy, state.combo);
    } else {
      state.combo = 0;
      recordWordPerformance(item.id, false);
      persistSave();
      if (!state.missed.some(m => m.id === item.id)) state.missed.push(item);
      // 後で再出題するためキュー末尾に追加（最大上限あり）
      if (state.queue.length < 200) state.queue.push(item);
      SOUND.playWrong();
    }

    setTimeout(() => {
      state.locked = false;
      if (state.view !== 'quiz') return;
      state.index += 1;
      renderQuestion();
    }, gotIt ? 360 : 180);
  }

  // ===== 4択回答処理 =====
  function handleChoiceAnswer(choiceIdx, event) {
    if (state.answered || state.locked) return;
    state.answered = true;
    state.locked = true;

    const item = state.queue[state.index];
    const correctVal = item.answer || item.meaning;
    const picked = state.currentChoices[choiceIdx];
    const isCorrect = picked === correctVal;

    document.querySelectorAll('#choices-grid .choice-btn').forEach((btn, idx) => {
      btn.disabled = true;
      const val = state.currentChoices[idx];
      if (val === correctVal) btn.classList.add('correct');
      else if (idx === choiceIdx && !isCorrect) btn.classList.add('wrong');
    });

    if (item.mode === 'fill') {
      document.getElementById('q-prompt').innerHTML =
        escapeHtml(item.questionText).replace('___', `<span class="q-blank">${escapeHtml(correctVal)}</span>`);
    }

    finalizeStandardAnswer(item, isCorrect, event, correctVal);
  }

  // ===== 綴り入力回答処理 =====
  function handleSpellingSubmit(forceGiveUp, event) {
    if (state.answered || state.locked) return;
    const item = state.queue[state.index];
    const input = document.getElementById('spell-input');
    const typed = normalizeSpell(input.value);
    if (!forceGiveUp && !typed) {
      input.focus();
      return;
    }

    state.answered = true;
    state.locked = true;
    input.disabled = true;
    document.getElementById('spell-submit-btn').disabled = true;
    document.getElementById('spell-hint-btn').disabled = true;
    document.getElementById('spell-giveup-btn').disabled = true;

    const target = getSpellingTarget(item);
    const validAnswers = [normalizeSpell(target), normalizeSpell(item.word)];
    if (item.mode === 'fill' && item.answer) {
      validAnswers.push(normalizeSpell(item.answer));
      String(item.answer).split('/').forEach(part => {
        const norm = normalizeSpell(part);
        if (norm) validAnswers.push(norm);
      });
    }

    const isCorrect = !forceGiveUp && validAnswers.includes(typed);
    input.classList.add(isCorrect ? 'ok' : 'ng');
    if (!isCorrect) input.value = target;
    if (item.mode === 'fill' && item.questionText) {
      document.getElementById('q-prompt').innerHTML =
        escapeHtml(item.questionText).replace('___', `<span class="q-blank">${escapeHtml(target)}</span>`);
    }

    finalizeStandardAnswer(item, isCorrect, event, target);
  }

  function finalizeStandardAnswer(item, isCorrect, event, displayCorrect) {
    if (isCorrect) {
      state.combo += 1;
      state.correctCount += 1;
      if (state.combo > state.maxCombo) state.maxCombo = state.combo;
      const bonus = 100 + Math.min(state.combo - 1, 10) * 25;
      state.score += bonus;

      saveData.mastered[item.id] = true;
      recordWordPerformance(item.id, true);
      if (state.combo > saveData.bestCombo) saveData.bestCombo = state.combo;
      saveData.totalScore += bonus;
      persistSave();

      let ox = window.innerWidth / 2;
      let oy = window.innerHeight * 0.4;
      if (event && event.currentTarget && event.currentTarget.getBoundingClientRect) {
        const rect = event.currentTarget.getBoundingClientRect();
        ox = rect.left + rect.width / 2;
        oy = rect.top + rect.height / 2;
      }
      SOUND.playCorrect(state.combo);
      triggerDopamineBurst(ox, oy, state.combo);
    } else {
      state.combo = 0;
      recordWordPerformance(item.id, false);
      persistSave();
      state.missed.push(item);
      SOUND.playWrong();
    }

    document.getElementById('hud-score').textContent = String(state.score);
    document.getElementById('hud-combo').textContent = String(state.combo);
    document.getElementById('hud-combo-wrap').classList.toggle('hot', state.combo >= 3);

    renderExplanation(item, isCorrect, displayCorrect);
    setTimeout(() => { state.locked = false; }, 140);
  }

  function renderExplanation(item, isCorrect, displayCorrect) {
    const card = document.getElementById('explain-card');
    card.classList.remove('is-correct', 'is-wrong');
    card.classList.add('show', isCorrect ? 'is-correct' : 'is-wrong');

    const verdict = document.getElementById('explain-verdict');
    verdict.className = `explain-verdict ${isCorrect ? 'ok' : 'ng'}`;
    verdict.textContent = isCorrect
      ? `正解！ +${100 + Math.min(state.combo - 1, 10) * 25} pt`
      : `おしい！ 正解は「${displayCorrect}」`;

    document.getElementById('explain-illus').innerHTML = ILLUS.getWordVisual(item);
    document.getElementById('explain-word').textContent = item.word;
    document.getElementById('explain-kana').textContent = item.kana ? `(${item.kana})` : '';

    const posEl = document.getElementById('explain-pos');
    posEl.textContent = `品詞：${item.pos} ↗`;
    posEl.className = `pos-badge ${POS_CLASS[item.posKey] || 'pos-noun'}`;
    posEl.dataset.posKey = item.posKey;

    updateSaveButtonUI(document.getElementById('explain-save-btn'), item.id);

    document.getElementById('explain-meaning').textContent = item.meaning;
    document.getElementById('explain-ex-en').textContent = item.exampleEn || '';
    document.getElementById('explain-ex-ja').textContent = item.exampleJa || '';
    document.getElementById('explain-tip').textContent = item.tip ? `ポイント：${item.tip}` : '';

    const nextBtn = document.getElementById('next-q-btn');
    nextBtn.textContent = state.index + 1 >= state.queue.length ? '結果を見る →' : 'つぎの問題へ →';
  }

  function nextQuestion() {
    if (!state.answered || state.locked) return;
    state.index += 1;
    if (state.index >= state.queue.length) finishQuiz();
    else renderQuestion();
  }

  function finishQuiz() {
    document.getElementById('quiz-progress-inner').style.width = '100%';
    SOUND.playFanfare();
    const total = state.queue.length || 1;
    const acc = Math.min(100, Math.round((state.correctCount / total) * 100));
    let rank = 'C';
    if (acc >= 90) rank = 'S';
    else if (acc >= 75) rank = 'A';
    else if (acc >= 50) rank = 'B';

    document.getElementById('res-rank').textContent = rank;
    document.getElementById('res-score').textContent = String(state.score);
    document.getElementById('res-acc').textContent = `${acc}% (${state.correctCount}/${total})`;
    document.getElementById('res-combo').textContent = `${state.maxCombo} COMBO`;

    const retryMissedBtn = document.getElementById('retry-missed-btn');
    const missedWrap = document.getElementById('missed-list-wrap');
    if (state.missed.length > 0) {
      retryMissedBtn.style.display = 'inline-flex';
      missedWrap.style.display = 'block';
      document.getElementById('missed-items').innerHTML = state.missed.map(m => `
        <div class="missed-item">
          <div>
            <strong>${escapeHtml(m.word)}</strong>
            <span class="pos-badge ${POS_CLASS[m.posKey] || 'pos-noun'}" style="margin-left:6px;cursor:default;">${escapeHtml(m.pos)}</span>
          </div>
          <span>${escapeHtml(m.meaning)}</span>
        </div>
      `).join('');
    } else {
      retryMissedBtn.style.display = 'none';
      missedWrap.style.display = 'none';
    }

    const dailyBanner = document.getElementById('res-daily-banner');
    if (dailyBanner) {
      if (state.activeStageId === 'daily_5') {
        const res = recordDaily5Completion();
        const unlockMsg = res.newlyUnlocked.length
          ? `<br>新称号アンロック：<strong>${res.newlyUnlocked.map(t => escapeHtml(t.name)).join(' / ')}</strong>`
          : '';
        dailyBanner.innerHTML = res.alreadyToday
          ? `今日の10問 練習完了！（現在 ${res.streak}日連続継続中）${unlockMsg}`
          : `今日の10問クリア！ <strong>${res.streak}日連続</strong> 達成！${unlockMsg}`;
        dailyBanner.style.display = 'block';
        renderDailyCard();
        if (res.newlyUnlocked.length) {
          showToast(`新称号「${res.newlyUnlocked[res.newlyUnlocked.length - 1].name}」をアンロック！`);
        }
      } else {
        dailyBanner.style.display = 'none';
      }
    }

    syncRankingAuto();
    switchView('result');
    if (acc >= 80) triggerDopamineBurst(window.innerWidth / 2, window.innerHeight * 0.32, 8);
  }

  // ===== マイドパタン画面 =====
  function renderMyDopatan() {
    const activeDeck = getActiveDeck();
    const deckBar = document.getElementById('deck-bar');
    deckBar.innerHTML = saveData.decks.map(d => `
      <button type="button" class="deck-pill ${d.id === activeDeck.id ? 'active' : ''}" data-deck-id="${d.id}">
        ${escapeHtml(d.name)} (${d.wordIds.length})
      </button>
    `).join('');

    deckBar.querySelectorAll('.deck-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        saveData.activeDeckId = btn.dataset.deckId;
        persistSave();
        renderMyDopatan();
      });
    });

    const delDeckBtn = document.getElementById('delete-deck-btn');
    delDeckBtn.disabled = saveData.decks.length <= 1;

    const items = activeDeck.wordIds.map(findWordById).filter(Boolean);
    document.getElementById('my-deck-count').textContent = `${items.length} 語登録中`;

    const grid = document.getElementById('my-deck-grid');
    if (!items.length) {
      grid.innerHTML = `
        <div class="codex-card" style="grid-column:1/-1;text-align:center;padding:28px;">
          <p style="margin:0 0 12px;font-weight:800;color:var(--ink);">「${escapeHtml(activeDeck.name)}」にはまだ単語が入っていません</p>
          <p style="margin:0 0 16px;font-size:0.86rem;color:var(--ink-muted);">「単語検索」から2,620語を検索して保存するか、右上の「＋ オリジナル単語を追加」から画像つきで単語を登録できます。</p>
          <div>
            <button type="button" id="empty-go-search" class="btn-primary" style="padding:9px 18px;font-size:0.86rem;">単語を検索して追加する →</button>
          </div>
        </div>`;
      const goBtn = document.getElementById('empty-go-search');
      if (goBtn) goBtn.addEventListener('click', () => switchView('codex'));
      return;
    }

    grid.innerHTML = items.map(w => `
      <article class="codex-card ${saveData.mastered[w.id] ? 'mastered' : ''}">
        <div class="codex-top">
          <div class="codex-thumb">${ILLUS.getWordVisual(w)}</div>
          <div style="flex:1;min-width:0;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:3px;">
              <strong style="font-size:1.02rem;word-break:break-word;">${escapeHtml(w.word)}</strong>
              <button type="button" class="back-btn my-remove-btn" data-wid="${w.id}" style="padding:3px 8px;font-size:0.72rem;">外す</button>
            </div>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px;">
              <span class="pos-badge ${POS_CLASS[w.posKey] || 'pos-noun'}" data-jump-pos="${w.posKey}">${escapeHtml(w.pos)}</span>
              ${w.stage === 'custom' ? '<span class="mastered-dot" style="background:#eff6ff;color:#1d4ed8;">オリジナル</span>' : ''}
            </div>
            <div style="font-size:0.88rem;font-weight:800;color:var(--primary-dark);">${escapeHtml(w.meaning)}</div>
          </div>
        </div>
        ${w.exampleEn ? `
          <div class="example-box" style="margin:0;">
            <div class="example-en">
              <span>${escapeHtml(w.exampleEn)}</span>
              <button type="button" class="speak-btn my-speak" data-text="${escapeHtml(w.exampleEn)}" style="padding:4px 9px;font-size:0.74rem;">発音</button>
            </div>
            <div class="example-ja">${escapeHtml(w.exampleJa || '')}</div>
          </div>` : ''}
      </article>
    `).join('');

    grid.querySelectorAll('.my-remove-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        toggleSaveInActiveDeck(btn.dataset.wid);
        renderMyDopatan();
      });
    });
    grid.querySelectorAll('.my-speak').forEach(btn => {
      btn.addEventListener('click', () => SOUND.speak(btn.dataset.text));
    });
    grid.querySelectorAll('[data-jump-pos]').forEach(badge => {
      badge.addEventListener('click', () => switchView('grammar', badge.dataset.jumpPos));
    });
  }

  // ===== 単語検索・図鑑（見出し語優先） =====
  function scoreWordForSearch(w, q) {
    if (!q) return { matched: true, score: 0, headwordHit: false };
    const wordL = (w.word || '').toLowerCase();
    const kanaL = (w.kana || '').toLowerCase();
    const meanL = (w.meaning || '').toLowerCase();
    const exEnL = (w.exampleEn || '').toLowerCase();
    const exJaL = (w.exampleJa || '').toLowerCase();

    if (wordL === q) return { matched: true, score: 100, headwordHit: true };
    if (wordL.startsWith(q)) return { matched: true, score: 85, headwordHit: true };
    if (wordL.includes(' ' + q) || wordL.includes('-' + q)) return { matched: true, score: 72, headwordHit: true };
    if (wordL.includes(q)) return { matched: true, score: 60, headwordHit: true };
    if (kanaL.includes(q)) return { matched: true, score: 40, headwordHit: false };
    if (meanL.includes(q)) return { matched: true, score: 30, headwordHit: false };
    if (exEnL.includes(q) || exJaL.includes(q)) return { matched: true, score: 10, headwordHit: false };
    return { matched: false, score: 0, headwordHit: false };
  }

  function highlightMatch(text, q) {
    const raw = String(text || '');
    if (!q) return escapeHtml(raw);
    const idx = raw.toLowerCase().indexOf(q);
    if (idx === -1) return escapeHtml(raw);
    const before = escapeHtml(raw.slice(0, idx));
    const hit = escapeHtml(raw.slice(idx, idx + q.length));
    const after = escapeHtml(raw.slice(idx + q.length));
    return `${before}<mark class="search-hl">${hit}</mark>${after}`;
  }

  function renderCodex() {
    const activeDeck = getActiveDeck();
    const deckSelect = document.getElementById('codex-target-deck');
    deckSelect.innerHTML = saveData.decks.map(d =>
      `<option value="${d.id}" ${d.id === activeDeck.id ? 'selected' : ''}>${escapeHtml(d.name)} (${d.wordIds.length}語)</option>`
    ).join('');

    const allWords = getCodexWords();
    const q = (document.getElementById('codex-search').value || '').trim().toLowerCase();
    const stageF = document.getElementById('codex-stage').value;
    const posF = document.getElementById('codex-pos').value;

    const scored = [];
    for (let i = 0; i < allWords.length; i++) {
      const w = allWords[i];
      if (stageF !== 'all' && w.stage !== stageF) continue;
      if (posF !== 'all' && w.posKey !== posF) continue;
      const res = scoreWordForSearch(w, q);
      if (res.matched) scored.push({ w, score: res.score, headwordHit: res.headwordHit });
    }

    if (q) {
      scored.sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        if (a.w.word.length !== b.w.word.length) return a.w.word.length - b.w.word.length;
        return a.w.word.localeCompare(b.w.word);
      });
    }

    const visible = scored.slice(0, state.codexVisibleCount);
    document.getElementById('codex-count').textContent = q
      ? `${scored.length} 件ヒット・見出し語優先順（全 ${allWords.length} 語中・先頭 ${visible.length} 件を表示）`
      : `${scored.length} 件（全 ${allWords.length} 語中・先頭 ${visible.length} 件を表示）`;

    const grid = document.getElementById('codex-grid');
    if (!visible.length) {
      grid.innerHTML = `<p style="color:var(--ink-muted);grid-column:1/-1;">条件に一致する単語が見つかりませんでした。</p>`;
      document.getElementById('codex-more-wrap').style.display = 'none';
      return;
    }

    grid.innerHTML = visible.map(({ w, headwordHit }) => {
      const isInfl = Boolean(w.isInflection);
      const done = !isInfl && !!saveData.mastered[w.id];
      const saved = !isInfl && isSavedInActiveDeck(w.id);
      const inflList = !isInfl ? BASE_INFLECTIONS_MAP.get(w.id) : null;
      return `
        <article class="codex-card ${done ? 'mastered' : ''} ${isInfl ? 'is-inflection' : ''}">
          <div class="codex-headword-bar">
            <div class="codex-headword-main">
              <strong class="codex-headword">${highlightMatch(w.word, q)}</strong>
              ${w.kana ? `<span class="codex-kana">(${highlightMatch(w.kana, q)})</span>` : ''}
              ${headwordHit ? '<span class="headword-match-tag">見出し語一致</span>' : ''}
              ${isInfl ? '<span class="inflect-badge">変化形・出題対象外</span>' : ''}
              ${done ? '<span class="mastered-dot">習得済</span>' : ''}
            </div>
            <button type="button" class="speak-btn codex-speak" data-text="${escapeHtml(w.word)}" style="padding:4px 10px;font-size:0.74rem;">見出し語発音</button>
          </div>
          <div class="codex-top">
            <div class="codex-thumb">${ILLUS.getWordVisual(w)}</div>
            <div style="flex:1;min-width:0;">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:5px;">
                <span class="pos-badge ${POS_CLASS[w.posKey] || 'pos-noun'}" data-jump-pos="${w.posKey}">${escapeHtml(w.pos)}</span>
                <span style="font-size:0.74rem;color:var(--ink-soft);">${escapeHtml(w.source)}</span>
              </div>
              <div style="font-size:0.95rem;font-weight:800;color:var(--primary-dark);">${highlightMatch(w.meaning, q)}</div>
              ${inflList && inflList.length ? `<div class="codex-inflect-forms">変化形：${escapeHtml(inflList.join(' ／ '))}</div>` : ''}
            </div>
          </div>
          ${w.exampleEn ? `<div class="example-box" style="margin:0;">
            <div class="example-en">
              <span>${highlightMatch(w.exampleEn || '', q)}</span>
              <button type="button" class="speak-btn codex-speak" data-text="${escapeHtml(w.exampleEn || w.word)}" style="padding:4px 9px;font-size:0.74rem;">例文発音</button>
            </div>
            <div class="example-ja">${highlightMatch(w.exampleJa || '', q)}</div>
          </div>` : ''}
          ${isInfl ? '' : `<div style="display:flex;justify-content:flex-end;">
            <button type="button" class="save-deck-btn codex-save-btn ${saved ? 'saved' : ''}" data-wid="${w.id}">
              ${saved ? '★ 保存済み' : '＋ マイドパタン'}
            </button>
          </div>`}
        </article>`;
    }).join('');

    grid.querySelectorAll('.codex-speak').forEach(btn => {
      btn.addEventListener('click', () => SOUND.speak(btn.dataset.text));
    });
    grid.querySelectorAll('[data-jump-pos]').forEach(badge => {
      badge.addEventListener('click', () => switchView('grammar', badge.dataset.jumpPos));
    });
    grid.querySelectorAll('.codex-save-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        toggleSaveInActiveDeck(btn.dataset.wid);
        updateSaveButtonUI(btn, btn.dataset.wid);
        const opt = deckSelect.querySelector(`option[value="${getActiveDeck().id}"]`);
        if (opt) opt.textContent = `${getActiveDeck().name} (${getActiveDeck().wordIds.length}語)`;
      });
    });

    const moreWrap = document.getElementById('codex-more-wrap');
    moreWrap.style.display = scored.length > visible.length ? 'block' : 'none';
  }


  // ===== 前置詞コアイメージ図鑑 =====
  function renderPrepositions() {
    const compGrid = document.getElementById('prep-compare-grid');
    if (compGrid && GRAMMAR.prepComparisons) {
      compGrid.innerHTML = GRAMMAR.prepComparisons.map(c => `
        <article class="prep-compare-card">
          <h4 class="prep-compare-title">${escapeHtml(c.title)}</h4>
          <p class="prep-compare-desc">${escapeHtml(c.desc)}</p>
          <ul class="prep-compare-list">
            ${c.items.map(x => `<li>${escapeHtml(x)}</li>`).join('')}
          </ul>
        </article>
      `).join('');
    }

    const bar = document.getElementById('prep-cat-bar');
    if (bar) {
      bar.querySelectorAll('.deck-pill').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.pcat === state.prepCat);
      });
    }

    const grid = document.getElementById('prep-guide-grid');
    if (!grid || !GRAMMAR.prepositionGuides) return;
    const list = state.prepCat === 'all'
      ? GRAMMAR.prepositionGuides
      : GRAMMAR.prepositionGuides.filter(p => p.cat === state.prepCat);

    grid.innerHTML = list.map(p => `
      <article class="prep-card">
        <div class="prep-card-top">
          <div class="prep-illus-box">${ILLUS.getPrepSvg(p.word)}</div>
          <div class="prep-head-meta">
            <div class="prep-word-row">
              <span class="prep-word">${escapeHtml(p.word)}</span>
              <button type="button" class="speak-btn prep-speak-btn" data-text="${escapeHtml(p.word)}" style="padding:4px 10px;font-size:0.74rem;">発音</button>
            </div>
            <div class="prep-meaning">${escapeHtml(p.meaning)}</div>
            <span class="prep-core-badge">コア：${escapeHtml(p.core)}</span>
          </div>
        </div>
        <div class="prep-spread">${escapeHtml(p.spread)}</div>
        <div class="prep-ex-box">
          <div class="prep-ex-en">
            <span>${escapeHtml(p.ex)}</span>
            <button type="button" class="speak-btn prep-speak-btn" data-text="${escapeHtml(p.ex)}" style="padding:3px 9px;font-size:0.72rem;flex-shrink:0;">例文</button>
          </div>
          <div class="prep-ex-ja">${escapeHtml(p.ja)}</div>
        </div>
      </article>
    `).join('');

    grid.querySelectorAll('.prep-speak-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        SOUND.speak(btn.dataset.text);
      });
    });
  }

  function startPrepQuiz() {
    const prepItems = BASE_WORDS.filter(it => it.posKey === 'prep');
    if (!prepItems.length) {
      showToast('前置詞データが見つかりませんでした');
      return;
    }
    const pool = shuffle(prepItems);
    const limit = state.questionLimit === 0 ? pool.length : Math.min(state.questionLimit, pool.length);
    startStage('custom_prep', pool.slice(0, limit), '前置詞コアイメージ集中特訓');
  }

  // ===== 品詞ガイド & 代名詞変化表 =====
  function renderGrammar(highlightPosKey) {
    if (highlightPosKey) state.grammarTab = 'pos';

    document.querySelectorAll('.sub-tab').forEach(t => {
      t.classList.toggle('active', t.dataset.gtab === state.grammarTab);
    });
    document.getElementById('grammar-pos-panel').style.display = state.grammarTab === 'pos' ? 'block' : 'none';
    document.getElementById('grammar-pron-panel').style.display = state.grammarTab === 'pron' ? 'block' : 'none';
    document.getElementById('grammar-irreg-panel').style.display = state.grammarTab === 'irreg' ? 'block' : 'none';

    const posGrid = document.getElementById('pos-grid');
    posGrid.innerHTML = GRAMMAR.partsOfSpeech.map(p => `
      <article class="pos-card ${highlightPosKey === p.key ? 'highlight' : ''}" id="pos-card-${p.key}">
        <div class="pos-card-head">
          <h3 class="pos-card-title">${escapeHtml(p.name)}</h3>
          <span class="pos-badge ${p.badgeClass}" style="cursor:default;">${escapeHtml(p.name.split(' ')[0])}</span>
        </div>
        <div class="pos-diagram">${ILLUS.getPosSvg(p.key)}</div>
        <p class="pos-role">${escapeHtml(p.shortRole)}</p>
        <p class="pos-detail">${escapeHtml(p.detail)}</p>
        <div class="pos-formula">${escapeHtml(p.formula)}</div>
        <div class="pos-examples"><strong>代表例：</strong>${escapeHtml(p.examples)}</div>
      </article>
    `).join('');

    if (highlightPosKey) {
      const target = document.getElementById(`pos-card-${highlightPosKey}`);
      if (target) setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);
    }

    const tbody = document.getElementById('pronoun-tbody');
    tbody.innerHTML = GRAMMAR.pronounRows.map((row, rIdx) => `
      <tr>
        <th scope="row">${escapeHtml(row.label)}</th>
        ${row.forms.map((f, cIdx) => `
          <td>
            <button type="button" class="pronoun-cell-btn" data-r="${rIdx}" data-c="${cIdx}">
              ${escapeHtml(f.word)}
            </button>
          </td>
        `).join('')}
      </tr>
    `).join('');

    tbody.querySelectorAll('.pronoun-cell-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        tbody.querySelectorAll('.pronoun-cell-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        showPronounDetail(GRAMMAR.pronounRows[Number(btn.dataset.r)].forms[Number(btn.dataset.c)]);
      });
    });
    showPronounDetail(GRAMMAR.pronounRows[0].forms[0]);
    renderIrregularTable();
  }

  function renderIrregularTable() {
    const bar = document.getElementById('irreg-pattern-bar');
    if (bar) {
      bar.querySelectorAll('.deck-pill').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.ipat === state.irregPattern);
      });
    }
    const tbody = document.getElementById('irreg-tbody');
    if (!tbody) return;
    const rows = state.irregPattern === 'all'
      ? IRREG_TABLE
      : IRREG_TABLE.filter(r => r.pattern === state.irregPattern);
    tbody.innerHTML = rows.map(r => `
      <tr>
        <td><strong>${escapeHtml(r.base)}</strong></td>
        <td><strong>${escapeHtml(r.past)}</strong></td>
        <td><strong>${escapeHtml(r.pp)}</strong></td>
        <td style="text-align:left;font-weight:700;">${escapeHtml(r.meaning)}</td>
        <td><span class="q-badge">${escapeHtml(r.pattern)}</span></td>
        <td>
          <button type="button" class="speak-btn irreg-speak-btn" data-text="${escapeHtml(r.base + ', ' + r.past.replace(' / ', ', ') + ', ' + r.pp)}" style="padding:4px 10px;font-size:0.74rem;">3変化発音</button>
        </td>
      </tr>
    `).join('');
    tbody.querySelectorAll('.irreg-speak-btn').forEach(btn => {
      btn.addEventListener('click', () => SOUND.speak(btn.dataset.text));
    });
  }

  function showPronounDetail(form) {
    document.getElementById('pron-ins-word').textContent = `${form.word}（${form.role}）`;
    document.getElementById('pron-ins-ex').textContent = `${form.ex} — ${form.ja}`;
    document.getElementById('pron-ins-tip').textContent = `コツ：${form.tip}`;
    const btn = document.getElementById('pron-ins-speak');
    btn.style.display = form.word === '—' ? 'none' : 'inline-flex';
    btn.dataset.speakText = form.ex;
  }

  // ===== オリジナル単語 & 画像追加モーダル =====
  function openAddModal() {
    state.pendingCustomImg = '';
    document.getElementById('add-word-form').reset();
    document.getElementById('add-img-preview').innerHTML = '画像なし';
    document.getElementById('add-word-modal').classList.add('open');
    setTimeout(() => document.getElementById('add-word-en').focus(), 40);
  }

  function closeAddModal() {
    document.getElementById('add-word-modal').classList.remove('open');
  }

  function handleImageUpload(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (ev) {
      const img = new Image();
      img.onload = function () {
        const maxW = 360;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        state.pendingCustomImg = c.toDataURL('image/jpeg', 0.76);
        document.getElementById('add-img-preview').innerHTML =
          `<img src="${state.pendingCustomImg}" alt="プレビュー">`;
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  // ===== アクティブユーザー計測 & 教師用ダッシュボード =====
  const TEACHER_PASS = '19781007';
  const PRESENCE_LOCAL_KEY = 'dopatan_local_presence_v1';
  const PRESENCE_TTL_MS = 90 * 1000;
  let presenceSessionId = '';
  let presenceChannel = null;
  let teacherUnlocked = false;
  let teacherRefreshTimer = null;

  const STAGE_LABEL_MAP = {
    home: 'ステージ選択（ホーム）',
    s1: 'Stage 1: 中1・基礎単語',
    s2: 'Stage 2: 中2・標準単語',
    s3: 'Stage 3: 中3・高校入試・英検3級',
    s4: 'Stage 4: 重要連語・熟語',
    s5: 'Stage 5: 代名詞の変化',
    s_irreg: 'Stage 6: 不規則動詞の変化',
    s6: 'Stage 7: 全2,620語 総合チャレンジ',
    my: 'マイドパタン',
    codex: '単語図鑑・検索',
    grammar: '品詞ガイド',
    result: 'リザルト画面'
  };

  function getOrCreateSessionId() {
    if (presenceSessionId) return presenceSessionId;
    try {
      const stored = sessionStorage.getItem('dopatan_session_id_v1');
      if (stored) {
        presenceSessionId = stored;
        return stored;
      }
      const generated = 'u_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
      sessionStorage.setItem('dopatan_session_id_v1', generated);
      presenceSessionId = generated;
      return generated;
    } catch (e) {
      presenceSessionId = 'u_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
      return presenceSessionId;
    }
  }

  function getCurrentPresenceStage() {
    if (state.view === 'quiz') return state.activeStageId || 's1';
    return state.view || 'home';
  }

  function updateLocalPresence(removeSelf) {
    const sid = getOrCreateSessionId();
    const now = Date.now();
    let map = {};
    try {
      const raw = localStorage.getItem(PRESENCE_LOCAL_KEY);
      if (raw) map = JSON.parse(raw) || {};
    } catch (e) {
      map = {};
    }

    Object.keys(map).forEach(k => {
      if (!map[k] || now - map[k].ts > PRESENCE_TTL_MS) delete map[k];
    });

    if (removeSelf) {
      delete map[sid];
    } else {
      map[sid] = { ts: now, stage: getCurrentPresenceStage(), mode: state.studyMode };
    }

    try {
      localStorage.setItem(PRESENCE_LOCAL_KEY, JSON.stringify(map));
    } catch (e) {}

    if (presenceChannel) {
      try { presenceChannel.postMessage({ type: 'presence_update' }); } catch (e) {}
    }
    return map;
  }

  function readLocalPresenceStats() {
    const map = updateLocalPresence(false);
    const byStage = {};
    const keys = Object.keys(map);
    keys.forEach(k => {
      const st = (map[k] && map[k].stage) || 'home';
      byStage[st] = (byStage[st] || 0) + 1;
    });
    return {
      ok: true,
      source: 'local-preview',
      activeUsers: Math.max(1, keys.length),
      byStage,
      windowSeconds: Math.round(PRESENCE_TTL_MS / 1000),
      updatedAt: new Date().toISOString()
    };
  }

  const PRESENCE_ENDPOINT_KEY = 'dopatan_presence_endpoint_v1';

  function getPresenceEndpoint() {
    try {
      const custom = (localStorage.getItem(PRESENCE_ENDPOINT_KEY) || '').trim();
      if (custom && /^https?:\/\//i.test(custom)) return custom;
    } catch (e) {}
    try {
      if ((location.protocol === 'http:' || location.protocol === 'https:') &&
        !/^(about|blob|data|file):/.test(location.href)) {
        return '';
      }
    } catch (e) {}
    return '';
  }

  function sendPresenceHeartbeat() {
    updateLocalPresence(false);
    const endpoint = getPresenceEndpoint();
    if (!endpoint) return;
    try {
      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: getOrCreateSessionId(),
          stage: getCurrentPresenceStage(),
          mode: state.studyMode
        }),
        keepalive: true
      }).catch(() => {});
    } catch (e) {}
  }

  function sendPresenceLeave() {
    updateLocalPresence(true);
    const endpoint = getPresenceEndpoint();
    if (!endpoint) return;
    const payload = JSON.stringify({
      action: 'leave',
      sessionId: getOrCreateSessionId()
    });
    try {
      if (navigator.sendBeacon) {
        const blob = new Blob([payload], { type: 'application/json' });
        navigator.sendBeacon(endpoint, blob);
      } else {
        fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
          keepalive: true
        }).catch(() => {});
      }
    } catch (e) {}
  }

  async function fetchTeacherStats(password) {
    const endpoint = getPresenceEndpoint();
    if (endpoint) {
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'stats', password })
        });
        if (res.status === 401) {
          return { ok: false, error: 'パスワードが正しくありません。' };
        }
        if (res.ok) {
          const data = await res.json();
          if (data && data.ok) return data;
        }
      } catch (e) {
        // オンラインAPI未接続時はローカル計測へフォールバック
      }
    }
    if (String(password || '') !== TEACHER_PASS) {
      return { ok: false, error: 'パスワードが正しくありません。' };
    }
    return readLocalPresenceStats();
  }

  function renderTeacherStats(stats) {
    const badge = document.getElementById('teacher-source-badge');
    if (stats.source === 'cloudflare-kv') {
      badge.textContent = 'オンライン集計（Cloudflare KV・全地域同期）';
    } else if (stats.source === 'cloudflare-pop-cache' || stats.source === 'cloudflare-edge-memory') {
      badge.textContent = 'オンライン集計（Cloudflare Pages 共有キャッシュ）';
    } else {
      badge.textContent = 'ローカル計測モード（Cloudflare公開でオンライン化）';
    }

    document.getElementById('teacher-active-count').textContent = String(stats.activeUsers || 0);
    document.getElementById('teacher-window-note').textContent =
      `直近${stats.windowSeconds || 90}秒以内に接続・操作があるアクティブセッション数`;

    const d = stats.updatedAt ? new Date(stats.updatedAt) : new Date();
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    const ss = String(d.getSeconds()).padStart(2, '0');
    document.getElementById('teacher-updated-at').textContent = `更新 ${hh}:${mm}:${ss}`;

    const listEl = document.getElementById('teacher-stage-breakdown');
    const entries = Object.entries(stats.byStage || {}).sort((a, b) => b[1] - a[1]);
    if (!entries.length) {
      listEl.innerHTML = `<div class="teacher-stage-row"><span>アクティブなセッションなし</span><strong>0人</strong></div>`;
    } else {
      listEl.innerHTML = entries.map(([st, cnt]) => `
        <div class="teacher-stage-row">
          <span>${escapeHtml(STAGE_LABEL_MAP[st] || st)}</span>
          <strong>${cnt}人</strong>
        </div>
      `).join('');
    }
  }

  function openTeacherModal() {
    const modal = document.getElementById('teacher-modal');
    const errEl = document.getElementById('teacher-error');
    errEl.style.display = 'none';
    errEl.textContent = '';
    modal.classList.add('open');
    const epInput = document.getElementById('teacher-endpoint-input');
    if (epInput) {
      try { epInput.value = localStorage.getItem(PRESENCE_ENDPOINT_KEY) || ''; } catch (e) {}
    }

    if (teacherUnlocked) {
      document.getElementById('teacher-login-pane').style.display = 'none';
      document.getElementById('teacher-dash-pane').style.display = 'block';
      refreshTeacherDashboard();
      startTeacherAutoRefresh();
    } else {
      document.getElementById('teacher-login-pane').style.display = 'block';
      document.getElementById('teacher-dash-pane').style.display = 'none';
      document.getElementById('teacher-password-input').value = '';
      setTimeout(() => document.getElementById('teacher-password-input').focus(), 40);
    }
  }

  function closeTeacherModal() {
    document.getElementById('teacher-modal').classList.remove('open');
    stopTeacherAutoRefresh();
  }

  function startTeacherAutoRefresh() {
    stopTeacherAutoRefresh();
    teacherRefreshTimer = setInterval(() => {
      if (teacherUnlocked && document.getElementById('teacher-modal').classList.contains('open')) {
        refreshTeacherDashboard();
      }
    }, 60000);
  }

  function stopTeacherAutoRefresh() {
    if (teacherRefreshTimer) {
      clearInterval(teacherRefreshTimer);
      teacherRefreshTimer = null;
    }
  }

  async function refreshTeacherDashboard() {
    sendPresenceHeartbeat();
    const res = await fetchTeacherStats(TEACHER_PASS);
    if (res && res.ok) renderTeacherStats(res);
  }

  function initPresenceTracking() {
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        presenceChannel = new BroadcastChannel('dopatan_presence_bc');
        presenceChannel.onmessage = () => {
          if (teacherUnlocked && document.getElementById('teacher-modal').classList.contains('open')) {
            refreshTeacherDashboard();
          }
        };
      }
    } catch (e) {}

    sendPresenceHeartbeat();
    setInterval(() => { if (!document.hidden) sendPresenceHeartbeat(); }, 180000);

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) sendPresenceHeartbeat();
    });
    window.addEventListener('pagehide', sendPresenceLeave);
  }

  // ===== 初期化 =====
  function init() {
    loadSave();
    resizeFx();
    window.addEventListener('resize', resizeFx);

    // ヘッダナビ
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

    // ホーム：出題形式・出題数
    document.querySelectorAll('.mode-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.studyMode = btn.dataset.mode;
        renderHome();
      });
    });
    document.querySelectorAll('.limit-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.questionLimit = Number(btn.dataset.limit);
        renderHome();
      });
    });

    // クイズ内コントロール
    document.getElementById('quiz-back-btn').addEventListener('click', () => switchView('home'));
    document.getElementById('q-speak-btn').addEventListener('click', () => {
      const item = state.queue[state.index];
      if (item) SOUND.speak(item.word);
    });
    document.getElementById('explain-speak-btn').addEventListener('click', () => {
      const item = state.queue[state.index];
      if (item) SOUND.speak(item.exampleEn || item.word);
    });
    document.getElementById('explain-pos').addEventListener('click', (e) => {
      if (e.currentTarget.dataset.posKey) switchView('grammar', e.currentTarget.dataset.posKey);
    });
    document.getElementById('explain-save-btn').addEventListener('click', (e) => {
      const item = state.queue[state.index];
      if (!item) return;
      toggleSaveInActiveDeck(item.id);
      updateSaveButtonUI(e.currentTarget, item.id);
    });
    document.getElementById('next-q-btn').addEventListener('click', nextQuestion);

    // 綴り入力フォーム
    document.getElementById('spell-form').addEventListener('submit', (e) => {
      e.preventDefault();
      handleSpellingSubmit(false, e);
    });
    document.getElementById('spell-hint-btn').addEventListener('click', () => {
      const item = state.queue[state.index];
      if (!item || state.answered) return;
      state.spellHintStep = Math.min(2, state.spellHintStep + 1);
      const target = getSpellingTarget(item);
      document.getElementById('spell-hint-mask').textContent = buildSpellMask(target, state.spellHintStep);
      document.getElementById('spell-input').focus();
    });
    document.getElementById('spell-giveup-btn').addEventListener('click', (e) => handleSpellingSubmit(true, e));

    // フラッシュカードイベント
    document.getElementById('flashcard-card').addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      flipFlashcard();
    });
    document.getElementById('fc-speak-front').addEventListener('click', (e) => {
      e.stopPropagation();
      const item = state.queue[state.index];
      if (item) SOUND.speak(item.word);
    });
    document.getElementById('fc-speak-ex').addEventListener('click', (e) => {
      e.stopPropagation();
      const item = state.queue[state.index];
      if (item) SOUND.speak(item.exampleEn || item.word);
    });
    document.getElementById('fc-pos-back').addEventListener('click', (e) => {
      e.stopPropagation();
      if (e.currentTarget.dataset.posKey) switchView('grammar', e.currentTarget.dataset.posKey);
    });
    document.getElementById('fc-save-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      const item = state.queue[state.index];
      if (!item) return;
      toggleSaveInActiveDeck(item.id);
      updateSaveButtonUI(e.currentTarget, item.id);
    });
    document.getElementById('fc-again-btn').addEventListener('click', (e) => handleFlashcardGrade(false, e));
    document.getElementById('fc-gotit-btn').addEventListener('click', (e) => handleFlashcardGrade(true, e));

    // リザルト内
    document.getElementById('retry-stage-btn').addEventListener('click', () => {
      if (state.activeStageId === 'my') {
        const deck = getActiveDeck();
        const items = deck.wordIds.map(findWordById).filter(Boolean);
        startStage('my', items, deck.name, state.studyMode);
      } else if (state.activeStageId === 'custom_prep') {
        startPrepQuiz();
      } else if (state.activeStageId === 'daily_5') {
        startDaily5Quiz();
      } else {
        startStage(state.activeStageId);
      }
    });
    document.getElementById('retry-missed-btn').addEventListener('click', () => {
      if (state.missed.length) startStage(state.activeStageId, state.missed, '間違えた問題の復習');
    });
    document.getElementById('result-home-btn').addEventListener('click', () => switchView('home'));

    // マイドパタン
    document.getElementById('open-add-word-btn').addEventListener('click', openAddModal);
    document.getElementById('close-add-modal').addEventListener('click', closeAddModal);
    document.getElementById('cancel-add-modal').addEventListener('click', closeAddModal);
    document.getElementById('add-word-modal').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) closeAddModal();
    });

    document.getElementById('create-deck-btn').addEventListener('click', () => {
      const inp = document.getElementById('new-deck-name');
      const name = inp.value.trim();
      if (!name) { showToast('単語帳の名前を入力してください'); return; }
      const id = 'deck_' + Date.now();
      saveData.decks.push({ id, name, wordIds: [] });
      saveData.activeDeckId = id;
      inp.value = '';
      persistSave();
      renderMyDopatan();
      showToast(`「${name}」を作成しました`);
    });

    document.getElementById('delete-deck-btn').addEventListener('click', () => {
      if (saveData.decks.length <= 1) return;
      const active = getActiveDeck();
      saveData.decks = saveData.decks.filter(d => d.id !== active.id);
      saveData.activeDeckId = saveData.decks[0].id;
      persistSave();
      renderMyDopatan();
      showToast(`「${active.name}」を削除しました`);
    });

    document.querySelectorAll('.my-play-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const deck = getActiveDeck();
        const items = deck.wordIds.map(findWordById).filter(Boolean);
        if (!items.length) {
          showToast('まずは単語を1つ以上登録してください');
          return;
        }
        startStage('my', items, deck.name, btn.dataset.playMode);
      });
    });

    // オリジナル単語フォーム & 画像アップロード
    document.getElementById('add-word-img').addEventListener('change', (e) => {
      if (e.target.files && e.target.files[0]) handleImageUpload(e.target.files[0]);
    });
    document.getElementById('clear-add-img').addEventListener('click', () => {
      state.pendingCustomImg = '';
      document.getElementById('add-word-img').value = '';
      document.getElementById('add-img-preview').innerHTML = '画像なし';
    });

    document.getElementById('add-word-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const word = document.getElementById('add-word-en').value.trim();
      const meaning = document.getElementById('add-word-ja').value.trim();
      if (!word || !meaning) return;
      const posKey = document.getElementById('add-word-pos').value;
      const kana = document.getElementById('add-word-kana').value.trim();
      const exampleEn = document.getElementById('add-word-ex-en').value.trim() || `I learned the word "${word}" today.`;
      const exampleJa = document.getElementById('add-word-ex-ja').value.trim() || `今日「${meaning}」という単語を覚えました。`;
      const tip = document.getElementById('add-word-tip').value.trim() || 'マイドパタンに追加したオリジナル単語です。';

      const newItem = {
        id: 'custom_' + Date.now(),
        stage: 'custom',
        word,
        kana,
        pos: POS_LABEL[posKey] || '名詞',
        posKey,
        meaning,
        source: 'マイドパタン追加',
        illus: 'custom',
        customImage: state.pendingCustomImg || '',
        mode: 'word',
        answer: meaning,
        distractors: null,
        exampleEn,
        exampleJa,
        tip
      };

      saveData.customWords.unshift(newItem);
      const deck = getActiveDeck();
      deck.wordIds.unshift(newItem.id);
      persistSave();
      closeAddModal();
      renderMyDopatan();
      showToast(`「${word}」を「${deck.name}」に追加しました`);
    });

    // 単語検索・図鑑
    document.getElementById('codex-target-deck').addEventListener('change', (e) => {
      saveData.activeDeckId = e.target.value;
      persistSave();
      renderCodex();
    });
    document.getElementById('codex-search').addEventListener('input', () => {
      state.codexVisibleCount = 50;
      renderCodex();
    });
    document.getElementById('codex-stage').addEventListener('change', () => {
      state.codexVisibleCount = 50;
      renderCodex();
    });
    document.getElementById('codex-pos').addEventListener('change', () => {
      state.codexVisibleCount = 50;
      renderCodex();
    });
    document.getElementById('codex-more-btn').addEventListener('click', () => {
      state.codexVisibleCount += 50;
      renderCodex();
    });

    // 品詞ガイド
    document.querySelectorAll('.sub-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        state.grammarTab = tab.dataset.gtab;
        renderGrammar();
      });
    });
    document.getElementById('pron-ins-speak').addEventListener('click', (e) => {
      SOUND.speak(e.currentTarget.dataset.speakText);
    });
    document.getElementById('go-pronoun-stage-btn').addEventListener('click', () => startStage('s5'));
    document.getElementById('go-irreg-stage-btn').addEventListener('click', () => startStage('s_irreg'));
    const startDailyBtn = document.getElementById('start-daily5-btn');
    if (startDailyBtn) startDailyBtn.addEventListener('click', () => startDaily5Quiz());
    document.querySelectorAll('#daily-grade-row .daily-grade-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const d = ensureDailyState();
        d.grade = btn.dataset.dgrade;
        persistSave();
        renderDailyCard();
      });
    });
    const toggleTitlesBtn = document.getElementById('toggle-titles-btn');
    if (toggleTitlesBtn) {
      toggleTitlesBtn.addEventListener('click', () => {
        const drawer = document.getElementById('titles-drawer');
        if (!drawer) return;
        const open = drawer.style.display === 'none';
        drawer.style.display = open ? 'block' : 'none';
        toggleTitlesBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }
    const notifyToggleBtn = document.getElementById('daily-notify-toggle');
    if (notifyToggleBtn) {
      notifyToggleBtn.addEventListener('click', async () => {
        const d = ensureDailyState();
        if (typeof window.Notification === 'undefined') {
          showToast('このブラウザでは通知非対応です（iPhoneはホーム画面に追加したアプリから利用してください）');
          renderDailyNotifyUI();
          return;
        }
        if (d.notifyEnabled && Notification.permission === 'granted') {
          d.notifyEnabled = false;
          persistSave();
          await unsubscribeBackgroundPush();
          renderDailyNotifyUI();
          showToast('リマインダー通知をOFFにしました');
          return;
        }
        try {
          const perm = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
          if (perm === 'granted') {
            d.notifyEnabled = true;
            persistSave();
            let pushOk = false;
            if (pushServerState.configured) {
              pushOk = await subscribeBackgroundPush(d);
            }
            renderDailyNotifyUI();
            if (pushOk) {
              showToast(`バックグラウンド配信をONにしました（毎日 ${d.notifyTime} 頃）`);
            } else {
              showToast(`毎日 ${d.notifyTime} 以降に未実施なら通知します`);
              checkAndFireDailyReminder();
            }
          } else {
            d.notifyEnabled = false;
            persistSave();
            renderDailyNotifyUI();
            showToast('通知が許可されませんでした。ブラウザ設定から許可してください');
          }
        } catch (e) {
          showToast('通知の許可取得に失敗しました');
        }
      });
    }
    const notifyTimeInput = document.getElementById('daily-notify-time');
    if (notifyTimeInput) {
      notifyTimeInput.addEventListener('change', async () => {
        const d = ensureDailyState();
        if (/^\d{2}:\d{2}$/.test(notifyTimeInput.value)) {
          d.notifyTime = notifyTimeInput.value;
          d.lastNotifiedDate = '';
          persistSave();
          if (d.notifyEnabled && pushServerState.configured) {
            if (pushServerState.subscribed) {
              await syncBackgroundPushState(d);
            } else {
              await subscribeBackgroundPush(d);
            }
          }
          renderDailyNotifyUI();
          showToast(`通知時刻を ${d.notifyTime} に設定しました`);
          checkAndFireDailyReminder();
        }
      });
    }
    const notifyTestBtn = document.getElementById('daily-notify-test');
    if (notifyTestBtn) {
      notifyTestBtn.addEventListener('click', async () => {
        if (typeof window.Notification === 'undefined') {
          showToast('このブラウザでは通知非対応です（iPhoneはホーム画面に追加したアプリからお試しください）');
          return;
        }
        let perm = Notification.permission;
        if (perm === 'default') {
          try { perm = await Notification.requestPermission(); } catch (e) {}
        }
        if (perm !== 'granted') {
          showToast('通知を許可するとテスト通知が届きます');
          renderDailyNotifyUI();
          return;
        }
        const d = ensureDailyState();
        if (pushServerState.configured) {
          if (!pushServerState.subscribed) {
            await subscribeBackgroundPush(d);
          }
          if (pushServerState.subscribed) {
            try {
              const res = await fetch('/api/dopatan/push', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'test', deviceId: getOrCreatePushDeviceId() })
              });
              const data = await res.json();
              if (res.ok && data && data.ok) {
                showToast('サーバー経由でバックグラウンドテスト通知を送信しました');
                renderDailyNotifyUI();
                return;
              }
            } catch (e) {}
          }
        }
        showDailyNotification('ドパタン｜テスト通知', `設定時刻（${d.notifyTime}）に「今日の10問」が未実施ならこのようにお知らせします。`);
        showToast('テスト通知を送信しました');
        renderDailyNotifyUI();
      });
    }
    startDailyNotifyScheduler();
    // オンラインランキング
    document.querySelectorAll('#ranking-tab-bar .ranking-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        state.rankingTab = btn.dataset.rtab || 'streak';
        renderRanking(false);
      });
    });
    const rankRefreshBtn = document.getElementById('ranking-refresh-btn');
    if (rankRefreshBtn) {
      rankRefreshBtn.addEventListener('click', () => {
        renderRanking(true);
        showToast('ランキングを更新しました');
      });
    }
    const rankSubmitBtn = document.getElementById('ranking-submit-btn');
    if (rankSubmitBtn) {
      rankSubmitBtn.addEventListener('click', async () => {
        const r = ensureRankingProfile();
        r.joined = true;
        persistSave();
        await submitOnlineRanking(true);
      });
    }
    const rankLeaveBtn = document.getElementById('ranking-leave-btn');
    if (rankLeaveBtn) {
      rankLeaveBtn.addEventListener('click', () => removeFromOnlineRanking());
    }
    const startPrepBtn = document.getElementById('start-prep-quiz-btn');
    if (startPrepBtn) startPrepBtn.addEventListener('click', () => startPrepQuiz());
    document.querySelectorAll('#prep-cat-bar .deck-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        state.prepCat = btn.dataset.pcat;
        renderPrepositions();
      });
    });
    document.querySelectorAll('#irreg-pattern-bar .deck-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        state.irregPattern = btn.dataset.ipat;
        renderIrregularTable();
      });
    });

    // キーボードショートカット
    window.addEventListener('keydown', (e) => {
      if (state.view !== 'quiz') return;
      if (document.activeElement && document.activeElement.id === 'spell-input') {
        if (state.answered && e.key === 'Enter') {
          e.preventDefault();
          nextQuestion();
        }
        return;
      }

      if (state.studyMode === 'flashcard') {
        if (!state.fcFlipped && (e.key === ' ' || e.key === 'Enter')) {
          e.preventDefault();
          flipFlashcard();
        } else if (state.fcFlipped && e.key === 'ArrowRight') {
          handleFlashcardGrade(true);
        } else if (state.fcFlipped && e.key === 'ArrowLeft') {
          handleFlashcardGrade(false);
        }
        return;
      }

      if (state.studyMode === 'choice' && !state.answered && ['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        const btn = document.querySelector(`#choices-grid .choice-btn[data-idx="${idx}"]`);
        if (btn) handleChoiceAnswer(idx, { currentTarget: btn });
      } else if (state.answered && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        nextQuestion();
      } else if (e.key.toLowerCase() === 'r') {
        const item = state.queue[state.index];
        if (item) {
          if (state.answered) SOUND.speak(item.exampleEn || item.word);
          else if (item.mode !== 'fill') SOUND.speak(item.word);
        }
      }
    });

    // 教師用モード
    const _tBtn = document.getElementById('open-teacher-btn'); if (_tBtn) _tBtn.addEventListener('click', openTeacherModal);
    document.getElementById('close-teacher-modal').addEventListener('click', closeTeacherModal);
    document.getElementById('cancel-teacher-modal').addEventListener('click', closeTeacherModal);
    document.getElementById('teacher-modal').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) closeTeacherModal();
    });
    document.getElementById('teacher-login-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const pw = document.getElementById('teacher-password-input').value.trim();
      const errEl = document.getElementById('teacher-error');
      const res = await fetchTeacherStats(pw);
      if (!res || !res.ok) {
        errEl.textContent = (res && res.error) || 'パスワードが正しくありません。';
        errEl.style.display = 'block';
        return;
      }
      teacherUnlocked = true;
      errEl.style.display = 'none';
      document.getElementById('teacher-login-pane').style.display = 'none';
      document.getElementById('teacher-dash-pane').style.display = 'block';
      renderTeacherStats(res);
      startTeacherAutoRefresh();
    });
    document.getElementById('teacher-refresh-btn').addEventListener('click', () => {
      refreshTeacherDashboard();
      showToast('アクティブ人数を更新しました');
    });
    const epSaveBtn = document.getElementById('teacher-endpoint-save');
    if (epSaveBtn) {
      epSaveBtn.addEventListener('click', () => {
        const val = (document.getElementById('teacher-endpoint-input').value || '').trim();
        try {
          if (val) localStorage.setItem(PRESENCE_ENDPOINT_KEY, val);
          else localStorage.removeItem(PRESENCE_ENDPOINT_KEY);
        } catch (e) {}
        sendPresenceHeartbeat();
        refreshTeacherDashboard();
        showToast(val ? 'オンライン接続先を保存しました' : '接続先をデフォルトに戻しました');
      });
    }
    document.getElementById('teacher-logout-btn').addEventListener('click', () => {
      teacherUnlocked = false;
      stopTeacherAutoRefresh();
      document.getElementById('teacher-dash-pane').style.display = 'none';
      document.getElementById('teacher-login-pane').style.display = 'block';
      document.getElementById('teacher-password-input').value = '';
      showToast('教師用モードをロックしました');
    });

    initPresenceTracking();
    renderHome();
  }

  if (document.readyState === 'complete') init();
  else window.addEventListener('load', init);

  // PWA Service Worker 登録（HTTPS / localhost 配信時のみ安全に有効化）
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
    });
  }
})();
