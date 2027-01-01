// PictoPrint Filamenti - service worker: tiene l'app in memoria per aprirla anche senza rete.
// I dati del foglio Google (script.google.com) NON passano da qui: vanno sempre in rete.
const CACHE = 'pf-v1.6';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'tipi.js', 'mobile.js', 'ble.js', 'nfc.js', 'ofd.js', 'manifest.json',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // foglio Google: sempre in rete
  // prima la rete (cosi' arrivano subito le versioni nuove), se manca la rete la copia salvata
  e.respondWith(fetch(e.request).then(r => {
    const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
