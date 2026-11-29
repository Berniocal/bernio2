/* Bernio 3 test only – no other cache is touched. */
const PREFIX='bernio3-test-',CACHE=PREFIX+'v2',BASE=new URL(self.registration.scope);
const files=['index.html','core.js?v=7','lcd.js?v=1','exam.js?v=1','manifest.webmanifest','icon.svg','icon-192.svg'];
const urls=files.map(p=>new URL(p,BASE).href),canonical=urls[0];
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(urls.map(u=>new Request(u,{cache:'reload'})));await self.skipWaiting();})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith(PREFIX)&&k!==CACHE)await caches.delete(k);await self.clients.claim();})()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==BASE.origin||!u.pathname.startsWith(BASE.pathname))return;const key=(u.pathname===BASE.pathname||u.pathname===new URL(canonical).pathname)?canonical:u.href;if(!urls.includes(key))return;e.respondWith((async()=>{const c=await caches.open(CACHE);const cached=await c.match(key);if(cached)return cached;try{const res=await fetch(e.request);if(res.ok)await c.put(key,res.clone());return res;}catch(_){return Response.error();}})());});
