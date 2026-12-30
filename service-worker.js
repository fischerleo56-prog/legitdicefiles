// Legit Dice service worker - v5: remove old cached countdown/site assets.
const CACHE_NAME = 'legit-dice-shell-v12';
const APP_SHELL = ['/', '/index.html', '/manifest.json'];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    for (const url of APP_SHELL) {
      try { await cache.add(new Request(url, { cache: 'reload' })); } catch (_) {}
    }
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('range')) return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    try {
      // CSS und JS bekommen jede Minute eine neue Adresse, damit kein Zwischenspeicher alte Dateien liefert.
      const fresh = /\.(css|js)$/.test(url.pathname)
        ? url.pathname + (url.search ? url.search + '&' : '?') + 'fresh=' + Math.floor(Date.now() / 60000)
        : request;
      const response = await fetch(fresh, { cache: 'no-store' });
      if (response && response.ok && (request.mode === 'navigate' || APP_SHELL.includes(url.pathname))) {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(request, response.clone());
      }
      return response;
    } catch (error) {
      return (await caches.match(request)) || (await caches.match('/index.html')) || Response.error();
    }
  })());
});
