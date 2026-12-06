const CACHE='spor-adventure-v20';
const CORE=['./','./index.html','./style.css','./game.js','./content.js','./assets/farmstead-title.svg','./assets/farmstead-world.svg','./legacy-index.html','./legacy-game.js','./legacy-style.css','./manifest.webmanifest','./icon.svg','./assets/processed/player/player_001.png','./assets/processed/player/player_005.png','./assets/processed/player/player_006.png','./assets/processed/player/player_007.png','./assets/processed/player/player_008.png','./assets/processed/player/player_009.png','./assets/processed/player/player_010.png','./assets/processed/outdoor_tiles/outdoor_tiles_atlas.png'];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||new URL(request.url).origin!==self.location.origin)return;
  event.respondWith((async()=>{
    const cached=await caches.match(request);
    if(cached)return cached;
    try{
      const response=await fetch(request);
      if(response.ok){
        const cache=await caches.open(CACHE);
        await cache.put(request,response.clone());
      }
      return response;
    }catch(error){
      return caches.match('./index.html');
    }
  })());
});
