// Uygulama simgesi ve açılış görselleri: hepsi 3B çizilen kediden (simge.webp, cizim3b/kedi.py) üretilir. Kullanım: node ikon.mjs
import { createRequire } from 'node:module';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright'), kok = import.meta.dirname, res = 'android/app/src/main/res/', ios = 'ios/App/App/Assets.xcassets/';
const b = await chromium.launch(), page = await b.newPage();
await page.evaluate(async ([veri, ilm]) => {
  const k = new Image(); k.src = 'data:image/webp;base64,' + veri; await k.decode(); const il = new Image(); il.src = 'data:image/webp;base64,' + ilm; await il.decode();
  // Simgenin zemini: oyunun mavi ilmeğinden örgü, ortası aydınlık
  const orgu = (g, X, Y, w, n = 12) => {
    g.imageSmoothingQuality = 'high'; const a = w / n, o = w * 12 / n; for (let y = 0; y <= n; y++) for (let x = 0; x < n; x++) g.drawImage(il, 96, 0, 96, 96, X + x * a, Y + y * a, a + 1, a + 1);
    const r = g.createRadialGradient(X + w / 2, Y + w / 2, o * .2, X + w / 2, Y + w / 2, o * .75); r.addColorStop(0, '#ffffff30'); r.addColorStop(.6, '#ffffff00'); r.addColorStop(1, '#00103a88'); g.fillStyle = r; g.fillRect(X, Y, w, w);
  };
  // Güneş ışınlı turkuaz zemin
  const zemin = (g, w, h) => {
    const r = g.createRadialGradient(w / 2, h * .42, 0, w / 2, h * .42, Math.max(w, h) * .72); r.addColorStop(0, '#8df0f0'); r.addColorStop(.5, '#22b4d6'); r.addColorStop(1, '#0f6fb4'); g.fillStyle = r; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffffff26'; const R = w + h; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.beginPath(); g.moveTo(w / 2, h * .42); g.lineTo(w / 2 + Math.cos(a) * R, h * .42 + Math.sin(a) * R); g.lineTo(w / 2 + Math.cos(a + .26) * R, h * .42 + Math.sin(a + .26) * R); g.fill(); }
  };
  const kedi = (g, X, Y, a) => { g.save(); g.shadowColor = '#06305a99'; g.shadowBlur = a * .04; g.shadowOffsetY = a * .02; g.imageSmoothingQuality = 'high'; g.drawImage(k, X - a / 2, Y - a / 2, a, a); g.restore(); };
  // Açılış resminin ortasındaki sarı halkalı rozet
  const rozet = (g, w, h, a) => { g.save(); g.beginPath(); g.arc(w / 2, h / 2, a / 2, 0, 7); g.clip(); orgu(g, w / 2 - a / 2, h / 2 - a / 2, a); kedi(g, w / 2, h / 2, a * .92); g.restore(); g.beginPath(); g.arc(w / 2, h / 2, a / 2, 0, 7); g.lineWidth = a * .035; g.strokeStyle = '#ffbe2e'; g.stroke(); };
  window.ciz = (tur, w, h) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    // Android simgesinin 108 biriminden ortadaki 72'si görünür: iki katman da iPhone simgesiyle aynı ölçüde dursun
    if (tur === 'on') { kedi(g, w / 2, h * (.5 + .02 / 1.5), h * 1.1 / 1.5); return c.toDataURL(); }
    if (tur === 'zemin') { orgu(g, 0, 0, w, 18); return c.toDataURL(); }
    if (tur === 'rozet') { rozet(g, w, h, w * .64); return c.toDataURL(); }
    if (tur === 'yuvarlak') { g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, 7); g.clip(); }
    if (tur === 'kose') { g.beginPath(); g.roundRect(0, 0, w, h, w * .2); g.clip(); }
    if (tur !== 'acilis') { orgu(g, 0, 0, w); kedi(g, w / 2, h * .52, h * 1.1); return c.toDataURL(); }
    zemin(g, w, h);
    rozet(g, w, h, Math.min(w, h) * .46); return c.toDataURL();
  };
}, await Promise.all(['simge.webp', '../g/ilmek.webp'].map(async d => (await readFile(join(kok, d))).toString('base64'))));
const yaz = async (yol, tur, w, h = w) => writeFile(join(kok, yol), Buffer.from((await page.evaluate(a => ciz(...a), [tur, w, h])).split(',')[1], 'base64'));
for (const [d, n] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) {
  const m = res + 'mipmap-' + d + '/ic_launcher'; await yaz(m + '.png', 'kose', 48 * n); await yaz(m + '_round.png', 'yuvarlak', 48 * n); await yaz(m + '_foreground.png', 'on', 108 * n); await yaz(m + '_background.png', 'zemin', 108 * n);
  await yaz(`${res}drawable-port-${d}/splash.png`, 'acilis', 320 * n, 480 * n); await yaz(`${res}drawable-land-${d}/splash.png`, 'acilis', 480 * n, 320 * n);
}
await yaz(res + 'drawable/splash.png', 'acilis', 480, 320);
await yaz(res + 'drawable-xxhdpi/acilis_rozet.png', 'rozet', 864); // Android 12+ açılış simgesi: 288 dp, ortadaki 192 dp'lik daire görünür
// App Store simgesinde saydamlık kanalı olamaz; toDataURL hep RGBA yazar, ekran görüntüsü RGB'dir.
await page.setViewportSize({ width: 1024, height: 1024 });
await page.evaluate(async () => { const i = new Image(); i.src = ciz('tam', 1024, 1024); await i.decode(); document.body.style.margin = 0; i.style.display = 'block'; document.body.replaceChildren(i); });
await page.screenshot({ path: join(kok, ios, 'AppIcon.appiconset/AppIcon-512@2x.png') });
// iOS açılış ekranı 25 MB'tan büyük (açılmış hâliyle) resmi göstermeyip siyah bırakabilir: 2732 px 30 MB, 2048 px 17 MB
await yaz(`${ios}Splash.imageset/splash.png`, 'acilis', 2048);
await b.close();
