// Püskül'ün web sayfasını üretir: oyun dosyaları + web/ (PWA dosyaları). Oyun dosyaları değişmez. Çıktı: web-cikti/
import { cp, readFile, writeFile, readdir, rm, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
const kok = import.meta.dirname, out = join(kok, 'web-cikti');
const KOD = ['fonts/fredoka.css', 'motor.js', 'dukkan.js', 'karakter.js', 'bolumler.js', 'cizim.js', 'oyun.js'], OYUN = ['index.html', 'fonts', 'g', ...KOD.slice(1)];
await rm(out, { recursive: true, force: true }); await mkdir(out, { recursive: true });
for (const d of OYUN) await cp(join(kok, d), join(out, d), { recursive: true });
await cp(join(kok, 'web'), out, { recursive: true });
const dosyalar = (await readdir(out, { recursive: true, withFileTypes: true })).filter(d => d.isFile()).map(d => join(d.parentPath, d.name).slice(out.length + 1).replaceAll('\\', '/')).sort();
const h = createHash('sha256'); for (const d of dosyalar) h.update(d).update(await readFile(join(out, d))); h.update(await readFile(import.meta.filename));
const surum = h.digest('hex').slice(0, 10), v = u => `${u}?v=${surum}`;
const degis = (s, a, b) => { if (!s.includes(a)) throw new Error('bulunamadı: ' + a); return s.replace(a, () => b); };
let s = await readFile(join(out, 'index.html'), 'utf8');
for (const u of KOD) s = degis(s, `"${u}"`, `"${v(u)}"`);
s = degis(s, '</head>', `<meta name="description" content="Makaraya dokun, ip kendi rengini dokusun, kilim motifi ortaya çıksın. Tarayıcıda oyna.">
<link rel="manifest" href="manifest.webmanifest"><link rel="icon" type="image/png" sizes="32x32" href="icons/favicon-32.png"><link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Püskül">
</head>`);
s = degis(s, '</body>', `<script>if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))</script>\n</body>`);
await writeFile(join(out, 'index.html'), s);
for (const y of ['indir.html', 'gizlilik.html', 'destek.html']) await writeFile(join(out, y), degis(await readFile(join(out, y), 'utf8'), '"fonts/fredoka.css"', `"${v('fonts/fredoka.css')}"`)); // önbellekteki sürümlü adresle aynı olsun: internetsiz de yazı tipi gelir
const surumlu = new Set(KOD);
const liste = ['./', ...dosyalar.filter(d => d !== 'sw.js' && !/^tanitim\/|-512\.png$|LICENSE$/.test(d)) /* oyun için gerekmeyenler ilk kurulumda inmez */.map(d => './' + (surumlu.has(d) ? v(d) : d))];
let sw = await readFile(join(out, 'sw.js'), 'utf8');
sw = degis(degis(sw, '__SURUM__', surum), '__DOSYALAR__', JSON.stringify(liste)); await writeFile(join(out, 'sw.js'), sw);
await writeFile(join(out, 'surum.txt'), surum + '\n');
console.log('web hazır:', out, surum, dosyalar.length, 'dosya');
