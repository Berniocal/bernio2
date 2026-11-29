/* Retire only old Bernio 3 test PWA. */
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('bernio3-test-'))await caches.delete(k);await self.clients.claim();const clients=await self.clients.matchAll({type:'window'});for(const c of clients){if(c.url.startsWith(self.registration.scope))try{await c.navigate('https://bernio.cz/bernio3/');}catch(_){}}await self.registration.unregister();})()));
self.addEventListener('fetch',e=>{if(e.request.mode==='navigate'&&e.request.url.startsWith(self.registration.scope))e.respondWith(Response.redirect('https://bernio.cz/bernio3/',302));});
