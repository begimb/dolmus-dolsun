// Tarayıcıda (window.ddAds yok) ödüllü reklam yok ve ödül bedava verilmez (begim 2026-12-26). Playwright ile kontrol eder.
// Kullanım: node scripts/reklam_web_kontrol.mjs [www/index.html]
// 1) Bölüm sonu: reklam düğmesi gizli; zorla tıklansa da jeton gelmez. "Devam" bir sonraki bölümü açar.
// 2) Süre bitti (kayıp): reklamla ek süre düğmesi gizli, jetonla ek süre duruyor.
// 3) Kumbara ve garajın elmas kutusu: düğme kapalı, "Uygulamada" yazıyor.
// 4) Uygulama yolu (sahte window.ddAds ile): düğmeler görünür; reklam yoksa ödül yok + "Reklam şu an yok", düğme geri açılır;
//    reklam tamamlanınca ödül; "Sonraki bölüm" ddAds.interstitialAfterLevel(n)'i çağırır.
import { createRequire } from 'node:module';
import { resolve, join } from 'node:path';
import { execSync } from 'node:child_process';

const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright'); } catch { pw = require(join(execSync('npm root -g').toString().trim(), 'playwright')); }

const html = process.argv[2] || 'www/index.html';
const url = 'file://' + resolve(html) + '?level=4&city=istanbul';
let browser;
try { browser = await pw.chromium.launch({ channel: 'chrome' }); } catch { browser = await pw.chromium.launch(); }
const page = await (await browser.newContext({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true, locale: 'tr-TR' })).newPage();
const errors = [];
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
const fail = [];
const check = (ok, msg) => { console.log((ok ? 'GEÇTİ ' : 'KALDI ') + msg); if (!ok) fail.push(msg); };

// Açılış/tanıtım pencerelerini kapat, süreyi aç ve yolcuların bir kısmını gönderilmiş say, süreyi bitir.
// %75+ → "Süre bitti, ama geçtin" (bölüm sonu), azı → "Yolcular isyan etti" (kayıp). Hedef düğme görünene dek tekrarla.
async function endLevel(pct, target) {
  await page.evaluate(pct => { const d = window.__dd; d.level.time = 60; d.state.qi = Math.ceil(d.state.queue.length * pct); }, pct);
  for (let i = 0; i < 25; i++) {
    const ok = await page.evaluate(target => {
      document.querySelectorAll('.overlay,#coach,.banner').forEach(e => { if (!e.querySelector(target)) e.remove(); });
      if (document.querySelector(target)) return true;
      if (window.__dd.state.status === 'play') window.__dd.setTime(0.05);
      return false;
    }, target);
    if (ok) { await page.waitForTimeout(300); return; }
    await page.waitForTimeout(300);
  }
  throw new Error('ekran açılmadı: ' + target);
}

await page.goto(url);
await page.waitForTimeout(1500);
check(await page.evaluate(() => !window.ddAds), 'tarayıcıda window.ddAds yok');
const gorunur = sel => page.evaluate(sel => { const e = document.querySelector(sel); return !!e && e.getClientRects().length > 0; }, sel);

await endLevel(0.8, '#x2');
const c0 = await page.evaluate(() => window.__dd.coins);
check(!(await gorunur('#x2')) && await gorunur('#next'), 'bölüm sonu: reklam düğmesi gizli, "Devam" görünüyor');
await page.evaluate(() => document.querySelector('#x2').click());
await page.waitForTimeout(1600);
const st0 = await page.evaluate(() => ({ c: window.__dd.coins, toast: [...document.querySelectorAll('.toast')].map(t => t.textContent).join('|') }));
check(st0.c === c0 && st0.toast.includes('Reklamlı ödül uygulamada'), `bölüm sonu: zorla tıklanınca jeton gelmedi (${c0} → ${st0.c}; ${st0.toast})`);
await page.click('#next', { force: true });
await page.waitForTimeout(1500);
check(await page.evaluate(() => !document.querySelector('#x2')), '"Devam" kazanma ekranını kapattı');

