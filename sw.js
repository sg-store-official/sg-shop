/* SG STORE shop — service worker for /sg-shop/ only.
   Scope is /sg-shop/, so it never touches the main site at the domain root. */
const CACHE = 'sg-shop-v26';
const BUILD = '2026-12-21.26';
const SHELL = [
  './', './index.html', './game.html', './sell.html',
  './assets/site.css', './assets/catalog.js', './assets/order.js',
  './assets/home.js', './assets/product.js', './assets/sell.js',
  './assets/art/pubg.webp', './assets/art/freefire.webp', './assets/art/fifa.webp',
  './assets/art/pes.webp', './assets/art/growth.webp', './assets/art/sell.webp',
  './fonts/cairo-arabic.woff2', './icons/icon-192.png', './manifest.webmanifest'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'sg-skip-waiting') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf('/sg-shop/') !== 0) return;

  // cache: 'no-store' bypasses the browser's HTTP cache as well, so a copy
  // stored before a release can never be served instead of the new one.
  event.respondWith(
    fetch(req, { cache: 'no-store' })
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
  );
});
