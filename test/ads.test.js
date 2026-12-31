import test from 'node:test';
import assert from 'node:assert/strict';
import { createAds, EV, IDS, TEST_IDS, ADS_LIVE, resolveLive } from '../native/ads.js';
import { adsLiveFromEnv, buildShim, banner, defineFor, DEFAULT_OUT } from '../scripts/build_shim.mjs';
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { readFileSync, mkdtempSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { KEY } from '../native/adcap.js';

const tick = () => new Promise(r => setTimeout(r, 0));
const flush = async () => { for (let i = 0; i < 10; i++) await tick(); };
const memStore = () => { const m = new Map(); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }; };

// Eklentinin sahtesi: hangi çağrılar yapıldı, olayları elle tetikleriz.
function fakeAdMob({ loadOk = true, consent = { status: 'NOT_REQUIRED', isConsentFormAvailable: false, canRequestAds: true } } = {}) {
  const ls = {}, calls = [];
  const rec = (n, v) => (...a) => { calls.push([n, ...a]); return typeof v === 'function' ? v(...a) : Promise.resolve(v); };
  const A = {
    calls, ls, emit: (ev, d) => (ls[ev] || []).forEach(f => f(d)),
    requestConsentInfo: rec('requestConsentInfo', consent),
    showConsentForm: rec('showConsentForm', { ...consent, canRequestAds: true }),
    att: 'notDetermined',
    trackingAuthorizationStatus: rec('trackingAuthorizationStatus', () => Promise.resolve({ status: A.att })),
    requestTrackingAuthorization: rec('requestTrackingAuthorization', () => { A.att = 'authorized'; return Promise.resolve(); }),
    initialize: rec('initialize'),
    addListener: (ev, f) => { (ls[ev] = ls[ev] || []).push(f); return Promise.resolve({ remove() {} }); },
    prepareRewardVideoAd: rec('prepareRewardVideoAd', () => (A.loadOk ? Promise.resolve({}) : Promise.reject(new Error('no fill')))),
    prepareInterstitial: rec('prepareInterstitial', () => (A.loadOk ? Promise.resolve({}) : Promise.reject(new Error('no fill')))),
    showRewardVideoAd: rec('showRewardVideoAd', {}),
    showInterstitial: rec('showInterstitial'),
    showPrivacyOptionsForm: rec('showPrivacyOptionsForm'),
    loadOk,
  };
  return A;
}

test('varsayılan: test reklamları (ADS_LIVE=false), Google örnek birimleri gönderilir', async () => {
  assert.equal(ADS_LIVE, false);
  const A = fakeAdMob();
  const ads = createAds({ AdMob: A, platform: 'android', storage: memStore() });
  assert.equal(await ads.start(), true);
  const p = A.calls.find(c => c[0] === 'prepareRewardVideoAd')[1];
  assert.equal(p.isTesting, true); assert.equal(p.adId, TEST_IDS.android.rewarded);
  assert.equal(A.calls.find(c => c[0] === 'prepareInterstitial')[1].adId, TEST_IDS.android.interstitial);
  assert.ok(p.adId.startsWith('ca-app-pub-3940256099942544/'), 'emülatörde gerçek birim istenmemeli');
  assert.ok(!A.calls.some(c => c[0] === 'requestTrackingAuthorization'), 'Android\'de ATT yok');
});

test('iOS: ATT isteği cevap beklemeden dönse de karar verilene kadar SDK başlamaz', async () => {
  const A = fakeAdMob(); A.requestTrackingAuthorization = () => Promise.resolve();
  const b = createAds({ AdMob: A, platform: 'ios', storage: memStore(), attMs: 2 }).start(); await new Promise(r => setTimeout(r, 40));
  assert.ok(!A.calls.some(c => c[0] === 'initialize'), 'pencere açıkken SDK başladı');
  A.att = 'denied'; assert.equal(await b, true); assert.ok(A.calls.some(c => c[0] === 'initialize'));
  const C = fakeAdMob(); C.requestTrackingAuthorization = () => Promise.resolve();
  assert.equal(await createAds({ AdMob: C, platform: 'ios', storage: memStore(), attMs: 2, attMaxMs: 20 }).start(), true, 'pencere hiç açılmazsa sonsuza dek beklenmez');
  const D = new EventTarget(); globalThis.addEventListener = D.addEventListener.bind(D); globalThis.removeEventListener = D.removeEventListener.bind(D);
  const E = fakeAdMob(); E.requestTrackingAuthorization = () => Promise.resolve();
  const x = createAds({ AdMob: E, platform: 'ios', storage: memStore(), attMs: 2 }).start(); await new Promise(r => setTimeout(r, 40)); D.dispatchEvent(new Event('pointerdown'));
  assert.equal(await x, true, 'sayfaya dokunulabiliyorsa pencere yoktur'); delete globalThis.addEventListener; delete globalThis.removeEventListener;
});

