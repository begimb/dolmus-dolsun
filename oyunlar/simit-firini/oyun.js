// Simit Fırını ekranı: tek tuval üstünde fırın sahnesi, sürükle-bırak, animasyon, ses, titreşim, pencereler.
{
  const M = window.Motor, { N, KOMUR, PISME, ALMA } = M, $ = i => document.getElementById(i);
  const cv = $('c'), x = cv.getContext('2d'), az = matchMedia('(prefers-reduced-motion:reduce)').matches;
  // ---- Kayıt ----
  const KEY = 'simit1'; let K = {};
  try { K = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  K = { gun: 1, seri: 0, rekor: 0, ses: true, vib: true, dil: (navigator.language || 'tr').startsWith('tr') ? 'tr' : 'en', sonsuz: false, ogren: 0, ...K };
  const kaydet = () => { try { localStorage.setItem(KEY, JSON.stringify({ ...K, s })); } catch (e) {} };
  // ---- Diller ----
  const D = {
    tr: { gun: g => g + '. gün', sonsuz: 'Sonsuz', hedef: 'Hedef', rekor: 'Rekor', o1: 'Hamuru boşluğa sürükle', o2: 'Sıra pişiyor! Alttakini de doldur', o3: 'Bir hamur daha koy, sıra pişsin', o4: 'Pişti! Dokun, ikisi birden çıksın', yandi: 'Yandı! Pişen sırayı daha çabuk al', hazir: 'Pişti! Dokun ve al', komur: 'Kömür, sırası çıkınca temizlenir', zor: 'Yoğun gün!', bekle: 'Yer yok, önce pişen sırayı al',
      kaz: ['Hepsi satıldı!', 'Eline sağlık!', 'Mis gibi!'], sonra: g => g + '. güne geç', zin: n => 'En iyi zincir: ' + n + ' sıra', yil: 'Üç yıldız için 3 sırayı birlikte al', kay: 'Tepsi doldu', kayN: 'Kalan hamurlar hiçbir yere sığmadı.', kalan: n => 'Hedefe ' + n + ' puan kaldı', usta: 'Usta yer açsın', ustaN: 'Günde bir kez', bastan: 'Baştan başla', seri: n => n + ' günlük seri', biter: n => 'Baştan başlarsan ' + n + ' günlük serin biter', yeniR: 'Yeni rekor!',
      menu: 'Fırın', devam: 'Devam et', sonsuzA: 'Sonsuz oyna', gunA: 'Günlere dön', nasil: 'Nasıl oynanır?', ses: 'Ses', vib: 'Titreşim', ac: 'açık', kap: 'kapalı', dil: 'English', tamam: 'Tamam',
      kural: ['Hamurları koy. Dolan satır ya da sütun 2 hamlede pişer.', 'Pişince dokun ve al. 3 hamle içinde almazsan yanar.', 'Yan yana ya da kesişen dolu sıralar birlikte çıkar, puan katlanır.', 'Yanan sıradan kömür kalır, yer kaplar.'] },
    en: { gun: g => 'Day ' + g, sonsuz: 'Endless', hedef: 'Goal', rekor: 'Best', o1: 'Drag the dough into the gap', o2: 'It’s baking! Fill the next row too', o3: 'Place one more dough to finish baking', o4: 'Baked! Tap to take both out', yandi: 'Burnt! Take baked rows out sooner', hazir: 'Baked! Tap to take it out', komur: 'Coal clears when its row is taken out', zor: 'Busy day!', bekle: 'No room, take out the baked row first',
      kaz: ['Sold out!', 'Well done!', 'Smells great!'], sonra: g => 'Go to day ' + g, zin: n => 'Best chain: ' + n + (n === 1 ? ' row' : ' rows'), yil: 'Take 3 rows together for three stars', kay: 'Tray is full', kayN: 'The remaining dough didn’t fit anywhere.', kalan: n => n + ' points short of the goal', usta: 'Ask the baker to make room', ustaN: 'Once a day', bastan: 'Start over', seri: n => n + '-day streak', biter: n => 'Starting over ends your ' + n + '-day streak', yeniR: 'New best!',
      menu: 'Bakery', devam: 'Continue', sonsuzA: 'Play endless', gunA: 'Back to days', nasil: 'How to play', ses: 'Sound', vib: 'Vibration', ac: 'on', kap: 'off', dil: 'Türkçe', tamam: 'Got it',
      kural: ['Place dough. A full row or column bakes in 2 moves.', 'Tap it once baked. Leave it for 3 moves and it burns.', 'Full rows that touch or cross come out together and multiply points.', 'A burnt row leaves coal that takes up space.'] }
  };
  const L = () => D[K.dil], bin = n => Math.round(n).toLocaleString(K.dil === 'tr' ? 'tr-TR' : 'en-US');
  // ---- Ses ve titreşim ----
  let ac;
  const ton = (f, t, d, tip = 'triangle', v = .1, f2) => { const o = ac.createOscillator(), g = ac.createGain(), z = ac.currentTime + t; o.type = tip; o.frequency.setValueAtTime(f, z); if (f2) o.frequency.exponentialRampToValueAtTime(f2, z + d); g.gain.setValueAtTime(0, z); g.gain.linearRampToValueAtTime(v, z + .01); g.gain.exponentialRampToValueAtTime(.0001, z + d); o.connect(g).connect(ac.destination); o.start(z); o.stop(z + d + .02); };
  const SES = { tut: () => ton(420, 0, .05), koy: () => ton(240, 0, .09, 'sine', .2, 150), olmaz: () => ton(170, 0, .12, 'square', .04), doldu: () => [523, 659].forEach((f, i) => ton(f, i * .07, .12)), hazir: () => [1319, 1319].forEach((f, i) => ton(f, i * .13, .2, 'sine', .1)),
    al: n => [523, 659, 784, 1047, 1319].slice(0, 2 + n).forEach((f, i) => ton(f * (1 + n * .03), i * .06, .18)), yandi: () => ton(300, 0, .5, 'sawtooth', .06, 60), kazan: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => ton(f, i * .11, .22)), kaybet: () => [392, 330, 262].forEach((f, i) => ton(f, i * .17, .28, 'sawtooth', .04)) };
  const TIT = { tut: 8, koy: 14, olmaz: [30, 40, 30], doldu: 20, hazir: [15, 40, 15], al: [30, 30, 50], yandi: [120, 50, 120], kazan: [40, 60, 40, 60, 140], kaybet: [200, 80, 200] };
  function cal(k, n = 1) {
    if (K.vib) try { navigator.vibrate && navigator.userActivation?.hasBeenActive !== false && navigator.vibrate(TIT[k]); } catch (e) {}
    if (K.ses) try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); SES[k](n); } catch (e) {}
  }
  // ---- Durum ----
  let s = K.s; delete K.s;
  if (s && s.t && s.t.length === N * N) s.hedef = M.gunAyar(s.gun).hedef; else s = null;
  const tohum = () => (Math.random() * 2 ** 31) | 0;
  let W, H, G, B, hc, bx, by, elY, sbx, arY, arH, dpr, sur = null, parca = [], ucan = [], yazi = [], sars = 0, gosP = 0, dolum = 0, ipT = 0, kilit = false, tb = [];
  let sprite = {}, arka;

  // ---- Çizim yardımcıları ----
  const rr = (c, X, Y, w, h, r) => { c.beginPath(); c.roundRect(X, Y, w, h, r); };
  const dos = (c, r) => { c.fillStyle = r; c.fill(); };
  const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
  const KAGIT = [0, ['#ff7a4d', '#d9552c'], ['#ffc53a', '#dd9a10'], ['#4fc79a', '#2b9a70'], ['#4aaee6', '#2280b8'], ['#f27fae', '#c9517f']];
  // Beş ürün: simit, poğaça, çatal, ay çöreği, yıldız kurabiye. p: 0 çiğ, 1 pişmiş, 2 kömür
  function urun(c, t, a, p) {
    const R = ['#fff0cf', '#e79a35', '#3a3130'][p], G2 = ['#e7c893', '#a9591a', '#1d1716'][p], I = ['#ffffff', '#ffd07a', '#6a5a55'][p];
    c.save(); c.translate(a / 2, a / 2); c.lineCap = c.lineJoin = 'round';
    const yol = [0, () => { c.arc(0, 0, a * .23, 0, 7); }, () => { c.arc(0, 0, a * .17, 0, 7); }, () => { c.moveTo(-a * .2, -a * .2); c.lineTo(a * .2, a * .2); c.moveTo(a * .2, -a * .2); c.lineTo(-a * .2, a * .2); }, () => { c.arc(0, a * .06, a * .22, Math.PI * 1.02, Math.PI * 1.98); }, () => { for (let i = 0; i < 10; i++) { const r = i % 2 ? a * .12 : a * .24, q = i * Math.PI / 5 - Math.PI / 2; c.lineTo(Math.cos(q) * r, Math.sin(q) * r); } c.closePath(); }][t];
    const w = [0, .17, .3, .17, .2, .12][t] * a;
    const ciz = (st, lw, dx, dy) => { c.save(); c.translate(dx, dy); c.beginPath(); yol(); c.strokeStyle = st; c.lineWidth = lw; c.stroke(); if (t === 2 || t === 5) { c.fillStyle = st; c.fill(); } c.restore(); };
    ciz('#00000038', w, 0, a * .05); ciz(G2, w, 0, a * .02); ciz(R, w * .86, 0, -a * .008); c.globalAlpha = .65; ciz(I, w * .2, -a * .02, -a * .045); c.globalAlpha = 1;
    if (p < 2) { // susam
      c.fillStyle = p ? '#fff1c4' : '#d9a95c';
      for (let i = 0; i < 9; i++) { const q = i * .7 + t, r = t === 1 ? a * (.21 + (i % 3) * .025) : a * (.05 + (i % 3) * .055); c.save(); c.translate(Math.cos(q) * r, Math.sin(q) * r + (t === 4 ? -a * .12 : 0)); c.rotate(q * 2); c.beginPath(); c.ellipse(0, 0, a * .026, a * .014, 0, 0, 7); c.fill(); c.restore(); }
    }
    c.restore();
  }
  function kare(t, p) { // p: 0 çiğ, 1 pişmiş, 2 kömür
    const a = Math.round(hc * dpr), c = tuval(a, a), g = c.getContext('2d'), m = a * .035, r = a * .2, [ust, alt] = p === 2 ? ['#5b4b47', '#2c2321'] : p ? ['#ffd75e', '#e08a12'] : KAGIT[t];
    rr(g, m, m, a - 2 * m, a - 2 * m, r); dos(g, alt); rr(g, m, m, a - 2 * m, a - 2 * m - a * .07, r); dos(g, ust);
    g.save(); rr(g, m, m, a - 2 * m, a - 2 * m - a * .07, r); g.clip(); g.fillStyle = '#ffffff30'; g.fillRect(0, 0, a, a * .13); g.restore();
    if (p === 2) { g.strokeStyle = '#ff7b2e'; g.lineWidth = a * .03; g.beginPath(); g.moveTo(a * .2, a * .72); g.lineTo(a * .36, a * .6); g.lineTo(a * .46, a * .76); g.moveTo(a * .66, a * .2); g.lineTo(a * .74, a * .36); g.stroke(); }
    urun(g, t, a, p); return c;
  }
  function boyutla() {
    dpr = Math.min(3, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    const ust = 58 + (parseFloat(getComputedStyle($('ust')).top) - 6 || 0);
    G = Math.min(W, 480, (H - ust) * .66); sbx = (W - G) / 2;
    hc = Math.floor((G - 46) / N); B = hc * N;
    const alan = H - ust; arH = Math.max(84, Math.min(170, alan - B - 46 - hc * 3.1)); arY = ust;
    bx = sbx + 30 + (G - 46 - B) / 2; by = arY + arH + 34;
    elY = by + B + 14 + (H - by - B - 14) / 2;
    $('ust').style.width = G + 'px';
    $('puan').style.top = arY + arH * .757 - 13 + 'px';
    $('ipucu').style.top = elY - Math.min(hc * 1.9, (H - by - B) / 2 - 4) + 'px';
    sprite = {}; for (let t = 1; t < 6; t++) for (let p = 0; p < 2; p++) sprite[t + '' + p] = kare(t, p); sprite.k = kare(1, 2);
    sahne(); ciz();
  }
  // Durağan arka plan bir kez çizilir: çini duvar, taş fırın ağzı, tepsi, unlu tezgâh
  function sahne() {
    arka = tuval(W * dpr, H * dpr); const c = arka.getContext('2d'); c.scale(dpr, dpr);
    c.fillStyle = '#148289'; c.fillRect(0, 0, W, H);
    const k = 58, x0 = W / 2 % k - k;
    for (let X = x0; X < W; X += k) for (let Y = 0; Y < by + B / 2; Y += k) {
      c.fillStyle = '#0f7279'; c.fillRect(X, Y, k, 2); c.fillRect(X, Y, 2, k);
      c.save(); c.translate(X + k / 2 + 1, Y + k / 2 + 1); c.fillStyle = '#2b9ba0';
      for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(10, -9, 0, -21); c.quadraticCurveTo(-10, -9, 0, 0); c.fill(); }
      c.fillStyle = '#f3d9a4'; c.beginPath(); c.arc(0, 0, 3.5, 0, 7); c.fill(); c.restore();
    }
    // tezgâh
    const ty = by + B * .5; let g = c.createLinearGradient(0, ty, 0, H); g.addColorStop(0, '#c98549'); g.addColorStop(1, '#a8632f'); c.fillStyle = g; c.fillRect(0, ty, W, H);
    c.fillStyle = '#e5a769'; c.fillRect(0, ty, W, 7);
    c.strokeStyle = '#94552640'; c.lineWidth = 3; for (let Y = ty + 40; Y < H; Y += 44) { c.beginPath(); c.moveTo(0, Y); c.bezierCurveTo(W * .3, Y + 10, W * .6, Y - 10, W, Y + 4); c.stroke(); }
    c.fillStyle = '#fff3d930'; for (let i = 0; i < 70; i++) { const q = i * 2.4, r = Math.sqrt(i) * G * .055; c.beginPath(); c.ellipse(W / 2 + Math.cos(q) * r * 1.2, elY + Math.sin(q) * r * .45, 3 + i % 5 * 2, 2 + i % 3, q, 0, 7); c.fill(); }
    // taş fırın ağzı + tepsi
    const p = 30, ox = bx - p, oy = by - p, ow = B + p + 14, oh = B + p + 14;
    rr(c, ox - 6, oy - 2, ow + 12, oh + 12, 26); dos(c, '#00000040');
    rr(c, ox - 6, oy - 8, ow + 12, oh + 12, 26); dos(c, '#8f3a22');
    c.save(); rr(c, ox - 6, oy - 8, ow + 12, oh + 12, 26); c.clip(); c.fillStyle = '#ab4a2c'; for (let r = 0; r * 16 < oh + 20; r++) for (let i = -1; i * 40 < ow + 40; i++) { rr(c, ox - 6 + i * 40 + (r % 2 ? 20 : 0), oy - 8 + r * 16, 37, 13, 3); c.fill(); } c.restore();
    rr(c, bx - 6, by - 6, B + 12, B + 12, 16); dos(c, '#2a1512');
    for (let r = 0; r < N; r++) for (let i = 0; i < N; i++) { rr(c, bx + i * hc + 1.5, by + r * hc + 1.5, hc - 3, hc - 3, hc * .18); dos(c, (r + i) % 2 ? '#48271f' : '#412219'); }
  }
  // Kırmızı simit arabası: camlı bölme hedefe yaklaştıkça simitle dolar
  function araba(c) {
    const w = Math.min(G - 40, 330), X = W / 2 - w / 2, h = arH, tn = h * .24;
    c.fillStyle = '#00000030'; c.beginPath(); c.ellipse(W / 2, arY + h + 1, w * .5, 6, 0, 0, 7); c.fill();
    for (const q of [.2, .8]) { const wx = X + w * q, wr = h * .11; c.fillStyle = '#3a1a14'; c.beginPath(); c.arc(wx, arY + h - wr, wr, 0, 7); c.fill(); c.fillStyle = '#ffc83d'; c.beginPath(); c.arc(wx, arY + h - wr, wr * .45, 0, 7); c.fill(); }
    const cy = arY + tn, ch = h * .4; // cam
    rr(c, X + 8, cy - 4, w - 16, ch + 8, 6); dos(c, '#0b5358'); c.save(); rr(c, X + 14, cy, w - 28, ch, 4); c.clip(); dos(c, '#cfeff0');
    const a = ch * .56, sut = Math.floor((w - 28) / (a * .74)), top = sut * 3, n = Math.round(top * Math.min(1, dolum)), bo = ((w - 28) - (sut - 1) * a * .74) / 2;
    if (sprite.sm) for (let i = 0; i < n; i++) { const st = Math.floor(i / sut), kk = i % sut; c.drawImage(sprite.sm, X + 14 + bo + kk * a * .74 - a / 2 + (st % 2 ? a * .18 : 0), cy + ch - a * .86 - st * a * .32, a, a); }
    c.fillStyle = '#ffffff50'; c.beginPath(); c.moveTo(X + 40, cy); c.lineTo(X + 62, cy); c.lineTo(X + 40, cy + ch); c.lineTo(X + 18, cy + ch); c.fill(); c.restore();
    c.fillStyle = '#d3263a'; for (const q of [0, w - 12]) c.fillRect(X + q + 2, cy - 4, 8, ch + 10);
    rr(c, X, cy + ch + 2, w, h * .26, 10); dos(c, '#9c1526'); rr(c, X, cy + ch, w, h * .24, 10); dos(c, '#d3263a'); c.strokeStyle = '#ffc83d'; c.lineWidth = 2; rr(c, X + 6, cy + ch + 4, w - 12, h * .24 - 8, 7); c.stroke();
    // tente
    const dl = 9, dw = (w + 20) / dl; for (let i = 0; i < dl; i++) { const tx = X - 10 + i * dw; c.fillStyle = i % 2 ? '#fff3d9' : '#d3263a'; c.beginPath(); c.moveTo(X + 6 + i * (w - 12) / dl, arY); c.lineTo(X + 6 + (i + 1) * (w - 12) / dl, arY); c.lineTo(tx + dw, cy - 5); c.arc(tx + dw / 2, cy - 5, dw / 2, 0, Math.PI); c.closePath(); c.fill(); }
    c.fillStyle = '#ffffff28'; c.fillRect(X + 6, arY, w - 12, 5);
  }
  const huy = i => [bx + (i % N) * hc, by + (i >> 3) * hc];
  function parcaCiz(p, X, Y, o, alfa = 1) { const [h, , r] = M.SEKIL[p], a = hc * o; x.globalAlpha = alfa; h.forEach(([dy, dx]) => x.drawImage(sprite[r + '0'], X + dx * a, Y + dy * a, a, a)); x.globalAlpha = 1; }
  const boy = p => { const h = M.SEKIL[p][0]; return [1 + Math.max(...h.map(q => q[1])), 1 + Math.max(...h.map(q => q[0]))]; };
  const elOran = p => Math.min(.62, (G / 3 - 16) / (boy(p)[0] * hc), (H - by - B - 44) / (boy(p)[1] * hc));
  const elX = k => sbx + G * (k + .5) / 3;
  function hedefYer() { if (!sur) return null; const p = s.el[sur.k], [w, h] = boy(p), X = sur.x - w * hc / 2, Y = sur.y - h * hc - 46, c = Math.round((X - bx) / hc), r = Math.round((Y - by) / hc); return { p, X, Y, r, c, ok: M.sigar(s, p, r, c) }; }

  function ciz(z = performance.now()) {
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.drawImage(arka, 0, 0, W, H); araba(x);
    x.save(); if (sars > 0 && !az) x.translate(Math.sin(z / 18) * sars, Math.cos(z / 23) * sars * .6);
    const pis = Object.keys(s.pis).map(Number), hu = new Map();
    pis.forEach(id => M.huc(id).forEach(i => hu.set(i, Math.max(hu.get(i) || 0, s.pis[id] + 1))));
    const at = sur && hedefYer(), dolar = new Set();
    if (at && at.ok) { const e = s.t.slice(); M.SEKIL[at.p][0].forEach(([y, q]) => e[(at.r + y) * N + at.c + q] = 1); for (let id = 0; id < 16; id++) if (!(id in s.pis) && M.huc(id).every(i => e[i])) M.huc(id).forEach(i => dolar.add(i)); }
    for (let i = 0; i < N * N; i++) if (s.t[i]) {
      const [X, Y] = huy(i), t = s.t[i], sv = hu.get(i); let sc = 1;
      if (tb[i]) { const q = (z - tb[i]) / 180; if (q < 1) sc = 1 + Math.sin(q * Math.PI) * .14; else tb[i] = 0; }
      const hz = sv > PISME; if (hz) sc = 1 + Math.sin(z / 150 + (i % N + (i >> 3)) * .5) * .035;
      const a = hc * sc, o = (hc - a) / 2;
      if (t === KOMUR) x.drawImage(sprite.k, X + o, Y + o, a, a);
      else { x.drawImage(sprite[t + (hz ? '1' : '0')], X + o, Y + o, a, a); if (sv && !hz) { x.globalAlpha = .28 + sv * .2 + Math.sin(z / 200 + i) * .1; x.drawImage(sprite[t + '1'], X + o, Y + o, a, a); x.globalAlpha = 1; } }
      if (dolar.has(i)) { x.fillStyle = '#ffffff70'; rr(x, X + 2, Y + 2, hc - 4, hc - 4, hc * .18); x.fill(); }
    }
    if (at && at.ok) parcaCiz(at.p, bx + at.c * hc, by + at.r * hc, 1, .5);
    // Sıra saatleri: pişerken kalan hamle, hazırken "dokun" oku, son hamlede kırmızı
    for (const id of pis) {
      const satir = id < N, X = satir ? bx - 16 : bx + (id - N + .5) * hc, Y = satir ? by + (id + .5) * hc : by - 16, t = s.pis[id], hz = t >= PISME, son = hz && M.kalan(t) === 1, r = 12 + (hz ? Math.sin(z / 130) * 1.6 : 0);
      if (hz) { x.strokeStyle = son ? '#ff4530' : '#ffe27a'; x.lineWidth = 3.5; x.globalAlpha = .65 + Math.sin(z / 130) * .35; satir ? rr(x, bx - 1, by + id * hc - 1, B + 2, hc + 2, 9) : rr(x, bx + (id - N) * hc - 1, by - 1, hc + 2, B + 2, 9); x.stroke(); x.globalAlpha = 1; }
      x.beginPath(); x.arc(X, Y, r, 0, 7); dos(x, hz ? son ? '#e8301c' : '#ffc83d' : '#fff3d9');
      x.fillStyle = son ? '#fff' : '#4a1d16'; x.font = '800 16px "Baloo 2",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(M.kalan(t), X, Y + 1.5);
    }
    x.restore();
    // El
    s.el.forEach((p, k) => { if (p == null || (sur && sur.k === k)) return; const o = elOran(p), [w, h] = boy(p); parcaCiz(p, elX(k) - w * hc * o / 2, elY + 8 - h * hc * o / 2, o, M.yerler(s, p).length ? 1 : .38); });
    if (at) parcaCiz(at.p, at.X, at.Y, 1);
    else if (K.ogren < 2 && s.gun === 1 && s.hamle < 2 && s.el[s.hamle] != null && !kilit) { // el işareti
      const q = az ? .6 : (z / 1500) % 1, e = Math.min(1, q * 1.4), u = e * e * (3 - 2 * e), X = elX(s.hamle), hx = bx + (s.hamle ? 3.5 : 4.5) * hc, hy = by + (s.hamle ? 6 : 5) * hc, px = X + (hx - X) * u, py = elY + 8 + (hy - elY - 8) * u;
      parcaCiz(s.el[s.hamle], px - 1.5 * hc * .9, py - hc, .9, .75); x.fillStyle = '#fff'; x.strokeStyle = '#4a1d16'; x.lineWidth = 2.5; rr(x, px - 7, py - 4, 14, 32, 7); x.fill(); x.stroke(); rr(x, px - 11, py + 16, 24, 22, 9); x.fill(); x.stroke();
    }
    parca.forEach(p => { x.globalAlpha = Math.max(0, p.o); x.fillStyle = p.r; x.beginPath(); x.arc(p.x, p.y, p.b, 0, 7); x.fill(); }); x.globalAlpha = 1;
    ucan.forEach(u => { if (u.t < 0) return; const q = u.t, e = q * q * (3 - 2 * q), a = hc * (1 - q * .35), X = u.x + (u.X - u.x) * e, Y = u.y + (u.Y - u.y) * e - Math.sin(q * Math.PI) * 50; x.save(); x.translate(X, Y); x.rotate(q * u.d); x.drawImage(sprite[u.r + '1'], -a / 2, -a / 2, a, a); x.restore(); });
    yazi.forEach(y => { const e = Math.min(1, y.t * 6); x.globalAlpha = Math.min(1, (1 - y.t) * 3); x.font = `800 ${y.b * (1 + (1 - e) * .6)}px "Baloo 2",sans-serif`; x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = 8; x.strokeStyle = '#4a1d16'; x.fillStyle = y.r; x.strokeText(y.m, y.x, y.y - y.t * 40); x.fillText(y.m, y.x, y.y - y.t * 40); x.globalAlpha = 1; });
  }
  // ---- Döngü: yalnız hareket varken çizer ----
  let son = 0, uyan = 0, donuyor = false;
  const kipir = (ms = 400) => { uyan = Math.max(uyan, performance.now() + ms); if (!donuyor) { donuyor = true; son = performance.now(); requestAnimationFrame(dong); } };
  function dong(z) {
    const dt = Math.min(.05, Math.max(0, (z - son) / 1000)); son = z; sars = Math.max(0, sars - dt * 22);
    gosP += (s.puan - gosP) * Math.min(1, dt * 7); if (s.puan - gosP < 1) gosP = s.puan;
    const hd = s.gun ? s.puan / s.hedef : s.puan / Math.max(1000, K.rekor); dolum += (hd - dolum) * Math.min(1, dt * 4);
    parca = parca.filter(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.o -= dt * p.s; return p.o > 0; });
    ucan = ucan.filter(u => (u.t += dt * 1.7) < 1); yazi = yazi.filter(y => (y.t += dt * .8) < 1);
    yaz(); ciz(z);
    const el = K.ogren < 2 && s.gun === 1 && s.hamle < 2;
    if (sur || el && !az || parca.length || ucan.length || yazi.length || Object.keys(s.pis).length || z < uyan || gosP !== s.puan) requestAnimationFrame(dong); else donuyor = false;
  }
  const sac = (X, Y, n, r, v = 160, g = 300) => { for (let i = 0; i < (az ? 0 : n); i++) { const q = Math.random() * 7, h = v * (.3 + Math.random()); parca.push({ x: X, y: Y, vx: Math.cos(q) * h, vy: Math.sin(q) * h - 40, g, o: 1, s: 1.2 + Math.random(), b: 1.5 + Math.random() * 3.5, r: r[i % r.length] }); } };
  // ---- Yazılar ----
  let yz = '';
  function yaz() {
    const m = s.gun ? `${bin(gosP)} / ${bin(s.hedef)}` : `${bin(gosP)}  ·  ${L().rekor} ${bin(Math.max(K.rekor, s.puan))}`;
    if (m !== yz) $('puan').textContent = yz = m;
  }
  function baslik() { $('gun').textContent = s.gun ? L().gun(s.gun) : L().sonsuz; $('seri').textContent = s.gun && K.seri > 1 ? L().seri(K.seri) : ''; document.documentElement.lang = K.dil; $('menuB').setAttribute('aria-label', L().menu); yz = ''; yaz(); }
  function ipucu(m, ms = 2200) { clearTimeout(ipT); const e = $('ipucu'); e.textContent = m; e.classList.add('a'); if (ms) ipT = setTimeout(() => e.classList.remove('a'), ms); }
  const ipKapat = () => { clearTimeout(ipT); $('ipucu').classList.remove('a'); };
  function ogret() {
    if (K.ogren || s.gun !== 1) return; const hz = Object.values(s.pis).some(t => t >= PISME);
    if (hz) ipucu(L().o4, 0); else if (s.hamle < 3) ipucu([L().o1, L().o2, L().o3][s.hamle], 0); else { ipKapat(); }
  }
  // ---- Hamle ----
  function isle(olay) {
    let v = 0;
    for (const o of olay) {
      if (o.tur === 'doldu') { v = 1; M.huc(o.id).forEach((i, k) => { tb[i] = performance.now() + k * 25; const [X, Y] = huy(i); sac(X + hc / 2, Y + hc / 2, 2, ['#fff3d9', '#ffc83d'], 60, 0); }); }
      if (o.tur === 'hazir') { v = Math.max(v, 2); if (K.ogren && (K.ogrenH = (K.ogrenH || 0) + 1) < 4) ipucu(L().hazir); }
      if (o.tur === 'yandi') { v = 3; sars = 9; o.h.forEach(i => { const [X, Y] = huy(i); sac(X + hc / 2, Y + hc / 2, 4, ['#3a3130', '#6a5a55', '#ff7b2e'], 90, -160); }); ipucu(L().yandi, 2800); }
      if (o.tur === 'bekle') ipucu(L().bekle);
    }
    if (v) cal([0, 'doldu', 'hazir', 'yandi'][v]);
    return v;
  }
  function birak() {
    const at = hedefYer(), k = sur.k; sur = null;
    if (!at || !at.ok) { if (at && at.Y < by + B - hc) cal('olmaz'); kipir(); return; }
    const olay = M.koy(s, k, at.r, at.c);
    M.SEKIL[at.p][0].forEach(([y, q]) => tb[(at.r + y) * N + at.c + q] = performance.now());
    if (!isle(olay)) cal('koy');
    sonrasi();
  }
  function al(i) {
    const ad = Object.keys(s.pis).map(Number).filter(id => s.pis[id] >= PISME && M.huc(id).includes(i));
    if (!ad.length) { if (s.t[i] === KOMUR) ipucu(L().komur); return false; }
    const olay = M.al(s, ad[0]), o = olay[0], cx = W / 2, cy = arY + arH * .45;
    o.h.forEach((q, k) => { const [X, Y] = huy(q), r = o.renk[k]; sac(X + hc / 2, Y + hc / 2, 3, ['#ffd75e', '#fff3d9', '#e88b1a'], 130); if (r !== KOMUR && k % Math.ceil(o.h.length / 16) === 0) ucan.push({ x: X + hc / 2, y: Y + hc / 2, X: cx + (Math.random() - .5) * 160, Y: cy, t: az ? .95 : -k * .02, r, d: (Math.random() - .5) * 8 }); });
    const [mx, my] = huy(o.h[o.h.length >> 1]); yazi.push({ m: '+' + bin(o.puan), x: Math.min(W - 70, Math.max(70, mx)), y: my, t: 0, b: 30 + o.kat * 5, r: '#ffd75e' });
    if (o.kat > 1) { yazi.push({ m: '×' + o.kat, x: W / 2, y: by + B / 2, t: 0, b: 70 + o.kat * 8, r: '#fff' }); sars = 3 + o.kat * 2; }
    cal('al', o.kat); if (!K.ogren) { K.ogren = 2; ipKapat(); }
    isle(olay); sonrasi(); return true;
  }
  function sonrasi() {
    ogret(); kipir(700); const b = M.bitti(s);
    if (b) { kilit = true; setTimeout(() => b === 'kazandi' ? kazandi() : kaybetti(), b === 'kazandi' ? 900 : 500); }
    kaydet();
  }
  function basla(gun) { if (s && !s.gun) K.rekor = Math.max(K.rekor, s.puan); s = M.yeni(gun, tohum()); K.sonsuz = !gun; kilit = false; gosP = dolum = 0; tb = []; parca = []; ucan = []; yazi = []; perdeKapat(); baslik(); ipKapat(); ogret(); if (s.zor) ipucu(L().zor); kaydet(); kipir(600); }
  // ---- Pencereler ----
  const perde = (h, bag) => { const p = $('perde'); p.innerHTML = `<div class="kart">${h}</div>`; p.classList.add('a'); for (const i in bag) $(i).onclick = bag[i]; const f = p.querySelector('.ana'); f && f.focus({ preventScroll: true }); };
  const perdeKapat = () => { $('perde').classList.remove('a'); $('perde').innerHTML = ''; };
  const YIL = v => `<svg class="${v ? 'v' : ''}" viewBox="0 0 24 24"><path d="M12 2l3 6.6 7 .8-5.200 4.900 1.400 7L12 17.800 5.800 21.300l1.400-7L2 9.400l7-.8z" fill="${v ? '#ffc83d' : '#ead2a2'}" stroke="${v ? '#dd9a10' : '#d9bd86'}" stroke-width="1.200" stroke-linejoin="round"/></svg>`;
  function kazandi() {
    const y = M.yildiz(s); if (s.gun >= K.gun) { K.gun = s.gun + 1; K.seri++; } K.ogren = 2; cal('kazan'); baslik(); kaydet();
    perde(`<div class="yil">${[1, 2, 3].map(i => YIL(i <= y)).join('')}</div><h2>${L().kaz[s.gun % 3]}</h2><p>${y < 3 ? L().yil : L().zin(s.zincir)}</p><div class="d"><button id="ileri" class="ana">${L().sonra(s.gun + 1)}</button></div>`, { ileri: () => basla(s.gun + 1) });
    for (let i = 0; i < 6; i++) sac(W * (.1 + i * .16), arY + arH, 14, ['#ffc83d', '#d3263a', '#fff', '#4fc79a'], 260); kipir(1500);
  }
  function kaybetti() {
    cal('kaybet'); const T = L(), rek = !s.gun && s.puan > K.rekor; if (rek) K.rekor = s.puan; kaydet();
    const or = Math.min(100, Math.round(100 * s.puan / (s.gun ? s.hedef : Math.max(1, K.rekor))));
    perde(`<h2>${rek ? T.yeniR : T.kay}</h2><p>${T.kayN}</p><div class="cub"><i style="width:${or}%"></i></div><p>${s.gun ? T.kalan(bin(s.hedef - s.puan)) : bin(s.puan) + ' · ' + T.rekor + ' ' + bin(K.rekor)}</p><div class="d">${s.usta ? `<button id="usta" class="ana">${T.usta}</button>` : ''}<button id="tekrar" class="${s.usta ? 'yan' : 'ana'}">${T.bastan}</button></div>${s.gun && K.seri > 1 ? `<p style="margin:12px 0 0">${T.biter(K.seri)}</p>` : ''}`, {
      tekrar: () => { if (s.gun) K.seri = 0; basla(s.gun); },
      ...(s.usta ? { usta: () => { M.usta(s).forEach(i => { const [X, Y] = huy(i); sac(X + hc / 2, Y + hc / 2, 5, ['#fff3d9', '#ffc83d']); }); kilit = false; perdeKapat(); cal('al', 2); kaydet(); kipir(900); } } : {}) });
  }
  function menu() {
    const T = L();
    perde(`<h2>${T.menu}</h2><div class="d"><button id="devam" class="ana">${T.devam}</button><button id="mod" class="yan">${s.gun ? T.sonsuzA : T.gunA}</button><button id="bas" class="yan">${T.bastan}</button><button id="nas" class="yan">${T.nasil}</button></div><div class="ayar"><button id="sesB" class="yan">${T.ses}: ${K.ses ? T.ac : T.kap}</button><button id="vibB" class="yan">${T.vib}: ${K.vib ? T.ac : T.kap}</button></div><div class="d" style="margin-top:10px"><button id="dilB" class="yan">${T.dil}</button></div>${s.gun && K.seri > 1 ? `<p style="margin:12px 0 0">${T.biter(K.seri)}</p>` : ''}`, {
      devam: perdeKapat, mod: () => basla(s.gun ? 0 : K.gun), bas: () => { if (s.gun && s.hamle) K.seri = 0; basla(s.gun); }, nas: nasil,
      sesB: () => { K.ses = !K.ses; kaydet(); cal('tut'); menu(); }, vibB: () => { K.vib = !K.vib; kaydet(); cal('koy'); menu(); }, dilB: () => { K.dil = K.dil === 'tr' ? 'en' : 'tr'; baslik(); kaydet(); menu(); ogret(); }
    });
  }
  function nasil() {
    perde(`<h2>${L().nasil}</h2><ul class="kural">${L().kural.map(k => `<li><canvas width="132" height="132"></canvas><span>${k}</span></li>`).join('')}</ul><div class="d"><button id="tam" class="ana">${L().tamam}</button></div>`, { tam: perdeKapat });
    [...$('perde').querySelectorAll('.kural canvas')].forEach((c, i) => { const g = c.getContext('2d'); if (i === 2) { g.drawImage(sprite['11'], 0, 0, 84, 84); g.drawImage(sprite['31'], 48, 48, 84, 84); } else g.drawImage(sprite[['30', '11', '', 'k'][i]], 0, 0, 132, 132); });
  }
  // ---- Dokunma ----
  cv.addEventListener('pointerdown', e => {
    if (kilit || sur) return; const X = e.clientX, Y = e.clientY;
    if (Y > by + B + 8) { const k = Math.min(2, Math.max(0, Math.floor((X - sbx) / (G / 3)))); if (s.el[k] == null) return; try { cv.setPointerCapture(e.pointerId); } catch (_) {} sur = { k, x: X, y: Y, id: e.pointerId }; cal('tut'); kipir(); }
    else if (X > bx - 30 && Y > by - 30 && X < bx + B && Y < by + B) {
      const c = Math.floor((X - bx) / hc), r = Math.floor((Y - by) / hc);
      if (c < 0 && r >= 0) al(r * N); else if (r < 0 && c >= 0) al(c); else if (c >= 0 && r >= 0) al(r * N + c);
    }
  });
  cv.addEventListener('pointermove', e => { if (sur && sur.id === e.pointerId) { sur.x = e.clientX; sur.y = e.clientY; } });
  cv.addEventListener('pointerup', e => { if (sur && sur.id === e.pointerId) { sur.x = e.clientX; sur.y = e.clientY; birak(); } });
  cv.addEventListener('pointercancel', () => { sur = null; kipir(); });
  $('menuB').onclick = () => { if (!kilit) menu(); };
  addEventListener('resize', () => { sur = null; boyutla(); sprite.sm = simit(); ciz(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { son = performance.now(); kipir(); } });
  const simit = () => { const a = 96, c = tuval(a, a); urun(c.getContext('2d'), 1, a, 1); return c; };
  // ---- Açılış: doğrudan oyun, ara ekran yok ----
  if (!s) s = M.yeni(K.sonsuz ? 0 : K.gun, tohum());
  gosP = s.puan; boyutla(); sprite.sm = simit(); baslik(); ogret(); kipir(800); document.fonts?.ready.then(() => kipir());
  { const b = M.bitti(s); if (b) { kilit = true; b === 'kazandi' ? kazandi() : kaybetti(); } }
  window.__sf = { get s() { return s; }, get K() { return K; }, yer: () => ({ bx, by, hc, elY, elX: [0, 1, 2].map(elX), boy: s.el.map(p => p == null ? null : boy(p)) }), basla };
}
