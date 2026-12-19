// sw.js - Service Worker PWA
// Network-first cho HTML/JS/JSON/CSS (luôn lấy bản mới khi có mạng), cache-first cho ảnh/font/icon.
// KHÔNG bao giờ cache /sb (Supabase), /api: nếu cache các lời gọi này thì đồng bộ sẽ đọc dữ liệu cũ.
// BUMP CACHE_VERSION mỗi lần deploy (và sửa version.json cho khớp) để xoá cache cũ.
const CACHE_VERSION = '2.1.2';
const CACHE_NAME = 'cslx-pwa-' + CACHE_VERSION;
const APP_SHELL = ['/', '/index.html'];
const BYPASS = ['/sb/', '/api/', '/rest/', '/auth/', '/realtime/'];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE_NAME).then(c => Promise.all(APP_SHELL.map(u => c.add(u).catch(() => {}))))
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (e) => {
  if (e.data === 'SKIP_WAITING') self.skipWaiting();
});

const put = (req, res) => {
  if (res && res.ok && res.type === 'basic') {
    const clone = res.clone();
    caches.open(CACHE_NAME).then(c => c.put(req, clone)).catch(() => {});
  }
  return res;
};

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (BYPASS.some(p => url.pathname.startsWith(p)) || url.pathname.endsWith('.map')) return;

  const p = url.pathname;
  const dynamic = req.mode === 'navigate' || p === '/' || /\.(html|js|mjs|json|css)$/.test(p);

  if (dynamic) {
    e.respondWith(
      fetch(req, { cache: 'no-cache' }) // hỏi lại máy chủ bằng ETag: nhẹ hơn no-store
        .then(res => put(req, res))
        .catch(() => caches.match(req).then(c => c || caches.match('/index.html')))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(cached => cached || fetch(req).then(res => put(req, res)))
  );
});
