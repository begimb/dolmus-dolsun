// Sanal oyuncu: oyunu yeni bir oyuncu gibi telefonda (Pixel 7, Türkçe) baştan oynar ve deneyimi ölçer.
// Hile yok: yalnız ekranda görünen bilgiyle karar verir (gizli "?" araçların rengini bilmez), parmakla dokunur,
// her hamleden önce insan gibi düşünür (0,6-1,3 sn), arada %12 dalgınlıkla yanlış araca dokunur.
// Reklam izlemez, para/elmas harcamaz (çoğu yeni oyuncu gibi). Kaybedince bedava kurtarma varsa kullanır, yoksa baştan dener.
//
// Kullanım: python3 scripts/inject_pwa.py source/game.html www/index.html
//           [THINK=1200,2200] [START=6] node scripts/sanal_oyuncu.mjs [bolum-sayisi=20] [cikti=/tmp/sanal-oyuncu]
// Çıktı: rapor.json (bölüm bölüm ölçüm), rapor.md (özet), ekran görüntüleri (her yeni pencere türünün ilki + oyun anları).
import { chromium, devices } from 'playwright';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { join, extname, resolve } from 'node:path';

const LEVELS = +(process.argv[2] || 20);
const out = resolve(process.argv[3] || '/tmp/sanal-oyuncu');
const MAX_TRY = +(process.env.MAX_TRY || 5);                 // bir bölümde en fazla deneme (gerçek oyuncu 3-4 kayıptan sonra çoğu zaman bırakır)
const NOISE = +(process.env.NOISE || 0.12);
const THINK = (process.env.THINK || '600,1300').split(',').map(Number); // hamle başına düşünme süresi (ms); yavaş oyuncu: THINK=1200,2200
const START = +(process.env.START || 1);  // bu bölümden başla (aralıkları paralel koşmak için)
await mkdir(out, { recursive: true });

const root = resolve('www');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = createServer(async (req, res) => {
  const p = join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
  try { res.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream' }); res.end(await readFile(p)); }
  catch { res.writeHead(404); res.end(); }
}).listen(0);
const url = `http://localhost:${server.address().port}/?nobulut`;

const browser = await chromium.launch();
const ctx = await browser.newContext({ ...devices['Pixel 7'], locale: 'tr-TR', serviceWorkers: 'block' });
if (START > 1) await ctx.addInitScript(n => { if (!localStorage.getItem('dd_level')) { localStorage.setItem('dd_level', n); localStorage.setItem('dd_tutDone', 'true'); } }, START);
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message));

const sleep = ms => new Promise(r => setTimeout(r, ms));
const rnd = (a, b) => a + Math.random() * (b - a);
const T0 = Date.now();
const now = () => (Date.now() - T0) / 1000;
let shotNo = 0;
const seenScreens = new Set();
async function shot(name) {
  const f = `${String(++shotNo).padStart(3, '0')}-${name.replace(/[^a-z0-9ğüşıöç-]/gi, '-').slice(0, 40)}.png`;
  await page.screenshot({ path: join(out, f) });
  return f;
}

// Ekranda ne var? Açık pencereler, öğretici, oyun durumu
const look = () => page.evaluate(() => {
  const vis = el => el && el.getClientRects().length > 0 && getComputedStyle(el).display !== 'none';
  const ovs = [...document.querySelectorAll('.overlay')].filter(vis).map(o => {
    const card = o.querySelector('.card') || o;
    const title = (card.querySelector('h2,h3,.quizhead') || {}).textContent || '';
    const text = card.innerText || '';
    const btns = [...card.querySelectorAll('button')].filter(vis).filter(b => !b.disabled).map(b => ({ id: b.id, cls: b.className, t: b.innerText.trim().slice(0, 40) }));
    return { cls: o.className, title: title.trim().slice(0, 60), words: text.split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length, btns };
  });
  const dd = window.__dd, s = dd && dd.state;
  return {
    splash: !!document.querySelector('#splash #play'), coach: !!document.querySelector('#coach'), gar: !!document.querySelector('.gar'),
    ovs, busy: dd ? dd.busy : true, tut: !!(dd && dd.tut), status: s ? s.status : null, level: dd ? dd.level && dd.level.n : null,
    coins: dd ? dd.coins : 0, gems: dd ? dd.gems : 0, timeLeft: dd ? dd.timeLeft : 0, qi: s ? s.qi : 0, ql: s ? s.queue.length : 0,
  };
});

