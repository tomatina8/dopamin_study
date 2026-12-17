/* ドパコク（中学国語）アプリケーション本体 */
(function () {
  'use strict';

  const STORAGE_KEY = 'dopakoku_save_v1';
  const ALL_UNITS = []
    .concat(window.DOPAKOKU_GRAMMAR || [])
    .concat(window.DOPAKOKU_MODERN || [])
    .concat(window.DOPAKOKU_CLASSIC || []);
  const MINIQUIZ = window.DOPAKOKU_MINIQUIZ || [];

  const CAT_META = {
    kanji: { icon: '✍️', title: '漢検3級 漢字', desc: '読み・書き・同音異義語・熟語構成・対義語をテンポよく定着。' },
    yoji: { icon: '🀄', title: '四字熟語', desc: '入試や定期テストで必出の四字熟語の意味・穴埋めを攻略。' },
    kotowaza: { icon: '🏮', title: 'ことわざ・慣用句', desc: '誤用しやすい表現（役不足・気が置けない等）や体の慣用句を網羅。' },
    koji: { icon: '📜', title: '故事成語', desc: '矛盾・推敲・蛇足・漁夫の利など、由来と意味をセットで暗記。' }
  };

  function todayStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function defaultState() {
    return {
      score: 0,
      streak: 0,
      lastStudyDate: '',
      dailyDate: '',
      dailyDone: false,
      clearedUnits: {},
      wrongIds: [],
      bookmarks: [],
      catStats: {
        kanji: { solved: 0, correct: 0 },
        yoji: { solved: 0, correct: 0 },
        kotowaza: { solved: 0, correct: 0 },
        koji: { solved: 0, correct: 0 }
      },
      soundOn: true
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();
      return {
        ...base,
        ...parsed,
        clearedUnits: parsed.clearedUnits && typeof parsed.clearedUnits === 'object' ? parsed.clearedUnits : {},
        wrongIds: Array.isArray(parsed.wrongIds) ? parsed.wrongIds : [],
        bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
        catStats: { ...base.catStats, ...(parsed.catStats || {}) }
      };
    } catch (e) {
      return defaultState();
    }
  }

  let state = loadState();
  let currentDomain = 'all';
  let currentGlossaryCat = 'all';
  let currentUnitId = null;
  let activeQuiz = null;

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function touchStreak() {
    const today = todayStr();
    if (state.lastStudyDate === today) return;
    if (state.lastStudyDate) {
      const prev = new Date(state.lastStudyDate + 'T00:00:00');
      const cur = new Date(today + 'T00:00:00');
      const diff = Math.round((cur - prev) / 86400000);
      state.streak = diff === 1 ? (state.streak || 0) + 1 : 1;
    } else {
      state.streak = 1;
    }
    state.lastStudyDate = today;
  }

  function playSfx(type) {
    if (!state.soundOn) return;
    try {
      if (window.SOUND && typeof window.SOUND[type] === 'function') {
        window.SOUND[type]();
      } else if (window.DopaSound && typeof window.DopaSound[type] === 'function') {
        window.DopaSound[type]();
      }
    } catch (e) {}
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function updateHeader() {
    const streakEl = document.getElementById('hdr-streak');
    const scoreEl = document.getElementById('hdr-score');
    const soundBtn = document.getElementById('btn-sound');
    if (streakEl) streakEl.textContent = `🔥 ${state.streak || 0}日連続`;
    if (scoreEl) scoreEl.textContent = `⭐ ${(state.score || 0).toLocaleString()} pt`;
    if (soundBtn) soundBtn.textContent = state.soundOn ? '🔊 音ON' : '🔇 音OFF';

    const clearedCount = Object.keys(state.clearedUnits || {}).length;
    const total = ALL_UNITS.length;
    const pct = total ? Math.round((clearedCount / total) * 100) : 0;
    const fill = document.getElementById('lesson-progress-fill');
    const text = document.getElementById('lesson-progress-text');
    if (fill) fill.style.width = `${pct}%`;
    if (text) text.textContent = `${clearedCount} / ${total} 単元クリア`;

    const weakBadge = document.getElementById('weak-count-badge');
    if (weakBadge) weakBadge.textContent = String((state.wrongIds || []).length);

    const dailyBtn = document.getElementById('btn-daily5');
    if (dailyBtn) {
      const doneToday = state.dailyDate === todayStr() && state.dailyDone;
      dailyBtn.textContent = doneToday ? '✅ 今日の5問クリア済（もう一度）' : '🌟 今日の5問に挑戦';
    }
  }

  function showView(viewId, tabName) {
    if (viewId !== 'view-lesson-detail') {
      const playingVid = document.getElementById('lesson-video');
      if (playingVid && !playingVid.paused) {
        try { playingVid.pause(); } catch (e) {}
      }
    }
    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    const target = document.getElementById(viewId);
    if (target) target.classList.add('active');

    if (tabName) {
      document.querySelectorAll('.nav-tab').forEach((t) => {
        const isMatch = t.dataset.tab === tabName;
        t.classList.toggle('active', isMatch);
        t.setAttribute('aria-selected', isMatch ? 'true' : 'false');
      });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ===== 1. 単元レッスン一覧 ===== */
  function renderUnits() {
    const grid = document.getElementById('unit-grid');
    if (!grid) return;
    const filtered = currentDomain === 'all'
      ? ALL_UNITS
      : ALL_UNITS.filter((u) => u.domain === currentDomain);

    grid.innerHTML = filtered.map((u) => {
      const rec = state.clearedUnits && state.clearedUnits[u.id];
      const cleared = Boolean(rec);
      const statusHtml = cleared
        ? `<span class="unit-status done">✅ クリア (${rec.bestScore}/${rec.total})</span>`
        : `<span class="unit-status">${esc(u.grade)}</span>`;
      return `
        <div class="unit-card ${cleared ? 'cleared' : ''}" data-unit-id="${esc(u.id)}" tabindex="0" role="button">
          <div class="unit-top">
            <span class="domain-tag ${esc(u.domain)}">${esc(u.num)}</span>
            ${statusHtml}
          </div>
          <h3 class="unit-title">${esc(u.title)}</h3>
          <p class="unit-sub">${esc(u.subtitle)}</p>
          <div class="unit-foot">
            <span>🎬動画＋演習${(u.drills || []).length}問</span>
            <span>開く →</span>
          </div>
        </div>
      `;
    }).join('');

    grid.querySelectorAll('.unit-card').forEach((card) => {
      const open = () => openLesson(card.dataset.unitId);
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });
  }

  /* ===== 1B. 単元レッスン詳細 ===== */
  function openLesson(unitId) {
    const u = ALL_UNITS.find((x) => x.id === unitId);
    if (!u) return;
    currentUnitId = unitId;
    const body = document.getElementById('lesson-detail-body');
    const rec = state.clearedUnits && state.clearedUnits[u.id];

    const sectionsHtml = (u.sections || []).map((sec, idx) => `
      <details class="lesson-section" ${idx < 2 ? 'open' : ''}>
        <summary>${esc(sec.title)}</summary>
        <div class="lesson-section-body">${sec.body}</div>
      </details>
    `).join('');

    const mistakesHtml = (u.mistakes && u.mistakes.length)
      ? `<div class="mistake-box">
          <h3>⚠️ よくあるミス・入試のツボ</h3>
          <ul>${u.mistakes.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>
        </div>`
      : '';

    body.innerHTML = `
      <div class="lesson-header-meta">
        <span class="domain-tag ${esc(u.domain)}">${esc(u.num)}｜${esc(u.domainLabel)}</span>
        <span class="grade-badge">${esc(u.grade)}</span>
        ${rec ? `<span class="unit-status done">✅ クリア済（最高 ${rec.bestScore}/${rec.total}）</span>` : ''}
      </div>
      <h2 class="lesson-h2">${esc(u.title)}</h2>
      <p class="lesson-lead">${esc(u.summary)}</p>

      <div class="keypoints-box">
        <h3>📌 この単元の3大ポイント</h3>
        <ul>${(u.keyPoints || []).map((k) => `<li>${k}</li>`).join('')}</ul>
      </div>

      <div class="video-box">
        <div class="video-head">
          <span class="video-title">🎬 対話型解説動画（先生と生徒の講義）</span>
          <label class="video-speed-wrap">
            再生速度
            <select id="lesson-video-speed" class="video-speed-select" aria-label="動画の再生速度">
              <option value="0.75">0.75x</option>
              <option value="1" selected>1.0x</option>
              <option value="1.25">1.25x</option>
              <option value="1.5">1.5x</option>
              <option value="1.75">1.75x</option>
              <option value="2">2.0x</option>
            </select>
          </label>
        </div>
        <video id="lesson-video" class="lesson-video" controls playsinline preload="metadata" src="./video/${esc(u.id)}.mp4"></video>
      </div>

      ${sectionsHtml}
      ${mistakesHtml}

      <div class="lesson-cta-row">
        <button type="button" class="btn" id="btn-back-lessons-bottom">← 単元一覧へ</button>
        <button type="button" class="btn btn-primary" id="btn-start-unit-drill-bottom">✍️ この単元の演習クイズ（${(u.drills || []).length}問）に挑戦 →</button>
      </div>
    `;

    const backBottom = document.getElementById('btn-back-lessons-bottom');
    if (backBottom) backBottom.addEventListener('click', () => showView('view-lessons', 'lessons'));
    const drillBottom = document.getElementById('btn-start-unit-drill-bottom');
    if (drillBottom) drillBottom.addEventListener('click', () => startUnitDrill(u.id));

    const vid = document.getElementById('lesson-video');
    const speedSel = document.getElementById('lesson-video-speed');
    if (vid && speedSel) {
      let savedRate = 1;
      try {
        const r = Number(localStorage.getItem('dopakoku_video_rate') || '1');
        if (r >= 0.5 && r <= 2.5) savedRate = r;
      } catch (e) {}
      speedSel.value = String(savedRate);
      vid.defaultPlaybackRate = savedRate;
      vid.playbackRate = savedRate;
      speedSel.addEventListener('change', () => {
        const rate = Number(speedSel.value) || 1;
        vid.defaultPlaybackRate = rate;
        vid.playbackRate = rate;
        try { localStorage.setItem('dopakoku_video_rate', String(rate)); } catch (e) {}
      });
    }

    showView('view-lesson-detail', 'lessons');
  }

  /* ===== 2. ミニクイズメニュー ===== */
  function renderMiniQuizMenu() {
    const grid = document.getElementById('miniquiz-grid');
    if (!grid) return;
    const cats = ['kanji', 'yoji', 'kotowaza', 'koji'];
    grid.innerHTML = cats.map((cat) => {
      const meta = CAT_META[cat];
      const count = MINIQUIZ.filter((q) => q.cat === cat).length;
      const st = (state.catStats && state.catStats[cat]) || { solved: 0, correct: 0 };
      const acc = st.solved > 0 ? Math.round((st.correct / st.solved) * 100) : 0;
      return `
        <div class="mq-card">
          <div class="mq-icon">${meta.icon}</div>
          <h3 class="mq-title">${esc(meta.title)}</h3>
          <p class="mq-desc">${esc(meta.desc)}</p>
          <div class="mq-meta">収録 ${count}問 ／ 累計 ${st.solved}回解答（正答率 ${acc}%）</div>
          <div class="mq-btns">
            <button type="button" class="btn btn-primary" data-mq-cat="${cat}" data-mq-n="5">5問</button>
            <button type="button" class="btn btn-soft" data-mq-cat="${cat}" data-mq-n="10">10問</button>
            <button type="button" class="btn" data-mq-cat="${cat}" data-mq-n="20">20問</button>
          </div>
        </div>
      `;
    }).join('');

    grid.querySelectorAll('[data-mq-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        startMiniQuiz(btn.dataset.mqCat, Number(btn.dataset.mqN) || 5);
      });
    });
  }

  /* ===== 3. クイズ生成・実行 ===== */
  function prepareQuestion(raw, catLabel) {
    const indexed = (raw.choices || []).map((text, idx) => ({ text, isCorrect: idx === raw.ans }));
    const shuffled = shuffle(indexed);
    const ansIdx = shuffled.findIndex((c) => c.isCorrect);
    return {
      id: raw.id,
      cat: raw.cat || 'lesson',
      catLabel: catLabel || (CAT_META[raw.cat] ? CAT_META[raw.cat].title : '単元演習'),
      sub: raw.sub || '確認問題',
      q: raw.q,
      hint: raw.hint || '',
      choices: shuffled.map((c) => c.text),
      ans: ansIdx >= 0 ? ansIdx : 0,
      exp: raw.exp || '',
      term: raw.term || ''
    };
  }

  function startUnitDrill(unitId) {
    const u = ALL_UNITS.find((x) => x.id === unitId);
    if (!u || !u.drills || !u.drills.length) return;
    const questions = u.drills.map((d) => prepareQuestion(d, `${u.num} ${u.title}`));
    launchQuiz({
      mode: 'unit',
      unitId: u.id,
      title: `${u.num}：${u.title}（演習）`,
      returnView: 'view-lesson-detail',
      returnTab: 'lessons',
      questions
    });
  }

  function startMiniQuiz(cat, count) {
    const pool = cat === 'all' ? MINIQUIZ : MINIQUIZ.filter((q) => q.cat === cat);
    const picked = shuffle(pool).slice(0, Math.min(count, pool.length));
    const title = cat === 'all' ? `全ジャンルミックス（${picked.length}問）` : `${CAT_META[cat].title}（${picked.length}問）`;
    launchQuiz({
      mode: 'miniquiz',
      cat,
      title,
      returnView: 'view-miniquiz',
      returnTab: 'miniquiz',
      questions: picked.map((q) => prepareQuestion(q))
    });
  }

  function startDaily5() {
    // 苦手問題があれば優先し、残りをミニクイズ＋レッスン演習からミックス
    const allPool = MINIQUIZ.concat(ALL_UNITS.flatMap((u) => (u.drills || []).map((d) => ({ ...d, cat: u.domain, sub: u.title }))));
    const wrongSet = new Set(state.wrongIds || []);
    const weakPool = allPool.filter((q) => wrongSet.has(q.id));
    const otherPool = allPool.filter((q) => !wrongSet.has(q.id));
    const picked = shuffle(weakPool).slice(0, 3).concat(shuffle(otherPool)).slice(0, 5);
    launchQuiz({
      mode: 'daily5',
      title: '🌟 今日の5問（苦手優先ミックス）',
      returnView: 'view-lessons',
      returnTab: 'lessons',
      questions: picked.map((q) => prepareQuestion(q, CAT_META[q.cat] ? CAT_META[q.cat].title : '単元演習'))
    });
  }

  function startWeakQuiz() {
    const wrongSet = new Set(state.wrongIds || []);
    if (!wrongSet.size) {
      alert('現在、苦手リストに登録されている問題はありません！クイズを解いて間違えた問題がここに自動で貯まります。');
      return;
    }
    const allPool = MINIQUIZ.concat(ALL_UNITS.flatMap((u) => (u.drills || []).map((d) => ({ ...d, cat: u.domain, sub: u.title }))));
    const picked = shuffle(allPool.filter((q) => wrongSet.has(q.id))).slice(0, 10);
    launchQuiz({
      mode: 'weak',
      title: `🎯 苦手リベンジ（${picked.length}問）`,
      returnView: 'view-miniquiz',
      returnTab: 'miniquiz',
      questions: picked.map((q) => prepareQuestion(q, CAT_META[q.cat] ? CAT_META[q.cat].title : '単元演習'))
    });
  }

  function launchQuiz(cfg) {
    activeQuiz = {
      ...cfg,
      index: 0,
      correct: 0,
      answered: false
    };
    const lbl = document.getElementById('quiz-title-label');
    if (lbl) lbl.textContent = cfg.title;
    renderCurrentQuestion();
    showView('view-quiz', cfg.returnTab);
  }

  function toggleBookmark(qid) {
    const idx = state.bookmarks.indexOf(qid);
    if (idx >= 0) state.bookmarks.splice(idx, 1);
    else state.bookmarks.push(qid);
    saveState();
    return idx < 0;
  }

  function renderCurrentQuestion() {
    const shell = document.getElementById('quiz-shell');
    if (!shell || !activeQuiz) return;
    if (activeQuiz.index >= activeQuiz.questions.length) {
      renderQuizResult();
      return;
    }

    const q = activeQuiz.questions[activeQuiz.index];
    const isBm = state.bookmarks.includes(q.id);
    const nums = ['A', 'B', 'C', 'D'];

    shell.innerHTML = `
      <div class="quiz-head">
        <div class="quiz-badge-row">
          <span class="q-cat-badge">${esc(q.catLabel)}</span>
          <span class="q-sub-badge">${esc(q.sub)}</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <button type="button" class="bm-btn ${isBm ? 'saved' : ''}" id="q-bm-btn">${isBm ? '⭐ 保存済' : '☆ ブックマーク'}</button>
          <span class="q-progress">第 ${activeQuiz.index + 1} 問 / ${activeQuiz.questions.length} 問</span>
        </div>
      </div>

      <div class="q-prompt">${esc(q.q)}</div>

      ${q.hint ? `
        <div class="q-hint-row">
          <button type="button" class="btn btn-sm" id="q-hint-btn">💡 ヒントを見る</button>
        </div>
        <div class="q-hint-box" id="q-hint-box">💡 ヒント：${esc(q.hint)}</div>
      ` : ''}

      <div class="choices-grid" id="q-choices">
        ${q.choices.map((c, i) => `
          <button type="button" class="choice-btn" data-idx="${i}">
            <span class="choice-num">${nums[i] || (i + 1)}</span>
            <span>${esc(c)}</span>
          </button>
        `).join('')}
      </div>

      <div class="q-feedback" id="q-feedback">
        <div class="q-fb-head">
          <span class="q-fb-title" id="q-fb-title"></span>
        </div>
        <div class="q-fb-exp" id="q-fb-exp"></div>
        <div class="q-next-row">
          <button type="button" class="btn btn-primary" id="q-next-btn">
            ${activeQuiz.index + 1 < activeQuiz.questions.length ? '次の問題へ →' : '結果を見る →'}
          </button>
        </div>
      </div>
    `;

    const bmBtn = document.getElementById('q-bm-btn');
    if (bmBtn) {
      bmBtn.addEventListener('click', () => {
        const saved = toggleBookmark(q.id);
        bmBtn.classList.toggle('saved', saved);
        bmBtn.textContent = saved ? '⭐ 保存済' : '☆ ブックマーク';
      });
    }

    const hintBtn = document.getElementById('q-hint-btn');
    const hintBox = document.getElementById('q-hint-box');
    if (hintBtn && hintBox) {
      hintBtn.addEventListener('click', () => {
        hintBox.classList.toggle('show');
        hintBtn.textContent = hintBox.classList.contains('show') ? '💡 ヒントを隠す' : '💡 ヒントを見る';
      });
    }

    shell.querySelectorAll('.choice-btn').forEach((btn) => {
      btn.addEventListener('click', () => handleAnswer(Number(btn.dataset.idx)));
    });
  }

  function handleAnswer(chosenIdx) {
    if (!activeQuiz || activeQuiz.answered) return;
    activeQuiz.answered = true;
    const q = activeQuiz.questions[activeQuiz.index];
    const isCorrect = chosenIdx === q.ans;

    touchStreak();
    if (isCorrect) {
      activeQuiz.correct += 1;
      state.score = (state.score || 0) + 15;
      state.wrongIds = (state.wrongIds || []).filter((id) => id !== q.id);
      playSfx('correct');
    } else {
      if (!state.wrongIds.includes(q.id)) state.wrongIds.push(q.id);
      playSfx('wrong');
    }

    if (CAT_META[q.cat]) {
      if (!state.catStats[q.cat]) state.catStats[q.cat] = { solved: 0, correct: 0 };
      state.catStats[q.cat].solved += 1;
      if (isCorrect) state.catStats[q.cat].correct += 1;
    }

    saveState();
    updateHeader();

    // ハブの共通モチベーションエンジンへ学習履歴を連携
    try {
      if (window.DopabenMotivation && typeof window.DopabenMotivation.recordActivity === 'function') {
        window.DopabenMotivation.recordActivity('dopakoku', isCorrect, q.catLabel);
      }
    } catch (e) {}

    const btns = document.querySelectorAll('#q-choices .choice-btn');
    btns.forEach((b, i) => {
      b.disabled = true;
      if (i === q.ans) b.classList.add('correct');
      else if (i === chosenIdx && !isCorrect) b.classList.add('wrong');
    });

    const fb = document.getElementById('q-feedback');
    const fbTitle = document.getElementById('q-fb-title');
    const fbExp = document.getElementById('q-fb-exp');
    if (fb && fbTitle && fbExp) {
      fb.classList.add('show', isCorrect ? 'ok' : 'ng');
      fbTitle.textContent = isCorrect ? '⭕ 正解！ (+15 pt)' : `❌ 不正解（正解：${q.choices[q.ans]}）`;
      fbExp.textContent = q.exp;
    }

    const nextBtn = document.getElementById('q-next-btn');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        activeQuiz.index += 1;
        activeQuiz.answered = false;
        renderCurrentQuestion();
      });
    }
  }

  function renderQuizResult() {
    const shell = document.getElementById('quiz-shell');
    if (!shell || !activeQuiz) return;
    const total = activeQuiz.questions.length;
    const score = activeQuiz.correct;
    const pct = total ? Math.round((score / total) * 100) : 0;

    let extraNotice = '';
    if (activeQuiz.mode === 'unit' && activeQuiz.unitId) {
      const prev = state.clearedUnits[activeQuiz.unitId];
      if (pct >= 75) {
        const bestScore = prev ? Math.max(prev.bestScore, score) : score;
        state.clearedUnits[activeQuiz.unitId] = { bestScore, total, clearedAt: todayStr() };
        state.score = (state.score || 0) + 50;
        extraNotice = '🎉 合格ライン（75%以上）達成！この単元をクリアしました（ボーナス +50 pt）！';
        playSfx('fanfare');
      } else {
        extraNotice = 'あと少し！75%（6問以上）正解で単元クリアになります。解説を見直して再挑戦しよう。';
      }
    } else if (activeQuiz.mode === 'daily5') {
      state.dailyDate = todayStr();
      state.dailyDone = true;
      state.score = (state.score || 0) + 30;
      extraNotice = '🌟 今日の5問を完了しました！（ボーナス +30 pt）';
      playSfx('fanfare');
    }

    saveState();
    updateHeader();
    renderUnits();
    renderMiniQuizMenu();

    shell.innerHTML = `
      <div class="result-card">
        <div style="font-size:2.4rem;">${pct >= 80 ? '🏆' : pct >= 60 ? '👏' : '🔥'}</div>
        <h2 style="margin:6px 0 4px;">${esc(activeQuiz.title)} 結果</h2>
        <div class="result-score">${score} / ${total} 問正解（${pct}%）</div>
        <p class="result-msg">${esc(extraNotice || (pct === 100 ? 'パーフェクト！見事な国語力です！' : '間違えた問題は「苦手帳」からいつでも復習できます。'))}</p>
        <div class="result-actions">
          <button type="button" class="btn btn-primary" id="res-retry">🔄 もう一度挑戦</button>
          <button type="button" class="btn" id="res-back">← 元の画面に戻る</button>
        </div>
      </div>
    `;

    document.getElementById('res-retry').addEventListener('click', () => {
      if (activeQuiz.mode === 'unit') startUnitDrill(activeQuiz.unitId);
      else if (activeQuiz.mode === 'daily5') startDaily5();
      else if (activeQuiz.mode === 'weak') startWeakQuiz();
      else startMiniQuiz(activeQuiz.cat || 'all', total);
    });
    document.getElementById('res-back').addEventListener('click', () => {
      showView(activeQuiz.returnView || 'view-lessons', activeQuiz.returnTab || 'lessons');
    });
  }

  /* ===== 4. 国語辞典・苦手帳 ===== */
  function renderGlossary() {
    const list = document.getElementById('glossary-list');
    if (!list) return;
    const qInput = document.getElementById('glossary-search');
    const kw = (qInput ? qInput.value : '').trim().toLowerCase();
    const bmSet = new Set(state.bookmarks || []);
    const weakSet = new Set(state.wrongIds || []);

    const items = MINIQUIZ.filter((item) => {
      if (currentGlossaryCat === 'bookmarked' && !bmSet.has(item.id)) return false;
      if (currentGlossaryCat === 'weak' && !weakSet.has(item.id)) return false;
      if (['kanji', 'yoji', 'kotowaza', 'koji'].includes(currentGlossaryCat) && item.cat !== currentGlossaryCat) return false;
      if (!kw) return true;
      const hay = `${item.term} ${item.reading} ${item.meaning} ${item.sub}`.toLowerCase();
      return hay.includes(kw);
    });

    if (!items.length) {
      list.innerHTML = `<div class="empty-note">該当する語句がありません。検索条件やフィルターを変えてみてください。</div>`;
      return;
    }

    list.innerHTML = items.map((item) => {
      const saved = bmSet.has(item.id);
      const isWeak = weakSet.has(item.id);
      const meta = CAT_META[item.cat] || { title: '' };
      return `
        <div class="g-item">
          <div class="g-item-top">
            <div>
              <span class="g-term">${esc(item.term)}</span>
              <span class="g-reading">（${esc(item.reading)}）</span>
            </div>
            <button type="button" class="bm-btn ${saved ? 'saved' : ''}" data-bm-id="${esc(item.id)}">${saved ? '⭐' : '☆'}</button>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <span class="q-sub-badge">${esc(meta.title)} / ${esc(item.sub)}</span>
            ${isWeak ? '<span class="q-cat-badge">⚠️ 要復習</span>' : ''}
          </div>
          <div class="g-meaning">${esc(item.meaning)}</div>
        </div>
      `;
    }).join('');

    list.querySelectorAll('[data-bm-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const saved = toggleBookmark(btn.dataset.bmId);
        btn.classList.toggle('saved', saved);
        btn.textContent = saved ? '⭐' : '☆';
        if (currentGlossaryCat === 'bookmarked') renderGlossary();
      });
    });
  }

  /* ===== 初期化 ===== */
  function init() {
    updateHeader();
    renderUnits();
    renderMiniQuizMenu();
    renderGlossary();

    document.querySelectorAll('.nav-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        const t = tab.dataset.tab;
        if (t === 'lessons') showView('view-lessons', 'lessons');
        else if (t === 'miniquiz') { renderMiniQuizMenu(); showView('view-miniquiz', 'miniquiz'); }
        else if (t === 'glossary') { renderGlossary(); showView('view-glossary', 'glossary'); }
      });
    });

    document.querySelectorAll('#domain-filters .filter-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('#domain-filters .filter-pill').forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');
        currentDomain = pill.dataset.domain;
        renderUnits();
      });
    });

    document.querySelectorAll('#glossary-filters .filter-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('#glossary-filters .filter-pill').forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');
        currentGlossaryCat = pill.dataset.gcat;
        renderGlossary();
      });
    });

    const gSearch = document.getElementById('glossary-search');
    if (gSearch) gSearch.addEventListener('input', renderGlossary);

    document.getElementById('btn-daily5')?.addEventListener('click', startDaily5);
    document.getElementById('btn-goto-miniquiz')?.addEventListener('click', () => {
      renderMiniQuizMenu();
      showView('view-miniquiz', 'miniquiz');
    });
    document.getElementById('btn-mix-10')?.addEventListener('click', () => startMiniQuiz('all', 10));
    document.getElementById('btn-mix-20')?.addEventListener('click', () => startMiniQuiz('all', 20));
    document.getElementById('btn-weak-quiz')?.addEventListener('click', startWeakQuiz);
    document.getElementById('btn-back-lessons')?.addEventListener('click', () => showView('view-lessons', 'lessons'));
    document.getElementById('btn-start-unit-drill-top')?.addEventListener('click', () => {
      if (currentUnitId) startUnitDrill(currentUnitId);
    });
    document.getElementById('btn-quit-quiz')?.addEventListener('click', () => {
      if (activeQuiz) showView(activeQuiz.returnView || 'view-lessons', activeQuiz.returnTab || 'lessons');
      else showView('view-lessons', 'lessons');
    });
    document.getElementById('btn-sound')?.addEventListener('click', () => {
      state.soundOn = !state.soundOn;
      if (window.SOUND && typeof window.SOUND.setSfx === 'function') window.SOUND.setSfx(state.soundOn);
      saveState();
      updateHeader();
      if (state.soundOn) playSfx('click');
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
