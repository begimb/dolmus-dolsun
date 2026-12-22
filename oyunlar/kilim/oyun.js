// Kilim ekranı: tek tuval üstünde dokuma sahnesi, dokunuş, canlandırma, ses, titreşim, pencereler.
{
  const M = window.Motor, B = window.Bolumler, C = window.Cizim, { W: EN, H: BOY, N } = M, $ = i => document.getElementById(i);
  const cv = $('c'), x = cv.getContext('2d'), az = matchMedia('(prefers-reduced-motion:reduce)').matches;
  // Uygulamada telefonun özelliklerine Capacitor köprüsüyle ulaşılır; tarayıcıda null döner.
  const yerel = (eklenti, is, veri = {}) => { const P = window.Capacitor; return P?.isNativePlatform?.() && P.nativePromise ? P.nativePromise(eklenti, is, veri).catch(() => null) : null; };
  // ---- Kayıt ----
  const KEY = 'kilim1'; let K = {}; try { K = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  K = { b: 1, y: {}, seri: 0, ses: true, vib: true, dil: (navigator.language || 'tr').startsWith('tr') ? 'tr' : 'en', gor: {}, gt: '', gs: 0, ...K };
  const kaydet = () => { try { localStorage.setItem(KEY, JSON.stringify({ ...K, no, s })); } catch (e) {} };
  // iPhone, yer azalınca sayfa kaydını silebilir: uygulamada ilerlemenin bir kopyası telefonun kendi deposunda durur
  const yedekle = () => yerel('Preferences', 'set', { key: KEY, value: localStorage.getItem(KEY) || '' });
  if (!localStorage.getItem(KEY)) yerel('Preferences', 'get', { key: KEY })?.then(o => { if (o?.value && K.b === 1 && !Object.keys(K.y).length) { localStorage.setItem(KEY, o.value); location.reload(); } });
  // ---- Diller ----
  const D = {
    tr: { bol: n => n + '. bölüm', gunluk: 'Günün kilimi', zor: 'Zor bölüm', seri: n => 'Seri ' + n, o1: 'Makaraya dokun, ip dokusun', o2: 'İpi kalan makara rafta bekler', o3: 'Sırası gelince kendi dokur', dolu: 'Raf dolu, bu ip sığmaz', es: 'Bağlı makaranın eşi de önde olmalı', kap: 'Kapalı makara öne gelince açılır', bag: 'Bağlı iki makara birlikte gider', kedi: 'Kedi uyanana kadar rafta yer kaplar', kediG: 'Kedi gitti, raf boşaldı', zin: n => 'Zincir ×' + n, ov: ['Güzel!', 'Harika!', 'Efsane!'],
      kaz: 'Kilim bitti!', kay: 'İp karıştı!', kayN: 'Rafta yer kalmadı', kayY: n => 'Kilimin %' + n + ' kadarı dokundu', yer: 'Rafa yer aç', bas: 'Baştan dene', sonra: n => n + '. bölüme geç', yilN: n => n > 1 ? 'Üç yıldız için rafta en çok ' + n + ' makara beklet' : 'Üç yıldız için rafta 1 makaradan fazla bekletme', gtS: n => 'Üst üste ' + n + ' gün. Yarın yenisi var', gtO: 'Günün kilimini doku', gtB: 'Yarın yeni kilim var', duvar: 'Kilimlerim', duvarN: (n, t) => n + ' / ' + t + ' kilim', yeni: 'Duvarına asıldı', mola: 'Mola', devam: 'Devam et', nasil: 'Nasıl oynanır?', ses: 'Ses', vib: 'Titreşim', ac: 'açık', kapali: 'kapalı', dil: 'English', tamam: 'Tamam', geriN: 'Son hamle geri alındı', hedi: 'Bu kez rafta bir yer fazla',
      kural: ['Öndeki makaralardan birine dokun. İp, kendi rengindeki açık ilmekleri dokur.', 'Bir ilmek ancak altı dokunmuşsa açılır.', 'İpi kalan makara rafa çıkar, sırası gelince kendiliğinden dokur.', 'Raf dolar ve hiçbir makara gidemezse ip karışır.'],
      mot: { goz: ['Göz', 'Kem gözden korur'], sandik: ['Sandıklı', 'Çeyiz ve yuva dileği'], yildiz: ['Yıldız', 'Mutluluk ve bereket'], koc: ['Koçboynuzu', 'Güç ve bereket'], muska: ['Muska', 'Koruma ve şans'], eli: ['Eli belinde', 'Annelik ve bereket'], su: ['Su yolu', 'Temiz su ve yaşam'], hayat: ['Hayat ağacı', 'Ölümsüzlük'], pitrak: ['Pıtrak', 'Koruma ve bolluk'], kus: ['Kuş', 'Şans ve mutluluk'], tarak: ['Tarak', 'Yuvayı korur'], el: ['El', 'Beş parmak nazara karşı'] } },
    en: { bol: n => 'Level ' + n, gunluk: 'Daily kilim', zor: 'Hard level', seri: n => 'Streak ' + n, o1: 'Tap a spool to weave', o2: 'Leftover thread waits on the shelf', o3: 'It weaves on when its turn comes', dolu: 'Shelf is full, this won’t fit', es: 'Its tied partner must be in front too', kap: 'Wrapped spools open at the front', bag: 'Tied spools go together', kedi: 'The cat takes a shelf spot until it wakes', kediG: 'The cat left, one more spot', zin: n => 'Chain ×' + n, ov: ['Nice!', 'Great!', 'Legendary!'],
      kaz: 'Kilim finished!', kay: 'Tangled!', kayN: 'No room left on the shelf', kayY: n => n + '% of the kilim is woven', yer: 'Add a shelf spot', bas: 'Try again', sonra: n => 'Go to level ' + n, yilN: n => 'For three stars, keep at most ' + n + (n > 1 ? ' spools' : ' spool') + ' on the shelf', gtS: n => n + (n > 1 ? ' days' : ' day') + ' in a row. New one tomorrow', gtO: 'Weave the daily kilim', gtB: 'New kilim tomorrow', duvar: 'My kilims', duvarN: (n, t) => n + ' / ' + t + ' kilims', yeni: 'Hung on your wall', mola: 'Paused', devam: 'Continue', nasil: 'How to play', ses: 'Sound', vib: 'Vibration', ac: 'on', kapali: 'off', dil: 'Türkçe', tamam: 'Got it', geriN: 'Last move undone', hedi: 'One extra shelf spot this time',
      kural: ['Tap one of the front spools. It weaves the open stitches of its colour.', 'A stitch opens once the one below it is woven.', 'Leftover thread waits on the shelf and weaves by itself when its turn comes.', 'If the shelf is full and no spool can go, the thread tangles.'],
      mot: { goz: ['Eye', 'Wards off the evil eye'], sandik: ['Dowry chest', 'A wish for a home'], yildiz: ['Star', 'Happiness and plenty'], koc: ['Ram’s horn', 'Power and plenty'], muska: ['Amulet', 'Protection and luck'], eli: ['Hands on hips', 'Motherhood'], su: ['Running water', 'Fresh water and life'], hayat: ['Tree of life', 'Immortality'], pitrak: ['Burdock', 'Protection and plenty'], kus: ['Bird', 'Luck and happiness'], tarak: ['Comb', 'Protects the home'], el: ['Hand', 'Five fingers against the evil eye'] } }
  };
  const L = () => D[K.dil];
  // ---- Ses ve titreşim ----
  let ac; const ton = (f, t, d, tip = 'triangle', v = .1, f2) => { const o = ac.createOscillator(), g = ac.createGain(), z = ac.currentTime + t; o.type = tip; o.frequency.setValueAtTime(f, z); if (f2) o.frequency.exponentialRampToValueAtTime(f2, z + d); g.gain.setValueAtTime(v, z); g.gain.exponentialRampToValueAtTime(.001, z + d); o.connect(g).connect(ac.destination); o.start(z); o.stop(z + d); };
  // Hicaz dizisine yakın notalar: dokundukça yükselir
  const NOTA = [294, 311, 370, 392, 440, 466, 554, 587, 622, 740, 784, 880], SES = { bas: () => ton(330, 0, .07, 'sine', .15, 440), ilmek: n => ton(NOTA[n % 12], 0, .07, 'triangle', .05), sira: () => ton(150, 0, .1, 'square', .05, 90), raf: () => ton(200, 0, .1, 'sine', .18, 140), olmaz: () => ton(160, 0, .13, 'square', .04), zincir: n => [0, 2, 4].forEach((k, i) => ton(NOTA[Math.min(11, k + n)], i * .06, .18)), kazan: () => [0, 2, 4, 7, 6, 7, 9, 11].forEach((k, i) => ton(NOTA[k], i * .1, .24)), kaybet: () => [440, 392, 311].forEach((f, i) => ton(f, i * .18, .28)) };
  const TIT = { bas: 10, raf: 14, olmaz: [30, 40, 30], sira: 12, zincir: [20, 30, 30], kazan: [40, 60, 40, 60, 140], kaybet: [200, 80, 200] };
  // Uygulamada titreşim telefonun dokunsal motorundan gelir, tarayıcıda Vibration API'den
  const HAP = { bas: ['impact', { style: 'LIGHT' }], raf: ['impact', { style: 'MEDIUM' }], olmaz: ['impact', { style: 'HEAVY' }], sira: ['impact', { style: 'LIGHT' }], zincir: ['impact', { style: 'HEAVY' }], kazan: ['notification', { type: 'SUCCESS' }], kaybet: ['notification', { type: 'ERROR' }] };
  function cal(k, n = 1) {
    if (K.vib && TIT[k] && !yerel('Haptics', ...HAP[k])) try { navigator.vibrate && navigator.userActivation?.hasBeenActive !== false && navigator.vibrate(TIT[k]); } catch (e) {}
    if (K.ses) try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); SES[k](n); } catch (e) {}
  }
  // ---- Durum: s motorun gerçek durumu, ekrandaki her şey onu olay sırasıyla izler ----
  let no = K.no || 0, s = K.s && K.s.v === 1 ? K.s : null, once = null, kilit = false;
  let W, H, dpr, q, kx, ky, kw, kh, rafY, sx, sw, sy, ms, rs, cen = 0, alt = 0, arka, sp = {}, desenC;
  let vy = [], mak = new Map(), rafG = [], isler = [], is = null, parca = [], yazi = [], tak = [], kediCik = 0, sonZin = 0, el = null;
  const bugun = (g = 0) => { const t = new Date(); t.setDate(t.getDate() + g); return t.getFullYear() * 10000 + (t.getMonth() + 1) * 100 + t.getDate(); };
  const bolum = n => B[n <= B.length ? n - 1 : 12 + (n - 1 - B.length) % (B.length - 12)];
  const desen = a => M.desen(a.ad, a.palet, a.kenar);
  function boyutla() {
    dpr = Math.min(3, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cen = $('cen').offsetHeight; alt = $('alt').offsetHeight; cv.width = W * dpr; cv.height = H * dpr;
    const ust = cen + 66, ga = Math.min(W, 640);
    q = Math.floor(Math.min((ga - 60) / EN, (H - alt - ust - 22 - 26 - 74 - Math.max(150, H * .19)) / BOY)); kw = q * EN; kh = q * BOY; kx = Math.round((W - kw) / 2);
    const bos = H - alt - ust - 48 - kh; rs = Math.max(48, Math.min(76, bos * .25)); ky = ust + 22; rafY = ky + kh + 26 + rs + Math.min(14, bos * .02); sw = Math.min(W - 24, Math.max(kw + 40, 340)); sx = (W - sw) / 2; sy = rafY + 32;
    ms = Math.min((sw - 16) / 4.3, (H - alt - sy) / 2.35, 104);
    sp = {}; for (let r = 1; r < 8; r++) { sp['i' + r] = C.ilmek(r, q * dpr); for (let d = 0; d < 5; d++) sp[`m${r}${d}`] = C.makara(r, ms * dpr, d / 4); } sp.kap = C.makara(1, ms * dpr, 1, true);
    arka = C.sahne({ W, H, dpr, q, kx, ky, kw, kh, rafY, sx, sw, sy }); desenCiz(); if (s) { mak.forEach(m => { const h = hedef(m); if (h) [m.x, m.y, m.o] = h; }); }
  }
  // Dokunmamış desen: soluk renk, üstünde çözgü ipleri
  function desenCiz() {
    desenC = C.tuval(kw * dpr, kh * dpr); if (!s) return; const g = desenC.getContext('2d'); g.scale(dpr, dpr); g.globalAlpha = .34;
    s.d.forEach((r, i) => { const [X, Y] = yerI(i); g.fillStyle = [, '#b3262e', '#2f62b8', '#efdcb0', '#e0a526', '#2f8a5c', '#e2702c', '#93449c'][r]; g.fillRect(X - kx + .5, Y - ky + .5, q - 1, q - 1); });
    g.globalAlpha = .75; g.strokeStyle = '#fffaf0'; g.lineWidth = Math.max(1, q * .07); for (let i = 0; i < EN * 2; i++) { const X = (i + .5) * q / 2; g.beginPath(); g.moveTo(X, 0); g.lineTo(X, kh); g.stroke(); }
  }
  const yerI = i => [kx + i % EN * q, ky + (BOY - 1 - Math.floor(i / EN)) * q];
  const sutX = k => W / 2 + (k - (s.yig.length - 1) / 2) * Math.min(ms * 1.1, (sw - 16) / s.yig.length), rafX = i => W / 2 + (i - (s.yer - 1) / 2) * Math.min(rs * 1.08, sw / s.yer);
  function hedef(m) { // [x, alt y, ölçek]
    if (m.yer === 'yigin') { const k = s.yig.findIndex(y => y.some(z => z.id === m.id)); if (k < 0) return null; const i = s.yig[k].findIndex(z => z.id === m.id); return [sutX(k), sy + ms * (.98 + (i ? .12 + i * .62 : 0)), i ? .8 : 1]; }
    if (m.yer === 'raf') { const i = rafG.indexOf(m.id); return [rafX(i), rafY + rs * .06, rs / ms]; }
    if (m.yer === 'tezgah') return [kx + kw + 4, ky + kh + 26, .62];
    return null;
  }
  function kurGoruntu() { mak.clear(); rafG = s.raf.map(m => m.id); vy = s.y.slice(); isler = []; is = null; parca = []; yazi = []; tak = []; s.yig.flat().forEach(m => mak.set(m.id, { ...m, top: m.n, yer: 'yigin' })); s.raf.forEach(m => mak.set(m.id, { ...m, top: Math.max(m.n, m.top || 14), yer: 'raf' })); kediCik = kediVar() ? 0 : 1; mak.forEach(m => { const h = hedef(m); [m.x, m.y, m.o] = h; }); desenCiz(); }
  const kediVar = () => s.kedi && s.dokunan < s.kedi;

  // ---- Çizim ----
  let son = 0, uyan = 0, raf = 0; const kipir = (t = 0) => { uyan = Math.max(uyan, performance.now() + t); if (!raf) { son = performance.now(); raf = requestAnimationFrame(don); } };
  function don(z) { raf = 0; const dt = Math.min(50, z - son); son = z; ilerle(dt, z); ciz(z); if (is || isler.length || parca.length || yazi.length || tak.length || z < uyan || (!document.hidden && (el || kediVar()) && !$('perde').classList.contains('a'))) raf = requestAnimationFrame(don); }
  const sac = (X, Y, n, r, v = 160) => { if (az) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, k = v * (.3 + Math.random() * .7); parca.push({ x: X, y: Y, a: Math.cos(a) * k, b: Math.sin(a) * k - v * .4, t: 0, m: .5 + Math.random() * .5, r: r[i % r.length], w: 3 + Math.random() * 5 }); } };
  function ilerle(dt, z) {
    let hareket = false;
    mak.forEach((m, id) => { const h = hedef(m); if (!h) return; const e = az ? 1 : 1 - Math.pow(.0000012, dt / 1000); for (const [k, v] of [['x', h[0]], ['y', h[1]], ['o', h[2]]]) { m[k] += (v - m[k]) * e; if (Math.abs(v - m[k]) > .3) hareket = true; } if (m.sal > 0) { m.sal -= dt / 300; hareket = true; } });
    if (hareket) uyan = Math.max(uyan, z + 60);
    let kalan = dt * (1 + isler.length * .5) * (az ? 4 : 1);
    while (kalan > 0 && (is || isler.length)) { if (!is) basla1(isler.shift()); const v = Math.min(kalan, is.sure - is.t); is.t += v; kalan -= Math.max(v, .01); adim(); if (is.t >= is.sure) { const f = is.son; is = null; f && f(); } }
    parca = parca.filter(p => { p.t += dt / 1000; p.x += p.a * dt / 1000; p.y += p.b * dt / 1000; p.b += 420 * dt / 1000; return p.t < p.m; });
    yazi = yazi.filter(y => (y.t += dt / 1000) < 1.1); tak = tak.filter(t => (t.t += dt / 380) < 1); if (kediCik > 0 && kediCik < 1) { kediCik = Math.min(1, kediCik + dt / 600); uyan = z + 60; }
  }
  function basla1(o) {
    is = { o, t: 0, sure: 0, i: 0 }; const m = mak.get(o.id);
    if (o.h) {
      m.yer = 'tezgah'; if (o.tur === 'devam') { rafG = rafG.filter(i => i !== o.id); }
      is.once = 150; is.sure = is.once + o.h.length * 34 + 60; is.n0 = m.n;
      is.son = () => { if (!m.n) { sac(m.x, m.y - ms * .3, 12, [C.RENK[m.r][1], '#e0a467', '#fff'], 150); mak.delete(o.id); } else if (o.tur === 'devam') { m.yer = 'raf'; rafG.push(o.id); } };
      if (o.tur === 'devam') { cal('zincir', o.zin); if (o.zin > 1 && o.zin > sonZin) { yazi.push({ m: L().zin(o.zin), x: W / 2, y: ky + kh * .45, t: 0, b: 30 + Math.min(o.zin, 5) * 3 }); if (o.zin > 2) yazi.push({ m: L().ov[Math.min(2, o.zin - 3)], x: W / 2, y: ky + kh * .45 + 42, t: -.1, b: 26 }); } sonZin = o.zin; } else if (o.tur === 'yolla') sonZin = 0;
    } else if (o.tur === 'raf') { m.yer = 'raf'; rafG.push(o.id); cal('raf'); is.sure = 90; }
    else if (o.tur === 'kedi') { kediCik = .01; ipucu(L().kediG); is.sure = 10; }
    else if (o.tur === 'son') { is.sure = o.b === 'kazandi' ? 700 : 350; if (o.b === 'kazandi') { cal('kazan'); for (let i = 0; i < 5; i++) sac(kx + kw * (i + .5) / 5, ky + kh * .3, 14, ['#e0a526', '#fbf1dc', '#d6474c'], 300); } else cal('kaybet'); is.son = () => (o.b === 'kazandi' ? kazandi : kaybetti)(); }
  }
  function adim() {
    const o = is.o; if (!o.h) return; const m = mak.get(o.id), n = Math.min(o.h.length, Math.floor((is.t - is.once) / 34) + 1);
    while (is.i < n && is.t >= is.once) { const i = o.h[is.i++], c = i % EN, r = Math.floor(i / EN); vy[c] = r + 1; m.n--; tak.push({ i, t: 0 }); if (is.i % 2) cal('ilmek', is.i / 2 | 0); if (vy.every(v => v > r)) { cal('sira'); for (let k = 0; k < EN; k++) tak.push({ i: r * EN + k, t: -k * .05, p: 1 }); } }
  }
  function makCiz(m, sol) {
    const a = ms * m.o, d = Math.max(m.n ? 1 : 0, Math.min(4, Math.round(m.n / m.top * 4))), X = m.x + (m.sal > 0 ? Math.sin(m.sal * 25) * 6 * m.sal : 0), kap = m.kap && m.yer === 'yigin' && !onde(m.id);
    x.drawImage(kap ? sp.kap : sp['m' + m.r + d], X - a / 2, m.y - a * .95, a, a);
    if (sol) { x.fillStyle = '#3c101380'; C.rr(x, X - a * .4, m.y - a * .9, a * .8, a * .88, a * .1); x.fill(); }
    x.font = `700 ${Math.round(a * .34)}px Fredoka,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = a * .09; x.lineJoin = 'round'; x.strokeStyle = kap ? '#5e3a18' : C.RENK[m.r][2]; const t = kap ? '?' : m.n; if (m.r === 3 && !kap) { x.fillStyle = '#4a3416'; x.fillText(t, X, m.y - a * .43); } else { x.strokeText(t, X, m.y - a * .43); x.fillStyle = '#fff'; x.fillText(t, X, m.y - a * .43); }
  }
  const onde = id => s.yig.some(y => y[0]?.id === id);
  function ciz(z = performance.now()) {
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.drawImage(arka, 0, 0, W, H); x.drawImage(desenC, kx, ky, kw, kh);
    for (let c = 0; c < EN; c++) { for (let r = 0; r < vy[c]; r++) { const [X, Y] = yerI(r * EN + c); x.drawImage(sp['i' + s.d[r * EN + c]], X, Y, q, q); }
      if (vy[c] < BOY) { const i = vy[c] * EN + c, [X, Y] = yerI(i); C.rr(x, X + q * .12, Y + q * .12, q * .76, q * .76, q * .2); x.fillStyle = C.RENK[s.d[i]][0]; x.fill(); x.strokeStyle = s.d[i] === 3 ? '#8a6d3b' : '#fff'; x.lineWidth = 1.5; x.stroke(); } }
    tak.forEach(t => { if (t.t < 0) return; const [X, Y] = yerI(t.i), k = (1 - t.t); x.globalAlpha = k * (t.p ? .6 : .8); x.fillStyle = t.p ? '#ffe9a8' : '#fff'; const e = t.p ? 0 : k * q * .2; x.fillRect(X - e, Y - e, q + 2 * e, q + 2 * e); x.globalAlpha = 1; });
    // Raf yerleri
    for (let i = 0; i < s.yer; i++) { x.fillStyle = '#16305a66'; x.beginPath(); x.ellipse(rafX(i), rafY - 1, rs * .36, 4, 0, 0, 7); x.fill(); }
    if (s.kedi && kediCik < 1) { x.globalAlpha = 1 - kediCik; C.kedi(x, rafX(s.yer - 1) + kediCik * 80, rafY + 2 - Math.sin(kediCik * 3) * 40, rs * 1.02, z); x.globalAlpha = 1; }
    // Makaralar: sandıkta arkadakiler önce
    const l = [...mak.values()]; x.save(); x.beginPath(); x.rect(sx - 20, 0, sw + 40, H); x.clip();
    s.yig.forEach(y => { for (let i = y.length - 1; i >= 0; i--) { const m = mak.get(y[i].id); if (m && m.y - ms < H) makCiz(m, i > 0); } });
    x.restore();
    // Bağlı makaraların ipi; eşi daha aşağıdaysa makaranın üstünde düğüm
    const bg = {}; s.yig.flat().forEach(m => m.bag && (bg[m.bag] = bg[m.bag] || []).push(mak.get(m.id))); for (const k in bg) if (bg[k].length === 2 && Math.max(bg[k][0].y, bg[k][1].y) - ms * .6 < H - alt) { const [a, b] = bg[k], Ya = a.y - ms * a.o * .2, Yb = b.y - ms * b.o * .2, ip = (w, r) => { x.strokeStyle = r; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(a.x + ms * a.o * .3, Ya); x.quadraticCurveTo((a.x + b.x) / 2, Math.max(Ya, Yb) + ms * .2, b.x - ms * b.o * .3, Yb); x.stroke(); }; ip(9, '#3b2016'); ip(5, '#f3c14b'); }
    else bg[k].forEach(a => { x.fillStyle = '#f3c14b'; x.strokeStyle = '#3b2016'; x.lineWidth = 2; for (const e of [-1, 1]) { x.beginPath(); x.ellipse(a.x + ms * a.o * (.3 + e * .08), a.y - ms * a.o * .22, ms * a.o * .09, ms * a.o * .055, e * .5, 0, 7); x.fill(); x.stroke(); } });
    l.filter(m => m.yer !== 'yigin').forEach(m => makCiz(m));
    // Mekik ve ip
    if (is?.o.h) { const o = is.o, m = mak.get(o.id), f = Math.max(0, (is.t - is.once) / 34), i = Math.min(o.h.length - 1, Math.floor(f)), P = yerI(o.h[Math.max(0, i)] ?? 0), Q = yerI(o.h[Math.min(o.h.length - 1, i + 1)] ?? 0), k = Math.min(1, f - i), X = P[0] + (Q[0] - P[0]) * k + q / 2, Y = P[1] + (Q[1] - P[1]) * k + q / 2; if (o.h.length && is.t >= is.once) { x.strokeStyle = C.RENK[m.r][2]; x.lineWidth = 4; x.beginPath(); x.moveTo(m.x, m.y - ms * m.o * .5); x.quadraticCurveTo((m.x + X) / 2, Math.max(m.y, Y) + 14, X, Y); x.stroke(); x.strokeStyle = C.RENK[m.r][0]; x.lineWidth = 2.5; x.stroke(); C.mekik(x, X, Y, Math.max(16, q * .95), m.r); } }
    parca.forEach(p => { x.globalAlpha = 1 - p.t / p.m; x.fillStyle = p.r; x.fillRect(p.x - p.w / 2, p.y - p.w / 2, p.w, p.w); }); x.globalAlpha = 1;
    yazi.forEach(y => { if (y.t < 0) return; const o = az ? 1 : Math.min(1, y.t * 7) * (1 + Math.max(0, .25 - y.t) * .8); x.save(); x.translate(y.x, y.y - y.t * 26); x.scale(o, o); x.globalAlpha = Math.min(1, (1.1 - y.t) * 3); x.font = `700 ${y.b}px Fredoka,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 8; x.lineJoin = 'round'; x.strokeStyle = '#7c161d'; x.strokeText(y.m, 0, 0); x.fillStyle = '#ffe08a'; x.fillText(y.m, 0, 0); x.restore(); });
    if (el != null && s.yig[el]?.[0]) { const m = mak.get(s.yig[el][0].id), t = Math.sin(z / 260) * 5; if (m) { x.save(); x.translate(m.x + ms * .12, m.y - ms * .12 + t); x.fillStyle = '#fff'; x.strokeStyle = '#3b2016'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(-6, 26); x.lineTo(-6, 0); x.arc(0, 0, 6, Math.PI, 0); x.lineTo(6, 13); x.lineTo(19, 17); x.quadraticCurveTo(24, 20, 21, 30); x.lineTo(17, 44); x.lineTo(-3, 44); x.lineTo(-16, 26); x.quadraticCurveTo(-14, 18, -6, 26); x.fill(); x.stroke(); x.restore(); } }
  }

  // ---- Oyun akışı ----
  let ipT = 0;
  function ipucu(m, ms2 = 2300) { const e = $('ipucu'); e.textContent = m; e.style.top = ky + kh * .12 + 'px'; e.classList.add('a'); clearTimeout(ipT); ipT = setTimeout(() => e.classList.remove('a'), ms2); }
  const bir = (k, m) => { if (!K.gor[k]) { K.gor[k] = 1; ipucu(m, 3600); return true; } };
  function baslik() { const T = L(); $('gun').textContent = no ? T.bol(no) : T.gunluk; $('mot').textContent = [T.mot[s.a.ad][0], s.a.zor && T.zor, no && K.seri > 1 && T.seri(K.seri)].filter(Boolean).join(' · '); $('geriB').disabled = !s.geri || !once; document.documentElement.lang = K.dil; }
  function baslat(n) {
    no = n; const a = n ? bolum(n) : gunlukAyar(); s = M.kur(a, a.t); if (n && K.seri >= 3) s.geri = 2; const hedi = K.kay?.n === n && K.kay.s >= 2; if (hedi) s.yer++; once = null; kilit = false; el = null; perdeKapat(); $('ipucu').classList.remove('a'); boyutla(); kurGoruntu(); baslik(); kaydet(); ogret(); if (hedi) ipucu(L().hedi, 3000); kipir(400);
  }
  const gunlukAyar = () => M.gunluk(B, bugun());
  function ogret() {
    if (no === 1 && s.hamle < 3) { el = s.a.ilk[s.hamle]; ipucu([L().o1, L().o2, L().o3][s.hamle], 60000); } else { if (el != null) $('ipucu').classList.remove('a'); el = null; }
    if (no !== 1 && !s.hamle) { if (s.kedi) bir('kedi', L().kedi); else if (s.yig.flat().some(m => m.bag)) bir('bag', L().bag); else if (s.yig.flat().some(m => m.kap)) bir('kap', L().kap); }
  }
  function bas(k) {
    if (kilit || $('perde').classList.contains('a') || !s.yig[k]?.length) return; const m = mak.get(s.yig[k][0].id), yed = M.kopya(s), kv = kediVar();
    if (!M.olur(s, k)) { m.sal = 1; cal('olmaz'); ipucu(s.yig[k][0].bag && M.es(s, k) < 0 ? L().es : L().dolu); return kipir(400); }
    const olay = M.yolla(s, k); once = yed; cal('bas'); isler.push(...olay); if (kv && !kediVar()) isler.push({ tur: 'kedi' });
    const b = M.bitti(s); if (b) { kilit = true; isler.push({ tur: 'son', b }); }
    baslik(); kaydet(); ogret(); kipir(300);
  }
  function geri() { if (kilit || !once || !s.geri) return; const g = s.geri - 1; s = once; s.geri = g; once = null; kurGoruntu(); baslik(); kaydet(); ipucu(L().geriN); ogret(); kipir(200); }
  cv.addEventListener('pointerdown', e => {
    if (kilit) return; let en = -1, u = 1e9; s.yig.forEach((y, k) => { if (!y.length) return; const d = Math.abs(e.clientX - sutX(k)); if (d < u) { u = d; en = k; } });
    if (e.clientY > sy - 14 && en >= 0 && u < ms * .62) bas(en);
  });
  addEventListener('keydown', e => { if (e.key >= '1' && e.key <= '4') bas(+e.key - 1); if (e.key === 'Escape') { if ($('devam')) perdeKapat(); else if (!$('perde').classList.contains('a')) menu(); } });

  // ---- Pencereler ----
  const perde = (h, bag) => { const p = $('perde'); p.innerHTML = `<div class="kart">${h}</div>`; p.classList.add('a'); for (const i in bag) if ($(i)) $(i).onclick = bag[i]; p.querySelector('.ana')?.focus({ preventScroll: true }); };
  const perdeKapat = () => { $('perde').classList.remove('a'); $('perde').innerHTML = ''; kipir(200); };
  const yildizlar = n => `<div class="yil">${[0, 1, 2].map(i => `<svg viewBox="0 0 24 24"><path d="M12 1.5l3.2 6.9 7.4.9-5.5 5.1 1.5 7.4L12 18.100l-6.600 3.700 1.500-7.400L1.400 9.300l7.400-.9z" fill="${i < n ? '#e6ac2b' : '#e3cfa6'}" stroke="${i < n ? '#a87310' : '#cdb88c'}" stroke-width="1.200"/></svg>`).join('')}</div>`;
  function kazandi() {
    const T = L(), y = M.yildiz(s), mo = T.mot[s.a.ad]; let alt2;
    if (!s.odendi) { s.odendi = 1; K.kay = null; if (no) { K.y[no] = Math.max(K.y[no] || 0, y); if (no >= K.b) { K.b = no + 1; K.seri++; } } else { K.gs = K.gt === bugun(-1) ? K.gs + 1 : 1; K.gt = s.a.t; } kaydet(); yedekle(); }
    alt2 = no ? (y < 3 ? T.yilN(s.a.par) : T.yeni) : T.gtS(K.gs); const gv = no && no > 4 && K.gt !== bugun();
    perde(`${yildizlar(y)}<h2>${T.kaz}</h2><canvas class="kilim" id="kc"></canvas><p><b>${mo[0]}</b><br>${mo[1]}</p><p>${alt2}</p><div class="d"><button id="ileri" class="ana">${T.sonra(K.b)}</button>${gv ? `<button id="gun2" class="yan">${T.gtO}</button>` : ''}</div>`, { ileri: () => baslat(K.b), gun2: () => baslat(0) });
    C.kucuk($('kc'), s.d, EN, BOY, 16);
  }
  function kaybetti() {
    const T = L(), n = Math.floor(100 * s.dokunan / N);
    perde(`<h2>${T.kay}</h2><p>${T.kayN}</p><div class="cub"><i style="width:${n}%"></i></div><p>${T.kayY(n)}</p><div class="d">${s.ek ? `<button id="yer" class="ana">${T.yer}</button>` : ''}<button id="tekrar" class="${s.ek ? 'yan' : 'ana'}">${T.bas}</button></div>`, {
      yer: () => { M.ekRaf(s); kilit = false; perdeKapat(); if (M.bitti(s) === 'kaybetti') { kilit = true; isler.push({ tur: 'son', b: 'kaybetti' }); } cal('zincir', 2); kaydet(); kipir(500); }, tekrar: () => { if (no) K.seri = 0; K.kay = { n: no, s: (K.kay?.n === no ? K.kay.s : 0) + 1 }; baslat(no); } });
  }
  function menu() {
    const T = L(), g = K.gt === bugun(), t = (a, v) => `${a}: ${v ? T.ac : T.kapali}`;
    perde(`<h2>${T.mola}</h2><div class="d"><button id="devam" class="ana">${T.devam}</button><button id="gt" class="yan" ${g || !no ? 'disabled' : ''}>${g ? T.gtB : T.gunluk}</button><div class="iki"><button id="tek" class="yan">${T.bas}</button><button id="nas" class="yan">${T.nasil}</button><button id="ses" class="yan">${t(T.ses, K.ses)}</button><button id="vib" class="yan">${t(T.vib, K.vib)}</button></div><button id="dil" class="yan">${T.dil}</button></div>`, {
      devam: perdeKapat, gt: () => baslat(0), tek: () => { if (no && s.hamle) K.seri = 0; baslat(no); }, nas: () => perde(`<h2>${T.nasil}</h2><ol>${T.kural.map(k => `<li>${k}</li>`).join('')}</ol><div class="d"><button id="tm" class="ana">${T.tamam}</button></div>`, { tm: perdeKapat }),
      ses: () => { K.ses = !K.ses; kaydet(); menu(); }, vib: () => { K.vib = !K.vib; kaydet(); menu(); }, dil: () => { K.dil = K.dil === 'tr' ? 'en' : 'tr'; kaydet(); baslik(); ogret(); menu(); } });
  }
  function duvar() {
    const T = L(), bit = Object.keys(K.y).length;
    perde(`<h2>${T.duvar}</h2><p>${T.duvarN(bit, B.length)}</p><div class="d"><button id="tm" class="ana">${T.tamam}</button></div><div class="duvar">${B.map((b, i) => `<button data-n="${i + 1}" ${K.y[i + 1] ? '' : 'disabled'} aria-label="${T.bol(i + 1)}, ${T.mot[b.ad][0]}"><canvas></canvas>${K.y[i + 1] ? '<i>' + '★'.repeat(K.y[i + 1]) + '</i>' : i + 1}</button>`).join('')}</div>`, { tm: perdeKapat });
    $('perde').querySelectorAll('.duvar button').forEach((e, i) => { C.kucuk(e.firstChild, desen(B[i]), EN, BOY, 6); e.onclick = () => baslat(i + 1); });
  }
  $('menuB').onclick = () => { if (!kilit) menu(); }; $('duvarB').onclick = () => { if (!kilit) duvar(); }; $('geriB').onclick = geri;
  const yenile = () => { boyutla(); kipir(200); }; addEventListener('resize', yenile);
  // iPhone güvenli alanı sayfa açıldıktan sonra bildirir
  const ga = new ResizeObserver(() => { if ($('cen').offsetHeight !== cen || $('alt').offsetHeight !== alt) yenile(); }); ga.observe($('cen')); ga.observe($('alt'));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kipir(200); else { ac?.suspend?.(); yedekle(); } });
  // Android geri tuşu: açık pencereyi kapatır, oyundayken molayı açar, moladayken uygulamayı küçültür
  if (window.Capacitor?.isNativePlatform?.()) window.Capacitor.addListener?.('App', 'backButton', () => { if ($('tm')) perdeKapat(); else if (!kilit && !$('perde').classList.contains('a')) menu(); else yerel('App', 'minimizeApp'); });
  // ---- Açılış: doğrudan oyun ----
  if (s) { boyutla(); kurGoruntu(); baslik(); ogret(); kipir(400); const b = M.bitti(s); if (b) { kilit = true; isler.push({ tur: 'son', b }); } } else baslat(K.b);
  document.fonts?.ready.then(() => kipir(100));
  window.__kl = { get s() { return s; }, get K() { return K; }, get mesgul() { return !!is || isler.length > 0; }, get kilit() { return kilit; }, bas, baslat, yer: k => [sutX(k), sy + ms * .5] };
}
