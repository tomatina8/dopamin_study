/* ドパ勉ハブ 拡張モジュール (hub-extras.js) V1.7
 * 1. モチベーション・ダッシュボード（先生からの課題・横断ミッション・お守りチケット・56日ヒートマップ・先週比較・本番カウントダウン＆合格力ゲージ・バトル＆ミニ模試導線）
 * 2. 総合＆各教科オンラインランキングモーダル（クラス内ミニリーグ対応）
 * 3. 教師用モニター（他ユーザー生徒別進捗一覧・クラス別集計＆CSV出力・課題リンク発行 ※自端末記録は非表示）
 * 4. ⭐ マイ苦手帳モーダル（要復習ブックマーク＆ひとことメモ管理）
 * 5. 端末間データ引き継ぎモーダル（復元コード / JSONバックアップ）
 */
(function () {
  'use strict';

  const SUBJECT_CONFIGS = [
    { slug: 'all', name: '🌟 総合', fullName: '全5教科 総合', api: '/api/hub/ranking', cidKey: 'dopa_rank_cid_hub' },
    { slug: 'dopatan', name: '🔤 ドパタン', fullName: 'ドパタン（英単語）', api: '/api/dopatan/ranking', cidKey: 'dopatan_client_id_v1' },
    { slug: 'dopabun', name: '📘 ドパブン', fullName: 'ドパブン（英文法）', api: '/api/dopabun/ranking', cidKey: 'dopa_rank_cid_dopabun' },
    { slug: 'dopasuu', name: '📐 ドパスウ', fullName: 'ドパスウ（数学）', api: '/api/dopasuu/ranking', cidKey: 'dopa_rank_cid_dopasuu' },
    { slug: 'doparika', name: '🔬 ドパリカ', fullName: 'ドパリカ（理科）', api: '/api/doparika/ranking', cidKey: 'dopa_rank_cid_doparika' },
    { slug: 'dopashakai', name: '🌏 ドパシャカイ', fullName: 'ドパシャカイ（社会）', api: '/api/dopashakai/ranking', cidKey: 'dopa_rank_cid_dopashakai' }
  ];

  const SUBJ_SHORT = {
    all: '全5教科',
    dopatan: '英単語',
    dopabun: '英文法',
    dopasuu: '数学',
    doparika: '理科',
    dopashakai: '社会',
    dopakoku: '国語'
  };

  const LOCAL_READERS = {
    dopatan: () => {
      try {
        const p = JSON.parse(localStorage.getItem('dopatan_save_v2') || localStorage.getItem('dopatan_save_v1') || 'null');
        if (!p) return { streak: 0, maxStreak: 0, score: 0, cleared: 0, total: 2620, wrong: 0, label: '語' };
        const cleared = p.mastered
          ? Object.values(p.mastered).filter(Boolean).length
          : (p.clearedStages ? Object.values(p.clearedStages).filter(Boolean).length : 0);
        const wrong = Array.isArray(p.wrongIds) ? p.wrongIds.length : (p.weak ? Object.keys(p.weak).length : (p.wrong ? Object.keys(p.wrong).length : 0));
        return {
          streak: Number((p.daily && p.daily.streak) || 0),
          maxStreak: Number((p.daily && p.daily.bestStreak) || 0),
          score: Number(p.totalScore || 0),
          cleared, total: 2620, wrong, label: '語'
        };
      } catch (e) { return { streak: 0, maxStreak: 0, score: 0, cleared: 0, total: 2620, wrong: 0, label: '語' }; }
    },
    dopabun: () => {
      try {
        const p = JSON.parse(localStorage.getItem('dopabun_save_v1') || 'null');
        if (!p) return { streak: 0, maxStreak: 0, score: 0, cleared: 0, total: 24, wrong: 0, label: '単元' };
        const cleared = p.unitProgress
          ? Object.values(p.unitProgress).filter(u => u && (u.drill || u.drillDone || u.cleared)).length
          : 0;
        const wrong = Array.isArray(p.wrongIds) ? p.wrongIds.length : 0;
        return {
          streak: Number((p.daily && p.daily.streak) || 0),
          maxStreak: Number((p.daily && p.daily.bestStreak) || 0),
          score: Number(p.totalScore || 0),
          cleared, total: 24, wrong, label: '単元'
        };
      } catch (e) { return { streak: 0, maxStreak: 0, score: 0, cleared: 0, total: 24, wrong: 0, label: '単元' }; }
    },
    dopasuu: () => {
      try {
        const p = JSON.parse(localStorage.getItem('dopasuu_state_v1') || 'null');
        if (!p) return { streak: 0, maxStreak: 0, score: 0, cleared: 0, total: 24, wrong: 0, label: '単元' };
        const cleared = p.cleared ? Object.values(p.cleared).filter(Boolean).length : 0;
        const wrong = Array.isArray(p.wrongIds) ? p.wrongIds.length : 0;
        return {
          streak: Number((p.daily && p.daily.streak) || 0),
          maxStreak: Number((p.daily && p.daily.maxStreak) || 0),
          score: Number(p.totalScore || 0),
          cleared, total: 24, wrong, label: '単元'
        };
      } catch (e) { return { streak: 0, maxStreak: 0, score: 0, cleared: 0, total: 24, wrong: 0, label: '単元' }; }
    },
    doparika: () => {
      try {
        const p = JSON.parse(localStorage.getItem('doparika_progress_v1') || 'null');
        if (!p) return { streak: 0, maxStreak: 0, score: 0, cleared: 0, total: 24, wrong: 0, label: '単元' };
        const cleared = p.cleared ? Object.values(p.cleared).filter(Boolean).length : 0;
        const wrong = Array.isArray(p.wrongIds) ? p.wrongIds.length : 0;
        return {
          streak: Number((p.daily && p.daily.streak) || 0),
          maxStreak: Number((p.daily && p.daily.maxStreak) || 0),
          score: Number(p.totalScore || 0),
          cleared, total: 24, wrong, label: '単元'
        };
      } catch (e) { return { streak: 0, maxStreak: 0, score: 0, cleared: 0, total: 24, wrong: 0, label: '単元' }; }
    },
    dopakoku: () => {
      try {
        const p = JSON.parse(localStorage.getItem('dopakoku_save_v1') || 'null');
        if (!p) return { streak: 0, score: 0, cleared: 0, total: 18, wrong: 0, mqSolved: 0 };
        const cl = p.clearedUnits ? Object.keys(p.clearedUnits).length : 0;
        const wrong = Array.isArray(p.wrongIds) ? p.wrongIds.length : 0;
        const mqSolved = p.catStats
          ? Object.values(p.catStats).reduce((acc, c) => acc + Number((c && c.solved) || 0), 0)
          : 0;
        return { streak: Number(p.streak || 0), score: Number(p.score || 0), cleared: cl, total: 18, wrong, mqSolved };
      } catch (e) { return { streak: 0, score: 0, cleared: 0, total: 18, wrong: 0, mqSolved: 0 }; }
    },
    dopashakai: () => {
      try {
        const p = JSON.parse(localStorage.getItem('dopashakai_progress_v1') || 'null');
        if (!p) return { streak: 0, maxStreak: 0, score: 0, cleared: 0, total: 24, wrong: 0, label: '単元' };
        const cleared = p.cleared ? Object.values(p.cleared).filter(Boolean).length : 0;
        const wrong = Array.isArray(p.wrongIds) ? p.wrongIds.length : 0;
        return {
          streak: Number((p.daily && p.daily.streak) || 0),
          maxStreak: Number((p.daily && p.daily.maxStreak) || 0),
          score: Number(p.totalScore || 0),
          cleared, total: 24, wrong, label: '単元'
        };
      } catch (e) { return { streak: 0, maxStreak: 0, score: 0, cleared: 0, total: 24, wrong: 0, label: '単元' }; }
    }
  };

  function getHubCombinedStats() {
    const subs = ['dopatan', 'dopabun', 'dopasuu', 'doparika', 'dopashakai', 'dopakoku'].map(s => ({ slug: s, ...LOCAL_READERS[s]() }));
    const totalScore = subs.reduce((a, b) => a + b.score, 0);
    const maxAppStreak = Math.max(...subs.map(s => s.streak), 0);
    const mot = window.DopabenMotivation ? window.DopabenMotivation.getTodaySummary() : { streak: 0, activeApps: [], day: { total: 0 }, battle: {} };
    const wk = window.DopabenMotivation ? window.DopabenMotivation.getWeeklyComparison() : { thisWeek: { total: 0, acc: 0 } };
    const hist = window.DopabenMotivation ? window.DopabenMotivation.getMockHistory() : [];
    const rev = window.DopabenMotivation && window.DopabenMotivation.getRevengeStats ? window.DopabenMotivation.getRevengeStats() : { totalActive: 0 };
    const bms = window.DopabenMotivation && window.DopabenMotivation.getBookmarks ? window.DopabenMotivation.getBookmarks('all') : [];
    const streak = Math.max(mot.streak || 0, maxAppStreak);
    const subjectsDone = subs.filter(s => s.score > 0 || s.cleared > 0 || (s.mqSolved || 0) > 0).length;
    const speedBest = Math.max(0, ...Object.values((mot.battle && mot.battle.speedBest) || {}));
    const bossesWon = (mot.battle && Array.isArray(mot.battle.bossesDefeated)) ? mot.battle.bossesDefeated.length : 0;

    const breakdown = {
      todaySolved: (mot.day && mot.day.total) || 0,
      weeklySolved: (wk.thisWeek && wk.thisWeek.total) || 0,
      weeklyAcc: (wk.thisWeek && wk.thisWeek.acc) || 0,
      revengeCount: rev.totalActive || 0,
      bookmarkCount: bms.length || 0,
      bossesWon,
      speedBest,
      mockLatest: hist.length ? { score100: hist[0].score100, rank: hist[0].rank, date: hist[0].date } : null
    };
    subs.forEach(s => {
      const entry = { score: s.score, streak: s.streak, cleared: s.cleared, total: s.total, wrong: s.wrong || 0 };
      if (s.mqSolved != null) entry.mqSolved = s.mqSolved;
      breakdown[s.slug] = entry;
    });

    return { streak, score: totalScore, subjectsDone, subs, breakdown };
  }

  function getClientId(key) {
    try {
      let id = localStorage.getItem(key);
      if (id && id.length >= 6) return id;
      id = 'u_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
      localStorage.setItem(key, id);
      return id;
    } catch (e) { return 'u_anon_0001'; }
  }

  function formatAnonId(rawId) {
    const str = String(rawId || '');
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 'プレイヤー #' + String((h >>> 0) % 10000).padStart(4, '0');
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function formatDateTime(ts) {
    if (!ts) return '-';
    const d = new Date(Number(ts));
    if (Number.isNaN(d.getTime())) return '-';
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${m}/${day} ${hh}:${mm}`;
  }

  function encodeB64Utf8(obj) {
    const bytes = new TextEncoder().encode(JSON.stringify(obj));
    let bin = '';
    bytes.forEach(b => { bin += String.fromCharCode(b); });
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function decodeB64Utf8(str) {
    const pad = str.replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(pad + '==='.slice((pad.length + 3) % 4));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return JSON.parse(new TextDecoder().decode(bytes));
  }

  function injectStyles() {
    if (document.getElementById('hub-extras-styles')) return;
    const st = document.createElement('style');
    st.id = 'hub-extras-styles';
    st.textContent = `
      .hub-action-bar {
        display: flex; flex-wrap: wrap; align-items: center; justify-content: center;
        gap: 8px; margin: 14px auto 0; max-width: 820px;
      }
      .hub-action-btn {
        display: inline-flex; align-items: center; gap: 6px;
        padding: 9px 15px; border-radius: 999px; font-size: 0.84rem; font-weight: 800;
        cursor: pointer; text-decoration: none; border: 1.5px solid #cbd5e1;
        background: #ffffff; color: #0f172a; transition: transform 0.12s, border-color 0.12s, box-shadow 0.12s;
      }
      .hub-action-btn:hover { transform: translateY(-1px); border-color: #2563eb; box-shadow: 0 4px 12px rgba(37, 99, 235, 0.12); }
      .hub-action-btn.primary { background: #2563eb; border-color: #2563eb; color: #ffffff; }
      .hub-action-btn.battle { background: #0f172a; border-color: #0f172a; color: #ffffff; }
      .hub-action-btn.mock { background: #0d9488; border-color: #0d9488; color: #ffffff; }

      .teacher-subtle-btn {
        border: 1px solid transparent;
        background: transparent;
        color: #94a3b8;
        font-size: 0.72rem;
        font-weight: 700;
        padding: 4px 8px;
        border-radius: 8px;
        cursor: pointer;
        opacity: 0.55;
        transition: opacity 0.15s, background 0.15s, color 0.15s;
        white-space: nowrap;
      }
      .teacher-subtle-btn:hover {
        opacity: 1;
        background: #f1f5f9;
        color: #334155;
        border-color: #e2e8f0;
      }

      .mot-dashboard {
        background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 20px;
        padding: 20px; margin: 18px 0 22px; box-shadow: 0 6px 20px rgba(15, 23, 42, 0.05);
      }
      .assign-banner {
        background: #eff6ff; border: 1.5px solid #93c5fd; border-radius: 14px;
        padding: 13px 16px; margin-bottom: 14px;
      }
      .assign-item {
        background: #ffffff; border: 1px solid #bfdbfe; border-radius: 11px;
        padding: 10px 12px; margin-top: 8px;
        display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
      }
      .assign-item.done { background: #f0fdf4; border-color: #86efac; }

      .mot-top-grid {
        display: grid; grid-template-columns: 1.25fr 1fr; gap: 12px; margin-bottom: 14px;
      }
      @media (max-width: 720px) { .mot-top-grid { grid-template-columns: 1fr; } }
      .mot-box {
        background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 14px; padding: 14px 16px;
      }
      .mot-box-head {
        display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px;
      }
      .mot-box-title { font-size: 0.86rem; font-weight: 900; color: #0f172a; margin: 0; }
      .mot-mini-btn {
        font-size: 0.72rem; font-weight: 800; padding: 4px 9px; border-radius: 8px;
        border: 1px solid #cbd5e1; background: #ffffff; color: #475569; cursor: pointer;
        text-decoration: none; display: inline-flex; align-items: center; gap: 4px;
      }
      .mot-mini-btn:hover { border-color: #2563eb; color: #2563eb; }
      .mot-countdown-row { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
      .mot-countdown-days { font-size: 1.55rem; font-weight: 900; color: #2563eb; }
      .mot-countdown-days span { font-size: 0.82rem; color: #475569; margin-left: 3px; }
      .mot-gauge-meta { display: flex; justify-content: space-between; font-size: 0.78rem; font-weight: 800; color: #334155; margin: 10px 0 5px; }
      .mot-bar-track { height: 9px; border-radius: 999px; background: #e2e8f0; overflow: hidden; }
      .mot-bar-fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg, #2563eb, #10b981); transition: width 0.3s ease; }
      .mot-goal-form {
        margin-top: 10px; padding-top: 10px; border-top: 1px dashed #cbd5e1;
        display: grid; grid-template-columns: 1.2fr 1fr 0.7fr auto; gap: 6px; align-items: end;
      }
      @media (max-width: 600px) { .mot-goal-form { grid-template-columns: 1fr 1fr; } }
      .mot-goal-form label { display: flex; flex-direction: column; gap: 3px; font-size: 0.7rem; font-weight: 800; color: #475569; }
      .mot-goal-form input {
        padding: 5px 8px; border-radius: 8px; border: 1px solid #cbd5e1; font-size: 0.8rem; font-weight: 700;
      }

      .mot-streak-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
      .mot-streak-big { font-size: 1.7rem; font-weight: 900; color: #ea580c; line-height: 1; }
      .mot-streak-big span { font-size: 0.82rem; color: #475569; margin-left: 3px; }
      .mot-shield-pill {
        display: inline-flex; align-items: center; gap: 5px;
        background: #eff6ff; border: 1px solid #bfdbfe; color: #1d4ed8;
        padding: 5px 10px; border-radius: 999px; font-size: 0.76rem; font-weight: 800;
      }
      .mot-notice {
        margin-top: 8px; padding: 7px 10px; border-radius: 9px;
        background: #ecfdf5; border: 1px solid #a7f3d0; color: #065f46;
        font-size: 0.75rem; font-weight: 700;
      }

      .mot-mid-grid {
        display: grid; grid-template-columns: 1.2fr 1fr; gap: 12px; margin-bottom: 14px;
      }
      @media (max-width: 720px) { .mot-mid-grid { grid-template-columns: 1fr; } }
      .mot-subj-pills { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }
      .mot-subj-pill {
        font-size: 0.74rem; font-weight: 800; padding: 4px 10px; border-radius: 999px;
        background: #ffffff; border: 1px solid #cbd5e1; color: #64748b; text-decoration: none;
      }
      .mot-subj-pill.done { background: #dcfce7; border-color: #86efac; color: #166534; }
      .mot-mission-list { display: flex; flex-direction: column; gap: 6px; }
      .mot-mission-item {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        background: #ffffff; border: 1px solid #e2e8f0; border-radius: 10px;
        padding: 7px 10px; font-size: 0.79rem; font-weight: 700; color: #334155;
      }
      .mot-mission-item.done { background: #f0fdf4; border-color: #bbf7d0; color: #166534; }

      .mot-battle-card {
        background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
        color: #ffffff; border-radius: 14px; padding: 14px 16px;
        display: flex; flex-direction: column; justify-content: space-between; gap: 10px;
      }
      .mot-battle-stats { display: flex; gap: 10px; flex-wrap: wrap; font-size: 0.76rem; color: #cbd5e1; font-weight: 700; }
      .mot-battle-btns { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
      .mot-battle-link {
        display: inline-flex; align-items: center; justify-content: center; gap: 5px;
        padding: 9px 10px; border-radius: 10px; font-size: 0.8rem; font-weight: 800;
        text-decoration: none; text-align: center;
      }
      .mot-battle-link.speed { background: #2563eb; color: #ffffff; }
      .mot-battle-link.boss { background: #f97316; color: #ffffff; }

      .mot-bottom-grid {
        display: grid; grid-template-columns: 1.35fr 1fr; gap: 12px;
      }
      @media (max-width: 720px) { .mot-bottom-grid { grid-template-columns: 1fr; } }
      .mot-heatmap {
        display: grid; grid-template-columns: repeat(14, 1fr); gap: 4px; margin-top: 8px;
      }
      .mot-hm-cell { aspect-ratio: 1; border-radius: 4px; background: #e2e8f0; position: relative; }
      .mot-hm-cell.lv1 { background: #bbf7d0; }
      .mot-hm-cell.lv2 { background: #4ade80; }
      .mot-hm-cell.lv3 { background: #16a34a; }
      .mot-hm-cell.lv4 { background: #166534; }
      .mot-hm-cell.shielded { background: #93c5fd; }
      .mot-hm-legend { display: flex; align-items: center; justify-content: space-between; margin-top: 8px; font-size: 0.7rem; color: #64748b; }

      .mot-week-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin-top: 8px; }
      .mot-week-chip {
        background: #ffffff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 8px 6px; text-align: center;
      }
      .mot-week-lbl { font-size: 0.68rem; color: #64748b; font-weight: 700; }
      .mot-week-val { font-size: 1rem; font-weight: 900; color: #0f172a; margin: 2px 0; }
      .mot-week-diff { font-size: 0.68rem; font-weight: 800; color: #64748b; }
      .mot-week-diff.up { color: #059669; }
      .mot-week-diff.down { color: #dc2626; }

      /* Shared Modal Backdrop */
      .hub-modal-backdrop {
        position: fixed; inset: 0; z-index: 9999;
        background: rgba(15, 23, 42, 0.58); backdrop-filter: blur(4px);
        display: none; align-items: center; justify-content: center; padding: 14px;
      }
      .hub-modal-backdrop.open { display: flex; }
      .hub-modal-shell {
        width: 100%; max-width: 820px; max-height: 90vh;
        background: #f1f5f9; border-radius: 22px; overflow: hidden;
        display: flex; flex-direction: column; color: #0f172a;
        box-shadow: 0 24px 60px rgba(15, 23, 42, 0.34);
      }
      .hub-modal-scroll { padding: 16px; overflow-y: auto; flex: 1; }
      .hm-card {
        background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 16px;
        padding: 16px; margin-bottom: 12px;
      }
      .hm-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-bottom: 12px; }
      .hm-title { margin: 0; font-size: 1.1rem; font-weight: 900; }
      .hm-sub { margin: 3px 0 0; font-size: 0.8rem; color: #64748b; }
      .hm-close { background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 999px; padding: 5px 12px; font-size: 0.78rem; font-weight: 800; cursor: pointer; }
      .hm-subj-tabs { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }
      .hm-subj-tab {
        padding: 6px 11px; border-radius: 999px; border: 1.5px solid #cbd5e1;
        background: #ffffff; color: #475569; font-size: 0.78rem; font-weight: 800; cursor: pointer;
      }
      .hm-subj-tab.active { background: #2563eb; border-color: #2563eb; color: #ffffff; }
      .hm-stats-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 10px; }
      .hm-stats-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 12px; }
      @media (max-width: 600px) { .hm-stats-3, .hm-stats-4 { grid-template-columns: 1fr 1fr; } }
      .hm-stat-chip { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 8px; text-align: center; }
      .hm-stat-lbl { display: block; font-size: 0.7rem; color: #64748b; font-weight: 700; }
      .hm-stat-val { font-size: 1rem; font-weight: 900; color: #0f172a; margin-top: 2px; }
      .hm-sub-tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; background: #e2e8f0; padding: 4px; border-radius: 12px; margin-bottom: 10px; }
      .hm-sub-tabs.cols-3 { grid-template-columns: repeat(3, 1fr); }
      .hm-sub-tab { border: none; border-radius: 9px; padding: 8px 6px; font-size: 0.8rem; font-weight: 800; background: transparent; color: #475569; cursor: pointer; }
      .hm-sub-tab.active { background: #ffffff; color: #2563eb; box-shadow: 0 2px 6px rgba(15, 23, 42, 0.08); }
      .hm-row { display: flex; align-items: center; justify-content: space-between; padding: 9px 12px; border: 1px solid #e2e8f0; border-radius: 10px; margin-bottom: 6px; background: #ffffff; font-size: 0.86rem; }
      .hm-row.me { background: #eff6ff; border-color: #2563eb; }
      .hm-tbl { width: 100%; border-collapse: collapse; font-size: 0.78rem; }
      .hm-tbl th, .hm-tbl td { padding: 7px 6px; border-bottom: 1px solid #e2e8f0; text-align: left; vertical-align: middle; }
      .hm-tbl th { background: #f8fafc; font-weight: 800; color: #475569; white-space: nowrap; }
      .hm-conn { font-size: 0.72rem; font-weight: 800; padding: 4px 9px; border-radius: 999px; background: #f1f5f9; color: #475569; }
      .hm-conn.online { background: #ecfdf5; color: #047857; }
      .hm-conn.offline { background: #fef2f2; color: #b91c1c; }
      .t-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 10px; }
      @media (max-width: 560px) { .t-form-grid { grid-template-columns: 1fr; } }
      .t-form-grid label { display: flex; flex-direction: column; gap: 4px; font-size: 0.76rem; font-weight: 800; color: #334155; }
      .t-form-grid input, .t-form-grid select { padding: 8px 10px; border: 1px solid #cbd5e1; border-radius: 9px; font-size: 0.84rem; background: #ffffff; }
      .bm-card { border: 1px solid #e2e8f0; border-radius: 12px; padding: 12px; margin-bottom: 8px; background: #ffffff; }
    `;
    document.head.appendChild(st);
  }

  // ===== 0. URL課題リンク受信 =====
  function checkIncomingAssignment() {
    try {
      const params = new URLSearchParams(location.search);
      const raw = params.get('assign');
      if (!raw || !window.DopabenMotivation) return;
      const payload = decodeB64Utf8(raw);
      if (payload && typeof payload === 'object') {
        window.DopabenMotivation.acceptAssignment(payload);
        params.delete('assign');
        const nextUrl = location.pathname + (params.toString() ? '?' + params.toString() : '') + location.hash;
        history.replaceState(null, '', nextUrl);
      }
    } catch (e) {}
  }

  // ===== 1. Motivation Dashboard =====
  let showGoalEdit = false;

  function renderDashboard() {
    const host = document.getElementById('hub-motivation-dashboard');
    if (!host || !window.DopabenMotivation) return;
    const s = window.DopabenMotivation.getTodaySummary();
    const wk = window.DopabenMotivation.getWeeklyComparison();
    const hm = window.DopabenMotivation.getHeatmap(56);
    const assigns = window.DopabenMotivation.getAssignments ? window.DopabenMotivation.getAssignments() : [];
    const maxSpeed = Math.max(0, ...Object.values((s.battle && s.battle.speedBest) || {}));
    const bossesWon = (s.battle && Array.isArray(s.battle.bossesDefeated)) ? s.battle.bossesDefeated.length : 0;

    const diffStr = (n, unit) => {
      if (n > 0) return `<div class="mot-week-diff up">+${n}${unit} (先週比)</div>`;
      if (n < 0) return `<div class="mot-week-diff down">${n}${unit} (先週比)</div>`;
      return `<div class="mot-week-diff">±0${unit} (先週比)</div>`;
    };

    const assignHtml = assigns.length ? `
      <div class="assign-banner" id="hub-assign-banner">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <strong style="font-size:0.88rem;color:#1e3a8a;">📚 先生からの課題（${assigns.filter(a => a.completed).length}/${assigns.length} 達成）</strong>
        </div>
        ${assigns.map(a => {
          const meta = window.DopabenMotivation.APP_META[a.subject];
          const href = meta ? meta.url : './mock-exam.html';
          const subjLabel = meta ? `${meta.name}（${meta.short}）` : '全5教科';
          return `
            <div class="assign-item ${a.completed ? 'done' : ''}">
              <div style="flex:1;min-width:200px;">
                <div style="font-size:0.84rem;font-weight:900;color:#0f172a;">
                  ${a.completed ? '✅' : '📌'} ${esc(subjLabel)}${a.unit ? '：' + esc(a.unit) : ''}（目標 ${a.target}問）
                </div>
                <div style="font-size:0.75rem;color:#475569;margin-top:2px;">
                  進捗：${a.doneCount} / ${a.target}問（${a.pct}%）${a.due ? ' ｜ 期限：' + esc(a.due) : ''}${a.note ? ' ｜ ' + esc(a.note) : ''}
                </div>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <a href="${href}" class="mot-mini-btn" style="background:#2563eb;color:#fff;border-color:#2563eb;">学習へ →</a>
                <button type="button" class="mot-mini-btn" data-assign-done="${esc(a.id)}">${a.completed ? '未完了に戻す' : '✓ 完了にする'}</button>
                <button type="button" class="mot-mini-btn" data-assign-del="${esc(a.id)}">削除</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    ` : '';

    host.innerHTML = `
      ${assignHtml}
      <div class="mot-top-grid">
        <div class="mot-box">
          <div class="mot-box-head">
            <h3 class="mot-box-title">🎯 ${esc(s.goal.title)} カウントダウン</h3>
            <button type="button" id="mot-goal-edit-btn" class="mot-mini-btn">${showGoalEdit ? '閉じる' : '⚙ 目標設定'}</button>
          </div>
          <div class="mot-countdown-row">
            <div class="mot-countdown-days">あと ${s.daysLeft}<span>日</span></div>
            <span style="font-size:0.76rem;color:#64748b;font-weight:700;">目標日：${esc(s.goal.date)}</span>
          </div>
          <div class="mot-gauge-meta">
            <span>⚡ 今日の合格力ゲージ</span>
            <span>${s.day.total} / ${s.target}問（${s.gaugePct}%）${s.gaugePct >= 100 ? ' 🎉達成！' : ''}</span>
          </div>
          <div class="mot-bar-track"><div class="mot-bar-fill" style="width:${s.gaugePct}%"></div></div>
          ${showGoalEdit ? `
            <div class="mot-goal-form">
              <label>目標名<input type="text" id="mot-goal-title" value="${esc(s.goal.title)}" maxlength="30"></label>
              <label>目標日<input type="date" id="mot-goal-date" value="${esc(s.goal.date)}"></label>
              <label>1日目標(問)<input type="number" id="mot-goal-target" value="${s.target}" min="5" max="200"></label>
              <button type="button" id="mot-goal-save-btn" class="hub-action-btn primary" style="padding:6px 12px;font-size:0.76rem;">保存</button>
            </div>
          ` : ''}
        </div>

        <div class="mot-box">
          <div class="mot-box-head">
            <h3 class="mot-box-title">🔥 5教科総合ストリーク &amp; お守り</h3>
            <button type="button" id="mot-use-shield-btn" class="mot-mini-btn" title="今日お休みしても連続記録を守ります">🛡️ 今日を保護</button>
          </div>
          <div class="mot-streak-row">
            <div>
              <div class="mot-streak-big">${s.streak}<span>日連続</span></div>
              <div style="font-size:0.73rem;color:#64748b;margin-top:3px;">最長記録：${s.bestStreak}日 ｜ 7日連続でガード券+1</div>
            </div>
            <span class="mot-shield-pill">🛡️ ガード券 ${s.shields}/3</span>
          </div>
          ${s.lastShieldNotice ? `<div class="mot-notice">${esc(s.lastShieldNotice)}</div>` : ''}
        </div>
      </div>

      <div class="mot-mid-grid">
        <div class="mot-box">
          <div class="mot-box-head">
            <h3 class="mot-box-title">✅ 今日のドパ勉ミッション（${s.missionsDone}/${s.missions.length} 達成）</h3>
          </div>
          <div class="mot-subj-pills">
            ${window.DopabenMotivation.APP_SLUGS.map(slug => {
              const meta = window.DopabenMotivation.APP_META[slug];
              const done = s.activeApps.includes(slug);
              return `<a href="./${slug}/" class="mot-subj-pill ${done ? 'done' : ''}">${done ? '✓ ' : ''}${meta.short}</a>`;
            }).join('')}
          </div>
          <div class="mot-mission-list">
            ${s.missions.map(m => `
              <div class="mot-mission-item ${m.done ? 'done' : ''}">
                <span>${m.done ? '✅' : '⬜'} ${esc(m.label)}</span>
                <span>${esc(m.progress)}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="mot-battle-card">
          <div>
            <div style="font-size:0.95rem;font-weight:900;margin-bottom:4px;">⚔️ バトル・ミニ模試・忘却曲線リベンジ</div>
            <div style="font-size:0.76rem;color:#cbd5e1;line-height:1.5;">60秒アタック、ボス戦、5教科レーダーチャート診断つきミニ模試、忘却曲線リベンジ復習にすぐ挑戦できます。</div>
          </div>
          <div class="mot-battle-stats">
            <span>⚡ 最高スコア：${maxSpeed.toLocaleString()} pt</span>
            <span>🐉 ボス撃破：${bossesWon} / 6体</span>
          </div>
          <div class="mot-battle-btns">
            <a href="./battle.html" class="mot-battle-link speed">⚡ 60秒アタック</a>
            <a href="./battle.html?mode=boss" class="mot-battle-link boss">🐉 ボス戦へ</a>
          </div>
          <div class="mot-battle-btns">
            <a href="./mock-exam.html" class="mot-battle-link" style="background:#0d9488;color:#fff;">📝 5教科ミニ模試</a>
            <a href="./battle.html?mode=revenge" class="mot-battle-link" style="background:rgba(255,255,255,0.14);color:#f8fafc;border:1px solid rgba(255,255,255,0.22);">🔁 リベンジ (${window.DopabenMotivation.getRevengeStats().totalActive})</a>
          </div>
        </div>
      </div>

      <div class="mot-bottom-grid">
        <div class="mot-box">
          <div class="mot-box-head">
            <h3 class="mot-box-title">🟩 学習ヒートマップ（直近8週間・56日間）</h3>
            <span style="font-size:0.72rem;color:#64748b;font-weight:700;">毎日色を塗ろう</span>
          </div>
          <div class="mot-heatmap">
            ${hm.map(cell => {
              const cls = cell.shielded ? 'shielded' : (cell.level ? 'lv' + cell.level : '');
              const tip = `${cell.date}: ${cell.total}問${cell.shielded ? ' (🛡️保護)' : ''}`;
              return `<div class="mot-hm-cell ${cls}" title="${esc(tip)}"></div>`;
            }).join('')}
          </div>
          <div class="mot-hm-legend">
            <span>8週間前</span>
            <span>少 ⬜🟩🟩🟩🟩 多 ｜ 🟦お守り保護</span>
            <span>今日</span>
          </div>
        </div>

        <div class="mot-box">
          <div class="mot-box-head">
            <h3 class="mot-box-title">📈 先週の自分との比較（直近7日間）</h3>
          </div>
          <div class="mot-week-grid">
            <div class="mot-week-chip">
              <div class="mot-week-lbl">今週の解答数</div>
              <div class="mot-week-val">${wk.thisWeek.total}問</div>
              ${diffStr(wk.diffTotal, '問')}
            </div>
            <div class="mot-week-chip">
              <div class="mot-week-lbl">今週の正答率</div>
              <div class="mot-week-val">${wk.thisWeek.acc}%</div>
              ${diffStr(wk.diffAcc, '%')}
            </div>
            <div class="mot-week-chip">
              <div class="mot-week-lbl">学習日数</div>
              <div class="mot-week-val">${wk.thisWeek.activeDays}日</div>
              ${diffStr(wk.diffDays, '日')}
            </div>
          </div>
        </div>
      </div>
    `;

    host.querySelectorAll('[data-assign-done]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.DopabenMotivation.toggleAssignmentDone(btn.dataset.assignDone);
        renderDashboard();
      });
    });
    host.querySelectorAll('[data-assign-del]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.DopabenMotivation.removeAssignment(btn.dataset.assignDel);
        renderDashboard();
      });
    });

    const editBtn = document.getElementById('mot-goal-edit-btn');
    if (editBtn) editBtn.addEventListener('click', () => { showGoalEdit = !showGoalEdit; renderDashboard(); });
    const saveGoalBtn = document.getElementById('mot-goal-save-btn');
    if (saveGoalBtn) saveGoalBtn.addEventListener('click', () => {
      const t = document.getElementById('mot-goal-title').value;
      const d = document.getElementById('mot-goal-date').value;
      const g = document.getElementById('mot-goal-target').value;
      window.DopabenMotivation.updateGoal(t, d, g);
      showGoalEdit = false;
      renderDashboard();
    });
    const shieldBtn = document.getElementById('mot-use-shield-btn');
    if (shieldBtn) shieldBtn.addEventListener('click', () => {
      const res = window.DopabenMotivation.useShieldForToday();
      alert(res.message);
      renderDashboard();
    });
  }

  // ===== 2. Hub Overall Ranking Modal (総合ランキングのみ・単一KV版) =====
  let rankModal = null;
  let rankTab = 'score';
  let rankCache = null;

  function ensureRankModal() {
    if (rankModal) return rankModal;
    rankModal = document.createElement('div');
    rankModal.id = 'hub-ranking-modal';
    rankModal.className = 'hub-modal-backdrop';
    rankModal.innerHTML = `
      <div class="hub-modal-shell">
        <div class="hub-modal-scroll">
          <div class="hm-card">
            <div class="hm-head">
              <div>
                <h2 class="hm-title">🏆 ドパ勉 総合オンラインランキング</h2>
                <p class="hm-sub">全教科（英単語・英文法・数学・理科・社会・国語）の合計スコア＆継続日数ランキングです。</p>
              </div>
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                <span id="hub-rank-conn" class="hm-conn">接続確認中…</span>
                <button type="button" id="hub-rank-refresh" class="mot-mini-btn">最新に更新</button>
                <button type="button" id="hub-rank-close" class="hm-close">閉じる ✕</button>
              </div>
            </div>

            <div class="hm-stats-3">
              <div class="hm-stat-chip"><span class="hm-stat-lbl">あなたの継続日数</span><div class="hm-stat-val" id="hub-r-streak">0日</div></div>
              <div class="hm-stat-chip"><span class="hm-stat-lbl">あなたの合計スコア</span><div class="hm-stat-val" id="hub-r-score">0 pt</div></div>
              <div class="hm-stat-chip"><span class="hm-stat-lbl">現在順位（スコア / 継続）</span><div class="hm-stat-val" id="hub-r-pos">- / -</div></div>
            </div>

            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
              <span style="font-size:0.8rem;color:#334155;">あなたの匿名ID：<strong id="hub-r-anon">プレイヤー #----</strong></span>
              <div style="display:flex;gap:6px;">
                <button type="button" id="hub-rank-submit" class="hub-action-btn primary" style="padding:6px 12px;font-size:0.76rem;">記録を送信・更新</button>
                <button type="button" id="hub-rank-leave" class="mot-mini-btn" style="padding:6px 10px;">非表示にする</button>
              </div>
            </div>
          </div>

          <div class="hm-sub-tabs">
            <button type="button" class="hm-sub-tab active" data-rmetric="score">合計スコアランキング</button>
            <button type="button" class="hm-sub-tab" data-rmetric="streak">継続日数ランキング</button>
          </div>

          <div class="hm-card">
            <div style="display:flex;justify-content:space-between;font-size:0.8rem;font-weight:800;color:#475569;padding-bottom:8px;margin-bottom:8px;border-bottom:1px solid #e2e8f0;">
              <span id="hub-r-board-title">総合 合計スコアトップ50</span>
              <span id="hub-r-total">参加者：0人</span>
            </div>
            <div id="hub-r-list"><div style="text-align:center;padding:20px;color:#64748b;font-size:0.84rem;">読み込み中…</div></div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(rankModal);

    rankModal.addEventListener('click', e => { if (e.target === rankModal) rankModal.classList.remove('open'); });
    rankModal.querySelector('#hub-rank-close').addEventListener('click', () => rankModal.classList.remove('open'));
    rankModal.querySelector('#hub-rank-refresh').addEventListener('click', () => loadRanking(false));
    rankModal.querySelector('#hub-rank-submit').addEventListener('click', () => loadRanking(true));
    rankModal.querySelector('#hub-rank-leave').addEventListener('click', () => leaveHubRanking());
    rankModal.querySelectorAll('[data-rmetric]').forEach(btn => {
      btn.addEventListener('click', () => {
        rankTab = btn.dataset.rmetric;
        rankModal.querySelectorAll('[data-rmetric]').forEach(b => b.classList.toggle('active', b === btn));
        renderRankingBody(rankCache, !rankCache);
      });
    });
    return rankModal;
  }

  async function loadRanking(forcePost) {
    const cid = getClientId('dopa_rank_cid_hub');
    const local = getHubCombinedStats();
    try {
      let res;
      if (forcePost) {
        res = await fetch('/api/hub/ranking', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            clientId: cid,
            streak: local.streak,
            score: local.score,
            subjectsDone: local.subjectsDone,
            breakdown: local.breakdown
          })
        });
      } else {
        res = await fetch('/api/hub/ranking?clientId=' + encodeURIComponent(cid), { cache: 'no-store' });
      }
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      rankCache = data;
      renderRankingBody(data, false);
    } catch (e) {
      renderRankingBody(null, true);
    }
  }

  async function backgroundSyncHubProgress() {
    if (location.protocol === 'file:') return;
    try {
      const local = getHubCombinedStats();
      if (local.score <= 0 && local.streak <= 0 && local.subjectsDone <= 0 && (local.breakdown.todaySolved || 0) <= 0) return;
      const cid = getClientId('dopa_rank_cid_hub');
      const syncKey = 'dopa_sync_hub_v3';
      const payloadObj = {
        clientId: cid,
        streak: local.streak,
        score: local.score,
        subjectsDone: local.subjectsDone,
        breakdown: local.breakdown
      };
      const sig = JSON.stringify(payloadObj);
      const now = Date.now();
      try {
        const prev = JSON.parse(localStorage.getItem(syncKey) || 'null');
        if (prev && prev.sig === sig && (now - Number(prev.ts || 0)) < 12 * 60 * 60 * 1000) {
          return;
        }
      } catch (e) {}
      const res = await fetch('/api/hub/ranking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: sig
      });
      if (res && res.ok) {
        try { localStorage.setItem(syncKey, JSON.stringify({ sig, ts: now })); } catch (e) {}
      }
    } catch (e) {}
  }

  async function leaveHubRanking() {
    const cid = getClientId('dopa_rank_cid_hub');
    try {
      const res = await fetch('/api/hub/ranking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId: cid, action: 'leave' })
      });
      if (res.ok) {
        const data = await res.json();
        rankCache = data;
        renderRankingBody(data, false);
      }
    } catch (e) {
      renderRankingBody(null, true);
    }
  }

  function renderRankingBody(data, offline) {
    if (!rankModal) return;
    const cid = getClientId('dopa_rank_cid_hub');
    const local = getHubCombinedStats();
    const my = data && data.myRank ? data.myRank : null;

    rankModal.querySelector('#hub-r-streak').textContent = `${local.streak}日`;
    rankModal.querySelector('#hub-r-score').textContent = `${local.score.toLocaleString()} pt`;
    rankModal.querySelector('#hub-r-pos').textContent = my && (my.scoreRank || my.streakRank)
      ? `${my.scoreRank ? my.scoreRank + '位' : '-'} / ${my.streakRank ? my.streakRank + '位' : '-'}`
      : '- / -';
    rankModal.querySelector('#hub-r-anon').textContent = formatAnonId(cid);

    const conn = rankModal.querySelector('#hub-rank-conn');
    if (offline || !data || !data.ok) {
      conn.textContent = 'オフライン';
      conn.className = 'hm-conn offline';
    } else {
      conn.textContent = 'オンライン接続中';
      conn.className = 'hm-conn online';
    }

    rankModal.querySelector('#hub-r-board-title').textContent = rankTab === 'streak' ? '総合 継続日数トップ50' : '総合 合計スコアトップ50';
    rankModal.querySelector('#hub-r-total').textContent = `参加者：${data ? (data.totalPlayers || 0) : 0}人`;

    const listEl = rankModal.querySelector('#hub-r-list');
    if (offline || !data || !data.ok) {
      listEl.innerHTML = `<div style="text-align:center;padding:22px;color:#64748b;font-size:0.84rem;line-height:1.6;">オンラインランキングサーバーに接続できません。<br>Cloudflare Pages にデプロイすると全参加者の総合ランキングが表示されます。</div>`;
      return;
    }

    const list = rankTab === 'streak' ? (data.streakTop || []) : (data.scoreTop || []);
    if (!list.length) {
      listEl.innerHTML = `<div style="text-align:center;padding:22px;color:#64748b;font-size:0.84rem;">まだ記録がありません。「記録を送信・更新」で最初の1人になろう！</div>`;
      return;
    }

    listEl.innerHTML = list.map(item => {
      const m = item.rank === 1 ? '🥇' : item.rank === 2 ? '🥈' : item.rank === 3 ? '🥉' : `${item.rank}位`;
      const name = item.isMe
        ? `${formatAnonId(cid)} <span style="background:#2563eb;color:#fff;padding:1px 7px;border-radius:999px;font-size:0.68rem;margin-left:5px;">あなた</span>`
        : esc(item.anonTag || `プレイヤー #${1000 + ((item.rank * 733) % 9000)}`);
      const val = rankTab === 'streak' ? `${Number(item.streak || 0)}日連続` : `${Number(item.score || 0).toLocaleString()} pt`;
      return `<div class="hm-row ${item.isMe ? 'me' : ''}"><span><strong>${m}</strong> ${name}</span><strong style="color:#2563eb;">${val}</strong></div>`;
    }).join('');
  }

  // ===== 3. Teacher Monitor Modal (D1 全教科進捗・詳細モニター＆CSV出力) =====
  let teacherModal = null;
  let teacherPassword = '';
  let teacherServerData = null;
  let teacherSort = 'login';

  function ensureTeacherModal() {
    if (teacherModal) return teacherModal;
    teacherModal = document.createElement('div');
    teacherModal.id = 'hub-teacher-modal';
    teacherModal.className = 'hub-modal-backdrop';
    teacherModal.innerHTML = `
      <div class="hub-modal-shell" style="max-width:980px;">
        <div class="hub-modal-scroll">
          <div class="hm-card">
            <div class="hm-head">
              <div>
                <h2 class="hm-title">🔒 教師用モニター（D1 全教科進捗一覧）</h2>
                <p class="hm-sub">各プレイヤーの最終ログイン・合計スコア・6教科別クリア数/スコア・今週の演習量を確認できます。</p>
              </div>
              <button type="button" id="hub-teacher-close" class="hm-close">閉じる ✕</button>
            </div>
            <div id="hub-teacher-body"></div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(teacherModal);
    teacherModal.addEventListener('click', e => { if (e.target === teacherModal) teacherModal.classList.remove('open'); });
    teacherModal.querySelector('#hub-teacher-close').addEventListener('click', () => teacherModal.classList.remove('open'));
    return teacherModal;
  }

  function renderTeacherLogin(errMsg) {
    const body = teacherModal.querySelector('#hub-teacher-body');
    body.innerHTML = `
      <div style="padding:10px 4px;">
        <p style="font-size:0.84rem;color:#475569;margin:0 0 12px;">教師用パスワードを入力してください（環境変数 <code>TEACHER_PASSWORD</code> と共通です）。</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <input type="password" id="hub-teacher-pw" placeholder="パスワードを入力" style="flex:1;min-width:180px;padding:9px 12px;border:1.5px solid #cbd5e1;border-radius:10px;font-size:0.9rem;">
          <button type="button" id="hub-teacher-login-btn" class="hub-action-btn primary">ログイン</button>
        </div>
        ${errMsg ? `<p style="color:#dc2626;font-size:0.8rem;font-weight:700;margin:8px 0 0;">${esc(errMsg)}</p>` : ''}
      </div>
    `;
    const pwInput = document.getElementById('hub-teacher-pw');
    const loginBtn = document.getElementById('hub-teacher-login-btn');
    const doLogin = () => {
      teacherPassword = (pwInput.value || '').trim();
      fetchTeacherReport(false);
    };
    loginBtn.addEventListener('click', doLogin);
    pwInput.addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(); });
    setTimeout(() => pwInput.focus(), 60);
  }

  async function fetchTeacherReport(force) {
    const body = teacherModal.querySelector('#hub-teacher-body');
    body.innerHTML = `<div style="text-align:center;padding:24px;color:#64748b;">D1データベースから生徒進捗を読み込み中…</div>`;
    teacherServerData = null;
    try {
      const res = await fetch('/api/hub/teacher', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: teacherPassword, force: Boolean(force) })
      });
      if (res.status === 401) {
        teacherPassword = '';
        renderTeacherLogin('パスワードが正しくありません。');
        return;
      }
      if (res.ok) teacherServerData = await res.json();
    } catch (e) {}
    renderTeacherDashboard();
  }

  function downloadTeacherCsv(players) {
    const headers = [
      '匿名ID', '最終ログイン', '合計スコア', '継続日数', '実施教科数',
      '英単語(語)', '英単語pt', '英文法(単元)', '英文法pt',
      '数学(単元)', '数学pt', '理科(単元)', '理科pt',
      '社会(単元)', '社会pt', '国語(単元)', '国語pt', '国語ミニクイズ解答',
      '本日解答', '今週解答', '今週正答率(%)', '最新ミニ模試', '60秒ベスト', 'ボス撃破'
    ];
    const rows = players.map(p => {
      const pr = p.progress || {};
      const g = (k, field) => (pr[k] && pr[k][field] != null) ? pr[k][field] : 0;
      const mockStr = pr.mockLatest ? `${pr.mockLatest.score100}点(${pr.mockLatest.rank})` : '';
      return [
        p.anonTag || '',
        formatDateTime(p.lastLoginAt),
        p.score || 0,
        p.streak || 0,
        p.subjectsDone || 0,
        g('dopatan', 'cleared'), g('dopatan', 'score'),
        g('dopabun', 'cleared'), g('dopabun', 'score'),
        g('dopasuu', 'cleared'), g('dopasuu', 'score'),
        g('doparika', 'cleared'), g('doparika', 'score'),
        g('dopashakai', 'cleared'), g('dopashakai', 'score'),
        g('dopakoku', 'cleared'), g('dopakoku', 'score'), g('dopakoku', 'mqSolved'),
        pr.todaySolved || 0,
        pr.weeklySolved || 0,
        pr.weeklyAcc || 0,
        mockStr,
        pr.speedBest || 0,
        pr.bossesWon || 0
      ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(',');
    });
    const csv = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `dopaben-progress-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }

  function renderTeacherDashboard() {
    const body = teacherModal.querySelector('#hub-teacher-body');
    const sd = teacherServerData;
    const onlineOk = Boolean(sd && sd.ok);
    const players = onlineOk && Array.isArray(sd.players) ? sd.players.slice() : [];

    if (teacherSort === 'score') {
      players.sort((a, b) => (Number(b.score || 0) - Number(a.score || 0)) || (Number(b.lastLoginAt || 0) - Number(a.lastLoginAt || 0)));
    } else if (teacherSort === 'streak') {
      players.sort((a, b) => (Number(b.streak || 0) - Number(a.streak || 0)) || (Number(b.score || 0) - Number(a.score || 0)));
    } else if (teacherSort === 'weekly') {
      players.sort((a, b) => (Number((b.progress && b.progress.weeklySolved) || 0) - Number((a.progress && a.progress.weeklySolved) || 0)) || (Number(b.score || 0) - Number(a.score || 0)));
    } else {
      players.sort((a, b) => (Number(b.lastLoginAt || 0) - Number(a.lastLoginAt || 0)) || (Number(b.score || 0) - Number(a.score || 0)));
    }

    const nowTs = Date.now();
    const active24h = players.filter(p => (nowTs - Number(p.lastLoginAt || 0)) < 24 * 60 * 60 * 1000).length;
    const avgScore = players.length ? Math.round(players.reduce((s, p) => s + Number(p.score || 0), 0) / players.length) : 0;
    const totalWeekly = players.reduce((s, p) => s + Number((p.progress && p.progress.weeklySolved) || 0), 0);

    const offlineNotice = !onlineOk ? `
      <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:10px;padding:10px 12px;font-size:0.8rem;color:#92400e;margin-bottom:12px;">
        ※ 現在ローカル／オフライン環境のためD1データを取得できません。Cloudflare Pages へデプロイすると各プレイヤーの詳細進捗が表示されます。
      </div>
    ` : '';

    const fmtSubjCell = (pr, slug, unitSuffix) => {
      const b = pr && pr[slug];
      if (!b || (b.score === 0 && b.cleared === 0 && !(b.mqSolved > 0))) return '<span style="color:#94a3b8;">-</span>';
      const prog = slug === 'dopatan' ? `${b.cleared}語` : `${b.cleared}/${b.total || '-'}`;
      const extra = b.mqSolved ? ` (MQ:${b.mqSolved})` : '';
      return `<div><strong>${esc(prog)}</strong>${esc(extra)}</div><div style="font-size:0.68rem;color:#64748b;">${Number(b.score || 0).toLocaleString()}pt</div>`;
    };

    body.innerHTML = `
      ${offlineNotice}
      <div class="hm-stats-4">
        <div class="hm-stat-chip"><span class="hm-stat-lbl">👥 登録プレイヤー</span><div class="hm-stat-val">${players.length}人</div></div>
        <div class="hm-stat-chip"><span class="hm-stat-lbl">🟢 24時間以内ログイン</span><div class="hm-stat-val">${active24h}人</div></div>
        <div class="hm-stat-chip"><span class="hm-stat-lbl">⭐ 平均合計スコア</span><div class="hm-stat-val">${avgScore.toLocaleString()} pt</div></div>
        <div class="hm-stat-chip"><span class="hm-stat-lbl">📝 全員 今週解答合計</span><div class="hm-stat-val">${totalWeekly.toLocaleString()} 問</div></div>
      </div>

      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <select id="t-sort-select" style="padding:5px 8px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.78rem;font-weight:800;">
            <option value="login" ${teacherSort === 'login' ? 'selected' : ''}>最終ログインが新しい順</option>
            <option value="score" ${teacherSort === 'score' ? 'selected' : ''}>合計スコアが高い順</option>
            <option value="streak" ${teacherSort === 'streak' ? 'selected' : ''}>継続日数が長い順</option>
            <option value="weekly" ${teacherSort === 'weekly' ? 'selected' : ''}>今週解答数が多い順</option>
          </select>
        </div>
        <div style="display:flex;gap:6px;">
          <button type="button" id="t-csv-btn" class="mot-mini-btn" ${players.length ? '' : 'disabled'}>📥 CSV出力 (${players.length}件)</button>
          <button type="button" id="hub-teacher-refresh" class="mot-mini-btn">🔄 最新に更新</button>
        </div>
      </div>
      ${players.length ? `
        <div style="overflow-x:auto;">
          <table class="hm-tbl">
            <thead>
              <tr>
                <th>プレイヤー</th>
                <th>最終ログイン</th>
                <th>合計 / 継続</th>
                <th>英単語</th>
                <th>英文法</th>
                <th>数学</th>
                <th>理科</th>
                <th>社会</th>
                <th>国語</th>
                <th>今週 / 模試・バトル</th>
              </tr>
            </thead>
            <tbody>
              ${players.map(p => {
                const pr = p.progress || {};
                const wkTxt = pr.weeklySolved ? `${pr.weeklySolved}問 (${pr.weeklyAcc || 0}%)` : '-';
                const todayTxt = pr.todaySolved ? `今日:${pr.todaySolved}問` : '';
                const mockTxt = pr.mockLatest ? `模試:${pr.mockLatest.score100}点(${pr.mockLatest.rank})` : '';
                const btlTxt = (pr.speedBest || pr.bossesWon) ? `60s:${pr.speedBest || 0} / ボス:${pr.bossesWon || 0}` : '';
                return `
                  <tr>
                    <td style="white-space:nowrap;"><strong>${esc(p.anonTag)}</strong><div style="font-size:0.68rem;color:#64748b;">${p.subjectsDone || 0}/6教科</div></td>
                    <td style="white-space:nowrap;color:#475569;">${esc(formatDateTime(p.lastLoginAt))}</td>
                    <td style="white-space:nowrap;"><strong>${Number(p.score || 0).toLocaleString()} pt</strong><div style="font-size:0.68rem;color:#ea580c;">🔥 ${Number(p.streak || 0)}日</div></td>
                    <td>${fmtSubjCell(pr, 'dopatan')}</td>
                    <td>${fmtSubjCell(pr, 'dopabun')}</td>
                    <td>${fmtSubjCell(pr, 'dopasuu')}</td>
                    <td>${fmtSubjCell(pr, 'doparika')}</td>
                    <td>${fmtSubjCell(pr, 'dopashakai')}</td>
                    <td>${fmtSubjCell(pr, 'dopakoku')}</td>
                    <td style="font-size:0.72rem;color:#334155;white-space:nowrap;">
                      <div>${esc(wkTxt)} ${esc(todayTxt)}</div>
                      ${mockTxt ? `<div style="color:#0d9488;font-weight:700;">${esc(mockTxt)}</div>` : ''}
                      ${btlTxt ? `<div style="color:#475569;">${esc(btlTxt)}</div>` : ''}
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      ` : `
        <div style="text-align:center;padding:24px;color:#64748b;font-size:0.84rem;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;">
          ${onlineOk ? 'まだ記録のあるプレイヤーがいません。' : 'オンライン接続時にプレイヤー一覧が表示されます。'}
        </div>
      `}
    `;

    const refBtn = body.querySelector('#hub-teacher-refresh');
    if (refBtn) refBtn.addEventListener('click', () => fetchTeacherReport(true));
    const sortSel = body.querySelector('#t-sort-select');
    if (sortSel) sortSel.addEventListener('change', () => { teacherSort = sortSel.value; renderTeacherDashboard(); });
    const csvBtn = body.querySelector('#t-csv-btn');
    if (csvBtn) csvBtn.addEventListener('click', () => downloadTeacherCsv(players));
  }

  // ===== 4. ⭐ マイ苦手帳モーダル（要復習ブックマーク＆ひとことメモ） =====
  let bmModal = null;
  let bmFilter = 'all';

  function ensureBookmarksModal() {
    if (bmModal) return bmModal;
    bmModal = document.createElement('div');
    bmModal.id = 'hub-bookmarks-modal';
    bmModal.className = 'hub-modal-backdrop';
    bmModal.innerHTML = `
      <div class="hub-modal-shell">
        <div class="hub-modal-scroll">
          <div class="hm-card">
            <div class="hm-head">
              <div>
                <h2 class="hm-title">⭐ マイ苦手帳（要復習ブックマーク＆ひとことメモ）</h2>
                <p class="hm-sub">バトルやミニ模試で「⭐ 要復習」に登録した問題と自分のメモをまとめて見直せます。</p>
              </div>
              <button type="button" id="hub-bm-close" class="hm-close">閉じる ✕</button>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
              <div class="hm-subj-tabs" id="hub-bm-tabs" style="margin-bottom:0;">
                <button type="button" class="hm-subj-tab active" data-bmsubj="all">すべて</button>
                <button type="button" class="hm-subj-tab" data-bmsubj="dopatan">🔤 英単語</button>
                <button type="button" class="hm-subj-tab" data-bmsubj="dopabun">📘 英文法</button>
                <button type="button" class="hm-subj-tab" data-bmsubj="dopasuu">📐 数学</button>
                <button type="button" class="hm-subj-tab" data-bmsubj="doparika">🔬 理科</button>
                <button type="button" class="hm-subj-tab" data-bmsubj="dopashakai">🌏 社会</button>
                <button type="button" class="hm-subj-tab" data-bmsubj="dopakoku">🖋️ 国語</button>
              </div>
              <a href="./battle.html?mode=bookmarks" id="hub-bm-practice" class="hub-action-btn primary" style="padding:6px 12px;font-size:0.78rem;">🔁 苦手帳の問題を解き直す</a>
            </div>
            <div id="hub-bm-list"></div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(bmModal);
    bmModal.addEventListener('click', e => { if (e.target === bmModal) bmModal.classList.remove('open'); });
    bmModal.querySelector('#hub-bm-close').addEventListener('click', () => bmModal.classList.remove('open'));
    bmModal.querySelectorAll('[data-bmsubj]').forEach(btn => {
      btn.addEventListener('click', () => {
        bmFilter = btn.dataset.bmsubj;
        bmModal.querySelectorAll('[data-bmsubj]').forEach(b => b.classList.toggle('active', b === btn));
        renderBookmarksList();
      });
    });
    return bmModal;
  }

  function renderBookmarksList() {
    if (!bmModal || !window.DopabenMotivation) return;
    const list = window.DopabenMotivation.getBookmarks(bmFilter);
    const host = bmModal.querySelector('#hub-bm-list');
    const pracBtn = bmModal.querySelector('#hub-bm-practice');
    if (pracBtn) pracBtn.style.display = window.DopabenMotivation.getBookmarks('all').length ? 'inline-flex' : 'none';

    if (!list.length) {
      host.innerHTML = `<div style="text-align:center;padding:24px;color:#64748b;font-size:0.84rem;">まだ登録された問題がありません。バトルや5教科ミニ模試で「⭐ 要復習」を押したり、ひとことメモを残すとここに集まります！</div>`;
      return;
    }

    host.innerHTML = list.map(b => `
      <div class="bm-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:5px;">
          <span style="font-size:0.72rem;font-weight:800;padding:2px 8px;border-radius:999px;background:#eff6ff;color:#1d4ed8;">${esc(SUBJ_SHORT[b.subject] || '復習')} ｜ ${esc(b.tag)}</span>
          <button type="button" class="mot-mini-btn" data-bm-del="${esc(b.id)}">削除</button>
        </div>
        <div style="font-size:0.9rem;font-weight:800;margin-bottom:4px;">${esc(b.prompt)}</div>
        <div style="font-size:0.8rem;color:#059669;font-weight:800;">正解：${esc(b.answer)}</div>
        ${b.explain ? `<div style="font-size:0.78rem;color:#475569;margin-top:2px;">💡 ${esc(b.explain)}</div>` : ''}
        <div style="display:flex;gap:6px;margin-top:8px;align-items:center;flex-wrap:wrap;">
          <input type="text" data-bm-note-inp="${esc(b.id)}" value="${esc(b.note || '')}" maxlength="120" placeholder="ひとことメモ（例：符号ミス注意）" style="flex:1;min-width:180px;padding:6px 9px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.8rem;">
          <button type="button" class="mot-mini-btn" data-bm-note-save="${esc(b.id)}">💾 メモ保存</button>
        </div>
      </div>
    `).join('');

    host.querySelectorAll('[data-bm-del]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.DopabenMotivation.removeBookmark(btn.dataset.bmDel);
        renderBookmarksList();
      });
    });
    host.querySelectorAll('[data-bm-note-save]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.bmNoteSave;
        const inp = host.querySelector(`[data-bm-note-inp="${CSS.escape(id)}"]`);
        window.DopabenMotivation.saveBookmarkNote(id, inp ? inp.value : '');
        const orig = btn.textContent;
        btn.textContent = '✓ 保存済';
        setTimeout(() => { btn.textContent = orig; }, 1000);
      });
    });
  }

  // ===== 5. Data Transfer Modal (引き継ぎコード / JSONバックアップ) =====
  let transferModal = null;

  function ensureTransferModal() {
    if (transferModal) return transferModal;
    transferModal = document.createElement('div');
    transferModal.id = 'hub-transfer-modal';
    transferModal.className = 'hub-modal-backdrop';
    transferModal.innerHTML = `
      <div class="hub-modal-shell">
        <div class="hub-modal-scroll">
          <div class="hm-card">
            <div class="hm-head">
              <div>
                <h2 class="hm-title">🔄 端末間の学習データ引き継ぎ</h2>
                <p class="hm-sub">全6アプリ（ドパタン・ドパブン・ドパスウ・ドパリカ・ドパシャカイ・ドパコク）とハブの記録・苦手帳・模試履歴をまとめて別端末へ移行できます。</p>
              </div>
              <button type="button" id="hub-transfer-close" class="hm-close">閉じる ✕</button>
            </div>

            <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px;margin-bottom:12px;">
              <strong style="display:block;font-size:0.86rem;margin-bottom:6px;">📤 1. この端末のデータを書き出す</strong>
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
                <button type="button" id="tr-copy-code-btn" class="hub-action-btn primary" style="padding:7px 14px;font-size:0.8rem;">📋 引き継ぎコードをコピー</button>
                <button type="button" id="tr-dl-json-btn" class="hub-action-btn" style="padding:7px 14px;font-size:0.8rem;">💾 JSONファイルを保存</button>
              </div>
              <textarea id="tr-export-box" readonly rows="3" style="width:100%;font-family:monospace;font-size:0.72rem;padding:8px;border:1px solid #cbd5e1;border-radius:8px;background:#ffffff;" placeholder="ボタンを押すと引き継ぎコードが表示されます"></textarea>
            </div>

            <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px;">
              <strong style="display:block;font-size:0.86rem;margin-bottom:6px;">📥 2. 別端末のデータを読み込んで復元する</strong>
              <textarea id="tr-import-box" rows="3" style="width:100%;font-family:monospace;font-size:0.72rem;padding:8px;border:1px solid #cbd5e1;border-radius:8px;background:#ffffff;margin-bottom:8px;" placeholder="ここに引き継ぎコード（DOPABEN1:...）またはJSONを貼り付けてください"></textarea>
              <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                <button type="button" id="tr-restore-btn" class="hub-action-btn primary" style="padding:7px 14px;font-size:0.8rem;">✅ コードから復元する</button>
                <label class="hub-action-btn" style="padding:7px 14px;font-size:0.8rem;cursor:pointer;">
                  📂 JSONファイルから復元
                  <input type="file" id="tr-file-input" accept=".json,application/json" style="display:none;">
                </label>
              </div>
              <div id="tr-status" style="margin-top:8px;font-size:0.8rem;font-weight:700;color:#059669;"></div>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(transferModal);

    transferModal.addEventListener('click', e => { if (e.target === transferModal) transferModal.classList.remove('open'); });
    transferModal.querySelector('#hub-transfer-close').addEventListener('click', () => transferModal.classList.remove('open'));

    transferModal.querySelector('#tr-copy-code-btn').addEventListener('click', async () => {
      const code = window.DopabenMotivation.encodeTransferCode();
      const box = transferModal.querySelector('#tr-export-box');
      box.value = code;
      try { await navigator.clipboard.writeText(code); } catch (e) {}
      transferModal.querySelector('#tr-status').textContent = '✅ 引き継ぎコードを生成・コピーしました！';
    });

    transferModal.querySelector('#tr-dl-json-btn').addEventListener('click', () => {
      const data = window.DopabenMotivation.exportAllData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'dopaben-backup-' + new Date().toISOString().slice(0, 10) + '.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1500);
      transferModal.querySelector('#tr-status').textContent = '💾 JSONバックアップファイルを保存しました！';
    });

    transferModal.querySelector('#tr-restore-btn').addEventListener('click', () => {
      const raw = transferModal.querySelector('#tr-import-box').value;
      const res = window.DopabenMotivation.importAllData(raw);
      const st = transferModal.querySelector('#tr-status');
      st.style.color = res.ok ? '#059669' : '#dc2626';
      st.textContent = res.message;
      if (res.ok) setTimeout(() => location.reload(), 900);
    });

    transferModal.querySelector('#tr-file-input').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const res = window.DopabenMotivation.importAllData(String(reader.result || ''));
        const st = transferModal.querySelector('#tr-status');
        st.style.color = res.ok ? '#059669' : '#dc2626';
        st.textContent = res.message;
        if (res.ok) setTimeout(() => location.reload(), 900);
      };
      reader.readAsText(file);
    });

    return transferModal;
  }

  function init() {
    injectStyles();
    checkIncomingAssignment();
    renderDashboard();
    backgroundSyncHubProgress();

    const openRankBtn = document.getElementById('hub-open-ranking-btn');
    if (openRankBtn) {
      openRankBtn.addEventListener('click', () => {
        ensureRankModal().classList.add('open');
        loadRanking(false);
      });
    }
    const openBmBtn = document.getElementById('hub-open-bookmarks-btn');
    if (openBmBtn) {
      openBmBtn.addEventListener('click', () => {
        ensureBookmarksModal().classList.add('open');
        renderBookmarksList();
      });
    }
    const openTransferBtn = document.getElementById('hub-open-transfer-btn');
    if (openTransferBtn) {
      openTransferBtn.addEventListener('click', () => {
        const m = ensureTransferModal();
        m.classList.add('open');
        if (window.DopabenMotivation) {
          m.querySelector('#tr-export-box').value = window.DopabenMotivation.encodeTransferCode();
        }
      });
    }
    const openTeacherBtn = document.getElementById('hub-open-teacher-btn');
    if (openTeacherBtn) {
      openTeacherBtn.addEventListener('click', () => {
        ensureTeacherModal().classList.add('open');
        if (teacherPassword) fetchTeacherReport(false);
        else renderTeacherLogin('');
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
