// চাঁদা নেওয়ার মজার খেলা — অফলাইন ক্যাশ (scope: /monopoly/)
// নেটওয়ার্ক-ফার্স্ট: ডেটা থাকলে সবসময় নতুন ভার্সন, ডেটা না থাকলে ক্যাশ থেকে পেজ খুলবে।
const CACHE = 'chada-monopoly-v1';
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.add('./')).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req.mode === 'navigate' ? './' : req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req.mode === 'navigate' ? './' : req).then((hit) => hit || caches.match('./')))
  );
});
