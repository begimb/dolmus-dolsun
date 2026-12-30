// Reklam düğmelerini tarayıcıda dener: sahte Capacitor köprüsüyle (uygulama gibi) üç yerleşim, ödül, iptal, "reklam yok";
// köprüsüz (tarayıcı/PWA) hiçbir reklam düğmesi olmadığı. Türkçe ve İngilizce, üç telefon boyutunda ekran görüntüsü alır.
// Oyun ana ekrandan açılır: deneme önce Ayarlar'a bakar, sonra büyük düğmeyle bölüme girer. Bildirim izni kartı çıkmasın diye kayıt "sorulmuş" başlar.
// Kullanım: node reklam_kontrol.mjs [çıktı=/tmp/puskul-reklam]
import { createRequire } from 'node:module'; import { createServer } from 'node:http'; import { readFile, mkdir } from 'node:fs/promises'; import { join, extname, resolve, sep } from 'node:path'; import assert from 'node:assert/strict';
const rq = createRequire(import.meta.url), { chromium } = rq('playwright'), M = rq('./motor.js'), { coz } = rq('./cozum.js'), R = rq('./reklam.js'), Dk = rq('./dukkan.js'), kok = import.meta.dirname;
const out = process.argv[2] || '/tmp/puskul-reklam'; await mkdir(out, { recursive: true });
const tip = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp' };
// Yerel sunucu: yalnız bu bilgisayardan (127.0.0.1) ulaşılır, oyun klasörünün dışına çıkan yolu reddeder
const srv = createServer(async (a, r) => { try { const yol = decodeURIComponent(new URL(a.url, 'http://x').pathname), dosya = resolve(kok, '.' + (yol === '/' ? '/index.html' : yol)); if (dosya !== kok && !dosya.startsWith(kok + sep)) { r.writeHead(403); return r.end(); } const b = await readFile(dosya); r.writeHead(200, { 'content-type': tip[extname(dosya)] || 'font/woff2' }); r.end(b); } catch { r.writeHead(404); r.end(); } });
await new Promise(c => srv.listen(0, '127.0.0.1', c));
const adr = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch(), hata = [];
const RK = ['#rkKat', '#rkDevam', '#rkAkce', '#rkGiz'];

// Sahte köprü: AdMob çağrılarını kaydeder; olayları deneme elle tetikler
function kopru(platform) {
  window.__rk = { cagri: [], dinle: {}, gizlilik: true, olay: (o, v) => (window.__rk.dinle[o] || []).forEach(f => f(v)) };
  window.Capacitor = {
    DEBUG: false, isNativePlatform: () => true, getPlatform: () => platform,
    addListener: (e, o, f) => { if (e === 'AdMob') (window.__rk.dinle[o] = window.__rk.dinle[o] || []).push(f); return { remove() {} }; },
    nativePromise: (e, is, v) => {
      if (e !== 'AdMob') return Promise.resolve(e === 'Preferences' && is === 'get' ? { value: null } : {});
      window.__rk.cagri.push([is, v]);
      if (is === 'requestConsentInfo') return Promise.resolve({ status: 'OBTAINED', isConsentFormAvailable: true, canRequestAds: true, privacyOptionsRequirementStatus: window.__rk.gizlilik ? 'REQUIRED' : 'NOT_REQUIRED' });
      if (is === 'trackingAuthorizationStatus') return Promise.resolve({ status: window.__rk.att || 'notDetermined' });
      if (is === 'requestTrackingAuthorization') window.__rk.att = 'authorized';
      return Promise.resolve({});
    }
  };
}
const kayit = ([dil, b]) => { if (localStorage.getItem('kilim1')) return; const y = {}; for (let i = 1; i < b; i++) y[i] = 3; localStorage.setItem('kilim1', JSON.stringify({ b, y, dil, ses: false, san: Math.floor((b - 1) / 5), bil: { ac: false, sor: 0, n: 2, el: 1 }, gor: { kedi: 1, bag: 1, kap: 1, tam: 1, bon: 1, sure: 1, mek: 1, seri: 1 } })); };
// Ana ekrandan bölüme girer; yarış açılış kartı kapanana dek bekler
const gir = async p => { if (await p.evaluate(() => __kl.evde)) await p.locator('#evO').tap(); await p.waitForFunction(() => !__kl.evde && !__kl.mesgul && !document.body.classList.contains('vsA'), null, { timeout: 15000 }); };

