// Oyunu iPhone (WebKit) ve Android (Chromium) ekran boyutlarında tarayıcıda baştan sona oynatır.
// Kullanım: node test/e2e/web.mjs [cikti-klasoru]   (önce: python3 scripts/inject_pwa.py source/game.html www/index.html)
// Aynı test/e2e/autotest.js cihaz testlerinde de kullanılır; burada ekran görüntülerini Playwright alır.
import { chromium, webkit, devices } from 'playwright';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { join, extname, resolve } from 'node:path';

const root = resolve('www');
const out = resolve(process.argv[2] || 'shots/web');
const harness = await readFile('test/e2e/autotest.js', 'utf8');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = createServer(async (req, res) => {
  const p = join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
  try { res.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream' }); res.end(await readFile(p)); }
  catch { res.writeHead(404); res.end(); }
}).listen(0);
const url = `http://localhost:${server.address().port}/`;

const targets = [
  { name: 'iphone', engine: webkit, device: devices['iPhone 13'] },
  { name: 'android', engine: chromium, device: devices['Pixel 7'] },
];
const only = process.env.DDTEST_ONLY;
let failed = 0;
for (const t of targets.filter(t => !only || t.name === only)) {
  const dir = join(out, t.name); await mkdir(dir, { recursive: true });
  const browser = await t.engine.launch();
  const ctx = await browser.newContext({ ...t.device, locale: 'tr-TR', serviceWorkers: 'block' });
  await ctx.addInitScript(harness);
  let page, done, result = null;
  const shots = [];
  const errors = [];
  const open = async () => {
    page = await ctx.newPage();
    await page.exposeFunction('__ddShot', async n => { await page.screenshot({ path: join(dir, n + '.png') }); shots.push(n); });
    page.on('pageerror', e => errors.push(e.message));
    const ended = new Promise(r => (done = r));
    page.on('console', m => {
      const s = m.text(); if (!s.startsWith('DDTEST')) return;
      console.log(`[${t.name}] ${s.slice(0, 200)}`);
      if (s.startsWith('DDTEST JSERROR')) errors.push(s);
      if (/^DDTEST (PASS|FAIL|RELAUNCH)/.test(s)) done(s);
    });
    await page.goto(url);
    return Promise.race([ended, new Promise(r => setTimeout(() => r('DDTEST FAIL zaman aşımı (5 dk)'), 300000))]);
  };
  result = await open();
  if (result === 'DDTEST RELAUNCH') { await page.close(); result = await open(); } // kapat-aç: kaldığı yerden devam
  if (errors.length && result === 'DDTEST PASS') result = 'DDTEST FAIL sayfa hatası: ' + errors[0];
  console.log(`[${t.name}] SONUÇ: ${result} · ${shots.length} ekran görüntüsü → ${dir}`);
  if (result !== 'DDTEST PASS') failed++;
  await browser.close();
}
server.close();
process.exit(failed ? 1 : 0);
