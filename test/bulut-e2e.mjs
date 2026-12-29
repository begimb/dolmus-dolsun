// Uçtan uca bulut kaydı testi: iki ayrı "cihaz" (ayrı tarayıcı profili).
// A cihazında ilerleme var → A'nın taşıma kodu → B cihazında kod girilir → B aynı bölüm/jetonla açılır.
//   Yerel sunucuyla (Miniflare):  node test/bulut-e2e.mjs [ekran-klasörü]
//   Canlı sunucuyla:              BULUT_CANLI=1 node test/bulut-e2e.mjs [ekran-klasörü]
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const kok = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const cikti = process.argv[2] || '/tmp/bulut-e2e';
fs.mkdirSync(cikti, { recursive: true });
const BULUT = 'https://dolmus-bulut.nivo-web.workers.dev';
const canli = !!process.env.BULUT_CANLI;

// www/ klasörünü yerelde sun
const tipler = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const sunucu = http.createServer((q, r) => {
  let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(kok, 'www', p);
  if (!f.startsWith(path.join(kok, 'www')) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'Content-Type': tipler[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
await new Promise(r => sunucu.listen(0, '127.0.0.1', r));
const site = `http://127.0.0.1:${sunucu.address().port}/`;

let mf = null;
if (!canli) {
  const { Miniflare } = await import('miniflare');
  mf = new Miniflare({ modules: true, scriptPath: path.join(kok, 'bulut/worker.js'), d1Databases: { DB: 'e2e' } });
  const db = await mf.getD1Database('DB');
  for (const q of fs.readFileSync(path.join(kok, 'bulut/schema.sql'), 'utf8').replace(/--.*$/gm, '').split(';').map(s => s.trim()).filter(Boolean)) await db.prepare(q).run();
}

const browser = await chromium.launch();
const istekler = [];
async function cihaz(ad, profil) {
  // Oyun dile göre çevrilir (I18N); bu test Türkçe yazıları denetler
  const ctx = await browser.newContext({ ...profil, locale: 'tr-TR', serviceWorkers: 'block' });
  if (mf) await ctx.route(BULUT + '/**', async route => {
    const q = route.request();
    const res = await mf.dispatchFetch(q.url(), { method: q.method(), headers: q.headers(), body: ['GET', 'HEAD'].includes(q.method()) ? undefined : q.postData() });
    await route.fulfill({ status: res.status, headers: Object.fromEntries(res.headers), body: Buffer.from(await res.arrayBuffer()) });
  });
  const page = await ctx.newPage();
  page.on('pageerror', e => console.log(`[${ad}] sayfa hatası:`, e.message));
  page.on('response', r => { if (r.url().startsWith(BULUT)) istekler.push(`${ad} ${r.request().method()} ${new URL(r.url()).pathname} ${r.status()}`); });
  return page;
}
const bekle = ms => new Promise(r => setTimeout(r, ms));
// Günlük ödül gibi açılış pencerelerini kapat (jetonu değiştirmeden)
const pencereleriKapat = async p => { await bekle(400); await p.evaluate(() => document.querySelectorAll('.overlay').forEach(o => o.remove())); };
// 2026-12-22: "Başka cihazda devam" açılıştan Ayarlar'a taşındı
const bulutAc = async p => { await pencereleriKapat(p); await p.click('#spset'); await p.waitForSelector('#setCloud'); await p.click('#setCloud'); };
const kontrol = (kosul, mesaj) => { if (!kosul) throw new Error('BAŞARISIZ: ' + mesaj); console.log('✓', mesaj); };
const sonuc = { canli, adimlar: [] };

try {
  // ---- A cihazı (iPhone boyutu): hesap açılır, ilerleme buluta yazılır ----
  const { defaultBrowserType, ...iphone } = devices['iPhone 13'];
  const A = await cihaz('A', iphone);
  await A.goto(site + '?fast');
  await A.waitForFunction(() => !!localStorage.getItem('ddb_hesap'), null, { timeout: 30000 });
  const hesapA = await A.evaluate(() => JSON.parse(localStorage.getItem('ddb_hesap')));
  kontrol(/^[0-9a-f-]{36}$/.test(hesapA.id), 'A cihazı bulut hesabı aldı');
  // Oyuncunun ilerlemesi: 6. bölüm, Ankara, 777 jeton
  await A.evaluate(() => {
    const s = (k, v) => localStorage.setItem('dd_' + k, JSON.stringify(v));
    s('level', 6); s('maxLevel', 6); s('coins', 777); s('city', 'ankara'); s('stars', { 1: 3, 2: 3, 3: 2, 4: 3, 5: 1 }); s('nick', 'TestA'); s('saveT', Date.now());
  });
  const yazildi = A.waitForResponse(r => r.url() === BULUT + '/v1/kayit' && r.request().method() === 'PUT', { timeout: 30000 });
  await A.reload();
  kontrol((await yazildi).status() === 200, 'A cihazının ilerlemesi buluta yazıldı');
  await A.waitForSelector('#spset', { timeout: 15000 });
  await A.screenshot({ path: path.join(cikti, '1-A-acilis.png') });
  await bulutAc(A);
  await A.waitForFunction(() => /^[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(document.querySelector('#ccode')?.textContent || ''), null, { timeout: 20000 });
  const kod = await A.textContent('#ccode');
  kontrol(true, 'A cihazında taşıma kodu göründü: ' + kod.replace(/.{5}$/, '****'));
  await A.screenshot({ path: path.join(cikti, '2-A-kod.png') });

  // ---- B cihazı (Android boyutu, boş): kodu girer ----
  const { defaultBrowserType: _d, ...pixel } = devices['Pixel 7'];
  const B = await cihaz('B', pixel);
  await B.goto(site + '?fast');
  await B.waitForFunction(() => !!localStorage.getItem('ddb_hesap'), null, { timeout: 30000 });
  kontrol(await B.evaluate(() => localStorage.getItem('dd_level')) === null, 'B cihazı boş başladı');
  await B.waitForSelector('#spset');
  await bulutAc(B);
  await B.fill('#cin', kod.toLowerCase());
  await B.screenshot({ path: path.join(cikti, '3-B-kod-giris.png') });
  await Promise.all([B.waitForEvent('load', { timeout: 30000 }), B.click('#cuse')]);
  await B.waitForSelector('#play', { timeout: 15000 });
  const bDurum = await B.evaluate(() => ({ lv: localStorage.getItem('dd_level'), c: localStorage.getItem('dd_coins'), city: localStorage.getItem('dd_city'), hesap: JSON.parse(localStorage.getItem('ddb_hesap')).id, play: document.querySelector('#play').textContent }));
  kontrol(bDurum.hesap === hesapA.id, 'B cihazı A ile aynı hesaba bağlandı');
  kontrol(bDurum.lv === '6' && bDurum.c === '777' && bDurum.city === '"ankara"', 'B cihazında A\'nın ilerlemesi var (6. bölüm, 777 jeton, Ankara)');
  kontrol(/Bölüm 6/.test(bDurum.play), 'B açılış ekranı "Bölüm 6" diyor');
  await pencereleriKapat(B);
  await B.screenshot({ path: path.join(cikti, '4-B-devam.png') });

  // ---- B'de ilerleme → A yeniden açılınca B'deki ilerlemeyi alır ----
  await B.evaluate(() => { localStorage.setItem('dd_level', '8'); localStorage.setItem('dd_maxLevel', '8'); localStorage.setItem('dd_saveT', JSON.stringify(Date.now())); });
  const yazildiB = B.waitForResponse(r => r.url() === BULUT + '/v1/kayit' && r.request().method() === 'PUT', { timeout: 30000 });
  await B.reload(); await yazildiB;
  await bekle(500);
  await A.reload();
  await A.waitForFunction(() => localStorage.getItem('dd_level') === '8', null, { timeout: 30000 });
  await A.waitForSelector('#play');
  kontrol(/Bölüm 8/.test(await A.textContent('#play')), 'A yeniden açılınca B\'de geldiği 8. bölümden devam ediyor');
  await pencereleriKapat(A);
  await A.screenshot({ path: path.join(cikti, '5-A-senkron.png') });

  // ---- Sıralama: gerçek oyuncu puanı sunucuda ----
  const sk = await A.evaluate(u => fetch(u + '/v1/skorlar').then(r => r.json()), BULUT);
  kontrol(sk.some(x => x.id === hesapA.id && x.n === 'TestA'), 'Gerçek oyuncu sıralamasına A\'nın puanı yazıldı');

  // ---- Yanlış kod ----
  const C = await cihaz('C', pixel);
  await C.goto(site + '?fast'); await C.waitForSelector('#spset');
  await C.waitForFunction(() => !!localStorage.getItem('ddb_hesap'), null, { timeout: 30000 }); // hesap açılmadan pencere açılmaz (yavaş ağda #cin hiç gelmiyordu)
  await bulutAc(C);
  await C.fill('#cin', 'ZZZZ-2222'); await C.click('#cuse');
  await C.waitForFunction(() => /bulunamadı/.test(document.body.innerText), null, { timeout: 15000 });
  kontrol(true, 'Yanlış kod girilince "Kod bulunamadı" uyarısı çıkıyor');
  // Canlı testte test hesaplarını sil (gerçek sıralamada görünmesin)
  for (const pg of [A, C]) {
    const st = await pg.evaluate(async u => { const a = JSON.parse(localStorage.getItem('ddb_hesap')); return (await fetch(u + '/v1/hesap', { method: 'DELETE', headers: { Authorization: 'Bearer ' + a.id + '.' + a.gizli } })).status; }, BULUT);
    kontrol(st === 200, 'Test hesabı silindi');
  }
  const sk2 = await A.evaluate(u => fetch(u + '/v1/skorlar').then(r => r.json()), BULUT);
  kontrol(!sk2.some(x => x.id === hesapA.id), 'Silinen hesap sıralamadan kalktı');
  // Ölçüm ucu ayakta mı: geçersiz gövde 400 döner (uç yoksa 401), canlı sayaçlara deneme verisi yazılmaz
  const ol = await A.evaluate(u => fetch(u + '/v1/olcum', { method: 'POST', body: '{}' }).then(async r => [r.status, (await r.json()).hata]), BULUT);
  kontrol(ol[0] === 400 && /ölçüm/.test(ol[1]), 'Kimliksiz ölçüm ucu açık, geçersiz veriyi reddediyor');
  sonuc.tamam = true;
} catch (e) {
  sonuc.tamam = false; sonuc.hata = e.message; console.error(e.message);
} finally {
  sonuc.istekler = istekler;
  fs.writeFileSync(path.join(cikti, 'sonuc.json'), JSON.stringify(sonuc, null, 2));
  await browser.close(); sunucu.close(); if (mf) await mf.dispose();
}
process.exit(sonuc.tamam ? 0 : 1);