test('iOS: UMP gerekiyorsa form, sonra ATT, sonra başlatma', async () => {
  const A = fakeAdMob({ consent: { status: 'REQUIRED', isConsentFormAvailable: true, canRequestAds: false } });
  const ads = createAds({ AdMob: A, platform: 'ios', storage: memStore(), live: true });
  assert.equal(await ads.start(), true);
  const order = A.calls.map(c => c[0]).filter(n => /onsent|racking|initialize/.test(n));
  assert.deepEqual(order, ['requestConsentInfo', 'showConsentForm', 'trackingAuthorizationStatus', 'requestTrackingAuthorization', 'trackingAuthorizationStatus', 'initialize']);
  const p = A.calls.find(c => c[0] === 'prepareRewardVideoAd')[1];
  assert.equal(p.isTesting, false); assert.equal(p.adId, IDS.ios.rewarded);
});

test('açılış: izin formu ya da ATT gerekecekse pencere açılmaz, ilk ödüllü reklamda sorulur', async () => {
  const A = fakeAdMob({ consent: { status: 'REQUIRED', isConsentFormAvailable: true, canRequestAds: false } });
  const ads = createAds({ AdMob: A, platform: 'ios', storage: memStore() });
  assert.equal(await ads.startQuiet(), false);
  const ad = () => A.calls.map(c => c[0]);
  assert.ok(!ad().some(n => /showConsentForm|requestTrackingAuthorization|initialize/.test(n)), 'açılışta pencere ve SDK yok');
  let odul = 0; ads.rewarded(() => odul++, () => {}); await flush();
  assert.ok(ad().includes('showConsentForm') && ad().includes('requestTrackingAuthorization') && ad().includes('showRewardVideoAd'));
  A.emit(EV.rewReward); A.emit(EV.rewDismissed); assert.equal(odul, 1);
});

test('açılış: pencere gerekmiyorsa sessizce başlar; iOS\'ta yalnız ATT bekliyorsa da ertelenir ve 7. bölüm sonunda sorulur', async () => {
  const A = fakeAdMob();
  assert.equal(await createAds({ AdMob: A, platform: 'android', storage: memStore() }).startQuiet(), true);
  assert.ok(A.calls.some(c => c[0] === 'initialize'));
  const B = fakeAdMob(), ads = createAds({ AdMob: B, platform: 'ios', storage: memStore() });
  assert.equal(await ads.startQuiet(), false);
  for (const n of [1, 5, 6]) await ads.interstitialAfterLevel(n);
  assert.ok(!B.calls.some(c => c[0] === 'requestTrackingAuthorization'), 'ilk bölümlerde sorulmaz');
  await ads.interstitialAfterLevel(7); await flush();
  assert.ok(B.calls.some(c => c[0] === 'requestTrackingAuthorization') && B.calls.some(c => c[0] === 'initialize'));
  assert.equal(B.calls.filter(c => c[0] === 'initialize').length, 1);
});

test('izin yoksa reklam istenmez, ödüllü onFail(unavailable)', async () => {
  const A = fakeAdMob({ consent: { status: 'REQUIRED', isConsentFormAvailable: false, canRequestAds: false } });
  const ads = createAds({ AdMob: A, platform: 'android', storage: memStore() });
  assert.equal(await ads.start(), false);
  let why = null, got = false;
  ads.rewarded(() => { got = true; }, w => { why = w; });
  await flush();
  assert.equal(got, false); assert.equal(why, 'unavailable');
  assert.ok(!A.calls.some(c => c[0] === 'initialize'));
});

