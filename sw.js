const C='vote-5',F=['./','compat.js?v=5','store.js?v=5','app.js?v=5','jsqr.js','polyfill.js','icon.png',...Array.from({length:18},(_,i)=>`img/m${String(i+1).padStart(2,'0')}.jpg`),...Array.from({length:11},(_,i)=>`img/e${String(i+1).padStart(2,'0')}.jpg`)];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith((e.request.mode==='navigate'?fetch(e.request).then(r=>r.ok?r:caches.match('./')).catch(()=>caches.match('./')):caches.match(e.request)).then(r=>r||fetch(e.request)))});
