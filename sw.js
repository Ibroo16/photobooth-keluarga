/* Photobooth Keluarga — service worker: aplikasi tetap terbuka walau internet lemah */
const VERSION = 'pbk-v27';
const SHELL = ['./', './index.html', './unduh.html', './templates.js', './looks.js', './bg.js', './gifenc.js', './stickers.js', './fonts.css', './manifest.webmanifest',
  './qrcode.js', './peerjs.min.js', './album.js', './custom.js', './wall.js', './beauty.js', './jspdf.umd.min.js',
  './fraunces-latin-600-normal.woff2', './inter-latin-400-normal.woff2', './inter-latin-600-normal.woff2',
  './inter-latin-700-normal.woff2', './caveat-latin-400-normal.woff2', './caveat-latin-700-normal.woff2',
  './bebas-neue-latin-400-normal.woff2', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;   // Drive, PeerJS, dll. tidak disentuh
  if (req.mode === 'navigate') {
    // halaman utama: ambil versi terbaru dulu, pakai cadangan bila offline
    e.respondWith(fetch(req).then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put('./index.html', copy)); return res; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(req).then(hit => {
    const net = fetch(req).then(res => { if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); } return res; }).catch(() => hit);
    return hit || net;
  }));
});