test('izin sonucu belli olmadan hiçbir reklam isteği gitmez; izin reddedilirse hiç gitmez ve gösterilmez', async () => {
  const A = fakeAdMob({ consent: { status: 'REQUIRED', isConsentFormAvailable: true, canRequestAds: false } });
  A.showConsentForm = (...a) => { A.calls.push(['showConsentForm', ...a]); return Promise.resolve({ status: 'OBTAINED', isConsentFormAvailable: true, canRequestAds: false }); }; // oyuncu reddetti
  const ads = createAds({ AdMob: A, platform: 'android', storage: memStore() });
  const istek = () => A.calls.filter(c => /^prepare|^show(Interstitial|RewardVideoAd)/.test(c[0])).length;
  assert.equal(await ads.startQuiet(), false);
  for (const n of [1, 2, 3, 4, 5, 6]) { assert.equal(await ads.interstitialAfterLevel(n), false); await flush(); }
  assert.equal(istek(), 0, '1-6. bölüm sonu: izin sorulmadan istek yok');
  assert.ok(!A.calls.some(c => c[0] === 'showConsentForm'));
  assert.equal(await ads.interstitialAfterLevel(7), false); await flush();
  assert.equal(A.calls.filter(c => c[0] === 'showConsentForm').length, 1, '7. bölüm sonunda izin formu');
  for (const n of [8, 9, 12, 15]) { assert.equal(await ads.interstitialAfterLevel(n), false); await flush(); }
  let fail = null; ads.rewarded(() => { fail = 'odul'; }, w => { fail = w; }); await flush();
  assert.equal(fail, 'unavailable'); assert.equal(istek(), 0, 'izin reddi: hiçbir reklam isteği ve gösterimi yok');
});

test('izin formu açıkken bölüm sonu bekler: söz, form kapanınca çözülür (sonraki bölüm o zaman başlar)', async () => {
  const A = fakeAdMob({ consent: { status: 'REQUIRED', isConsentFormAvailable: true, canRequestAds: false } });
  let kapat; A.showConsentForm = () => new Promise(r => { kapat = () => r({ status: 'OBTAINED', isConsentFormAvailable: true, canRequestAds: true }); });
  const ads = createAds({ AdMob: A, platform: 'android', storage: memStore() });
  await ads.startQuiet();
  let bitti = false; const p = ads.interstitialAfterLevel(7).then(v => { bitti = true; return v; });
  await flush(); assert.equal(bitti, false, 'form açıkken oyun ilerlemez'); assert.equal(typeof kapat, 'function');
  kapat(); assert.equal(await p, false); await flush();
  assert.ok(A.calls.some(c => c[0] === 'prepareInterstitial'), 'izin verildi: reklam şimdi yüklenir');
});

test('ödül yalnız Rewarded olayından sonra, reklam kapanınca verilir; sonra yeniden yüklenir', async () => {
  const A = fakeAdMob(), st = memStore();
  const ads = createAds({ AdMob: A, platform: 'android', storage: st });
  await ads.start(); await flush();
  let got = 0, why = null;
  ads.rewarded(() => got++, w => { why = w; });
  await flush();
  assert.ok(A.calls.some(c => c[0] === 'showRewardVideoAd'));
  assert.equal(got, 0, 'gösterim sözü çözüldü diye ödül yok');
  A.emit(EV.rewReward, { type: 'coin', amount: 1 });
  assert.equal(got, 0, 'reklam kapanmadan oyun devam etmez');
  const before = A.calls.filter(c => c[0] === 'prepareRewardVideoAd').length;
  A.emit(EV.rewDismissed);
  assert.equal(got, 1); assert.equal(why, null);
  A.emit(EV.rewDismissed);
  assert.equal(got, 1, 'tek ödül');
  await flush();
  assert.equal(A.calls.filter(c => c[0] === 'prepareRewardVideoAd').length, before + 1);
  assert.ok(JSON.parse(st.getItem(KEY)).lastRewarded > 0, 'geçiş reklamı için ödüllü zamanı kaydedildi');
});

test('ödül olayı gelmeden kapatılırsa ödül yok, onFail(cancel)', async () => {
  const A = fakeAdMob();
  const ads = createAds({ AdMob: A, platform: 'android', storage: memStore() });
  await ads.start(); await flush();
  let got = 0, why = null;
  ads.rewarded(() => got++, w => { why = w; });
  await flush();
  A.emit(EV.rewDismissed);
  assert.equal(got, 0); assert.equal(why, 'cancel');
});

