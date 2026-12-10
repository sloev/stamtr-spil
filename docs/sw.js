/* SPOR service worker — makes the game installable and playable offline.
   Network-first: a fresh deploy is picked up on the next online visit; the
   cache is the fallback when offline. Bump CACHE when the asset list changes. */
const CACHE = 'spor-v15';
const ASSETS = ['./', './index.html', './style.css', './sprites.js', './rooms.js', './content.js', './engine.js',
  './atlas.json', './icon.svg', './manifest.webmanifest'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).catch(() => {})); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(res => {
    if (res && (res.ok || res.type === 'opaque')) { const cl = res.clone(); caches.open(CACHE).then(c => c.put(e.request, cl)); }
    return res;
  }).catch(() => caches.match(e.request).then(r => r || (e.request.mode === 'navigate' ? caches.match('./index.html') : undefined))));
});
