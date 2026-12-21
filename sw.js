/* SG STORE shop — service worker for /sg-shop/ only.
   Scope is /sg-shop/, so it never touches the main site at the domain root. */
const CACHE = 'sg-shop-v12';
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

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf('/sg-shop/') !== 0) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
  );
});
