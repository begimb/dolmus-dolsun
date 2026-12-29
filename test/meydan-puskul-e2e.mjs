// Uçtan uca Meydan okuma testi (Püskül): gerçek dokunuşlarla tek başına ve rakibe karşı oynanır; sunucu yerelde (Miniflare).
//   node test/meydan-puskul-e2e.mjs [ekran-klasörü]      (miniflare ve playwright gerekir)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const rq = createRequire(import.meta.url), { chromium } = rq('playwright'), { Miniflare } = rq('miniflare');
const kok = path.join(import.meta.dirname, '..'), oyun = path.join(kok, 'oyunlar/kilim'), M = rq(path.join(oyun, 'motor.js')), C = rq(path.join(oyun, 'cozum.js'));
const cikti = process.argv[2] || '/tmp/meydan-puskul'; fs.mkdirSync(cikti, { recursive: true });
const BULUT = 'https://dolmus-bulut.nivo-web.workers.dev', SITE = 'https://begimb.github.io/puskul/', tip = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json' };
const mf = new Miniflare({ modules: true, scriptPath: path.join(kok, 'bulut/worker.js'), d1Databases: { DB: 'meydan-puskul' } }), db = await mf.getD1Database('DB');
for (const q of fs.readFileSync(path.join(kok, 'bulut/schema.sql'), 'utf8').replace(/--.*$/gm, '').split(';').map(s => s.trim()).filter(Boolean)) await db.prepare(q).run();
let ip = 0; const api = async (yol, { method = 'GET', auth, body } = {}) => (await mf.dispatchFetch('http://x/v1' + yol, { method, headers: { ...(auth ? { Authorization: 'Bearer ' + auth.id + '.' + auth.gizli } : {}), 'Content-Type': 'application/json', 'CF-Connecting-IP': '10.2.0.' + ++ip }, body: body && JSON.stringify(body) })).json();
const gunNo = t => { const d = new Date(t); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }, bugun = gunNo(Date.now()), dun = gunNo(Date.now() - 864e5);
const koy = async (gun, p, lv, n) => api('/meydan', { method: 'PUT', auth: await api('/hesap', { method: 'POST' }), body: { oyun: 'puskul', gun, p, lv, n } });
for (let i = 0; i < 30; i++) await koy(bugun, 300 + i * 20, 60 + i, 'Hasan ' + (10 + i));
await koy(dun, 420, 15, 'Zeynep 31');

