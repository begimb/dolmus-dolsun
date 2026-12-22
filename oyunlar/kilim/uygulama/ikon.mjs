// Uygulama simgesi ve açılış görselleri: hepsi oyunun kendi kilim çiziminden üretilir. Kullanım: node ikon.mjs
import { createRequire } from 'node:module';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright'), kok = import.meta.dirname, res = 'android/app/src/main/res/', ios = 'ios/App/App/Assets.xcassets/';
const b = await chromium.launch(), page = await b.newPage();
for (const d of ['motor.js', 'cizim.js']) await page.addScriptTag({ path: join(kok, '..', d) });
await page.evaluate(() => {
  const M = window.Motor, k = document.createElement('canvas'); window.Cizim.kucuk(k, M.desen('goz', 0, 0), M.W, M.H, 64);
  const kilim = (g, X, Y, h) => { const w = h * k.width / k.height; g.save(); g.shadowColor = '#0007'; g.shadowBlur = h * .05; g.shadowOffsetY = h * .03; g.imageSmoothingQuality = 'high'; g.drawImage(k, X - w / 2, Y - h / 2, w, h); g.restore(); };
  window.ciz = (tur, w, h) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    if (tur === 'on') { kilim(g, w / 2, h / 2, h * .54); return c.toDataURL(); }
    if (tur === 'yuvarlak') { g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, 7); g.clip(); }
    if (tur === 'kose') { g.beginPath(); g.roundRect(0, 0, w, h, w * .2); g.clip(); }
    if (tur === 'acilis') { g.fillStyle = '#6db7bf'; g.fillRect(0, 0, w, h); kilim(g, w / 2, h / 2, Math.min(w, h) * .3); return c.toDataURL(); }
    const r = g.createRadialGradient(w / 2, h * .45, 0, w / 2, h * .45, w * .75); r.addColorStop(0, '#c4ece6'); r.addColorStop(1, '#4a9aa8'); g.fillStyle = r; g.fillRect(0, 0, w, h);
    kilim(g, w / 2, h / 2, h * (tur === 'yuvarlak' ? .7 : .82)); return c.toDataURL();
  };
});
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
