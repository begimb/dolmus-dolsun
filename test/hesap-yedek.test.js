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
const A = '{"id":"abc123","gizli":"s3"}', B = '{"id":"zzz999","gizli":"k9"}';

test('hesap seçimi: yerel kayıt varsa o kullanılır, yedek eksik ya da farklıysa yenilenir', () => {
  assert.deepEqual(S.hesapSec(A, null), { acc: JSON.parse(A), yerele: false, yedege: true });
  assert.deepEqual(S.hesapSec(A, A), { acc: JSON.parse(A), yerele: false, yedege: false });
  assert.deepEqual(S.hesapSec(A, B), { acc: JSON.parse(A), yerele: false, yedege: true });
});
test('hesap seçimi: yerel boş ya da bozuksa yedekten döner', () => {
  for (const yerel of [null, '', 'null', '{bozuk', '{"id":"x"}', '{"id":5,"gizli":"a"}']) assert.deepEqual(S.hesapSec(yerel, B), { acc: JSON.parse(B), yerele: true, yedege: false }, String(yerel));
});
test('hesap seçimi: ikisi de yoksa ya da yedek bozuksa yeni hesap açılır (acc null)', () => {
  for (const yedek of [null, undefined, '', '[]', '{"gizli":"a"}', 'x']) assert.deepEqual(S.hesapSec(null, yedek), { acc: null, yerele: false, yedege: false }, String(yedek));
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
  assert.match(html, /k === ACC\)\.forEach\(k => localStorage\.removeItem\(k\)\);[^\n]*ddYedek[^\n]*\.sil\(ACC\)/);
  const g = oku('www/gizlilik.html');
  assert.match(g, /uygulamanın ayar deposunda da bir kopyası/); assert.match(g, /keeps a copy in its own settings storage/);
});