async function tapSel(sel) {
  const el = page.locator(sel).first();
  const b = await el.boundingBox({ timeout: 2500 }).catch(() => null);
  if (!b) return false;
  await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
  return true;
}

// Görünen bilgiyle düşünen oyuncu: durakta karşılanmayan ilk yolcunun aracını çağırır; arkadaki görünür araca da bakar.
const pickLane = noise => page.evaluate(noise => {
  const s = window.__dd.state, dep = s.dep || 0;
  const can = i => s.lanes[i].length && !(s.lanes[i][0].lock && dep < s.lanes[i][0].lock) && s.dock.some(d => !d);
  const ok = s.lanes.map((_, i) => i).filter(can);
  if (!ok.length) return -1;
  if (Math.random() < noise) return { lane: ok[Math.floor(Math.random() * ok.length)], slip: true };
  const fr = {}; s.dock.forEach(d => { if (d) fr[d.c] = (fr[d.c] || 0) + d.cap - d.filled; });
  const need = {};
  for (let q = s.qi; q < s.queue.length; q++) { const c = s.queue[q]; if (fr[c] > 0) { fr[c]--; continue; } if (need[c] === undefined) need[c] = q - s.qi; }
  let best = -1, bs = -1e9;
  for (const i of ok) {
    const v = s.lanes[i][0], b = s.lanes[i][1];
    let sc = need[v.c] === undefined ? -1000 : -need[v.c];
    if (b && !b.hidden && need[b.c] !== undefined) sc += Math.max(0, 3 - need[b.c] * 0.5);
    sc += Math.random() * 0.5;
    if (sc > bs) { bs = sc; best = i; }
  }
  return { lane: best, slip: false };
}, noise);

// Pencereye gerçek oyuncu gibi cevap ver. Döner: yapılan işin adı
async function handleOverlay(st, log) {
  if (st.coach) {
    const b = await page.$('#coach .bubble .btn');
    if (b) { await sleep(rnd(900, 1600)); await tapSel('#coach .bubble .btn'); return 'öğretici-düğme'; }
    const lane = await page.evaluate(() => window.__dd.tut && window.__dd.tut.lane);
    if (lane >= 0) { await sleep(rnd(700, 1200)); await tapSel(`#lot .veh.front[data-lane="${lane}"]`); if (!log.firstVehAt) log.firstVehAt = now(); return 'öğretici-araç'; }
    return null;
  }
  const o = st.ovs[st.ovs.length - 1];
  if (!o) return null;
  const key = (o.title || o.cls).replace(/\d+/g, '#');
  if (!seenScreens.has(key)) { seenScreens.add(key); await sleep(700); log.screens.push({ t: now(), key, title: o.title, words: o.words, btns: o.btns.map(b => b.t), shot: await shot('pencere-' + key) }); }
  const has = id => o.btns.find(b => b.id === id);
  // okuma süresi: kelime başına ~0,15 sn (göz gezdirme), en az 0,8 sn
  const read = Math.max(800, Math.min(4000, o.words * 150));
  // Hazine durağı: anahtar varsa sandık aç
  if (await page.$('.overlay .keys .key.on') && await page.$('.overlay button.chest:not(:disabled):not(.open)')) { await sleep(rnd(600, 1100)); await tapSel('.overlay button.chest:not(:disabled):not(.open)'); return 'sandık'; }
  if (await page.$('.overlay .opt:not([disabled])')) { await sleep(Math.max(1500, read)); const n = await page.$$eval('.overlay .opt:not([disabled])', a => a.length); await tapSel(`.overlay .opt:not([disabled]) >> nth=${Math.floor(Math.random() * n)}`); return 'soru'; }
  await sleep(read);
  if (has('undo') && !/📺/.test(has('undo').t)) { await tapSel('#undo'); return 'geri-al'; }
  for (const id of ['next', 'chestGo', 'bGo', 'ok', 'okE', 'okT', 'close', 'retry', 'gx']) if (has(id)) { await tapSel('#' + id); return id; }
  const green = o.btns.find(b => /green/.test(b.cls) && !/📺/.test(b.t));
  if (green) { await tapSel(`.overlay .btn.green >> text=${green.t.split('\n')[0]}`).catch(() => {}); return 'yeşil'; }
  const any = o.btns.find(b => !/📺|💎/.test(b.t));
  if (any) { await tapSel(`.overlay button >> text=${any.t.split('\n')[0]}`).catch(() => {}); return 'düğme'; }
  return null;
}

