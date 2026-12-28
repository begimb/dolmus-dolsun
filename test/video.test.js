// Tanıtım sayfalarındaki videolar: yalnız tıklanınca iner, altyazılıdır; uygulama paketine ve internetsiz önbelleğe girmez.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const yol = (...y) => path.join(__dirname, '..', ...y), oku = y => fs.readFileSync(yol(y), 'utf8');
const SITE = [
  { ad: 'dolmus', videolar: ['dolmus-nasil', 'dolmus-tanitim'], sayfa: 'www/indir.html', js: 'www/sayfa.js', sw: 'www/sw.js', klasor: 'site-ek' },
  { ad: 'puskul', videolar: ['puskul-nasil', 'puskul-tanitim'], sayfa: 'oyunlar/kilim/web/indir.html', js: 'oyunlar/kilim/web/sayfa.js', sw: 'oyunlar/kilim/web/sw.js', klasor: 'oyunlar/kilim/web' },
];
for (const s of SITE) {
  test(s.ad + ': tanıtım sayfasında iki video düğmesi var; video dosyası sayfayla birlikte istenmez', () => {
    const h = oku(s.sayfa), b = [...h.matchAll(/<button type="button" data-video="([\w-]+)">([\s\S]*?)<\/button>/g)];
    assert(h.includes('id="videolar"') && h.includes('href="#videolar"'), 'bölüm ve girişten bağlantı');
    assert.deepEqual(b.map(m => m[1]), s.videolar); assert.doesNotMatch(h, /<video|\.mp4/);
    for (const [, ad, ic] of b) {
      assert(ic.includes(`src="video/1/${ad}.jpg"`) && ic.includes('loading="lazy"')); assert.match(ic, /<b data-en="[^"]+">[^<]+<\/b>/);
      for (const u of ['mp4', 'jpg', 'vtt']) assert(fs.existsSync(yol(s.klasor, 'video/1', `${ad}.${u}`)), `${ad}.${u}`);
      assert(fs.statSync(yol(s.klasor, 'video/1', ad + '.mp4')).size < 8e6, ad + ' çok büyük');
      assert.match(fs.readFileSync(yol(s.klasor, 'video/1', ad + '.vtt'), 'utf8'), /^WEBVTT/);
    }
    assert(h.includes('in Turkish'), 'İngilizce sayfa ses ve altyazının Türkçe olduğunu söyler');
  });
  test(s.ad + ': düğmeye basınca video yerinde açılır, altyazısı var, öteki video durur', () => {
    const js = oku(s.js); for (const x of ['[data-video]', "createElement('video')", 'playsInline = true', "kind = 'captions'", '.pause()']) assert(js.includes(x), x);
  });
  test(s.ad + ': service worker videoya karışmaz (parça parça okuma bozulmasın, önbellek dolmasın)', () => {
    const dinle = {}, KOK = 'https://x.test/oyun/', self = { addEventListener: (ad, f) => { dinle[ad] = f; } };
    vm.runInNewContext(oku(s.sw).replace('__SURUM__', 'x').replace('__DOSYALAR__', '[]'), { self, location: new URL(KOK), URL, caches: { match: async () => 'kutu' }, fetch: async () => 'ağ' });
    const girdi = y => { let g = false; dinle.fetch({ request: { method: 'GET', url: KOK + y, mode: 'no-cors' }, respondWith: () => { g = true; } }); return g; };
    assert.equal(girdi('video/1/a.mp4'), false); assert.equal(girdi('sayfa.css'), true);
  });
}
test('dolmus: video www/ dışındadır (www uygulama paketine girer); site dalına yayın adımı ekler', () => {
  assert(!fs.existsSync(yol('www/video'))); assert.equal(JSON.parse(oku('capacitor.config.json')).webDir, 'www');
  assert.match(oku('.github/workflows/build.yml'), /cp -r www\/\. site\/\n\s+cp -r site-ek\/\. site\//);
});
test('puskul: uygulama kabuğu web/ klasörünü almaz; internetsiz kurulum listesinde video yok', () => {
  assert.doesNotMatch(oku('oyunlar/kilim/uygulama/kopyala.mjs'), /'web'|video/);
  const re = new RegExp(oku('oyunlar/kilim/web.mjs').match(/d !== 'sw\.js' && !\/(.+?)\/\.test\(d\)/)[1]);
  assert(re.test('video/1/puskul-nasil.mp4') && re.test('video/1/puskul-nasil.jpg') && !re.test('g/ilmek.webp'));
});
