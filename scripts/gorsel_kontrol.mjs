// Atlas Stüdyo görsel kontrol: bir HTML oyunu/uygulamayı 4 ekran boyutunda açar,
// ekran görüntüsü alır, yatay taşma, ekran dışı düğme, küçük dokunma hedefi, örtülen düğme, kesilen yazı ve konsol hatalarını raporlar.
// Kullanım: node scripts/gorsel_kontrol.mjs <html> <çıktı klasörü> [url parametreleri] [tıklanacak seçiciler, virgülle]
//        ya da node scripts/gorsel_kontrol.mjs --tur <html> <çıktı klasörü> [url parametreleri]
//        --tur: Dolmuş Dolsun turu, tr-TR ve en-US: açılış, oyun, garaj, hazine durağı, bölüm sonu, kaybetme (window.__dd ile açılır)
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

const args = process.argv.slice(2), tur = args.includes('--tur');
const [html, outDir = 'gorsel-kontrol', query = '', clicks = ''] = args.filter(a => a !== '--tur');
if (!html) { console.error('kullanım: node scripts/gorsel_kontrol.mjs <html> [çıktı] [parametre] [seçiciler]'); process.exit(2); }
mkdirSync(outDir, { recursive: true });
const url = 'file://' + resolve(html) + (query ? '?' + query : '');
const sizes = [
  { ad: 'kucuk-telefon', width: 360, height: 640, mobile: true },
  { ad: 'telefon', width: 393, height: 852, mobile: true },
  { ad: 'tablet', width: 820, height: 1180, mobile: true },
  { ad: 'masaustu', width: 1440, height: 900, mobile: false },
];