const browser = await chromium.launch(), bekle = ms => new Promise(r => setTimeout(r, ms)), hatalar = [];
const kontrol = (k, m) => { if (!k) throw new Error('BAŞARISIZ: ' + m); console.log('✓', m); };
async function cihaz(ad, { bulut = true, w = 390, h = 844, dil = 'tr-TR' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: dil, serviceWorkers: 'block' });
  await ctx.addInitScript(() => { if (localStorage.kilim1) return; const y = {}; for (let i = 1; i < 14; i++) y[i] = 2; localStorage.kilim1 = JSON.stringify({ b: 14, y, gor: { kedi: 1, bag: 1, kap: 1, tam: 1, bon: 1, sure: 1, mek: 1, seri: 1 } }); });
  await ctx.route('**/*', async r => {
    const q = r.request(), u = q.url();
    if (u.startsWith(SITE)) { const p = u.slice(SITE.length).split('?')[0] || 'index.html', f = path.join(oyun, p); return fs.existsSync(f) ? r.fulfill({ body: fs.readFileSync(f), contentType: tip[path.extname(f)] }) : r.fulfill({ status: 404, body: '' }); }
    if (!u.startsWith(BULUT) || !bulut) return r.abort();
    const c = await mf.dispatchFetch(u, { method: q.method(), headers: q.headers(), body: ['GET', 'HEAD'].includes(q.method()) ? undefined : q.postData() });
    return r.fulfill({ status: c.status, headers: Object.fromEntries(c.headers), body: Buffer.from(await c.arrayBuffer()) });
  });
  const p = await ctx.newPage(); p.on('pageerror', e => { hatalar.push(`[${ad}] ${e.message}`); console.log(ad, 'sayfa hatası:', e.stack); });
  await p.goto(SITE); await p.waitForFunction(() => window.__kl && __kl.evde); await bekle(1500); return p;
}
const cek = (p, ad) => p.screenshot({ path: path.join(cikti, ad + '.png') }), kayit = p => p.evaluate(() => JSON.parse(localStorage.kilim1));
const tasma = async (p, ad) => kontrol(await p.evaluate(() => { const k = document.querySelector('#perde .kart'), i = k.querySelector('.ic'), r = k.getBoundingClientRect(); return i.scrollWidth <= i.clientWidth + 1 && r.left >= 0 && r.right <= innerWidth && [...k.querySelectorAll('.d button')].every(b => b.getBoundingClientRect().bottom <= innerHeight); }), ad + ': pencere ekrana sığıyor');
// iyi: çözücünün önerdiği makaraya dokunur; değilse ilk oynanabilene (rafı doldurup kaybetmek için)
async function oyna(p, iyi = true, enCok = 99) {
  for (let n = 0, son = Date.now() + 90000; Date.now() < son;) {
    const d = await p.evaluate(() => ({ s: JSON.parse(JSON.stringify(__kl.s)), m: __kl.mesgul, k: __kl.kilit, p: document.querySelector('#perde').className.includes('a') && document.querySelector('#perde').innerHTML.length }));
    if (d.p) return 'bitti'; if (d.k || d.m) { await bekle(40); continue; } if (n >= enCok) return 'yarım';
    const s = d.s, sec = []; s.yig.forEach((_, k) => { const t = M.kopya(s); if (M.yolla(t, k)) sec.push([k, t]); });
    if (s.mek && s.raf.length && (!sec.length || s.raf.length >= M.yerSay(s))) { await bekle(500); const [x, y] = await p.evaluate(i => __kl.raf(i), s.raf[C.altinSec(s)].id); await p.touchscreen.tap(x, y); await bekle(60); continue; }
    if (!sec.length) { await bekle(60); continue; }
    sec.forEach(a => a[2] = C.deger(a[1], 1)); sec.sort((a, b) => iyi ? b[2] - a[2] : a[2] - b[2]);
    const [x, y] = await p.evaluate(k => __kl.yer(k), sec[0][0]); await p.touchscreen.tap(x, y); n++; await bekle(60);
  }
  return 'süre doldu';
}
const basla = async p => { await bekle(900); await p.waitForFunction(() => !__kl.evde && !__kl.mesgul); };
try {
  const a = await cihaz('A'); await cek(a, '01-ana'); kontrol(await a.locator('#evV').isVisible(), 'ana ekranda Meydan düğmesi var');
  // Yarım kalan bölüm meydandan sonra yerinde durmalı
  await a.tap('#evO'); await basla(a); await oyna(a, true, 3); await a.waitForFunction(() => !__kl.mesgul); const yarim = await a.evaluate(() => ({ h: __kl.s.hamle, d: __kl.s.dokunan })); await a.tap('#menuB'); await a.tap('#evB'); await bekle(900);
  await a.tap('#evV'); await a.waitForSelector('#meT'); await bekle(400); await cek(a, '02-menu'); await tasma(a, 'menü'); const once = await kayit(a);
  await a.tap('#meT'); await basla(a); await cek(a, '03-tek-oyun'); kontrol(!(await a.locator('#guc').isVisible()), 'meydanda güç çubuğu yok');
  let tur = 0; do { if (tur) { await a.tap('#tekrar'); await basla(a); } await oyna(a); } while (await a.locator('#tekrar').count() && ++tur < 5);
  await a.waitForSelector('.meC'); await bekle(700); await cek(a, '04-tek-sonuc'); await tasma(a, 'tek sonuç');
  const puan = parseInt(await a.textContent('.meP')), mt = await a.textContent('#perde'), st = await db.prepare("SELECT p, lv, n FROM meydan WHERE oyun = 'puskul' AND gun = ? AND lv = 14").bind(bugun).first();
  kontrol(st && st.p === puan, `puan sunucuya yazıldı (${puan}, ad: ${st?.n})`);
  const ust = (await db.prepare("SELECT COUNT(*) c FROM meydan WHERE oyun = 'puskul' AND gun = ? AND p > ?").bind(bugun, puan).first()).c;
  kontrol(mt.includes(`${ust + 1} / 31`) && !mt.includes('Tahmin'), `gerçek sıra gösterildi (${ust + 1} / 31)`);
  await a.tap('#tm'); await bekle(1000); const sonra = await kayit(a);
  kontrol(sonra.ak === once.ak + 30 && sonra.b === 14 && sonra.seri === once.seri && JSON.stringify([sonra.y, sonra.gv, sonra.yol, sonra.hf]) === JSON.stringify([once.y, once.gv, once.yol, once.hf]), 'ödül +30 akçe; bölüm, seri, görev, yol değişmedi');
  kontrol(await a.evaluate(y => __kl.s.hamle === y.h && __kl.s.dokunan === y.d && !__kl.s.mey, yarim), 'yarım kalan bölüm olduğu gibi geri geldi');

  await a.tap('#evV'); await a.waitForSelector('#meR'); await bekle(300); await a.tap('#meR'); await bekle(700); await cek(a, '05-araniyor');
  await a.waitForSelector('#meO'); await bekle(400); await cek(a, '06-rakip'); await tasma(a, 'rakip'); const kr = await a.textContent('#perde');
  kontrol(kr.includes('Gerçek oyuncu') && kr.includes('Zeynep 31') && kr.includes('420'), 'gerçek ve denk rakip: Zeynep 31, 420 puan');
  await a.tap('#meO'); await basla(a); await cek(a, '07-mac'); kontrol((await a.textContent('#gun')).includes('420'), 'oyunda hedef puan yazıyor');
  await oyna(a); await a.waitForSelector('.meV em'); await bekle(500); await cek(a, '08-mac-sonuc'); await tasma(a, 'maç sonucu');
  const [ben] = await a.locator('.meV em').allTextContents(), bas = await a.textContent('#perde h2'), k1 = (await kayit(a)).m;
  kontrol(ben === '–' || +ben < 420 ? bas.includes('Zeynep') && k1.m === 1 : +ben === 420 ? bas === 'Berabere' : bas.includes('aldın') && k1.g === 1, `sonuç doğru: ${ben} - 420 → ${bas}`);
  await a.tap('#meY'); await a.waitForSelector('#meO'); kontrol((await a.textContent('#perde')).includes('Bilgisayar rakip'), 'başka gerçek rakip kalmayınca bilgisayar rakip, öyle yazıyor'); await a.tap('#tm'); await bekle(300);
  await a.tap('#meSil'); await a.waitForFunction(() => document.querySelector('#meSil')?.textContent === 'Silindi'); kontrol(!(await db.prepare("SELECT 1 FROM meydan WHERE oyun = 'puskul' AND n = ?").bind(st.n).first()), 'puan kaydı sunucudan silindi');

  const b = await cihaz('B', { bulut: false, w: 320, h: 568 }); await cek(b, '09-kucuk-ana'); await b.tap('#evV'); await b.waitForSelector('#meT'); await bekle(300); await cek(b, '10-kucuk-menu'); await tasma(b, 'küçük menü');
  await b.tap('#meT'); await basla(b); tur = 0; do { if (tur) { await b.tap('#tekrar'); await basla(b); } await oyna(b); } while (await b.locator('#tekrar').count() && ++tur < 5);
  await b.waitForSelector('.meC', { timeout: 12000 }); await bekle(500); await cek(b, '11-kucuk-tahmin'); await tasma(b, 'küçük tahmin'); const tm = await b.textContent('#perde');
  kontrol(tm.includes('Tahmini ortalama oyuncu') && tm.includes('Tahmin:') && !/\d+ \/ \d+/.test(tm), 'ağ yokken tahmini yazıyor, uydurma sıra yok');
  await b.tap('#tm'); await bekle(900); await b.tap('#evV'); await b.waitForSelector('#meR'); await bekle(300); await b.tap('#meR'); await b.waitForSelector('#meO', { timeout: 12000 }); await bekle(300); await cek(b, '12-kucuk-bot'); await tasma(b, 'küçük bot');
  await b.tap('#meO'); await basla(b); await oyna(b, true, 2); await b.waitForFunction(() => !__kl.mesgul); await b.tap('#menuB'); await bekle(300); await cek(b, '13-kucuk-mola'); kontrol(!(await b.locator('#tek').count()) && (await b.textContent('#evB')).includes('Maçı bırak'), 'maçta baştan başlama yok, "Maçı bırak" var');
  await b.tap('#evB'); await b.waitForSelector('.meV em'); await bekle(500); await cek(b, '14-kucuk-kayip'); await tasma(b, 'küçük maç kaybı'); kontrol((await kayit(b)).m.m === 1, 'bırakılan maç rakibin'); await b.tap('#meY'); await b.waitForSelector('#meO', { timeout: 12000 }); await bekle(200);
  await b.tap('#meO'); await basla(b); await oyna(b, true, 1); await b.waitForFunction(() => !__kl.mesgul); await b.reload(); await b.waitForSelector('.meV em'); kontrol((await kayit(b)).m.m === 2, 'maç ortasında kapatıp açınca maç rakibin'); await b.tap('#tm'); await bekle(300); kontrol(await b.evaluate(() => __kl.evde && !__kl.s.mey), 'ana ekran temiz');
  await b.reload(); await bekle(2500); kontrol((await kayit(b)).m.m === 2 && !(await b.locator('.meV').count()), 'aynı kayıp ikinci kez işlenmedi');

  const c = await cihaz('C', { dil: 'en-US' }); await c.tap('#evV'); await c.waitForSelector('#meT'); await bekle(300); await cek(c, '15-en-menu'); await c.tap('#meR'); await c.waitForSelector('#meO'); await bekle(300); await cek(c, '16-en-rakip'); await c.tap('#meO'); await basla(c); await oyna(c, false); await c.waitForSelector('.meV em'); await bekle(400); await cek(c, '17-en-sonuc');
  const d = await cihaz('D', { w: 844, h: 390 }); await cek(d, '18-yatay-ana'); await d.tap('#evV'); await d.waitForSelector('#meT'); await bekle(300); await cek(d, '19-yatay-menu'); await tasma(d, 'yatay menü');
  await d.evaluate(() => { localStorage.setItem('kilim_ayar', JSON.stringify({ t: Date.now(), a: { v: 1, kapali: ['meydan'] } })); localStorage.removeItem('meydan_hesap_puskul'); }); await d.reload(); await bekle(1500); kontrol(!(await d.locator('#evV').isVisible()), 'uzaktan kapatılınca düğme yok');
  await d.evaluate(() => localStorage.setItem('meydan_hesap_puskul', JSON.stringify({ id: 'a'.repeat(32), gizli: 'b'.repeat(64) }))); await d.reload(); await bekle(1500); await d.tap('#evV'); await d.waitForSelector('#meSil'); kontrol(!(await d.locator('#meT, #meR').count()), 'uzaktan kapalıyken de puan kaydı silinebilir');
  kontrol(!hatalar.length, 'sayfa hatası yok'); console.log('SONUÇ: GEÇTİ');
} catch (e) { console.log(String(e.message || e)); for (const [i, c] of browser.contexts().entries()) for (const p of c.pages()) await p.screenshot({ path: path.join(cikti, `hata-${i}.png`) }).catch(() => {}); console.log('SONUÇ: KALDI'); process.exitCode = 1; }
finally { await browser.close(); await mf.dispose(); }
