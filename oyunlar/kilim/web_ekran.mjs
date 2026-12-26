// Tanıtım sayfasının ekran görüntülerini oyundan üretir: web/tanitim/<sahne>-<dil>.jpg (540×1173), Türkçe ve İngilizce.
// Bölüm sahneleri mağaza betiğinden (scripts/magaza_gorsel.mjs --ham) gelir, ana ekran burada çekilir. Oyunun görünümü değişince: node oyunlar/kilim/web_ekran.mjs
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { execFileSync } from 'node:child_process';
import { readFile, writeFile, mkdir, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, extname } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const kok = import.meta.dirname, out = join(kok, 'web/tanitim'), ham = await mkdtemp(join(tmpdir(), 'puskul-ekran-')); await mkdir(out, { recursive: true });
execFileSync(process.execPath, [join(kok, '../../scripts/magaza_gorsel.mjs'), ham, 'puskul', '--ham'], { stdio: 'inherit' });
const tip = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.webp': 'image/webp' };
const srv = createServer(async (q, r) => { const p = q.url.split('?')[0].replace(/\/$/, '/index.html'); try { const b = await readFile(join(kok, p)); r.writeHead(200, { 'content-type': tip[extname(p)] || 'text/plain' }).end(b); } catch { r.writeHead(404).end(); } });
await new Promise(c => srv.listen(0, '127.0.0.1', c));
const b = await chromium.launch(), y = {}; for (let i = 1; i < 26; i++) y[i] = i % 5 ? 3 : 2;
try {
  for (const dil of ['tr', 'en']) {
    const c = await b.newContext({ viewport: { width: 440, height: 956 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: dil === 'tr' ? 'tr-TR' : 'en-GB', timezoneId: 'Europe/Istanbul', serviceWorkers: 'block' }), p = await c.newPage();
    await p.addInitScript(k => { localStorage.kilim1 ||= JSON.stringify(k); }, { b: 26, y, ak: 640, seri: 2, kedi: 1, bag: 1, guc: { geri: 1, sure: 1, raf: 1, mekik: 1 }, kisi: 'elif', kisiler: ['elif'], tema: 'turkuaz', temalar: ['turkuaz'], hed: 0, gor: {}, ses: false, vib: false, dil });
    await p.goto(`http://127.0.0.1:${srv.address().port}/`); await p.waitForFunction(() => window.__kl?.evde); await p.waitForFunction(() => !document.querySelector('#evP2.gel')); await p.waitForTimeout(1200);
    const kucult = png => p.evaluate(async d => { const i = new Image(); i.src = d; await i.decode(); const t = Object.assign(document.createElement('canvas'), { width: 540, height: 1173 }), g = t.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, 540, 1173); return t.toDataURL('image/jpeg', .8).split(',')[1]; }, png);
    const yaz = async (ad, veri) => writeFile(join(out, `${ad}-${dil}.jpg`), Buffer.from(await kucult(veri), 'base64'));
    await yaz('acilis', 'data:image/png;base64,' + (await p.screenshot()).toString('base64'));
    for (const ad of ['1-oyun', '3-kazandi', '4-dokumacilar', '5-duvar']) await yaz(ad.slice(2), 'data:image/jpeg;base64,' + (await readFile(join(ham, 'puskul', dil, ad + '.jpg'))).toString('base64'));
    await c.close();
  }
} finally { await b.close(); srv.close(); await rm(ham, { recursive: true, force: true }); }
console.log('web/tanitim hazır');
