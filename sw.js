const CACHE = 'compras-v8';
const FILES = ['./','index.html','cloud.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))); self.skipWaiting(); });
// apaga só os caches antigos deste app (o mesmo domínio pode hospedar outros)
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('compras-') && k !== CACHE).map((k) => caches.delete(k))))));
// rede primeiro (recebe atualizações); sem internet, usa a cópia guardada
self.addEventListener('fetch', (e) => {
  // só os arquivos do próprio app; as chamadas ao Firebase/Google passam direto
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
