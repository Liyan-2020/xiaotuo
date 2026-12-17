/* 小托词汇 · 离线缓存 */
const CACHE='xiaotuo-v33';
const ASSETS=['./','./index.html','./themes.css','./kids.css','./themes.js','./manifest.webmanifest','./icon.png','./icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS).catch(()=>{})))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{e.respondWith(caches.match(e.request).then(h=>h||fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(cl=>cl.put(e.request,c).catch(()=>{}));return r}).catch(()=>h)))});