test('reklam yüklenemezse onFail(unavailable), ödül yok', async () => {
  const A = fakeAdMob({ loadOk: false });
  const ads = createAds({ AdMob: A, platform: 'android', storage: memStore(), loadWaitMs: 20 });
  await ads.start(); await flush();
  let got = 0, why = null;
  ads.rewarded(() => got++, w => { why = w; });
  await flush(); await new Promise(r => setTimeout(r, 30));
  assert.equal(got, 0); assert.equal(why, 'unavailable');
  assert.ok(!A.calls.some(c => c[0] === 'showRewardVideoAd'));
});

test('geçiş reklamı: kurala uyarsa gösterilir, kapanınca çözülür; 8. bölümde gösterilmez', async () => {
  const A = fakeAdMob(), st = memStore();
  let t = new Date(2026, 11, 19, 12).getTime();
  const ads = createAds({ AdMob: A, platform: 'android', storage: st, now: () => t });
  await ads.start(); await flush();
  assert.equal(await ads.interstitialAfterLevel(8), false);
  assert.ok(!A.calls.some(c => c[0] === 'showInterstitial'));
  const p = ads.interstitialAfterLevel(9);
  await flush();
  assert.ok(A.calls.some(c => c[0] === 'showInterstitial'));
  A.emit(EV.intShowed); A.emit(EV.intDismissed);
  assert.equal(await p, true);
  assert.equal(JSON.parse(st.getItem(KEY)).today, 1);
  await flush();
  t += 10 * 60000;
  assert.equal(await ads.interstitialAfterLevel(10), false, '3 bölüm dolmadı');
});

// ---- Canlı reklam anahtarı: derleme anında, varsayılan her yerde kapalı ----

test('anahtar: ortam değişkeni yoksa/0/boşsa/CI\'da test reklamı; yalnız DD_ADS_LIVE=1|true canlı', () => {
  assert.equal(adsLiveFromEnv({}), false);
  assert.equal(adsLiveFromEnv({ CI: 'true', GITHUB_ACTIONS: 'true' }), false, 'CI tek başına canlı yapmaz');
  for (const v of ['0', '', 'false', 'no', 'yes', ' 2 ']) assert.equal(adsLiveFromEnv({ DD_ADS_LIVE: v }), false, `"${v}"`);
  for (const v of ['1', 'true', 'TRUE', ' 1 ']) assert.equal(adsLiveFromEnv({ DD_ADS_LIVE: v }), true, `"${v}"`);
});

test('anahtar: ADS_LIVE derleme tanımından gelir (Node\'da tanımsız → false; true/false gömülünce aynısı)', async () => {
  assert.equal(ADS_LIVE, false);
  const dir = mkdtempSync(join(tmpdir(), 'dd-ads-'));
  for (const live of [false, true]) {
    const out = join(dir, `ads-${live}.mjs`);
    await build({ entryPoints: ['native/ads.js'], bundle: true, format: 'esm', platform: 'neutral', outfile: out, define: defineFor(live), logLevel: 'silent' });
    const m = await import(pathToFileURL(out).href);
    assert.equal(m.ADS_LIVE, live);
    const A = fakeAdMob();
    await m.createAds({ AdMob: A, platform: 'android', storage: memStore() }).start();
    assert.equal(A.calls.find(c => c[0] === 'prepareRewardVideoAd')[1].adId, (live ? IDS : TEST_IDS).android.rewarded);
  }
});

test('anahtar: debug derlemede (Capacitor.DEBUG) canlı derleme olsa da test birimi', () => {
  assert.equal(resolveLive({ buildLive: true, debug: false }), true);
  assert.equal(resolveLive({ buildLive: true, debug: true }), false);
  assert.equal(resolveLive({ buildLive: false, debug: false }), false);
  assert.equal(resolveLive({ buildLive: 'true' }), false, 'yalnız gerçek true');
  assert.equal(resolveLive(), false, 'varsayılan ADS_LIVE=false');
  const shim = readFileSync('native/shim.js', 'utf8');
  assert.match(shim, /resolveLive\(\{ buildLive: ADS_LIVE, debug \}\)/);
  assert.match(shim, /live, log:/, 'createAds\'a çözülmüş live verilir');
});

