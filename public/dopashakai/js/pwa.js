/* ドパシャカイ (DOPASHAKAI) PWA インストール＆ホーム画面追加ガイド */
(function () {
  if (window.DOPASHAKAI_SINGLE_FILE) return;

  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;

  // Service Worker 登録（HTTPS / localhost 環境のみ）
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
    });
  }

  let deferredPrompt = null;

  function isIosSafari() {
    const ua = navigator.userAgent || '';
    const isIos = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    return isIos && !window.navigator.standalone;
  }

  function showIosGuideModal() {
    let modal = document.getElementById('pwa-ios-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'pwa-ios-modal';
      modal.className = 'pwa-modal-backdrop';
      modal.innerHTML = `
        <div class="pwa-modal-card" role="dialog" aria-modal="true" aria-label="ホーム画面に追加する方法">
          <div class="pwa-modal-head">
            <span>📲 ホーム画面に追加（アプリ化）</span>
            <button type="button" class="pwa-modal-close" aria-label="閉じる">✕</button>
          </div>
          <ol class="pwa-ios-steps">
            <li>Safari下部（または上部）の <strong>共有ボタン（□に↑）</strong> をタップ</li>
            <li>メニューから <strong>「ホーム画面に追加」</strong> を選んで「追加」をタップ</li>
          </ol>
          <p class="pwa-ios-note">ホーム画面のアイコンから起動すると、アドレスバーなしの本物のアプリのように使えます。</p>
        </div>
      `;
      document.body.appendChild(modal);
      modal.addEventListener('click', (e) => {
        if (e.target === modal || e.target.closest('.pwa-modal-close')) {
          modal.classList.remove('open');
        }
      });
    }
    modal.classList.add('open');
  }

  function ensureInstallButton() {
    if (isStandalone) return null;
    const actions = document.querySelector('.header-actions');
    if (!actions) return null;
    let btn = document.getElementById('pwa-install-btn');
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'pwa-install-btn';
      btn.type = 'button';
      btn.className = 'pwa-install-btn';
      btn.title = 'ホーム画面に追加してアプリのように使う';
      btn.textContent = '📲 アプリ化';
      btn.addEventListener('click', async () => {
        if (deferredPrompt) {
          deferredPrompt.prompt();
          try {
            const choice = await deferredPrompt.userChoice;
            if (choice && choice.outcome === 'accepted') {
              btn.style.display = 'none';
            }
          } catch (e) {}
          deferredPrompt = null;
        } else {
          showIosGuideModal();
        }
      });
      actions.insertBefore(btn, actions.firstChild);
    }
    return btn;
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    const btn = ensureInstallButton();
    if (btn) btn.style.display = 'inline-flex';
  });

  window.addEventListener('appinstalled', () => {
    const btn = document.getElementById('pwa-install-btn');
    if (btn) btn.style.display = 'none';
  });

  window.addEventListener('DOMContentLoaded', () => {
    if (!isStandalone && isIosSafari()) {
      const btn = ensureInstallButton();
      if (btn) btn.style.display = 'inline-flex';
    }
  });

  // ===== Web Push 通知登録・同期・テスト送信 =====
  const PUSH_API = '/api/dopashakai/push';
  const APP_NAME = 'ドパシャカイ';
  const APP_URL = '/dopashakai/';
  const APP_ICON = '/icons/icon.svg';

  function urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const raw = window.atob(base64);
    const out = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }

  async function getPushConfig() {
    try {
      const res = await fetch(PUSH_API, { method: 'GET', cache: 'no-store' });
      if (!res.ok) return { configured: false, publicKey: '' };
      return await res.json();
    } catch (_) {
      return { configured: false, publicKey: '' };
    }
  }

  async function ensureSubscription(publicKey) {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) return null;
    const reg = await navigator.serviceWorker.ready;
    if (!reg || !reg.pushManager) return null;
    let sub = await reg.pushManager.getSubscription();
    if (!sub && publicKey) {
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey)
      });
    }
    return sub;
  }

  async function syncPushReminder(opts) {
    const enabled = !!(opts && opts.enabled);
    const time = (opts && opts.time) || '19:30';
    const lastDate = (opts && opts.lastDate) || '';

    if (!('Notification' in window)) {
      return { ok: false, reason: 'unsupported', message: 'このブラウザは通知に未対応です（iPhone/iPadは「ホーム画面に追加」したアプリから開いてください）' };
    }

    if (enabled) {
      let perm = Notification.permission;
      if (perm === 'default') {
        try { perm = await Notification.requestPermission(); } catch (_) {}
      }
      if (perm !== 'granted') {
        return { ok: false, reason: 'denied', message: '通知が許可されていません。ブラウザの設定から通知を「許可」にしてください。' };
      }
    }

    const cfg = await getPushConfig();
    if (!cfg.configured || !cfg.publicKey) {
      return { ok: true, webPush: false, message: enabled ? `毎日 ${time} の通知を設定しました（ローカル通知モード）` : '通知をOFFにしました' };
    }

    try {
      if (enabled) {
        const sub = await ensureSubscription(cfg.publicKey);
        if (!sub) return { ok: true, webPush: false, message: `毎日 ${time} の通知を設定しました（ローカル通知モード）` };
        const res = await fetch(PUSH_API, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'subscribe',
            subscription: sub.toJSON ? sub.toJSON() : sub,
            time,
            lastDate,
            tzOffset: new Date().getTimezoneOffset()
          })
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.ok) {
          return { ok: true, webPush: true, message: `毎日 ${time} のWeb Push通知を登録しました！` };
        }
        return { ok: true, webPush: false, message: `毎日 ${time} の通知を設定しました（サーバー同期待機中）` };
      } else {
        const reg = ('serviceWorker' in navigator) ? await navigator.serviceWorker.ready : null;
        const sub = reg && reg.pushManager ? await reg.pushManager.getSubscription() : null;
        if (sub) {
          await fetch(PUSH_API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'unsubscribe', endpoint: sub.endpoint })
          }).catch(() => {});
          await sub.unsubscribe().catch(() => {});
        }
        return { ok: true, webPush: true, message: '通知をOFFにしました' };
      }
    } catch (_) {
      return { ok: true, webPush: false, message: enabled ? `毎日 ${time} の通知を設定しました` : '通知をOFFにしました' };
    }
  }

  async function sendTestNotification(opts) {
    const time = (opts && opts.time) || '19:30';
    if (!('Notification' in window)) {
      return { ok: false, message: 'このブラウザは通知に未対応です（iPhone/iPadはホーム画面に追加したアプリから開いてください）' };
    }
    let perm = Notification.permission;
    if (perm === 'default') {
      try { perm = await Notification.requestPermission(); } catch (_) {}
    }
    if (perm !== 'granted') {
      return { ok: false, message: '通知がブロックされています。ブラウザ設定で通知を「許可」にしてください。' };
    }

    // 1. Web Push が構成済みならサーバー経由でテストPush送信を試行
    const cfg = await getPushConfig();
    if (cfg.configured && cfg.publicKey) {
      try {
        const sub = await ensureSubscription(cfg.publicKey);
        if (sub) {
          const res = await fetch(PUSH_API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'test',
              subscription: sub.toJSON ? sub.toJSON() : sub,
              time
            })
          });
          const data = await res.json().catch(() => ({}));
          if (res.ok && data.ok) {
            return { ok: true, via: 'webpush', message: '🧪 Web Pushテスト通知を送信しました！数秒以内に届きます。' };
          }
        }
      } catch (_) {}
    }

    // 2. フォールバック：Service Worker / ローカル通知で即座に表示
    const title = `🔥 ${APP_NAME}｜テスト通知`;
    const body = `通知は正常に動作しています！（設定時刻：毎日 ${time} に「今日の5問」をお知らせします）`;
    try {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.ready;
        if (reg && reg.showNotification) {
          await reg.showNotification(title, {
            body,
            icon: APP_ICON,
            badge: APP_ICON,
            tag: 'dopaben-test-notify',
            renotify: true,
            data: { url: APP_URL }
          });
          return { ok: true, via: 'local', message: '🧪 テスト通知を表示しました！（端末の通知欄をご確認ください）' };
        }
      }
      new Notification(title, { body, icon: APP_ICON });
      return { ok: true, via: 'local', message: '🧪 テスト通知を表示しました！' };
    } catch (e) {
      return { ok: false, message: 'テスト通知の表示に失敗しました。端末の通知設定をご確認ください。' };
    }
  }

  window.DopashakaiPWA = { syncPushReminder, sendTestNotification, getPushConfig };

})();
