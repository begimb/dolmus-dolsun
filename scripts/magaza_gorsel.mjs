// App Store ekran görüntüleri: üç oyunu gerçekten açar, her sahneyi Türkçe ve İngilizce çeker, başlıklı 1320×2868 (iPhone 6,9") JPEG üretir.
// Kullanım: node scripts/magaza_gorsel.mjs <çıktı> [dolmus|puskul|simit|hepsi] [--ham: başlıksız] [--play]   SIMIT=/yol/simit-firini/www
// --play: Google Play ölçüleri. Görseller 1320×2640 (Play en çok 2:1 kabul eder), ayrıca kapak-<dil>.jpg (1024×500) ve simge-512.png.
// Resimler Linux'taki Chromium'dan gelir; sistem emojisi görünen sahne konmaz (App Store'da iPhone emojisi olmalı).
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { join, extname, resolve } from 'node:path';
import { createRequire } from 'node:module';
const rq = createRequire(import.meta.url), M = rq('../oyunlar/kilim/motor.js'), C = rq('../oyunlar/kilim/cozum.js');

const kok = join(import.meta.dirname, '..'), [out, hangi = 'hepsi'] = process.argv.slice(2).filter(a => !a.startsWith('--')), ham = process.argv.includes('--ham'), play = process.argv.includes('--play');
if (!out) { console.error('kullanım: node scripts/magaza_gorsel.mjs <çıktı> [oyun]'); process.exit(2); }
const G = 440, Y = 956; // 6,9 inç: 440×956 nokta, 3 kat
const CY = play ? 880 : Y, RG = play ? 316 : 346; // çerçeveli görselin yüksekliği ve içindeki ekranın eni
const TIP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
const bekle = ms => new Promise(r => setTimeout(r, ms));

