/* =========================================================
   DOPASUU (ドパスウ) Optional Handwritten Answer Photo Grader
   Calls Cloudflare Pages Function (/api/dopasuu/grade) using the
   Cloudflare environment variable GEMINI_API_KEY (no user key
   input). Includes an offline self-grading rubric fallback.
   ========================================================= */
window.DopasugakuGrader = (function () {
  'use strict';

  const HIST_STORAGE = 'dopasuu_grade_history_v1';

  let serverConfigured = null;
  let currentImageBase64 = '';
  let currentImageMime = 'image/jpeg';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function getHistory() {
    try {
      const arr = JSON.parse(localStorage.getItem(HIST_STORAGE) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }
  function addHistory(entry) {
    try {
      const arr = getHistory();
      arr.unshift(Object.assign({ date: new Date().toLocaleString('ja-JP') }, entry));
      localStorage.setItem(HIST_STORAGE, JSON.stringify(arr.slice(0, 20)));
    } catch (e) {}
  }

  async function checkServerStatus() {
    if (serverConfigured !== null) return serverConfigured;
    try {
      const r = await fetch('/api/dopasuu/grade', { method: 'GET' });
      if (r.ok) {
        const d = await r.json();
        serverConfigured = !!(d && (d.serverConfigured || d.configured));
        return serverConfigured;
      }
    } catch (e) {}
    serverConfigured = false;
    return false;
  }

  function compressImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('画像の読み込みに失敗しました。'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('画像形式を解釈できませんでした。'));
        img.onload = () => {
          const MAX = 1400;
          let w = img.width, h = img.height;
          if (w > MAX || h > MAX) {
            if (w >= h) { h = Math.round((h * MAX) / w); w = MAX; }
            else { w = Math.round((w * MAX) / h); h = MAX; }
          }
          const cv = document.createElement('canvas');
          cv.width = w; cv.height = h;
          const ctx = cv.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = cv.toDataURL('image/jpeg', 0.84);
          const b64 = dataUrl.split(',')[1] || '';
          resolve({ dataUrl: dataUrl, base64: b64, mimeType: 'image/jpeg' });
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  async function runServerGrade(payload) {
    const res = await fetch('/api/dopasuu/grade', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.ok === false) {
      const extra = data.detail ? (' [' + (data.status || res.status) + ': ' + data.detail + ']') : ''; throw new Error((data.message || data.error || 'AI添削サーバーとの通信に失敗しました') + extra);
    }
    return data.result || data;
  }

  function renderResultHtml(result) {
    if (!result) return '';
    const score = typeof result.score === 'number' ? result.score : 0;
    const verdict = result.verdict || (score >= 90 ? '正解' : score >= 50 ? '部分点あり' : '要復習');
    const steps = Array.isArray(result.transcribedSteps) ? result.transcribedSteps : [];
    const good = Array.isArray(result.goodPoints) ? result.goodPoints : [];
    const mistakes = Array.isArray(result.mistakes) ? result.mistakes : [];
    const advice = result.advice || '';
    const nextAction = result.nextAction || '';

    return `
      <div class="grader-result-box">
        <div class="grader-score-row">
          <div class="grader-score-circle"><span>${score}</span><span style="font-size:0.65rem;font-weight:700;">点</span></div>
          <div>
            <span class="level-pill ${score >= 85 ? 'basic' : score >= 50 ? 'standard' : 'advanced'}">${esc(verdict)}</span>
            <h4 style="margin:4px 0 0;font-size:0.96rem;color:#0f172a;">AI赤ペン添削の結果</h4>
          </div>
        </div>
        ${steps.length ? `<div style="background:#fff;padding:10px 12px;border-radius:10px;border:1px solid #e2e8f0;margin-bottom:10px;font-size:0.83rem;"><strong>📝 読み取った途中式・記述：</strong><ol style="margin:5px 0 0 18px;line-height:1.55;">${steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol></div>` : ''}
        ${good.length ? `<div style="margin-bottom:8px;font-size:0.84rem;"><strong style="color:#047857;">✅ 良かった点：</strong><ul style="margin:4px 0 0 18px;line-height:1.55;">${good.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
        ${mistakes.length ? `<div style="margin-bottom:8px;font-size:0.84rem;"><strong style="color:#b91c1c;">🔍 間違い・見直しポイント：</strong><ul style="margin:4px 0 0 18px;line-height:1.55;">${mistakes.map(m => {
          if (typeof m === 'string') return `<li>${esc(m)}</li>`;
          return `<li><strong>${esc(m.step || '該当箇所')}</strong>：${esc(m.issue || '')}${m.fix ? `<br><span style="color:#047857;">→ 直し方：${esc(m.fix)}</span>` : ''}</li>`;
        }).join('')}</ul></div>` : ''}
        ${advice ? `<div style="background:#fff;padding:10px 12px;border-radius:10px;border:1px solid #c7d2fe;margin-bottom:8px;font-size:0.84rem;line-height:1.6;"><strong>👨‍🏫 先生からの赤ペンコメント：</strong><br>${esc(advice)}</div>` : ''}
        ${nextAction ? `<div class="note-hint-box"><strong>💡 次にノートで確認しよう：</strong>${esc(nextAction)}</div>` : ''}
      </div>
    `;
  }

  function renderWidget(container, ctx, isModal) {
    currentImageBase64 = '';
    const defaultRubric = (ctx && ctx.rubric && ctx.rubric.length)
      ? ctx.rubric
      : [
          '問題文の条件や図・表をノートに整理できた',
          '途中式（移項・符号・約分・単位）が論理的につながっている',
          '最終的な答えが模範解答と一致している'
        ];

    container.innerHTML = `
      <div class="grader-card">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:10px;">
          <div>
            <span class="vp-notebook-pill">📸 任意利用・手書き答案の写真添削</span>
            <h3 style="margin:4px 0 0;font-size:1.05rem;">ノートに書いた途中式や図を写真で添削</h3>
          </div>
          ${isModal ? '<button type="button" class="vp-close-btn" id="gr-close-btn" aria-label="閉じる">✕</button>' : ''}
        </div>

        <div class="grader-mode-banner" id="gr-mode-banner">
          <span>⚙️ AI添削サーバーの接続状態を確認中...</span>
        </div>

        ${ctx ? `
          <div style="background:#eef2ff;border:1px solid #c7d2fe;border-radius:12px;padding:12px;margin-bottom:12px;font-size:0.85rem;">
            <div style="font-weight:800;color:#312e81;margin-bottom:4px;">対象の問題：${esc(ctx.unitTitle || '')}</div>
            <div style="color:#1e293b;line-height:1.55;">${esc(ctx.prompt)}</div>
          </div>
        ` : `
          <div style="margin-bottom:12px;">
            <label style="display:block;font-size:0.82rem;font-weight:700;color:#334155;margin-bottom:4px;">問題文メモ（任意：空欄なら写真から自動読み取り）</label>
            <textarea id="gr-free-problem" rows="2" placeholder="例：2次方程式 x² - 6x + 4 = 0 を解け（空欄でもOK）" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:10px;font-size:0.84rem;"></textarea>
          </div>
        `}

        <label class="grader-dropzone" for="gr-file-input" style="display:block;">
          <input type="file" id="gr-file-input" accept="image/*" capture="environment" hidden>
          <div style="font-size:1.8rem;margin-bottom:4px;">📷</div>
          <div style="font-weight:800;color:#312e81;font-size:0.92rem;">タップして手書きノートの写真を撮影 / 選択</div>
          <div style="font-size:0.78rem;color:#475569;margin-top:4px;">途中式や図がはっきり見えるように明るい場所で撮影しよう</div>
        </label>

        <div id="gr-preview-wrap" hidden>
          <img id="gr-preview-img" class="grader-preview-img" alt="アップロードされた手書き答案">
          <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-bottom:10px;">
            <button type="button" class="btn-primary" id="gr-run-ai">🤖 AIで手書き答案を添削する</button>
            <button type="button" class="btn-secondary" id="gr-run-self">✅ 自己採点チェック</button>
          </div>
        </div>

        <div id="gr-output"></div>

        <div id="gr-self-box" hidden class="grader-result-box" style="background:#fffbeb;border-color:#fde68a;">
          <h4 style="margin:0 0 8px;color:#92400e;">✅ 自己採点ルーブリック</h4>
          ${ctx ? `<div style="background:#fff;padding:10px 12px;border-radius:10px;border:1px solid #fde68a;margin-bottom:10px;font-size:0.84rem;"><strong>模範解答：</strong>${esc(ctx.answer)}<br><span style="color:#475569;">${esc(ctx.explain || '')}</span></div>` : ''}
          <ul class="grader-rubric-list">
            ${defaultRubric.map((r, i) => `
              <li class="grader-rubric-item">
                <input type="checkbox" id="gr-rb-${i}" class="gr-rb-chk">
                <label for="gr-rb-${i}" style="cursor:pointer;flex:1;">${esc(r)}</label>
              </li>
            `).join('')}
          </ul>
          <button type="button" class="btn-primary" id="gr-save-self" style="margin-top:6px;">自己採点を記録する</button>
        </div>

        ${!isModal ? `<div id="gr-history-wrap" style="margin-top:16px;"></div>` : ''}
      </div>
    `;

    function refreshModeBanner() {
      const banner = container.querySelector('#gr-mode-banner span');
      if (!banner) return;
      checkServerStatus().then(srv => {
        if (srv) banner.innerHTML = '🟢 <strong>AI添削オンライン</strong>：写真を送るだけで途中式・図・答えを自動添削します';
        else banner.innerHTML = '🟡 <strong>オフライン / サーバー未接続</strong>：自己採点チェックを利用できます（Cloudflare Pages公開環境でAI添削が自動で有効になります）';
      });
    }
    refreshModeBanner();

    function renderHistory() {
      const hw = container.querySelector('#gr-history-wrap');
      if (!hw) return;
      const hist = getHistory();
      if (!hist.length) {
        hw.innerHTML = '<p style="font-size:0.8rem;color:#64748b;margin:0;">まだ添削履歴はありません。演習問題やここから写真をアップすると記録されます。</p>';
        return;
      }
      hw.innerHTML = '<h4 style="margin:0 0 8px;font-size:0.9rem;color:#334155;">🗂 最近の添削履歴（最新20件）</h4>' +
        hist.map(h => `
          <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:9px 12px;margin-bottom:6px;font-size:0.8rem;">
            <div style="display:flex;justify-content:space-between;gap:8px;">
              <strong>${esc(h.title || '自由問題')}</strong>
              <span class="level-pill ${h.score >= 85 ? 'basic' : h.score >= 50 ? 'standard' : 'advanced'}">${h.score}点 (${esc(h.mode)})</span>
            </div>
            <div style="color:#64748b;margin-top:2px;">${esc(h.date)} ${h.note ? '・' + esc(h.note) : ''}</div>
          </div>
        `).join('');
    }
    renderHistory();

    if (isModal) {
      const cb = container.querySelector('#gr-close-btn');
      if (cb) cb.addEventListener('click', closeModal);
    }

    container.querySelector('#gr-file-input').addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const out = container.querySelector('#gr-output');
      out.innerHTML = '<p style="font-size:0.84rem;color:#4f46e5;">📷 画像を最適化中...</p>';
      try {
        const comp = await compressImage(file);
        currentImageBase64 = comp.base64;
        currentImageMime = comp.mimeType;
        container.querySelector('#gr-preview-img').src = comp.dataUrl;
        container.querySelector('#gr-preview-wrap').hidden = false;
        out.innerHTML = '';
      } catch (err) {
        out.innerHTML = '<p style="color:#dc2626;font-size:0.84rem;">' + esc(err.message) + '</p>';
      }
    });

    container.querySelector('#gr-run-self').addEventListener('click', () => {
      container.querySelector('#gr-self-box').hidden = false;
    });

    container.querySelector('#gr-save-self').addEventListener('click', () => {
      const chks = Array.from(container.querySelectorAll('.gr-rb-chk'));
      const done = chks.filter(c => c.checked).length;
      const score = Math.round((done / Math.max(1, chks.length)) * 100);
      addHistory({
        title: (ctx && ctx.unitTitle) || '手書き答案（自己採点）',
        score: score,
        mode: '自己採点',
        note: done + '/' + chks.length + '項目クリア'
      });
      container.querySelector('#gr-output').innerHTML =
        '<div class="grader-result-box"><strong style="color:#047857;">✅ 自己採点（' + score + '点）を記録しました！</strong> できなかった項目をノートに赤ペンで書き足しておこう。</div>';
      renderHistory();
    });

    container.querySelector('#gr-run-ai').addEventListener('click', async () => {
      const out = container.querySelector('#gr-output');
      if (!currentImageBase64) {
        out.innerHTML = '<p style="color:#dc2626;font-size:0.84rem;">先に手書き答案の写真を選択してください。</p>';
        return;
      }
      out.innerHTML = '<p style="font-size:0.86rem;color:#4f46e5;font-weight:700;">🤖 AIが手書き答案を読み取り・添削中...（数秒かかります）</p>';
      const freeProbEl = container.querySelector('#gr-free-problem');
      const payload = {
        imageBase64: currentImageBase64,
        mimeType: currentImageMime,
        unitTitle: ctx ? (ctx.unitTitle || '中学数学') : '中学数学（自由添削）',
        problem: ctx ? ctx.prompt : (freeProbEl ? freeProbEl.value.trim() : ''),
        modelAnswer: ctx ? ctx.answer : '',
        explanation: ctx ? ctx.explain : '',
        rubric: ctx ? (ctx.rubric || []) : []
      };
      try {
        const result = await runServerGrade(payload);
        out.innerHTML = renderResultHtml(result);
        addHistory({
          title: (ctx && ctx.unitTitle) || '手書き答案（AI添削）',
          score: typeof result.score === 'number' ? result.score : 0,
          mode: 'AI添削',
          note: result.verdict || ''
        });
        renderHistory();
      } catch (err) {
        out.innerHTML = '<div style="color:#b91c1c;background:#fef2f2;padding:12px;border-radius:10px;font-size:0.83rem;">⚠️ ' + esc(err.message) + '<br>下の「自己採点チェック」もすぐ利用できます。</div>';
        container.querySelector('#gr-self-box').hidden = false;
      }
    });
  }

  function openModal(ctx) {
    const modal = document.getElementById('grader-modal');
    if (!modal) return;
    modal.innerHTML = '<div class="vp-backdrop" id="gr-backdrop"></div><div class="grader-modal-shell" id="gr-modal-body"></div>';
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    modal.querySelector('#gr-backdrop').addEventListener('click', closeModal);
    renderWidget(modal.querySelector('#gr-modal-body'), ctx, true);
  }

  function closeModal() {
    const modal = document.getElementById('grader-modal');
    if (modal) { modal.hidden = true; modal.innerHTML = ''; }
    document.body.style.overflow = '';
  }

  function mountTab(container) {
    if (!container) return;
    renderWidget(container, null, false);
  }

  return {
    openModal: openModal,
    closeModal: closeModal,
    mountTab: mountTab
  };
})();
