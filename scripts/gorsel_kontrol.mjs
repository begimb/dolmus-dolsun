// Atlas Stüdyo görsel kontrol: bir HTML oyunu/uygulamayı 4 ekran boyutunda açar,
// ekran görüntüsü alır, yatay taşma, ekran dışı düğme, küçük dokunma hedefi ve konsol hatalarını raporlar.
// Kullanım: node scripts/gorsel_kontrol.mjs <html> <çıktı klasörü> [url parametreleri] [tıklanacak seçiciler, virgülle]
// Örnek:    node scripts/gorsel_kontrol.mjs www/index.html /tmp/gk 'level=4&city=istanbul' '#play'
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { execSync } from 'node:child_process';

const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright'); } catch {
  pw = require(join(execSync('npm root -g').toString().trim(), 'playwright'));
}

const [html, outDir = 'gorsel-kontrol', query = '', clicks = ''] = process.argv.slice(2);
if (!html) { console.error('kullanım: node scripts/gorsel_kontrol.mjs <html> [çıktı] [parametre] [seçiciler]'); process.exit(2); }
mkdirSync(outDir, { recursive: true });
const url = 'file://' + resolve(html) + (query ? '?' + query : '');
const sizes = [
  { ad: 'kucuk-telefon', width: 360, height: 640, mobile: true },
  { ad: 'telefon', width: 393, height: 852, mobile: true },
  { ad: 'tablet', width: 820, height: 1180, mobile: true },
  { ad: 'masaustu', width: 1440, height: 900, mobile: false },
];

let browser;
try { browser = await pw.chromium.launch({ channel: 'chrome' }); }
catch { browser = await pw.chromium.launch(); }

const rapor = { url, zaman: new Date().toISOString(), ekranlar: [] };
for (const s of sizes) {
  const ctx = await browser.newContext({ viewport: { width: s.width, height: s.height }, isMobile: s.mobile, hasTouch: s.mobile, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  const hatalar = [];
  page.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
  page.on('pageerror', e => hatalar.push(String(e)));
  await page.goto(url);
  await page.waitForTimeout(1200);
  const adimlar = ['acilis', ...clicks.split(',').filter(Boolean)];
  for (const [i, adim] of adimlar.entries()) {
    if (i > 0) {
      const el = page.locator(adim).first();
      if (await el.isVisible().catch(() => false)) { await el.click({ force: true }); await page.waitForTimeout(900); } // force: oyundaki araçlar sürekli hafif zıplıyor
      else { hatalar.push(`tıklanamadı (görünmüyor): ${adim}`); continue; }
    }
    const dosya = join(outDir, `${s.ad}-${i}-${adim.replace(/[^a-z0-9]/gi, '') || 'acilis'}.png`);
    await page.screenshot({ path: dosya });
    const olcum = await page.evaluate(() => {
      const W = innerWidth, H = innerHeight;
      const tasma = document.documentElement.scrollWidth > W + 1;
      const disarda = [], kucuk = [];
      for (const el of document.querySelectorAll('button, a, [role=button], input')) {
        const r = el.getBoundingClientRect(), st = getComputedStyle(el);
        if (!r.width || !r.height || st.visibility === 'hidden' || st.display === 'none' || +st.opacity === 0) continue;
        if (r.right <= 0 || r.left >= W || r.bottom <= 0 || r.top >= H) continue; // bilerek ekran dışında / kaydırınca görünen
        const ad = (el.id ? '#' + el.id : el.tagName.toLowerCase()) + ' ' + (el.textContent || '').trim().slice(0, 20);
        if (r.right > W + 1 || r.left < -1) disarda.push(ad); // kısmen kesik
        if (r.width < 32 || r.height < 32) kucuk.push(`${ad} (${Math.round(r.width)}x${Math.round(r.height)})`);
      }
      return { tasma, scrollWidth: document.documentElement.scrollWidth, disarda, kucuk };
    });
    rapor.ekranlar.push({ boyut: s.ad, adim, dosya, ...olcum });
  }
  rapor.ekranlar.filter(e => e.boyut === s.ad).forEach(e => e.konsolHatalari = hatalar);
  await ctx.close();
}
await browser.close();
writeFileSync(join(outDir, 'rapor.json'), JSON.stringify(rapor, null, 2));
const sorun = rapor.ekranlar.filter(e => e.tasma || e.disarda.length || e.konsolHatalari.length);
for (const e of rapor.ekranlar) console.log(`${e.boyut}/${e.adim}: taşma=${e.tasma} dışarıda=${e.disarda.length} küçük=${e.kucuk.length} hata=${e.konsolHatalari.length}`);
console.log(sorun.length ? `SONUÇ: SORUN VAR (${sorun.length} ekran)` : 'SONUÇ: TEMİZ');
console.log('rapor: ' + join(outDir, 'rapor.json'));
