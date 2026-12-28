// iPhone, Android ve web aynı görünür: sistem emojisi/yazı tipi yok, geri tuşu, koyu zeminde açık durum çubuğu.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { geri, KAPAT } from '../native/geri.js';

const oku = p => readFileSync(p, 'utf8');
const html = oku('source/game.html').replace(/base64,[A-Za-z0-9+/=]+/g, '');

test('ekranda telefonun kendi emojisi kalmaz: oyundaki her emojinin çizimi var', () => {
  const g = html.slice(html.indexOf('const GFX ='), html.indexOf('return { V, start, uri, svg }'));
  const var_ = new Set([...g.matchAll(/'([^'\n]{1,12})'(?:,|: '<)/g)].map(m => m[1].replace(/\ufe0f/g, '')));
  const kod = html.split('\n').filter(l => !/^\s*(\/\/|\/\*)/.test(l) && !/^ {4}[a-z]+: \['[^']+', '[^']+', '/.test(l)).join('\n'); // CULT satırları: tezgâh simgesi altta ayrıca sınanır
  const em = [...new Intl.Segmenter('tr').segment(kod)].map(x => x.segment).filter(x => /\p{RI}\p{RI}|\p{Emoji_Presentation}|\ufe0f/u.test(x)).map(x => x.replace(/\ufe0f/g, ''));
  assert.ok(em.length > 300);
  assert.deepEqual([...new Set(em)].filter(x => !var_.has(x) && x !== '▫'), [], 'GFX.V ya da NOTO\'ya çizimini ekleyin (▫ yalnız paylaşılan metinde)');
  const tezgah = [...html.matchAll(/\w+: \['[^']+', '[^']+', '([^']+)', '#/g)].map(m => m[1].replace(/\ufe0f/g, ''));
  assert.ok(tezgah.length > 20); assert.deepEqual(tezgah.filter(x => !var_.has(x)), []);
});

test('yazılar gömülü Nunito ile: platforma özel yazı tipi istenmez', () => {
  assert.doesNotMatch(html, /ui-rounded|SF Pro|Arial|monospace/);
  assert.match(html, /font-family: "Nunito", system-ui/);
});

// Küçük belge taklidi: [{ sec: seçiciler, dugme: seçici }]
const belge = (ogeler) => { const olay = []; const e = o => ({ style: { display: o.gizli ? 'none' : '' }, querySelector: s => o.dugme && s.split(', ').includes(o.dugme) ? { click: () => olay.push(o.dugme) } : null }); return { olay, querySelectorAll: s => ogeler.filter(o => o.sec === s).map(e), querySelector: s => s === '#home' ? { click: () => olay.push('#home') } : null }; };
const bas = o => { const d = belge(o); geri(d, () => d.olay.push('kucult')); return d.olay; };
test('Android geri tuşu: pencere, garaj, oyun, ana ekran sırası', () => {
  const OK = '#ok:not(.secim)';
  assert.match(html, /<button class="btn green secim" id="ok">Devam/, 'şehir seçimini geri tuşu onaylamaz');
  assert.deepEqual(bas([{ sec: '#splash' }, { sec: '.gar', dugme: '#gx' }, { sec: '.overlay', dugme: OK }]), [OK]);
  assert.deepEqual(bas([{ sec: '.overlay', dugme: OK }, { sec: '.overlay', dugme: '#no' }]), ['#no'], 'en üstteki pencere');
  assert.deepEqual(bas([{ sec: '.gar', dugme: '#gx' }]), ['#gx']);
  assert.deepEqual(bas([]), ['#home'], 'oyundan ana ekrana');
  assert.deepEqual(bas([{ sec: '#splash' }]), ['kucult']);
  assert.deepEqual(bas([{ sec: '.overlay' }]), ['kucult'], 'seçim bekleyen pencere (kazandın, soru) zorla kapanmaz');
  assert.deepEqual(bas([{ sec: '.overlay', dugme: OK }, { sec: '.overlay', gizli: true }]), [OK], 'gizli pencere sayılmaz');
  for (const id of KAPAT.split(', ')) assert.ok(id === '#close' || html.includes(`id="${id.slice(1).split(':')[0]}"`), id);
});

test('kabuk: dinleyiciler sayfa yüklendikten sonra kaydolur (Android erken kaydı siler)', () => {
  const k = oku('native/shim.js');
  assert.match(k, /dinle\('backButton'/); assert.equal((k.match(/App\.addListener\(/g) || []).length, 1, 'yalnız dinle() içinde');
});

test('kabuk ayarları: açık renk durum çubuğu, bildirim simgesi, sabit yazı boyutu, aynı açılış rengi', () => {
  const c = JSON.parse(oku('capacitor.config.json')), R = 'android/app/src/main/res/';
  assert.equal(c.plugins.SystemBars.style, 'DARK'); assert.equal(c.plugins.SystemBars.initialViewportFitValueHint, 'cover');
  assert.ok(existsSync(`${R}drawable/${c.plugins.LocalNotifications.smallIcon}.xml`));
  const m = oku('android/app/src/main/java/com/begimb/dolmusdolsun/MainActivity.java');
  assert.match(m, /getBridge\(\) == null\) return/); assert.match(m, /setTextZoom\(100\)/); assert.match(m, /OVER_SCROLL_NEVER/);
  // Eski WebView'da pay MainActivity'den gelir: sayfa her yerde aynı iki değişkeni kullanır
  for (const d of ['--ust', '--alt']) { assert.ok(m.includes(`'${d}'`)); assert.ok(html.includes(`${d}: env(safe-area-inset-`)); }
  assert.equal((html.match(/env\(safe-area-inset-(top|bottom)/g) || []).length, 2, 'env() yalnız :root içinde');
  assert.ok(oku(R + 'values/colors.xml').toLowerCase().includes(c.backgroundColor));
});