const OYUN = {
  dolmus: {
    dizin: join(kok, 'www'), renk: ['#2f7fb5', '#0f3350'], simge: join(kok, 'assets/icon-512.png'),
    kapak: { tr: ['Dolmuş Dolsun', 'Renkli otobüs bulmacası'], en: ['Crazy Riders', 'Seat every rider by color'] },
    ac: async (p, url, dil, ek = '') => {
      await p.addInitScript(d => {
        const s = (k, v) => localStorage.setItem('dd_' + k, JSON.stringify(v)), tr = d === 'tr';
        if (localStorage.getItem('dd_lang')) return;
        s('lang', d); s('langPicked', true); s('country', tr ? 'tr' : 'gb'); s('langFor', tr ? 'tr' : 'gb'); s('city', tr ? 'istanbul' : 'london'); s('level', 14); s('maxLevel', 14); s('coins', 1240); s('gems', 65); s('dailyDate', new Date().toDateString()); s('mathSeen', true); s('hints', 40); s('loseTipSeen', true);
        s('stars', Object.fromEntries(Array.from({ length: 13 }, (_, i) => [i + 1, i % 4 ? 3 : 2])));
      }, dil);
      await p.goto(`${url}?nobulut&nosurprise&noboost${ek}`); await bekle(1800);
    },
    sahneler: [
      ['oyun', { tr: 'Herkesi doğru\naraca bindir', en: 'Put everyone on\nthe right ride' }, '&level=9', p => oyna(p, 5)],
      ['tam-hesap', { tr: 'Koltukları say,\nboş yer kalmasın', en: 'Count the seats,\nleave none empty' }, '&level=13', p => oyna(p, 9)],
      ['kazandi', { tr: 'Durağı boşalt,\nüç yıldızı kap', en: 'Clear the stop,\ngrab three stars' }, '&level=9', async p => { await p.evaluate(() => __dd.onWin()); await bekle(4200); }],
      ['hazine', { tr: 'Anahtarınla\nsandıkları aç', en: 'Unlock the\ntreasure chests' }, '&level=9', async p => { await p.evaluate(() => __dd.showChests(() => {})); await bekle(1500); }],
      ['garaj', { tr: 'Garajını\ngönlünce süsle', en: 'Make the garage\nyour own' }, '&level=9', async p => { await p.evaluate(() => __dd.showGarage('car')); await bekle(1500); }],
      ['acilis', { tr: 'Şehir şehir\ngez', en: 'Drive from city\nto city' }, '', async p => { await p.evaluate(() => { const w = document.createTreeWalker(document.body, 4); for (let n; (n = w.nextNode());) n.nodeValue = n.nodeValue.replace(/[\u{1F1E6}-\u{1F1FF}]{2} ?/gu, ''); }); }],
    ],
  },
  puskul: {
    dizin: join(kok, 'oyunlar/kilim'), renk: ['#38a9cf', '#17567f'], simge: join(kok, 'oyunlar/kilim/uygulama/simge.webp'),
    kapak: { tr: ['Püskül', 'Makaraya dokun, kilimi doku'], en: ['Puskul', 'Tap spools, weave the rug'] },
    ac: async (p, url, dil) => { await p.goto(url); await p.waitForFunction(() => window.__kl); await p.evaluate(d => { const K = __kl.K; K.dil = d; for (let i = 1; i < 26; i++) K.y[i] = i % 5 ? 3 : 2; K.b = 26; K.ak = 640; K.kedi = K.bag = 1; }, dil); await bekle(600); },
    sahneler: [
      ['oyun', { tr: 'Makaraya dokun,\nkilimi doku', en: 'Tap a spool,\nweave the kilim' }, 12, p => dokun(p, .6)],
      ['yaris', { tr: 'Rakibinden önce\nbitir', en: 'Finish before\nyour rival' }, 14, p => dokun(p, .5)],
      ['kazandi', { tr: 'Anadolu motiflerini\ntamamla', en: 'Complete Anatolian\nkilim motifs' }, 9, p => dokun(p, 1)],
      ['dokumacilar', { tr: 'Dokumacını seç', en: 'Pick your weaver' }, 9, async p => { await p.evaluate(() => __kl.dukkan(1)); await bekle(900); }],
      ['duvar', { tr: 'Duvarını kilimle\ndoldur', en: 'Fill your wall\nwith kilims' }, 9, async p => { await p.click('#menuB'); await p.click('#evB'); await p.click('#evS [data-e="0"]'); await bekle(900); }],
    ],
  },
  simit: {
    dizin: resolve(process.env.SIMIT || join(kok, '../simit-firini/www')), renk: ['#1b949b', '#0a4f55'], simge: resolve(process.env.SIMIT || join(kok, '../simit-firini/www'), '../web/icons/icon-512.png'),
    kapak: { tr: ['Simit Fırını', 'Hamuru diz, yanmadan al'], en: ['Simit Bakery', 'Place dough, bake, tap in time'] },
    ac: async (p, url, dil) => { await p.goto(url); await p.waitForFunction(() => window.__sf); await p.evaluate(d => { const K = __sf.K; K.dil = d; K.gun = 13; K.seri = 6; K.ogren = 9; K.yil = 31; K.rekor = 4820; for (let i = 1; i < 13; i++) K.gy[i] = i % 4 ? 3 : 2; }, dil); await bekle(400); },
    sahneler: [
      ['oyun', { tr: 'Hamurları\ntepsiye diz', en: 'Fill the tray\nwith dough' }, 13, p => tepsi(p, [0, 0, 1, 2, 2, 0, 3, 3, 0, 4, 1, 1, 2, 2, 3, 0, 5, 4, 4, 1, 0, 0, 3, 3, 5, 5, 0, 0, 1, 1, 4, 4, 2, 2, 3, 3, 1, 5, 5, 4, 2, 1, 1, 0, 0, 5, 3, 4, 3, 3, 4, 4, 5, 1, 1, 0, 0, 2, 2, 1, 0, 0, 4, 4], { 4: 2 })],
      ['pisti', { tr: 'Pişen sırayı\nyanmadan al', en: 'Tap it out before\nit burns' }, 13, p => tepsi(p, [0, 0, 1, 1, 0, 0, 3, 0, 0, 4, 4, 1, 0, 2, 3, 3, 5, 4, 4, 1, 2, 2, 3, 3, 5, 5, 2, 2, 1, 1, 4, 4, 2, 2, 3, 3, 1, 5, 5, 4, 2, 1, 1, 0, 0, 5, 3, 4, 3, 3, 0, 4, 5, 1, 1, 0, 0, 2, 2, 1, 0, 0, 4, 4], { 2: 2, 3: 2, 4: 3 })],
      ['kazandi', { tr: 'Her gün yeni\nbir hedef', en: 'A new goal\nevery day' }, 13, async p => { await p.evaluate(() => { const s = __sf.s; s.t.fill(0); for (let c = 0; c < 8; c++) s.t[c] = 1; s.pis = { 0: 2 }; s.puan = s.hedef; s.zincir = 4; s.yanan = 0; }); await bekle(300); const [x, y] = await p.evaluate(() => { const q = __sf.yer(); return [q.bx + 3.5 * q.hc, q.by + .5 * q.hc]; }); await p.touchscreen.tap(x, y); await bekle(3500); }],
      ['gunler', { tr: 'Günleri yıldızla\ndoldur', en: 'Fill the days\nwith stars' }, 13, async p => { await p.click('#menuB'); await p.click('#gnl'); await bekle(800); }],
      ['nasil', { tr: 'Bir dakikada\nöğren', en: 'Learn it in\na minute' }, 13, async p => { await p.click('#menuB'); await p.click('#nas'); await bekle(800); }],
    ],
  },
};
// Dolmuş: ilk kez görülen araç ve durak anlatımlarını kapatır
async function tanitimKapat(p) {
  for (let k = 0; k < 8; k++) { const b = p.locator('.overlay .btn, button:text-is("Anladım"), button:text-is("Got it")').locator('visible=true').last(); if (!await b.count()) return; await b.click({ force: true }); await bekle(500); }
}
// Dolmuş: ipucunun gösterdiği araca dokunur, n hamle
async function oyna(p, n) {
  for (let i = 0, deneme = 0; i < n && deneme < n * 6; deneme++) {
    await tanitimKapat(p);
    await p.evaluate(() => document.querySelector('#hint').click()); await bekle(200);
    const v = p.locator('#lot .veh.front.hint'); if (!await v.count()) { await bekle(500); continue; } // canlandırma sürüyor
    await v.click({ force: true }); await bekle(1300); i++;
  }
  await tanitimKapat(p); await p.waitForFunction(() => !document.querySelector('.toast.on, .toast.show'), null, { timeout: 5000 }).catch(() => {}); await bekle(900);
}
// Püskül: en iyi makaraya dokunur, sıkışınca altın mekiği ya da rafta yer açmayı kullanır; kilimin `oran` kadarı dokununca durur
async function dokun(p, oran) {
  for (let i = 0; i < 1500; i++) {
    const d = await p.evaluate(() => ({ ileri: !!document.querySelector('#ileri'), yer: !!document.querySelector('#yer'), mesgul: __kl.mesgul, oran: __kl.s.dokunan / __kl.s.d.length, s: JSON.parse(JSON.stringify(__kl.s)) }));
    if (d.ileri || (oran < 1 && d.oran >= oran && !d.mesgul)) { await bekle(oran < 1 ? 900 : 2200); return; }
    if (d.yer) { await p.click('#yer'); continue; }
    if (d.mesgul) { await bekle(60); continue; }
    const s = d.s, sec = []; s.yig.forEach((_, k) => { const t = M.kopya(s); if (M.yolla(t, k)) sec.push([k, C.deger(t, 1)]); });
    let yer; if (s.mek && s.raf.length && (!sec.length || s.raf.length >= M.yerSay(s))) yer = await p.evaluate(i => __kl.raf(i), s.raf[C.altinSec(s)].id);
    else if (sec.length) yer = await p.evaluate(k => __kl.yer(k), sec.sort((a, b) => b[1] - a[1])[0][0]);
    if (yer) await p.touchscreen.tap(...yer); await bekle(80);
    await p.evaluate(() => { if (__kl.s.a.sn) __kl.s.kal = Math.max(__kl.s.kal, 38000); });
  }
}
// Simit: tepsiyi verilen düzende kurar (değer 0 boş, 1-5 hamur türü; pis: satır → pişme)
async function tepsi(p, t, pis) { await p.evaluate(([t, pis]) => { const s = __sf.s; s.t = t; s.pis = pis; for (const r in pis) for (let c = 0; c < 8; c++) s.t[r * 8 + c] ||= 1 + c % 5; s.puan = Math.round(s.hedef * .62); const uy = Array.from({ length: 40 }, (_, i) => i).filter(i => { try { return Motor.yerler(s, i).length; } catch { return 0; } }); s.el = [uy[uy.length - 1], uy[uy.length >> 1], uy[uy.length >> 2]]; }, [t, pis]); await bekle(4500); }

