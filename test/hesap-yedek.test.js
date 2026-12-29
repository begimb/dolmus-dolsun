// Bulut kaydının hesap anahtarı (ddb_hesap) uygulamada kalıcı depoya da yedeklenir (Capacitor Preferences):
// WebView deposu temizlenirse anahtar yedekten döner, oyuncu aynı hesapla buluttaki ilerlemesine kavuşur.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const oku = y => readFileSync(y, 'utf8');
const html = oku('source/game.html');
const src = html.split('<script>').map(x => x.split('</script>')[0]).find(x => x.includes('module.exports = { COLORS'));
const mod = { exports: {} };
new Function('module', src)(mod);
const S = mod.exports.SAF;
const hesap = (c, ek = {}) => JSON.stringify({ id: `${c.repeat(8)}-${c.repeat(4)}-4${c.repeat(3)}-8${c.repeat(3)}-${c.repeat(12)}`, gizli: (c + '7').repeat(20), ...ek });
const A = hesap('a'), B = hesap('b');

test('hesap seçimi: yerel kayıt varsa o kullanılır, yedek eksik ya da farklıysa yenilenir', () => {
  assert.deepEqual(S.hesapSec(A, null), { acc: JSON.parse(A), yerele: false, yedege: true });
  assert.deepEqual(S.hesapSec(A, A), { acc: JSON.parse(A), yerele: false, yedege: false });
  assert.deepEqual(S.hesapSec(A, B), { acc: JSON.parse(A), yerele: false, yedege: false });   // yedekte başka geçerli hesap varsa ezilmez
});
test('hesap seçimi: yerel boş ya da bozuksa yedekten döner', () => {
  for (const yerel of [null, '', 'null', '{bozuk', '{"id":"x"}', '{"id":5,"gizli":"a"}', '{"id":"abc","gizli":"kisa"}']) assert.deepEqual(S.hesapSec(yerel, B), { acc: JSON.parse(B), yerele: true, yedege: false }, String(yerel));
});
test('hesap seçimi: ikisi de yoksa ya da yedek bozuksa yeni hesap açılır (acc null)', () => {
  for (const yedek of [null, undefined, '', '[]', '{"gizli":"a"}', 'x', A.replace('a7', 'A7'), A.replace('aaaa-', 'aaa<-'), JSON.stringify({ id: JSON.parse(A).id, gizli: 'x'.repeat(41) })]) assert.deepEqual(S.hesapSec(null, yedek), { acc: null, yerele: false, yedege: false }, String(yedek));
});
test('hesap seçimi: yedekten yalnız hesap no ve anahtar alınır, fazladan alan taşınmaz', () => {
  assert.deepEqual(S.hesapSec(null, hesap('c', { baska: '<img>', rol: 'x' })), { acc: JSON.parse(hesap('c')), yerele: true, yedege: false });
});
test('kabuk: yedek deposuna yalnız ddb_hesap yazılabilir', () => {
  const k = oku('native/shim.js');
  assert.match(k, /const yedekAd = key => key === 'ddb_hesap' \? Promise\.resolve\(key\) : Promise\.reject/);
  assert.equal(k.match(/Preferences\.(get|set|remove)\(/g).length, 3);                     // üç çağrı da yedekAd'dan geçer
  assert.equal(k.match(/yedekAd\(k\)\.then\(key => Preferences\./g).length, 3);
  assert.equal(oku('source/game.html').match(/\.(koy|al|sil)\(ACC/g).length, 3);            // oyun yalnız hesap anahtarını yazar
});
test('gizlilik: hesap anahtarının cihaz yedeğine girdiği iki dilde ve mağaza dosyasında yazılı', () => {
  const g = oku('www/gizlilik.html');
  assert.match(g, /telefonunun yedeğine \(iCloud ya da Google yedeği\) dahil olur/); assert.match(g, /included in your phone's backup \(iCloud or Google backup\)/);
  assert.match(oku('studio/magaza/dolmus-dolsun.md'), /cihaz yedeğine dahil olur/);
});
test('kabuk: Preferences eklentisi kurulu, iki platformda bağlı, window.ddYedek tanımlı', () => {
  assert.match(JSON.parse(oku('package.json')).dependencies['@capacitor/preferences'], /^9\./);
  assert.match(oku('ios/App/CapApp-SPM/Package.swift'), /\.package\(name: "CapacitorPreferences", path: "\.\.\/\.\.\/\.\.\/node_modules\/@capacitor\/preferences"\)[\s\S]*\.product\(name: "CapacitorPreferences", package: "CapacitorPreferences"\)/);
  assert.match(oku('android/capacitor.settings.gradle'), /include ':capacitor-preferences'\nproject\(':capacitor-preferences'\)\.projectDir = new File\('\.\.\/node_modules\/@capacitor\/preferences\/android'\)/);
  assert.match(oku('android/app/capacitor.build.gradle'), /implementation project\(':capacitor-preferences'\)/);
  assert.match(oku('native/shim.js'), /window\.ddYedek = \{/);
  assert(oku('www/native-shim.js').includes('ddYedek'), 'www/native-shim.js yeniden üretilmiş (npm run shim)');
});
test('oyun: yedek çağrı anında okunur, veri silinince yedek de silinir, gizlilik sayfası söyler', () => {
  assert.doesNotMatch(html, /^ {0,2}(const|let) \w+ = window\.ddYedek/m);   // betiğin en üst düzeyinde saklanmaz: kabuk oyun betiğinden sonra yüklenir
  assert.match(html, /k === ACC \|\| k === GECICI \|\| k === BEKLIYOR\)\.forEach\(k => localStorage\.removeItem\(k\)\);[^\n]*ddYedek[^\n]*\.sil\(ACC\)/);
  const g = oku('www/gizlilik.html');
  assert.match(g, /uygulamanın ayar deposunda da bir kopyası/); assert.match(g, /keeps a copy in its own settings storage/);
});

test('hesap seçimi: yedek okunamadıysa (hata) yedeğin üstüne yazılmaz; yalnız "yok" kesinse yazılır', () => {
  assert.deepEqual(S.hesapSec(A, null, true), { acc: JSON.parse(A), yerele: false, yedege: false });
  assert.deepEqual(S.hesapSec(null, null, true), { acc: null, yerele: false, yedege: false });
  assert.match(html, /try \{ yedek = await y\.al\(ACC\); \} catch \(e\) \{ yedekBozuk = true; \}/);
  assert.match(html, /const yedekYaz = a => \{ const y = window\.ddYedek, m = JSON\.stringify\(a\); if \(y && !yedekBozuk\)/);
});
test('gizlilik: anahtarın nerede durduğu sayfanın kalanıyla çelişmez', () => {
  const g = oku('www/gizlilik.html');
  assert.doesNotMatch(g, /Hesap numaran ve anahtarın yalnız telefonunda durur/); assert.doesNotMatch(g, /account number and key stay only on your phone/);
  assert.match(g, /Gizli anahtarın kendisi sunucumuzda durmaz/); assert.match(g, /Your secret key itself is never stored on our server/);
});

test('geçici hesap: yedek okunamayan oturumda açılan hesap, yedek sonra okununca eski hesabı ezmez; eski hesaba dönülür', () => {
  assert.deepEqual(S.hesapSec(A, B, false, true), { acc: JSON.parse(B), yerele: true, yedege: false });
  assert.deepEqual(S.hesapSec(A, null, false, true), { acc: JSON.parse(A), yerele: false, yedege: true });      // yedek kesin boş: geçici hesap kalıcı olur
  assert.deepEqual(S.hesapSec(A, B, true, true), { acc: JSON.parse(A), yerele: false, yedege: false });         // yine okunamadı: hiçbir şey yazılmaz
  assert.deepEqual(S.hesapSec(A, A, false, true), { acc: JSON.parse(A), yerele: false, yedege: false });
  assert.match(html, /setAcc\(acc, yedekBozuk\);/);                                                              // yalnız kendiliğinden açılan hesap işaretlenir
  assert.match(html, /const s = SAF\.hesapSec\(yerel, yedek, yedekBozuk, gecici, bekliyor\);/);
});

const kayit = (maxLevel, stars = {}, t = 5) => ({ t, d: { level: JSON.stringify(maxLevel), maxLevel: JSON.stringify(maxLevel), stars: JSON.stringify(stars) } });
test('geçiş: geçici hesaptan eski hesaba dönerken ilerisi korunur (eski hesap 40. bölümde, geçici 3. bölümde → 40)', () => {
  assert.equal(S.gecisSec({ maxLevel: 3, stars: { 1: 3, 2: 3 } }, kayit(40, { 1: 2 })), 'uzak');
  assert.equal(S.gecisSec({ maxLevel: 50, stars: {} }, kayit(40, { 1: 3 })), 'yerel');                     // geçici hesapta daha ileri gidilmişse yerel kalır
  assert.equal(S.gecisSec({ maxLevel: 40, stars: { 1: 1 } }, kayit(40, { 1: 3, 2: 3 })), 'uzak');          // bölüm eşitse yıldızı çok olan
  assert.equal(S.gecisSec({ maxLevel: 40, stars: { 1: 3, 2: 3 } }, kayit(40, { 1: 1 })), 'yerel');
  assert.equal(S.gecisSec({ maxLevel: 40, stars: { 1: 3 } }, kayit(40, { 1: 3 })), 'uzak');                // eşitlikte eski hesabın kaydı
  for (const bos of [null, undefined, {}, { t: 1 }, { t: 1, d: null }]) assert.equal(S.gecisSec({ maxLevel: 3, stars: {} }, bos), 'yerel');   // eski hesapta kayıt yok
  assert.equal(S.gecisSec({ maxLevel: 3, stars: {} }, { t: 1, d: { maxLevel: '-5', stars: '"x"' } }), 'yerel');   // bozuk uzak kayıt ilerleme sayılmaz
});
test('geçiş bekliyor: işaret, yedekte geçerli hesap okununca geçiş ister; yedek okunamadıysa ya da boşsa istemez', () => {
  assert.equal(S.hesapGecis(B, false, true), true);
  assert.equal(S.hesapGecis(A, false, true), true);     // yarıda kalmış geçiş: yerel zaten eski hesaba çevrilmiş, işaret duruyor
  assert.equal(S.hesapGecis(B, true, true), false);
  assert.equal(S.hesapGecis(null, false, true), false);
  assert.equal(S.hesapGecis(B, false, false), false);
});
test('oyun: geçişte eski hesabın kaydı çekilmeden yükleme açılmaz, çekilemezse hiç açılmaz; işaret geçiş bitince kalkar', () => {
  assert.match(html, /if \(hesapGecis\) \{\n\s*let rem; try \{ rem = await net\.getSave\(\); \} catch \(e\) \{ netState = 'yok'; return; \}/);
  const blok = html.slice(html.indexOf('if (hesapGecis) {'), html.indexOf('let saving = Promise.resolve();'));
  assert.doesNotMatch(blok, /putSave|saveSoon|pushScore|saveHook =/);
  assert.match(blok, /if \(SAF\.gecisSec\([^\n]*=== 'uzak'\) \{ if \(!kayitUygula\(rem\)\) \{ netState = 'yok'; return; \} gecisBitti\(\); location\.reload\(\); return; \}\n\s*gecisBitti\(\);/);
  assert.match(html, /if \(!yedekBozuk && !hesapGecis\) try \{ localStorage\.removeItem\(GECICI\); \}/);
});
test('yedek bekliyor: bilerek bağlanılan hesap yedeğe yazılamadıysa sonraki açılışta yedek yerel hesapla ezilir', () => {
  assert.deepEqual(S.hesapSec(A, B, false, false, true), { acc: JSON.parse(A), yerele: false, yedege: true });
  assert.deepEqual(S.hesapSec(A, null, false, false, true), { acc: JSON.parse(A), yerele: false, yedege: true });
  assert.deepEqual(S.hesapSec(A, A, false, false, true), { acc: JSON.parse(A), yerele: false, yedege: true });   // işaret koy() çözülünce kalkar: yeniden yazmak zararsız
  assert.deepEqual(S.hesapSec(A, B, true, false, true), { acc: JSON.parse(A), yerele: false, yedege: false });   // okunamadı: bekle
  assert.deepEqual(S.hesapSec(A, B, false, true, true), { acc: JSON.parse(A), yerele: false, yedege: true });    // bilerek seçim geçici işaretinden önce gelir
  assert.deepEqual(S.hesapSec(A, B), { acc: JSON.parse(A), yerele: false, yedege: false });                      // işaretsiz uyuşmazlık: ezilmez
  assert.match(html, /y\.koy\(ACC, m\)\)\.then\(\(\) => \{ if \(localStorage\.getItem\(ACC\) === m\) localStorage\.removeItem\(BEKLIYOR\); \}\)/);   // işaret yalnız koy() çözülünce kalkar
  assert.match(html, /if \(gecici\) \{ localStorage\.setItem\(GECICI, '1'\); localStorage\.removeItem\(BEKLIYOR\); \} else \{ localStorage\.removeItem\(GECICI\); if \(window\.ddYedek\) localStorage\.setItem\(BEKLIYOR, '1'\); \}/);
});
