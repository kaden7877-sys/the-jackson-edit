/* The Jackson Edit · offline support
   Pages: try the network first, fall back to the saved copy when offline.
   Photos, styles and scripts: use the saved copy when there is one (their URLs change when they change).
   Photos are kept at full quality, exactly as served. */
const V = 'je-2';
const CORE = ['/', '/offline', '/photos', '/colors', '/favicon.svg', '/icon-192.png', '/manifest.webmanifest'];
const MAX_IMAGES = 80;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== V + '-img').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

async function trim(cache) {
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - MAX_IMAGES; i++) await cache.delete(keys[i]);
}

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;

  if (r.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const res = await fetch(r);
        if (res.ok) { const c = await caches.open(V); c.put(r, res.clone()); }
        return res;
      } catch (_) {
        return (await caches.match(r, { ignoreSearch: true })) || (await caches.match('/offline')) || Response.error();
      }
    })());
    return;
  }

  const isImg = u.pathname.startsWith('/img/');
  if (isImg || /\.(css|js|svg|png|webmanifest|woff2?)$/.test(u.pathname)) {
    e.respondWith((async () => {
      const hit = await caches.match(r);
      if (hit) return hit;
      const res = await fetch(r);
      if (res.ok && res.type === 'basic') {
        const c = await caches.open(isImg ? V + '-img' : V);
        c.put(r, res.clone());
        if (isImg) trim(c);
      }
      return res;
    })());
  }
});
