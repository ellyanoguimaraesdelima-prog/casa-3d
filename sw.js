const N='casa-a24610ae-q2';
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(N).then(c=>c.addAll(['./','casa.js?v=a24610ae','porta.jpg','quarto/'])))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('casa-')&&x!==N).map(x=>caches.delete(x)))).then(()=>clients.claim())));
// primeiro a internet, para pegar a versao nova; sem internet, usa a guardada
addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(fetch(e.request.url,{cache:'no-cache'}).then(r=>{if(r.ok){const c=r.clone();caches.open(N).then(k=>k.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match(e.request.url.includes('/quarto/')?'quarto/':'./'))))});
