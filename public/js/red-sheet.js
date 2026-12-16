/* ドパ勉シリーズ 共通「赤シート暗記モード」モジュール (red-sheet.js) V1.7
 * ドパリカ・ドパシャカイ・ドパスウの解説ページ内の重要用語・キーワードを一括で赤シート隠しにし、
 * タップで個別にめくる／戻す操作ができます。
 */
(function () {
  'use strict';

  const TARGET_SELECTORS = [
    '#panel-lesson .term-tap',
    '#panel-lesson .term-link',
    '#panel-lesson .term-ref',
    '#panel-lesson .lesson-kw-chip',
    '#panel-lesson .example-en',
    '#panel-lesson .exam-must-chip',
    '#panel-lesson .lesson-table td strong',
    '#unit-stage .term-tap',
    '#unit-stage .lesson-ex-a strong',
    '#unit-stage .vp-flow-pill',
    '#unit-stage .lesson-table td strong',
    '#unit-stage .lesson-points-box strong',
    '#unit-stage .term-card strong'
  ].join(', ');

  let active = false;
  let observer = null;

  function findLessonHost() {
    const p = document.getElementById('panel-lesson') || document.getElementById('unit-lesson') || document.getElementById('lesson-panel');
    if (p) return p;
    const stage = document.getElementById('unit-stage');
    if (stage) {
      // ドパスウは STEP 1（解説・例題）または STEP 2（用語）のときのみ表示
      const hasLesson = stage.querySelector('.lesson-points-box, .lesson-ex-a, .lesson-extra-details, .term-card');
      if (hasLesson) return stage;
    }
    return null;
  }

  function injectStyles() {
    if (document.getElementById('dopa-redsheet-styles')) return;
    const st = document.createElement('style');
    st.id = 'dopa-redsheet-styles';
    st.textContent = `
      .dopa-redsheet-bar {
        display: flex; align-items: center; justify-content: space-between;
        gap: 10px; flex-wrap: wrap;
        background: #ffffff; border: 1.5px solid #fecaca; border-radius: 12px;
        padding: 9px 14px; margin-bottom: 14px;
        box-shadow: 0 2px 8px rgba(220, 38, 38, 0.06);
      }
      .dopa-redsheet-info {
        font-size: 0.8rem; font-weight: 700; color: #475569;
      }
      .dopa-redsheet-btn {
        display: inline-flex; align-items: center; gap: 6px;
        padding: 7px 14px; border-radius: 999px; font-size: 0.8rem; font-weight: 800;
        border: 1.5px solid #ef4444; background: #ffffff; color: #dc2626;
        cursor: pointer; transition: background 0.15s, color 0.15s;
      }
      .dopa-redsheet-btn.on {
        background: #dc2626; color: #ffffff;
      }
      body.redsheet-on .rs-mask,
      body.redsheet-on .term-tap.rs-mask {
        background: #dc2626 !important;
        color: transparent !important;
        text-shadow: none !important;
        border-color: #dc2626 !important;
        border-bottom-color: #dc2626 !important;
        border-radius: 5px !important;
        padding: 0 5px !important;
        cursor: pointer !important;
        user-select: none !important;
        -webkit-user-select: none !important;
        transition: background 0.15s, color 0.15s;
      }
      body.redsheet-on .rs-mask *,
      body.redsheet-on .term-tap.rs-mask * {
        color: transparent !important;
        background: transparent !important;
      }
      body.redsheet-on .rs-mask.rs-revealed,
      body.redsheet-on .term-tap.rs-mask.rs-revealed {
        background: #fef2f2 !important;
        color: #b91c1c !important;
        border-color: #fca5a5 !important;
        border-bottom-color: #fca5a5 !important;
      }
      body.redsheet-on .rs-mask.rs-revealed *,
      body.redsheet-on .term-tap.rs-mask.rs-revealed * {
        color: #b91c1c !important;
      }
    `;
    document.head.appendChild(st);
  }

  function applyMasks() {
    const els = document.querySelectorAll(TARGET_SELECTORS);
    let count = 0;
    els.forEach((el) => {
      // 親がすでに rs-mask なら二重マスクしない
      if (el.parentElement && el.parentElement.closest('.rs-mask')) return;
      if (!el.textContent || !el.textContent.trim()) return;
      if (!el.classList.contains('rs-mask')) {
        el.classList.add('rs-mask');
      }
      if (!active) el.classList.remove('rs-revealed');
      count++;
    });
    return count;
  }

  function syncBarUi() {
    const toggleBtn = document.getElementById('dopa-redsheet-toggle');
    const resetBtn = document.getElementById('dopa-redsheet-reset');
    const infoEl = document.getElementById('dopa-redsheet-info');
    if (!toggleBtn || !resetBtn || !infoEl) return;
    const count = applyMasks();
    toggleBtn.classList.toggle('on', active);
    toggleBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
    toggleBtn.textContent = active ? `📕 赤シート ON ✓ (${count}語)` : '📕 赤シート OFF';
    resetBtn.style.display = active ? 'inline-flex' : 'none';
    infoEl.textContent = active
      ? '📕 赤シート ON：赤いマスクをタップすると答えがめくれます！'
      : '📕 赤シート暗記モード：重要語句を一括で隠してタップでめくれます';
  }

  function ensureBar() {
    const panel = findLessonHost();
    if (!panel) return;
    let bar = document.getElementById('dopa-redsheet-bar');
    if (bar && panel.contains(bar)) {
      if (active) syncBarUi();
      return;
    }
    if (bar && bar.parentElement) bar.remove();

    bar = document.createElement('div');
    bar.id = 'dopa-redsheet-bar';
    bar.className = 'dopa-redsheet-bar';
    bar.innerHTML = `
      <span class="dopa-redsheet-info" id="dopa-redsheet-info">📕 赤シート暗記モード：重要語句を一括で隠してタップでめくれます</span>
      <div style="display:flex;gap:6px;align-items:center;">
        <button type="button" id="dopa-redsheet-reset" class="dopa-redsheet-btn" style="display:none;border-color:#cbd5e1;color:#475569;padding:6px 11px;font-size:0.75rem;">すべて再隠し</button>
        <button type="button" id="dopa-redsheet-toggle" class="dopa-redsheet-btn" aria-pressed="false">📕 赤シート OFF</button>
      </div>
    `;
    panel.insertBefore(bar, panel.firstChild);

    const toggleBtn = document.getElementById('dopa-redsheet-toggle');
    const resetBtn = document.getElementById('dopa-redsheet-reset');

    toggleBtn.addEventListener('click', () => {
      active = !active;
      document.body.classList.toggle('redsheet-on', active);
      syncBarUi();
    });

    resetBtn.addEventListener('click', () => {
      document.querySelectorAll('.rs-mask.rs-revealed').forEach(el => el.classList.remove('rs-revealed'));
    });

    if (active) {
      document.body.classList.add('redsheet-on');
      syncBarUi();
    }
  }

  function init() {
    injectStyles();
    ensureBar();

    // キャプチャフェーズで辞書ポップアップより先に赤シートめくりを処理
    document.addEventListener('click', (e) => {
      if (!active) return;
      const target = e.target && e.target.closest ? e.target.closest('.rs-mask') : null;
      if (!target) return;
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      target.classList.toggle('rs-revealed');
    }, true);

    const observeTarget = document.getElementById('panel-lesson') || document.getElementById('unit-stage') || document.body;
    if (observeTarget && typeof MutationObserver !== 'undefined') {
      let scheduled = false;
      observer = new MutationObserver(() => {
        if (scheduled) return;
        scheduled = true;
        requestAnimationFrame(() => {
          scheduled = false;
          ensureBar();
          if (active) syncBarUi();
        });
      });
      observer.observe(observeTarget, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
