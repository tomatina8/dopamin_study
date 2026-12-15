/* ドパブン (DOPABUN) PWA インストール＆ホーム画面追加ガイド */
(function () {
  if (window.DOPABUN_SINGLE_FILE) return;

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
})();
