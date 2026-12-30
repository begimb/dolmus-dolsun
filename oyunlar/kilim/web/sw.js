// Püskül service worker: oyunu internetsiz de açar. SURUM ve DOSYALAR web.mjs tarafından doldurulur.
// Aynı adreste (begimb.github.io) başka oyunlar da var: yalnız "puskul-" ile başlayan önbelleklere dokunulur.
const SURUM = 'puskul-__SURUM__', DOSYALAR = __DOSYALAR__;
self.addEventListener('install', e => e.waitUntil(caches.open(SURUM).then(c => c.addAll(DOSYALAR.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
// Eski sürümün önbelleği silinmeden önce, ilk kurulum listesinde olmayan resimler (oyuncunun aldığı kedi görünümleri) yenisine taşınır:
// yoksa güncellemeden sonraki internetsiz açılışta seçili görünüm kaybolurdu. Ağdan yeniden indirilmez, eski kopya taşınır.
const tasi = async eski => { const y = await caches.open(SURUM), e = await caches.open(eski); for (const q of await e.keys()) if (/\/g\//.test(q.url) && !(await y.match(q))) { const k = await e.match(q); if (k) await y.put(q, k); } };
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('puskul-') && k !== SURUM).map(k => tasi(k).catch(() => {}).then(() => caches.delete(k))))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request;
  // Uzaktan ayar (ayar.json) hiç önbelleğe girmez: hep ağdan, gelmezse oyun gömülü değerleri kullanır. Tanıtım videoları parça parça okunur, onlara da karışılmaz
  if (q.method !== 'GET' || new URL(q.url).origin !== location.origin || /\/ayar\.json$|\/video\//.test(new URL(q.url).pathname)) return;
  // Sayfa: önce ağ (güncel sürüm), internet yoksa önbellek. Diğer dosyalar sürüm numaralı adresle geldiği için önce önbellek.
  if (q.mode === 'navigate') e.respondWith(fetch(q).catch(async () => (await caches.match(q, { ignoreSearch: true })) || caches.match('./index.html')));
  // İlk kurulumda inmeyen resimler (kedi görünümleri) ilk istendiğinde önbelleğe girer: sonra internetsiz de gelir.
  else e.respondWith(caches.match(q).then(v => v || fetch(q).then(r => { if (r.ok && /\/g\//.test(q.url)) { const k = r.clone(); e.waitUntil(caches.open(SURUM).then(c => c.put(q, k))); } return r; })));
});
