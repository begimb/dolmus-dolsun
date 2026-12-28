// iPhone (gerçek WebKit) | Android (Chromium) | web: aynı ekranların yan yana görüntüsü, piksel farkı ve
// oyunun kendi yazı tipi dışına düşen yazıların (sistem yazı tipi / sistem emojisi) listesi.
// node scripts/esitlik_ekran.mjs <çıktı klasörü> [parça: 0|1|2|3 ya da ekran adları, virgülle]   parça başına ~1 dk
// WWW=<klasör> başka bir derlemeyi sınar. Gerekenler: WebKitWebDriver + xvfb, Playwright Chromium, python3 + Pillow.
process.env.TZ = 'Europe/Istanbul';
import { createServer } from 'node:http'; import { readFileSync, mkdirSync, rmSync, existsSync } from 'node:fs'; import { execFileSync } from 'node:child_process'; import { join, resolve } from 'node:path';
import { chromium } from 'playwright'; import { ac } from './webkit.mjs';
const [cikti = 'shots/esitlik', parca = ''] = process.argv.slice(2), WWW = resolve(process.env.WWW || 'www'), W = 390, H = 844; mkdirSync(cikti, { recursive: true });

// ad: [adres eki, sayfada koşacak JS]
const d = '__dd.dbg.', bas = s => `document.querySelector('${s}').click()`;
const EKRAN = {
  acilisIlk: ['ilk=1', ''], acilis: ['', ''], oyun1: ['level=1&city=istanbul', ''], oyun12: ['level=12&city=istanbul', ''], oyun23: ['level=23&city=london', ''], oyun47: ['level=47&city=izmir', ''],
  kazan: ['level=12&city=istanbul', '__dd.onWin()', 5000], kaybet: ['level=12&city=istanbul', '__dd.onLose()', 1500],
  harita: ['', bas('#map')], garajSofor: ['level=12', "__dd.showGarage('driver')"], garajYolcu: ['level=12', "__dd.showGarage('pax')"], garajArac: ['level=12', "__dd.showGarage('car')"], garajKorna: ['level=12', "__dd.showGarage('car','horn')"], garajElmas: ['level=12', "__dd.showGarage('gem')"],
  lig: ['', d + 'showLeague()'], album: ['', d + 'showAlbum()'], kumbara: ['', d + 'showPig()'], cark: ['', d + 'showWheel()'], hediye: ['', d + 'daily()'], ayarlar: ['', bas('#spset')],
  hazine: ['level=12', '__dd.showChests(()=>{})'], soru: ['level=12&city=istanbul', '__dd.showQuiz(()=>{})'], karne: ['', d + 'showKarne()'], gun: ['', d + 'showGun()'], guclendirici: ['level=12', d + 'boostPick(()=>{})'], gorevler: ['level=12', '__dd.showTasks()'],
  meydan: ['', d + 'showMo()'], meydanRakip: ['', d + 'moRakipAra()', 3500], meydanOyun: ['', d + "moBasla('rakip',20261213,{n:'Deniz',lv:22,p:640,b:20261213})", 1500],
  bildirim: ['bild=1', '', 1500], etkinlik: ['', d + 'showEvent()'], tasima: ['bulut', d + 'showCloud()'], tasimaGir: ['bulut', d + "showCloud();document.querySelector('#cin').value='ABCD-99';document.querySelector('#cuse').click()"],
  silOnay: ['bulut', bas('#spset') + ';' + bas('#setDel')], kayitBulundu: ['bulut=kayit&level=12&city=istanbul', ''], bildir: ['bulut&level=12', bas('#rank') + `;setTimeout(()=>${bas('.bil')},900)`, 2000], siralamaGercek: ['bulut&level=12', bas('#rank')], siralama: ['level=12', bas('#rank')], sehir: ['', bas('#chcity')], sehirRu: ['ulke=ru', bas('#chcity')], pekin: ['ulke=cn&sehir=beijing', ''], sefer: ['', d + 'seriPencere()'], donus: ['', d + 'donus({ jeton: 200, elmas: 5 })'],
};
const adlar = Object.keys(EKRAN), secili = /^\d$/.test(parca) ? adlar.filter((_, i) => i % 4 === +parca) : parca ? parca.split(',') : adlar;

