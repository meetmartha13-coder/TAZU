/* TAZU lightweight network-first service worker: keeps a recent shell available offline.
   Cloud sign-in, booking, payments, maps, and live rides still require network access. */
const CACHE_NAME = 'tazu-shell-v1';
const SHELL = ['./','./index.html','./manifest.json','./tazu-icon.svg'];
self.addEventListener('install', event => {
  event.waitUntil((async()=>{const cache=await caches.open(CACHE_NAME);await cache.addAll(SHELL);await self.skipWaiting();})());
});
self.addEventListener('activate', event => {
  event.waitUntil((async()=>{for(const key of await caches.keys())if(key!==CACHE_NAME)await caches.delete(key);await self.clients.claim();})());
});
self.addEventListener('fetch', event => {
  const req=event.request;
  if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
  if(req.mode==='navigate'){
    event.respondWith((async()=>{try{const fresh=await fetch(req);const cache=await caches.open(CACHE_NAME);cache.put('./index.html',fresh.clone());return fresh;}catch{return (await caches.match('./index.html'))||Response.error();}})());
    return;
  }
  event.respondWith((async()=>{try{const fresh=await fetch(req);if(fresh.ok){const cache=await caches.open(CACHE_NAME);cache.put(req,fresh.clone());}return fresh;}catch{return (await caches.match(req))||Response.error();}})());
});