// ---- Tur: her ekran [ad, görünmesi gereken seçici, bekleme ms, açan kod]. Kod tarayıcıda, tertemiz sahnede çalışır.
const BOLUM = 12;
const TUR = [
  ['acilis-ilk', '#splash #play', 1500, null], // kaydı olmayan yeni oyuncu
  ['acilis', '#splash #play', 1500, () => __dd.dbg.splash()],
  ['oyun', '#lot', 1200, () => {}],
  ['garaj', '.gar', 900, () => __dd.showGarage()],
  ['hazine', '.chestcard', 1100, () => __dd.showChests(() => {})],
  ['bolum-sonu', '.card.win', 3800, () => __dd.onWin()],
  ['kaybetme', '.losecard', 1200, async () => { for (const i of [0, 1, 2]) { __dd.onTap(i); await new Promise(r => setTimeout(r, 900)); } document.querySelectorAll('.overlay').forEach(o => o.remove()); __dd.onLose(); }],
  ['kaybetme-sure', '.losecard', 1200, () => __dd.onLose({ time: true })],
];
const DILLER = [
  { dil: 'tr-TR', kayit: { country: 'tr', city: 'istanbul', lang: 'tr' } },
  { dil: 'en-US', kayit: { country: 'us', city: 'newyork', lang: 'en' } },
];
// Deneyimli oyuncu: kilitler açık, tanıtım pencereleri görülmüş, günlük ödül alınmış
const d = new Date();
const KAYIT = { level: BOLUM, maxLevel: 30, coins: 1240, gems: 37, streak: 2, tutDone: true, typesSeen: [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16], dailyDate: `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}` };
for (const k of ['mini', 'extra', 'depart', 'time', 'bonus', 'hidden', 'lock', 'loseTip', 'math']) KAYIT[k + 'Seen'] = true;
// İki sürümün görüntüsü karşılaştırılabilsin diye rastgelelik sabit; kayıt yalnız ilk açılışta yazılır
const hazirla = kayit => {
  let t = 7; Math.random = () => { t = (t + 0x6D2B79F5) | 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  if (kayit && !localStorage.getItem('dd_country')) for (const k in kayit) localStorage.setItem('dd_' + k, JSON.stringify(kayit[k]));
};

// Tarayıcıda çalışır. Tam ekran pencerenin altında kalan öğeler hiçbir ölçüye girmez (yanlış alarm olmasın).
const olc = () => {
  const W = innerWidth, H = innerHeight, SEC = 'button, a, [role=button], input';
  const tasma = document.documentElement.scrollWidth > W + 1;
  const disarda = [], kucuk = [], orten = [], kesik = [];
  const gorunur = el => { const r = el.getBoundingClientRect(); return r.width && r.height && el.checkVisibility({ opacityProperty: true, visibilityProperty: true }); };
  const adi = el => (el.id ? '#' + el.id : el.tagName.toLowerCase() + (el.classList[0] ? '.' + el.classList[0] : '')) + ' ' + (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 24);
  const akraba = (a, b) => a.contains(b) || b.contains(a);
  const pencerede = (ust, el) => { for (let n = ust; n && !n.contains(el); n = n.parentElement) { const r = n.getBoundingClientRect(); if (r.width >= Math.min(W * .6, 400) && r.height >= H * .6) return true; } return false; };
  for (const el of document.querySelectorAll(SEC)) {
    const r = el.getBoundingClientRect();
    if (!gorunur(el)) continue;
    if (r.right <= 0 || r.left >= W || r.bottom <= 0 || r.top >= H) continue; // bilerek ekran dışında / kaydırınca görünen
    const ad = (el.id ? '#' + el.id : el.tagName.toLowerCase()) + ' ' + (el.textContent || '').trim().slice(0, 20);
    if (r.right > W + 1 || r.left < -1) disarda.push(ad); // kısmen kesik
    if (r.width < 32 || r.height < 32) kucuk.push(`${ad} (${Math.round(r.width)}x${Math.round(r.height)})`);
    // Örtülme: öğe üstünde 5x5 nokta; en az 6'sında (alanın ~%24'ü) dokunuş başka öğeye gidiyorsa
    const kim = new Map(); let alt = false;
    for (let i = 0; i < 25 && !alt; i++) {
      const x = r.left + r.width * (.06 + .22 * (i % 5)), y = r.top + r.height * (.06 + .22 * Math.floor(i / 5));
      const u = document.elementFromPoint(x, y);
      if (!u || akraba(el, u)) continue;
      if (pencerede(u, el)) { if (u.closest(SEC) || i === 12) alt = !u.closest(SEC); continue; }
      const b = u.closest(SEC) || u; if (!akraba(b, el)) kim.set(b, (kim.get(b) || 0) + 1);
    }
    if (!alt) for (const [b, n] of kim) if (n >= 6) orten.push(`${adi(el)} ← ${adi(b)} (%${n * 4})`);
  }
  // Kesilen yazı: yazının gerçek kutusu, onu kırpan atadan, düğmesinden ya da ekrandan taşıyor mu
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), rg = document.createRange();
  while (w.nextNode()) {
    const n = w.currentNode, el = n.parentElement;
    if (!n.nodeValue.trim() || el.closest('script,style,svg,[aria-hidden=true]') || !gorunur(el)) continue;
    if (el.offsetWidth < 3 || getComputedStyle(el).backgroundImage.includes('url(')) continue; // yalnız ekran okuyucuya yazı / yazı yerine resim (emoji çizimleri)
    rg.selectNodeContents(n); const t = rg.getBoundingClientRect();
    const u = document.elementFromPoint(t.left + t.width / 2, t.top + t.height / 2);
    if (t.width < 2 || !u || (!akraba(u, el) && pencerede(u, el))) continue; // ekran dışında ya da pencerenin altında
    let yatay = Math.max(t.right - W, -t.left), dikey = 0, nokta = false;
    for (let a = el; a && a !== document.body; a = a.parentElement) {
      const s = getComputedStyle(a), r = a.getBoundingClientRect(); if (s.display === 'inline') continue;
      if (/auto|scroll/.test(s.overflowX + s.overflowY)) break; // kaydırılabilir: kesik sayılmaz
      if (/hidden|clip/.test(s.overflowX) || a.matches(SEC)) { yatay = Math.max(yatay, t.right - r.right, r.left - t.left); if (s.textOverflow === 'ellipsis' && t.right > r.right + .1) nokta = true; } // "İstanb…": 1 px taşma bile harf yutar
      if (/hidden|clip/.test(s.overflowY)) dikey = Math.max(dikey, t.bottom - r.bottom, r.top - t.top);
    }
    if (nokta || yatay > 2 || dikey > t.height * .3) kesik.push(`"${n.nodeValue.trim().slice(0, 30)}" ${adi(el).split(' ')[0]} (${Math.round(Math.max(yatay, dikey))} px)`);
  }
  return { tasma, scrollWidth: document.documentElement.scrollWidth, disarda, kucuk, orten, kesik };
};

