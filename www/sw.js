// Dolmuş Dolsun service worker: oyunu internetsiz de açar.
// Aynı adreste başka oyunlar da var: yalnız kendi (dd-) önbellekleri silinir.
const VERSION = 'dd-v67';
const SHELL = ['./index.html', './manifest.webmanifest', './manifest-tr.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-192.png',
  './icons/maskable-512.png', './icons/apple-touch-icon.png', './icons/favicon-32.png', './indir.html', './download.html', './destek.html', './gizlilik.html', './sayfa.css', './sayfa.js', './fonts/nunito.woff2', './fonts/nunito-tr.woff2', './native-shim.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('dd-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (new URL(req.url).pathname.includes('/video/')) return; // tanıtım videoları: parça parça okunur, önbelleğe girmez
  if (new URL(req.url).pathname.endsWith('/ayar.json')) return; // uzaktan ayar önbelleğe girmez: hep ağdan, yoksa oyun saklı kopyayla sürer
  if (req.mode === 'navigate') {
    // Önce ağ (güncel sürüm), yoksa önbellek. Yalnız oyunun kendisi index.html'e yazılır; Destek, Gizlilik, İndir oyunun yerine geçmez
    const kok = new URL('./', location).pathname, yol = new URL(req.url).pathname, oyun = yol === kok || yol === kok + 'index.html'; // alt klasördeki sayfa (ör. /puskul/) oyun sayılmaz
    e.respondWith(fetch(req).then(r => { if (oyun && r.ok) { const c = r.clone(); caches.open(VERSION).then(x => x.put('./index.html', c)); } return r; })
      .catch(() => (oyun ? Promise.resolve() : caches.match(req, { ignoreSearch: true })).then(hit => hit || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(VERSION).then(x => x.put(req, c)); }
    return r;
  })));
});
