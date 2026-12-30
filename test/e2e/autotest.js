// Dolmuş Dolsun otomatik oyun testi (uygulamanın İÇİNDE çalışır).
// Yalnız test derlemesine eklenir: python3 scripts/inject_pwa.py source/game.html www/index.html --autotest
// Gerçek oyuncu gibi düğmelere basar, bölümü çözücüyle oynar ve her adımı konsola yazar:
//   DDTEST STEP <ad>     adım başladı
//   DDTEST SHOT <ad>     şimdi ekran görüntüsü al (sonra SHOT_WAIT ms bekler)
//   DDTEST RELAUNCH      uygulamayı kapatıp yeniden aç (kaldığı yerden devam testi)
//   DDTEST PASS / DDTEST FAIL <neden>
// Sürücü: scripts/device_test.py (iPhone simülatörü / Android emülatörü) veya test/e2e/web.test.mjs (Playwright).
(function () {
  if (window.__ddAutotestStarted) return;
  window.__ddAutotestStarted = true;
  const PHASE_KEY = 'ddtest_phase', EXPECT_KEY = 'ddtest_expect';
  const SHOT_WAIT = window.DDTEST_SHOT_WAIT || 2500;
  const CITY = window.DDTEST_CITY || 'ankara', CITY_NAME = { istanbul: 'İstanbul', ankara: 'Ankara', izmir: 'İzmir', diger: '' }[CITY];
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  // Sürücü bağlıysa işaretler HTTP ile gider (konsol akışı simülatörde kopabiliyor); değilse konsola yazılır.
  const log = m => {
    if (driverOk) { console.log('DDLOG ' + m); req('/log?m=' + encodeURIComponent(m), 30000); }
    else console.log('DDTEST ' + m);
  };
  const $ = s => document.querySelector(s);
  const dd = () => window.__dd;
  let shotNo = 0;

  class Fail extends Error {}
  const check = (ok, why) => { if (!ok) throw new Fail(why); };

  // Sürücü 127.0.0.1:8765'te dinliyorsa ekran görüntüsünü ona isteriz ve çekim bitene kadar bekleriz
  // (simülatörde bir çekim 10-30 sn sürebiliyor). Ulaşamazsak konsola SHOT yazıp sabit süre bekleriz.
  const DRIVER = 'http://127.0.0.1:8765';
  let driverOk = false, reqErr = '';
  async function req(path, ms) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
    try { const r = await fetch(DRIVER + path, { signal: c.signal, cache: 'no-store' }); return r.ok; } catch (e) { reqErr = String(e && e.message || e); return false; } finally { clearTimeout(t); }
  }
  async function shot(name) {
    const n = String(++shotNo).padStart(2, '0') + '-' + name;
    if (window.__ddShot) { await sleep(400); await window.__ddShot(n); return; }
    if (driverOk) {
      // Emülatörde WebView yazılımla çizer ve ekrana geç yansır: iki kare çizilmesini bekle, sonra biraz daha.
      // Simülatör ekranı donunca requestAnimationFrame hiç gelmeyebiliyor: en çok 1 sn bekle, test orada asılı kalmasın.
      const raf = () => Promise.race([new Promise(r => requestAnimationFrame(() => r())), sleep(1000)]);
      await sleep(400); await raf(); await raf(); await sleep(2500);
      log('SHOTX ' + n);
      if (await req('/shot?n=' + encodeURIComponent(n), 300000)) return;
      log('WARN ekran görüntüsü alınamadı: ' + n); // altyapı sorunu, oyun hatası değil: testi düşürmez
      return;
    }
    log('SHOT ' + n);
    await sleep(SHOT_WAIT);
  }
  async function until(fn, why, ms = 20000) {
    const t0 = Date.now();
    for (;;) {
      let v; try { v = fn(); } catch (e) { v = null; }
      if (v) return v;
      if (Date.now() - t0 > ms) throw new Fail('zaman aşımı: ' + why);
      await sleep(100);
    }
  }
  function click(el, why) {
    check(el, 'bulunamadı: ' + why);
    el.scrollIntoView({ block: 'nearest' });
    const r = el.getBoundingClientRect(), o = { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 };
    el.dispatchEvent(new PointerEvent('pointerdown', o));
    el.dispatchEvent(new PointerEvent('pointerup', o));
    el.click();
  }
  const visible = el => el && el.getClientRects().length > 0;

  // Oyunun arada açtığı tanıtım/öğretici pencerelerini kapat. Bir şey kapattıysa true döner.
  function dismissExtras() {
    const c = $('#coach');
    if (c) {
      const b = c.querySelector('.bubble .btn');
      if (b) { click(b, 'öğretici düğmesi'); return 'coach-btn'; }
      const t = dd().tut;
      if (t && t.lane >= 0) { click($(`#lot .veh.front[data-lane="${t.lane}"]`), 'öğreticideki araç'); return 'coach-tap'; }
      return false;
    }
    for (const o of [...document.querySelectorAll('.overlay')].reverse()) {
      if (o.querySelector('#next') || o.querySelector('#retry') || o.querySelector('.cities')) continue;
      const ch = o.querySelector('button.chest:not(:disabled):not(.open)');
      if (ch && o.querySelector('.key.on')) { click(ch, 'hazine sandığı'); return 'chest'; }
      const opt = o.querySelector('.opt:not([disabled])');
      if (opt) { click(opt, 'bilgi yarışması şıkkı'); return 'quiz'; }
      const b = o.querySelector('#ok, #okE, #okT, #close, .card .btn.green');
      if (b) { click(b, 'bilgi penceresi'); return 'overlay'; }
    }
    return false;
  }

  // Bölümü çözücüyle sonuna kadar oyna. Kazanınca bölüm sonu penceresini döndürür.
  async function playLevel({ shotAfter = 0, name = 'bolum' } = {}) {
    let moves = 0, shotDone = !shotAfter;
    for (let guard = 0; guard < 400; guard++) {
      const win = [...document.querySelectorAll('.overlay')].find(o => o.querySelector('#next'));
      if (win) return win;
      const lose = [...document.querySelectorAll('.overlay')].find(o => o.querySelector('#retry'));
      if (lose) throw new Fail('bölüm kaybedildi: ' + (lose.querySelector('.why') || lose).textContent.trim().slice(0, 120));
      if (dismissExtras()) { await sleep(450); continue; }
      if (!shotDone && moves >= shotAfter && !document.querySelector('.overlay,#coach')) { shotDone = true; await sleep(300); await shot(name + '-oynaniyor'); continue; }
      const s = dd().state;
      if (dd().busy || !s || s.status !== 'play') { await sleep(150); continue; }
      const sol = window.solveFrom(s);
      check(sol && sol.length, 'çözücü yol bulamadı (bölüm çözülemez durumda)');
      const lane = sol[0];
      const el = await until(() => $(`#lot .veh.front[data-lane="${lane}"]`), 'öndeki araç ' + lane, 5000);
      click(el, 'araç ' + lane);
      moves++;
      await sleep(150);
      await until(() => !dd().busy, 'araç hareketinin bitmesi', 15000);
    }
    throw new Fail('bölüm 400 adımda bitmedi');
  }

  async function phase1() {
    log('STEP acilis');
    const sp = await until(() => $('#splash #play'), 'açılış ekranı');
    check(/Oyna/.test(sp.textContent), 'Oyna düğmesi yazısı');
    await sleep(800);
    await shot('acilis');

    // begim (2026-12-26): şehir seçimi artık 1. bölümden sonra
    click(sp, 'Oyna');
    await until(() => !$('#splash') && dd().state && dd().state.status === 'play', 'bölüm 1 açılması');
    check(!$('.overlay .cities'), 'ilk bölümden önce şehir sorulmamalı');

    log('STEP ogretici');
    await until(() => $('#coach'), 'öğretici (ilk bölüm)', 8000);
    await shot('ogretici');

    log('STEP bolum-1');
    const win1 = await playLevel({ shotAfter: 2, name: 'bolum-1' });
    log('STEP bolum-sonu');
    await sleep(1500);
    check(win1.querySelectorAll('.stars svg').length === 3, 'bölüm sonunda 3 yıldız yeri');
    check(!!win1.querySelector('.kasaNum') && +win1.querySelector('.kasaNum').dataset.to === dd().coins, 'bölüm sonunda kasa toplamı'); // 2026-12-22: yazı yerine jeton rozeti
    await shot('bolum-sonu');
    check(+localStorage.getItem('dd_maxLevel') >= 2, 'bölüm 2 açıldı');

    log('STEP sehir-secimi');
    click(win1.querySelector('#next'), 'Devam');
    const cities = await until(() => $('.overlay .cities'), 'şehir seçimi (1. bölümden sonra)');
    check(cities.querySelectorAll('.city').length >= 4, 'en az 4 şehir');
    await shot('sehir-secimi');
    click(cities.querySelector(`.city[data-id="${CITY}"]`), 'şehir ' + CITY);
    await sleep(300);
    check(cities.querySelector(`.city[data-id="${CITY}"]`).classList.contains('sel'), 'seçilen şehir işaretli');
    if ($('.overlay .cities')) click(cities.closest('.overlay').querySelector('#ok'), 'Devam');
    await until(() => localStorage.getItem('dd_city'), 'şehrin kaydedilmesi');
    check(localStorage.getItem('dd_city').includes(CITY), 'şehir kaydedildi');
    // Uygulamada (window.ddBildirim varsa) şehirden hemen sonra bildirim izni sorulur (begim 2026-12-30).
    // "Evet" sistem penceresini açar ve testi kilitler: "Şimdi değil" ile geçilir.
    if (window.ddBildirim) {
      const bn = await until(() => $('.overlay #bn'), 'bildirim izni sorusu (1. bölümden sonra)', 8000);
      await shot('bildirim-sorusu');
      click(bn, 'Şimdi değil');
    }

    log('STEP bolum-2');
    await until(() => dd().state && dd().state.status === 'play' && !document.querySelector('.overlay #next'), 'bölüm 2 açılması');
    check(JSON.parse(localStorage.getItem('dd_level')) === 2, 'kayıtlı bölüm 2');
    const win2 = await playLevel({ shotAfter: 1, name: 'bolum-2' });
    await sleep(1200);
    click(win2.querySelector('#next'), 'Sonraki bölüm');
    await until(() => JSON.parse(localStorage.getItem('dd_level')) === 3 && dd().state.status === 'play', 'bölüm 3 açılması');
    await sleep(2200);
    while (dismissExtras() && !$('#coach')) await sleep(400);

    log('STEP garaj');
    await until(() => !dd().busy && !dd().tut, 'garaj düğmesinin açılması');
    click($('#garage'), 'Garaj');
    const g = await until(() => $('.gar'), 'garaj ekranı');
    await sleep(700);
    await shot('garaj');
    const tabs = [...g.querySelectorAll('button')].filter(b => /Araç|Yolcu|Şoför/.test(b.textContent));
    if (tabs.length) { click(tabs[tabs.length - 1], 'garaj sekmesi'); await sleep(700); await shot('garaj-sekme'); }
    click($('.gar #gx'), 'garajı kapat');
    await until(() => !$('.gar'), 'garajın kapanması');

    const lvl = JSON.parse(localStorage.getItem('dd_level'));
    localStorage.setItem(EXPECT_KEY, JSON.stringify({ level: lvl, coins: dd().coins }));
    localStorage.setItem(PHASE_KEY, '2');
    await sleep(3000); // WebView depoya yazsın
    log('RELAUNCH');
  }

  async function phase2() {
    const exp = JSON.parse(localStorage.getItem(EXPECT_KEY) || '{}');
    shotNo = 10;
    log('STEP devam');
    const sp = await until(() => $('#splash #play'), 'açılış ekranı (yeniden açılış)');
    check(sp.textContent.includes('Bölüm ' + exp.level), `Oyna düğmesi "Bölüm ${exp.level}" göstermeli, gösterilen: "${sp.textContent.trim()}"`);
    const tag = $('#chcity');
    check(tag && (!CITY_NAME || tag.textContent.includes(CITY_NAME)), 'seçilen şehir hatırlandı');
    await sleep(1400);
    await shot('devam-acilis');
    for (let i = 0; i < 5 && dismissExtras(); i++) await sleep(500); // günlük ödül vb.
    check(dd().coins >= exp.coins, `jetonlar korunmalı (${dd().coins} < ${exp.coins})`);
    click($('#splash #play'), 'Oyna (devam)');
    await until(() => !$('#splash') && dd().state.status === 'play', 'kaldığı bölümün açılması');
    check(JSON.parse(localStorage.getItem('dd_level')) === exp.level, 'aynı bölümden devam');
    await sleep(2200);
    await shot('devam-bolum-' + exp.level);

    // Bulut kaydı: uygulama sunucuya ulaşıp ilerlemeyi yazmış olmalı (iPhone/Android WebView'de ağ + CORS)
    if (!window.__ddShot && !new URLSearchParams(location.search).has('nobulut')) {
      log('STEP bulut');
      const B = 'https://dolmus-bulut.nivo-web.workers.dev/v1';
      const acc = await until(() => JSON.parse(localStorage.getItem('ddb_hesap') || 'null'), 'bulut hesabı', 30000);
      const auth = { Authorization: 'Bearer ' + acc.id + '.' + acc.gizli };
      let rem = null;
      for (let i = 0; i < 20; i++) {
        rem = await fetch(B + '/kayit', { headers: auth }).then(r => r.json()).catch(() => null);
        if (rem && rem.d && JSON.parse(rem.d.level || '0') === exp.level) break;
        await sleep(1500);
      }
      check(rem && rem.d && JSON.parse(rem.d.level || '0') === exp.level, `bulutta ${exp.level}. bölüm kaydı olmalı (bulunan: ${rem && rem.d ? rem.d.level : 'yok'})`);
      click($('#home'), 'ana ekran');
      // 2026-12-22: "Başka cihazda devam" açılıştan Ayarlar'a taşındı
      await until(() => $('#splash #spset'), 'açılıştaki Ayarlar düğmesi');
      for (let i = 0; i < 5 && dismissExtras(); i++) await sleep(500);
      click($('#splash #spset'), 'Ayarlar');
      await until(() => $('#setCloud'), 'Başka cihazda devam et düğmesi');
      click($('#setCloud'), 'Başka cihazda devam et');
      await until(() => /^[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(($('#ccode') || {}).textContent || ''), 'taşıma kodu', 30000);
      await shot('bulut-kod');
      // Test hesabını sil: gerçek sıralamada görünmesin
      await fetch(B + '/hesap', { method: 'DELETE', headers: auth }).catch(() => {});
    }
    localStorage.removeItem(PHASE_KEY);
  }

  window.addEventListener('error', e => log('JSERROR ' + (e.message || e.error)));
  window.addEventListener('unhandledrejection', e => log('JSERROR ' + (e.reason && e.reason.message || e.reason)));

  async function main() {
    try {
      await until(() => window.__dd && window.solveFrom, 'oyunun yüklenmesi');
      const phase = localStorage.getItem(PHASE_KEY) || '1';
      // Yavaş simülatörde ilk istek uzun sürebiliyor: 6 kez dene (~30 sn)
      for (let i = 0; i < 6 && !window.__ddShot && !driverOk; i++) driverOk = await req('/ping', 5000) || (await sleep(i ? 1000 : 0), false);
      log('START faz ' + phase + ' · sürücü ' + (driverOk ? 'bağlı' : 'yok (' + reqErr + ')') + ' · ' + navigator.userAgent);
      if (phase === '1') await phase1();
      else { await phase2(); log('PASS'); }
    } catch (e) {
      log('FAIL ' + (e instanceof Fail ? e.message : 'beklenmeyen hata: ' + (e && e.stack || e)));
      try { await shot('hata'); } catch (_) {}
    }
  }
  if (document.readyState === 'complete') setTimeout(main, 300); else window.addEventListener('load', () => setTimeout(main, 300));
})();