test('anahtar: npm run shim varsayılan test, DD_ADS_LIVE=1 ile canlı üretir', () => {
  const dir = mkdtempSync(join(tmpdir(), 'dd-shim-'));
  const env = { ...process.env }; delete env.DD_ADS_LIVE;
  const run = (e, out) => { execFileSync(process.execPath, ['scripts/build_shim.mjs', out], { env: e }); return readFileSync(out, 'utf8'); };
  const t = run(env, join(dir, 'test.js'));
  assert.ok(t.startsWith(banner(false)), t.slice(0, 40));
  const c = run({ ...env, DD_ADS_LIVE: '1' }, join(dir, 'canli.js'));
  assert.ok(c.startsWith(banner(true)), c.slice(0, 40));
  assert.ok(run({ ...env, CI: 'true', DD_ADS_LIVE: '0' }, join(dir, 'ci.js')).startsWith(banner(false)));
  assert.equal(JSON.parse(readFileSync('package.json', 'utf8')).scripts.shim, 'node scripts/build_shim.mjs');
});

test('anahtar: depodaki www/native-shim.js test reklamlı ve kaynağıyla güncel', async () => {
  const committed = readFileSync(DEFAULT_OUT, 'utf8');
  assert.ok(committed.startsWith(banner(false)), 'canlı shim depoya girmemeli');
  const out = join(mkdtempSync(join(tmpdir(), 'dd-shim-')), 'n.js');
  await buildShim({ outfile: out, live: false });
  assert.equal(readFileSync(out, 'utf8'), committed, 'npm run shim çalıştırıp www/native-shim.js\'i commit edin');
});

