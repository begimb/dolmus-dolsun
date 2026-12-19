// Web/PWA'da (window.ddAds yok) sahte reklam akışı hâlâ ödül veriyor mu? Tarayıcıda (playwright) kontrol eder.
// Kullanım: node scripts/reklam_web_kontrol.mjs [www/index.html]
// 1) Bölüm sonu: "Reklam izle: +30" → 1 sn sonra jeton +30, sonra "Sonraki bölüm" bir sonraki bölümü açar.
// 2) Süre bitti (kayıp): "Reklam: +15 sn" → oyun 15 sn ile devam eder.
// 3) Uygulama yolu (sahte window.ddAds ile): reklam yoksa ödül yok + "Reklam şu an yok", düğme geri açılır;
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
check(await page.evaluate(() => !window.ddAds), 'tarayıcıda window.ddAds yok (sahte akış)');

await endLevel(0.8, '#x2');
const c0 = await page.evaluate(() => window.__dd.coins);
await page.click('#x2', { force: true });
check((await page.textContent('#x2')).includes('Reklam oynuyor'), 'bölüm sonu: düğme "Reklam oynuyor…" oldu');
await page.waitForTimeout(1600);
const c1 = await page.evaluate(() => window.__dd.coins);
check(c1 - c0 === 30, `bölüm sonu: sahte reklam +30 jeton verdi (${c0} → ${c1})`);
await page.click('#x2', { force: true });
await page.waitForTimeout(1600);
check((await page.evaluate(() => window.__dd.coins)) - c1 === 50, 'bölüm sonu: 2. reklam +50 jeton');
await page.click('#next', { force: true });
await page.waitForTimeout(1500);
check(await page.evaluate(() => !document.querySelector('#x2')), '"Sonraki bölüm" kazanma ekranını kapattı');

await page.goto(url);
await page.waitForTimeout(1500);
await endLevel(0.1, '#cont');
await page.click('#cont', { force: true });
await page.waitForTimeout(1600);
const after = await page.evaluate(() => ({ t: window.__dd.timeLeft, s: window.__dd.state.status }));
check(after.s === 'play' && after.t > 10, `süre bitti: sahte reklam +15 sn verdi (durum=${after.s}, süre=${after.t.toFixed(1)})`);

// 3) Uygulama yolu: sahte ddAds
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
