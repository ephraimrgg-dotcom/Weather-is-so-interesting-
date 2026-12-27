// Offline app shell. Weather and satellite responses are never cached here.
const V='pci-v6',SHELL=['./','index.html','style.css','manifest.json','icon.svg',...'api data sounding satellite map climate app'.split(' ').map(n=>n+'.js')];
const LIB='https://cdnjs.cloudflare.com/';
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('pci-')&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=e.request.url;if(e.request.method!=='GET'||!(u.startsWith(self.location.origin)||u.startsWith(LIB)))return;
e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const copy=r.clone();caches.open(V).then(c=>c.put(e.request,copy))}return r}).catch(async()=>await caches.match(e.request)||(e.request.mode==='navigate'&&await caches.match('index.html'))||new Response('Offline',{status:503})))});
