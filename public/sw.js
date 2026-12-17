const CACHE_NAME = 'dopaben-allinone-v18';
const CORE_ASSETS = [
  '/',
  '/index.html',
  '/battle.html',
  '/mock-exam.html',
  '/js/motivation.js',
  '/js/hub-extras.js',
  '/js/red-sheet.js',
  '/manifest.webmanifest',
  '/icons/icon.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;
  if (url.pathname.includes('/video/') || /\.(mp4|mp3|wav)(\?|$)/i.test(url.pathname)) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then((res) => {
        if (res && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, clone)).catch(() => {});
        }
        return res;
      }).catch(() => caches.match(req).then((m) => m || caches.match('/index.html')))
    );
    return;
  }

  // JS/CSSは常に最新を反映するためネットワーク優先（オフライン時はキャッシュへフォールバック）
  if (/\.(js|css|json)(\?|$)/i.test(url.pathname)) {
    event.respondWith(
      fetch(req).then((res) => {
        if (res && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, clone)).catch(() => {});
        }
        return res;
      }).catch(() => caches.match(req))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      const fetchPromise = fetch(req).then((res) => {
        if (res && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, clone)).catch(() => {});
        }
        return res;
      }).catch(() => cached);
      return cached || fetchPromise;
    })
  );
});

// ===== Web Push 通知受信（全5教科共通） =====
self.addEventListener('push', (event) => {
  let data = {};
  if (event.data) {
    try {
      data = event.data.json();
    } catch (e) {
      data = { body: event.data.text() };
    }
  }
  const title = data.title || '🔥 ドパ勉｜今日の学習リマインダー';
  const targetUrl = data.url || '/';
  const options = {
    body: data.body || '今日の問題がまだ未実施です！今すぐ挑戦して連続記録を伸ばしましょう。',
    icon: data.icon || '/icons/icon.svg',
    badge: data.badge || '/icons/icon.svg',
    tag: data.tag || 'dopaben-daily-reminder',
    renotify: true,
    data: { url: targetUrl }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification && event.notification.data && event.notification.data.url) || '/';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      const absUrl = new URL(targetUrl, self.location.origin).href;
      for (const client of clients) {
        if (client.url === absUrl && 'focus' in client) return client.focus();
      }
      if (clients.length > 0 && 'navigate' in clients[0] && 'focus' in clients[0]) {
        return clients[0].navigate(absUrl).then(() => clients[0].focus()).catch(() => self.clients.openWindow(absUrl));
      }
      if (self.clients.openWindow) return self.clients.openWindow(absUrl);
    })
  );
});
