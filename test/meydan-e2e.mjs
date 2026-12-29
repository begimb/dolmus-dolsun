// Uçtan uca Meydan Okuma testi: gerçek dokunuşlarla tek başına ve rakibe karşı oynanır; sunucu yerelde (Miniflare).
//   node test/meydan-e2e.mjs [ekran-klasörü]      (miniflare ve playwright gerekir)
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const kok = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const cikti = process.argv[2] || '/tmp/meydan-e2e';
fs.mkdirSync(cikti, { recursive: true });
const BULUT = 'https://dolmus-bulut.nivo-web.workers.dev';
const tipler = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const sunucu = http.createServer((q, r) => {
  let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(kok, 'www', p);
  if (!f.startsWith(path.join(kok, 'www')) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'Content-Type': tipler[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
await new Promise(r => sunucu.listen(0, '127.0.0.1', r));
const site = `http://127.0.0.1:${sunucu.address().port}/`;

const { Miniflare } = createRequire(import.meta.url)('miniflare'); // require: NODE_PATH ile başka yere kurulmuş miniflare de bulunur
const mf = new Miniflare({ modules: true, scriptPath: path.join(kok, 'bulut/worker.js'), d1Databases: { DB: 'meydan-e2e' } });
const db = await mf.getD1Database('DB');
for (const q of fs.readFileSync(path.join(kok, 'bulut/schema.sql'), 'utf8').replace(/--.*$/gm, '').split(';').map(s => s.trim()).filter(Boolean)) await db.prepare(q).run();
// Başka oyuncular: bugünün tahtasında 30 puan (uçlardan yazılır ki özet de dolsun), dünün tahtasında bölümü yakın bir rakip
const api = async (yol, { method = 'GET', auth, body } = {}) => { const r = await mf.dispatchFetch('http://x/v1' + yol, { method, headers: { ...(auth ? { Authorization: 'Bearer ' + auth.id + '.' + auth.gizli } : {}), 'Content-Type': 'application/json', 'CF-Connecting-IP': '10.1.' + Math.floor(Math.random() * 250) + '.' + Math.floor(Math.random() * 250) }, body: body === undefined ? undefined : JSON.stringify(body) }); return r.json(); };
const gunNo = t => { const d = new Date(t); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
const bugun = gunNo(Date.now()), dun = gunNo(Date.now() - 864e5);
for (let i = 0; i < 30; i++) await api('/meydan', { method: 'PUT', auth: await api('/hesap', { method: 'POST' }), body: { oyun: 'dolmus', gun: bugun, p: 300 + i * 20, lv: 40 + i, n: 'Oyuncu' + i } });
await api('/meydan', { method: 'PUT', auth: await api('/hesap', { method: 'POST' }), body: { oyun: 'dolmus', gun: dun, p: 480, lv: 13, n: 'Zeynep' } });

const browser = await chromium.launch();
const bekle = ms => new Promise(r => setTimeout(r, ms));
const kontrol = (kosul, mesaj) => { if (!kosul) throw new Error('BAŞARISIZ: ' + mesaj); console.log('✓', mesaj); };
const hatalar = [];
async function cihaz(ad, { bulut = true, w = 390, h = 844 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: 'tr-TR', serviceWorkers: 'block' });
  await ctx.addInitScript(() => {
    if (localStorage.getItem('dd_level')) return;
    const koy = (k, v) => localStorage.setItem('dd_' + k, JSON.stringify(v));
    koy('level', 12); koy('maxLevel', 12); koy('nick', 'Begim'); koy('city', 'istanbul'); koy('country', 'tr'); koy('langPicked', true);
    ['tutDone', 'bonusSeen', 'departSeen', 'extraSeen', 'hiddenSeen', 'lockSeen', 'loseTipSeen', 'mathSeen', 'timeSeen'].forEach(k => koy(k, true));
    koy('typesSeen', [3, 4, 6, 8, 10, 12, 14, 16, 18, 20, 24, 30]); koy('dailyDate', new Date().toDateString());
  });
  await ctx.route(BULUT + '/**', async route => {
    if (!bulut) return route.abort();
    const q = route.request();
    const res = await mf.dispatchFetch(q.url(), { method: q.method(), headers: q.headers(), body: ['GET', 'HEAD'].includes(q.method()) ? undefined : q.postData() });
    await route.fulfill({ status: res.status, headers: Object.fromEntries(res.headers), body: Buffer.from(await res.arrayBuffer()) });
  });
  const page = await ctx.newPage();
  page.on('pageerror', e => { hatalar.push(`[${ad}] ${e.message}`); console.log(`[${ad}] sayfa hatası:`, e.message); });
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) { hatalar.push(`[${ad}] konsol: ${m.text()}`); } });
  await page.goto(site + '?nosurprise');
  await page.waitForSelector('#splash #play');
  await bekle(1500); await page.evaluate(() => document.querySelectorAll('.overlay').forEach(o => o.remove()));
  return page;
}
const cek = (p, ad) => p.screenshot({ path: path.join(cikti, ad + '.png') });
// Bölümü çözüm sırasıyla, gerçek dokunuşla oynar. kotu: bilerek yanlış oyna (kaybetmek için)
async function oyna(p, kotu = false) {
  await p.waitForFunction(() => window.__dd.state && window.__dd.state.status === 'play' && !document.querySelector('.banner'), null, { timeout: 15000 });
  const cozum = await p.evaluate(() => window.__dd.level.solution);
  for (let i = 0, son = Date.now() + 90000; Date.now() < son; i++) {
    const st = await p.evaluate(() => ({ s: window.__dd.state.status, busy: window.__dd.busy, ov: !!document.querySelector('.overlay') }));
    if (st.s !== 'play') return st.s;
    if (st.ov) { await p.locator('.overlay .btn').first().tap({ timeout: 2000 }).catch(() => {}); await bekle(300); continue; } // tanıtım penceresi: oyuncu gibi kapat
    if (st.busy) { await bekle(30); continue; }
    const hedef = kotu ? `#lot .veh.front` : `#lot .veh.front[data-lane="${cozum.shift()}"]`;
    const el = kotu ? p.locator(hedef).nth(i % await p.locator(hedef).count()) : p.locator(hedef);
    const k = await el.boundingBox(); // locator.tap kullanılmaz: araçlar boştayken de kıpırdar, Playwright "dursun" diye bekler
    if (k) await p.touchscreen.tap(k.x + k.width / 2, k.y + k.height * 0.7);
    await bekle(60);
  }
  return 'bitmedi';
}

try {
  // ---- Tek başına: gerçek oyuncularla kıyas ----
  const a = await cihaz('A');
  kontrol(await a.locator('#sbmo').count() === 1, 'açılışta Meydan düğmesi var (10. bölümden sonra)');
  await cek(a, '01-acilis');
  await a.tap('#sbmo'); await a.waitForSelector('#motek'); await bekle(500); await cek(a, '02-menu');
  const jeton0 = await a.evaluate(() => window.__dd.coins);
  await a.tap('#motek');
  await bekle(2200); await cek(a, '03-tek-oyun');
  const s1 = await oyna(a); if (s1 !== 'win') { await cek(a, 'hata-tek'); console.log('durum', s1, await a.evaluate(() => JSON.stringify({ st: window.__dd.state.status, sol: window.__dd.level.solution, t: window.__dd.timeLeft, ov: [...document.querySelectorAll('.overlay')].map(o => o.textContent.slice(0, 80)) }))); }
  kontrol(s1 === 'win', 'tek başına: tahta gerçek dokunuşlarla kazanıldı');
  await a.waitForSelector('.mopuan', { timeout: 8000 }); await bekle(700); await cek(a, '04-tek-sonuc');
  const puan = +(await a.textContent('.mopuan')), metin = await a.textContent('.mocard');
  const satir = await db.prepare("SELECT p, lv, n FROM meydan WHERE gun = ? AND n = 'Begim'").bind(bugun).first();
  kontrol(satir && satir.p === puan && satir.lv === 12, `puan sunucuya yazıldı (${puan})`);
  const ust = (await db.prepare('SELECT COUNT(*) c FROM meydan WHERE gun = ? AND p > ?').bind(bugun, puan).first()).c;
  kontrol(metin.includes(`${ust + 1} / 31`) && metin.includes('Ortalama oyuncu') && !metin.includes('Tahmin'), `gerçek sıra ve ortalama gösterildi (${ust + 1} / 31)`);
  await a.tap('.mocard #ok'); await bekle(300); await a.tap('#next'); await a.waitForSelector('#splash #play');
  kontrol(await a.evaluate(() => window.__dd.coins) >= jeton0 + 30 && metin.includes('+30'), 'günün ödülü +30 jeton verildi');
  kontrol(await a.evaluate(() => JSON.parse(localStorage.getItem('dd_level')) === 12 && JSON.parse(localStorage.getItem('dd_maxLevel')) === 12), 'ana ilerleme değişmedi');

  // ---- Rakibe karşı: sunucu bölümü yakın gerçek oyuncuyu seçer ----
  await bekle(1200); await a.evaluate(() => document.querySelectorAll('.overlay').forEach(o => o.remove()));
  await a.tap('#sbmo'); await a.waitForSelector('#morak'); await a.tap('#morak');
  await bekle(500); await cek(a, '05-rakip-araniyor');
  await a.waitForSelector('.mocard #go'); await bekle(500); await cek(a, '06-rakip-bulundu');
  const kart = await a.textContent('.mocard');
  kontrol(kart.includes('Gerçek oyuncu') && kart.includes('Zeynep') && kart.includes('480') && kart.includes('Bölüm 13'), 'gerçek ve denk rakip seçildi: Zeynep, bölüm 13, 480 puan');
  await a.tap('.mocard #go'); await bekle(2200); await cek(a, '07-rakip-oyun');
  kontrol((await a.textContent('#lvl')).includes('480') && await a.evaluate(() => { const e = document.querySelector('#lvl'); return e.scrollWidth <= e.clientWidth + 1; }), 'oyun sırasında geçilecek puan üstte, kesilmeden');
  kontrol(await oyna(a) === 'win', 'rakipli tahta kazanıldı');
  await a.waitForSelector('.movs em', { timeout: 8000 }); await bekle(700); await cek(a, '08-rakip-sonuc');
  const [ben, o2] = (await a.locator('.movs em').allTextContents()).map(Number);
  const baslik = await a.textContent('.mocard h2');
  kontrol(o2 === 480 && (ben > 480 ? baslik.includes('Maçı aldın') : ben === 480 ? baslik.includes('Berabere') : baslik.includes('Zeynep kazandı')), `sonuç doğru: ${ben} - ${o2} → ${baslik.trim()}`);
  const mo = await a.evaluate(() => JSON.parse(localStorage.getItem('dd_mo')));
  kontrol(mo.g + mo.m === (ben === 480 ? 0 : 1) && mo.oyn.includes(dun), 'maç kaydı tutuldu');
  kontrol(!!(await db.prepare("SELECT 1 FROM meydan WHERE gun = ? AND n = 'Begim'").bind(dun).first()), 'bu tahtadaki puanım da havuza yazıldı');
  // Yeni rakip: oynadığım iki tahta hariç tutulur, gerçek rakip kalmaz → bilgisayar rakip, öyle yazılır
  await a.tap('.mocard #yeni'); await a.waitForSelector('.mocard #go');
  kontrol((await a.textContent('.mocard')).includes('Bilgisayar rakip'), 'denk gerçek oyuncu kalmayınca bilgisayar rakip, açıkça yazıyor');
  await a.tap('.mocard #ok');

  // ---- Sunucu yokken: tahmin ve bilgisayar rakip; kaybedip çıkınca maç rakibin ----
  const b = await cihaz('B', { bulut: false, w: 320, h: 568 });
  await cek(b, '09-kucuk-acilis');
  await b.tap('#sbmo'); await b.waitForSelector('#motek'); await bekle(400); await cek(b, '10-kucuk-menu');
  await b.tap('#motek'); kontrol(await oyna(b) === 'win', 'çevrimdışı tek başına kazanıldı');
  await b.waitForSelector('.mopuan', { timeout: 8000 }); await bekle(700); await cek(b, '11-kucuk-tahmin');
  const tm = await b.textContent('.mocard');
  kontrol(tm.includes('Tahmini ortalama oyuncu') && tm.includes('Tahmin:') && !/\d+ \/ \d+/.test(tm), 'sunucu yokken kıyas tahmini diye yazıyor, uydurma sıra yok');
  await b.tap('.mocard #ok'); await bekle(300); await b.tap('#next'); await b.waitForSelector('#splash #play');
  await bekle(1200); await b.evaluate(() => document.querySelectorAll('.overlay').forEach(o => o.remove()));
  await b.tap('#sbmo'); await b.tap('#morak'); await b.waitForSelector('.mocard #go', { timeout: 10000 }); await bekle(400); await cek(b, '12-kucuk-bot');
  kontrol((await b.textContent('.mocard')).includes('Bilgisayar rakip'), 'çevrimdışı: bilgisayar rakip');
  await b.tap('.mocard #go');
  const son = await oyna(b, true);
  await bekle(2500); await cek(b, '13-kucuk-kayip');
  kontrol(son === 'lose', 'yanlış oynayınca bölüm kaybedildi');
  kontrol((await b.textContent('#retry')).includes('Maçı bırak'), 'kayıp penceresinde "Baştan" yerine "Maçı bırak"');
  await b.tap('#retry'); await b.waitForSelector('.movs em', { timeout: 8000 }); await bekle(700); await cek(b, '14-kucuk-mac-kayip');
  kontrol(/kazandı/.test(await b.textContent('.mocard h2')) && await b.locator('#splash').count() === 1, 'tek deneme: maç rakibe gitti, sonuç kartı açılışta');
  const mob = await b.evaluate(() => JSON.parse(localStorage.getItem('dd_mo')));
  kontrol(mob.m === 1 && mob.g === 0, 'kaybedip çıkınca maç rakibe yazıldı');
  // Maç ortasında uygulama kapanırsa maç yine rakibin, bir kez yazılır
  await b.tap('.mocard #yeni'); await b.waitForSelector('.mocard #go', { timeout: 10000 }); await b.tap('.mocard #go'); await bekle(2600);
  const k1 = await b.locator('#lot .veh.front').first().boundingBox(); await b.touchscreen.tap(k1.x + k1.width / 2, k1.y + k1.height * 0.7); await bekle(400);
  await b.reload(); await b.waitForSelector('.movs em', { timeout: 10000 }); const mr = await b.evaluate(() => JSON.parse(localStorage.getItem('dd_mo'))); kontrol(mr.m === 2 && !mr.mac, 'maç ortasında kapatıp açınca maç rakibe yazıldı');
  await b.reload(); await b.waitForSelector('#splash #play'); await bekle(1500); kontrol(await b.evaluate(() => JSON.parse(localStorage.getItem('dd_mo')).m) === 2 && await b.locator('.movs').count() === 0, 'aynı kayıp ikinci kez yazılmadı');
  kontrol(hatalar.length === 0, 'sayfa ve konsol hatası yok' + (hatalar.length ? ': ' + hatalar.join(' | ') : ''));
  console.log('SONUÇ: GEÇTİ');
} catch (e) { console.log(String(e.message || e)); console.log('SONUÇ: KALDI'); process.exitCode = 1; }
finally { await browser.close(); await mf.dispose(); sunucu.close(); }
