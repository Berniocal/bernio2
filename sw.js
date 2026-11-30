/* Bernio 2 – independent app cache. */
const PREFIX='bernio2-pwa-';
const CACHE=PREFIX+'v13';
const BASE=new URL(self.registration.scope);
const files=['index.html','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png','icon-maskable.png','icons/qr.png','qrcode-generator.js'];
const canonical=new URL('index.html',BASE).href;
const urls=files.map(p=>new URL(p,BASE).href);
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const req=event.request,u=new URL(req.url);
  if(req.method!=='GET'||u.origin!==BASE.origin||!u.pathname.startsWith(BASE.pathname))return;
  const isIndex=u.pathname===BASE.pathname||u.pathname===new URL(canonical).pathname;
  const clean=new URL(u.pathname,BASE).href;
  if(!isIndex&&!urls.includes(clean))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const key=isIndex?canonical:clean;
    try{
      const response=await fetch(req);
      if(response.ok){await cache.put(key,response.clone());return response;}
      return (await cache.match(key))||response;
    }catch(_){return (await cache.match(key))||Response.error();}
  })());
});
