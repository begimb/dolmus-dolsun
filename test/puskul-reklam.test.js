// Püskül'ün ödüllü reklam kuralları: ödül yalnız izlenip kapanınca, web'de reklam yok, canlı bayrak kapalıyken gerçek birim istenmez, günlük sınır.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const { execFileSync } = require('node:child_process');
const R = require('../oyunlar/kilim/reklam.js'), Dk = require('../oyunlar/kilim/dukkan.js'), M = require('../oyunlar/kilim/motor.js'), B = require('../oyunlar/kilim/bolumler.js');
const KOK = path.join(__dirname, '..'), KLM = path.join(KOK, 'oyunlar/kilim'), UYG = path.join(KLM, 'uygulama'), oku = y => fs.readFileSync(path.join(KOK, y), 'utf8');
const an = () => new Promise(r => setTimeout(r, 0)), akit = async () => { for (let i = 0; i < 10; i++) await an(); };
const ORNEK = 'ca-app-pub-3940256099942544';

// Eklentinin sahtesi: çağrılar kaydedilir, olaylar elle tetiklenir
function sahte({ yukler = true, izin = { status: 'NOT_REQUIRED', isConsentFormAvailable: false, canRequestAds: true }, att = 'notDetermined' } = {}) {
  const A = { cagri: [], dinleyen: {}, yukler, izin, att, goster: () => Promise.resolve({}) };
  A.cagir = (is, veri) => {
    A.cagri.push([is, veri]);
    if (is === 'requestConsentInfo') return A.izin ? Promise.resolve(A.izin) : Promise.reject(new Error('ağ yok'));
    if (is === 'showConsentForm') return Promise.resolve({ ...A.izin, canRequestAds: true });
    if (is === 'trackingAuthorizationStatus') return Promise.resolve({ status: A.att });
    if (is === 'requestTrackingAuthorization') A.att = 'authorized';
    if (is === 'prepareRewardVideoAd') return A.yukler ? Promise.resolve({}) : Promise.reject(new Error('reklam yok'));
    if (is === 'showRewardVideoAd') return A.goster();
    return Promise.resolve({});
  };
  A.dinle = (olay, f) => { (A.dinleyen[olay] = A.dinleyen[olay] || []).push(f); return { remove() {} }; };
  A.olay = (olay, veri) => (A.dinleyen[olay] || []).forEach(f => f(veri));
  A.adlar = () => A.cagri.map(c => c[0]); A.say = is => A.adlar().filter(a => a === is).length; A.ilk = is => A.cagri.find(c => c[0] === is)?.[1];
  return A;
}
const kur = (A, x = {}) => R.kur({ cagir: (is, v) => A.cagir(is, v), dinle: A.dinle, platform: 'android', ...x });

test('depoda her zaman test reklamı: Google örnek birimleri, isTesting, içerik sınırı General', async () => {
  assert.equal(R.DERLEME_CANLI, false);
  assert.match(oku('oyunlar/kilim/reklam.js'), /^ {2}const DERLEME_CANLI = false;/m, 'depoya canlı bayrak girmemeli');
  const A = sahte(), r = kur(A); assert.equal(await r.baslat(), true);
  assert.deepEqual(A.ilk('initialize'), { maxAdContentRating: 'General' });
  const p = A.ilk('prepareRewardVideoAd'); assert.equal(p.isTesting, true); assert.equal(p.adId, R.AYAR.test.android.odullu); assert(p.adId.startsWith(ORNEK + '/'));
  assert(!A.adlar().some(a => /racking/.test(a)), 'Android\'de ATT yok');
  const i = sahte(), ri = kur(i, { platform: 'ios' }); await ri.baslat(); assert.equal(i.ilk('prepareRewardVideoAd').adId, R.AYAR.test.ios.odullu);
});

test('izin akışı: UMP gerekiyorsa form, iPhone\'da sonra ATT, en son başlatma', async () => {
  const A = sahte({ izin: { status: 'REQUIRED', isConsentFormAvailable: true, canRequestAds: false } }), r = kur(A, { platform: 'ios' });
  assert.equal(await r.baslat(), true);
  assert.deepEqual(A.adlar().filter(a => /onsent|racking|initialize/.test(a)), ['requestConsentInfo', 'showConsentForm', 'trackingAuthorizationStatus', 'requestTrackingAuthorization', 'trackingAuthorizationStatus', 'initialize']);
  const B2 = sahte({ att: 'denied' }); await kur(B2, { platform: 'ios' }).baslat(); assert.equal(B2.say('requestTrackingAuthorization'), 0, 'karar verilmişse yeniden sorulmaz');
});

test('izin kapalı başlar: bilgi alınamazsa ya da "reklam istenebilir" denmezse SDK başlamaz, ATT sorulmaz, reklam istenmez', async () => {
  const kotu = [null, { status: 'REQUIRED', isConsentFormAvailable: false, canRequestAds: false }, { status: 'UNKNOWN' }, { status: 'OBTAINED', canRequestAds: 'true' }, { status: 'NOT_REQUIRED', canRequestAds: undefined }];
  for (const izin of kotu) for (const platform of ['android', 'ios']) {
    const A = sahte({ izin }), r = kur(A, { platform }); assert.equal(await r.baslat(), false, JSON.stringify(izin)); assert.equal(await r.odullu(), 'yok');
    assert.deepEqual([...new Set(A.adlar())], ['requestConsentInfo'], 'izin sorgusundan başka çağrı yok: ' + JSON.stringify(izin)); assert.deepEqual(A.dinleyen, {}); assert.equal(A.say('requestConsentInfo'), izin ? 1 : 2, 'izin yoksa yeniden sorulmaz; ağ hatası basışta bir kez yeniden denenir');
  }
  // Form gösterildi ama oyuncu izin vermedi
  const F = sahte({ izin: { status: 'REQUIRED', isConsentFormAvailable: true, canRequestAds: false } }); F.cagir = (eski => (is, v) => is === 'showConsentForm' ? (F.cagri.push([is, v]), Promise.resolve({ status: 'OBTAINED', canRequestAds: false })) : eski(is, v))(F.cagir);
  const rf = kur(F, { platform: 'ios' }); assert.equal(await rf.baslat(), false); assert.deepEqual(F.adlar(), ['requestConsentInfo', 'showConsentForm']); assert.equal(await rf.odullu(), 'yok');
  // Form hata verirse de kapalı
  const H = sahte({ izin: { status: 'REQUIRED', isConsentFormAvailable: true, canRequestAds: true } }); H.cagir = (eski => (is, v) => is === 'showConsentForm' ? Promise.reject(new Error('form')) : eski(is, v))(H.cagir);
  assert.equal(await kur(H).baslat(), false); assert.equal(H.say('initialize'), 0);
  assert.doesNotMatch(oku('oyunlar/kilim/reklam.js'), /\bnpa\b/, 'izin bilinmiyorken kişiselleştirilmemiş reklam yolu yok');
});

