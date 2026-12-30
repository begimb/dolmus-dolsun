// Arama motoru etiketleri: oyun sayfası, tanıtım sayfasının Türkçesi (indir.html) ve İngilizcesi (download.html), site haritası.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const KOK = 'https://begimb.github.io/dolmus-dolsun/';
const oku = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const gecici = ad => path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'dd-seo-')), ad);
const al = (h, re) => (h.match(re) || [])[1] || '';
const bas = h => ({
  baslik: al(h, /<title>([^<]*)<\/title>/), aciklama: al(h, /<meta name="description" content="([^"]*)"/),
  canonical: al(h, /<link rel="canonical" href="([^"]*)"/), dil: al(h, /<html lang="([a-z]+)"/),
  og: [...h.matchAll(/<meta property="og:([a-z_]+)" content="[^"]+"/g)].map(m => m[1]),
  hreflang: Object.fromEntries([...h.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map(m => [m[1], m[2]])),
  ld: [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1])),
});
function ortak(h, ad, adres, dil) {
  const b = bas(h);
  assert(b.baslik.length >= 15 && b.baslik.length <= 60, `${ad} başlık ${b.baslik.length}: ${b.baslik}`);
  assert(b.aciklama.length >= 70 && b.aciklama.length <= 160, `${ad} açıklama ${b.aciklama.length}`);
  assert.equal(b.canonical, adres, ad + ' canonical');
  assert.equal(b.dil, dil, ad + ' html lang');
  for (const k of ['title', 'description', 'image', 'url', 'type', 'locale', 'site_name']) assert(b.og.includes(k), `${ad} og:${k}`);
  assert(h.includes(`<meta property="og:url" content="${adres}"`), ad + ' og:url');
  assert(h.includes('name="twitter:card" content="summary_large_image"'), ad + ' twitter');
  assert.equal(b.ld.length, 1, ad + ' JSON-LD');
  const g = b.ld[0]['@graph'], oyun = g.find(x => x['@type'] === 'VideoGame'), st = g.find(x => x['@type'] === 'Organization');
  assert.equal(st.name, 'Atlas Stüdyo'); assert.equal(oyun.url, KOK); assert.equal(oyun.publisher['@id'], st['@id']);
  assert.deepEqual([oyun.name, oyun.alternateName], dil === 'tr' ? ['Dolmuş Dolsun', 'Crazy Riders'] : ['Crazy Riders', 'Dolmuş Dolsun']);
  assert(fs.existsSync(path.join(__dirname, '../www', oyun.image.replace(KOK, ''))), 'görsel dosyası var');
  // Yapısal veride puan, fiyat, indirme sayısı yazılmaz; App Store bağlantısı sayfanın gövdesindedir
  assert.doesNotMatch(JSON.stringify(b.ld), /offers|price|aggregateRating|review|interactionStatistic|downloadUrl|installUrl|apps\.apple\.com|play\.google\.com/i);
  return b;
}

test('oyun sayfası: başlık, açıklama, canonical, önizleme etiketleri ve VideoGame verisi ham HTML\'de', () => {
  const cikti = gecici('index.html');
  execFileSync('python3', ['scripts/inject_pwa.py', 'source/game.html', cikti], { cwd: path.join(__dirname, '..') });
  const h = fs.readFileSync(cikti, 'utf8');
  assert.equal(h, oku('www/index.html'), 'www/index.html güncel değil: npm run build');
  const b = ortak(h, 'oyun', KOK, 'en');
  assert.match(b.baslik, /^Crazy Riders: /); assert.match(b.aciklama, /Dolmuş Dolsun/);
  assert.equal(h.match(/<title>/g).length, 1); assert.equal(h.match(/<meta name="description"/g).length, 1);
  // Tek adres iki dili cihaza göre gösterir: dil eşleştirmesi tanıtım sayfalarındadır
  assert.deepEqual(b.hreflang, {});
  // Oyunun kendi başlığı da kısa kalmaz
  const adlar = oku('source/game.html').match(/const sayfaAdi = c => c === 'tr' \? '([^']+)' : '([^']+)';/).slice(1);
  assert.equal(adlar.length, 2); for (const a of adlar) assert(a.length >= 15 && a.length <= 60, a);
  assert.equal(adlar[1], b.baslik);
});

