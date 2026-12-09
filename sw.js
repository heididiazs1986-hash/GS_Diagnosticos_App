/* GS Diagnósticos · service worker: red primero, caché de respaldo (funciona sin conexión) */
const CACHE = 'gsd-v41';
const CORE = ['./', 'index.html', 'styles.css?v=10', 'manifest.json', 'img/icon.svg', 'img/banner.jpg', 'img/hero.jpg', 'img/applus-logo.png', 'img/gs-process-logo.png', 'img/gs-logo.png', 'img/icon-192.png','img/gsb-Diagnosticos.webp','img/gs-mark.svg',
  'js/gs-voz.js?v=1', 'js/gs-lanzador.js?v=7', 'js/util.js?v=3', 'js/db.js?v=2', 'js/catalogs.js?v=12', 'js/nits.js?v=10', 'js/lock.js?v=2', 'js/forms.js?v=12', 'js/export.js?v=12', 'js/report.js?v=8', 'js/sheets.js?v=13', 'js/vendor-docx.js?v=2', 'js/app.js?v=14', 'js/notes.js?v=1'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => { })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url), fonts = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (u.origin !== location.origin && !fonts) return;
  e.respondWith(fetch(r).then(res => { if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } return res; }).catch(() => caches.match(r).then(m => m || (r.mode === 'navigate' ? caches.match('index.html') : undefined))));
});
