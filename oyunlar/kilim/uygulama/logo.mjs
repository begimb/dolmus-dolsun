// Logo: simgedeki kedi ve Püskül yazısı, saydam zeminde ../g/logo.webp. Kullanım: node logo.mjs
import { createRequire } from 'node:module'; import { writeFile } from 'node:fs/promises'; import { join } from 'node:path'; import { pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright'), kok = import.meta.dirname, u = d => pathToFileURL(join(kok, d)).href;
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 600, height: 640 } }), gecici = join(kok, 'logo.gecici.html');
await writeFile(gecici, `<meta charset="utf-8"><link rel="stylesheet" href="${u('../fonts/fredoka.css')}"><style>body{margin:0;width:600px;text-align:center;background:none}img{display:block;width:470px;margin:0 auto -34px}h1{margin:0;font:700 132px/1.15 Fredoka;color:#fff;paint-order:stroke;-webkit-text-stroke:30px #0f4f94;filter:drop-shadow(0 12px 0 #0a2f60)}</style><img src="${u('simge.webp')}"><h1>Püskül</h1>`);
await p.goto(pathToFileURL(gecici).href); await p.evaluate(() => document.fonts.ready); const png = (await p.screenshot({ omitBackground: true })).toString('base64');
const webp = await p.evaluate(async d => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); return c.toDataURL('image/webp', .9).split(',')[1]; }, png);
await writeFile(join(kok, '../g/logo.webp'), Buffer.from(webp, 'base64')); await b.close(); (await import('node:fs/promises')).rm(gecici);