let browser;
try { browser = await pw.chromium.launch({ channel: 'chrome' }); }
catch { browser = await pw.chromium.launch(); }

const rapor = { url, zaman: new Date().toISOString(), ekranlar: [] };
for (const s of tur ? [] : sizes) {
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
    const olcum = await page.evaluate(olc);
    rapor.ekranlar.push({ boyut: s.ad, adim, dosya, ...olcum });
  }
  rapor.ekranlar.filter(e => e.boyut === s.ad).forEach(e => e.konsolHatalari = hatalar);
  await ctx.close();
}
if (tur) for (const { dil, kayit } of DILLER) for (const s of sizes) {
  const klasor = join(outDir, dil); mkdirSync(klasor, { recursive: true });
  let ctx, page, hatalar = [];
  const ac = async k => {
    if (ctx) await ctx.close();
    ctx = await browser.newContext({ locale: dil, viewport: { width: s.width, height: s.height }, isMobile: s.mobile, hasTouch: s.mobile, deviceScaleFactor: 2 });
    await ctx.addInitScript(hazirla, k); page = await ctx.newPage();
    page.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
    page.on('pageerror', e => hatalar.push(String(e)));
    await page.goto(`file://${resolve(html)}?nobulut&nosurprise&noboost${k ? '&nosplash' : ''}${query ? '&' + query : ''}`);
  };
  for (const [i, [adim, secici, bekle, kod]] of TUR.entries()) {
    hatalar = [];
    if (i < 2) await ac(i ? { ...KAYIT, ...kayit } : null);
    try {
      if (kod) {
        await page.evaluate(n => { document.querySelectorAll('.overlay, .gar, #splash, .banner').forEach(o => o.remove()); __dd.startLevel(n, { banner: false }); }, BOLUM);
        await page.evaluate(kod);
      }
      await page.waitForTimeout(bekle);
      if (!await page.locator(secici).first().isVisible()) hatalar.push(`ekran açılmadı: ${secici}`);
    } catch (e) { hatalar.push(`${adim} açılamadı: ${String(e).split('\n')[0]}`); }
    const dosya = join(klasor, `${s.ad}-${i}-${adim}.png`);
    await page.screenshot({ path: dosya });
    rapor.ekranlar.push({ boyut: `${dil}/${s.ad}`, adim, dosya, ...await page.evaluate(olc), konsolHatalari: hatalar });
  }
  await ctx.close();
}
await browser.close();
writeFileSync(join(outDir, 'rapor.json'), JSON.stringify(rapor, null, 2));
const sorun = rapor.ekranlar.filter(e => e.tasma || e.disarda.length || e.orten.length || e.kesik.length || e.konsolHatalari.length);
for (const e of rapor.ekranlar) console.log(`${e.boyut}/${e.adim}: taşma=${e.tasma} dışarıda=${e.disarda.length} küçük=${e.kucuk.length} örten=${e.orten.length} kesik=${e.kesik.length} hata=${e.konsolHatalari.length}`);
if (tur) for (const e of sorun) console.log(`  ${e.dosya}: ` + [...e.disarda.map(x => 'dışarıda ' + x), ...e.orten.map(x => 'örten ' + x), ...e.kesik.map(x => 'kesik ' + x), ...e.konsolHatalari.map(x => 'hata ' + x)].join(' | '));
console.log(sorun.length ? `SONUÇ: SORUN VAR (${sorun.length} ekran)` : 'SONUÇ: TEMİZ');
console.log('rapor: ' + join(outDir, 'rapor.json'));
