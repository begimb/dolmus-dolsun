// Service worker (www/sw.js): önbellekteki oyun, başka bir sayfa açılınca o sayfayla değişmemeli.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const KAYNAK = fs.readFileSync(path.join(__dirname, '../www/sw.js'), 'utf8'), KOK = 'https://x.test/dolmus-dolsun/';

function kur() {
  const depo = new Map(), dinle = {}, ag = { acik: true };
  const anahtar = k => new URL(typeof k === 'string' ? k : k.url, KOK).href;
  const onbellek = { put: async (k, v) => { depo.set(anahtar(k), v); }, addAll: async l => { for (const k of l) depo.set(anahtar(k), 'kabuk:' + k); } };
  const caches = { open: async () => onbellek, match: async (k, o) => depo.get(o && o.ignoreSearch ? anahtar(k).split('?')[0] : anahtar(k)), keys: async () => [], delete: async () => true };
  const self = { addEventListener: (ad, f) => { dinle[ad] = f; }, skipWaiting: async () => {}, clients: { claim: async () => {} } };
  const fetch = async req => { if (!ag.acik) throw new Error('ağ yok'); const govde = 'ağ:' + new URL(req.url).pathname; return { ok: true, govde, clone: () => govde }; };
  vm.runInNewContext(KAYNAK, { self, caches, fetch, location: new URL(KOK), URL, Promise });
  const git = async (yol, mode = 'navigate') => {
    let cevap; dinle.fetch({ request: { method: 'GET', url: KOK + yol, mode }, respondWith: p => { cevap = p; } });
    const r = await cevap; await new Promise(r => setTimeout(r, 5)); return r && r.govde !== undefined ? r.govde : r;
  };
  return { depo, ag, git, kurulum: () => new Promise(r => dinle.install({ waitUntil: p => p.then(r) })), oyun: () => depo.get(KOK + 'index.html') };
}

test('service worker: başka sayfaya gitmek önbellekteki oyunu değiştirmez', async () => {
  const s = kur();
  await s.git('');
  assert.equal(s.oyun(), 'ağ:/dolmus-dolsun/', 'oyun açılınca önbelleğe yazılır');
  for (const y of ['destek.html', 'gizlilik.html?oyun=puskul', 'indir.html']) { await s.git(y); assert.equal(s.oyun(), 'ağ:/dolmus-dolsun/', y + ' oyunun yerine yazıldı'); }
  await s.git('index.html?x=1'); assert.equal(s.oyun(), 'ağ:/dolmus-dolsun/index.html', 'index.html de oyunu günceller');
  s.ag.acik = false;
  assert.equal(await s.git(''), 'ağ:/dolmus-dolsun/index.html', 'internetsiz açılışta oyun gelir');
});

test('service worker: destek ve gizlilik internetsiz de açılır, bilinmeyen sayfa oyuna düşer', async () => {
  const s = kur(); await s.kurulum(); s.ag.acik = false;
  assert.equal(await s.git('destek.html?oyun=puskul'), 'kabuk:./destek.html');
  assert.equal(await s.git('gizlilik.html'), 'kabuk:./gizlilik.html');
  assert.equal(await s.git('yok.html'), 'kabuk:./index.html');
});

test('service worker: sürüm adı dd- ile başlar ve geriye düşmez', () => {
  assert(+KAYNAK.match(/const VERSION = 'dd-v(\d+)'/)[1] >= 49);
});

test('service worker: kabuk listesindeki her dosya www içinde var (biri eksikse kurulum tümden başarısız olur)', () => {
  const liste = KAYNAK.match(/const SHELL = \[([\s\S]*?)\];/)[1].match(/'\.\/[^']*'/g).map(x => x.slice(3, -1));
  for (const y of ['destek.html', 'gizlilik.html', 'indir.html', 'sayfa.css', 'sayfa.js']) assert(liste.includes(y), y);
  for (const y of liste) assert(fs.existsSync(path.join(__dirname, '../www', y || 'index.html')), y);
});

test('service worker: uzaktan ayar (ayar.json) önbelleğe girmez, hep ağdan okunur', async () => {
  const s = kur(); await s.kurulum();
  assert.equal(await s.git('ayar.json', 'cors'), undefined, 'service worker araya girmemeli');
  assert.equal(await s.git('ayar.json?x=1', 'cors'), undefined);
  assert(![...s.depo.keys()].some(k => k.includes('ayar.json')), 'ayar.json önbelleğe yazıldı');
  assert.equal(await s.git('sayfa.css', 'no-cors'), 'kabuk:./sayfa.css', 'öteki dosyalar önbellekten gelmeye devam eder');
  assert(!KAYNAK.match(/const SHELL = \[([\s\S]*?)\];/)[1].includes('ayar.json'));
});
