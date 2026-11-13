// The Village: keeps photos, fonts and site files on the device after the first visit,
// so coming back is quick. Pages themselves always come fresh from the network.
const CACHE = 'village-v1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  const asset = url.pathname.startsWith('/_next/static/') || url.pathname.startsWith('/img/') || url.pathname.startsWith('/brand/') || /\.(woff2|webp|png|svg|ico)$/.test(url.pathname);
  if (!asset) return; // pages and data: straight to the network
  // files with a version in their name never change; photos refresh quietly in the background
  e.respondWith(caches.open(CACHE).then(async (cache) => {
    const hit = await cache.match(req);
    const fresh = fetch(req).then((res) => { if (res.ok) cache.put(req, res.clone()); return res; }).catch(() => hit);
    if (hit) { if (!url.pathname.startsWith('/_next/static/')) e.waitUntil(fresh); return hit; }
    return fresh;
  }));
});
