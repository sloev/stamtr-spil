/* SPOR service worker — makes the game installable and playable offline.
   Network-first: a fresh deploy is picked up on the next online visit; the
   cache is the fallback when offline. Bump CACHE when the asset list changes;
   tools/smoke.js checks that every module under engine/, rooms/ and audio/
   is listed. */
const CACHE = 'spor-v20';
const ASSETS = ['./', './index.html', './style.css', './sprites.js', './content.js',
  './atlas.json', './icon.svg', './manifest.webmanifest',
  './engine/actors.js', './engine/chapters.js', './engine/dialog.js', './engine/draw.js', './engine/figures.js',
  './engine/hud.js', './engine/input.js', './engine/journal.js', './engine/main.js', './engine/play.js',
  './engine/puzzles.js', './engine/save.js', './engine/scenes.js', './engine/screen.js', './engine/screens.js',
  './engine/state.js', './engine/story.js', './engine/update.js', './rooms/buildings.js', './rooms/critters.js',
  './rooms/cutaways.js', './rooms/fx.js', './rooms/housekit.js', './rooms/index.js', './rooms/interiors.js',
  './rooms/light.js', './rooms/looks.js', './rooms/outdoor.js', './rooms/pixels.js', './rooms/props.js',
  './rooms/scenery.js'];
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
