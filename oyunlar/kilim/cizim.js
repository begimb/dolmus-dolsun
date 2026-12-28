// Kilim çizimleri: 3B modellenip resme çevrilen parçaları (cizim3b/, g/) sahneye dizer. Pahalı çizimler bir kez hazırlanır, oyun her karede hazır resmi basar.
(function (root) {
  // Eski telefonların WebView'ında roundRect yok
  const CP = root.CanvasRenderingContext2D?.prototype; if (CP && !CP.roundRect) CP.roundRect = function (x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); };
  // [taban, ışık, gölge, parlak, derin, desen kâğıdındaki boya]
  const RENK = [0, ['#e3122b', '#ff5a62', '#9c0a1e', '#ffb0ae', '#5a0714', '#f6a9b8'], ['#1f62e6', '#5b95ff', '#123a96', '#b4d0ff', '#0a1f57', '#a9c6fa'], ['#fff0d0', '#fffaf0', '#d8b682', '#ffffff', '#8a6331', '#fff7e6'], ['#ffbe0a', '#ffdf62', '#c57f04', '#fff2b0', '#7a4702', '#ffee9c'], ['#12a856', '#4fd98a', '#0a6a37', '#b0f3cb', '#053d1f', '#a4e2be'], ['#ff7a1c', '#ffab66', '#bd4a06', '#ffdab8', '#6e2a02', '#ffc48e'], ['#a033d6', '#cb78f2', '#661a90', '#ebc4ff', '#3a0c55', '#d9b4f3']];
  // Resimler: oyun ancak hepsi yüklenince başlar. Makaralar renk başına ayrı şerittir (makara-1..7): tek büyük resim yerine yalnız bölümde geçen renkler açılır.
  // Seçili olmayan atölye görünümlerinin duvar ve sandığı açılışı bekletmez, oyun başladıktan sonra yüklenir (yüklenene dek boş çizilir)
  const R = {}, ADLAR = [...[1, 2, 3, 4, 5, 6, 7].map(r => 'makara-' + r), 'ilmek', 'soluk', 'acik', 'mekik', 'mkap', 'boncuk', 'tarak', 'tezgah', 'raf', 'yuva', 'sandik', 'duvar', 'kedi-uyur', 'kedi-bak', 'kedi-mutlu', 'kedi-uzgun', 'y1', 'y0', ...['gunbatimi', 'zeytin', 'gece'].flatMap(t => ['duvar-' + t, 'sandik-' + t])];
  let secili = ''; try { secili = JSON.parse(root.localStorage.getItem('kilim1')).tema || ''; } catch (e) {}
  const sonra = a => /^(duvar|sandik)-/.test(a) && !a.endsWith('-' + secili), yukle = a => new Promise(r => { const i = R[a]; i.onload = r; i.onerror = () => { R[a] = new Image(); r(); }; i.src = 'g/' + a + '.webp'; }); // yüklenemeyen resim boş çizilir, çizim hata vermez
  ADLAR.forEach(a => { R[a] = new Image(); });
  const hazir = Promise.all(ADLAR.filter(a => !sonra(a)).map(yukle)), temalar = hazir.then(() => new Promise(r => setTimeout(r, 1200))).then(() => Promise.all(ADLAR.filter(sonra).map(yukle)));
  const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  // Yazının dikey ortası: textBaseline 'middle' WebKit ve Chromium'da farklı yere düşer, taban çizgisi ölçüyle bulunur (Fredoka: 0,974 üst, 0,236 alt)
  const orta = b => b * .369;
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  const gec = (g, a, b, c, d, ...r) => { const q = g.createLinearGradient(a, b, c, d); r.forEach((k, i) => Array.isArray(k) ? q.addColorStop(...k) : q.addColorStop(i / (r.length - 1), k)); return q; };
  const isik = (g, x, y, r, k0, k1, r0 = 0) => { const q = g.createRadialGradient(x, y, r0, x, y, r); q.addColorStop(0, k0); q.addColorStop(1, k1); return q; };
  const zar = t => () => (t = t * 16807 % 2147483647) / 2147483647;

  const kopya = (ad, sx, sy, sw, sh, w, h) => { const c = tuval(w, h), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(R[ad], sx, sy, sw, sh, 0, 0, c.width, c.height); return c; };
  const ilmek = (r, a) => kopya('ilmek', (r - 1) * 96, 0, 96, 96, a, a);
  // Sırası gelen ilmek: parlak düğme gibi. Kenarında gölge payı olduğu için kare a'dan 1,3 kat büyüktür
  function acik(r, a) { const c = tuval(a * 1.3, a * 1.3), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.shadowColor = '#3a1408aa'; g.shadowBlur = a * .12; g.shadowOffsetY = a * .06; g.drawImage(R.acik, (r - 1) * 130, 0, 130, 130, 0, 0, a * 1.3, a * 1.3); return c; }
  // Dokunmamış desen: her ilmek için soluk boyalı, kabartma ilmekli bir yastık; araları çözgü gölgesi
  function desen(d, W, H, q, dpr) {
    const c = tuval(W * q * dpr, H * q * dpr), g = c.getContext('2d'); g.scale(dpr, dpr); g.imageSmoothingQuality = 'high';
    d.forEach((r, i) => g.drawImage(R.soluk, (r - 1) * 96, 0, 96, 96, i % W * q, (H - 1 - Math.floor(i / W)) * q, q + .3, q + .3));
    return c;
  }

  // Makara: 9 doluluk adımı x 7 renk. a en, boy 1.1a
  const makara = (r, a, dolu, kap) => kap ? kopya('mkap', 0, 0, 240, 264, a, a * 1.1) : kopya('makara-' + r, Math.round(dolu * 8) * 240, 0, 240, 264, a, a * 1.1);
  // Mekik: r 0 Altın mekik
  const mekik = (a, r) => kopya('mekik', r * 192, 0, 192, 112, a * 2.4, a * 1.4);
  const boncuk = a => kopya('boncuk', 0, 0, 128, 128, a, a);
  // Son saniyelerde kenarlardan gelen kızıllık
  function kizil() { const c = tuval(64, 64), g = c.getContext('2d'); g.fillStyle = isik(g, 32, 32, 46, '#cf102000', '#cf1020dd', 22); g.fillRect(0, 0, 64, 64); return c; }
  // Tarak: her biten sırayı aşağı vurup sıkıştırır
  const tarak = (w, h, dpr) => kopya('tarak', 0, 0, 900, 90, w * dpr, h * dpr);
  // Kedi: (X, Y) alt orta. Uyurken nefes alır
  function kedi(g, X, Y, a, z, ad = 'uyur') {
    const i = R['kedi-' + ad], w = a * (ad === 'uyur' ? 1.32 : 1), h = w * i.height / i.width, n = ad === 'uyur' ? Math.sin(z / 620) * .022 : Math.sin(z / 300) * .015; g.drawImage(i, X - w * (1 - n * .4) / 2, Y - h * (1 + n), w * (1 - n * .4), h * (1 + n));
    if (ad === 'uyur') for (const k of [0, .5]) { const t = (z / 2200 + k) % 1; g.save(); g.globalAlpha = Math.sin(t * Math.PI); g.font = `700 ${Math.round(a * (.16 + t * .12))}px Fredoka,sans-serif`; g.textAlign = 'center'; g.lineWidth = a * .06; g.lineJoin = 'round'; g.strokeStyle = '#123c69'; g.fillStyle = '#fff'; const x = X - a * .2 + t * a * .35, y = Y - a * .95 - t * a * .4; g.strokeText('z', x, y); g.fillText('z', x, y); g.restore(); }
  }
  // Püsküllü kilim resmi: duvarda, kutlamada ve bölüm sonunda. Üstte ve altta 1,5 kare saçak vardır
  const SAC = 1.5;
  function kucuk(c, d, W, H, q) {
    c.width = W * q; c.height = (H + 2 * SAC) * q; const g = c.getContext('2d'), sp = {}, z = zar(5), n = 13;
    for (const [y, s] of [[SAC * q, -1], [(H + SAC) * q, 1]]) for (let i = 0; i < n; i++) { const x = (i + .5) * W * q / n; for (const k of [-1, 0, 1]) for (const [f, w] of [['#94733f', .2], ['#f4e3c1', .13]]) { g.strokeStyle = f; g.lineWidth = q * w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + s * q * .45); g.quadraticCurveTo(x + k * q * .1, y + s * q, x + k * q * .24 + (z() - .5) * q * .1, y + s * q * 1.36); g.stroke(); } g.fillStyle = '#cfae7c'; g.beginPath(); g.ellipse(x, y + s * q * .45, q * .17, q * .13, 0, 0, 7); g.fill(); }
    d.forEach((r, i) => { const v = (i * 7) % 3, k = r + '' + v; g.drawImage(sp[k] = sp[k] || ilmek(r, q, v), i % W * q, (H - 1 - Math.floor(i / W) + SAC) * q); });
    g.fillStyle = gec(g, 0, 0, W * q, H * q, '#fff3c438', '#fff3c400', '#2a120638'); g.fillRect(0, SAC * q, W * q, H * q);
  }
  // Kenarları bozulmadan esneyen resim: u, s, a, y = üst, sağ, alt, sol dilim (kaynak px), k = ekran/kaynak
  function dilim(g, ad, x, y, w, h, [u, s, a, l], k) {
    const i = R[ad], X = [0, l, i.width - s, i.width], Y = [0, u, i.height - a, i.height], P = [x, x + l * k, x + w - s * k, x + w], Q = [y, y + u * k, y + h - a * k, y + h];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) if (X[c + 1] > X[c] && Y[r + 1] > Y[r]) g.drawImage(i, X[c], Y[r], X[c + 1] - X[c], Y[r + 1] - Y[r], P[c], Q[r], P[c + 1] - P[c] + .4, Q[r + 1] - Q[r] + .4);
  }
  // Atölye görünümleri: duvar ve sandık resmi temaya göre değişir. zemin: sayfa rengi, golge: üst yazının gölgesi, dip: sahnenin altındaki karartı
  const TEMA = {
    turkuaz: { ek: '', zemin: '#2c86b8', golge: '#0c3a66', dip: '#0b1f4a' }, gunbatimi: { ek: '-gunbatimi', zemin: '#b8566a', golge: '#6a1d3c', dip: '#4a1030' },
    zeytin: { ek: '-zeytin', zemin: '#5f8a3c', golge: '#2a4a14', dip: '#1c3a10' }, gece: { ek: '-gece', zemin: '#2a2f78', golge: '#0d1040', dip: '#080a30' }
  };
  // Durağan sahne: atölye duvarı, tezgâh, raf, çeyiz sandığı
  function sahne(o) {
    const { W, H, dpr, q, kx, ky, kw, kh, rafY, sx, sw, sy, rk, sk } = o, te = TEMA[o.tema] || TEMA.turkuaz, c = tuval(W * dpr, H * dpr), g = c.getContext('2d'); g.scale(dpr, dpr); g.imageSmoothingQuality = 'high';
    const b = Math.max(W / 900, H / 1200); g.drawImage(R['duvar' + te.ek], (W - 900 * b) / 2, 0, 900 * b, 1200 * b);
    g.fillStyle = gec(g, 0, 0, 0, H, [0, te.golge + '55'], [.12, te.golge + '00'], [.6, te.dip + '22'], [1, te.dip + '88']); g.fillRect(0, 0, W, H);
    // Hava perspektifi: duvar ve raftaki yumaklar zemin rengine doğru solar, köşeler kararır; ışık tezgâhın arkasında toplanır, göz oyuna gider
    g.fillStyle = te.zemin + '59'; g.fillRect(0, 0, W, H);
    const my = ky + kh * .5, mr = Math.max(W, H) * .78; g.fillStyle = isik(g, W / 2, my, mr, te.dip + '00', te.dip + 'b3', Math.min(W, kw + 3 * q) * .5); g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'lighter'; g.fillStyle = isik(g, W / 2, my, Math.max(kw, kh) * .95, '#fff3c42e', '#fff3c400'); g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
    // Parça önce ayrı tuvale dizilir: gölge dilimlerin arasına düşmesin
    // Ara tuval yalnız parçanın kutusu kadardır (tam ekran değil): gölge bulanıklığı o alanda hesaplanır, açılış hızlanır. Kutu tam piksele oturur, çizim aynı kalır
    const golge = (y, bl, X, Y, En, Boy, f) => {
      const x0 = Math.max(0, Math.floor((X - 1) * dpr)), y0 = Math.max(0, Math.floor((Y - 1) * dpr)), x1 = Math.min(c.width, Math.ceil((X + En + 1) * dpr)), y1 = Math.min(c.height, Math.ceil((Y + Boy + 1) * dpr)); if (x1 <= x0 || y1 <= y0) return;
      const t = tuval(x1 - x0, y1 - y0), a = t.getContext('2d'); a.setTransform(dpr, 0, 0, dpr, -x0, -y0); a.imageSmoothingQuality = 'high'; f(a); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.shadowColor = '#0a1c40aa'; g.shadowBlur = bl * dpr; g.shadowOffsetY = y * dpr; g.drawImage(t, x0, y0); g.restore();
    };
    g.fillStyle = '#7a4a26'; g.fillRect(kx - q * .4, ky - q * .4, kw + q * .8, kh + q * .8);
    golge(7, 14, kx - 1.5 * q, ky - 1.5 * q, 16 * q, 18 * q, a => a.drawImage(R.tezgah, kx - 1.5 * q, ky - 1.5 * q, 16 * q, 18 * q));
    golge(5, 10, sx, rafY - 50 * rk, sw, 224 * rk, a => dilim(a, 'raf', sx, rafY - 50 * rk, sw, 224 * rk, [0, 250, 0, 250], rk));
    golge(-3, 14, sx, sy, sw, Math.max(260 * sk, H - sy + 60 * sk), a => dilim(a, 'sandik' + te.ek, sx, sy, sw, Math.max(260 * sk, H - sy + 60 * sk), [92, 80, 60, 80], sk));
    g.fillStyle = gec(g, 0, sy + 80 * sk, 0, sy + 80 * sk + 34, '#1c0a05aa', '#1c0a0500'); g.fillRect(sx + 62 * sk, sy + 80 * sk, sw - 124 * sk, 34); return c;
  }
  // Ana ekran: duvarda büyük tezgâh, altta sandık. d desen, y sütun başına dokunmuş ilmek, p sandığın yeri
  function evSahne(o) {
    const { W, H, dpr, q, kx, ky, EN, BOY, d, y, p } = o, te = TEMA[o.tema] || TEMA.turkuaz, c = tuval(W * dpr, H * dpr), g = c.getContext('2d'), kw = q * EN, kh = q * BOY; g.scale(dpr, dpr); g.imageSmoothingQuality = 'high';
    const b = Math.max(W / 900, H / 1200); g.drawImage(R['duvar' + te.ek], (W - 900 * b) / 2, 0, 900 * b, 1200 * b);
    g.fillStyle = gec(g, 0, 0, 0, H, [0, te.golge + '88'], [.2, te.golge + '00'], [.6, te.dip + '22'], [1, te.dip + '88']); g.fillRect(0, 0, W, H);
    g.fillStyle = isik(g, kx + kw / 2, ky + kh * .4, kh * 1.05, '#fff3b099', '#fff3b000'); g.fillRect(0, 0, W, H);
    const golge = (m, f) => { g.save(); g.shadowColor = '#0a1c40aa'; g.shadowBlur = m * 2 * dpr; g.shadowOffsetY = m * dpr; f(); g.restore(); };
    g.fillStyle = '#7a4a26'; g.fillRect(kx - q * .4, ky - q * .4, kw + q * .8, kh + q * .8); g.drawImage(desen(d, EN, BOY, q, dpr), kx, ky, kw, kh);
    d.forEach((r, i) => { const s = i % EN, u = Math.floor(i / EN); if (u < y[s]) g.drawImage(ilmek(r, q * dpr), kx + s * q, ky + (BOY - 1 - u) * q, q + .4, q + .4); }); g.drawImage(kumasIsik(kw, kh), kx, ky, kw, kh);
    golge(7, () => g.drawImage(R.tezgah, kx - 1.5 * q, ky - 1.5 * q, 16 * q, 18 * q));
    const sk = Math.min(.5, p.w / 1024), t = tuval(W * dpr, H * dpr), tg = t.getContext('2d'); tg.scale(dpr, dpr); tg.imageSmoothingQuality = 'high'; dilim(tg, 'sandik' + te.ek, p.x, p.y, p.w, H - p.y + 60 * sk, [92, 80, 60, 80], sk); golge(-4, () => g.drawImage(t, 0, 0, W, H)); return c;
  }
  // Raftaki yer: altın kenarlı oyuk
  const yuva = a => kopya('yuva', 0, 0, 200, R.yuva.height, a, a * R.yuva.height / 200);
  // Dokumanın üstüne gelen sabit ışık: köşeden köşeye gün ışığı, tezgâhın iç gölgesi
  function kumasIsik(w, h) { const c = tuval(w + 12, h + 12), g = c.getContext('2d'); g.fillStyle = gec(g, 0, 0, 0, 16, '#2a120677', '#2a120600'); g.fillRect(0, 0, w + 12, 16); g.fillStyle = gec(g, 0, 0, 14, 0, '#2a120655', '#2a120600'); g.fillRect(0, 0, 14, h + 12); g.fillStyle = gec(g, w + 12, 0, w, 0, '#2a120655', '#2a120600'); g.fillRect(w - 2, 0, 14, h + 12); return c; }
  // Kutlamadaki dönen ışık
  function isinlar(R) { const c = tuval(2 * R, 2 * R), g = c.getContext('2d'); g.translate(R, R); g.fillStyle = isik(g, 0, 0, R, '#ffd05acc', '#ffd05a00'); for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R, i * Math.PI / 6, i * Math.PI / 6 + .26); g.fill(); } return c; }
  root.Cizim = { hazir, temalar, R, orta, yuva, TEMA, RENK, SAC, tuval, rr, gec, isik, boncuk, kizil, ilmek, acik, desen, makara, mekik, tarak, kedi, kucuk, sahne, evSahne, kumasIsik, isinlar };
})(this);
