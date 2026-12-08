const CACHE = 'anafora-kalamaria-v3';
const ASSETS = [
  './',
  './index.html',
  './asr-test.html',
  './stoixeia-test.html',
  './manifest.json',
  './data/odoi_kalamarias.js',
  './data/katastimata_kalamarias.js',
  './data/oximata.js',
  './data/kok_paravaseis.js',
  './data/protypa_lexiko.js',
  './data/vardies_tomeis.js'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(cached => cached || fetch(e.request))
  );
});
