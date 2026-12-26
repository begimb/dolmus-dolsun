// Şehir karıştırma ve ülke-dil kuralı (begim 2026-12-21), gerçek dokunuşlarla.
// Kullanım: node test/e2e/karistir.mjs [html] [ekran görüntüsü klasörü]
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { mkdirSync } from 'node:fs';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
// Gerçek kullanımdaki gibi http: file:// adresinde Chromium, yenilemeden hemen önceki localStorage yazımını düşürebiliyor
const html = readFileSync(resolve(process.argv[2] || 'source/game.html'));
const server = createServer((q, r) => { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.end(html); }).listen(0);
const url = `http://localhost:${server.address().port}/`, out = process.argv[3];
if (out) mkdirSync(out, { recursive: true });
const browser = await pw.chromium.launch().catch(() => pw.chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium' }));
const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, locale: 'tr-TR' });
// Türkçeyi Ayarlar'dan bir kez seçmiş, İstanbul'da 12. bölümde bir oyuncu
await ctx.addInitScript(() => { if (!localStorage.getItem('dd_country')) for (const [k, v] of Object.entries({ country: 'tr', city: 'istanbul', lang: 'tr', langPicked: true, tutDone: true, level: 12, maxLevel: 30, dailyDate: (d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`)(new Date()) })) localStorage.setItem('dd_' + k, JSON.stringify(v)); });
const page = await ctx.newPage(); const hata = []; page.on('pageerror', e => hata.push(e.message));
const shot = n => out && page.screenshot({ path: `${out}/${n}.png` });
const ls = k => page.evaluate(k => JSON.parse(localStorage.getItem('dd_' + k)), k);
const sec = async (ulke, sehir, mix) => {
  await page.evaluate(() => { document.querySelectorAll('.overlay').forEach(o => o.remove()); __dd.dbg.splash(); });
  await page.click('#chcity');
  if (ulke) await page.click(`.cty[data-c=${ulke}]`);
  if (sehir) await page.click(`.city[data-id=${sehir}]`);
  if (mix) await page.click(`.mix button[data-m=${mix}]`);
  await page.waitForTimeout(150);
};
// Dil değişince sayfa yenilenir: yeni sayfanın açılmasını bekle
const dil = l => page.waitForFunction(l => window.__dd && document.documentElement.lang === l, l, { timeout: 8000 });
// Şehre dokununca oyun kendiliğinden başlar; karıştırmada Devam'a basılır
const tamam = async () => { await page.waitForTimeout(300); if (await page.evaluate(() => !!document.querySelector('.overlay .mix'))) await page.click('.overlay #ok'); await page.waitForTimeout(900); };
const sehirler = (a, b) => page.evaluate(([a, b]) => { const r = []; for (let n = a; n <= b; n++) { __dd.startLevel(n, { banner: false }); r.push(document.getElementById('ttl').textContent); } return r; }, [a, b]);
await page.goto(url + '?fast&noboost&nosurprise&nobulut');
await dil('tr');

// 1) İspanya / Barselona, hep aynı şehir → Türkçe seçili kalmış olsa da oyun İngilizce
await sec('es'); await shot('1-secim-ispanya'); await page.click('.city[data-id=barcelona]'); await tamam();
await dil('en');
assert.match(await page.textContent('#lvl'), /^Level 12/);
assert.deepEqual([...new Set(await sehirler(1, 30))], ['Barcelona']);

// 2) Ülke içinde karıştır → yalnız Madrid ve Barselona, art arda aynısı yok
await sec(null, null, 'country'); await shot('2-secim-ulke'); await tamam();
let r = await sehirler(1, 40);
assert.deepEqual([...new Set(r)].sort(), ['Barcelona', 'Madrid']);
assert.ok(r.every((x, i) => !i || x !== r[i - 1]), 'art arda aynı şehir: ' + r);

// 3) Dünyayı karıştır → bütün şehirler, art arda aynısı yok, sayfa yenilenince sıra aynı
await sec(null, null, 'world'); await shot('3-secim-dunya'); await tamam();
r = await sehirler(1, 100);
const kac = await page.evaluate(() => Object.keys(CITIES).length - 2);
assert.equal(new Set(r).size, kac); assert.equal(new Set(r.slice(0, kac)).size, kac);
assert.ok(r.every((x, i) => !i || x !== r[i - 1]), 'art arda aynı şehir');
await page.reload(); assert.deepEqual(await sehirler(1, 100), r);
await page.evaluate(() => { __dd.startLevel(5); __dd.dbg.showMap(); }); await shot('4-harita');

// 4) Bir şehre dokunmak karıştırmayı kapatır
await sec('es', 'madrid'); await tamam();
assert.equal(await ls('mix'), 'off'); assert.deepEqual([...new Set(await sehirler(1, 10))], ['Madrid']);

// 5) Yabancı ülkedeyken Ayarlar'dan Türkçe seçilirse kalır; ülke değişince yine ülkeye uyar
await page.evaluate(() => document.querySelectorAll('.overlay,#splash').forEach(o => o.remove()));
await page.click('#snd'); await page.click('.seg [data-l=tr]'); await page.waitForTimeout(600);
await dil('tr');
await sec('fr', 'paris'); await tamam();
await dil('en');
// 6) Türkiye'ye dönünce Türkçe; tek şehirli ülkede "ülkeyi karıştır" görünmez
await sec('other'); assert.equal(await page.isVisible('.mix button[data-m=country]'), false);
await sec('tr', 'izmir'); await tamam();
await dil('tr');
assert.deepEqual(hata, []);
await browser.close(); server.close(); console.log('SONUÇ: GEÇTİ');