test('anahtar: iş akışları — test.yml asla canlı değil; build/ios yalnız elle ads_live ile, varsayılan false', () => {
  const wf = f => readFileSync(resolve('.github/workflows', f), 'utf8');
  const t = wf('test.yml');
  assert.match(t, /^env:\n {2}DD_ADS_LIVE: '0'/m, 'test.yml iş akışı düzeyinde DD_ADS_LIVE=0');
  assert.ok(!/inputs\.ads_live|\bads_live:|DD_ADS_LIVE: *['"]?(1|true)\b/i.test(t.replace(/^\s*#.*$/gm, '')), 'test.yml canlıya çevrilemez');
  assert.equal((t.match(/npm run shim/g) || []).length, 2, 'Android + iPhone test derlemeleri shim\'i test modunda yeniden üretir');
  for (const f of ['build.yml', 'ios.yml']) {
    const y = wf(f);
    assert.match(y, /workflow_dispatch:\n {4}inputs:\n {6}ads_live:\n[\s\S]*?type: boolean\n {8}default: false/, `${f}: ads_live girdisi, varsayılan false`);
    assert.ok(y.includes("github.event_name == 'workflow_dispatch' && inputs.ads_live && '1' || '0'"), `${f}: push'ta 0`);
  }
  const ios = wf('ios.yml');
  const sim = ios.slice(ios.indexOf('  simulator:'), ios.indexOf('  testflight:'));
  assert.match(sim, /DD_ADS_LIVE: '0'/, 'simülatör işi her zaman test');
  assert.match(wf('build.yml'), /npm run shim/, 'Android derlemesi shim\'i yeniden üretir');
});

test('gizlilik seçenekleri: UMP isterse ayarlarda düğme gerekir, basınca form açılır', async () => {
  const A = fakeAdMob({ consent: { status: 'OBTAINED', isConsentFormAvailable: true, canRequestAds: true, privacyOptionsRequirementStatus: 'REQUIRED' } });
  const ads = createAds({ AdMob: A, platform: 'android', storage: memStore() });
  assert.equal(ads.privacyRequired(), false, 'izin bilgisi gelmeden düğme yok');
  await ads.start();
  assert.equal(ads.privacyRequired(), true);
  assert.equal(await ads.showPrivacyOptions(), true);
  assert.ok(A.calls.some(c => c[0] === 'showPrivacyOptionsForm'));
});

test('gizlilik seçenekleri: gerekmiyorsa düğme yok; form hata verirse false', async () => {
  const A = fakeAdMob({ consent: { status: 'NOT_REQUIRED', isConsentFormAvailable: false, canRequestAds: true, privacyOptionsRequirementStatus: 'NOT_REQUIRED' } });
  const ads = createAds({ AdMob: A, platform: 'ios', storage: memStore() });
  await ads.start();
  assert.equal(ads.privacyRequired(), false);
  A.showPrivacyOptionsForm = () => Promise.reject(new Error('form yok'));
  assert.equal(await ads.showPrivacyOptions(), false);
});

// Tarayıcı sürümü (begim 2026-12-26): yerel kabuk yokken ödüllü reklam yok ve ödül bedava verilmez.
const oyunKaynak = readFileSync('source/game.html', 'utf8');
const oyunIslev = (ad, ortam) => {
  const m = oyunKaynak.match(new RegExp(`\\n  function ${ad}\\([^)]*\\) \\{[\\s\\S]*?\\n  \\}`));
  assert.ok(m, `source/game.html içinde ${ad} bulunamadı`);
  return new Function(...Object.keys(ortam), `${m[0]}; return ${ad};`)(...Object.values(ortam));
};

test('tarayıcı: ödüllü reklam ödülü bedava verilmez; uygulamada akış aynı', async () => {
  const bildirim = [], olculen = []; let zamanlayici = 0;
  const ortam = { olcum: { say: k => olculen.push(k) }, window: {}, toast: m => bildirim.push(m), setTimeout: () => { zamanlayici++; }, D: 1, ekCall: () => {} };
  let odul = 0, hata = null;
  oyunIslev('playAd', ortam)({ isConnected: true }, () => odul++, why => { hata = why; });
  assert.equal(zamanlayici, 0, 'sahte bekleme kalktı');
  assert.equal(odul, 0, 'tarayıcıda ödül yok');
  assert.equal(hata, 'web', 'düğme geri açılsın diye onFail çağrılır');
  assert.deepEqual(bildirim, ['Reklamlı ödül uygulamada']);

  const cagri = [];
  ortam.window.ddAds = { rewarded: (ok, fail) => cagri.push([ok, fail]) };
  odul = 0; hata = null; bildirim.length = 0;
  const pencere = { isConnected: true };
  oyunIslev('playAd', ortam)(pencere, () => odul++, why => { hata = why; });
  assert.equal(cagri.length, 1, 'uygulamada gerçek reklam istenir');
  cagri[0][1]('unavailable'); assert.equal(odul, 0); assert.equal(hata, 'unavailable'); assert.deepEqual(bildirim, ['Reklam şu an yok']); assert.deepEqual(olculen, [], 'yarım reklam ölçülmez');
  cagri[0][0](); assert.equal(odul, 1, 'reklam bitince ödül'); assert.deepEqual(olculen, ['od']);
  pencere.isConnected = false; cagri[0][0](); assert.equal(odul, 1, 'pencere kapandıysa ödül yok');
});

test('tarayıcı: reklam düğmeleri gizlenir, kumbara ve elmas kutusu "Uygulamada" der; uygulamada dokunulmaz', () => {
  const dugme = (id, yazi) => ({ id, textContent: yazi, disabled: false, hidden: false, alt: { textContent: '5/5' }, querySelector() { return this.alt; } });
  const kur = () => [dugme('x2', '📺 +30 🪙'), dugme('bAd', '📺 1 bedava'), dugme('cont', '📺 +15 sn'), dugme('undo', '↶ Geri al · 📺'), dugme('undo', '↶ Geri al'), dugme('brk', '📺 Kır: +200 🪙'), dugme('geAd', '📺Reklam izle+3 💎5/5')];
  const kok = l => ({ querySelectorAll: s => { assert.equal(s, '#x2, #bAd, #cont, #undo, #brk, #geAd'); return l; } });

  let l = kur(); oyunIslev('webAds', { window: {} })(kok(l));
  assert.deepEqual(l.map(b => b.hidden), [true, true, true, true, false, false, false], 'reklamlı düğmeler gizli, bedava geri al duruyor');
  assert.equal(l[5].disabled, true); assert.equal(l[5].textContent, 'Uygulamada kırılır');
  assert.equal(l[6].disabled, true); assert.equal(l[6].alt.textContent, 'Uygulamada');

  l = kur(); oyunIslev('webAds', { window: { ddAds: {} } })(kok(l));
  assert.ok(l.every(b => !b.hidden && !b.disabled), 'uygulamada hiçbir düğme değişmez');
  assert.equal(l[5].textContent, '📺 Kır: +200 🪙');

  // Her reklam düğmesi bu süzgeçten geçer: pencereler (overlay) ve garajın elmas sekmesi
  assert.match(oyunKaynak, /function overlay\(html, cls = ''\) \{[\s\S]{0,400}webAds\(o\)/);
  assert.match(oyunKaynak, /webAds\(g\)/);
  for (const [tr, en] of [['Uygulamada', 'In the app'], ['Uygulamada kırılır', 'Breaks in the app'], ['Reklamlı ödül uygulamada', 'Ad rewards are in the app']]) assert.ok(oyunKaynak.includes(`"${tr}": "${en}"`), tr);
});