async function ac(dil, [w, h], platform, bolum = 10, evdeKal = false) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: dil === 'tr' ? 'tr-TR' : 'en-US', reducedMotion: 'reduce' }), p = await c.newPage();
  p.on('pageerror', e => hata.push(e.message)); await p.addInitScript(kayit, [dil, bolum]); if (platform) await p.addInitScript(kopru, platform);
  await p.goto(adr); await p.waitForFunction(() => window.__kl && !__kl.mesgul); if (platform && bolum > Dk.REKLAM.ilk) await p.waitForFunction(() => __rk.cagri.some(c => c[0] === 'prepareRewardVideoAd'), null, { timeout: 8000 });
  if (!evdeKal) await gir(p); return p;
}
const sakin = p => p.waitForFunction(() => !__kl.mesgul, null, { timeout: 30000 });
// Pencerede taşma, kesilme: her düğmenin yazısı sığmalı, kart ekranda kalmalı, içerik kaydırma istememeli
async function sigar(p, ad, kaydir = false, gorunur = []) {
  const s = await p.evaluate(k => { const kart = document.querySelector('#perde .kart'), r = kart.getBoundingClientRect(), ic = kart.querySelector('.ic'), tas = []; if (r.left < 0 || r.right > innerWidth + .5 || r.top < 0 || r.bottom > innerHeight + .5) tas.push('kart ekrandan taşıyor'); if (!k && ic.scrollHeight > ic.clientHeight + 1) tas.push(`içerik kayıyor ${ic.scrollHeight}>${ic.clientHeight}`); if (getComputedStyle(ic).overflowX !== 'hidden' && ic.scrollWidth > ic.clientWidth + 1) tas.push(`içerik yana taşıyor ${ic.scrollWidth}>${ic.clientWidth}`);
    kart.querySelectorAll('#rkGiz, #tasi, #nas').forEach(e => { const g = document.createRange(); g.selectNodeContents(e); if (g.getBoundingClientRect().height > 30) tas.push(`${e.id}: yazı iki satıra bölünmüş`); });
    kart.querySelectorAll('button, #rkN, .rks, .kese span').forEach(e => { const q = e.getBoundingClientRect(); if (!q.width) return; if (e.scrollWidth > e.clientWidth + 1) tas.push(`${e.id || e.className}: yazı sığmıyor`); if (q.left < r.left - .5 || q.right > r.right + .5) tas.push(`${e.id || e.className}: karttan taşıyor`); [...e.children].forEach(c => { const z = c.getBoundingClientRect(); if (z.width && (z.left < q.left - 1 || z.right > q.right + 1)) tas.push(`${e.id || e.className}: içi taşıyor`); }); }); return tas; }, kaydir);
  await p.screenshot({ path: join(out, ad + '.png') }); assert.deepEqual(s, [], ad);
  // Kaydırmadan görünmesi gerekenler (küçük ekranda bölüm sonu kartı reklamsız hâliyle de kayar)
  for (const g of gorunur) assert(await p.evaluate(g => { const el = document.querySelector(g), e = el.getBoundingClientRect(), i = (el.closest('.ic') || el.closest('.kart')).getBoundingClientRect(); return e.height > 0 && e.top >= i.top - 1 && e.bottom <= Math.min(i.bottom, innerHeight) + 1; }, g), `${ad}: ${g} kaydırmadan görünmeli`);
}
const yok = async (p, ad) => { for (const s of RK) assert.equal(await p.locator(s).count(), 0, `${ad}: ${s} olmamalı`); };
// Reklamı izlet: düğmeye bas, eklentinin gösterim çağrısını bekle, olayları tetikle
async function izle(p, sec, nasil) {
  const n = await p.evaluate(() => __rk.cagri.filter(c => c[0] === 'showRewardVideoAd').length); await p.locator(sec).tap();
  await p.waitForFunction(n => __rk.cagri.filter(c => c[0] === 'showRewardVideoAd').length > n, n); assert(await p.evaluate(() => document.querySelector('#perde').classList.contains('rkac')), 'reklam sürerken pencere kilitli olmalı');
  await p.evaluate(([nasil, EV]) => { if (nasil === 'ok') { __rk.olay(EV.odul, { type: 'coin', amount: 1 }); __rk.olay(EV.kapandi); } else __rk.olay(nasil === 'iptal' ? EV.kapandi : EV.gosterilemedi); }, [nasil, R.EV]);
  await p.waitForFunction(() => !document.querySelector('#perde').classList.contains('rkac'));
}
const durum = p => p.evaluate(() => ({ ak: __kl.K.ak, rk: __kl.K.rk, kal: __kl.s.kal, yer: __kl.s.yer, kilit: __kl.kilit, n: document.querySelector('#rkN')?.textContent || document.querySelector('.kese span')?.textContent || '' }));
const kazan = async p => { const yol = coz(await p.evaluate(() => JSON.parse(JSON.stringify(__kl.s)))).yol; for (const k of yol) { await sakin(p); if (await p.locator('#ileri').count()) break; await p.evaluate(k => __kl.bas(k), k); } await p.waitForSelector('#ileri', { timeout: 30000 }); await p.waitForTimeout(250); };
const sureBitir = async p => { await sakin(p); if (!await p.evaluate(() => __kl.s.hamle)) { await p.evaluate(k => __kl.bas(k), coz(await p.evaluate(() => JSON.parse(JSON.stringify(__kl.s)))).yol[0]); await sakin(p); } await p.evaluate(() => { __kl.s.kal = 30; }); await p.waitForSelector('#tekrar', { timeout: 15000 }); await p.waitForTimeout(250); };
// Rafı doldurup ipi karıştırır: her hamlede rafta en çok makara bırakan seçilir
const rafDoldur = async p => { for (let i = 0; i < 200; i++) { await sakin(p); if (await p.locator('#tekrar').count()) return true; if (await p.locator('#ileri').count()) return false; await p.evaluate(() => { __kl.s.kal = 9e5; }); const s = await p.evaluate(() => JSON.parse(JSON.stringify(__kl.s))); let en = -1, u = -1; s.yig.forEach((_, k) => { const t = M.kopya(s); if (M.yolla(t, k) && t.raf.length > u) { u = t.raf.length; en = k; } }); if (en < 0) { if (s.mek && s.raf.length) await p.evaluate(id => __kl.altin(id), s.raf[0].id); else await p.waitForTimeout(100); continue; } await p.evaluate(k => __kl.bas(k), en); } return false; };

