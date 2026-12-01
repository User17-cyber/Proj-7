// Precaches the whole game so it plays offline; a new build changes VERSION and replaces the cache.
const VERSION='sgp-__VERSION__',FILES=__FILES__;
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(res=>{
    // fonts and anything else fetched later get cached on first use
    if(res.ok||res.type==='opaque'){const c=res.clone();caches.open(VERSION).then(k=>k.put(e.request,c));}
    return res;
  })));
});