await page.goto(url);
await page.waitForTimeout(1500);
await endLevel(0.1, '#cont');
check(!(await gorunur('#cont')) && await gorunur('#buy') && await gorunur('#retry'), 'süre bitti: reklamla ek süre gizli, jetonla ek süre ve "Baştan" görünüyor');
await page.evaluate(() => document.querySelector('#cont').click());
await page.waitForTimeout(1600);
const after = await page.evaluate(() => ({ s: window.__dd.state.status }));
check(after.s !== 'play', `süre bitti: zorla tıklanınca ek süre gelmedi (durum=${after.s})`);

// 3) Kumbara ve elmas kutusu
const kutu = await page.evaluate(() => {
  document.querySelectorAll('.overlay,#coach,.banner').forEach(e => e.remove()); localStorage.setItem('dd_pig', '300');
  window.__dd.dbg.showPig(); const b = document.querySelector('#brk'), pig = [b.disabled, b.textContent]; b.click();
  document.querySelectorAll('.overlay').forEach(e => e.remove());
  window.__dd.showGarage('gem'); const g = document.querySelector('#geAd');
  return { pig, kalan: localStorage.getItem('dd_pig'), gem: [g.disabled, g.querySelector('i').textContent] };
});
check(kutu.pig[0] && kutu.pig[1] === 'Uygulamada kırılır' && kutu.kalan === '300', `kumbara: düğme kapalı, "Uygulamada kırılır", jeton yerinde (${kutu.pig[1]})`);
check(kutu.gem[0] && kutu.gem[1] === 'Uygulamada', `elmas kutusu: reklam kapalı, "Uygulamada" (${kutu.gem[1]})`);

// 4) Uygulama yolu: sahte ddAds
await page.addInitScript(() => {
  window.__adMode = 'fail'; window.__int = [];
  window.ddAds = {
    rewarded(onReward, onFail) { setTimeout(() => (window.__adMode === 'fail' ? onFail('unavailable') : onReward()), 50); },
    interstitialAfterLevel(n) { window.__int.push(n); return Promise.resolve(false); },
  };
});
await page.goto(url);
await page.waitForTimeout(1500);
await endLevel(0.8, '#x2');
check(await page.evaluate(() => { const e = document.querySelector('#x2'); return e.getClientRects().length > 0 && !e.hidden; }), 'uygulama: reklam düğmesi görünüyor');
const a0 = await page.evaluate(() => window.__dd.coins);
const label = await page.textContent('#x2');
await page.click('#x2', { force: true });
await page.waitForTimeout(400);
const st = await page.evaluate(() => ({ c: window.__dd.coins, dis: document.querySelector('#x2').disabled, txt: document.querySelector('#x2').textContent, toast: [...document.querySelectorAll('.toast')].map(t => t.textContent).join('|') }));
check(st.c === a0 && st.toast.includes('Reklam şu an yok') && !st.dis && st.txt === label, `uygulama: reklam yoksa ödül yok, "Reklam şu an yok", düğme geri açıldı (${st.toast})`);
await page.evaluate(() => { window.__adMode = 'ok'; });
await page.click('#x2', { force: true });
await page.waitForTimeout(400);
check((await page.evaluate(() => window.__dd.coins)) - a0 === 30, 'uygulama: reklam tamamlanınca +30 jeton');
await page.click('#next', { force: true });
await page.waitForTimeout(800);
check(JSON.stringify(await page.evaluate(() => window.__int)) === '[4]' && await page.evaluate(() => !document.querySelector('#x2')), 'uygulama: "Sonraki bölüm" interstitialAfterLevel(4) çağırdı ve ilerledi');

check(errors.length === 0, `konsol hatası yok (${errors.length})${errors.length ? ': ' + errors.join(' | ') : ''}`);
await browser.close();
console.log(fail.length ? `SONUÇ: ${fail.length} KONTROL KALDI` : 'SONUÇ: TEMİZ');
process.exit(fail.length ? 1 : 0);