const log = { cihaz: `Pixel 7 (Chromium), tr-TR · düşünme ${THINK[0] / 1000}-${THINK[1] / 1000} sn`, gurultu: NOISE, screens: [], levels: [], firstTapAt: null, firstVehAt: null, uiTapsBeforeFirstMove: 0, errors };
await page.goto(url);
await sleep(1500);
await shot('acilis');
// Açılış → Oyna → şehir
for (let i = 0; i < 30; i++) {
  const st = await look();
  if (st.status === 'play' && !st.splash && !st.ovs.length) break;
  if (st.splash && !st.ovs.length) { await sleep(1500); await tapSel('#splash #play'); log.uiTapsBeforeFirstMove++; continue; }
  if (await page.$('.overlay .cities')) { await sleep(1500); await tapSel('.overlay .city[data-id="ankara"]'); await sleep(500); await shot('sehir'); log.uiTapsBeforeFirstMove++; if (await page.$('.overlay .cities')) { await tapSel('.overlay #ok'); log.uiTapsBeforeFirstMove++; } continue; }
  if (await handleOverlay(st, log)) log.uiTapsBeforeFirstMove++;
  await sleep(300);
}

let lv = null, playShots = new Set();
for (let guard = 0; guard < 20000; guard++) {
  const st = await look();
  if (st.level && (!lv || lv.n !== st.level)) {
    if (lv) { lv.coins1 = st.coins; lv.gems1 = st.gems; log.levels.push(lv); }
    if (st.level > LEVELS) { lv = null; break; }
    lv = { n: st.level, tries: 1, results: [], taps: 0, slips: 0, uiTaps: 0, start: now(), playSec: 0, coins0: st.coins, gems0: st.gems, pre: [], post: [] };
  }
  const changed = lv && st.status !== lv.last; if (lv) lv.last = st.status;
  if (changed && (st.status === 'win' || st.status === 'lose')) {
    {
      if (st.status === 'lose') await sleep(900);
      const why = await page.evaluate(() => { const o = document.querySelector('.overlay .why'); const t = document.querySelector('.overlay .tipbox'); if (o && t) return o.innerText.trim() + ' | ' + t.innerText.trim(); return o ? o.innerText.trim() : ''; });
      lv.results.push(st.status + '@' + lv.tries);
      if (st.status === 'lose') (lv.loseWhy = lv.loseWhy || []).push(why.slice(0, 140));
      if (st.status === 'win') { lv.winAt = now(); lv.timeLeft = Math.round(st.timeLeft); lv.stars = await page.evaluate(n => (JSON.parse(localStorage.getItem('dd_stars') || '{}'))[n] || 0, lv.n); }
    }
  }
  if (st.coach || st.ovs.length) {
    const before = st.ovs.length ? st.ovs[st.ovs.length - 1].title : 'öğretici';
    const did = await handleOverlay(st, log);
    if (did && lv) {
      lv.uiTaps++;
      (st.status === 'play' && lv.results.length === 0 ? lv.pre : lv.post).push(before.slice(0, 30) + ' → ' + did);
      if (did === 'retry') { lv.tries++; if (lv.tries > MAX_TRY) { lv.gaveUp = true; } }
    }
    await sleep(350);
    continue;
  }
  if (st.status === 'play' && !st.busy && !st.tut) {
    const t0 = Date.now();
    await sleep(rnd(...THINK));
    const p = await pickLane(NOISE);
    if (p === -1 || !p) { await sleep(200); continue; }
    const ok = await tapSel(`#lot .veh.front[data-lane="${p.lane}"]`);
    if (ok) {
      if (!log.firstTapAt) log.firstTapAt = now();
      if (!log.firstVehAt) log.firstVehAt = log.firstTapAt;
      lv.taps++; if (p.slip) lv.slips++;
      lv.playSec += (Date.now() - t0) / 1000;
      if (lv.taps === 4 && !playShots.has(lv.n) && (lv.n <= 3 || lv.n % 5 === 0 || lv.n === 6 || lv.n === 7 || lv.n === 10)) { playShots.add(lv.n); await sleep(500); await shot('oyun-bolum-' + lv.n); }
    }
    await sleep(150);
    continue;
  }
  await sleep(200);
  if (lv && lv.tries > MAX_TRY) break;
}
if (lv && !log.levels.includes(lv)) { const st = await look(); lv.coins1 = st.coins; lv.gems1 = st.gems; log.levels.push(lv); }
log.toplamSn = Math.round(now());