const b = await chromium.launch(); let hata = 0;
for (const [ad, o] of Object.entries(OYUN)) {
  if (hangi !== 'hepsi' && hangi !== ad) continue;
  const srv = createServer(async (q, r) => { const f = q.url.split('?')[0]; try { const v = await readFile(join(o.dizin, f === '/' ? 'index.html' : f)); r.writeHead(200, { 'content-type': TIP[extname(f)] || 'text/html; charset=utf-8' }).end(v); } catch { r.writeHead(404).end(); } });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const url = `http://127.0.0.1:${srv.address().port}/`;
  const hamlar = { tr: [], en: [] };
  const kuyruk = ['tr', 'en'].flatMap(dil => o.sahneler.map((x, i) => [dil, i, x])).filter(x => !process.env.SAHNE || x[2][0] === process.env.SAHNE);
  await Promise.all([1, 2, 3].map(async () => {
    for (let is; (is = kuyruk.shift());) {
      const [dil, i, [n, baslik, arg, yap]] = is, yer = join(out, ad, dil); await mkdir(yer, { recursive: true });
      const c = await b.newContext({ viewport: { width: G, height: Y }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: dil === 'tr' ? 'tr-TR' : 'en-GB', timezoneId: 'Europe/Istanbul', serviceWorkers: 'block' }), p = await c.newPage();
      p.on('pageerror', e => { hata++; console.error(ad, dil, n, e.message); });
      try {
        if (ad === 'dolmus') await o.ac(p, url, dil, arg); else { await o.ac(p, url, dil); await p.evaluate(([a, k]) => (k ? __kl.baslat(a) : __sf.basla(a)), [arg, ad === 'puskul']); await bekle(900); }
        await yap(p);
        const yol = join(yer, `${i + 1}-${n}.jpg`);
        if (ham) await p.screenshot({ path: yol, type: 'jpeg', quality: 80 });
        else { const png = await p.screenshot({ type: 'png' }); hamlar[dil][i] = png; await cercevele(c, o, png, baslik[dil], yol); }
      } catch (e) { hata++; console.error(ad, dil, n, e.message.split('\n')[0]); }
      await c.close();
    }
  }));
  if (play && !ham && !process.env.SAHNE) await kapakVeSimge(o, hamlar, join(out, ad));
  srv.close(); console.log(ad, 'tamam');
}
await b.close(); process.exitCode = hata ? 1 : 0;