test('tanıtım sayfası: Türkçe ve İngilizce ayrı adreste, birbirini gösterir', () => {
  const tr = oku('www/indir.html'), en = oku('www/download.html');
  const bt = ortak(tr, 'indir', KOK + 'indir.html', 'tr'), be = ortak(en, 'download', KOK + 'download.html', 'en');
  const esler = { tr: KOK + 'indir.html', en: KOK + 'download.html', 'x-default': KOK + 'download.html' };
  assert.deepEqual(bt.hreflang, esler); assert.deepEqual(be.hreflang, esler);
  assert.notEqual(bt.aciklama, be.aciklama); assert.doesNotMatch(bt.aciklama, /Crazy Riders:/); assert.doesNotMatch(be.aciklama, /[ığşİĞŞ]/);
  for (const h of [tr, en]) assert.equal(h.match(/href="https:\/\/apps\.apple\.com\/app\/id6849507466"/g)?.length, 2, 'App Store bağlantısı');
  assert(tr.includes('data-es="download.html"') && en.includes('data-es="indir.html"'));
  assert.equal(tr.match(/<h1/g).length, 1); assert.equal(en.match(/<h1/g).length, 1);
});

test('download.html, indir.html\'den üretilir ve İngilizcedir', () => {
  const cikti = gecici('download.html');
  execFileSync('python3', ['scripts/sayfa_en.py', 'www/indir.html', cikti], { cwd: path.join(__dirname, '..') });
  const en = fs.readFileSync(cikti, 'utf8');
  assert.equal(en, oku('www/download.html'), 'www/download.html güncel değil: npm run build');
  assert.doesNotMatch(en, /data-en|data-baslik/);
  for (const x of ['<title>Crazy Riders: seat every rider by color</title>', '▶ Play in your browser', '100 levels', 'tanitim/oyun-en.jpg', 'Open the menu and tap <b>Install app</b>.', 'Get it on the App Store', 'og:locale" content="en_US"'])
    assert(en.includes(x), x);
  assert.doesNotMatch(en.slice(en.indexOf('<body')), /Tarayıcıda oyna|bölüm|-tr\.jpg|Gizlilik/);
  assert.equal(en.match(/<img /g).length, oku('www/indir.html').match(/<img /g).length);
});

test('site haritası: yalnız var olan sayfalar, tanıtım sayfasının iki dili eşleşir', () => {
  const x = oku('www/sitemap.xml');
  const adresler = [...x.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  assert.deepEqual(adresler, ['indir.html', 'download.html', '', 'destek.html', 'gizlilik.html'].map(s => KOK + s));
  for (const a of adresler) assert(fs.existsSync(path.join(__dirname, '../www', a.replace(KOK, '') || 'index.html')), a);
  assert.equal(x.match(/hreflang="tr" href="[^"]+indir\.html"/g).length, 2);
  assert.equal(x.match(/hreflang="en" href="[^"]+download\.html"/g).length, 2);
  assert.equal(x.match(/hreflang="x-default"/g).length, 2);
  assert(!fs.existsSync(path.join(__dirname, '../www/robots.txt')), 'robots.txt alt yolda geçersiz; begimb.github.io deposunda durur');
  assert(oku('www/llms.txt').includes(KOK + 'indir.html'));
});

test('destek ve gizlilik: açıklama ve canonical', () => {
  for (const s of ['destek', 'gizlilik']) {
    const b = bas(oku(`www/${s}.html`));
    assert.equal(b.canonical, `${KOK}${s}.html`); assert(b.aciklama.length >= 70 && b.aciklama.length <= 160, s + ' ' + b.aciklama.length);
  }
});

test('dil adrese bağlı: ikizi olan sayfa tarayıcı diline göre çevrilmez; İngilizce sayfa internetsiz de açılır', () => {
  const js = oku('www/sayfa.js');
  assert(js.includes('h.dataset.es') && js.includes("'download.html'"));
  assert(oku('www/sw.js').match(/const SHELL = \[[^\]]*\]/)[0].includes("'./download.html'"));
});
