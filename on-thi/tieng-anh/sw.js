// Giữ trang trong máy để mở được khi mất mạng
const NAME = 'on-thi-tieng-anh-v1';
const FILES = ['./', 'manifest.webmanifest', 'icon.svg', 'icon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(NAME).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

// Chỉ xóa cache cũ của trang này: các trang khác dùng chung tên miền
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('on-thi-tieng-anh') && k !== NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Mở ngay bản đã lưu, đồng thời tải bản mới cho lần sau
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(NAME).then(async (c) => {
    const key = e.request.mode === 'navigate' ? './' : e.request;
    const saved = await c.match(key);
    const fresh = fetch(e.request).then((r) => {
      if (r.ok) c.put(key, r.clone());
      return r;
    });
    if (!saved) return fresh;
    e.waitUntil(fresh.catch(() => {}));
    return saved;
  }));
});
