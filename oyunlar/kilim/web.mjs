// Püskül'ün web sayfasını üretir: oyun dosyaları + web/ (PWA dosyaları). Oyun dosyaları değişmez. Çıktı: web-cikti/
import { cp, readFile, writeFile, readdir, rm, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
const kok = import.meta.dirname, out = join(kok, 'web-cikti');
const KOD = ['fonts/fredoka.css', 'motor.js', 'dukkan.js', 'karakter.js', 'bolumler.js', 'meydan.js', 'cizim.js', 'oyun.js'], OYUN = ['index.html', 'fonts', 'g', ...KOD.slice(1)];
await rm(out, { recursive: true, force: true }); await mkdir(out, { recursive: true });
for (const d of OYUN) await cp(join(kok, d), join(out, d), { recursive: true });
await cp(join(kok, 'web'), out, { recursive: true });
const degis = (s, a, b) => { if (!s.includes(a)) throw new Error('bulunamadı: ' + a); return s.replace(a, () => b); };
// Arama motorları dili adresten okur: tanıtım sayfasının Türkçesi (indir.html) ve İngilizcesi (download.html) ayrı dosyadır.
// Kaynak tektir (web/indir.html): data-en="…" öğenin metnini, data-en-href / -src / -alt / -content… o özelliği İngilizceye çevirir.
const KOK = 'https://begimb.github.io/puskul/', KART = KOK + 'tanitim/kart.jpg';
const ld = (aciklama, dil) => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'VideoGame', name: 'Püskül', url: KOK, description: aciklama, image: KART, inLanguage: dil, genre: 'Puzzle', gamePlatform: 'Web browser', playMode: 'SinglePlayer', publisher: { '@type': 'Organization', name: 'Atlas Stüdyo' } }).replaceAll('<', '\\u003c')}</script>`;
const kart = (adres, baslik, aciklama, dil) => `<link rel="canonical" href="${adres}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Püskül"><meta property="og:url" content="${adres}">
<meta property="og:title" content="${baslik}"><meta property="og:description" content="${aciklama}">
<meta property="og:image" content="${KART}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:locale" content="${dil === 'en' ? 'en_US' : 'tr_TR'}"><meta property="og:locale:alternate" content="${dil === 'en' ? 'tr_TR' : 'en_US'}">
<meta name="twitter:card" content="summary_large_image">
${ld(aciklama, dil)}`;
const es = (tr, en) => [['tr', tr], ['en', en], ['x-default', en]].map(([d, u]) => `<link rel="alternate" hreflang="${d}" href="${KOK + u}">`).join('');
function dilSayfasi(h, dil) {
  return h.replace(/<(\w+)\b([^>]*)>([^<]*)/g, (tum, ad, oz, metin, yer) => {
    if (!oz.includes(' data-en')) return tum;
    if (dil === 'en') for (const [, k, v] of oz.matchAll(/ data-en(?:-([\w-]+))?="([^"]*)"/g)) {
      if (!k) { if (!h.startsWith(`</${ad}>`, yer + tum.length)) throw new Error('data-en yalnız düz metinli öğede olur: ' + tum); metin = v; }
      else { const e = new RegExp(` ${k}="[^"]*"`); if (!e.test(oz)) throw new Error(`data-en-${k}: ${k} yok: ${tum}`); oz = oz.replace(e, () => ` ${k}="${v}"`); }
    }
    return `<${ad}${oz.replace(/ data-en(?:-[\w-]+)?="[^"]*"/g, '')}>${metin}`;
  });
}
{
  // Dil düğmesi öbür dilin sayfasına gider (sayfa.js bunu görünce metni çevirmez, eski #en / #tr bağlantılarını yönlendirir)
  const kaynak = degis(await readFile(join(out, 'indir.html'), 'utf8'), 'href="#en" lang="en" data-en="Türkçe" data-en-href="#tr"', 'href="download.html" lang="en" data-en="Türkçe" data-en-href="indir.html"');
  for (const [ad, dil] of [['indir.html', 'tr'], ['download.html', 'en']]) {
    let h = dilSayfasi(kaynak, dil); if (dil === 'en') h = degis(h, '<html lang="tr">', '<html lang="en">');
    const [, baslik] = h.match(/<title>([^<]+)<\/title>/), [, aciklama] = h.match(/<meta name="description" content="([^"]+)"/);
    await writeFile(join(out, ad), degis(h, '</head>', `${kart(KOK + ad, baslik, aciklama, dil)}\n${es('indir.html', 'download.html')}\n</head>`));
  }
}
const dosyalar = (await readdir(out, { recursive: true, withFileTypes: true })).filter(d => d.isFile()).map(d => join(d.parentPath, d.name).slice(out.length + 1).replaceAll('\\', '/')).sort();
const h = createHash('sha256'); for (const d of dosyalar) h.update(d).update(await readFile(join(out, d))); h.update(await readFile(import.meta.filename));
const surum = h.digest('hex').slice(0, 10), v = u => `${u}?v=${surum}`;
let s = await readFile(join(out, 'index.html'), 'utf8');
for (const u of KOD) s = degis(s, `"${u}"`, `"${v(u)}"`);
// Web sürümünde reklam yoktur: reklam.js sayfaya hiç girmez (oyun.js yokluğunda reklam düğmesi çizmez)
s = degis(s, '<script src="reklam.js"></script>', '');
// Oyun tek adreste iki dillidir (dili oyun seçer); ham sayfa Türkçedir.
const OYUN_SAYFA = ['Püskül: kilim dokuma bulmacası, tarayıcıda oyna', 'Makaraya dokun, ip kendi rengini dokusun, kilim motifi ortaya çıksın. 72 kilim. Ücretsiz; üyelik yok, tarayıcıda hemen oyna.'];
s = degis(s, '<title>Püskül</title>', `<title>${OYUN_SAYFA[0]}</title>`);
s = degis(s, '<canvas id="c"', '<h1 style="position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap">Püskül</h1>\n<canvas id="c"');
s = degis(s, '</head>', `<meta name="description" content="${OYUN_SAYFA[1]}">
${kart(KOK, OYUN_SAYFA[0], OYUN_SAYFA[1], 'tr')}
${es('', '')}
<link rel="manifest" href="manifest.webmanifest"><link rel="icon" type="image/png" sizes="32x32" href="icons/favicon-32.png"><link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Püskül">
</head>`);
s = degis(s, '</body>', `<script>if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))</script>\n</body>`);
await writeFile(join(out, 'index.html'), s);
for (const y of ['indir.html', 'download.html', 'gizlilik.html', 'destek.html']) await writeFile(join(out, y), degis(await readFile(join(out, y), 'utf8'), '"fonts/fredoka.css"', `"${v('fonts/fredoka.css')}"`)); // önbellekteki sürümlü adresle aynı olsun: internetsiz de yazı tipi gelir
const surumlu = new Set(KOD);
const liste = ['./', ...dosyalar.filter(d => d !== 'sw.js' && !/^ayar\.json$|^(tanitim|video)\/|-512\.png$|LICENSE$|^g\/(tac|bere|cicek|duman|smokin)-/.test(d)) /* uzaktan ayar önbelleğe girmez; oyun için gerekmeyenler ve dükkândan alınan kedi görünümleri (3,6 MB) ilk kurulumda inmez; görünüm ilk kullanıldığında önbelleğe girer */.map(d => './' + (surumlu.has(d) ? v(d) : d))];
let sw = await readFile(join(out, 'sw.js'), 'utf8');
sw = degis(degis(sw, '__SURUM__', surum), '__DOSYALAR__', JSON.stringify(liste)); await writeFile(join(out, 'sw.js'), sw);
await writeFile(join(out, 'surum.txt'), surum + '\n');
// Arama motorları için (internetsiz önbelleğe girmez). robots.txt site kökünde durur: begimb.github.io deposunda.
await writeFile(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${['', 'indir.html', 'download.html', 'gizlilik.html', 'destek.html'].map(u => `<url><loc>${KOK + u}</loc>${/^(indir|download)/.test(u) ? es('indir.html', 'download.html').replaceAll('<link ', '<xhtml:link ').replaceAll('">', '"/>') : ''}</url>`).join('\n')}
</urlset>
`);
await writeFile(join(out, 'llms.txt'), `# Püskül

> Atlas Stüdyo'nun kilim dokuma bulmacası (Türkçe ve İngilizce). Makaraya dokun, ip kendi rengini dokusun, Anadolu kilim motifi ortaya çıksın. 72 kilim. Tarayıcıda oynanır, bir kez açınca internetsiz de çalışır. Üyelik yok, tarayıcıda reklam yok.

## Sayfalar

- [Oyun](${KOK}): tarayıcıda oyna (Türkçe ve İngilizce, dili oyun seçer)
- [Tanıtım (Türkçe)](${KOK}indir.html): oyunda neler var, telefona kurma
- [About the game (English)](${KOK}download.html): what's in the game, putting it on your phone
- [Gizlilik / Privacy](${KOK}gizlilik.html)
- [Destek / Support](${KOK}destek.html)
`);
console.log('web hazır:', out, surum, dosyalar.length, 'dosya');
