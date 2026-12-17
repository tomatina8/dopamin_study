/* ドパ勉シリーズ 共通サウンド＆爽快正解演出エンジン (Web Audio API + Web Speech API + 0.5秒バースト演出) */
(function () {
  'use strict';

  let ctx = null;
  let sfxEnabled = true;
  let voiceEnabled = true;
  let unlocked = false;
  let lastTapX = null;
  let lastTapY = null;
  let burstStyleInjected = false;

  // タップ位置を記録しつつ、初回ユーザー操作で確実に AudioContext を解錠（iOS Safari / Android Chrome対策）
  function unlockAudio() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!ctx) ctx = new AC();
      if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
        ctx.resume().catch(() => {});
      }
      if (!unlocked && ctx) {
        const buf = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        src.start(0);
        unlocked = true;
      }
    } catch (_) {}
  }

  function recordPointer(e) {
    if (e && typeof e.clientX === 'number' && typeof e.clientY === 'number') {
      lastTapX = e.clientX;
      lastTapY = e.clientY;
    } else if (e && e.touches && e.touches[0]) {
      lastTapX = e.touches[0].clientX;
      lastTapY = e.touches[0].clientY;
    }
    unlockAudio();
  }

  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    document.addEventListener('pointerdown', recordPointer, { capture: true, passive: true });
    document.addEventListener('touchstart', recordPointer, { capture: true, passive: true });
    document.addEventListener('keydown', unlockAudio, { capture: true, passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && ctx && (ctx.state === 'suspended' || ctx.state === 'interrupted')) {
        ctx.resume().catch(() => {});
      }
    });
  }

  // AudioContext が running になってから確実に発音スケジュールする
  function withAudio(fn) {
    if (!sfxEnabled) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!ctx) ctx = new AC();
      if (ctx.state === 'running') {
        fn(ctx);
      } else {
        ctx.resume().then(() => {
          if (ctx && ctx.state === 'running') fn(ctx);
        }).catch(() => {});
      }
    } catch (_) {}
  }

  // 爽快・短時間（約0.5秒）の正解ビジュアル演出（操作を一切ブロックしない）
  function ensureBurstStyles() {
    if (burstStyleInjected || typeof document === 'undefined') return;
    burstStyleInjected = true;
    const st = document.createElement('style');
    st.id = 'dopaben-burst-style';
    st.textContent = `
      .db-burst-layer{position:fixed;inset:0;pointer-events:none;z-index:9999;overflow:hidden}
      .db-burst-ring{position:fixed;width:28px;height:28px;margin:-14px 0 0 -14px;border-radius:50%;border:3px solid #38bdf8;box-shadow:0 0 14px rgba(56,189,248,.65);animation:dbRingPop .42s cubic-bezier(.16,1,.3,1) forwards}
      .db-burst-dot{position:fixed;width:8px;height:8px;margin:-4px 0 0 -4px;border-radius:50%;animation:dbDotFly .46s cubic-bezier(.16,1,.3,1) forwards}
      .db-burst-pop{position:fixed;transform:translate(-50%,-50%) scale(.7);padding:5px 14px;border-radius:999px;font-weight:900;font-size:.92rem;color:#fff;letter-spacing:.03em;box-shadow:0 8px 22px rgba(37,99,235,.32);white-space:nowrap;animation:dbBadgePop .52s cubic-bezier(.16,1,.3,1) forwards}
      @keyframes dbRingPop{0%{transform:scale(.4);opacity:.95}100%{transform:scale(4.2);opacity:0}}
      @keyframes dbDotFly{0%{transform:translate(0,0) scale(1.1);opacity:1}100%{transform:translate(var(--dx),var(--dy)) scale(.15);opacity:0}}
      @keyframes dbBadgePop{0%{transform:translate(-50%,-30%) scale(.68);opacity:0}28%{transform:translate(-50%,-75%) scale(1.08);opacity:1}72%{transform:translate(-50%,-90%) scale(1);opacity:1}100%{transform:translate(-50%,-115%) scale(.92);opacity:0}}
      @media (prefers-reduced-motion:reduce){.db-burst-layer{display:none!important}}
    `;
    document.head.appendChild(st);
  }

  function triggerCorrectBurst(combo) {
    try {
      if (typeof document === 'undefined' || !document.body) return;
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      ensureBurstStyles();

      const c = Math.max(1, Number(combo) || 1);
      const cx = (lastTapX !== null && lastTapX > 20 && lastTapX < window.innerWidth - 20) ? lastTapX : window.innerWidth * 0.5;
      const cy = (lastTapY !== null && lastTapY > 40 && lastTapY < window.innerHeight - 40) ? lastTapY : window.innerHeight * 0.42;

      const layer = document.createElement('div');
      layer.className = 'db-burst-layer';

      // 光のリング
      const ring = document.createElement('div');
      ring.className = 'db-burst-ring';
      ring.style.left = cx + 'px';
      ring.style.top = cy + 'px';
      ring.style.borderColor = c >= 5 ? '#f59e0b' : c >= 3 ? '#10b981' : '#38bdf8';
      layer.appendChild(ring);

      // 16粒のスパークル（0.46秒で消滅）
      const colors = c >= 5
        ? ['#f59e0b', '#ef4444', '#fde047', '#38bdf8', '#a855f7']
        : ['#38bdf8', '#10b981', '#fbbf24', '#6366f1', '#f472b6'];
      const count = c >= 5 ? 20 : 14;
      for (let i = 0; i < count; i++) {
        const dot = document.createElement('div');
        dot.className = 'db-burst-dot';
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
        const dist = 42 + Math.random() * 48;
        dot.style.left = cx + 'px';
        dot.style.top = cy + 'px';
        dot.style.background = colors[i % colors.length];
        dot.style.setProperty('--dx', (Math.cos(angle) * dist).toFixed(1) + 'px');
        dot.style.setProperty('--dy', (Math.sin(angle) * dist - 14).toFixed(1) + 'px');
        if (i % 3 === 0) {
          dot.style.width = '10px';
          dot.style.height = '10px';
        }
        layer.appendChild(dot);
      }

      // ポップバッジ（0.52秒でスッと消える）
      const pop = document.createElement('div');
      pop.className = 'db-burst-pop';
      pop.style.left = cx + 'px';
      pop.style.top = Math.max(58, cy - 18) + 'px';
      if (c >= 5) {
        pop.textContent = `🔥 ${c} COMBO!!`;
        pop.style.background = 'linear-gradient(135deg,#f59e0b,#ef4444)';
      } else if (c >= 3) {
        pop.textContent = `⚡ ${c} COMBO!`;
        pop.style.background = 'linear-gradient(135deg,#059669,#2563eb)';
      } else {
        pop.textContent = '✨ 正解！';
        pop.style.background = 'linear-gradient(135deg,#2563eb,#0891b2)';
      }
      layer.appendChild(pop);

      document.body.appendChild(layer);
      setTimeout(() => { if (layer.parentNode) layer.parentNode.removeChild(layer); }, 560);
    } catch (_) {}
  }

  // 正答時：キレと爽快感のある上昇アルペジオ＋倍音スパークル（約0.38秒で完結）
  function playCorrect(combo) {
    const cNum = Math.max(1, Number(combo) || 1);
    triggerCorrectBurst(cNum);
    withAudio((c) => {
      const now = c.currentTime + 0.005;
      const semitoneSteps = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
      const step = semitoneSteps[Math.min(cNum - 1, semitoneSteps.length - 1)];
      const base = 587.33 * Math.pow(2, step / 12); // D5基準で明るく抜ける音色

      const notes = cNum >= 5
        ? [base, base * 1.25, base * 1.5, base * 2]
        : [base, base * 1.25, base * 1.5];

      notes.forEach((freq, i) => {
        const t0 = now + i * 0.042;
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = i === notes.length - 1 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, t0);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(0.18, t0 + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.21);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(t0);
        osc.stop(t0 + 0.23);
      });

      // キラッと抜ける高音スパークル
      const spark = c.createOscillator();
      const sGain = c.createGain();
      spark.type = 'sine';
      spark.frequency.setValueAtTime(base * 2.5, now + 0.07);
      spark.frequency.exponentialRampToValueAtTime(base * 3.0, now + 0.25);
      sGain.gain.setValueAtTime(0.0001, now + 0.07);
      sGain.gain.linearRampToValueAtTime(0.09, now + 0.095);
      sGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.30);
      spark.connect(sGain);
      sGain.connect(c.destination);
      spark.start(now + 0.07);
      spark.stop(now + 0.32);
    });
  }

  // 不正解時：耳に優しい短めの低音トーン（約0.26秒）
  function playWrong() {
    withAudio((c) => {
      const now = c.currentTime + 0.005;
      [230, 185].forEach((freq, i) => {
        const t0 = now + i * 0.085;
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t0);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(0.12, t0 + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(t0);
        osc.stop(t0 + 0.18);
      });
    });
  }

  // 軽いタップ音
  function playClick() {
    withAudio((c) => {
      const now = c.currentTime + 0.005;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(760, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.06, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.065);
    });
  }

  // クリアファンファーレ（短め・約0.55秒）
  function playFanfare() {
    triggerCorrectBurst(6);
    withAudio((c) => {
      const now = c.currentTime + 0.005;
      const seq = [523.25, 659.25, 783.99, 1046.5];
      seq.forEach((freq, i) => {
        const t0 = now + i * 0.075;
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t0);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(0.16, t0 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.30);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(t0);
        osc.stop(t0 + 0.32);
      });
    });
  }

  // 英語発音読み上げ（Safari/Chrome の cancel直後無音バグを回避）
  function speak(text) {
    if (!voiceEnabled || !text) return;
    if (typeof window.speechSynthesis === 'undefined') return;
    try {
      const synth = window.speechSynthesis;
      synth.cancel();
      if (synth.paused) synth.resume();
      const clean = String(text).replace(/~/g, 'someone').replace(/\(.*?\)/g, '').trim();
      if (!clean) return;
      setTimeout(() => {
        try {
          const u = new SpeechSynthesisUtterance(clean);
          u.lang = 'en-US';
          u.rate = 0.94;
          const voices = synth.getVoices ? synth.getVoices() : [];
          const enVoice = voices.find((v) => /^en[-_]US/i.test(v.lang)) || voices.find((v) => /^en/i.test(v.lang));
          if (enVoice) u.voice = enVoice;
          synth.speak(u);
        } catch (_) {}
      }, 35);
    } catch (_) {}
  }

  const API = {
    playCorrect,
    playWrong,
    playFanfare,
    playClick,
    correct: playCorrect,
    wrong: playWrong,
    fanfare: playFanfare,
    click: playClick,
    speak,
    unlock: unlockAudio,
    setSfx(v) { sfxEnabled = !!v; },
    setVoice(v) { voiceEnabled = !!v; },
    isSfx() { return sfxEnabled; },
    isVoice() { return voiceEnabled; }
  };

  window.DopatanSound = API;
  window.DopabunSound = API;
  window.DopasugakuSound = API;
  window.DoparikaSound = API;
  window.DopashakaiSound = API;
  window.DopakokuSound = API;
  window.DopaSound = API;
  window.SOUND = API;
})();
