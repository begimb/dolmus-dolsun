// Uygulama simgesi ve açılış görselleri: hepsi 3B çizilen kediden (simge.webp, cizim3b/kedi.py) üretilir. Kullanım: node ikon.mjs
import { createRequire } from 'node:module';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright'), kok = import.meta.dirname, res = 'android/app/src/main/res/', ios = 'ios/App/App/Assets.xcassets/';
const b = await chromium.launch(), page = await b.newPage();
await page.evaluate(async veri => {
  const k = new Image(); k.src = 'data:image/webp;base64,' + veri; await k.decode();
  // Güneş ışınlı turkuaz zemin
  const zemin = (g, w, h) => {
    const r = g.createRadialGradient(w / 2, h * .42, 0, w / 2, h * .42, Math.max(w, h) * .72); r.addColorStop(0, '#8df0f0'); r.addColorStop(.5, '#22b4d6'); r.addColorStop(1, '#0f6fb4'); g.fillStyle = r; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffffff26'; const R = w + h; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.beginPath(); g.moveTo(w / 2, h * .42); g.lineTo(w / 2 + Math.cos(a) * R, h * .42 + Math.sin(a) * R); g.lineTo(w / 2 + Math.cos(a + .26) * R, h * .42 + Math.sin(a + .26) * R); g.fill(); }
  };
  const kedi = (g, X, Y, a) => { g.save(); g.shadowColor = '#06305a99'; g.shadowBlur = a * .04; g.shadowOffsetY = a * .02; g.imageSmoothingQuality = 'high'; g.drawImage(k, X - a / 2, Y - a / 2, a, a); g.restore(); };
  window.ciz = (tur, w, h) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    if (tur === 'on') { kedi(g, w / 2, h * .55, h * .84); return c.toDataURL(); } // Android'in ön katmanı: zemin rengi ayrıdır
    if (tur === 'yuvarlak') { g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, 7); g.clip(); }
    if (tur === 'kose') { g.beginPath(); g.roundRect(0, 0, w, h, w * .2); g.clip(); }
    zemin(g, w, h);
    if (tur === 'acilis') { const a = Math.min(w, h) * .46; g.save(); g.beginPath(); g.arc(w / 2, h / 2, a / 2, 0, 7); g.clip(); zemin(g, w, h); kedi(g, w / 2, h / 2 + a * .08, a * 1.12); g.restore(); g.beginPath(); g.arc(w / 2, h / 2, a / 2, 0, 7); g.lineWidth = a * .035; g.strokeStyle = '#ffbe2e'; g.stroke(); return c.toDataURL(); }
    kedi(g, w / 2, h * .575, h * 1.2); return c.toDataURL();
  };
}, (await readFile(join(kok, 'simge.webp'))).toString('base64'));
const yaz = async (yol, tur, w, h = w) => writeFile(join(kok, yol), Buffer.from((await page.evaluate(a => ciz(...a), [tur, w, h])).split(',')[1], 'base64'));
for (const [d, n] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) {
  const m = res + 'mipmap-' + d + '/ic_launcher'; await yaz(m + '.png', 'kose', 48 * n); await yaz(m + '_round.png', 'yuvarlak', 48 * n); await yaz(m + '_foreground.png', 'on', 108 * n);
  await yaz(`${res}drawable-port-${d}/splash.png`, 'acilis', 320 * n, 480 * n); await yaz(`${res}drawable-land-${d}/splash.png`, 'acilis', 480 * n, 320 * n);
}
await yaz(res + 'drawable/splash.png', 'acilis', 480, 320); 
// App Store simgesinde saydamlık kanalı olamaz; toDataURL hep RGBA yazar, ekran görüntüsü RGB'dir.
await page.setViewportSize({ width: 1024, height: 1024 });
await page.evaluate(async () => { const i = new Image(); i.src = ciz('tam', 1024, 1024); await i.decode(); document.body.style.margin = 0; i.style.display = 'block'; document.body.replaceChildren(i); });
await page.screenshot({ path: join(kok, ios, 'AppIcon.appiconset/AppIcon-512@2x.png') });
for (const e of ['', '-1', '-2']) await yaz(`${ios}Splash.imageset/splash-2732x2732${e}.png`, 'acilis', 2732);
await b.close();