async function yaziTipi() { return (await Promise.all(['kilim-tr-700', 'fredoka-latin-700-normal', 'fredoka-latin-ext-700-normal'].map(f => readFile(join(kok, `oyunlar/kilim/fonts/${f}.woff2`))))).map((v, i) => `@font-face{font-family:F${i};src:url(data:font/woff2;base64,${v.toString('base64')})}`).join(''); }
function veri(v, tur = 'png') { return `data:image/${tur};base64,${v.toString('base64')}`; }
// Google Play: kapak görseli (1024×500; solda simge, ad ve tek satır, sağda oyundan üç ekran) ve 512 simge
async function kapakVeSimge(o, hamlar, yer) {
  const c = await b.newContext({ viewport: { width: 1024, height: 500 }, deviceScaleFactor: 1 }), p = await c.newPage(), simge = await readFile(o.simge), st = extname(o.simge).slice(1);
  for (const dil of ['tr', 'en']) {
    const [ad, soz] = o.kapak[dil], e = hamlar[dil].filter(Boolean).slice(0, 3);
    await p.setContent(`<style>${await yaziTipi()}*{margin:0;box-sizing:border-box}body{width:1024px;height:500px;overflow:hidden;background:linear-gradient(115deg,${o.renk});font-family:F0,F1,F2,sans-serif;color:#fff;position:relative}
      .sol{position:absolute;left:56px;top:0;height:500px;width:470px;display:flex;flex-direction:column;justify-content:center;gap:18px}
      .sol img{width:132px;border-radius:30px;box-shadow:0 10px 26px #0006}h1{font-size:${ad.length > 12 ? 66 : 78}px;line-height:1;text-shadow:0 4px 0 #0004;white-space:nowrap}h2{font-size:31px;line-height:1.15;font-weight:700;opacity:.95;text-shadow:0 2px 0 #0003}
      .e{position:absolute;width:196px;border-radius:24px;border:5px solid #fff;box-shadow:0 14px 34px #0008}</style>
      <div class=sol><img src="${veri(simge, st)}"><h1>${ad}</h1><h2>${soz}</h2></div>
      ${e.map((v, i) => `<img class=e style="left:${[784, 664, 544][i]}px;top:${[86, 52, 22][i]}px;transform:rotate(${[9, 4, -2][i]}deg);z-index:${3 - i}" src="${veri(v)}">`).reverse().join('')}`);
    await p.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map(i => i.decode())])); await p.screenshot({ path: join(yer, `kapak-${dil}.jpg`), type: 'jpeg', quality: 92 });
  }
  await p.setViewportSize({ width: 512, height: 512 }); await p.setContent(`<style>*{margin:0}img{display:block;width:512px;height:512px}</style><img src="${veri(simge, st)}">`);
  await p.evaluate(() => document.images[0].decode()); await p.screenshot({ path: join(yer, 'simge-512.png'), type: 'png' }); await c.close();
}
async function cercevele(c, o, png, yazi, yol) {
  const p = await c.newPage();
  await p.setContent(`<meta name="viewport" content="width=device-width"><style>${await yaziTipi()}*{margin:0}body{width:${G}px;height:${CY}px;overflow:hidden;background:linear-gradient(${o.renk});text-align:center}
    h1{font:700 43px/1.12 F0,F1,F2,sans-serif;color:#fff;white-space:pre-line;height:150px;display:grid;place-items:center;padding-top:22px;text-shadow:0 3px 0 #0004}
    img{display:block;width:${RG}px;margin:2px auto 0;border-radius:40px;border:7px solid #fff;box-shadow:0 14px 40px #0007}</style><h1>${yazi}</h1><img src="data:image/png;base64,${png.toString('base64')}">`);
  await p.evaluate(() => Promise.all([document.fonts.ready, document.images[0].decode()])); await p.screenshot({ path: yol, type: 'jpeg', quality: 92, clip: { x: 0, y: 0, width: G, height: CY } });
}