test('ödül yalnız Rewarded olayından SONRA ve reklam KAPANINCA verilir; bir kez; sonra yenisi yüklenir', async () => {
  const A = sahte(), r = kur(A); await r.baslat(); await akit();
  let son = null; r.odullu().then(s => { son = s; }); await akit();
  assert.equal(A.say('showRewardVideoAd'), 1); assert.equal(son, null, 'gösterim çağrısı döndü diye ödül yok');
  A.olay(R.EV.odul, { type: 'coin', amount: 1 }); await akit(); assert.equal(son, null, 'reklam kapanmadan ödül yok');
  const once = A.say('prepareRewardVideoAd'); A.olay(R.EV.kapandi); await akit(); assert.equal(son, 'ok');
  assert.equal(A.say('prepareRewardVideoAd'), once + 1, 'sıradaki reklam önceden yüklenir');
  A.olay(R.EV.odul); await akit(); assert.equal(son, 'ok', 'reklam yokken gelen olay bir şey vermez');
  let iki = null; r.odullu().then(s => { iki = s; }); await akit(); A.olay(R.EV.kapandi); await akit(); assert.equal(iki, 'iptal', 'önceki reklamın ödülü sonrakine taşmaz');
});

test('yarıda kapatılırsa ödül yok ("iptal")', async () => {
  const A = sahte(), r = kur(A); await r.baslat(); await akit();
  const p = r.odullu(); await akit(); A.olay(R.EV.kapandi); assert.equal(await p, 'iptal');
  A.goster = () => Promise.reject(Object.assign(new Error('kapatıldı'), { code: 'REWARDED_AD_CANCELLED' }));
  assert.equal(await r.odullu(), 'iptal');
});

test('yüklenemezse ya da yükleme uzarsa ödül yok ("yok"), reklam gösterilmez', async () => {
  const A = sahte({ yukler: false }), r = kur(A, { bekleMs: 20 }); await r.baslat(); await akit();
  assert.equal(await r.odullu(), 'yok'); assert.equal(A.say('showRewardVideoAd'), 0);
  const Y = sahte(), ry = kur(Y, { bekleMs: 20 }); await ry.baslat(); await akit();
  const eski = Y.cagir; Y.cagir = (is, v) => is === 'prepareRewardVideoAd' ? new Promise(() => {}) : eski(is, v);
  Y.olay(R.EV.kapandi); /* yüklü reklam düştü, yenisi gelmiyor */ assert.equal(await ry.odullu(), 'yok', 'yükleme zaman aşımı'); assert.equal(Y.say('showRewardVideoAd'), 0);
});

test('gösterilemezse ya da kapanma olayı hiç gelmezse ödül yok', async () => {
  const A = sahte(), r = kur(A, { takiliMs: 80 }); await r.baslat(); await akit();
  let p = r.odullu(); await akit(); A.olay(R.EV.gosterilemedi); assert.equal(await p, 'yok');
  p = r.odullu(); await akit(); assert.equal(await p, 'yok', 'ödül olayı da kapanma da gelmedi: temizlenir, ödül yok');
  A.goster = () => Promise.reject(new Error('hazır değil')); assert.equal(await r.odullu(), 'yok');
});

test('reklam açıkken ödül verilmez; geç gelen ödül ve kapanış düşmez; kapanma hiç gelmezse çok sonra temizlenir', async () => {
  assert.match(oku('oyunlar/kilim/reklam.js'), /takiliMs = 600000/, 'temizleme süresi 10 dakika');
  const A = sahte(), r = kur(A, { takiliMs: 150 }); await r.baslat(); await akit();
  let son = null; r.odullu().then(s => { son = s; }); await akit(); await new Promise(z => setTimeout(z, 60));
  A.olay(R.EV.odul); await new Promise(z => setTimeout(z, 40)); assert.equal(son, null, 'ödül olayı geldi ama reklam hâlâ açık');
  A.olay(R.EV.kapandi); await akit(); assert.equal(son, 'ok', 'geç gelen ödül + kapanış sayılır');
  // Kapanma olayı kayboldu: ödül olayı gelmişse temizlenirken verilir
  let iki = null; const t0 = Date.now(); r.odullu().then(s => { iki = s; }); await akit(); A.olay(R.EV.odul); await akit(); assert.equal(iki, null);
  await new Promise(z => setTimeout(z, 200)); assert.equal(iki, 'ok'); assert(Date.now() - t0 >= 140, 'süre dolmadan verilmez');
});

test('aynı anda tek reklam: ikinci istek "mesgul"', async () => {
  const A = sahte(), r = kur(A); await r.baslat(); await akit();
  const p = r.odullu(); assert.equal(await r.odullu(), 'mesgul'); await akit(); A.olay(R.EV.odul); A.olay(R.EV.kapandi); assert.equal(await p, 'ok'); assert.equal(A.say('showRewardVideoAd'), 1);
});

