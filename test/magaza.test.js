// Mağaza incelemesinde reddettiren eksikler: gizlilik/destek sayfası, uygulama içi veri silme, Apple gizlilik dosyası, dile göre izin metni.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const oku = y => fs.readFileSync(path.join(__dirname, '..', y), 'utf8');
const SAYFA = ['gizlilik', 'destek'];
test('gizlilik ve destek sayfaları iki dilde, üç oyunu da anlatır', () => {
  for (const s of SAYFA) { const h = oku(`www/${s}.html`); for (const x of ['id="tr"', 'id="en"', 'Dolmuş Dolsun', 'Crazy Riders', 'Püskül', 'Simit Fırını']) assert(h.includes(x), s + ': ' + x); }
});
test('oyunların içinden gizlilik ve destek sayfasına gidilir', () => {
  for (const f of ['source/game.html', 'oyunlar/kilim/oyun.js']) for (const s of SAYFA) assert(oku(f).includes(`https://begimb.github.io/dolmus-dolsun/${s}.html`), f + ' ' + s);
});
test('Püskül\'ün kendi kodu veri toplamıyor: ağ isteği yok (uygulamada veri yalnız AdMob eklentisinden)', () => {
  for (const f of fs.readdirSync(path.join(__dirname, '../oyunlar/kilim')).filter(f => /^(motor|cizim|oyun|dukkan|karakter|bolumler|reklam)\.js$/.test(f))) assert.doesNotMatch(oku('oyunlar/kilim/' + f), /fetch\(|XMLHttpRequest|sendBeacon|WebSocket/, f);
});
test('Püskül reklamlı: gizlilik sayfası ve mağaza cevapları bunu söyler', () => {
  const g = oku('www/gizlilik.html'), tr = g.slice(g.indexOf('id="puskul"'), g.indexOf('id="simit"')), en = g.slice(g.indexOf('id="puskul-en"'), g.indexOf('id="simit-en"'));
  assert(tr.includes('AdMob') && tr.includes('Reklam gizliliği') && !tr.includes('Reklam yoktur')); assert(en.includes('AdMob') && en.includes('Ad privacy') && !en.includes('has no ads. Your'));
  const m = oku('studio/magaza/puskul.md'); assert(m.includes('"Veri toplanmıyor" SEÇİLMEZ') && m.includes('Cihaz kimliği (AdMob)')); assert.doesNotMatch(m, /REKLAM YOK|NO ADS|no ads,|collects no data|hiçbir verini toplamaz/);
  const p = oku('studio/magaza/play.md'); assert.match(p, /\| Reklam kimliği \(AD_ID\) \| Kullanır \(AdMob\) \| Kullanır \(AdMob\) \|/); assert.match(p, /\*\*Püskül ve Simit Fırını\*\*[^\n]*veri toplanıyor ve paylaşılıyor/);
});
test('Simit Fırını reklamlı: gizlilik sayfası ve mağaza cevapları bunu söyler', () => {
  const g = oku('www/gizlilik.html'), tr = g.slice(g.indexOf('id="simit"'), g.indexOf('id="dolmus"')), en = g.slice(g.indexOf('id="simit-en"'), g.indexOf('id="riders-en"'));
  assert(tr.includes('AdMob') && tr.includes('Reklam gizliliği') && !tr.includes('Reklam yoktur')); assert(en.includes('AdMob') && en.includes('Ad privacy') && !en.includes('It has no ads'));
  const m = oku('studio/magaza/simit-firini.md'); assert(m.includes('"Veri toplanmıyor" SEÇİLMEZ') && m.includes('Cihaz kimliği (AdMob)')); assert.doesNotMatch(m, /REKLAM YOK|NO ADS|no ads,|collects no data|hiçbir verini toplamaz/);
});
test('iPhone: gizlilik dosyası pakette, izin metni iki dilde, SKAdNetwork listesi tam', () => {
  const p = oku('ios/App/App.xcodeproj/project.pbxproj'), i = oku('ios/App/App/Info.plist');
  assert.match(p, /PrivacyInfo\.xcprivacy in Resources \*\/,/);
  assert.match(oku('ios/App/App/PrivacyInfo.xcprivacy'), /CollectedDataTypeUserID[\s\S]*CollectedDataTypeGameplayContent/);
  for (const [l, x] of [['tr', 'ilgili reklamlar'], ['en', 'relevant ads']]) assert.match(oku(`ios/App/App/${l}.lproj/InfoPlist.strings`), new RegExp(`NSUserTrackingUsageDescription" = ".*${x}`));
  assert(new Set(i.match(/[a-z0-9]{10}\.skadnetwork/g)).size >= 50);
});
test('takma ad süzgeci oyunda ve sunucuda aynı liste', () => {
  const l = f => oku(f).match(/const KOTU = .*;/)[0]; assert.equal(l('source/game.html'), l('bulut/worker.js'));
});
test('Püskül yalnız iPhone', () => { assert.deepEqual([...new Set(oku('oyunlar/kilim/uygulama/ios/App/App.xcodeproj/project.pbxproj').match(/TARGETED_DEVICE_FAMILY = .*;/g))], ['TARGETED_DEVICE_FAMILY = 1;']); });
test('İngilizce sözlük: çeviride {n}/{r} kalmaz, sayı {0} ile gelir', () => {
  const h = oku('source/game.html');
  assert.doesNotMatch(h, /"[^"\n]*\{[nr]\}[^"\n]*": ?"[^"\n]*\{[nr]\}/);
  assert(h.includes('"💡 İpucu ·"'));
});
test('sanal rakip notu küçük ekranda da görünür', () => {
  const h = oku('source/game.html');
  assert(h.includes('class="note sanal">"gerçek" yazmayan rakipler sanaldır.')); assert(h.includes('.lbo .note:not(.sanal) { display: none; }'));
});
test('destek formu hesap istemez, iki dilde; gizlilik sayfası formu anlatır', () => {
  const h = oku('www/destek.html'), g = oku('www/gizlilik.html');
  assert.equal(h.match(/class="df"/g).length, 2); assert(h.includes('/v1/destek')); assert.doesNotMatch(h, /github\.com/);
  assert(g.includes('Destek formu') && g.includes('Support form'));
});
test('destek ve gizlilik: oyuna dönüş bağlantısı, dil düğmesi; ?oyun= anahtarları sunucudaki OYUNLAR ile aynı', () => {
  const js = oku('www/sayfa.js'), sunucu = oku('bulut/worker.js').match(/const OYUNLAR = \[([^\]]*)\]/)[1].match(/[a-z]+/g);
  assert.deepEqual(js.match(/^    ([a-z]+): \{ tr:/gm).map(x => x.trim().split(':')[0]), sunucu);
  for (const s of SAYFA) {
    const h = oku(`www/${s}.html`);
    for (const x of ['href="sayfa.css"', 'src="sayfa.js"', 'class="oyun oyun-git" href="./"', 'class="hap dil"', 'data-sayfa="destek.html"', 'data-sayfa="gizlilik.html"']) assert(h.includes(x), s + ': ' + x);
  }
  assert.deepEqual([...new Set(oku('www/destek.html').match(/<option value="[a-z]+"/g).map(x => x.slice(15, -1)))], sunucu);
});
test('tanıtım sayfası: iki dil, önizleme etiketleri, gerçek görseller; mağaza rozeti ya da TestFlight bağlantısı yok', () => {
  const h = oku('www/indir.html');
  for (const x of ['property="og:title"', 'property="og:image" content="https://begimb.github.io/dolmus-dolsun/tanitim/og.jpg"', 'name="twitter:card" content="summary_large_image"', 'class="dugme yesil" href="./"', 'data-sayfa="gizlilik.html"', 'data-sayfa="destek.html"', 'class="hap dil"', '100 bölüm', '100 levels']) assert(h.includes(x), x);
  assert.doesNotMatch(h, /apps\.apple\.com|testflight|play\.google\.com|App Store|Google Play/i);
  for (const g of [...h.matchAll(/(?:src|data-en-src)="(tanitim\/[^"]+)"/g)].map(m => m[1]).concat('tanitim/og.jpg')) { const b = fs.statSync(path.join(__dirname, '../www', g)).size; assert(b > 5000 && b < 150000, g + ' ' + b); }
  assert.equal(h.match(/data-en-src=/g).length, h.match(/<img /g).length, 'her görüntünün İngilizcesi var');
  assert.match(oku('source/game.html'), /MAXLV = 100\b/);
});
