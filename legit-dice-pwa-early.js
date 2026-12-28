(() => {
  window.__legitDiceInstallPrompt = null;
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    window.__legitDiceInstallPrompt = event;
    window.dispatchEvent(new Event('legit-dice-install-ready'));
  });
  window.addEventListener('appinstalled', () => { window.__legitDiceInstallPrompt = null; });
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/service-worker.js', { scope: '/', updateViaCache: 'none' })
      .then(registration => registration.update())
      .catch(error => console.warn('Legit Dice service worker:', error));
  }
})();