for (const [dil, boy, platform] of [['tr', [390, 844], 'ios'], ['en', [390, 844], 'ios'], ['tr', [360, 640], 'android'], ['en', [360, 640], 'android'], ['tr', [320, 568], 'ios'], ['en', [320, 568], 'ios']]) {
  const ad = n => `${dil}-${boy[0]}x${boy[1]}-${n}`, kucuk = boy[1] < 700, T = dil === 'tr' ? { yok: 'Reklam şu an yok', iptal: 'Ödül için sonuna kadar izle' } : { yok: 'No ad right now', iptal: 'Watch to the end for the reward' };
  // ---- Tarayıcı (köprü yok): hiçbir reklam düğmesi yok ----
  let p = await ac(dil, boy, null);
  await p.evaluate(() => __kl.dukkan(0)); await yok(p, 'tarayıcı dükkân'); assert.equal(await p.locator('.rks').count(), 0); await sigar(p, ad('tarayici-dukkan'), true); await p.locator('#tm').tap();
  await p.locator('#menuB').tap(); await yok(p, 'tarayıcı mola'); await p.locator('#devam').tap();
  await sureBitir(p); await p.locator('#yer').tap(); await sureBitir(p); await yok(p, 'tarayıcı kayıp'); await sigar(p, ad('tarayici-kayip')); await p.locator('#tekrar').tap();
  await kazan(p); await yok(p, 'tarayıcı bölüm sonu'); await sigar(p, ad('tarayici-bitti'), kucuk); await p.context().close();

  // ---- Uygulama (sahte köprü) ----
  p = await ac(dil, boy, platform);
  const cagri = await p.evaluate(() => __rk.cagri), adlar = cagri.map(c => c[0]);
  assert.deepEqual(adlar.slice(0, platform === 'ios' ? 5 : 2), platform === 'ios' ? ['requestConsentInfo', 'trackingAuthorizationStatus', 'requestTrackingAuthorization', 'trackingAuthorizationStatus', 'initialize'] : ['requestConsentInfo', 'initialize']);
  assert.deepEqual(cagri.find(c => c[0] === 'initialize')[1], { maxAdContentRating: 'General' });
  const ist = cagri.find(c => c[0] === 'prepareRewardVideoAd')[1]; assert.equal(ist.adId, R.AYAR.test[platform].odullu, 'depodaki kod yalnız Google test birimini ister'); assert.equal(ist.isTesting, true);
  // Ayarlar (ana ekran) ve Mola (oyun içi): reklam gizliliği düğmesi
  await p.evaluate(() => __kl.ev()); await p.locator('#evM').tap(); assert.equal(await p.locator('#rkGiz').count(), 1); await sigar(p, ad('ayar-gizlilik'), kucuk, ['#rkGiz', '#tm', '.giz a']); await p.locator('#tm').tap(); await gir(p);
  await p.locator('#menuB').tap(); assert.equal(await p.locator('#rkGiz').count(), 1); await sigar(p, ad('mola-gizlilik'), kucuk); await p.locator('#rkGiz').tap(); await p.waitForFunction(() => __rk.cagri.some(c => c[0] === 'showPrivacyOptionsForm')); await p.locator('#devam').tap();
  // Dükkân: video izle, akçe kazan (günde 3)
  let d0 = await durum(p); await p.evaluate(() => __kl.dukkan(0)); assert.equal(await p.locator('#rkAkce').count(), 1); await sigar(p, ad('dukkan'), true);
  await izle(p, '#rkAkce', 'iptal'); let d = await durum(p); assert.equal(d.ak, d0.ak, 'yarıda kapatınca akçe yok'); assert.equal(d.n, T.iptal); assert(await p.locator('#rkAkce').isEnabled()); await sigar(p, ad('dukkan-iptal'), true);
  await izle(p, '#rkAkce', 'yok'); d = await durum(p); assert.equal(d.ak, d0.ak, 'gösterilemeyince akçe yok'); assert.equal(d.n, T.yok); assert(await p.locator('#rkAkce').isEnabled()); await sigar(p, ad('dukkan-yok'), true);
  for (let i = 1; i <= Dk.REKLAM.gun.dukkan; i++) { await izle(p, '#rkAkce', 'ok'); d = await durum(p); assert.equal(d.ak, d0.ak + i * Dk.REKLAM.akce); assert.equal(d.rk.dukkan, i); }
  assert.equal(await p.locator('#rkAkce').count(), 0, 'günlük sınır dolunca düğme kalkar'); assert.equal(await p.locator('.rks').count(), 1); await sigar(p, ad('dukkan-bitti'), true); await p.locator('#tm').tap();
  // Süre bitti: önce bölümün bedava hakkı (reklam teklifi yok), sonra videoyla devam
  await sureBitir(p); await yok(p, 'bedava hak dururken'); await p.locator('#yer').tap(); await sureBitir(p); assert.equal(await p.locator('#rkDevam').count(), 1); await sigar(p, ad('sure-bitti'));
  await izle(p, '#rkDevam', 'iptal'); d = await durum(p); assert(d.kilit && d.kal <= 0, 'yarıda kapatınca devam yok'); assert.equal(d.n, T.iptal); assert(await p.locator('#rkDevam').isEnabled()); await sigar(p, ad('sure-bitti-iptal'));
  await izle(p, '#rkDevam', 'yok'); d = await durum(p); assert(d.kilit && d.kal <= 0); assert.equal(d.n, T.yok); await sigar(p, ad('sure-bitti-yok'));
  await izle(p, '#rkDevam', 'ok'); d = await durum(p); assert(!d.kilit && d.kal > 9000 && d.kal <= 15000, 'ödül: güçle aynı, +15 saniye ' + JSON.stringify(d)); assert.equal(await p.evaluate(() => __kl.s.kal > 0 && Dukkan.sureEk(__kl.s)), 15); assert.equal(d.rk.devam, 1); assert.equal(await p.locator('#perde.a').count(), 0);
  await sureBitir(p); assert.equal(await p.locator('#rkDevam').count(), 0, 'bölüm başına bir kez'); await p.locator('#tekrar').tap();
  // İp karıştı: rafa yer aç
  let karisti = false; for (let i = 0; i < 4 && !karisti; i++) { if (await rafDoldur(p)) { if (await p.evaluate(() => __kl.s.ek)) { await p.locator('#yer').tap(); karisti = await rafDoldur(p); } else karisti = true; } if (!karisti) { await p.evaluate(() => __kl.baslat(10)); } }
  assert(karisti, 'raf doldurulamadı'); assert.equal(await p.locator('#rkDevam').count(), 1); await sigar(p, ad('ip-karisti')); d0 = await durum(p);
  await izle(p, '#rkDevam', 'ok'); d = await durum(p); assert.equal(d.yer, d0.yer + 1, 'ödül: rafta bir yer'); assert.equal(d.rk.devam, 2);
  // Bölüm sonu: 2 kat akçe
  await p.evaluate(() => __kl.baslat(10)); await sakin(p); await kazan(p); assert.equal(await p.locator('#rkKat').count(), 1); assert.equal(await p.locator('#sanB').count(), 1, '10. kilim: sandıklı bölüm sonu'); const top = await p.evaluate(() => __kl.s.od.top); assert(top >= Dk.REKLAM.enAz); await sigar(p, ad('bitti'), kucuk, ['#rkKat', '#ileri']); d0 = await durum(p);
  await izle(p, '#rkKat', 'iptal'); d = await durum(p); assert.equal(d.ak, d0.ak); assert.equal(d.n, T.iptal); assert(await p.locator('#rkKat').isEnabled()); await sigar(p, ad('bitti-iptal'), kucuk, ['#rkKat', '#rkN', '#ileri']);
  await izle(p, '#rkKat', 'ok'); d = await durum(p); assert.equal(d.ak, d0.ak + top, 'ödül: bölüm akçesi kadar daha'); assert.equal(d.rk.kat, 1); assert.equal(await p.locator('#rkKat').count(), 0); assert.equal(await p.evaluate(() => +document.querySelector('#say').textContent), 2 * top, 'kutuda yeni toplam'); assert.equal(await p.locator('.odul .oe .vd').count(), 1, 'Video etiketi'); await sigar(p, ad('bitti-odul'), kucuk, ['#ileri']);
  await p.reload(); await p.waitForSelector('#ileri', { timeout: 30000 }); assert.equal(await p.locator('#rkKat').count(), 0, 'yeniden açınca ikinci kez teklif yok'); assert.equal((await durum(p)).ak, d0.ak + top);
  assert(!(await p.evaluate(() => JSON.stringify(__rk.cagri))).includes('2412456517134353'), 'gerçek kimlik istenmemeli'); assert(!(await p.evaluate(() => __rk.cagri.map(c => c[0]))).some(a => /Interstitial|Banner/.test(a)));
  // 10. bölümden sonra bedava devam yok: ilk kayıpta güç, video ve baştan dene birlikte durur (üç düğme). Sandıksız bölüm sonu (ilerleme çubuğu) da burada
  await p.context().close(); p = await ac(dil, boy, platform, 12); await sureBitir(p); for (const g of ['#yer', '#rkDevam', '#tekrar']) assert.equal(await p.locator(g).count(), 1, '12. bölüm ilk kayıp: ' + g); await sigar(p, ad('kayip-guc-video'), false, ['#yer', '#rkDevam', '#tekrar']);
  await izle(p, '#rkDevam', 'ok'); d = await durum(p); assert(!d.kilit && d.kal > 9000 && d.kal <= 15000); assert.equal(await p.evaluate(() => [__kl.s.ek, __kl.K.guc.sure].join()), '0,1', 'video güç harcamaz, yıldız hakkını harcar');
  await p.evaluate(() => __kl.baslat(12)); await sakin(p); await kazan(p); assert.equal(await p.locator('#sanB').count(), 0); assert.equal(await p.locator('#rkKat').count(), 1); await sigar(p, ad('bitti-cubuk'), kucuk, ['#rkKat', '#ileri']);
  // Meydan okuma: herkes aynı tahtayı aynı hakla oynar, kayıpta videoyla devam teklif edilmez
  await p.evaluate(() => { const g = +new Date().toLocaleDateString('sv').replaceAll('-', ''); __kl.baslat(0, g, { b: g }); }); await sureBitir(p); assert(await p.evaluate(() => !!__kl.s.mey)); await yok(p, 'meydan kayıp'); await sigar(p, ad('meydan-kayip'));
  // Öğretici bölümlerde (ilk 3): teklif yok, izin penceresi de açılmaz; 4. bölüm açılınca reklam başlar
  await p.context().close(); p = await ac(dil, boy, platform, 3); assert.equal(await p.evaluate(() => __kl.K.b), 3); await p.waitForTimeout(1800);
  assert.deepEqual(await p.evaluate(() => __rk.cagri), [], 'öğreticide AdMob\'a hiçbir çağrı yok');
  await p.evaluate(() => __kl.dukkan(0)); await yok(p, '3. bölüm dükkân'); await p.locator('#tm').tap(); await kazan(p); await yok(p, '3. bölüm sonu'); assert.deepEqual(await p.evaluate(() => __rk.cagri), []);
  await p.locator('#ileri').tap(); await p.waitForFunction(() => __rk.cagri.some(c => c[0] === 'prepareRewardVideoAd'), null, { timeout: 8000 }); assert.equal(await p.evaluate(() => __rk.cagri[0][0]), 'requestConsentInfo');
  // İzin yoksa (kapalı başlar): düğme "Reklam şu an yok" der, hiçbir şey verilmez
  await p.context().close();
  { const c = await b.newContext({ viewport: { width: boy[0], height: boy[1] }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }), q = await c.newPage(); q.on('pageerror', e => hata.push(e.message)); await q.addInitScript(kayit, [dil, 10]); await q.addInitScript(kopru, platform);
    await q.addInitScript(() => { const eski = Capacitor.nativePromise; Capacitor.nativePromise = (e, is, v) => e === 'AdMob' && is === 'requestConsentInfo' ? (__rk.cagri.push([is, v]), Promise.reject(new Error('ağ yok'))) : eski(e, is, v); });
    await q.goto(adr); await q.waitForFunction(() => window.__kl && !__kl.mesgul); await gir(q); await q.waitForTimeout(1800); assert.deepEqual(await q.evaluate(() => __rk.cagri.map(c => c[0])), ['requestConsentInfo']);
    const a0 = await q.evaluate(() => __kl.K.ak); await q.evaluate(() => __kl.dukkan(0)); await q.locator('#rkAkce').tap(); await q.waitForFunction(() => document.querySelector('.kese span')); assert.equal(await q.evaluate(() => document.querySelector('.kese span').textContent), T.yok); assert.equal(await q.evaluate(() => __kl.K.ak), a0);
    assert.deepEqual(await q.evaluate(() => __rk.cagri.map(c => c[0])), ['requestConsentInfo', 'requestConsentInfo'], 'izin alınamadıysa reklam istenmez; basışta yalnız izin sorgusu bir kez yeniden denenir'); await sigar(q, ad('izin-yok'), true); p = q; }
  // İzin formu bölümün üstünde açılınca süre ve giriş durur; kapanınca sürer. Form takılırsa (pencere yok) 3 sn sonraki dokunuş oyunu açar
  await p.context().close();
  { const c = await b.newContext({ viewport: { width: boy[0], height: boy[1] }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }), q = await c.newPage(); q.on('pageerror', e => hata.push(e.message)); await q.addInitScript(kayit, [dil, 10]); await q.addInitScript(kopru, platform);
    await q.addInitScript(() => { const eski = Capacitor.nativePromise; Capacitor.nativePromise = (e, is, v) => { if (e === 'AdMob' && is === 'requestConsentInfo') { __rk.cagri.push([is, v]); return new Promise(r => { __rk.bilgi = () => r({ status: 'REQUIRED', isConsentFormAvailable: true, canRequestAds: false }); }); } if (e === 'AdMob' && is === 'showConsentForm') return new Promise(r => { __rk.form = () => r({ status: 'OBTAINED', canRequestAds: true }); }); return eski(e, is, v); }; });
    const hamle = async () => { const k = coz(await q.evaluate(() => JSON.parse(JSON.stringify(__kl.s)))).yol[0], h = await q.evaluate(() => __kl.s.hamle); await q.evaluate(k => __kl.bas(k), k); return await q.evaluate(() => __kl.s.hamle) - h; };
    await q.goto(adr); await q.waitForFunction(() => window.__kl && !__kl.mesgul); await gir(q); await q.waitForFunction(() => __rk.bilgi, null, { timeout: 15000 }); assert.equal(await hamle(), 1, 'bilgi beklenirken oyun sürer'); await sakin(q);
    await q.evaluate(() => __rk.bilgi()); await q.waitForFunction(() => __rk.form); const k0 = await q.evaluate(() => __kl.s.kal); await q.waitForTimeout(1500); assert.equal(await q.evaluate(() => __kl.s.kal), k0, 'form açıkken süre durur'); assert.equal(await hamle(), 0, 'form açıkken giriş durur');
    await q.locator('#menuB').tap(); assert.equal(await q.locator('#perde.a').count(), 0, 'form açıkken Mola açılmaz'); await q.waitForTimeout(1800); await q.locator('#ust').dispatchEvent('pointerdown'); await q.waitForTimeout(600); assert(await q.evaluate(() => __kl.s.kal) < k0, 'takılan form oyunu kilitlemez'); assert.equal(await hamle(), 1);
    // İkinci oturum: önce pencere (dükkân) açık, reklam bekler; kapanınca form gelir, form bitince süre sürer
    await q.reload(); await q.waitForFunction(() => window.__kl && !__kl.mesgul); await q.evaluate(() => __kl.dukkan(0)); await q.waitForTimeout(2000); assert.equal(await q.evaluate(() => __rk.cagri.length), 0, 'kart açıkken izin akışı başlamaz'); await q.locator('#tm').tap(); await gir(q);
    await q.waitForFunction(() => __rk.bilgi, null, { timeout: 5000 }); await q.evaluate(() => { __kl.K.bil = undefined; __kl.K.b = 10; }); assert.equal(await q.evaluate(() => __kl.bilSor()), false, 'izin akışı sürerken bildirim kartı açılmaz');
    await q.evaluate(() => __rk.bilgi()); await q.waitForFunction(() => __rk.form); const k1 = await q.evaluate(() => __kl.s.kal); await q.evaluate(() => __rk.form()); if (!await q.evaluate(() => __kl.s.hamle)) await hamle(); await q.waitForTimeout(800); assert(await q.evaluate(() => __kl.s.kal) < k1 + 3000, 'form kapanınca sürer'); assert.equal(await q.evaluate(() => __kl.bilSor()), true, 'akış bitince kart yine sorulabilir');
    p = q; }
  // Meydan okumada dükkânda da teklif yok; 2 kat akçeden sonra yeniden açılınca sayaç toplamı gösterir (hareket açıkken)
  await p.context().close(); p = await ac(dil, boy, platform, 12); await p.evaluate(() => { const g = +new Date().toLocaleDateString('sv').replaceAll('-', ''); __kl.baslat(0, g, { b: g }); __kl.dukkan(0); }); await yok(p, 'meydan dükkân'); assert.equal(await p.locator('.rks').count(), 0);
  await p.evaluate(() => { document.querySelector('#tm').click(); __kl.baslat(12); }); await sakin(p); await kazan(p); await izle(p, '#rkKat', 'ok'); const iki = await p.evaluate(() => __kl.s.od.top + __kl.s.od.kat); await p.emulateMedia({ reducedMotion: 'no-preference' }); await p.reload(); await p.waitForSelector('#ileri', { timeout: 30000 }); await p.waitForTimeout(2500); assert.equal(await p.evaluate(() => +document.querySelector('#say').textContent), iki, 'yeniden açılışta 2 kat toplamı');
  await p.context().close(); console.log('tamam:', dil, boy.join('x'), platform);
}
await b.close(); srv.close(); assert.deepEqual(hata, [], 'sayfa hatası'); console.log('Reklam kontrolü geçti →', out);
