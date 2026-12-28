const C = 'l3', HERE = new URL('./', location).pathname;
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => Promise.all([[HERE, './'], [HERE + 'm2.bin', 'm2.bin']].map(([k, u]) => fetch(u, { cache: 'no-cache' }).then(r => r.ok && c.put(k, r)))))); });
async function old() { // only what belongs to this address, another page of the same house keeps its things
  const c = await caches.open(C); if (!(await c.keys()).some(q => q.url.endsWith('m2.bin'))) return; for (const n of await caches.keys()) if (n !== C) { const o = await caches.open(n); let left = 0; for (const q of await o.keys()) if (new URL(q.url).pathname.startsWith(HERE)) await o.delete(q); else left++; if (!left) await caches.delete(n); }
}
self.addEventListener('activate', e => e.waitUntil(self.clients.claim().then(old).catch(() => { })));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.includes('/a/')) { e.respondWith(caches.open(C).then(async c => (await c.match(q)) || fetch(q).then(r => { if (r.ok) c.put(q, r.clone()); return r; }))); return; }
  e.respondWith(caches.open(C).then(async c => { // the newest page, but with a weak signal she does not wait longer than four seconds for it
    const kept = await c.match(u.pathname), net = fetch(q).then(r => { if (r.ok) c.put(u.pathname, r.clone()); return r; }); if (!kept) return net; return Promise.race([net.then(r => r.ok ? r : kept, () => kept), new Promise(ok => setTimeout(ok, 4000, kept))]); }));
});
