// Dil kontrolü: yabancı ülkede ekranda Türkçe metin kalmasın (begim 2026-12-21).
// Kullanım: node test/e2e/dil.mjs [html]   → her yabancı şehirde bölüm, soru, pencere ve bölüm sonu ekranlarını gezer.
// İki ölçü: sözlükte karşılığı olmayan metinler (__i18nMiss) ve ekranda görünen Türkçe harf/sözcükler.
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
// Gerçek kullanımdaki gibi http: file:// adresinde Chromium, yenilemeden hemen önceki localStorage yazımını düşürebiliyor
const html = readFileSync(resolve(process.argv[2] || 'source/game.html'));
const server = createServer((q, r) => { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.end(html); }).listen(0);
const url = `http://localhost:${server.address().port}/`;
const launch = () => pw.chromium.launch().catch(() => pw.chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium' }));
const browser = await launch();
const bul = new Map(); const ekle = (m, yer) => { if (!bul.has(m)) bul.set(m, yer); };
const hatalar = [];
// İki dilde aynı yazılan özel adlar (soru şıkları)
const AYNI = new Set(`ABCD{n}|Boston|Florida|Sears Tower|Hancock Tower|Trump Tower|Ohio|Illinois|Michigan|Tube|Metro|L|Alcatraz|Rikers|Sing Sing|Oregon|Nevada|{r} Street|Georgia|Hawaii|Florida Keys|Art Deco|Pentagon|Hudson|Mississippi|Potomac|District of Columbia|{r} Center|Democratic City|Central {r}|Tokyo|British Museum|The Tube|The Line|The Ring|Oasis|ABBA|U{n}|Metrolink|Overground|Spree|Elbe|Hamburg|Oktoberfest|Tomatina|Big Ben|Glockenspiel|Fiat|BMW|Renault|Isar|Lyon|Loire|Louvre|Orsay|Champs-Élysées|Oxford Street|Bouillabaisse|Ratatouille|Sacré-Cœur|Olympique de {r}|Tiber|Po|Arno|Notre-Dame|Picasso|Leonardo da Vinci|Van Gogh|La Scala|Uffizi|Santiago {r}|Wembley|Le Corbusier|Antoni Gaudí|Mimar Sinan|Volga|Neva|Don|Stalingrad|Volgograd|Leningrad|Lhasa|Badaling|Guilin|Hong Kong|Yen|Won|Yuan|Yangtze|{r} Tower|Burj Khalifa|Taipei {n}|Bollywood|Nollywood|Dabbawala|Goa|Agra|Jaipur|Bangalore`.split('|'));
async function ac(kayit, q = '') {
  const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, locale: 'tr-TR' });
  await ctx.addInitScript(k => { if (!localStorage.getItem('dd_country')) for (const [a, v] of Object.entries(k)) localStorage.setItem('dd_' + a, JSON.stringify(v)); }, kayit);
  const page = await ctx.newPage(); page.on('pageerror', e => hatalar.push(e.message));
  await page.goto(url + '?fast&nosurprise&nobulut' + q); return { ctx, page };
}
// Ekranda kalan Türkçe: çevirmen dışı (translate=no) özel adlar hariç
const tara = page => page.evaluate(() => {
  const TR = /[ğĞşŞıİ]|(?<!\p{L})(ve|bir|bu|için|ile|bölüm|yolcu|durak|jeton|araç|şoför|görev|puan|süre|yer|kişi|hafta|haftası|gün|tur)(?!\p{L})/iu, out = [];
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) { const n = w.currentNode, p = n.parentElement; if (!p || p.closest('script,style,[translate=no]')) continue; const s = n.nodeValue.trim(); if (s && TR.test(s) && s !== 'Türkçe' && s !== 'Türkiye') out.push(s); }
  // Araç üstündeki BÜYÜK harfli güzergâh adları özel addır, sözlük istemez
  const ad = new Set(Object.values(CITIES).flatMap(c => c.routes.map(x => x.toLocaleUpperCase('en'))));
  return { out, miss: [...window.__i18nMiss].filter(x => !ad.has(x)) };
});
const topla = async (page, yer) => { await page.waitForTimeout(30); const r = await tara(page); r.out.forEach(x => ekle('EKRAN ' + x, yer)); r.miss.filter(x => !AYNI.has(x) && /\p{L}/u.test(x.replace(/\{[rn]\}/g, ''))).forEach(x => ekle('SÖZLÜK ' + x, yer)); };