// Oyundan önce koşar: sabit tarih, bölümde duran saat (performance.now), sabit rastgelelik, bulut yanıtının taklidi (bulut=1), kayıt ve (kabuk=1) uygulama kabuğunun taklidi
function hazirla() {
  const q = new URLSearchParams(location.search), pn = performance.now.bind(performance), G = Date, t0 = G.UTC(2026, 11, 14, 9), D = class extends G { constructor(...a) { a.length ? super(...a) : super(D.now()); } static now() { return t0 + Math.round(pn()); } }; window.Date = D; if (q.has('level')) performance.now = () => 1000;
  let s = 7; Math.random = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  try { localStorage.clear(); } catch (e) { }
  const k = { lang: 'tr', langPicked: true, country: q.get('ulke') || 'tr' };
  if (!q.has('ilk')) Object.assign(k, { langFor: k.country, city: q.get('sehir') || { ru: 'moscow' }[k.country] || 'istanbul', level: 23, maxLevel: 23, coins: 1240, gems: 38, hints: 3, tutDone: true, pig: 180, nick: 'Deneme', firstPlay: t0 - 9e8, stars: Object.fromEntries(Array.from({ length: 22 }, (_, i) => [i + 1, 1 + i % 3])), album: { istanbul: { 0: 1, 1: 2, 2: 1, 4: 1, 5: 1, 7: 1, 8: 1 } }, typesSeen: [3, 4, 6, 8], mathSeen: true, departSeen: true, extraSeen: true, timeSeen: true, lockSeen: true, hiddenSeen: true, bonusSeen: true, loseTipSeen: true, ...(q.has('bild') ? { dailyDate: 'x' } : { bildSor: { n: 9, t: t0 } }) });
  for (const a in k) localStorage.setItem('dd_' + a, JSON.stringify(k[a]));
  if (q.has('bulut')) { const Y = { '/hesap': { id: 'ben', gizli: 'x' }, '/kod': { kod: 'ABCD2345' }, '/kayit': q.get('bulut') ? { t: t0 + 9e9, d: { maxLevel: '31' } } : null, '/skorlar': [{ id: 'a', n: 'Deniz', s: 5410 }, { id: 'b', n: 'Ece', s: 5395 }] };
    window.fetch = u => { const y = String(u).split('/v1')[1]; return Promise.resolve({ ok: y in Y, status: y in Y ? 200 : 404, json: () => Promise.resolve(Y[y]), text: () => Promise.resolve('') }); }; }
  if (q.has('kabuk')) { const bos = () => { }; window.ddAds = { rewarded: bos, interstitialAfterLevel: () => Promise.resolve(), privacyRequired: () => false, showPrivacyOptions: () => Promise.resolve(true) }; window.ddBildirim = { izin: () => Promise.resolve('prompt'), iste: () => Promise.resolve(true), bagla: bos }; window.ddShare = () => Promise.resolve(); window.ddPuan = bos; }
}
// Çekimden hemen önce: sonsuz canlandırmalar kalkar, bitenler son karesinde durur (iki motorda aynı an)
const DUR = `document.getAnimations().forEach(a=>{try{a.effect.getComputedTiming().iterations===Infinity?a.cancel():a.finish()}catch(e){}});document.querySelectorAll('svg').forEach(v=>{if(v.pauseAnimations){v.pauseAnimations();v.setCurrentTime(0)}});document.head.insertAdjacentHTML('beforeend','<style>::-webkit-scrollbar{display:none}.confetti,#toasts,#fx>*{visibility:hidden!important}</style>')`;
// OLC=1: iki motorda yüksekliği ayrı çıkan en içteki öğeler (satır yuvarlaması nerede?)
const OLC = `const m={};document.querySelectorAll('#app *').forEach(e=>{if(e.closest('svg')||!e.getClientRects().length)return;let k='',x=e;for(;x&&x.id!=='app';x=x.parentElement)k='>'+(x.id?'#'+x.id:x.nodeName.toLowerCase()+(x.className?'.'+String(x.className).split(' ')[0]:'')+':'+[...x.parentElement.children].indexOf(x))+k;const r=e.getBoundingClientRect();m[k]=[r.top,r.height]});return m`;
const TUR = { html: 'text/html; charset=utf-8', js: 'text/javascript', json: 'application/json', png: 'image/png', webmanifest: 'application/manifest+json', css: 'text/css', woff2: 'font/woff2' };
const srv = createServer((q, r) => { const p = new URL(q.url, 'http://x').pathname; if (p === '/__bos__') return r.end('<!doctype html>'); if (p === '/native-shim.js' || p === '/sw.js') { r.setHeader('content-type', TUR.js); return r.end(''); }
  const f = join(WWW, p === '/' ? 'index.html' : p); if (!f.startsWith(WWW) || !existsSync(f)) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', TUR[f.split('.').pop()] || 'application/octet-stream'); let b = readFileSync(f); if (p === '/') b = b.toString().replace('<head>', `<head><script>(${hazirla})()</script>`); r.end(b); }).listen(0);
const U = (ad, kabuk) => `http://127.0.0.1:${srv.address().port}/?noboost&${/bulut/.test(EKRAN[ad][0]) ? '' : 'nobulut&'}${kabuk ? 'kabuk=1&' : ''}${EKRAN[ad][0]}`;

const b = await chromium.launch(), ortak = { viewport: { width: W, height: H }, isMobile: true, hasTouch: true, locale: 'tr-TR' };
const wv = await b.newContext({ ...ortak, userAgent: 'Mozilla/5.0 (Linux; Android 15; Pixel 8; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/140.0.0.0 Mobile Safari/537.36' }), web = await b.newContext(ortak);
const sistem = {}, hata = []; let olcI, olcA;
async function krom(c, ad, kabuk, f, bak) {
  const s = await c.newPage(); s.on('pageerror', e => hata.push(`${ad}: ${e.message}`)); await s.goto(U(ad, kabuk), { timeout: 120000 }); await s.waitForTimeout(1500); if (EKRAN[ad][1]) await s.evaluate(EKRAN[ad][1]); await s.waitForTimeout(EKRAN[ad][2] || 900); await s.evaluate(DUR); if (bak && process.env.OLC) olcA = await s.evaluate(`(()=>{${OLC}})()`); await s.waitForTimeout(150); await s.screenshot({ path: f });
  if (bak) { // Görünen her yazının gerçekten hangi yazı tipiyle çizildiği (CDP): oyunun gömülü yazı tipi değilse listelenir
    const cdp = await c.newCDPSession(s); await cdp.send('DOM.enable'); await cdp.send('CSS.enable'); const { root } = await cdp.send('DOM.getDocument', { depth: -1 });
    for (const x of await s.evaluate(() => [...document.querySelectorAll('button,input,select')].filter(e => { const c = getComputedStyle(e); return e.getClientRects().length && c.backgroundImage === 'none' && c.backgroundColor === 'rgb(239, 239, 239)' || c.color === 'buttontext'; }).map(e => e.id || e.className))) (sistem['düğme zemini: ' + x] ||= new Set()).add(ad);
    await s.evaluate(() => document.head.insertAdjacentHTML('beforeend', '<style>.em{display:none!important}</style>')); await s.evaluate(() => document.querySelectorAll('body *').forEach((e, i) => { const t = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.nodeValue).join('').trim(); if (t && !e.classList.contains('em') && !/^(SCRIPT|STYLE)$/i.test(e.nodeName) && e.getClientRects().length) e.setAttribute('data-yz', t.slice(0, 60)); }));
    const { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: '[data-yz]' });
    for (const nodeId of nodeIds) { const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId }), y = fonts.filter(x => !x.isCustomFont); if (y.length) { const { attributes: a } = await cdp.send('DOM.getAttributes', { nodeId }); (sistem[a[a.indexOf('data-yz') + 1]] ||= new Set()).add(ad + ':' + y.map(x => x.familyName).join('+')); } }
  }
  await s.close();
}
const ip = await ac({ port: +(process.env.WKPORT || 4510), w: W, h: H }), T = join(cikti, '.t-' + process.pid); mkdirSync(T, { recursive: true });
try {
  for (const ad of secili) {
    const f = n => join(T, `${ad}-${n}.png`);
    await Promise.all([(async () => { /* WebKit resimleri sonradan çözer: iki çekim aynı olana dek beklenir */ await ip.git(U(ad, true)); if (EKRAN[ad][1]) await ip.js(EKRAN[ad][1]); await ip.bekle(EKRAN[ad][2] || 900); await ip.js(DUR); if (process.env.OLC) olcI = await ip.js(OLC); for (let o = '', n = 0; n < 8; n++) { await ip.bekle(400); await ip.cek(f('i')); const y = readFileSync(f('i'), 'base64'); if (y === o) break; o = y; } })(), krom(wv, ad, true, f('a'), true), krom(web, ad, false, f('w'))]);
    console.log(execFileSync('python3', ['-c', `import sys;from PIL import Image,ImageChops
i,a,w=[Image.open(p).convert('RGB') for p in sys.argv[1:4]];o=Image.new('RGB',(i.width*3+20,i.height),'#f0f')
for k,m in enumerate((i,a,w)): o.paste(m,(k*(i.width+10),0))
o.save(sys.argv[4]);n=i.width*i.height
fark=lambda x,y: 100*sum(ImageChops.difference(x,y).convert('L').histogram()[33:])/n
print('%-14s iPhone-Android %%%5.2f   Android-web %%%5.2f'%(sys.argv[5],fark(i,a),fark(a,w)))`, f('i'), f('a'), f('w'), join(cikti, ad + '.png'), ad]).toString().trim());
    if (process.env.OLC) { const f = Object.keys(olcI).filter(k => olcA[k] && Math.abs(olcI[k][1] - olcA[k][1]) > .2); for (const k of f.filter(k => !f.some(x => x.startsWith(k + '>')))) console.log('   ', k, olcI[k].map(x => x.toFixed(2)).join('/'), olcA[k].map(x => x.toFixed(2)).join('/')); }
  }
} finally { await ip.kapat(); await b.close(); srv.close(); rmSync(T, { recursive: true, force: true }); }
console.log('Sistem yazı tipine düşen yazı:', Object.keys(sistem).length); for (const k in sistem) console.log('  ', JSON.stringify(k), [...sistem[k]].join(', '));
if (hata.length) { console.log('Sayfa hatası:', hata); process.exitCode = 1; }
