/* 小托词汇 离线缓存 */
var CACHE = 'xiaotuo-vocab-v15';
var ASSETS = ['./', './index.html', './kids.css','./themes.css','./themes.js', './manifest.webmanifest', './icon.png', './icon-512.png'];

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return Promise.all(ASSETS.map(function (u) { return c.add(u).catch(function () {}); }));
    })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k !== CACHE) { return caches.delete(k); }
        return null;
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

/* 
 * 策略：
 *  - HTML / CSS 用「网络优先，失败回缓存」：保证发新版本后小朋友下次打开就是新界面，
 *    断网时依旧能用上次的缓存（离线可用不受影响）。
 *  - 其余资源（图标、manifest）用「缓存优先」：省流量、加载快。
 */
function isShell(url) {
  return url.pathname.indexOf('index.html') >= 0 ||
         url.pathname.indexOf('kids.css') >= 0 ||
         url.pathname === '/' ||
         url.pathname.indexOf('.github.io/xiaotuo') >= 0 && url.pathname.slice(-1) === '/';
}

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') { return; }
  var url;
  try { url = new URL(e.request.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) { return; }

  if (isShell(url)) {
    e.respondWith(
      fetch(e.request).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy).catch(function () {}); });
        return res;
      }).catch(function () {
        return caches.match(e.request).then(function (h) { return h || caches.match('./index.html'); });
      })
    );
    return;
  }

  e.respondWith(
    caches.match(e.request).then(function (hit) {
      if (hit) { return hit; }
      return fetch(e.request).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy).catch(function () {}); });
        return res;
      }).catch(function () { return caches.match('./index.html'); });
    })
  );
});
