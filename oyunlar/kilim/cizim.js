// Kilim çizimleri: duvar, tezgâh, ilmek, makara, kedi, küçük kilim. Hepsi kodla çizilir, dosya yüklenmez.
(function (root) {
  const RENK = [0, ['#b3262e', '#d6474c', '#7c161d'], ['#1f3a6b', '#3b5f9c', '#122447'], ['#f3e5c6', '#fffaf0', '#cdb88c'], ['#e0a526', '#f7c95a', '#a87310'], ['#2f6b4f', '#4f9672', '#1c4632'], ['#e2702c', '#f79a5c', '#a84a14'], ['#6e3b74', '#9660a0', '#48224d']];
  const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  const dik = (c, y0, y1, ...r) => { const g = c.createLinearGradient(0, y0, 0, y1); r.forEach((k, i) => g.addColorStop(i / (r.length - 1), k)); return g; };
  const yan = (c, x0, x1, ...r) => { const g = c.createLinearGradient(x0, 0, x1, 0); r.forEach((k, i) => g.addColorStop(i / (r.length - 1), k)); return g; };

  // Bir ilmek: üç atkı, her atkı çözgülerin üstünden atlayan küçük boğumlar
  function ilmek(r, a) {
    const c = tuval(a, a), g = c.getContext('2d'), [o, ac, ko] = RENK[r]; g.fillStyle = ko; g.fillRect(0, 0, a, a);
    const h = a / 3, w = a / 2;
    for (let i = 0; i < 3; i++) for (let j = -1; j < 3; j++) { const x = j * w + (i % 2 ? w / 2 : 0), y = i * h; rr(g, x + a * .02, y + a * .015, w - a * .03, h - a * .025, h * .45); g.fillStyle = dik(g, y, y + h, ac, o, o); g.fill(); }
    return c;
  }
  function yildizcik(g, x, y, r, f) { g.fillStyle = f; g.beginPath(); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4, k = i % 2 ? r * .3 : r; g.lineTo(x + Math.cos(q) * k, y + Math.sin(q) * k); } g.fill(); }

  // Makara: ahşap başlıklar, üstünde sarılı ip. dolu 0-1 ip kalınlığı
  function makara(r, a, dolu, kap) {
    const c = tuval(a, a), g = c.getContext('2d'), X = a / 2; g.fillStyle = '#0003'; g.beginPath(); g.ellipse(X, a * .93, a * .36, a * .055, 0, 0, 7); g.fill();
    const ah = (y, w) => { rr(g, X - w / 2, y, w, a * .13, a * .05); g.fillStyle = yan(g, X - w / 2, X + w / 2, '#8a5228', '#e0a467', '#c98a4c', '#7a4520'); g.fill(); g.fillStyle = '#ffffff40'; g.fillRect(X - w * .42, y + a * .02, w * .84, a * .02); };
    g.fillStyle = yan(g, X - a * .1, X + a * .1, '#8a5228', '#d6995d', '#7a4520'); g.fillRect(X - a * .1, a * .15, a * .2, a * .7);
    const w = a * (.3 + .48 * dolu), [o, ac, ko] = kap ? ['#c9a877', '#e2c79a', '#8f6f42'] : RENK[r];
    if (dolu > 0 || kap) {
      rr(g, X - w / 2, a * .17, w, a * .66, a * .13); g.fillStyle = yan(g, X - w / 2, X + w / 2, ko, o, ac, o, ko); g.fill(); g.save(); g.clip();
      g.lineWidth = a * .022; for (let i = -2; i < 11; i++) { const y = a * (.13 + i * .07); g.strokeStyle = ko + '90'; g.beginPath(); g.moveTo(X - w / 2, y + a * .05); g.quadraticCurveTo(X, y + a * .1, X + w / 2, y - a * .02); g.stroke(); g.strokeStyle = '#ffffff38'; g.beginPath(); g.moveTo(X - w / 2, y + a * .075); g.quadraticCurveTo(X, y + a * .125, X + w / 2, y + a * .005); g.stroke(); }
      if (kap) { g.strokeStyle = '#7a4520'; g.lineWidth = a * .035; g.beginPath(); g.moveTo(X, 0); g.lineTo(X, a); g.moveTo(0, a * .5); g.lineTo(a, a * .5); g.stroke(); }
      g.restore();
    }
    ah(a * .07, a * .76); ah(a * .8, a * .76); return c;
  }
  // Mekik: ip rengi göbekli küçük ahşap kayık
  function mekik(g, x, y, a, r) { g.save(); g.translate(x, y); g.fillStyle = '#0004'; g.beginPath(); g.ellipse(0, a * .24, a * .9, a * .2, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-a, 0); g.quadraticCurveTo(0, -a * .62, a, 0); g.quadraticCurveTo(0, a * .62, -a, 0); g.fillStyle = dik(g, -a * .3, a * .3, '#e9b377', '#a3642f'); g.fill(); g.strokeStyle = '#5e3416'; g.lineWidth = 1.2; g.stroke(); rr(g, -a * .42, -a * .13, a * .84, a * .26, a * .13); g.fillStyle = RENK[r][0]; g.fill(); g.strokeStyle = '#0005'; g.stroke(); g.restore(); }
  function kedi(g, X, Y, a, z) { // uyuyan kedi, (X, Y) alt orta
    const n = Math.sin(z / 700) * a * .015; g.save(); g.translate(X, Y); const E = (x, y, w, h, f, q = 0) => { g.fillStyle = f; g.beginPath(); g.ellipse(x * a, y * a, w * a, h * a, q, 0, 7); g.fill(); };
    E(.06, -.2, .42, .2 + n / a, '#4a4450'); E(.2, -.3, .2, .1, '#5e5766'); g.strokeStyle = '#4a4450'; g.lineWidth = a * .1; g.lineCap = 'round'; g.beginPath(); g.moveTo(a * .4, -a * .12); g.quadraticCurveTo(a * .3, a * .02, -a * .05, -a * .05); g.stroke();
    g.fillStyle = '#4a4450'; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(a * (-.24 + k * .16), -a * .3); g.lineTo(a * (-.24 + k * .15), -a * .52); g.lineTo(a * (-.24 + k * .02), -a * .38); g.fill(); }
    E(-.24, -.24, .2, .17, '#5e5766'); E(-.24, -.17, .09, .06, '#efe6dc'); g.strokeStyle = '#231d28'; g.lineWidth = a * .02; for (const k of [-1, 1]) { g.beginPath(); g.arc(a * (-.24 + k * .09), -a * .26, a * .04, .2, 2.9); g.stroke(); } E(-.24, -.2, .02, .014, '#e58a93');
    g.fillStyle = '#fff'; g.font = `700 ${a * .2}px Fredoka,sans-serif`; const t = (z / 1800) % 1; g.globalAlpha = 1 - t; g.fillText('z', a * (.02 + t * .15), -a * (.5 + t * .3)); g.restore();
  }
  // Saçaklı küçük kilim resmi: duvarda ve bölüm sonunda
  function kucuk(c, d, W, H, q) { c.width = W * q; c.height = (H + 2) * q; const g = c.getContext('2d'), sp = {}; g.strokeStyle = '#f3e5c6'; g.lineWidth = Math.max(1, q * .16); for (let i = 0; i < W * 2; i++) { const x = (i + .5) * q / 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, (H + 2) * q); g.stroke(); } d.forEach((r, i) => g.drawImage(sp[r] = sp[r] || ilmek(r, q), i % W * q, (H - Math.floor(i / W)) * q)); }

  // Durağan sahne: çivit mavisi köy evi duvarı, tezgâh, raf, boyalı sandık
  function sahne(o) {
    const { W, H, dpr, q, kx, ky, kw, kh, rafY, sx, sw, sy } = o, c = tuval(W * dpr, H * dpr), g = c.getContext('2d'); g.scale(dpr, dpr);
    g.fillStyle = dik(g, 0, H, '#5a92d6', '#3f74b8', '#2f5c9c'); g.fillRect(0, 0, W, H);
    let t = 7; const rs = () => (t = t * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 90; i++) { g.fillStyle = rs() < .5 ? '#ffffff0b' : '#0a254a0d'; g.beginPath(); g.ellipse(rs() * W, rs() * H, 20 + rs() * 70, 5 + rs() * 16, rs() * .8 - .4, 0, 7); g.fill(); }
    // Pencereden vuran gün ışığı
    g.save(); g.globalAlpha = .13; g.fillStyle = '#fff4c8'; for (let i = 0; i < 3; i++) { const X = W * (.02 + i * .24); g.beginPath(); g.moveTo(X, 0); g.lineTo(X + W * .19, 0); g.lineTo(X + W * .5, H * .8); g.lineTo(X + W * .27, H * .8); g.fill(); } g.restore();
    const odun = (x, y, w, h, yatay, r = 6) => { rr(g, x, y + 5, w, h, r); g.fillStyle = '#0b1f3f55'; g.fill(); rr(g, x, y, w, h, r); g.fillStyle = yatay ? dik(g, y, y + h, '#d99a5b', '#b87439', '#7f4a20') : yan(g, x, x + w, '#c98647', '#dc9f60', '#8a5226'); g.fill(); g.save(); g.clip(); g.strokeStyle = '#6b3b1840'; g.lineWidth = 1; for (let i = 0; i < 5; i++) { g.beginPath(); if (yatay) { const Y = y + h * (.15 + i * .18); g.moveTo(x, Y); g.bezierCurveTo(x + w * .3, Y + 3, x + w * .6, Y - 3, x + w, Y + 1); } else { const X = x + w * (.15 + i * .18); g.moveTo(X, y); g.bezierCurveTo(X + 2, y + h * .3, X - 2, y + h * .6, X + 1, y + h); } g.stroke(); } g.restore(); };
    // Tezgâh: direkler, desen kâğıdı, çözgü ipleri
    odun(kx - 20, ky - 24, 15, kh + 48, 0); odun(kx + kw + 5, ky - 24, 15, kh + 48, 0);
    g.fillStyle = dik(g, ky, ky + kh, '#e9dcc0', '#f7edd6'); g.fillRect(kx - 5, ky - 6, kw + 10, kh + 12);
    odun(kx - 26, ky - 21, kw + 52, 17, 1, 8); odun(kx - 26, ky + kh + 4, kw + 52, 17, 1, 8);
    g.strokeStyle = '#fff8e6'; g.lineWidth = 1.5; for (let i = 0; i <= 26; i++) { const X = kx + i * q / 2; g.beginPath(); g.moveTo(X, ky - 20); g.lineTo(X, ky - 5); g.stroke(); }
    // Raf
    odun(sx - 6, rafY, sw + 12, 12, 1, 5); for (const X of [sx + 14, sx + sw - 24]) { g.fillStyle = '#7f4a20'; g.beginPath(); g.moveTo(X, rafY + 12); g.lineTo(X + 10, rafY + 12); g.lineTo(X + 5, rafY + 22); g.fill(); }
    // Boyalı çeyiz sandığı: makaralar içinde durur
    const dy = sy - 8; rr(g, sx - 6, dy, sw + 12, H - dy + 40, 14); g.fillStyle = '#6d1a1f'; g.fill(); rr(g, sx, dy + 6, sw, H - dy + 40, 10); g.fillStyle = dik(g, dy, H, '#3c1013', '#571519'); g.fill();
    g.strokeStyle = '#e0a526'; g.lineWidth = 2; rr(g, sx - 3, dy + 3, sw + 6, H - dy + 40, 12); g.stroke();
    return c;
  }
  root.Cizim = { RENK, tuval, rr, dik, yan, ilmek, makara, mekik, kedi, kucuk, sahne, yildizcik };
})(this);
