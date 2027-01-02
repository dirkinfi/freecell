// Bewaart het spel zodat het ook zonder internet werkt.
// Met internet wordt altijd eerst de nieuwste versie opgehaald; zonder internet komt hij uit de cache.
var CACHE='freecell-v17';
var FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(FILES);}));self.skipWaiting();});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));}));self.clients.claim();});
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET')return;
  e.respondWith(caches.open(CACHE).then(function(c){
    var net=fetch(e.request,{cache:'no-cache'}).then(function(r){if(r&&r.ok)c.put(e.request,r.clone());return r;});
    var timeout=new Promise(function(res){setTimeout(res,3000);});
    return Promise.race([net,timeout.then(function(){return c.match(e.request);})]).then(function(r){return r||net;})
      .catch(function(){return c.match(e.request);});
  }));
});
