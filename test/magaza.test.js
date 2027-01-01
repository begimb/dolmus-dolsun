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
test('Püskül\'ün kendi kodu ağa yalnız üç izinli uca çıkar: kimliksiz ölçüm, uzaktan ayar ve meydan okuma; başka ağ yolu yok (reklam yalnız AdMob eklentisinden)', () => {
  const IZIN = ['https://dolmus-bulut.nivo-web.workers.dev/v1/olcum', 'https://begimb.github.io/puskul/ayar.json'], ag = /fetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|importScripts/;
  for (const f of fs.readdirSync(path.join(__dirname, '../oyunlar/kilim')).filter(f => /^(motor|cizim|dukkan|karakter|bolumler|reklam)\.js$/.test(f)).concat('index.html')) assert.doesNotMatch(oku('oyunlar/kilim/' + f), ag, f);
  const o = oku('oyunlar/kilim/oyun.js'), cagri = o.match(/\bfetch\(\s*([^,)]+)/g).map(m => m.replace(/^fetch\(\s*/, ''));
  assert.deepEqual(cagri, ['OLCUM_UC', 'AYAR_UC']); assert.doesNotMatch(o, /XMLHttpRequest|sendBeacon|WebSocket|EventSource/);
  assert(o.includes(`const OLCUM_UC = '${IZIN[0]}', AYAR_UC = '${IZIN[1]}';`)); assert.equal(o.match(/credentials: 'omit', referrerPolicy: 'no-referrer'/g).length, 2, 'çerez ve geldiği adres gönderilmez');
  // meydan okuma: tek adres, çerezsiz; yalnız yayındaki oyunda açık (canlı değilse sunucuya hiç gidilmez)
  const y = oku('oyunlar/kilim/meydan.js'); assert.equal(y.match(/\bfetch\(/g).length, 1); assert.deepEqual(y.match(/https?:\/\/[^\s'"`$<]+/g), ['https://dolmus-bulut.nivo-web.workers.dev/v1']); assert.match(y, /credentials: 'omit', referrerPolicy: 'no-referrer'/); assert.match(y, /if \(!acik\) return null/); assert.match(o, /Y\.ag\('puskul', canli && !Dk\.kapali\('meydan'\)\)/);
  // oyundaki bütün adresler: iki uç, gizlilik ve destek sayfası, paylaşılan metnin sonundaki oyun sayfası (bağlantı, istek değil)
  assert.deepEqual([...new Set(o.match(/https?:\/\/[^\s'"`$<]+/g))].sort(), [...IZIN, 'https://begimb.github.io/dolmus-dolsun/destek.html?oyun=puskul', 'https://begimb.github.io/dolmus-dolsun/gizlilik.html?oyun=puskul', 'https://begimb.github.io/puskul/'].sort());
});
test('Püskül: gizlilik sayfaları, Apple gizlilik dosyası ve mağaza beyanı ölçümü aynı sözlerle anlatır; ayarlardan kapanır', () => {
  for (const f of ['www/gizlilik.html', 'oyunlar/kilim/web/gizlilik.html']) { const g = oku(f); assert.equal(g.match(/<strong>Anonim ölçüm<\/strong>/g).length, 1, f); assert.equal(g.match(/<strong>Anonymous stats<\/strong>/g).length, 1, f); assert.doesNotMatch(g, /hiçbir veri toplamaz|hiçbir veri göndermez|collects no data|sends us no data/, f); for (const x of ['hata sayısı', 'GitHub Pages', 'İlerlemeyi taşı', 'Move progress', 'never the error text', 'Puan kaydımı sil', 'Delete my scores']) assert(g.includes(x), f + ': ' + x); }
  const p = oku('oyunlar/kilim/uygulama/ios/App/App/PrivacyInfo.xcprivacy'); assert.match(p, /CollectedDataTypeProductInteraction[\s\S]*CollectedDataTypeOtherDiagnosticData[\s\S]*CollectedDataTypeUserID[\s\S]*CollectedDataTypeGameplayContent/); assert.equal(p.match(/<key>NSPrivacyCollectedDataTypeLinked<\/key>\s*<false\/>/g).length, 2); assert.match(p, /<key>NSPrivacyTracking<\/key>\s*<false\/>/);
  const m = oku('studio/magaza/puskul.md'); for (const x of ['Product Interaction', 'Other Diagnostic Data', 'App interactions', 'Diagnostics', 'local notifications', 'anonymous counters', 'review prompt']) assert(m.includes(x), 'puskul.md: ' + x); assert.doesNotMatch(m, /Data Not Collected|no network requests|collects no data|hiçbir verini toplamaz/);
  const o = oku('oyunlar/kilim/oyun.js'); assert(o.includes('id="olc"') && o.includes("olc: 'Anonim ölçüm'") && o.includes("olc: 'Anonymous stats'"));
  const d = oku('oyunlar/kilim/web/destek.html'); assert.doesNotMatch(d, /İlerleme yalnız oynadığın cihazda durur|Progress stays on the device you play on/); assert(d.includes('İlerlemeyi taşı') && d.includes('Move progress'));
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
test('reklam metinleri: gösterim basınca, hazırlık önceden (Google bilgi alabilir); iki oyun, iki dil, inceleme notu', () => {
  const g = oku('www/gizlilik.html'), w = oku('oyunlar/kilim/web/gizlilik.html'), dilim = (a, b) => g.slice(g.indexOf(`id="${a}"`), g.indexOf(`id="${b}"`));
  const TR = b => `Reklam, düğmeye bastığında hazır olsun diye ${b} itibaren önceden yüklenir; Google bu bilgileri o sırada da alabilir.`, EN = b => `From ${b} on, an ad is loaded in advance so it is ready when you tap; Google may receive this information at that point too.`;
  assert(dilim('puskul', 'simit').includes(TR('4. bölümden'))); assert(dilim('puskul-en', 'simit-en').includes(EN('level 4'))); assert(dilim('simit', 'dolmus').includes(TR('4. günden'))); assert(dilim('simit-en', 'riders-en').includes(EN('day 4')));
  assert(w.includes('4. bölümden itibaren önceden yüklenir') && w.includes('From level 4 on, an ad is loaded in advance'));
  for (const [f, b] of [['puskul', 'level'], ['simit-firini', 'day']]) assert(oku(`studio/magaza/${f}.md`).includes(`From ${b} 4 on, an ad is loaded in advance; Google may receive device data at that point, before any tap.`), f);
});
test('test reklamlı derleme mağazaya karışmaz: AAB adı ve TestFlight sonucu bunu söyler', () => {
  const y = oku('.github/workflows/kilim.yml'); assert(y.includes('../cikti/kilim-imzasiz-testreklam.aab') && y.includes('name: kilim-android-testreklam')); assert.doesNotMatch(y, /kilim-imzasiz\.aab/);
  assert.match(oku('scripts/ios.zsh'), /TEST REKLAMI, mağazaya gönderme[^\n]*DERLEME_CANLI = true[^\n]*public\/reklam\.js[^\n]*\n\s*result \/tmp\/kilim-export\.log "\$REKLAM_NOT"/);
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
test('tanıtım sayfası: iki dil, önizleme etiketleri, gerçek görseller; yalnız kendi App Store bağlantısı, TestFlight ve Play yok', () => {
  const h = oku('www/indir.html');
  for (const x of ['property="og:title"', 'property="og:image" content="https://begimb.github.io/dolmus-dolsun/tanitim/og.jpg"', 'name="twitter:card" content="summary_large_image"', 'class="dugme yesil" href="./"', 'data-sayfa="gizlilik.html"', 'data-sayfa="destek.html"', 'class="hap dil"', '100 bölüm', '100 levels']) assert(h.includes(x), x);
  assert.doesNotMatch(h, /apps\.apple\.com(?!\/app\/id6849507466")|testflight|play\.google\.com|Google Play/i);
  for (const g of [...h.matchAll(/(?:src|data-en-src)="(tanitim\/[^"]+)"/g)].map(m => m[1]).concat('tanitim/og.jpg')) { const b = fs.statSync(path.join(__dirname, '../www', g)).size; assert(b > 5000 && b < 150000, g + ' ' + b); }
  assert.equal(h.match(/data-en-src=/g).length, h.match(/<img /g).length, 'her görüntünün İngilizcesi var');
  assert.match(oku('source/game.html'), /MAXLV = 100\b/);
});

test('Püskül: ortak destek sayfası ilerlemenin taşıma koduyla taşındığını söyler; gizlilik bölümünün tarihi var', () => {
  const d = oku('www/destek.html'), g = oku('www/gizlilik.html');
  assert(d.includes('Ayarlar › İlerlemeyi taşı') && d.includes('Settings › Move progress'));
  assert.doesNotMatch(d, /<p>İlerleme telefonda durur\.|<p>Progress stays on the phone\./);
  assert(g.includes('Püskül bölümü son güncelleme: 28 Aralık 2026') && g.includes('Püskül section last updated: 28 December 2026'));
});
