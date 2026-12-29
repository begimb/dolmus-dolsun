// Sanal oyuncu: Kilim'i telefonda (Pixel 7) ekrana dokunarak oynar, ölçer, ekran görüntüsü alır.
// Kullanım: node sanal_oyuncu.mjs [ilk=1] [son=12] [çıktı=/tmp/kilim-so] [dalgınlık=0.12] [tohum=1]
// Düşünme süresi beklenmez, saate eklenir (0,8-1,8 sn). Canlandırmalar hızlı oynar.
import { createRequire } from 'node:module'; import { createServer } from 'node:http'; import { readFile, mkdir, writeFile } from 'node:fs/promises'; import { join, extname } from 'node:path';
const rq = createRequire(import.meta.url), { chromium, devices } = rq('playwright'), M = rq('./motor.js'), C = rq('./cozum.js'), kok = import.meta.dirname;
const [ilk, sonB, out, dal, th] = [+(process.argv[2] || 1), +(process.argv[3] || 12), process.argv[4] || '/tmp/kilim-so', +(process.argv[5] || .12), +(process.argv[6] || 1)], q = { tohum: th }, rnd = () => M.rast(q);
await mkdir(out, { recursive: true });
const tip = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp' };
const srv = createServer(async (a, r) => { try { const b = await readFile(join(kok, a.url === '/' ? 'index.html' : a.url.split('?')[0])); r.writeHead(200, { 'content-type': tip[extname(a.url)] || (a.url === '/' ? tip['.html'] : 'font/woff2') }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(0);
const b = await chromium.launch(), page = await (await b.newContext({ ...devices['Pixel 7'], locale: 'tr-TR', reducedMotion: 'reduce' })).newPage(), hata = []; page.on('pageerror', e => hata.push(e.message));
const adr = `http://localhost:${srv.address().port}/`;
await page.goto(adr); await page.waitForFunction(() => window.__kl); if (ilk > 1) await page.evaluate(n => { for (let i = 1; i < n; i++) __kl.K.y[i] = 2; __kl.K.b = n; for (const k of ['kedi', 'bag', 'kap', 'tam', 'bon', 'sure', 'mek', 'seri']) __kl.K.gor[k] = 1; __kl.baslat(n); }, ilk);
const gun = []; let g = { deneme: 1, hamle: 0, sn: 0, yer: 0, zincir: 0, bos: 0, sure: 0, mek: 0 };
for (let n = ilk; n <= sonB;) {
  await page.waitForFunction(() => !__kl.mesgul, null, { timeout: 20000 });
  if (await page.$('#perde.a')) {
    if (await page.$('#ileri')) { const s = await page.evaluate(() => __kl.s); await page.screenshot({ path: join(out, `b${n}-bitti.png`) }); gun.push({ b: n, ...g, zincir: s.zincir, tamlar: s.tamlar, tepe: s.tepe, yildiz: M.yildiz(s) }); g = { deneme: 1, hamle: 0, sn: 3, yer: 0, bos: 0, sure: 0, mek: 0 }; if (n++ < sonB) await page.click('#ileri'); }
    else if (await page.evaluate(() => __kl.s.a.sn && __kl.s.kal <= 0) && ++g.sure && 0) {} else if (await page.$('#yer')) { await page.screenshot({ path: join(out, `b${n}-kayip.png`) }); g.yer++; g.sn += 3; await page.click('#yer'); } else { g.deneme++; g.sn += 3; if (g.deneme > 6) { gun.push({ b: n, ...g, birakti: 1 }); break; } await page.click('#tekrar'); }
    await page.waitForTimeout(80); continue;
  }
  const s = await page.evaluate(() => JSON.parse(JSON.stringify(__kl.s))), sec = [];
  s.yig.forEach((_, k) => { const t = M.kopya(s); if (M.yolla(t, k)) sec.push([k, t]); });
  if (s.mek && s.raf.length && (!sec.length || s.raf.length >= M.yerSay(s))) { const id = s.raf[C.altinSec(s)].id, yer = () => page.evaluate(i => __kl.raf(i), id); let [X, Y] = await yer(); for (let i = 0; i < 25; i++) { await page.waitForTimeout(60); const [x2] = await yer(); if (Math.abs(x2 - X) < .5) break; X = x2; } /* makara rafa uçarken dokunma: yerine oturmasını bekle (yoksa dokunuş kediye gidiyordu) */ g.mek++; await page.touchscreen.tap(X, Y); if (await page.evaluate(() => __kl.s.dokunan) === s.dokunan) hata.push(`b${n} mekik işlemedi`); continue; }
  if (!sec.length) { await page.waitForTimeout(100); continue; }
  const k = rnd() < dal ? sec[Math.floor(rnd() * sec.length)][0] : (sec.forEach(a => a[2] = C.deger(a[1], 1) + rnd() * .3), sec.sort((a, b) => b[2] - a[2])[0][0]);
  if (g.hamle === 5 && g.deneme === 1) await page.screenshot({ path: join(out, `b${n}-oyun.png`) });
  const [X, Y] = await page.evaluate(k => __kl.yer(k), k), o = s.dokunan; await page.touchscreen.tap(X, Y);
  const s2 = await page.evaluate(() => [__kl.s.hamle, __kl.s.dokunan]); if (s2[0] <= s.hamle) { hata.push(`b${n} hamle işlemedi`); if (hata.length > 5) break; }
  const dus = .8 + 1.6 * rnd() * rnd() + (rnd() < .15 ? 2 : 0); if (s.hamle) await page.evaluate(ms => { if (__kl.s.a.sn) __kl.s.kal = Math.max(1, __kl.s.kal - ms); }, dus * 1000); g.hamle++; g.sn += dus + .6; if (s2[1] === o) g.bos++;
}
await writeFile(join(out, 'rapor.json'), JSON.stringify({ dal, hata, gun }, null, 1));
console.log(`dalgın %${dal * 100} | bölüm ${ilk}-${sonB} | ${(gun.reduce((a, x) => a + x.sn, 0) / 60).toFixed(1)} dk | hata: ${hata.join('; ') || 'yok'}`);
for (const x of gun) console.log(`${x.b}: ${x.birakti ? 'BIRAKTI' : 'deneme ' + x.deneme} yer ${x.yer} hamle ${x.hamle} ${Math.round(x.sn)}sn yıldız ${x.yildiz} zincir ${x.zincir} raf en çok ${x.tepe} TAM ${x.tamlar} mekik ${x.mek} süre kaybı ${x.sure} boş hamle ${x.bos}`);
await b.close(); srv.close();
