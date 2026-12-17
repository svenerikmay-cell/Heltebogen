// Heltebogen offline. Ret V (fx v2), når du lægger en ny version op.
const V='heltebogen-v1',F=["./", "./index.html", "./manifest.webmanifest", "./icon-180.png", "./icon-512.png", "./cinzel-latin-600-normal.woff2", "./cinzel-latin-700-normal.woff2", "./alegreya-sans-latin-400-normal.woff2", "./alegreya-sans-latin-500-normal.woff2", "./alegreya-sans-latin-700-normal.woff2"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(res=>{if(res.ok&&new URL(e.request.url).origin===location.origin){const c=res.clone();caches.open(V).then(x=>x.put(e.request,c))}return res}).catch(()=>caches.match('./index.html'))))});
