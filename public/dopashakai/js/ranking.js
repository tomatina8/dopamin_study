/* ドパシャカイ - オンラインランキング（ドパタン統一フォーマット・ニックネーム不要・匿名） */
window.DopaRanking = (function () {
  'use strict';

  const APP_NAME = 'ドパシャカイ';
  const STORAGE_KEY = 'dopashakai_progress_v1';
  const CLIENT_ID_KEY = 'dopa_rank_cid_dopashakai';
  const HIDDEN_KEY = 'dopa_rank_cid_dopashakai_hidden';
  const API_URL = '/api/dopashakai/ranking';
  const ACCENT = '#c2410c';
  const ACCENT2 = '#0d9488';

  let activeTab = 'streak';
  let groupOnly = false;
  function getGrp() { try { return String(localStorage.getItem('dopa_group_code_v1') || '').toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 12); } catch (e) { return ''; } }
  function setGrp(v) { const c = String(v || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 12); try { localStorage.setItem('dopa_group_code_v1', c); } catch (e) {} return c; } // 'streak' | 'score'
  let syncTimer = null;
  let lastPayloadKey = '';
  let cachedData = null;
  let modalEl = null;
  let isBusy = false;

  function getClientId() {
    try {
      let id = localStorage.getItem(CLIENT_ID_KEY);
      if (id && id.length >= 8) return id;
      id = 'u_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
      localStorage.setItem(CLIENT_ID_KEY, id);
      return id;
    } catch (e) {
      return 'u_anon_' + Math.random().toString(36).slice(2, 10);
    }
  }

  function formatAnonId(rawId) {
    const str = String(rawId || getClientId());
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const num = String((h >>> 0) % 10000).padStart(4, '0');
    return 'プレイヤー #' + num;
  }

  function isHidden() {
    try { return localStorage.getItem(HIDDEN_KEY) === '1'; } catch (e) { return false; }
  }
  function setHidden(flag) {
    try {
      if (flag) localStorage.setItem(HIDDEN_KEY, '1');
      else localStorage.removeItem(HIDDEN_KEY);
    } catch (e) {}
  }

  function readLocalStats() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { streak: 0, score: 0 };
      const p = JSON.parse(raw);
      const streak = Math.max(0, Math.floor(Number((p && p.daily && p.daily.streak) || 0)));
      const score = Math.max(0, Math.floor(Number((p && p.totalScore) || 0)));
      return { streak, score };
    } catch (e) {
      return { streak: 0, score: 0 };
    }
  }

  function injectStyles() {
    if (document.getElementById('dopa-ranking-styles')) return;
    const st = document.createElement('style');
    st.id = 'dopa-ranking-styles';
    st.textContent = `
      .dopa-rank-trigger {
        display: inline-flex; align-items: center; gap: 5px;
        padding: 6px 11px; border-radius: 999px;
        border: 1.5px solid #e2e8f0; background: #ffffff; color: #0f172a;
        font-weight: 800; font-size: 0.78rem; cursor: pointer;
        transition: transform 0.12s ease, border-color 0.12s ease, background 0.12s ease;
        white-space: nowrap;
      }
      .dopa-rank-trigger:hover {
        border-color: ${ACCENT}; background: #f8fafc; transform: translateY(-1px);
      }
      .dopa-rank-backdrop {
        position: fixed; inset: 0; z-index: 9999;
        background: rgba(15, 23, 42, 0.56); backdrop-filter: blur(4px);
        display: none; align-items: center; justify-content: center;
        padding: 14px;
      }
      .dopa-rank-backdrop.open { display: flex; }
      .dopa-rank-shell {
        width: 100%; max-width: 680px; max-height: 90vh;
        background: #f1f5f9; border-radius: 22px;
        box-shadow: 0 24px 60px rgba(15, 23, 42, 0.32);
        display: flex; flex-direction: column; overflow: hidden;
        color: #0f172a; font-family: inherit;
      }
      .dopa-rank-scroll {
        padding: 16px; overflow-y: auto; flex: 1;
      }
      .dr-head-card, .dr-board-card {
        background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 18px;
        padding: 16px 18px; box-shadow: 0 4px 16px rgba(15, 23, 42, 0.04);
        margin-bottom: 12px;
      }
      .dr-head-top {
        display: flex; align-items: flex-start; justify-content: space-between;
        gap: 12px; flex-wrap: wrap; margin-bottom: 14px;
      }
      .dr-title { margin: 0; font-size: 1.16rem; font-weight: 900; color: #0f172a; }
      .dr-sub { margin: 4px 0 0; font-size: 0.82rem; color: #64748b; }
      .dr-head-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
      .dr-conn-pill {
        font-size: 0.72rem; font-weight: 800; padding: 4px 10px; border-radius: 999px;
        background: #f1f5f9; color: #475569; border: 1px solid #cbd5e1;
      }
      .dr-conn-pill.online { background: #ecfdf5; color: #047857; border-color: #a7f3d0; }
      .dr-conn-pill.offline { background: #fef2f2; color: #b91c1c; border-color: #fecaca; }
      .dr-btn {
        padding: 7px 13px; border-radius: 10px; font-size: 0.8rem; font-weight: 800;
        cursor: pointer; border: 1.5px solid #cbd5e1; background: #ffffff; color: #334155;
        transition: background 0.12s, border-color 0.12s, opacity 0.12s;
      }
      .dr-btn:hover { background: #f8fafc; border-color: #94a3b8; }
      .dr-btn:disabled { opacity: 0.55; cursor: not-allowed; }
      .dr-btn-primary {
        background: ${ACCENT}; border-color: ${ACCENT}; color: #ffffff;
      }
      .dr-btn-primary:hover { opacity: 0.92; background: ${ACCENT}; border-color: ${ACCENT}; }
      .dr-close-btn {
        background: #f1f5f9; border: 1px solid #cbd5e1; color: #334155;
        border-radius: 999px; padding: 5px 12px; font-size: 0.78rem; font-weight: 800; cursor: pointer;
      }
      .dr-my-box {
        background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 14px;
        padding: 12px 14px;
      }
      .dr-my-stats {
        display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 12px;
      }
      .dr-stat-chip {
        background: #ffffff; border: 1px solid #e2e8f0; border-radius: 11px;
        padding: 8px 10px; text-align: center;
      }
      .dr-stat-lbl { display: block; font-size: 0.7rem; font-weight: 700; color: #64748b; margin-bottom: 3px; }
      .dr-stat-val { font-size: 1rem; font-weight: 900; color: #0f172a; }
      .dr-form {
        display: flex; align-items: center; justify-content: space-between;
        gap: 10px; flex-wrap: wrap;
      }
      .dr-anon-id { font-size: 0.82rem; color: #334155; }
      .dr-anon-id strong { color: #0f172a; font-weight: 900; }
      .dr-form-btns { display: flex; gap: 8px; flex-wrap: wrap; }
      .dr-form-note { margin: 8px 0 0; font-size: 0.74rem; color: #64748b; line-height: 1.5; }
      .dr-tabs {
        display: grid; grid-template-columns: 1fr 1fr; gap: 6px;
        background: #e2e8f0; padding: 4px; border-radius: 14px; margin-bottom: 12px;
      }
      .dr-tab {
        border: none; border-radius: 10px; padding: 9px 10px;
        font-size: 0.84rem; font-weight: 800; color: #475569;
        background: transparent; cursor: pointer; transition: background 0.12s, color 0.12s;
      }
      .dr-tab.active {
        background: #ffffff; color: ${ACCENT}; box-shadow: 0 2px 6px rgba(15, 23, 42, 0.08);
      }
      .dr-board-meta {
        display: flex; align-items: center; justify-content: space-between;
        font-size: 0.82rem; font-weight: 800; color: #475569;
        padding-bottom: 10px; margin-bottom: 8px; border-bottom: 1px solid #e2e8f0;
      }
      .dr-list { display: flex; flex-direction: column; gap: 6px; }
      .dr-row {
        display: flex; align-items: center; justify-content: space-between; gap: 10px;
        padding: 10px 12px; border-radius: 12px;
        border: 1px solid #e2e8f0; background: #ffffff;
      }
      .dr-row.me {
        background: #eff6ff; border-color: ${ACCENT};
        box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.12);
      }
      .dr-row-left { display: flex; align-items: center; gap: 10px; min-width: 0; }
      .dr-pos {
        width: 34px; text-align: center; font-weight: 900; font-size: 0.92rem;
        color: #475569; flex-shrink: 0;
      }
      .dr-pos.top1 { font-size: 1.15rem; }
      .dr-pos.top2 { font-size: 1.1rem; }
      .dr-pos.top3 { font-size: 1.05rem; }
      .dr-name { font-weight: 800; font-size: 0.88rem; color: #0f172a; }
      .dr-me-badge {
        display: inline-block; margin-left: 6px; padding: 2px 8px; border-radius: 999px;
        background: ${ACCENT}; color: #ffffff; font-size: 0.68rem; font-weight: 800;
      }
      .dr-val { font-weight: 900; font-size: 0.94rem; color: ${ACCENT}; white-space: nowrap; }
      .dr-empty { text-align: center; padding: 26px 12px; color: #64748b; font-size: 0.84rem; line-height: 1.65; }
      @media (max-width: 560px) {
        .dr-my-stats { grid-template-columns: 1fr; }
        .dr-head-card, .dr-board-card { padding: 14px; }
      }
    `;
    document.head.appendChild(st);
  }

  function ensureModal() {
    if (modalEl) return modalEl;
    injectStyles();
    modalEl = document.createElement('div');
    modalEl.id = 'dopa-ranking-modal';
    modalEl.className = 'dopa-rank-backdrop';
    modalEl.setAttribute('role', 'dialog');
    modalEl.setAttribute('aria-modal', 'true');
    modalEl.setAttribute('aria-label', APP_NAME + ' オンラインランキング');
    modalEl.innerHTML = `
      <div class="dopa-rank-shell">
        <div class="dopa-rank-scroll">
          <div class="dr-head-card">
            <div class="dr-head-top">
              <div>
                <h2 class="dr-title">🏆 ${APP_NAME} オンラインランキング</h2>
                <p class="dr-sub">継続日数と累計スコアの2部門で全国・学校の仲間と競えます。</p>
              </div>
              <div class="dr-head-actions">
                <span id="ranking-conn-pill" class="dr-conn-pill">接続確認中…</span>
                <button type="button" id="ranking-refresh-btn" class="dr-btn">最新に更新</button>
                <button type="button" id="dopa-rank-close-btn" class="dr-close-btn">閉じる ✕</button>
              </div>
            </div>

            <div class="dr-my-box">
              <div class="dr-my-stats">
                <div class="dr-stat-chip">
                  <span class="dr-stat-lbl">あなたの継続日数</span>
                  <div class="dr-stat-val" id="rank-my-streak">0日</div>
                </div>
                <div class="dr-stat-chip">
                  <span class="dr-stat-lbl">あなたの累計スコア</span>
                  <div class="dr-stat-val" id="rank-my-score">0 pt</div>
                </div>
                <div class="dr-stat-chip">
                  <span class="dr-stat-lbl">現在順位（継続 / スコア）</span>
                  <div class="dr-stat-val" id="rank-my-pos">- / -</div>
                </div>
              </div>
              <div class="dr-form">
                <div class="dr-anon-id">あなたの匿名ID：<strong id="rank-my-anon-id">${formatAnonId(getClientId())}</strong></div>
                <div class="dr-form-btns">
                  <button type="button" id="ranking-submit-btn" class="dr-btn dr-btn-primary">記録を送信・更新</button>
                  <button type="button" id="ranking-leave-btn" class="dr-btn">非表示にする</button>
                </div>
              </div>
              <p class="dr-form-note" id="ranking-form-note">ニックネーム登録は不要です。匿名IDで自動参加し、クイズ終了や「今日の5問」クリア時に記録が自動更新されます。</p>
            </div>
          </div>

          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;background:#ffffff;border:1.5px solid #e2e8f0;border-radius:12px;padding:8px 12px;margin-bottom:10px;">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span style="font-size:0.76rem;font-weight:800;color:#334155;">🏫 クラスコード：</span>
              <input type="text" id="dopa-rank-group-inp" maxlength="12" placeholder="例: 3A" style="width:84px;padding:4px 7px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.78rem;font-weight:800;text-transform:uppercase;">
              <button type="button" id="dopa-rank-group-save" class="dr-btn" style="padding:4px 9px;font-size:0.74rem;">設定</button>
            </div>
            <div style="display:flex;gap:4px;">
              <button type="button" id="dopa-rank-scope-all" class="dr-btn dr-btn-primary" style="padding:4px 9px;font-size:0.74rem;">全国すべて</button>
              <button type="button" id="dopa-rank-scope-grp" class="dr-btn" style="padding:4px 9px;font-size:0.74rem;">クラス内</button>
            </div>
          </div>

          <div class="dr-tabs" id="ranking-tab-bar" role="tablist">
            <button type="button" class="dr-tab active" data-rtab="streak" role="tab" aria-selected="true">継続日数ランキング</button>
            <button type="button" class="dr-tab" data-rtab="score" role="tab" aria-selected="false">スコアランキング</button>
          </div>

          <div class="dr-board-card">
            <div class="dr-board-meta">
              <span id="ranking-board-title">継続日数トップ50</span>
              <span id="ranking-total-players">参加者：0人</span>
            </div>
            <div id="ranking-list" class="dr-list">
              <div class="dr-empty">読み込み中…</div>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modalEl);

    modalEl.addEventListener('click', (e) => { if (e.target === modalEl) close(); });
    modalEl.querySelector('#dopa-rank-close-btn').addEventListener('click', close);
    modalEl.querySelector('#ranking-refresh-btn').addEventListener('click', () => fetchAndRender());
    modalEl.querySelector('#ranking-submit-btn').addEventListener('click', async () => {
      setHidden(false);
      await syncAndRender(true);
    });
    modalEl.querySelector('#ranking-leave-btn').addEventListener('click', () => leaveRanking());
    const gInp = modalEl.querySelector('#dopa-rank-group-inp');
    if (gInp) gInp.value = getGrp();
    const syncScopeUi = () => {
      modalEl.querySelector('#dopa-rank-scope-all').classList.toggle('dr-btn-primary', !groupOnly);
      modalEl.querySelector('#dopa-rank-scope-grp').classList.toggle('dr-btn-primary', groupOnly);
    };
    modalEl.querySelector('#dopa-rank-group-save').addEventListener('click', () => {
      const saved = setGrp(gInp.value);
      gInp.value = saved;
      groupOnly = !!saved;
      syncScopeUi();
      syncAndRender(true);
    });
    modalEl.querySelector('#dopa-rank-scope-all').addEventListener('click', () => { groupOnly = false; syncScopeUi(); fetchAndRender(); });
    modalEl.querySelector('#dopa-rank-scope-grp').addEventListener('click', () => {
      if (!getGrp()) { alert('先にクラスコード（例: 3A）を入力して「設定」を押してください。'); return; }
      groupOnly = true; syncScopeUi(); fetchAndRender();
    });
    modalEl.querySelectorAll('.dr-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.rtab || 'streak';
        modalEl.querySelectorAll('.dr-tab').forEach((b) => {
          const on = b === btn;
          b.classList.toggle('active', on);
          b.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        renderBody(cachedData);
      });
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modalEl && modalEl.classList.contains('open')) close();
    });
    return modalEl;
  }

  function medal(rank) {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return rank + '位';
  }

  function renderBody(data, offlineError) {
    if (!modalEl) return;
    const local = readLocalStats();
    const my = (data && data.myRank) ? data.myRank : null;
    const total = data ? (data.totalPlayers || 0) : 0;

    modalEl.querySelector('#rank-my-streak').textContent = local.streak + '日';
    modalEl.querySelector('#rank-my-score').textContent = local.score.toLocaleString() + ' pt';
    const posStr = (my && (my.streakRank || my.scoreRank))
      ? ((my.streakRank ? my.streakRank + '位' : '-') + ' / ' + (my.scoreRank ? my.scoreRank + '位' : '-'))
      : (isHidden() ? '非表示中' : '- / -');
    modalEl.querySelector('#rank-my-pos').textContent = posStr;
    modalEl.querySelector('#rank-my-anon-id').textContent = formatAnonId(getClientId());

    const connPill = modalEl.querySelector('#ranking-conn-pill');
    if (offlineError || !data || !data.ok) {
      connPill.textContent = 'オフライン';
      connPill.className = 'dr-conn-pill offline';
    } else {
      connPill.textContent = 'オンライン接続中';
      connPill.className = 'dr-conn-pill online';
    }

    const boardTitle = modalEl.querySelector('#ranking-board-title');
    boardTitle.textContent = activeTab === 'streak' ? '継続日数トップ50' : 'スコアトップ50';
    modalEl.querySelector('#ranking-total-players').textContent = '参加者：' + total + '人';

    const noteEl = modalEl.querySelector('#ranking-form-note');
    if (isHidden()) {
      noteEl.textContent = '現在ランキングから非表示にしています。「記録を送信・更新」を押すと再参加できます。';
    } else {
      noteEl.textContent = 'ニックネーム登録は不要です。匿名IDで自動参加し、クイズ終了や「今日の5問」クリア時に記録が自動更新されます。';
    }

    const listEl = modalEl.querySelector('#ranking-list');
    if (offlineError || !data || !data.ok) {
      listEl.innerHTML = `<div class="dr-empty">現在オンラインランキングサーバーに接続できません。<br>Cloudflare Pages にデプロイすると、全参加者の継続日数・累計スコアランキングが表示されます。</div>`;
      return;
    }

    const list = activeTab === 'streak' ? (data.streakTop || []) : (data.scoreTop || []);
    if (!list.length) {
      listEl.innerHTML = `<div class="dr-empty">まだランキングデータがありません。「記録を送信・更新」を押して最初の1人になろう！</div>`;
      return;
    }

    listEl.innerHTML = list.map((item) => {
      const posCls = item.rank === 1 ? 'top1' : item.rank === 2 ? 'top2' : item.rank === 3 ? 'top3' : '';
      const label = item.isMe
        ? (formatAnonId(getClientId()) + '<span class="dr-me-badge">あなた</span>')
        : (item.anonTag || ('プレイヤー #' + String(1000 + ((item.rank * 733) % 9000)).slice(-4)));
      const valStr = activeTab === 'streak'
        ? (Number(item.streak || 0) + '日連続')
        : (Number(item.score || 0).toLocaleString() + ' pt');
      return `
        <div class="dr-row ${item.isMe ? 'me' : ''}">
          <div class="dr-row-left">
            <span class="dr-pos ${posCls}">${medal(item.rank)}</span>
            <span class="dr-name">${label}</span>
          </div>
          <span class="dr-val">${valStr}</span>
        </div>
      `;
    }).join('');
  }

  async function fetchAndRender() {
    try {
      const cid = getClientId();
      const gc = groupOnly ? getGrp() : '';
      const res = await fetch(API_URL + '?clientId=' + encodeURIComponent(cid) + (gc ? '&group=' + encodeURIComponent(gc) : ''), { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      cachedData = data;
      renderBody(data, false);
    } catch (e) {
      renderBody(null, true);
    }
  }

  async function postScore(force) {
    if (isHidden() && !force) return null;
    const stats = readLocalStats();
    const cid = getClientId();
    const key = cid + ':' + stats.streak + ':' + stats.score;
    if (!force && key === lastPayloadKey) return cachedData;
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId: cid, streak: stats.streak, score: stats.score, groupCode: getGrp() })
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      if (data && data.ok) {
        lastPayloadKey = key;
        cachedData = data;
      }
      return data;
    } catch (e) {
      return null;
    }
  }

  async function leaveRanking() {
    if (isBusy) return;
    isBusy = true;
    try {
      const cid = getClientId();
      setHidden(true);
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId: cid, action: 'leave' })
      });
      if (res.ok) {
        const data = await res.json();
        cachedData = data;
        lastPayloadKey = '';
        renderBody(data, false);
      } else {
        renderBody(cachedData, false);
      }
    } catch (e) {
      renderBody(null, true);
    } finally {
      isBusy = false;
    }
  }

  async function syncAndRender(force) {
    if (isBusy) return;
    isBusy = true;
    try {
      if (isHidden() && !force) {
        await fetchAndRender();
      } else {
        const data = await postScore(force);
        if (data && data.ok) renderBody(data, false);
        else await fetchAndRender();
      }
    } finally {
      isBusy = false;
    }
  }

  function open() {
    ensureModal();
    modalEl.classList.add('open');
    renderBody(cachedData, false);
    syncAndRender(false);
  }

  function close() {
    if (modalEl) modalEl.classList.remove('open');
  }

  function scheduleSync() {
    if (syncTimer) clearTimeout(syncTimer);
    syncTimer = setTimeout(() => { postScore(false); }, 800);
  }

  function init() {
    injectStyles();
    const btn = document.getElementById('open-ranking-btn');
    if (btn && !btn.dataset.dopaRankBound) {
      btn.dataset.dopaRankBound = '1';
      btn.addEventListener('click', open);
    }
    // 初回同期（非表示でなければ自動参加）
    setTimeout(() => { if (!isHidden()) postScore(false); }, 1500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  return { open, close, sync: scheduleSync, refresh: fetchAndRender };
})();