const { ctx: c0, page: p0 } = await ac({ country: 'es', city: 'madrid' });
const ulkeler = await p0.evaluate(() => Object.fromEntries(Object.entries(COUNTRIES).filter(([k]) => k !== 'tr').map(([k, c]) => [k, c.cities])));
await c0.close();
for (const [country, cities] of Object.entries(ulkeler)) for (const city of cities) {
  const today = new Date(), d = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
  // Eski kayıt: dil Türkçe seçili kalmış (begim'in telefonu) → yine de İngilizce açılmalı
  const { ctx, page } = await ac({ country, city, lang: 'tr', langPicked: true, tutDone: true, level: 5, maxLevel: 100, coins: 9999, gems: 99, dailyDate: d });
  const yer = country + '/' + city;
  if (await page.evaluate(() => document.documentElement.lang) !== 'en') hatalar.push(yer + ': dil İngilizce değil');
  await topla(page, yer + ' açılış');
  for (const n of [1, 4, 7, 10, 15, 23, 45, 88, 100]) { await page.evaluate(n => { document.querySelectorAll('#splash').forEach(x => x.remove()); __dd.startLevel(n); }, n); await page.waitForTimeout(40); await topla(page, `${yer} bölüm ${n}`); }
  await page.evaluate(() => { for (const n of [3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36, 39, 42, 45]) { __dd.startLevel(n); for (let k = 0; k < 3; k++) { const q = __dd.quizQ(k); [q[0], ...q[1]].forEach(I18N.t); } } });
  await topla(page, yer + ' sorular');
  // Kaynaktaki bütün bildirim (toast) metinleri
  if (city === cities[0]) await page.evaluate(() => { for (const s of document.scripts) for (const m of s.textContent.matchAll(/toast\((['"])((?:(?!\1).)+)\1/g)) I18N.t(m[2]); });
  if (city === cities[0]) for (const ad of ['showEvent', 'boostPick', 'miniIntro', 'showWheel', 'showMap', 'daily', 'showQuiz', 'finale', 'showCloud', 'splash', 'showGarage', 'showTasks', 'showBoard', 'showChests', 'onWin', 'onLose']) {
    await page.evaluate(ad => { document.querySelectorAll('.overlay,#splash').forEach(o => o.remove()); __dd.startLevel(12); document.querySelectorAll('.overlay').forEach(o => o.remove()); try { (__dd.dbg[ad] || __dd[ad])(() => {}); } catch (e) { console.log(ad, e.message); } }, ad);
    await page.waitForTimeout(150); await topla(page, `${yer} ${ad}`);
  }
  await page.evaluate(() => { document.querySelectorAll('.overlay,#splash').forEach(o => o.remove()); document.getElementById('snd').click(); }); await topla(page, yer + ' ayarlar');
  await page.evaluate(() => document.querySelector('#cty').click()); await topla(page, yer + ' şehir seçimi');
  await ctx.close();
}
// Bölüm başı kartı hızlı kipte çıkmaz: normal kipte 100 bölümün kartı
{
  const { ctx, page } = await ac({ country: 'es', city: 'madrid', tutDone: true }, '&noboost');
  await page.goto(url + '?noboost&nosurprise&nobulut');
  for (let n = 1; n <= 100; n++) { await page.evaluate(n => { document.querySelectorAll('#splash').forEach(x => x.remove()); __dd.startLevel(n); }, n); await topla(page, 'es/madrid kart ' + n); }
  // Yer adları çevrilmesin (Madrid'de "Sol" → "Left" oluyordu)
  const yanlis = await page.evaluate(() => Object.entries(CITIES).filter(([k]) => k !== 'diger').flatMap(([k, c]) => [...c.routes, ...c.stops].filter(x => I18N.t(x) !== x).map(x => `${k}: ${x} → ${I18N.t(x)}`)));
  yanlis.forEach(x => ekle('YER ADI ' + x, 'şehir listesi'));
  await ctx.close();
}
await browser.close(); server.close();
for (const [m, yer] of bul) console.log(`${m}   ← ${yer}`);
hatalar.forEach(x => console.log('HATA ' + x));
console.log(bul.size || hatalar.length ? `SONUÇ: ${bul.size} Türkçe metin, ${hatalar.length} hata` : 'SONUÇ: TEMİZ');
process.exit(bul.size || hatalar.length ? 1 : 0);
