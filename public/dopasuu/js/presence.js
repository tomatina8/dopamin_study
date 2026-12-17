/* Online presence polling removed to eliminate Cloudflare KV usage.
 * Safe no-op stub preserving all legacy global names and method signatures. */
(function () {
  const noop = function () {};
  const api = {
    init: noop,
    start: noop,
    stop: noop,
    ping: noop,
    setContext: noop,
    setPage: noop,
    getState: function () { return { online: 0, disabled: true }; },
    fetchTeacherStats: function () {
      return Promise.resolve({
        ok: false,
        error: 'disabled',
        message: 'オンライン統計はハブの「教師用モニター」に統合されました。'
      });
    }
  };
  window.DopaPresence = api;
  window.DopabunPresence = api;
  window.DopasuuPresence = api;
  window.DoparikaPresence = api;
  window.DopashakaiPresence = api;
})();