// Özet
const L = log.levels;
const md = [`# Sanal oyuncu raporu`, ``, `Cihaz: ${log.cihaz} · dalgınlık %${Math.round(NOISE * 100)} · toplam ${Math.round(log.toplamSn / 60)} dk`, ``,
  `- İlk araç dokunuşu (öğreticinin gösterdiği araç dahil): **${log.firstVehAt?.toFixed(1)} sn**; öğretici bittikten sonraki ilk serbest dokunuş: ${log.firstTapAt?.toFixed(1)} sn, ${log.uiTapsBeforeFirstMove} arayüz dokunuşu (süre, sayfa açılmadan başlar)`,
  `- Oynanan bölüm: ${L.length}, ilk denemede geçilen: ${L.filter(l => l.results[0] === 'win@1').length}, bırakılan: ${L.filter(l => l.gaveUp).length}`,
  `- Sayfa hatası: ${errors.length}`, ``,
  `| Bölüm | Deneme | Sonuç | Araç dokunuşu | Arayüz dokunuşu | Süre (sn) | Kalan sn | Yıldız | Jeton | Elmas | Kayıp nedeni |`, `|---|---|---|---|---|---|---|---|---|---|---|`,
  ...L.map(l => `| ${l.n} | ${l.tries} | ${l.results.join(' ')} | ${l.taps} | ${l.uiTaps} | ${Math.round((l.winAt || now()) - l.start)} | ${l.timeLeft ?? ''} | ${l.stars ?? ''} | ${(l.coins1 ?? l.coins0) - l.coins0} | ${(l.gems1 ?? l.gems0) - l.gems0} | ${(l.loseWhy || []).join('; ')} |`),
  ``, `## Pencereler (ilk görülüş)`, ``, `| sn | Başlık | Kelime | Düğmeler | Görüntü |`, `|---|---|---|---|---|`,
  ...log.screens.map(s => `| ${s.t.toFixed(0)} | ${s.title || s.key} | ${s.words} | ${s.btns.join(' / ').replace(/\n/g, ' ')} | ${s.shot} |`),
  ``, `## Bölüm başı / sonu araya girenler`, ...L.map(l => `- ${l.n}: önce [${l.pre.join(', ')}] · sonra [${l.post.join(', ')}]`)].join('\n');
await writeFile(join(out, 'rapor.json'), JSON.stringify(log, null, 1));
await writeFile(join(out, 'rapor.md'), md);
console.log(md);
await browser.close(); server.close();
