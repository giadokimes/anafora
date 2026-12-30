const CACHE = 'anafora-kalamaria-v5';
const ASSETS = [
  './',
  './index.html',
  './asr-test.html',
  './stoixeia-test.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './data/odoi_kalamarias.js',
  './data/katastimata_kalamarias.js',
  './data/oximata.js',
  './data/kok_paravaseis.js',
  './data/protypa_lexiko.js',
  './data/vardies_tomeis.js'
];

self.addEventListener('install', e => {
  // Περιμένει «Ανανέωση τώρα» από τη σελίδα (SKIP_WAITING) για να ενεργοποιηθεί η νέα έκδοση
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', e => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const req = e.request;
  const isHTML = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');
  if (isHTML) {
    // Δίκτυο πρώτα για το HTML (φρέσκια έκδοση), cache αν είμαστε offline
    e.respondWith(
      fetch(req).then(r => {
        const c = r.clone();
        caches.open(CACHE).then(x => x.put(req, c));
        return r;
      }).catch(() => caches.match(req).then(m => m || caches.match('./index.html')))
    );
    return;
  }
  // Στατικά δεδομένα: cache πρώτα (offline), με ενημέρωση cache στο παρασκήνιο
  e.respondWith(
    caches.match(req).then(cached => {
      const net = fetch(req).then(r => {
        if (r && r.ok) {
          const c = r.clone();
          caches.open(CACHE).then(x => x.put(req, c));
        }
        return r;
      }).catch(() => cached);
      return cached || net;
    })
  );
});
