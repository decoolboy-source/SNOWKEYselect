// Service worker — Thiết bị Snowkey
// Bump CACHE_NAME whenever app.js / data.js / style.css / nasa-ui.css / icons.js / index.html change
// so returning users pick up the new version.
// Cache Storage dùng chung cả origin decoolboy-source.github.io: chỉ xóa cache của chính app này.
const CACHE_PREFIX = 'SNOWKEYselect-';
const CACHE_NAME = CACHE_PREFIX + 'v3';
const ASSETS = [
  './',
  './index.html',
  './nasa-ui.css',
  './style.css',
  './icons.js',
  './app.js',
  './data-io.js',
  './data.js',
  './manifest.json',
  './icons/icon-48.png',
  './icons/icon-96.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-512-maskable.png',
];

// Core app-logic files: always try the network first so updates are picked
// up immediately when online; fall back to cache when offline.
const NETWORK_FIRST = ['/app.js', '/data.js', '/style.css', '/nasa-ui.css', '/icons.js', '/index.html'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith(CACHE_PREFIX) && k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  const isNetworkFirst = NETWORK_FIRST.some(p => url.pathname.endsWith(p)) || url.pathname === '/' || url.pathname.endsWith('/');

  if (isNetworkFirst) {
    e.respondWith(
      fetch(e.request).then(res => {
        const copy = res.clone();
        caches.open(CACHE_NAME).then(c => c.put(e.request, copy));
        return res;
      }).catch(() => caches.match(e.request))
    );
    return;
  }

  e.respondWith(
    caches.match(e.request).then(cached => cached || fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE_NAME).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => cached))
  );
});
