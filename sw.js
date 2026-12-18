/* Photobooth Keluarga — service worker: aplikasi tetap terbuka walau internet lemah */
const VERSION = 'pbk-v32';
const SHELL = ['./', './index.html', './unduh.html', './templates.js', './looks.js', './bg.js', './gifenc.js', './stickers.js', './fonts.css', './manifest.webmanifest',
  './qrcode.js', './peerjs.min.js', './album.js', './custom.js', './wall.js', './jspdf.umd.min.js',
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
  // kode aplikasi (js, css, json, html): selalu versi terbaru dulu, cadangan cache hanya bila offline.
  // Ini mencegah campuran file lama & baru sesudah pembaruan (penyebab kamera tidak muncul).
  const isCode = /\.(js|css|json|webmanifest|html)$/.test(url.pathname) && !url.pathname.includes('/seg/');
  const save = res => { if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); } return res; };
  if (isCode) { e.respondWith(fetch(req, { cache: 'no-cache' }).then(save).catch(() => caches.match(req))); return; }
  // berkas besar yang jarang berubah (font, gambar, model): cache dulu, perbarui di belakang
  e.respondWith(caches.match(req).then(hit => {
    const net = fetch(req).then(save).catch(() => hit);
    return hit || net;
  }));
});