test('reklam gizliliği: UMP isterse düğme gerekir, basınca Google formu açılır', async () => {
  const A = sahte({ izin: { status: 'OBTAINED', isConsentFormAvailable: true, canRequestAds: true, privacyOptionsRequirementStatus: 'REQUIRED' } }), r = kur(A);
  assert.equal(r.gizlilikGerek(), false, 'izin bilgisi gelmeden düğme yok'); await r.baslat(); assert.equal(r.gizlilikGerek(), true);
  assert.equal(await r.gizlilikAc(), true); assert.equal(A.say('showPrivacyOptionsForm'), 1);
  const N = sahte(), rn = kur(N); await rn.baslat(); assert.equal(rn.gizlilikGerek(), false);
  N.cagir = () => Promise.reject(new Error('form yok')); assert.equal(await rn.gizlilikAc(), false);
});

test('tarayıcıda/PWA\'da reklam nesnesi yok (düğme çizilmez); uygulamada AdMob köprüsü kullanılır', async () => {
  assert.equal(R.yerel(undefined), null); assert.equal(R.yerel({}), null);
  assert.equal(R.yerel({ Capacitor: { isNativePlatform: () => false, nativePromise: () => Promise.resolve({}) } }), null);
  assert.equal(R.yerel({ Capacitor: { isNativePlatform: () => true } }), null, 'köprü yoksa da yok');
  const cagri = [], dinle = [], P = { DEBUG: false, isNativePlatform: () => true, getPlatform: () => 'ios', nativePromise: (e, is, v) => { cagri.push([e, is, v]); return Promise.resolve(is === 'requestConsentInfo' ? { status: 'NOT_REQUIRED', canRequestAds: true } : is === 'trackingAuthorizationStatus' ? { status: 'authorized' } : {}); }, addListener: (e, o, f) => { dinle.push([e, o]); return { remove() {} }; } };
  const r = R.yerel({ Capacitor: P }); assert(r); assert.equal(await r.baslat(), true); await akit();
  assert(cagri.length > 3 && cagri.every(c => c[0] === 'AdMob')); assert.deepEqual(dinle.map(d => d[1]).sort(), [R.EV.odul, R.EV.kapandi, R.EV.gosterilemedi].sort()); assert(dinle.every(d => d[0] === 'AdMob'));
  assert.equal(cagri.find(c => c[1] === 'prepareRewardVideoAd')[2].adId, R.AYAR.test.ios.odullu);
  // Oyun her reklam düğmesini bu nesneye bağlar; geçiş reklamı ve sahte reklam yok
  const o = oku('oyunlar/kilim/oyun.js'); assert.match(o, /const Rk = window\.Reklam\?\.yerel\(window, a => rkPencere\(a\)\);/);
  for (const id of ['rkKat', 'rkDevam', 'rkAkce', 'rkGiz']) { const n = o.split(`id="${id}"`).length - 1; assert(n >= 1, id); assert.equal(o.split(`? \`<button id="${id}"`).length - 1, n, id + ' koşulsuz çizilmemeli'); }
  assert.match(o, /const rkOlur = [^\n]*?=> !!Rk && /, 'her teklif önce reklam nesnesine bakar');
  assert.match(oku('oyunlar/kilim/web.mjs'), /degis\(s, '<script src="reklam\.js"><\/script>', ''\)/, 'web sayfasına reklam.js girmez');
  for (const f of ['reklam.js', 'oyun.js']) assert.doesNotMatch(oku('oyunlar/kilim/' + f), /Interstitial|prepareBanner|showBanner|AppOpen/i, f + ': yalnız ödüllü reklam');
});

