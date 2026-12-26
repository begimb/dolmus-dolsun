// Web sayfası kontrolü: web-cikti/'yi yayındaki gibi alt adreste (/puskul/) açar, ilk makaraya dokunur, internetsiz yeniden açar. Hata varsa kırmızı biter.
// Kullanım: node web.mjs && node web_kontrol.mjs   |   yayındaki sayfa: node web_kontrol.mjs /tmp/puskul-web https://.../puskul/
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { join, extname } from 'node:path';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const out = process.argv[2] || '/tmp/puskul-web'; await mkdir(out, { recursive: true });
const tip = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json' };
const srv = createServer(async (q, r) => { let p = new URL(q.url, 'http://x').pathname.replace('/puskul/', '/'); if (p === '/') p = '/index.html'; try { const b = await readFile(join(import.meta.dirname, 'web-cikti', p)); r.writeHead(200, { 'content-type': tip[extname(p)] || 'text/plain' }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(0);
const url = process.argv[3] || `http://localhost:${srv.address().port}/puskul/`, b = await chromium.launch();
try {
  for (const [ad, width, height, locale, mobil] of [['telefon', 390, 844, 'tr-TR', true], ['kucuk', 360, 640, 'en-US', true], ['masaustu', 1280, 800, 'tr-TR', false]]) {
    const c = await b.newContext({ viewport: { width, height }, deviceScaleFactor: 2, hasTouch: mobil, isMobile: mobil, locale }), p = await c.newPage(), hata = []; p.setDefaultTimeout(15000);
    p.on('pageerror', e => hata.push(e.message)); p.on('response', r => { if (r.status() >= 400) hata.push(r.status() + ' ' + r.url()); });
    const cek = n => p.screenshot({ path: join(out, `${ad}-${n}.png`) });
    await p.goto(url + 'indir.html'); await p.evaluate(() => document.fonts.ready); await cek('1-indir');
    assert.equal(await p.locator('.oyna').innerText(), locale === 'tr-TR' ? 'Tarayıcıda oyna' : 'Play in your browser');
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'indirme sayfası yana taştı');
    for (const y of ['gizlilik.html', 'destek.html']) { // yan sayfalar: dil tarayıcıdan, yana taşma yok, form post
      const q = await c.newPage(); q.on('pageerror', e => hata.push(e.message)); q.on('response', r => { if (r.status() >= 400) hata.push(r.status() + ' ' + r.url()); });
      await q.goto(url + y); await q.evaluate(() => document.fonts.ready); await q.screenshot({ path: join(out, `${ad}-${y}.png`), fullPage: true });
      assert.equal(await q.locator('h1:visible').innerText(), { 'gizlilik.html': ['Gizlilik politikası', 'Privacy policy'], 'destek.html': ['Destek', 'Support'] }[y][+(locale !== 'tr-TR')]);
      assert(await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.forms].every(f => f.method === 'post')), y + ' taştı ya da form post değil'); await q.close();
    }
    await p.evaluate(() => Promise.all([caches.open('dd-v1'), caches.open('simit-v1')])); // komşu oyunların önbelleği silinmemeli
    await p.click('.oyna'); await p.waitForFunction(() => window.__kl?.s && !__kl.mesgul && !__kl.kilit);
    await p.evaluate(async () => { await navigator.serviceWorker.ready; if (!navigator.serviceWorker.controller) await new Promise(r => navigator.serviceWorker.addEventListener('controllerchange', r, { once: true })); });
    await p.waitForTimeout(800); await cek('2-oyun');
    const [x, y] = await p.evaluate(() => __kl.yer(0)); if (mobil) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y);
    await p.waitForFunction(() => __kl.s.hamle === 1 && !__kl.mesgul); await cek('3-hamle');
    const mf = await p.evaluate(async () => { const m = await (await fetch(document.querySelector('link[rel=manifest]').href)).json(); return Promise.all(m.icons.map(async i => (await fetch(i.src)).status)); }); assert(mf.length && mf.every(s => s === 200), 'simge eksik');
    // İnternetsiz: oyun yine açılır
    await c.setOffline(true); await p.reload(); await p.waitForFunction(() => window.__kl?.s && !__kl.mesgul); await p.waitForTimeout(800); await cek('4-internetsiz');
    const eksik = await p.evaluate(() => [...document.querySelectorAll('img[src]')].filter(i => !(i.complete && i.naturalWidth)).map(i => i.getAttribute('src'))); assert.deepEqual(eksik, [], 'resim internetsiz gelmedi');
    await p.goto(url + 'indir.html'); await p.evaluate(() => document.fonts.ready); await cek('5-indir-internetsiz'); // tanıtım sayfası internetsiz de kendi yazı tipiyle açılır
    assert(await p.evaluate(() => [...document.fonts].some(f => /Fredoka/.test(f.family) && f.status === 'loaded')), 'tanıtım sayfasında yazı tipi internetsiz gelmedi');
    assert.deepEqual((await p.evaluate(() => caches.keys())).map(k => k.split('-')[0]).sort(), ['dd', 'puskul', 'simit']);
    assert.deepEqual(hata, []); console.log(ad, 'tamam'); await c.close();
  }
} finally { await b.close(); srv.close(); }
