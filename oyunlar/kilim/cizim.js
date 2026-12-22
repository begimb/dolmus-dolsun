// Kilim çizimleri, "güneşli dokuma atölyesi": yün ilmek, sarımlı makara, bal rengi ahşap, badana duvar. Hepsi kodla çizilir, dosya yüklenmez.
// Işık sol üstten gelir, gölgeler sıcak kahvedir. Pahalı çizimler bir kez hazırlanır, oyun her karede hazır resmi basar.
(function (root) {
  // Eski telefonların WebView'ında roundRect yok
  const CP = root.CanvasRenderingContext2D?.prototype; if (CP && !CP.roundRect) CP.roundRect = function (x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); };
  // [taban, ışık, gölge, parlak, derin, desen kâğıdındaki boya]
  const RENK = [0, ['#cf2f3a', '#ee5a5c', '#92182a', '#ff9a8f', '#5e0d1d', '#e9a79c'], ['#2b57a8', '#4f83d6', '#183672', '#93bbf5', '#0e2149', '#9db4da'], ['#f4e3c1', '#fff6e2', '#cfae7c', '#ffffff', '#94733f', '#fbf0d8'], ['#f0ae24', '#ffd05a', '#b87410', '#ffeca8', '#7a4a08', '#f7d58c'], ['#2f8f63', '#57bd8b', '#185a3e', '#a0e6c2', '#0c3726', '#a8d4bb'], ['#ee7430', '#ff9f61', '#ab4513', '#ffcfa3', '#6e2908', '#f6bd98'], ['#8b4aa0', '#b578c8', '#562a68', '#e0b4ec', '#341742', '#cdb0d6']];
  const BEZ = ['#d9bd8c', '#efdab0', '#a98a58', '#fff3d6', '#6b4f28'];
  const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  const gec = (g, a, b, c, d, ...r) => { const q = g.createLinearGradient(a, b, c, d); r.forEach((k, i) => Array.isArray(k) ? q.addColorStop(...k) : q.addColorStop(i / (r.length - 1), k)); return q; };
  const isik = (g, x, y, r, k0, k1, r0 = 0) => { const q = g.createRadialGradient(x, y, r0, x, y, r); q.addColorStop(0, k0); q.addColorStop(1, k1); return q; };
  const zar = t => () => (t = t * 16807 % 2147483647) / 2147483647;

  // Bir ilmek: üst üste iki V, her V iki bükümlü yün yaprağı. v: bükümü hafif değişen kopya
  function ilmek(r, a, v = 0) {
    const c = tuval(a, a), g = c.getContext('2d'), [o, ac, ko, pa, de] = RENK[r]; g.fillStyle = gec(g, 0, 0, a, 0, ko, de, ko); g.fillRect(0, 0, a, a);
    const L = a * .375, B = a * .215;
    for (let i = -1; i < 3; i++) for (const s of [-1, 1]) {
      g.save(); g.translate(a * (.5 + s * .235), a * (.25 + i * .5)); g.rotate(-s * .56);
      g.beginPath(); g.moveTo(-L, 0); g.bezierCurveTo(-L * .8, -B * 1.25, L * .8, -B * 1.25, L, 0); g.bezierCurveTo(L * .8, B * 1.25, -L * .8, B * 1.25, -L, 0);
      g.fillStyle = gec(g, 0, -B, 0, B, [0, ac], [.4, o], [.78, o], [1, ko]); g.fill(); g.clip();
      g.lineWidth = Math.max(.6, a * .022); g.strokeStyle = ko + '88'; for (let j = -3; j < 4; j++) { const x = (j + v * .3) * L * .34; g.beginPath(); g.moveTo(x - B * .6, B); g.quadraticCurveTo(x, 0, x + B * .9, -B); g.stroke(); }
      g.strokeStyle = pa + '99'; g.lineWidth = a * .035; g.lineCap = 'round'; g.beginPath(); g.moveTo(-L * .5, -B * .52); g.quadraticCurveTo(0, -B * .78, L * .45, -B * .5); g.stroke(); g.restore();
    }
    return c;
  }
  // Sırası gelen ilmek: beyaz çerçeveli, hafif kalkık. Kenarında gölge payı olduğu için kare a'dan 1,3 kat büyüktür
  function acik(r, a, dpr) {
    const c = tuval(a * 1.3, a * 1.3), g = c.getContext('2d'), m = a * .15, p = a * .07; g.save(); g.shadowColor = '#3a1a0aaa'; g.shadowBlur = a * .14; g.shadowOffsetY = a * .07; rr(g, m + p, m + p, a - 2 * p, a - 2 * p, a * .24); g.fillStyle = RENK[r][0]; g.fill(); g.restore();
    g.save(); rr(g, m + p, m + p, a - 2 * p, a - 2 * p, a * .24); g.clip(); g.drawImage(ilmek(r, a), m, m); g.fillStyle = '#ffffff22'; g.fillRect(0, 0, a * 2, a * 2); g.restore();
    rr(g, m + p, m + p, a - 2 * p, a - 2 * p, a * .24); g.strokeStyle = '#fff'; g.lineWidth = Math.max(1.8 * dpr, a * .075); g.stroke(); return c;
  }
  // Dokunmamış desen: boyanmış kâğıt, üstünde soluk ilmek izi ve gölgeli çözgü ipleri
  function desen(d, W, H, q, dpr) {
    const c = tuval(W * q * dpr, H * q * dpr), g = c.getContext('2d'), iz = {}; g.scale(dpr, dpr);
    d.forEach((r, i) => { const X = i % W * q, Y = (H - 1 - Math.floor(i / W)) * q; g.fillStyle = RENK[r][5]; g.fillRect(X, Y, q + .5, q + .5); g.globalAlpha = .13; g.drawImage(iz[r] = iz[r] || ilmek(r, q * dpr), X, Y, q, q); g.globalAlpha = 1; });
    for (let i = 0; i < W * 2; i++) { const X = (i + .5) * q / 2; g.fillStyle = '#7a4a2a40'; g.fillRect(X + q * .03, 0, q * .1, H * q); g.fillStyle = gec(g, X - q * .04, 0, X + q * .04, 0, '#fffdf6', '#fffaf0', '#e4d2ae'); g.fillRect(X - q * .04, 0, q * .08, H * q); }
    return c;
  }

  // Makara: elips yüzlü ahşap başlıklar, tek tek sarılmış ip. a en, boy 1.1a. dolu 0-1 ip kalınlığı
  function makara(r, a, dolu, kap) {
    const c = tuval(a, a * 1.1), g = c.getContext('2d'), X = a / 2, [o, ac, ko, pa, de] = kap ? BEZ : RENK[r];
    g.save(); g.translate(X + a * .03, a * .99); g.scale(1, .2); g.fillStyle = isik(g, 0, 0, a * .44, '#1c0a05aa', '#1c0a0500'); g.fillRect(-a, -a, 2 * a, 2 * a); g.restore();
    const disk = (y, ust) => {
      const rx = a * .4, ry = a * .095, h = a * .085; g.beginPath(); g.ellipse(X, y, rx, ry, 0, Math.PI, 0, true); g.lineTo(X + rx, y + h); g.ellipse(X, y + h, rx, ry, 0, 0, Math.PI); g.closePath(); g.fillStyle = gec(g, X - rx, 0, X + rx, 0, '#a8642c', '#f3bf7e', '#d8924c', '#7c441c'); g.fill();
      g.beginPath(); g.ellipse(X, y, rx, ry, 0, 0, 7); g.fillStyle = gec(g, X - rx, y - ry, X + rx, y + ry, '#ffdfae', '#e9ad69', '#c07c3c'); g.fill();
      g.strokeStyle = '#fff0cf'; g.lineWidth = a * .012; g.beginPath(); g.ellipse(X, y, rx * .985, ry * .95, 0, Math.PI * .95, Math.PI * 1.75); g.stroke();
      if (ust) { g.strokeStyle = '#a8642c66'; g.lineWidth = a * .009; for (const m of [.72, .48]) { g.beginPath(); g.ellipse(X, y, rx * m, ry * m, 0, 0, 7); g.stroke(); } g.fillStyle = '#5a2d12'; g.beginPath(); g.ellipse(X, y, a * .085, a * .024, 0, 0, 7); g.fill(); }
    };
    disk(a * .86); const y0 = a * .2, y1 = a * .87;
    if (!dolu && !kap) { g.fillStyle = gec(g, X - a * .12, 0, X + a * .12, 0, '#a8642c', '#f3bf7e', '#7c441c'); g.fillRect(X - a * .12, y0, a * .24, y1 - y0); disk(a * .1, 1); return c; }
    const w = a * (.17 + .24 * dolu), b = a * .05 * dolu, W2 = w + b + 2;
    g.beginPath(); g.moveTo(X - w, y0); g.bezierCurveTo(X - w - b, y0 + a * .15, X - w - b, y1 - a * .15, X - w, y1); g.ellipse(X, y1, w, a * .07, 0, Math.PI, 0, true); g.bezierCurveTo(X + w + b, y1 - a * .15, X + w + b, y0 + a * .15, X + w, y0); g.ellipse(X, y0, w, a * .07, 0, 0, Math.PI); g.closePath(); g.fillStyle = kap ? o : ko; g.fill(); g.save(); g.clip();
    if (kap) { // bez sargı: yumuşak kıvrımlar, haç kurdele
      for (let i = 0; i < 9; i++) { const x = X - w + i * w / 4; g.strokeStyle = i % 2 ? ko + '99' : pa + '88'; g.lineWidth = a * .03; g.beginPath(); g.moveTo(x + (X - x) * .5, y0); g.quadraticCurveTo(x - a * .03, a * .55, x + (X - x) * .3, y1 + a * .06); g.stroke(); }
      const ser = (x, y, W, H, d) => { g.fillStyle = d ? gec(g, x, 0, x + W, 0, '#ee5a5c', '#cf2f3a', '#92182a') : gec(g, 0, y, 0, y + H, '#ee5a5c', '#cf2f3a', '#92182a'); g.fillRect(x, y, W, H); }; ser(X - a * .07, 0, a * .14, a * 1.1, 1); ser(0, a * .5, a, a * .13);
    } else {
      const n = 9, ad = (y1 - y0) / n; for (let i = -1; i <= n + 1; i++) {
        const y = y0 + i * ad, e = (i % 2 ? 1 : -1) * ad * .12, yol = d => { g.beginPath(); g.moveTo(X - W2, y + d - ad * .35 + e); g.quadraticCurveTo(X, y + d + a * .13, X + W2, y + d + ad * .35 + e); }, k = (d, f, h) => { yol(d); g.strokeStyle = f; g.lineWidth = ad * h; g.stroke(); };
        k(0, de, 1.12); k(-ad * .03, o, .86); k(-ad * .17, ac, .42); g.setLineDash([ad * .16, ad * .42]); k(-ad * .04, ko + '77', .8); g.setLineDash([]);
      }
    }
    g.fillStyle = gec(g, X - w - b, 0, X + w + b, 0, [0, de + 'b0'], [.2, de + '00'], [.62, de + '00'], [1, de + 'dd']); g.fillRect(0, 0, a, a * 1.1);
    g.fillStyle = isik(g, X - w * .35, a * .42, w * .75, pa + '85', pa + '00'); g.fillRect(0, 0, a, a); g.fillStyle = gec(g, 0, y0, 0, y0 + a * .2, '#1c0a0599', '#1c0a0500'); g.fillRect(0, y0, a, a * .2); g.restore();
    if (!kap && dolu > .1) for (const [f, k] of [[de, .045], [o, .028]]) { g.strokeStyle = f; g.lineWidth = a * k; g.lineCap = 'round'; g.beginPath(); g.moveTo(X + w * .8, a * .8); g.quadraticCurveTo(X + w + b + a * .05, a * .86, X + w + b * .4, a * .96); g.stroke(); }
    disk(a * .1, 1); return c;
  }
  // Mekik: ortasında ip sarılı cilalı ahşap kayık. yon: gittiği taraf
  function mekik(a, r) {
    const c = tuval(a * 2.4, a * 1.4), g = c.getContext('2d'); g.translate(a * 1.2, a * .6); g.fillStyle = '#2a120655'; g.beginPath(); g.ellipse(a * .05, a * .34, a * .9, a * .2, 0, 0, 7); g.fill();
    const y = k => { g.beginPath(); g.moveTo(-a * k, 0); g.bezierCurveTo(-a * .5 * k, -a * .52 * k, a * .5 * k, -a * .52 * k, a * k, 0); g.bezierCurveTo(a * .5 * k, a * .52 * k, -a * .5 * k, a * .52 * k, -a * k, 0); };
    y(1); g.fillStyle = gec(g, 0, -a * .4, 0, a * .4, '#ffe3b5', '#e2a25c', '#8f5122'); g.fill(); g.strokeStyle = '#5a2d12'; g.lineWidth = a * .04; g.stroke(); rr(g, -a * .5, -a * .2, a, a * .4, a * .2); g.fillStyle = '#5a2d12'; g.fill();
    rr(g, -a * .42, -a * .17, a * .84, a * .34, a * .15); g.fillStyle = gec(g, 0, -a * .17, 0, a * .17, RENK[r][1], RENK[r][0], RENK[r][2]); g.fill(); g.strokeStyle = RENK[r][2]; g.lineWidth = a * .03; for (let i = -4; i < 5; i++) { g.beginPath(); g.moveTo(i * a * .09 - a * .02, -a * .16); g.lineTo(i * a * .09 + a * .02, a * .16); g.stroke(); }
    g.strokeStyle = '#fff6e2bb'; g.lineWidth = a * .05; g.lineCap = 'round'; g.beginPath(); g.moveTo(-a * .7, -a * .14); g.quadraticCurveTo(-a * .3, -a * .33, a * .2, -a * .33); g.stroke(); return c;
  }
  // Nazar boncuğu: cam göz, ince altın halka. Kare a, boncuk ortada
  function boncuk(a) {
    const c = tuval(a, a), g = c.getContext('2d'), m = a / 2, d = (r, f, x = 0, y = 0) => { g.fillStyle = f; g.beginPath(); g.arc(m + x * a, m + y * a, r * a, 0, 7); g.fill(); };
    g.save(); g.shadowColor = '#0e2149cc'; g.shadowBlur = a * .1; g.shadowOffsetY = a * .04; d(.42, '#ffd05a'); g.restore(); d(.385, isik(g, m - a * .12, m - a * .14, a * .6, '#3f8bf0', '#0b2c86')); d(.235, '#fff'); d(.165, '#6cc4f5'); d(.085, '#0a1433');
    g.fillStyle = '#ffffffbb'; g.beginPath(); g.ellipse(m - a * .17, m - a * .22, a * .11, a * .055, -.7, 0, 7); g.fill(); return c;
  }
  // Son saniyelerde kenarlardan gelen kızıllık
  function kizil() { const c = tuval(64, 64), g = c.getContext('2d'); g.fillStyle = isik(g, 32, 32, 46, '#cf102000', '#cf1020dd', 22); g.fillRect(0, 0, 64, 64); return c; }
  // Tarak: her biten sırayı aşağı vurup sıkıştırır
  function tarak(w, h, dpr) { const c = tuval(w * dpr, h * dpr), g = c.getContext('2d'); g.scale(dpr, dpr); for (let i = 0, n = 26; i < n; i++) { rr(g, 8 + i * (w - 16) / n + 1, h * .4, (w - 16) / n * .45, h * .56, 2); g.fillStyle = '#c47c3a'; g.fill(); } odun(g, 1, 1, w - 2, h * .55, 1, 3); return c; }
  function kedi(g, X, Y, a, z) { // minderinde uyuyan tekir, (X, Y) alt orta
    const n = Math.sin(z / 700) * .015; g.save(); g.translate(X, Y); g.scale(a, a); const E = (x, y, w, h, f, q = 0) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, w, h, q, 0, 7); g.fill(); };
    const yol = (r, w, ...p) => { g.strokeStyle = r; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); g.quadraticCurveTo(...p.slice(2)); g.stroke(); };
    E(0, -.03, .52, .09, '#92182a'); E(0, -.065, .5, .075, '#cf2f3a'); yol('#ff9a8f99', .015, -.42, -.09, 0, -.15, .42, -.09);
    const go = gec(g, 0, -.45, 0, 0, '#837990', '#6b6272', '#453e4c'); E(.08, -.24, .4, .2 + n, go); yol('#a79bb0', .025, -.12, -.42, .12, -.48, .34, -.36); for (const k of [0, 1, 2]) yol('#3a3341', .035, .06 + k * .12, -.42 + k * .025, .1 + k * .12, -.33, .07 + k * .13, -.27);
    yol('#5a5162', .11, .44, -.16, .34, -.02, -.06, -.07); yol('#e9dfe8', .1, -.02, -.07, -.05, -.07, -.07, -.07);
    for (const k of [-1, 1]) { g.fillStyle = '#5a5162'; g.beginPath(); g.moveTo(-.24 + k * .17, -.33); g.lineTo(-.24 + k * .16, -.55); g.lineTo(-.24 + k * .03, -.42); g.fill(); g.fillStyle = '#e8a0a5'; g.beginPath(); g.moveTo(-.24 + k * .145, -.38); g.lineTo(-.24 + k * .145, -.49); g.lineTo(-.24 + k * .07, -.42); g.fill(); }
    E(-.24, -.27, .205, .175, gec(g, 0, -.45, 0, -.1, '#8d8399', '#5e5568')); E(-.24, -.19, .1, .07, '#f3ebe6'); for (const k of [-1, 0, 1]) yol('#3a3341', .022, -.24 + k * .055, -.43, -.24 + k * .05, -.4, -.24 + k * .045, -.37);
    for (const k of [-1, 1]) { yol('#231d28', .02, -.24 + k * .13, -.28, -.24 + k * .09, -.235, -.24 + k * .05, -.28); yol('#ffffff88', .01, -.24 + k * .1, -.19, -.24 + k * .2, -.2, -.24 + k * .27, -.17); } E(-.24, -.225, .024, .016, '#e58a93');
    const t = (z / 1800) % 1; g.fillStyle = '#123c49'; g.scale(.01, .01); g.font = '700 20px Fredoka,sans-serif'; g.globalAlpha = 1 - t; g.fillText('z', 2 + t * 15, -58 - t * 26); g.restore();
  }
  // Püsküllü kilim resmi: duvarda, kutlamada ve bölüm sonunda. Üstte ve altta 1,5 kare saçak vardır
  const SAC = 1.5;
  function kucuk(c, d, W, H, q) {
    c.width = W * q; c.height = (H + 2 * SAC) * q; const g = c.getContext('2d'), sp = {}, z = zar(5), n = 13;
    for (const [y, s] of [[SAC * q, -1], [(H + SAC) * q, 1]]) for (let i = 0; i < n; i++) { const x = (i + .5) * W * q / n; for (const k of [-1, 0, 1]) for (const [f, w] of [['#94733f', .2], ['#f4e3c1', .13]]) { g.strokeStyle = f; g.lineWidth = q * w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + s * q * .45); g.quadraticCurveTo(x + k * q * .1, y + s * q, x + k * q * .24 + (z() - .5) * q * .1, y + s * q * 1.36); g.stroke(); } g.fillStyle = '#cfae7c'; g.beginPath(); g.ellipse(x, y + s * q * .45, q * .17, q * .13, 0, 0, 7); g.fill(); }
    d.forEach((r, i) => { const v = (i * 7) % 3, k = r + '' + v; g.drawImage(sp[k] = sp[k] || ilmek(r, q, v), i % W * q, (H - 1 - Math.floor(i / W) + SAC) * q); });
    g.fillStyle = gec(g, 0, 0, W * q, H * q, '#fff3c438', '#fff3c400', '#2a120638'); g.fillRect(0, SAC * q, W * q, H * q);
  }
  // Ahşap silindir: ışık kısa eksende döner, damar çizgili
  function odun(g, x, y, w, h, yatay, golge = 9, z = zar(Math.round(x * 7 + y * 3 + w) + 9)) {
    const r = [[0, '#f6c98c'], [.16, '#e2a25c'], [.5, '#c47c3a'], [.82, '#8f5122'], [1, '#a8683a']], ds = g.getTransform().a; g.save(); g.shadowColor = '#2a120677'; g.shadowBlur = golge * ds; g.shadowOffsetY = golge * .65 * ds; rr(g, x, y, w, h, Math.min(w, h) / 2.2); g.fillStyle = yatay ? gec(g, 0, y, 0, y + h, ...r) : gec(g, x, 0, x + w, 0, ...r); g.fill(); g.restore();
    g.save(); g.clip(); for (let i = 0; i < 6; i++) { g.strokeStyle = i % 2 ? '#6b351433' : '#ffe3b544'; g.lineWidth = .8 + z(); const p = .12 + i * .15 + z() * .05; g.beginPath(); if (yatay) { g.moveTo(x, y + h * p); g.bezierCurveTo(x + w * .3, y + h * p + 3 * z(), x + w * .6, y + h * p - 3 * z(), x + w, y + h * p); } else { g.moveTo(x + w * p, y); g.bezierCurveTo(x + w * p + 2, y + h * .3, x + w * p - 2, y + h * .6, x + w * p, y + h); } g.stroke(); } g.restore();
  }
  // Merdane ucu: yıl halkalı topuz
  function topuz(g, x, y, r) { const ds = g.getTransform().a; g.save(); g.shadowColor = '#2a120677'; g.shadowBlur = 6 * ds; g.shadowOffsetY = 4 * ds; g.fillStyle = isik(g, x - r * .4, y - r * .4, r * 1.6, '#ffe3b5', '#9a5a28'); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore(); g.strokeStyle = '#8f512288'; g.lineWidth = 1.1; for (const k of [.68, .4]) { g.beginPath(); g.arc(x, y, r * k, 0, 7); g.stroke(); } g.fillStyle = '#6b3514'; g.beginPath(); g.arc(x, y, r * .13, 0, 7); g.fill(); }
  // Asılı yün çilesi (geniş ekranlarda duvar süsü)
  function cile(g, x, y, b, r) { const [o, ac, ko, pa, de] = RENK[r]; g.strokeStyle = '#6b3514'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - 26); g.lineTo(x, y); g.stroke(); g.save(); g.shadowColor = '#0b344066'; g.shadowBlur = 12; g.shadowOffsetX = 5; g.shadowOffsetY = 8; g.fillStyle = ko; g.beginPath(); g.ellipse(x, y + b / 2, b * .2, b / 2, 0, 0, 7); g.fill(); g.restore(); for (let i = -6; i <= 6; i++) { const k = i / 6; for (const [f, w, d] of [[de, 7, 0], [i % 2 ? o : ac, 4.6, -.6], [pa + '66', 1, -1.6]]) { g.strokeStyle = f; g.lineWidth = w * b / 150; g.beginPath(); g.moveTo(x + k * 4 + d, y + 2); g.bezierCurveTo(x + k * b * .3 + d, y + b * .2, x + k * b * .3 + d, y + b * .8, x + k * 5 + d, y + b - 3); g.stroke(); } } rr(g, x - b * .09, y + b * .1, b * .18, b * .09, 4); g.fillStyle = '#fff6e2'; g.fill(); g.fillStyle = '#cfae7c'; g.fillRect(x - b * .09, y + b * .15, b * .18, 2); }

  // Atölye görünümleri. duvar: üç ton, gun: ışık, dip: köşe gölgesi, kasa: sandık [koyu, açık], sus: baklavalar, yazi: üst çubuk yazısı
  const TEMA = {
    turkuaz: { duvar: ['#a9dcdc', '#6db7bf', '#3f8c9b'], gun: '#fff3c4', dip: '#0b3440', kasa: ['#b5303a', '#ee6a6a'], sus: ['#ffd05a', '#fff6e2', '#57bd8b'], yazi: ['#123c49', '#1f5563'] },
    gunbatimi: { duvar: ['#ffd9ac', '#f2a37c', '#b9636b'], gun: '#fff0b8', dip: '#5a1f33', kasa: ['#1f6f78', '#4fb0b4'], sus: ['#ffd05a', '#fff6e2', '#ff9a8f'], yazi: ['#5a1f33', '#77303f'] },
    zeytin: { duvar: ['#e3e6b4', '#a9b97c', '#647d4e'], gun: '#fffbd0', dip: '#26371c', kasa: ['#2b57a8', '#6f9be6'], sus: ['#ffd05a', '#fff6e2', '#ff9f61'], yazi: ['#2b3d1d', '#40562b'] },
    gece: { duvar: ['#4a5a9c', '#2d3a74', '#171f4a'], gun: '#ffcf7a', dip: '#070b22', kasa: ['#7a3b8f', '#b578c8'], sus: ['#ffd05a', '#fff6e2', '#6cc4f5'], yazi: ['#fff6e2', '#d5dbff'], yildiz: 1 }
  };
  // Durağan sahne: badana duvar, tezgâh, raf, boyalı çeyiz sandığı
  function sahne(o) {
    const te = TEMA[o.tema] || TEMA.turkuaz, { W, H, dpr, q, kx, ky, kw, kh, rafY, sx, sw, sy } = o, c = tuval(W * dpr, H * dpr), g = c.getContext('2d'), z = zar(7); g.scale(dpr, dpr);
    g.fillStyle = gec(g, 0, 0, W * .6, H, ...te.duvar); g.fillRect(0, 0, W, H);
    for (let i = 0, n = Math.min(1400, W * H / 1250); i < n; i++) { g.fillStyle = z() < .5 ? '#ffffff10' : '#0d4a5a0e'; g.beginPath(); g.ellipse(z() * W, z() * H, 2 + z() * 16, 1 + z() * 4, z() * 3, 0, 7); g.fill(); }
    const u = Math.max(430, W * .6); g.fillStyle = isik(g, 40, 20, u, te.gun + (te.yildiz ? '66' : 'b0'), te.gun + '00'); g.fillRect(0, 0, W, H); g.fillStyle = isik(g, W / 2, H * .42, Math.hypot(W, H) * .62, te.dip + '00', te.dip + '77', H * .35); g.fillRect(0, 0, W, H);
    if (te.yildiz) for (let i = 0; i < 70; i++) { const X = z() * W, Y = z() * rafY, r = .6 + z() * 1.5; g.fillStyle = z() < .3 ? '#ffe9a8' : '#ffffffaa'; g.beginPath(); g.arc(X, Y, r, 0, 7); g.fill(); }
    const bos = kx - 40; if (bos > 110) { const b = Math.min(190, bos * .55); odun(g, bos * .12, ky + 10, bos * .76, 13, 1); odun(g, W - bos * .88, ky + 10, bos * .76, 13, 1); [[.3, 1, 1], [.7, 4, .86], [-.3, 5, .9], [-.7, 7, 1.05]].forEach(([k, r, m]) => cile(g, k > 0 ? bos * k : W + bos * k, ky + 44, b * m, r)); }
    // Tezgâhın içi ve ön yüzü
    g.fillStyle = '#4a2614'; g.fillRect(kx - 6, ky - 8, kw + 12, kh + 16); g.fillStyle = '#e9d6b2'; g.fillRect(kx, ky - 6, kw, kh + 10);
    odun(g, kx - 22, ky - 26, 18, kh + 54, 0); odun(g, kx + kw + 4, ky - 26, 18, kh + 54, 0); odun(g, kx - 29, ky - 26, kw + 58, 22, 1); odun(g, kx - 29, ky + kh + 2, kw + 58, 22, 1);
    for (const X of [kx - 25, kx + kw + 25]) for (const Y of [ky - 15, ky + kh + 13]) topuz(g, X, Y, 13);
    for (let i = 0; i < 26; i++) { const X = kx + (i + .5) * q / 2; rr(g, X - q * .085, ky - 27, q * .17, 25, 2); g.fillStyle = gec(g, 0, ky - 27, 0, ky - 3, '#fffaf0', '#f0dcb4', '#a98a58'); g.fill(); }
    // Raf ve ayakları
    for (const X of [sx + 26, sx + sw - 38]) { g.fillStyle = gec(g, X, 0, X + 12, 0, '#c47c3a', '#7c441c'); g.beginPath(); g.moveTo(X, rafY + 8); g.lineTo(X + 12, rafY + 8); g.lineTo(X + 9, rafY + 24); g.quadraticCurveTo(X + 6, rafY + 28, X + 3, rafY + 24); g.fill(); }
    odun(g, sx - 4, rafY - 4, sw + 8, 15, 1);
    // Sandık: baklava süslü boyalı kasa, içi ceviz
    const dx = sx - 4, dw = sw + 8; g.save(); g.shadowColor = '#1c0a05aa'; g.shadowBlur = 14 * dpr; g.fillStyle = te.kasa[0]; rr(g, dx, sy, dw, H, 18); g.fill(); g.restore(); g.fillStyle = gec(g, 0, sy, 0, sy + 16, te.kasa[1], te.kasa[0]); rr(g, dx, sy, dw, 40, 18); g.fill();
    const n = Math.round((dw - 28) / 19); for (let i = 0; i <= n; i++) { const X = dx + 14 + i * (dw - 28) / n; g.fillStyle = te.sus[i % 3]; g.beginPath(); g.moveTo(X - 5, sy + 8.5); g.lineTo(X, sy + 3.5); g.lineTo(X + 5, sy + 8.5); g.lineTo(X, sy + 13.5); g.fill(); }
    g.save(); rr(g, dx + 10, sy + 17, dw - 20, H, 12); g.clip(); g.fillStyle = gec(g, 0, sy, 0, H, '#8a5330', '#6d3d22'); g.fillRect(0, sy, W, H); for (let X = dx + 10; X < dx + dw; X += 59) { g.fillStyle = '#3a1a0a66'; g.fillRect(X, sy, 2, H); g.fillStyle = '#e2a25c33'; g.fillRect(X + 2, sy, 1, H); }
    for (let i = 0; i < 40; i++) { g.strokeStyle = '#3a1a0a22'; g.beginPath(); const X = dx + z() * dw, Y = sy + z() * (H - sy); g.moveTo(X, Y); g.lineTo(X + 2, Y + 30 + z() * 50); g.stroke(); }
    g.fillStyle = gec(g, 0, sy + 17, 0, sy + 62, '#1c0a05cc', '#1c0a0500'); g.fillRect(0, sy + 17, W, 45); g.restore(); return c;
  }
  // Dokumanın üstüne gelen sabit ışık: köşeden köşeye gün ışığı, tezgâhın iç gölgesi
  function kumasIsik(w, h) { const c = tuval(w + 12, h + 12), g = c.getContext('2d'); g.fillStyle = gec(g, 0, 0, w, h, '#fff3c430', '#fff3c400', '#2a120630'); g.fillRect(6, 6, w, h); g.fillStyle = gec(g, 0, 0, 0, 24, '#2a120699', '#2a120600'); g.fillRect(0, 0, w + 12, 24); g.fillStyle = gec(g, 0, 0, 18, 0, '#2a120677', '#2a120600'); g.fillRect(0, 0, 18, h + 12); return c; }
  // Kutlamadaki dönen ışık
  function isinlar(R) { const c = tuval(2 * R, 2 * R), g = c.getContext('2d'); g.translate(R, R); g.fillStyle = isik(g, 0, 0, R, '#ffd05acc', '#ffd05a00'); for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R, i * Math.PI / 6, i * Math.PI / 6 + .26); g.fill(); } return c; }
  root.Cizim = { RENK, TEMA, SAC, tuval, rr, gec, isik, boncuk, kizil, ilmek, acik, desen, makara, mekik, tarak, kedi, kucuk, sahne, kumasIsik, isinlar };
})(this);