test('meydan okuma: hiçbir reklam teklifi yok, dükkânda da (herkes aynı tahtayı aynı hakla oynar)', () => {
  const o = oku('oyunlar/kilim/oyun.js'); assert.match(o, /const rkOlur = \(yer, sureBitti\) => !!Rk && !s\.mey && \(/); assert(o.includes(': Rk && !s.mey && K.b > Dk.REKLAM.ilk ?'), '"bugünkü videolar bitti" de yazmaz');
});
test('izin pencereleri: açılınca ve kapanınca oyuna haber verilir (süre durur), hata olsa da kapanır', async () => {
  const A = sahte({ izin: { status: 'REQUIRED', isConsentFormAvailable: true, canRequestAds: false } }), p = []; let coz; const eski = A.cagir;
  A.cagir = (is, v) => is === 'showConsentForm' ? new Promise(r => { coz = r; }) : is === 'requestTrackingAuthorization' ? Promise.reject(new Error('x')) : eski(is, v);
  const b = kur(A, { platform: 'ios', pencere: a => p.push(a) }).baslat(); await akit(); assert.deepEqual(p, [true], 'form açıkken');
  coz({ status: 'OBTAINED', canRequestAds: true }); assert.equal(await b, true); assert.deepEqual(p, [true, false, true, false], 'form, sonra ATT');
  const B = sahte(), q = []; await kur(B, { pencere: a => q.push(a) }).baslat(); assert.deepEqual(q, [], 'pencere yoksa oyun durmaz');
});
test('iPhone izleme penceresi: istek cevap beklemeden dönse de karar verilene kadar SDK başlamaz, süre durur', async () => {
  const A = sahte(), p = [], eski = A.cagir; A.cagir = (is, v) => is === 'requestTrackingAuthorization' ? (A.cagri.push([is, v]), Promise.resolve({})) : eski(is, v); // iOS hatası: söz hemen döner, durum hâlâ sorulmamış
  const b = kur(A, { platform: 'ios', attMs: 2, pencere: a => p.push(a) }).baslat(); await new Promise(r => setTimeout(r, 40));
  assert.equal(A.say('initialize'), 0, 'pencere açıkken SDK başladı'); assert.equal(A.say('prepareRewardVideoAd'), 0); assert.deepEqual(p, [true]); assert.equal(A.say('requestTrackingAuthorization'), 1);
  A.att = 'denied'; assert.equal(await b, true); assert.deepEqual(p, [true, false]); assert.equal(A.say('initialize'), 1);
  // Pencere hiç açılmadıysa sonsuza dek beklenmez
  const C = sahte(), ec = C.cagir; C.cagir = (is, v) => is === 'requestTrackingAuthorization' ? Promise.resolve({}) : ec(is, v);
  assert.equal(await kur(C, { platform: 'ios', attMs: 2, takiliMs: 20 }).baslat(), true);
  // Sayfaya dokunulabiliyorsa pencere yoktur: bekleme biter
  const D = new EventTarget(); globalThis.addEventListener = D.addEventListener.bind(D); globalThis.removeEventListener = D.removeEventListener.bind(D);
  const E = sahte(), ee = E.cagir; E.cagir = (is, v) => is === 'requestTrackingAuthorization' ? Promise.resolve({}) : ee(is, v);
  const x = kur(E, { platform: 'ios', attMs: 2 }).baslat(); await new Promise(r => setTimeout(r, 40)); assert.equal(E.say('initialize'), 0); D.dispatchEvent(new Event('pointerdown')); assert.equal(await x, true); delete globalThis.addEventListener; delete globalThis.removeEventListener;
});
test('izin penceresi açıkken oyun kendiliğinden sürmez: yalnız pencere kapanınca ya da oyuna dokununca', () => {
  const o = oku('oyunlar/kilim/oyun.js'), s = o.match(/const rkPencere = [^\n]*/)[0]; assert.doesNotMatch(s, /setTimeout/, 'süre emniyeti uzun okunan formda oyunu açıyordu');
  assert.match(o, /addEventListener\('pointerdown', \(\) => \{ if \(rkIzin && [^\n]*rkPencere\(false\)/);
});
test('canlı reklam iki kilitli: derleme bayrağı VE debug olmayan uygulama', () => {
  assert.equal(R.canliMi(), false); assert.equal(R.canliMi({ derleme: true, debug: false }), true); assert.equal(R.canliMi({ derleme: true, debug: true }), false);
  assert.equal(R.canliMi({ derleme: false, debug: false }), false); assert.equal(R.canliMi({ derleme: 'true' }), false, 'yalnız gerçek true');
  assert.match(oku('oyunlar/kilim/reklam.js'), /canliMi\(\{ debug: P\.DEBUG === true \}\)/);
});

test('canlı bayrak kapalıyken gerçek birim istenmez; gerçek birim yalnız canlı kurulumda', async () => {
  const YAYINCI = 'ca-app-pub-2412456517134353';
  for (const p of ['android', 'ios']) { assert.match(R.AYAR.canli[p].odullu, new RegExp(`^${YAYINCI}/\\d{10}$`), p); assert(R.AYAR.test[p].odullu.startsWith(ORNEK + '/'), p); }
  assert.notEqual(R.AYAR.canli.android.odullu, R.AYAR.canli.ios.odullu);
  for (const platform of ['android', 'ios']) {
    // Depodaki bayrakla (kapalı) ve uygulama debug olsun olmasın: yalnız Google'ın örnek birimi
    for (const debug of [true, false]) {
      const A = sahte({ att: 'authorized' }), r = kur(A, { platform, canli: R.canliMi({ debug }) }); await r.baslat(); await akit();
      const p = r.odullu(); await akit(); A.olay(R.EV.odul); A.olay(R.EV.kapandi); assert.equal(await p, 'ok'); await akit();
      const istenen = A.cagri.filter(c => c[0] === 'prepareRewardVideoAd').map(c => c[1]); assert(istenen.length >= 2);
      for (const v of istenen) { assert(v.adId.startsWith(ORNEK + '/'), `${platform} debug=${debug}: ${v.adId}`); assert.equal(v.isTesting, true); }
      assert(!JSON.stringify(A.cagri).includes(YAYINCI), 'hiçbir çağrıda gerçek kimlik yok');
    }
    // Canlı derleme + debug uygulama (ör. Xcode'dan cihaza): yine test birimi
    const D = sahte(); await kur(D, { platform, canli: R.canliMi({ derleme: true, debug: true }) }).baslat(); assert(D.ilk('prepareRewardVideoAd').adId.startsWith(ORNEK + '/'));
    // Yalnız canlı derleme + debug olmayan uygulama gerçek birimi ister
    const C = sahte(); await kur(C, { platform, canli: R.canliMi({ derleme: true, debug: false }) }).baslat();
    assert.equal(C.ilk('prepareRewardVideoAd').adId, R.AYAR.canli[platform].odullu); assert.equal(C.ilk('prepareRewardVideoAd').isTesting, false);
  }
  // Uygulamadaki kurulum (yerel): Capacitor.DEBUG ne olursa olsun depodaki kod test birimi ister
  for (const DEBUG of [true, false]) {
    const cagri = [], P = { DEBUG, isNativePlatform: () => true, getPlatform: () => 'android', addListener: () => ({}), nativePromise: (e, is, v) => { cagri.push([is, v]); return Promise.resolve(is === 'requestConsentInfo' ? { status: 'NOT_REQUIRED', canRequestAds: true } : {}); } };
    await R.yerel({ Capacitor: P }).baslat(); await akit(); assert.equal(cagri.find(c => c[0] === 'prepareRewardVideoAd')[1].adId, R.AYAR.test.android.odullu);
  }
  // Canlı kurulumda bozuk ya da örnek kimlik kabul edilmez
  assert.equal(R.koru(true), true); assert.equal(R.koru(false), true);
  for (const kotu of ['', 'TODO', ORNEK + '/5224354917', YAYINCI + '~5716989708']) assert.throws(() => R.koru(true, { canli: { ...R.AYAR.canli, ios: { odullu: kotu } } }), /ios/, kotu);
});

test('kopyala.mjs: varsayılan ve CI test reklamı; yalnız PUSKUL_ADS_LIVE=1 canlı bayrağı www kopyasına yazar', async () => {
  const K = await import('../oyunlar/kilim/uygulama/kopyala.mjs');
  assert.equal(K.canliIstendi({}), false); assert.equal(K.canliIstendi({ CI: 'true', GITHUB_ACTIONS: 'true' }), false, 'CI tek başına canlı yapmaz');
  for (const v of ['0', '', 'false', 'yes', ' 2 ']) assert.equal(K.canliIstendi({ PUSKUL_ADS_LIVE: v }), false, `"${v}"`);
  for (const v of ['1', 'true', 'TRUE', ' 1 ']) assert.equal(K.canliIstendi({ PUSKUL_ADS_LIVE: v }), true, `"${v}"`);
  assert(K.DOSYALAR.includes('reklam.js'));
  const kaynak = oku('oyunlar/kilim/reklam.js'), canli = K.canliYaz(kaynak); assert.match(canli, /^ {2}const DERLEME_CANLI = true;/m); assert.throws(() => K.canliYaz(canli), /bayrak/);
  const kimlik = await K.uygulamaKimlikleri(); assert.equal(K.canliKoru({ Reklam: R, kimlik }), true);
  assert.throws(() => K.canliKoru({ Reklam: R, kimlik: { ...kimlik, android: ORNEK + '~3347511713' } }), /uygulama kimliği/); assert.throws(() => K.canliKoru({ Reklam: R, kimlik: { ...kimlik, ios: '' } }), /uygulama kimliği/);
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'puskul-www-')), env = { ...process.env }; delete env.PUSKUL_ADS_LIVE;
  const kos = (e, hedef) => execFileSync(process.execPath, [path.join(UYG, 'kopyala.mjs'), hedef], { env: e, stdio: 'pipe' }).toString();
  assert.match(kos(env, path.join(d, 'test')), /reklam = TEST/); assert.equal(fs.readFileSync(path.join(d, 'test/reklam.js'), 'utf8'), kaynak);
  assert.match(kos({ ...env, CI: 'true', PUSKUL_ADS_LIVE: '0' }, path.join(d, 'ci')), /reklam = TEST/); assert.equal(fs.readFileSync(path.join(d, 'ci/reklam.js'), 'utf8'), kaynak);
  assert.match(fs.readFileSync(path.join(d, 'test/index.html'), 'utf8'), /<script src="reklam\.js"><\/script><script src="oyun\.js">/);
  assert.match(kos({ ...env, PUSKUL_ADS_LIVE: '1' }, path.join(d, 'canli')), /reklam = CANLI/); assert.equal(fs.readFileSync(path.join(d, 'canli/reklam.js'), 'utf8'), canli);
  // İş akışı: kilim.yml canlı bayrağı hiç vermez (push ve PR derlemeleri test reklamlı)
  assert.doesNotMatch(oku('.github/workflows/kilim.yml'), /PUSKUL_ADS_LIVE/);
});

test('yerel projeler: AdMob uygulama kimliği, AD_ID izni, ATT metni iki dilde, SKAdNetwork listesi, eklenti sürümü', () => {
  const u = 'oyunlar/kilim/uygulama/', mf = oku(u + 'android/app/src/main/AndroidManifest.xml'), ip = oku(u + 'ios/App/App/Info.plist'), px = oku(u + 'ios/App/App.xcodeproj/project.pbxproj');
  assert.match(mf, /com\.google\.android\.gms\.ads\.APPLICATION_ID"\s+android:value="@string\/admob_app_id"/); assert.match(mf, /uses-permission android:name="com\.google\.android\.gms\.permission\.AD_ID"/);
  // Uygulama kimlikleri (~) gerçek; reklam birimleri (/) değil: onlar reklam.js'te ve yalnız canlı derlemede istenir
  assert.match(oku(u + 'android/app/src/main/res/values/strings.xml'), /<string name="admob_app_id">ca-app-pub-2412456517134353~5716989708<\/string>/);
  assert.match(ip, /<key>GADApplicationIdentifier<\/key>\s*<string>ca-app-pub-2412456517134353~7726562604<\/string>/);
  assert.notEqual(ip.match(/GADApplicationIdentifier<\/key>\s*<string>([^<]+)/)[1], oku('ios/App/App/Info.plist').match(/GADApplicationIdentifier<\/key>\s*<string>([^<]+)/)[1], 'Dolmuş\'un kimliği kopyalanmamış'); assert.match(ip, /<key>NSUserTrackingUsageDescription<\/key>/);
  assert(new Set(ip.match(/[a-z0-9]{10}\.skadnetwork/g)).size >= 50); assert.deepEqual(new Set(ip.match(/[a-z0-9]{10}\.skadnetwork/g)), new Set(oku('ios/App/App/Info.plist').match(/[a-z0-9]{10}\.skadnetwork/g)));
  for (const [l, x, ad] of [['tr', 'ilgili reklamlar', 'Püskül'], ['en', 'relevant ads', 'Püskül']]) { const s = oku(`${u}ios/App/App/${l}.lproj/InfoPlist.strings`); assert.match(s, new RegExp(`NSUserTrackingUsageDescription" = ".*${x}`)); assert(s.includes(`"CFBundleDisplayName" = "${ad}"`)); }
  assert.match(px, /InfoPlist\.strings in Resources \*\/,/); assert.match(px, /path = tr\.lproj\/InfoPlist\.strings/); assert.match(px, /knownRegions = \([^)]*\btr,/);
  const pj = JSON.parse(oku(u + 'package.json')), kok = JSON.parse(oku('package.json')); assert.equal(pj.dependencies['@capacitor-community/admob'], kok.dependencies['@capacitor-community/admob']);
  assert.match(oku(u + 'android/capacitor.settings.gradle'), /':capacitor-community-admob'/); assert.match(oku(u + 'android/app/capacitor.build.gradle'), /project\(':capacitor-community-admob'\)/);
  assert.match(oku(u + 'ios/App/CapApp-SPM/Package.swift'), /CapacitorCommunityAdmob/);
});

// ---- Dükkân kuralları: ödüller ekonomiyle tutarlı ----
const GUN = 20261223, kese = (b = 10) => ({ ...Dk.bas({}), b });
test('reklam teklifi: öğretici bölümlerde (ilk 3) yok, sonra yerine göre günlük sınırla', () => {
  for (const yer of ['kat', 'devam', 'dukkan']) {
    for (const b of [1, 2, 3]) assert.equal(Dk.reklamOlur(kese(b), yer, GUN, b), false, `${yer} ${b}. bölüm`);
    assert.equal(Dk.reklamOlur(kese(4), yer, GUN, 4), true); assert.equal(Dk.reklamOlur(kese(10), yer, GUN, 2), false, 'eski öğretici bölüm yeniden oynanırken de yok');
    assert.equal(Dk.reklamOlur(kese(3), yer, GUN, 0), false, 'günün kilimi: oyuncu daha öğreticideyse yok'); assert.equal(Dk.reklamOlur(kese(4), yer, GUN, 0), true);
  }
  assert.equal(Dk.reklamOlur(kese(4), 'dukkan', GUN), true); assert.equal(Dk.reklamOlur(kese(3), 'dukkan', GUN), false);
  assert.deepEqual(Dk.REKLAM.gun, { kat: 4, devam: 4, dukkan: 3 });
});

test('dükkân videosu: 40 akçe, günde en çok 3, ertesi gün yeniden', () => {
  const K = kese(), a0 = K.ak; assert.equal(Dk.REKLAM.akce, 40); assert(Dk.REKLAM.akce <= Dk.GUC.sure, 'bir video en ucuz ikinci güçten pahalı değil');
  for (let i = 0; i < 3; i++) { assert.equal(Dk.reklamKalan(K, 'dukkan', GUN), 3 - i); assert.equal(Dk.reklamAkce(K, GUN), 40); }
  assert.equal(Dk.reklamAkce(K, GUN), 0); assert.equal(K.ak, a0 + 120); assert.equal(Dk.reklamOlur(K, 'dukkan', GUN), false);
  assert.equal(Dk.reklamOlur(K, 'kat', GUN, 9), true, 'sınırlar yerlere ayrı'); assert.equal(Dk.reklamKalan(K, 'dukkan', GUN + 1), 3); assert.equal(Dk.reklamAkce(K, GUN + 1), 40);
  const y = kese(2); assert.equal(Dk.reklamAkce(y, GUN), 0, 'öğreticide video akçesi yok'); assert.equal(y.ak, 100);
});

test('günlük video sınırı: saat geri alınınca sıfırlanmaz, ertesi gün yenilenir', () => {
  const K = kese(); for (let i = 0; i < 3; i++) Dk.reklamAkce(K, GUN);
  assert.equal(Dk.reklamKalan(K, 'dukkan', GUN - 1), 0); assert.equal(Dk.reklamAkce(K, GUN - 1), 0); assert.equal(Dk.reklamKalan(K, 'dukkan', GUN), 0, 'saat düzelince de');
  assert.equal(Dk.reklamKalan(K, 'dukkan', GUN + 1), 3);
  const U = kese(); U.rk = { g: 20301231, kat: 4, devam: 0, dukkan: 3 }; Dk.reklamKalan(U, 'dukkan', GUN); assert.equal(Dk.reklamKalan(U, 'dukkan', GUN + 1), 3, 'saati bir kez ileri giden telefonda sınır yıllarca kilitli kalmaz');
});
test('taşıma kodu: günlük video sayacı taşınır; bozuk sayaç taşınmaz, eski kod geçerli kalır; aynı telefonda eski kod sınırı sıfırlamaz', () => {
  const K = Dk.tamamla({ ...kese(), y: Object.fromEntries([...Array(9)].map((_, i) => [i + 1, 3])) }) || kese(); const eski = Dk.tasiKod(K); assert.equal(Dk.tasiCoz(eski).rk, undefined);
  K.rk = { g: GUN, kat: 1, devam: 0, dukkan: 3, x: 1 }; assert.deepEqual(Dk.tasiCoz(Dk.tasiKod(K)).rk, { g: GUN, kat: 1, devam: 0, dukkan: 3 });
  for (const rk of [{ g: GUN, kat: -1, devam: 0, dukkan: 0 }, { g: GUN, kat: 0, devam: 0, dukkan: 99 }, { g: 5, kat: 0, devam: 0, dukkan: 0 }, { g: GUN, kat: '1', devam: 0, dukkan: 0 }, [], 'x']) assert.equal(Dk.tasiSuz({ ...K, rk }).rk, undefined, JSON.stringify(rk));
  const a = { g: GUN, kat: 1, devam: 2, dukkan: 3 }; assert.deepEqual(Dk.rkBirles(a, undefined), a); assert.deepEqual(Dk.rkBirles(undefined, a), a); assert.equal(Dk.rkBirles(undefined, undefined), undefined);
  assert.deepEqual(Dk.rkBirles(a, { g: GUN, kat: 4, devam: 0, dukkan: 0 }), { g: GUN, kat: 4, devam: 2, dukkan: 3 }); assert.deepEqual(Dk.rkBirles(a, { g: GUN - 1, kat: 4, devam: 4, dukkan: 3 }), a);
  assert(oku('oyunlar/kilim/oyun.js').includes('rk: Dk.rkBirles(K.rk, Y.rk)'));
});
test('2 kat akçe: bölümün kazandırdığı kadar, bölüm başına bir kez, küçük ödülde teklif yok', () => {
  const K = kese(), s = { od: Dk.odul({ ilk: true, y: 3, kal: 9000, sn: 40, tamlar: 4, yaris: true }) }, a0 = K.ak, top = s.od.top;
  assert(top >= 80, 'ilk bitiriş, üç yıldız, yarış: ' + top); assert.equal(Dk.katOlur(K, s, GUN, 9), true); assert.equal(Dk.reklamKat(K, s, GUN, 9), top); assert.equal(K.ak, a0 + top); assert.equal(s.od.kat, top);
  assert.equal(Dk.katOlur(K, s, GUN, 9), false); assert.equal(Dk.reklamKat(K, s, GUN, 9), 0); assert.equal(K.ak, a0 + top);
  // Haftanın yedinci parçası: haftalık toplu ödül ikiye katlanmaz, yalnız o günün kilimi
  const hf = { od: Dk.odul({ gunluk: true, y: 3 }) }, gunlukTop = hf.od.top; hf.od.p.hafta = Dk.HAFTA; hf.od.top += Dk.HAFTA; assert.equal(Dk.katAk(hf), gunlukTop); assert.equal(Dk.reklamKat(kese(), hf, GUN, 0), gunlukTop);
  const tekrar = { od: Dk.odul({ ilk: false, y: 3, eski: 3 }) }; assert.equal(tekrar.od.top, 5); assert.equal(Dk.katOlur(K, tekrar, GUN, 9), false, 'yeniden oynanan bölüm reklamla akçe basmaz'); assert.equal(Dk.reklamKat(K, tekrar, GUN, 9), 0);
  assert.equal(Dk.katOlur(K, {}, GUN, 9), false); assert.equal(Dk.katOlur(K, { od: { top: 82 } }, GUN, 3), false, 'ilk 3 bölümde yok');
  for (let i = 0; i < 3; i++) assert.equal(Dk.reklamKat(K, { od: { top: 30 } }, GUN, 9), 30); assert.equal(Dk.katOlur(K, { od: { top: 30 } }, GUN, 9), false, 'günde 4');
});

test('videoyla devam: güçle aynı etki (rafta +1 yer ya da +15 sn), bölüm başına bir kez, bedava hak dururken yok', () => {
  const K = kese(), s = Dk.hazirla(M.kur(B[9], B[9].t), 10, 'elif'), yer = s.yer;
  assert.equal(Dk.reklamDevamOlur(K, s, GUN, 10), false, 'bölümün bedava hakkı (ek) dururken video teklif edilmez'); s.ek = 0;
  assert.equal(Dk.reklamDevamOlur(K, s, GUN, 10), true); assert.equal(Dk.reklamDevam(K, s, GUN, 10), true); assert.equal(s.yer, yer + 1); assert.equal(s.rk, 1);
  assert.equal(Dk.reklamDevamOlur(K, s, GUN, 10), false); assert.equal(Dk.reklamDevam(K, s, GUN, 10), false); assert.equal(s.yer, yer + 1);
  const t = Dk.hazirla(M.kur(B[9], B[9].t), 10, 'elif'); t.ek = 0; t.kal = 0; assert.equal(Dk.reklamDevam(K, t, GUN, 10, true), true); assert.equal(t.kal, 15000); assert.equal(t.yer, yer, 'süre bittiyse raf değişmez');
  const dolu = Dk.hazirla(M.kur(B[9], B[9].t), 10, 'elif'); dolu.ek = 0; dolu.yer = 6; assert.equal(Dk.reklamDevamOlur(K, dolu, GUN, 10), false, 'raf en çok 6 yer'); assert.equal(Dk.reklamDevamOlur(K, dolu, GUN, 10, true), true);
  assert.equal(M.kopya(s).rk, 1, 'geri alma hakkı sıfırlamaz');
  const ogr = Dk.hazirla(M.kur(B[1], B[1].t), 2, 'elif'); ogr.ek = 0; assert.equal(Dk.reklamDevamOlur(kese(2), ogr, GUN, 2), false);
  for (let i = 0; i < 2; i++) { const u = { ek: 0, yer: 3, a: {} }; assert.equal(Dk.reklamDevam(K, u, GUN, 10), true); } assert.equal(Dk.reklamDevamOlur(K, { ek: 0, yer: 3, a: {} }, GUN, 10), false, 'günde 4');
  // Bedava devam yalnız ilk 10 bölümde (Can'da 25) ve haftanın kiliminde: sonrasında ilk kayıpta da video seçeneği vardır; güç gibi yıldız hakkını (ek) harcar
  const K2 = kese(30), on1 = Dk.hazirla(M.kur(B[10], B[10].t), 11, 'elif'); assert.equal(on1.ek, 1); assert.equal(Dk.devamBedava(on1, 11), false); assert.equal(Dk.reklamDevamOlur(K2, on1, GUN, 11), true);
  assert.equal(Dk.reklamDevam(K2, on1, GUN, 11), true); assert.equal(on1.ek, 0); assert.equal(M.yildiz(on1), 1);
  const cn = Dk.hazirla(M.kur(B[10], B[10].t), 11, 'can'); assert.equal(Dk.reklamDevamOlur(K2, cn, GUN, 11), false, 'Can: 25. bölüme kadar ilk devam bedava');
  const hk = Dk.hazirla(M.kur(B[10], B[10].t), 0, 'elif'); assert.equal(Dk.reklamDevamOlur(K2, hk, GUN, 0), false, 'haftanın kiliminde ilk devam bedava'); hk.ek = 0; assert.equal(Dk.reklamDevamOlur(K2, hk, GUN, 0), true);
  // Süre ödülü güçle aynı: Damla'da 22 saniye
  const dm = Dk.hazirla(M.kur(B[10], B[10].t), 11, 'damla'); dm.kal = 0; assert.equal(Dk.reklamDevam(K2, dm, GUN, 11, true), true); assert.equal(dm.kal, Dk.sureEk(dm) * 1000); assert.equal(dm.kal, 22000);
});

test('vaat = verilen: videoyla devam yalnız gerçekten oyunu sürdürecekse teklif edilir', () => {
  const K = kese(), mak = (r, n, id, x = {}) => ({ r, n, id, ...x }), kur0 = () => { const s = M.kur(B[9], B[9].t); s.ek = 0; s.raf = []; s.a = { ...s.a }; delete s.a.kedi; return s; };
  // Raf dolu, sığmayan makara: bir yer açılınca gider → teklif var
  const a = kur0(); a.d.fill(9); a.raf = Array.from({ length: a.yer }, (_, i) => mak(1, 2, 100 + i)); a.yig = [[mak(2, 4, 20)], []];
  assert.equal(M.bitti(a), 'kaybetti'); assert.equal(Dk.reklamDevamOlur(K, a, GUN, 10, false, M.bitti), true);
  // Bağlı makaralar birbirini kilitlemiş: raf yeri kurtarmaz → teklif yok, ödül de verilmez (reklam boşa izletilmez)
  const b = kur0(); b.d.fill(9); b.yig = [[mak(1, 1, 1, { bag: 1 }), mak(2, 1, 2, { bag: 2 })], [mak(2, 1, 3, { bag: 2 }), mak(1, 1, 4, { bag: 1 })]];
  assert.equal(M.bitti(b), 'kaybetti'); assert.equal(M.bitti({ ...b, yer: b.yer + 1 }), 'kaybetti'); assert.equal(Dk.reklamDevamOlur(K, b, GUN, 10, false, M.bitti), false);
  assert.equal(Dk.reklamDevam(K, b, GUN, 10, false, M.bitti), false); assert.equal(b.rk, undefined); assert.equal(Dk.reklamKalan(K, 'devam', GUN), 4, 'verilmeyen ödül günlük hakkı da yemez');
  // Süre bitti ama ip de karışık: 15 saniye kurtarmaz → teklif yok. Hamle varsa teklif var
  assert.equal(Dk.reklamDevamOlur(K, b, GUN, 10, true, M.bitti), false); const c = kur0(); assert.equal(M.bitti(c), null); assert.equal(Dk.reklamDevamOlur(K, c, GUN, 10, true, M.bitti), true);
  const o = oku('oyunlar/kilim/oyun.js'); assert.match(o, /Dk\.reklamDevamOlur\(K, s, bugun\(\), no, sureBitti, M\.bitti\)/); assert.match(o, /Dk\.reklamDevam\(K, s, bugun\(\), no, sr, M\.bitti\)/);
  // Ödül verilince geri alma kaydı silinir ve oyun hemen kaydedilir (yarım bölüm yeniden açılınca ödül durur)
  assert.match(o, /const surdur = \(\) => \{ once = null;[^\n]*kaydet\(\);/);
});

test('izin ve izleme izni penceresi öğretici bölümlerde açılmaz: reklam ilk teklifin mümkün olduğu bölümde başlar', () => {
  const o = oku('oyunlar/kilim/oyun.js');
  assert.match(o, /const rkBaslat = \(\) => \{ if \(!Rk \|\| rkBasladi \|\| K\.b <= Dk\.REKLAM\.ilk\) return; rkBasladi = true;/);
  assert.equal(o.split('Rk.baslat()').length - 1, 1, 'tek başlatma yeri'); assert(o.slice(o.indexOf('  function baslat(n'), o.indexOf('  function ogret()')).includes('rkBaslat();'), 'öğretici bitince (4. bölüm açılırken) başlar'); assert.match(o, /yuklu\(rkBaslat\);/);
});

test('reklam yazıları iki dilde ve kısa', () => {
  const o = oku('oyunlar/kilim/oyun.js'), tr = o.slice(o.indexOf('    tr: {'), o.indexOf('    en: {')), en = o.slice(o.indexOf('    en: {'), o.indexOf('  const L = '));
  for (const k of ['rkIzle', 'rkKat', 'rkAkce', 'rkKalan', 'rkBitti', 'rkYok', 'rkIptal', 'rkGiz']) for (const [d, m] of [['tr', tr], ['en', en]]) { const e = m.match(new RegExp(`\\b${k}: (?:\\w+ => )?'([^']*)'`)); assert(e, `${d}.${k}`); assert(e[1].length <= 34, `${d}.${k} uzun: ${e[1]}`); }
  assert.match(tr, /rkYok: 'Reklam şu an yok'/); assert.match(en, /rkYok: 'No ad right now'/);
});

test('açılış takılırsa düğme süresiz beklemez; internetsiz açılıştan sonra basınca yeniden dener', async () => {
  const A = sahte(), eski = A.cagir; A.cagir = (is, v) => is === 'requestConsentInfo' ? (A.cagri.push([is, v]), new Promise(() => {})) : eski(is, v);
  const r = kur(A, { bekleMs: 30 }); r.baslat(); await akit();
  assert.equal(await r.odullu(), 'yok', 'izin sorgusu dönmüyor: bekleMs sonunda biter'); assert.equal(A.say('requestConsentInfo'), 1, 'açılış sürerken ikinci sorgu yok');
  const B = sahte({ izin: null }), rb = kur(B, { bekleMs: 30 }); await rb.baslat(); await akit();
  assert.equal(await rb.odullu(), 'yok'); assert.equal(B.say('initialize'), 0);
  B.izin = { status: 'NOT_REQUIRED', isConsentFormAvailable: false, canRequestAds: true };
  const p = rb.odullu(); await akit(); await akit(); B.olay(R.EV.odul); B.olay(R.EV.kapandi); assert.equal(await p, 'ok', 'internet gelince basış yeniden başlatır');
  assert.equal(B.say('initialize'), 1); assert.equal(B.dinleyen[R.EV.kapandi].length, 1, 'olaylar bir kez dinlenir');
});

test('gösterim sözü hiç çözülmese de (eklenti ödüle kadar bekler) takılı oturum temizlenir; eskiyen reklam yeniden yüklenir', async () => {
  const A = sahte(), r = kur(A, { takiliMs: 60 }); await r.baslat(); await akit();
  A.goster = () => new Promise(() => {}); assert.equal(await r.odullu(), 'yok');
  let t = 0; const B = sahte(), rb = kur(B, { omurMs: 1000, simdi: () => t }); await rb.baslat(); await akit();
  assert.equal(B.say('prepareRewardVideoAd'), 1); t = 5000;
  const p = rb.odullu(); await akit(); assert.equal(B.say('prepareRewardVideoAd'), 2, 'eski reklam gösterilmez'); B.olay(R.EV.kapandi); assert.equal(await p, 'iptal');
});
