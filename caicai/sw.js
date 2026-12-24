/* 離線快取：開過一次就能不靠網路使用。改版時更新 V，舊快取會自動清掉 */
const V = 'caicai-0.2.1';
const FILES = ['./', 'index.html', 'style.css', 'art.js', 'engine.js', 'import.js', 'app.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const old = (await caches.keys()).filter(n => n.startsWith('caicai-') && n !== V); await Promise.all(old.map(n => caches.delete(n))); await self.clients.claim();
  // 0.1 版的頁面不會自己換新，直接幫它重新載入（作品在離開時已存檔）
  if (old.includes('caicai-0.1.0')) for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url).catch(() => { }); // 不可 await：會和啟用互相等待而卡死
})()));
self.addEventListener('fetch', e => { if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return; e.respondWith(caches.open(V).then(c => c.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)))); });
