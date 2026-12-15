/* ドパブン (DOPABUN) - アクティブユーザー計測クライアント & 教師用API連携 */
window.DopabunPresence = (function () {
  const API_ENDPOINT = '/api/dopabun/presence';
  const LOCAL_KEY = 'dopabun_local_presence_v1';
  const HEARTBEAT_MS = 28000;
  const LOCAL_TTL_MS = 70000;

  let sessionId = '';
  try {
    sessionId = sessionStorage.getItem('dopabun_sid') || '';
    if (!sessionId) {
      sessionId = 'u_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
      sessionStorage.setItem('dopabun_sid', sessionId);
    }
  } catch (e) {
    sessionId = 'u_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
  }

  let currentContext = { view: 'home', grade: 'none', step: 'none' };
  let hbTimer = null;
  let serverAvailable = null; // null = unknown, true = Cloudflare Functions ok, false = local fallback

  function updateLocalPresence(remove) {
    try {
      const now = Date.now();
      const raw = localStorage.getItem(LOCAL_KEY);
      const map = raw ? JSON.parse(raw) : {};
      for (const k of Object.keys(map)) {
        if (!map[k] || now - map[k].ts > LOCAL_TTL_MS) delete map[k];
      }
      if (remove) {
        delete map[sessionId];
      } else {
        map[sessionId] = {
          view: currentContext.view,
          grade: currentContext.grade,
          step: currentContext.step,
          ts: now
        };
      }
      localStorage.setItem(LOCAL_KEY, JSON.stringify(map));
    } catch (e) {}
  }

  function getLocalStats() {
    updateLocalPresence(false);
    const now = Date.now();
    const breakdown = { home: 0, g1: 0, g2: 0, g3: 0, pos: 0, other: 0 };
    let count = 0;
    try {
      const raw = localStorage.getItem(LOCAL_KEY);
      const map = raw ? JSON.parse(raw) : {};
      for (const k of Object.keys(map)) {
        const m = map[k];
        if (!m || now - m.ts > LOCAL_TTL_MS) continue;
        count += 1;
        if (m.view === 'pos') breakdown.pos += 1;
        else if (m.view === 'home') breakdown.home += 1;
        else if (m.grade === 'g1') breakdown.g1 += 1;
        else if (m.grade === 'g2') breakdown.g2 += 1;
        else if (m.grade === 'g3') breakdown.g3 += 1;
        else breakdown.other += 1;
      }
    } catch (e) {
      count = 1;
      breakdown.home = 1;
    }
    return {
      ok: true,
      mode: 'local',
      activeUsers: Math.max(1, count),
      breakdown,
      updatedAt: new Date(now).toISOString()
    };
  }

  async function sendHeartbeat() {
    updateLocalPresence(false);
    const proto = window.location.protocol;
    if (proto !== 'http:' && proto !== 'https:') {
      serverAvailable = false;
      return;
    }
    if (serverAvailable === false) return;
    try {
      const res = await fetch(API_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'heartbeat',
          sessionId,
          view: currentContext.view,
          grade: currentContext.grade,
          step: currentContext.step
        })
      });
      if (res.ok) {
        const data = await res.json();
        serverAvailable = !!(data && data.ok);
      } else {
        serverAvailable = false;
      }
    } catch (e) {
      serverAvailable = false;
    }
  }

  function sendLeave() {
    updateLocalPresence(true);
    if (window.location.protocol === 'file:' || serverAvailable === false) return;
    try {
      const payload = JSON.stringify({ action: 'leave', sessionId });
      if (navigator.sendBeacon) {
        const blob = new Blob([payload], { type: 'application/json' });
        navigator.sendBeacon(API_ENDPOINT, blob);
      }
    } catch (e) {}
  }

  function setContext(view, grade, step) {
    currentContext = {
      view: view || 'home',
      grade: grade || 'none',
      step: step || 'none'
    };
    sendHeartbeat();
  }

  async function fetchTeacherStats(password) {
    const pw = String(password || '').trim();
    if (!pw) {
      return { ok: false, error: 'empty', message: 'パスワードを入力してください。' };
    }

    // まずCloudflare Pages Functionsへ問い合わせ
    if (window.location.protocol !== 'file:') {
      try {
        const res = await fetch(API_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'stats', password: pw })
        });
        if (res.status === 401) {
          const errData = await res.json().catch(() => ({}));
          return { ok: false, error: 'unauthorized', message: errData.message || 'パスワードが正しくありません。' };
        }
        if (res.ok) {
          const data = await res.json();
          if (data && data.ok) {
            serverAvailable = true;
            return data;
          }
        }
      } catch (e) {
        // ネットワークまたはローカル静的配信時はフォールバックへ
      }
    }

    // ローカル・静的ホスティング時のフォールバック認証
    if (pw !== '19781007') {
      return { ok: false, error: 'unauthorized', message: 'パスワードが正しくありません。' };
    }
    return getLocalStats();
  }

  function start() {
    sendHeartbeat();
    if (hbTimer) clearInterval(hbTimer);
    hbTimer = setInterval(() => {
      if (document.visibilityState !== 'hidden') sendHeartbeat();
    }, HEARTBEAT_MS);

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') sendHeartbeat();
    });
    window.addEventListener('pagehide', sendLeave);
    window.addEventListener('beforeunload', sendLeave);
  }

  return {
    start,
    setContext,
    fetchTeacherStats
  };
})();
