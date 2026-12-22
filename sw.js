const C = 'l1';
self.addEventListener('install', e => { self.skipWaiting(); const here = new URL('./', location).pathname; e.waitUntil(caches.open(C).then(c => Promise.all([[here, './'], [here + 'm.bin', 'm.bin']].map(([k, u]) => fetch(u, { cache: 'no-cache' }).then(r => r.ok && c.put(k, r)))))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.includes('/a/')) { e.respondWith(caches.open(C).then(async c => (await c.match(q)) || fetch(q).then(r => { if (r.ok) c.put(q, r.clone()); return r; }))); return; }
  e.respondWith(caches.open(C).then(c => fetch(q).then(r => { if (r.ok) c.put(u.pathname, r.clone()); return r; }).catch(() => c.match(u.pathname))));
});
