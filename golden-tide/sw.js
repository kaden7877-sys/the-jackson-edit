const V='gt-3.2',SHELL=['./','index.html','astro.js','stations.json','icon.svg','manifest.webmanifest','fonts/is.woff2','fonts/is-italic.woff2','fonts/it.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!==V+'-data').map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
 if(u.origin===location.origin){
  if(/\/fonts\//.test(u.pathname)){e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));return}
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))))}
 else if(/tidesandcurrents|weather\.gov/.test(u.host)){e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(V+'-data').then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request).then(r=>r||Response.error())))}});
