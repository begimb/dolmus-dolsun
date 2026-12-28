// iPhone, Android ve web ekranlarını yan yana çeker ve farkı ölçer: iPhone için WebKit (scripts/webkit.mjs), Android ve web için Chromium.
// Saat, rastgelelik ve hareket sabittir; uygulama hâlinde Capacitor köprüsü taklit edilir, güvenli alan ikisinde de 60/30 px'tir (kalan fark motor farkıdır).
// Kullanım: node esitlik_ekran.mjs <klasör> [sahne,sahne | hepsi] [390x844] [tr]   Çıktı: <sahne>.png (iPhone | Android | web) + fark.json
import { createRequire } from 'node:module'; import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises'; import { join, extname } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright'), { ac } = await import(process.env.WEBKIT_ARACI || '../../scripts/webkit.mjs');
const kok = import.meta.dirname, out = process.argv[2] || '/tmp/puskul-esit', [w, h] = (process.argv[4] || '390x844').split('x').map(Number), dil = process.argv[5] || 'tr'; await mkdir(out, { recursive: true });
const y = {}; for (let i = 1; i < 26; i++) y[i] = i % 5 ? 3 : 2;
const KAYIT = { b: 26, y, ak: 640, seri: 2, kedi: 1, bag: 1, guc: { geri: 1, sure: 2, raf: 1, mekik: 0 }, kisi: 'elif', kisiler: ['elif', 'zeynep'], tema: 'turkuaz', temalar: ['turkuaz'], san: 4, hed: 0, hs: 2, ses: false, vib: false, dil, bil: { ac: true }, gor: { o: 1, seri: 1 } };
// Sahne: [oyun sayfasında koşacak kod, kayda ek]
const tik = s => `document.querySelector('${s}').click();`, oyna = n => `__kl.baslat(${n});`;
const SAHNE = {
  ilk: ['', { b: 1, y: {}, san: 0, seri: 0 }], ana: [''], 'ana-gece': ['', { tema: 'gece' }], oyun2: [oyna(2)], oyun10: [oyna(10)], yaris: [oyna(26)], gunluk: [oyna(0)],
  hamle: [oyna(12) + `for(const k of [0,1,2])setTimeout(()=>__kl.bas(k),300+k*1700);`, {}, 6000],
  kazandi: [oyna(9) + `__kl.s.dokunan=__kl.s.d.length;__kl.kazandi();`], kaybetti: [oyna(12) + `document.querySelector('#vs').className='';__kl.s.kal=1;__kl.s.hamle=1;__kl.s.dokunan=90;`, {}, 2500],
  duvar: [tik('#evS [data-e="0"]')], hafta: [tik('#evS [data-e="1"]')], dukkan: ['__kl.dukkan(0);'], dokumaci: ['__kl.dukkan(1);'], kedi: ['__kl.dukkan(2);'], gorunum: ['__kl.dukkan(3);'],
  atolye: ['__kl.atolye();'], gorev: ['__kl.gorev();'], yol: ['__kl.yol();'], hediye: [tik('#evH')], sandik: [tik('#evN')], 'sandik-acik': [tik('#evN') + tik('#sanA')],
  ayar: [tik('#evM')], tasi: [tik('#evM') + tik('#tasi')], nasil: [tik('#evM') + tik('#nas')], mola: [oyna(10) + `document.querySelector('#vs').className='';` + tik('#menuB')], izin: ['__kl.bilSor();', { bil: undefined }],
  meydan: [tik('#evV')], 'meydan-rakip': [tik('#evV') + tik('#meR'), {}, 4500],
  paylas: [oyna(9) + `const i=new Image();i.src=__kl.kartCiz(9,3,'Göz').toDataURL();i.style.cssText='position:fixed;z-index:99;left:0;top:0;width:100%';document.body.append(i);`],
};
const yamala = (p, k) => `<script>(()=>{const T=new Date(2026,11,28,12,30).getTime(),D=Date;window.Date=class extends D{constructor(...a){a.length?super(...a):super(T)}static now(){return T}};let t=7;Math.random=()=>(t=t*16807%2147483647)/2147483647;
const mm=window.matchMedia.bind(window);window.matchMedia=q=>/reduced-motion/.test(q)?{matches:true,addEventListener(){}}:mm(q);
addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='*,*:before,*:after{animation:none!important;transition:none!important;caret-color:transparent!important}${p === 'web' ? '' : ':root{--u:60px!important;--a:30px!important}'}';document.head.append(s)});
localStorage.clear();localStorage.kilim1=${JSON.stringify(JSON.stringify(k))};
${p === 'web' ? '' : `window.Capacitor={DEBUG:true,isNativePlatform:()=>true,getPlatform:()=>'${p}',addListener(){},nativePromise:(e,i)=>Promise.resolve(i==='requestPermissions'?{display:'granted'}:{})};`}})()</script>`;
const tip = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png' };
const srv = createServer(async (q, r) => { const u = new URL(q.url, 'http://x'), p = u.pathname; try { let b = await readFile(join(kok, p === '/' ? 'index.html' : p)); if (p === '/') b = b.toString().replace('<style>', () => yamala(u.searchParams.get('p'), { ...KAYIT, ...SAHNE[u.searchParams.get('s')][1] }) + '<style>'); r.writeHead(200, { 'content-type': tip[extname(p)] || 'text/html; charset=utf-8', 'cache-control': 'no-store' }).end(b); } catch { r.writeHead(404, { 'content-type': 'text/html' }).end(); } });
await new Promise(c => srv.listen(0, '127.0.0.1', c));
const adres = (p, s) => `http://127.0.0.1:${srv.address().port}/?p=${p}&s=${s}`, liste = !process.argv[3] || process.argv[3] === 'hepsi' ? Object.keys(SAHNE) : process.argv[3].split(',');
const kur = `const f=()=>window.__kl?.s&&document.fonts.status==='loaded'?setTimeout(()=>{ARG;const g=()=>[...document.images].every(i=>i.complete)?window.__tamam=1:setTimeout(g,100);setTimeout(g,200)},400):setTimeout(f,100);f();`;
const b = await chromium.launch(), c = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, locale: dil === 'tr' ? 'tr-TR' : 'en-GB', serviceWorkers: 'block', userAgent: 'Mozilla/5.0 (Linux; Android 15; Pixel 8; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/140 Mobile Safari/537.36' }), an = await c.newPage(), wb = await c.newPage(), os = await c.newPage();
const ip = await ac({ port: +process.env.PORT || 4520, w, h }), F = {};
for (const e of [an, wb]) e.on('pageerror', h => { console.error('HATA', h.message); process.exitCode = 1; });
try {
  for (const s of liste) {
    const [kod, , ms = 900] = SAHNE[s], js = kur.replace('ARG', () => kod), P = {};
    await Promise.all([(async () => { await ip.git(adres('ios', s)); await ip.js(js); for (let i = 0; i < 60 && !await ip.js('return window.__tamam'); i++) await ip.bekle(100); await ip.bekle(ms); const f = join(out, `.${s}-ios.png`); await ip.cek(f); P.ios = await readFile(f); })(),
      ...[['android', an], ['web', wb]].map(async ([p, e]) => { await e.goto(adres(p, s)); await e.evaluate(k => { new Function(k)(); }, js); await e.waitForFunction(() => window.__tamam); await e.waitForTimeout(ms); P[p] = await e.screenshot(); })]);
    const [url, oran, ort] = await os.evaluate(async P => { const [i, a, w] = await Promise.all(P.map(async d => { const m = new Image(); m.src = 'data:image/png;base64,' + d; await m.decode(); return m; })), W = i.width, H = i.height, t = document.createElement('canvas'); t.width = W * 3 + 24; t.height = H; const g = t.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, t.width, H); g.drawImage(i, 0, 0); g.drawImage(a, W + 12, 0); g.drawImage(w, 2 * W + 24, 0);
      const x = g.getImageData(0, 0, W, H).data, z = g.getImageData(W + 12, 0, W, H).data; let n = 0, T = 0; for (let k = 0; k < x.length; k += 4) { const f = (Math.abs(x[k] - z[k]) + Math.abs(x[k + 1] - z[k + 1]) + Math.abs(x[k + 2] - z[k + 2])) / 3; T += f; if (f > 32) n++; } return [t.toDataURL().split(',')[1], +(400 * n / x.length).toFixed(2), +(4 * T / x.length).toFixed(2)]; }, ['ios', 'android', 'web'].map(k => P[k].toString('base64')));
    await writeFile(join(out, s + '.png'), Buffer.from(url, 'base64')); F[s] = { 'belirgin farklı piksel %': oran, 'ortalama fark (0-255)': ort }; console.log(s, oran + '%', ort);
  }
} finally { await ip.kapat(); await b.close(); srv.close(); }
await writeFile(join(out, `fark-${liste[0]}.json`), JSON.stringify(F, null, 1));
