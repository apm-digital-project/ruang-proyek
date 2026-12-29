/* Service worker: berkas tampilan disimpan supaya aplikasi terbuka seketika dan tetap bisa dibaca tanpa internet.
 * Permintaan ke Google Apps Script TIDAK pernah disimpan. Naikkan VERSI setiap kali berkas tampilan diganti.
 * Halaman utama disimpan sebagai './' (bukan index.html), karena Cloudflare Pages mengalihkan alamat berakhiran .html. */
const VERSI = 'rp-1.5.0';
const BERKAS = ['./', './css/app.css?v=1.5.0', './font/inter.woff2', './vendor/jspdf.min.js', './manifest.json', './img/ikon-192.png', './img/ikon-512.png', ...['config', 'gambar', 'ikon', 'inti', 'grafik', 'alat', 'ui', 'contoh', 'hal-kerja', 'hal-uang', 'hal-jual', 'hal-atur', 'portal', 'mulai'].map(n => `./js/${n}.js?v=1.5.0`)];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSI).then(c => c.addAll(BERKAS.map(u => new Request(u, { cache: 'reload' }))))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('rp-') && x !== VERSI).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || /\/(jual|demo)(\.html)?$/.test(u.pathname)) return;
  if (e.request.mode === 'navigate' || /\/js\/config\.js$/.test(u.pathname)) { e.respondWith(fetch(e.request).then(r => { if (r.ok) { const s = r.clone(); caches.open(VERSI).then(c => c.put(e.request.mode === 'navigate' ? './' : e.request, s)); } return r; }).catch(() => caches.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true }))); return; }
  const baru = fetch(e.request).then(r => { if (r.ok) { const s = r.clone(); caches.open(VERSI).then(c => c.put(e.request, s)); } return r; });
  e.respondWith(caches.match(e.request).then(h => { if (h) { baru.catch(() => { }); return h; } return baru; }));   // tampil dari simpanan, lalu disegarkan di latar
});
