/* dopasuu - 解説スライド動画プレイヤー (完全同期MP4 + タッチ/PC完全対応シークバー) */
window.DopasugakuVideoPlayer = (function () {
  'use strict';

  const SPEEDS = [0.75, 1.0, 1.25, 1.5, 1.75, 2.0];
  let currentChapters = [];
  let speedIdx = 1;
  let videoEl = null;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return m + ':' + (r < 10 ? '0' : '') + r;
  }

  function injectPlayerStyles() {
    const existing = document.getElementById('dopa-mp4-player-css');
    if (existing) existing.remove();
    const st = document.createElement('style');
    st.id = 'dopa-mp4-player-css';
    st.textContent = `
      .mp4p-card {
        background: #0f172a; color: #f8fafc; border-radius: 18px;
        overflow: hidden; border: 1px solid rgba(148,163,184,0.22);
        box-shadow: 0 12px 32px rgba(15,23,42,0.22); margin-bottom: 18px;
        position: relative; z-index: 2;
      }
      .mp4p-head {
        display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px;
        padding: 10px 14px; background: rgba(30,41,59,0.95); border-bottom: 1px solid rgba(148,163,184,0.18);
      }
      .mp4p-badge {
        display: inline-flex; align-items: center; gap: 6px;
        background: linear-gradient(135deg, #4f46e5, #0284c7);
        color: #fff; font-weight: 800; font-size: 0.78rem; padding: 4px 11px; border-radius: 999px;
      }
      .mp4p-title { font-size: 0.86rem; font-weight: 800; color: #e2e8f0; flex: 1; min-width: 140px; }
      .mp4p-video-wrap {
        position: relative; width: 100%; aspect-ratio: 16 / 9; background: #020617;
      }
      .mp4p-video {
        width: 100%; height: 100%; display: block; object-fit: contain; background: #020617;
      }
      .mp4p-seek-row {
        display: flex; align-items: center; gap: 10px;
        padding: 10px 14px 4px; background: #1e293b; border-top: 1px solid rgba(148,163,184,0.15);
      }
      .mp4p-seek {
        flex: 1; height: 28px; margin: 0; accent-color: #4f46e5; cursor: pointer;
        touch-action: pan-y; -webkit-tap-highlight-color: transparent;
      }
      .mp4p-time {
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 0.78rem; font-weight: 700; color: #cbd5e1; white-space: nowrap; min-width: 86px; text-align: right;
      }
      .mp4p-toolbar {
        display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px;
        padding: 8px 14px 12px; background: #1e293b;
      }
      .mp4p-grp { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
      .mp4p-btn {
        background: rgba(255,255,255,0.13); color: #f8fafc; border: 1px solid rgba(148,163,184,0.3);
        border-radius: 10px; padding: 8px 13px; min-height: 36px; font-size: 0.82rem; font-weight: 800;
        cursor: pointer; touch-action: manipulation; transition: background 0.14s ease;
        user-select: none; -webkit-tap-highlight-color: transparent;
      }
      
      .mp4p-select {
        appearance: auto; -webkit-appearance: menulist;
        border: 1px solid #cbd5e1; background: #ffffff; color: #0f172a;
        padding: 6px 10px; border-radius: 999px; font-size: 0.78rem; font-weight: 800;
        cursor: pointer; font-family: inherit;
      }
      .mp4p-select:hover { border-color: #2563eb; background: #eff6ff; }
      .mp4p-btn:hover, .mp4p-btn:active { background: rgba(255,255,255,0.24); }
      .mp4p-btn-primary { background: #4f46e5; border-color: #4f46e5; color: #fff; }
      .mp4p-btn-primary:hover, .mp4p-btn-primary:active { filter: brightness(1.12); }
      .mp4p-chapters {
        display: flex; gap: 6px; overflow-x: auto; padding: 10px 14px;
        background: #0f172a; border-top: 1px solid rgba(148,163,184,0.12); scrollbar-width: thin;
      }
      .mp4p-chap-btn {
        flex: 0 0 auto; padding: 7px 12px; min-height: 34px; border-radius: 999px;
        border: 1px solid rgba(148,163,184,0.3); background: rgba(30,41,59,0.85);
        color: #cbd5e1; font-size: 0.76rem; font-weight: 700; cursor: pointer; white-space: nowrap;
        touch-action: manipulation;
      }
      .mp4p-chap-btn.active { background: #4f46e5; color: #fff; border-color: #4f46e5; }
      .mp4p-transcript {
        background: #0b1220; border-top: 1px solid rgba(148,163,184,0.14); padding: 8px 14px;
      }
      .mp4p-transcript summary {
        cursor: pointer; font-size: 0.8rem; font-weight: 800; color: #94a3b8;
        list-style: none; display: flex; align-items: center; gap: 6px; padding: 4px 0;
      }
      .mp4p-transcript-list {
        max-height: 210px; overflow-y: auto; margin-top: 8px;
        display: flex; flex-direction: column; gap: 5px;
      }
      .mp4p-line {
        display: flex; gap: 8px; align-items: flex-start; padding: 7px 9px; border-radius: 8px;
        background: rgba(30,41,59,0.5); cursor: pointer; font-size: 0.78rem; line-height: 1.45; color: #cbd5e1;
        touch-action: manipulation;
      }
      .mp4p-line.active { background: rgba(56,189,248,0.2); border-left: 3px solid #0284c7; color: #fff; }
      .mp4p-line-time { color: #94a3b8; font-family: monospace; font-size: 0.72rem; flex-shrink: 0; margin-top: 2px; }
      .mp4p-live-sub {
        display: flex; align-items: flex-start; gap: 8px;
        padding: 9px 14px; min-height: 48px;
        background: #0b1220; border-top: 1px solid rgba(148,163,184,0.18);
        font-size: 0.86rem; line-height: 1.48; color: #f8fafc;
      }
      .mp4p-live-sub.hidden { display: none; }
      .mp4p-live-sp {
        flex-shrink: 0; font-size: 0.72rem; font-weight: 800;
        padding: 2px 8px; border-radius: 999px; margin-top: 2px;
        background: rgba(56,189,248,0.18); color: #38bdf8;
      }
      .mp4p-live-sp.yui { background: rgba(167,139,250,0.2); color: #c4b5fd; }
      .mp4p-live-txt { flex: 1; font-weight: 600; }
      .mp4p-line-sp { font-weight: 800; color: #38bdf8; flex-shrink: 0; }
    `;
    document.head.appendChild(st);
  }

  function getChapters(track) {
    const starts = (track && Array.isArray(track.sceneStarts) && track.sceneStarts.length) ? track.sceneStarts : [0];
    const titles = (track && Array.isArray(track.sceneTitles)) ? track.sceneTitles : [];
    return starts.map((st, idx) => {
      const lbl = titles[idx] ? String(titles[idx]).slice(0, 18) : ('スライド ' + (idx + 1));
      return { idx, start: Number(st) || 0, label: (idx + 1) + '. ' + lbl };
    });
  }

  function renderPlayerMarkup(container, unitId, titleText, showCloseBtn, onClose) {
    injectPlayerStyles();
    const allTracks = window.DOPASUGAKU_PODCAST_DATA || {};
    const track = allTracks[unitId] || null;
    currentChapters = getChapters(track);

    const rawSrc = (track && track.src)
      ? track.src.replace(/^audio\//, 'video/').replace(/\.mp3$/i, '.mp4')
      : ('video/' + unitId + '.mp4');
    const videoSrc = rawSrc + (rawSrc.includes('?') ? '&' : '?') + 'v=23';
    const lines = (track && Array.isArray(track.lines)) ? track.lines : [];
    const fallbackDur = (track && Number(track.duration) > 0)
      ? Number(track.duration)
      : (lines.length ? Number(lines[lines.length - 1].end) || 0 : 0);

    container.innerHTML = `
      <div class="mp4p-card">
        <div class="mp4p-head">
          <span class="mp4p-badge">🎬 解説スライド動画 (MP4)</span>
          <span class="mp4p-title">${esc(titleText || unitId)}</span>
          ${showCloseBtn ? '<button type="button" class="mp4p-btn" id="mp4p-close-btn">✕ 閉じる</button>' : ''}
        </div>
        <div class="mp4p-video-wrap">
          <video id="mp4p-video" class="mp4p-video" src="${esc(videoSrc)}" playsinline webkit-playsinline preload="metadata" controls controlsList="nodownload"></video>
        </div>
        <div id="mp4p-live-sub" class="mp4p-live-sub" data-no-tex="1">
          <span id="mp4p-live-sp" class="mp4p-live-sp ${lines.length && lines[0].sp === 'ユイ' ? 'yui' : ''}">${lines.length ? esc(lines[0].sp || '字幕') : '字幕'}</span>
          <span id="mp4p-live-txt" class="mp4p-live-txt">${lines.length ? esc(lines[0].text || '') : '再生するとここに字幕が表示されます'}</span>
        </div>
        <div class="mp4p-seek-row">
          <input type="range" id="mp4p-seek" class="mp4p-seek" min="0" max="1000" step="1" value="0" aria-label="再生位置">
          <span id="mp4p-time" class="mp4p-time" data-no-tex="1">0:00 / ${fmtTime(fallbackDur)}</span>
        </div>
        <div class="mp4p-toolbar">
          <div class="mp4p-grp">
            <button type="button" class="mp4p-btn mp4p-btn-primary" id="mp4p-play-btn">▶ 再生</button>
            <button type="button" class="mp4p-btn" id="mp4p-back-btn">↺ -10秒</button>
            <button type="button" class="mp4p-btn" id="mp4p-fwd-btn">+10秒 ↻</button>
          </div>
          <div class="mp4p-grp">
            <select id="mp4p-speed-select" class="mp4p-select" aria-label="再生速度">
              ${SPEEDS.map((sp, i) => `<option value="${sp}" ${i === speedIdx ? 'selected' : ''}>${sp === 1.0 ? '1.0x（標準）' : sp + 'x'}</option>`).join('')}
            </select>
            <button type="button" class="mp4p-btn active" id="mp4p-sub-btn" title="字幕表示のオン/オフ">字幕 ON</button>
            <button type="button" class="mp4p-btn" id="mp4p-pip-btn" title="ピクチャーインピクチャー">PiP</button>
            <button type="button" class="mp4p-btn" id="mp4p-fs-btn" title="全画面表示">⛶ 全画面</button>
          </div>
        </div>
        ${currentChapters.length > 1 ? `
          <div class="mp4p-chapters" id="mp4p-chapters">
            ${currentChapters.map((c, i) => `<button type="button" class="mp4p-chap-btn ${i === 0 ? 'active' : ''}" data-cstart="${c.start}">${esc(c.label)}</button>`).join('')}
          </div>
        ` : ''}
        ${lines.length ? `
          <details class="mp4p-transcript">
            <summary>📝 解説タイムスタンプ・台本を開く（タップでジャンプ）</summary>
            <div class="mp4p-transcript-list" id="mp4p-transcript-list">
              ${lines.map((ln, idx) => `
                <div class="mp4p-line" data-lidx="${idx}" data-lstart="${ln.start}">
                  <span class="mp4p-line-time" data-no-tex="1">${fmtTime(ln.start)}</span>
                  <span class="mp4p-line-sp">${esc(ln.sp || '')}</span>
                  <span>${esc(ln.text || '')}</span>
                </div>
              `).join('')}
            </div>
          </details>
        ` : ''}
      </div>
    `;

    videoEl = container.querySelector('#mp4p-video');
    const seekEl = container.querySelector('#mp4p-seek');
    const timeEl = container.querySelector('#mp4p-time');
    const playBtn = container.querySelector('#mp4p-play-btn');
    const speedSelect = container.querySelector('#mp4p-speed-select');
    const pipBtn = container.querySelector('#mp4p-pip-btn');
    if (pipBtn && !document.pictureInPictureEnabled) pipBtn.style.display = 'none';
    const subBtn = container.querySelector('#mp4p-sub-btn');
    const liveSubBox = container.querySelector('#mp4p-live-sub');
    let subOn = true;
    if (subBtn && liveSubBox) {
      subBtn.addEventListener('click', () => {
        subOn = !subOn;
        subBtn.textContent = subOn ? '字幕 ON' : '字幕 OFF';
        subBtn.classList.toggle('active', subOn);
        liveSubBox.classList.toggle('hidden', !subOn);
      });
    }

    let isScrubbing = false;
    let pendingSeek = null;
    let loadTriggered = false;

    function getDuration() {
      if (videoEl && Number.isFinite(videoEl.duration) && videoEl.duration > 0) return videoEl.duration;
      return fallbackDur;
    }

    function updateTimeUI(overrideSec) {
      if (!videoEl) return;
      const cur = (typeof overrideSec === 'number') ? overrideSec : (videoEl.currentTime || 0);
      const dur = getDuration();
      if (timeEl) timeEl.textContent = fmtTime(cur) + ' / ' + fmtTime(dur);
      if (seekEl && !isScrubbing && dur > 0) {
        seekEl.value = String(Math.round((cur / dur) * 1000));
      }
      const chapBtns = container.querySelectorAll('.mp4p-chap-btn');
      if (chapBtns.length) {
        let activeC = 0;
        for (let i = 0; i < currentChapters.length; i++) {
          if (cur >= currentChapters[i].start - 0.15) activeC = i;
        }
        chapBtns.forEach((b, i) => b.classList.toggle('active', i === activeC));
      }
      if (lines.length) {
        let activeL = 0;
        for (let i = 0; i < lines.length; i++) {
          if (cur >= Number(lines[i].start) - 0.05) { activeL = i; }
          else { break; }
        }
        const lineEls = container.querySelectorAll('.mp4p-line');
        if (lineEls.length) {
          lineEls.forEach((el, i) => el.classList.toggle('active', i === activeL));
        }
        const liveSp = container.querySelector('#mp4p-live-sp');
        const liveTxt = container.querySelector('#mp4p-live-txt');
        const curLine = lines[activeL] || lines[0];
        if (liveSp && liveTxt && curLine) {
          if (liveSp.textContent !== (curLine.sp || '字幕')) {
            liveSp.textContent = curLine.sp || '字幕';
            liveSp.classList.toggle('yui', (curLine.sp || '') === 'ユイ');
          }
          if (liveTxt.textContent !== (curLine.text || '')) {
            liveTxt.textContent = curLine.text || '';
          }
        }
      }
    }

    function flushPendingSeek() {
      if (!videoEl || !pendingSeek || videoEl.readyState < 1) return;
      const ps = pendingSeek;
      pendingSeek = null;
      try { videoEl.currentTime = ps.target; } catch (e) {}
      updateTimeUI(ps.target);
      if (ps.autoPlay) {
        const p = videoEl.play();
        if (p && p.catch) p.catch(() => {});
      }
    }

    function seekTo(sec, autoPlay) {
      if (!videoEl) return;
      const dur = getDuration();
      const target = Math.max(0, dur > 0 ? Math.min(dur - 0.05, sec) : sec);
      updateTimeUI(target);
      if (videoEl.readyState >= 1) {
        try { videoEl.currentTime = target; } catch (e) {}
        if (autoPlay) {
          const p = videoEl.play();
          if (p && p.catch) p.catch(() => {});
        }
      } else {
        pendingSeek = { target, autoPlay: !!autoPlay };
        if (autoPlay) {
          const p = videoEl.play();
          if (p && p.catch) p.catch(() => {});
        } else if (!loadTriggered) {
          loadTriggered = true;
          try { videoEl.load(); } catch (e) {}
        }
      }
    }

    if (videoEl) {
      videoEl.defaultPlaybackRate = SPEEDS[speedIdx];
      videoEl.playbackRate = SPEEDS[speedIdx];
      videoEl.addEventListener('loadedmetadata', () => { flushPendingSeek(); updateTimeUI(); });
      videoEl.addEventListener('canplay', flushPendingSeek);
      videoEl.addEventListener('durationchange', () => updateTimeUI());
      videoEl.addEventListener('timeupdate', () => updateTimeUI());
      videoEl.addEventListener('seeking', () => updateTimeUI());
      videoEl.addEventListener('seeked', () => updateTimeUI());
      let subTimer = null;
      const startSubTimer = () => {
        if (subTimer) clearInterval(subTimer);
        subTimer = setInterval(() => {
          if (!videoEl || !document.body.contains(videoEl) || videoEl.paused || videoEl.ended) {
            if (subTimer) { clearInterval(subTimer); subTimer = null; }
            return;
          }
          updateTimeUI();
        }, 120);
      };
      const stopSubTimer = () => { if (subTimer) { clearInterval(subTimer); subTimer = null; } };
      videoEl.addEventListener('play', () => { if (playBtn) playBtn.textContent = '⏸ 一時停止'; startSubTimer(); updateTimeUI(); });
      videoEl.addEventListener('pause', () => { if (playBtn) playBtn.textContent = '▶ 再生'; stopSubTimer(); updateTimeUI(); });
      videoEl.addEventListener('ended', () => { if (playBtn) playBtn.textContent = '↻ もう一度再生'; stopSubTimer(); updateTimeUI(); });
      updateTimeUI();
    }

    
    if (speedSelect) {
      speedSelect.addEventListener('click', (e) => e.stopPropagation());
      speedSelect.addEventListener('change', (e) => {
        e.stopPropagation();
        const nextRate = Number(speedSelect.value) || 1.0;
        const idx = SPEEDS.indexOf(nextRate);
        if (idx >= 0) speedIdx = idx;
        if (!videoEl) return;
        const savedTime = videoEl.currentTime || 0;
        const wasPlaying = !videoEl.paused && !videoEl.ended;
        videoEl.defaultPlaybackRate = nextRate;
        videoEl.playbackRate = nextRate;
        const guardRewind = () => {
          if (!videoEl) return;
          if (videoEl.currentTime < savedTime - 0.15) {
            try { videoEl.currentTime = savedTime; } catch (err) {}
          }
          if (wasPlaying && videoEl.paused && !videoEl.ended) {
            const p = videoEl.play();
            if (p && p.catch) p.catch(() => {});
          }
        };
        requestAnimationFrame(guardRewind);
        setTimeout(guardRewind, 80);
      });
    }

    if (seekEl) {
      const endScrub = () => { isScrubbing = false; };
      seekEl.addEventListener('pointerdown', () => { isScrubbing = true; });
      seekEl.addEventListener('pointerup', endScrub);
      seekEl.addEventListener('pointercancel', endScrub);
      seekEl.addEventListener('touchstart', () => { isScrubbing = true; }, { passive: true });
      seekEl.addEventListener('touchend', endScrub, { passive: true });
      seekEl.addEventListener('touchcancel', endScrub, { passive: true });
      seekEl.addEventListener('blur', endScrub);
      seekEl.addEventListener('input', () => {
        const dur = getDuration();
        if (dur > 0) {
          const target = (Number(seekEl.value) / 1000) * dur;
          updateTimeUI(target);
          if (videoEl && videoEl.readyState >= 1) {
            try { videoEl.currentTime = target; } catch (e) {}
          } else {
            pendingSeek = { target, autoPlay: false };
          }
        }
      });
      seekEl.addEventListener('change', () => {
        isScrubbing = false;
        const dur = getDuration();
        if (dur > 0) seekTo((Number(seekEl.value) / 1000) * dur, false);
      });
    }

    // Delegated click handler on container so buttons always respond cleanly
    container.onclick = async function (e) {
      const btn = e.target.closest('button, .mp4p-line');
      if (!btn || !container.contains(btn)) return;
      if (btn.id === 'mp4p-play-btn') {
        if (!videoEl) return;
        if (videoEl.paused) {
          const p = videoEl.play();
          if (p && p.catch) p.catch(() => {});
        } else {
          videoEl.pause();
        }
        return;
      }
      if (btn.id === 'mp4p-back-btn') {
        const base = pendingSeek ? pendingSeek.target : (videoEl ? videoEl.currentTime : 0);
        seekTo(base - 10, false);
        return;
      }
      if (btn.id === 'mp4p-fwd-btn') {
        const base = pendingSeek ? pendingSeek.target : (videoEl ? videoEl.currentTime : 0);
        seekTo(base + 10, false);
        return;
      }

      if (btn.id === 'mp4p-pip-btn') {
        if (!videoEl) return;
        try {
          if (document.pictureInPictureElement) await document.exitPictureInPicture();
          else if (videoEl.requestPictureInPicture) await videoEl.requestPictureInPicture();
        } catch (err) {}
        return;
      }
      if (btn.id === 'mp4p-fs-btn') {
        if (!videoEl) return;
        if (videoEl.requestFullscreen) videoEl.requestFullscreen().catch(() => {});
        else if (videoEl.webkitEnterFullscreen) videoEl.webkitEnterFullscreen();
        return;
      }
      if (btn.id === 'mp4p-close-btn' && onClose) {
        onClose();
        return;
      }
      if (btn.classList.contains('mp4p-chap-btn')) {
        seekTo(Number(btn.dataset.cstart) || 0, true);
        return;
      }
      if (btn.classList.contains('mp4p-line')) {
        seekTo(Number(btn.dataset.lstart) || 0, true);
      }
    };
  }

  function pause() {
    if (videoEl && !videoEl.paused) {
      try { videoEl.pause(); } catch (e) {}
    }
  }

  function openModal(unitOrId, titleText) {
    const unitId = (unitOrId && typeof unitOrId === 'object') ? unitOrId.id : unitOrId;
    const title = titleText || ((unitOrId && typeof unitOrId === 'object') ? ((unitOrId.unitLabel ? unitOrId.unitLabel + '｜' : '') + (unitOrId.title || '')) : unitId);
    let modal = document.getElementById('dopa-video-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'dopa-video-modal';
      modal.style.cssText = 'position:fixed;inset:0;z-index:9998;background:rgba(2,6,23,0.78);display:flex;align-items:center;justify-content:center;padding:14px;overflow-y:auto;';
      modal.innerHTML = '<div id="dopa-video-modal-inner" style="width:100%;max-width:780px;margin:auto;"></div>';
      modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
      document.body.appendChild(modal);
    }
    modal.style.display = 'flex';
    const inner = modal.querySelector('#dopa-video-modal-inner');
    renderPlayerMarkup(inner, unitId, title, true, closeModal);
  }
  function closeModal() {
    pause();
    const modal = document.getElementById('dopa-video-modal');
    if (modal) modal.style.display = 'none';
  }
  return {
    initControls: function () {},
    open: openModal,
    openUnit: function (unit) { if (unit) openModal(unit.id, (unit.unitLabel ? unit.unitLabel + '｜' : '') + (unit.title || '')); },
    openFlowGuide: function () { openModal('math_flow_guide', '中学数学 4分野の全体マップ'); },
    loadUnit: function (unit) { if (unit) openModal(unit.id, (unit.unitLabel ? unit.unitLabel + '｜' : '') + (unit.title || '')); },
    close: closeModal,
    pause,
    stop: closeModal
  };

})();
