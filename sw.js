// Works with no signal: answer from the cache, refresh it in the background.
importScripts('plan.js');
const CACHE = 'ripped-2';
const FILES = ['./', 'style.css', 'plan.js', 'art.js', 'app.js', 'manifest.webmanifest', 'font/archivo.woff2', 'img/icon-192.png',
  ...ORDER.map(d => `img/hero-${d}.webp`),
  ...Object.keys(EX).filter(id => !EX[id].art).flatMap(id => EX[id].hold ? [`img/${id}-a.webp`] : [`img/${id}-a.webp`, `img/${id}-b.webp`])];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'no-cache' })))));
});
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('ripped-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  const key = request.mode === 'navigate' ? './' : request;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(key);
    const fresh = fetch(request.url, { cache: 'no-cache' }).then(r => { if (r.ok) return c.put(key, r.clone()).then(() => r); return r; });
    if (hit) { e.waitUntil(fresh.catch(() => {})); return hit; }
    return fresh;
  }));
});
