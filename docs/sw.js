const CACHE = 'spor-v4';
const ASSETS = ['./', './index.html', './style.css', './sprites.js', './rooms.js', './content.js', './engine.js', './atlas.png', './atlas.json', './icon.svg', './manifest.webmanifest'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).catch(() => {})); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => {
    const cl = res.clone(); caches.open(CACHE).then(c => c.put(e.request, cl)); return res;
  }).catch(() => caches.match('./index.html'))));
});
