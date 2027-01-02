// On every release, raise <meta name="version"> in forras/index.html and run the build there: open pages then reload themselves.
// Notifications + the page shell when offline. Live data and cameras are never cached here.
const CACHE = 'sarkifeny-12', SHELL = ['./', 'icon.png', 'manifest.json'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil((async () => {
  const c = await caches.open(CACHE); await c.addAll(SHELL);
  const html = await (await c.match('./')).text(); // the built script and styles, so the page opens offline
  await c.addAll([...html.matchAll(/assets\/[\w.-]+\.(?:js|css)/g)].map(m => m[0]));
})()); });
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('sarkifeny-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    if (u.pathname.includes('/assets/')) { const r = await c.match(e.request); if (r) return r; } // file names change with their content
    try { const r = await fetch(e.request, { cache: 'no-cache' }); if (r.ok) e.waitUntil(c.put(e.request, r.clone())); return r; }
    catch (err) { const r = await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' && await c.match('./')); if (r) return r; throw err; }
  })());
});
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch {}
  e.waitUntil(self.registration.showNotification(d.title || 'AuroraFigyelő', { body: d.body || 'Nyisd meg az oldalt.', icon: 'icon.png', badge: 'icon.png', tag: 'sarkifeny', renotify: true, lang: 'hu' }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil((async () => {
    for (const w of await self.clients.matchAll({ type: 'window', includeUncontrolled: true })) if (w.url.startsWith(self.registration.scope)) return w.focus();
    return self.clients.openWindow(self.registration.scope);
  })());
});
