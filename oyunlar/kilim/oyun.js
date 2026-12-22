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
      kaz: 'Kilim bitti!', kay: 'İp karıştı!', kayN: 'Rafta yer kalmadı', kayY: n => 'Kilimin %' + n + ' kadarı dokundu', yer: 'Rafa yer aç', bas: 'Baştan dene', sonra: n => n + '. bölüme geç', yilN: n => n > 1 ? 'Üç yıldız için rafta en çok ' + n + ' makara beklet' : 'Üç yıldız için rafta 1 makaradan fazla bekletme', gtS: n => 'Üst üste ' + n + ' gün. Yarın yenisi var', gtO: 'Günün kilimini doku', gtB: 'Yarın yeni kilim var', duvar: 'Kilimlerim', duvarN: (n, t) => n + ' / ' + t + ' kilim', yeni: 'Duvarına asıldı', mola: 'Mola', devam: 'Devam et', nasil: 'Nasıl oynanır?', ses: 'Ses', vib: 'Titreşim', dil: 'English', tamam: 'Tamam', geriN: 'Son hamle geri alındı', hedi: 'Bu kez rafta bir yer fazla',
      kural: ['Öndeki makaralardan birine dokun. İp, kendi rengindeki açık ilmekleri dokur.', 'Bir ilmek ancak altı dokunmuşsa açılır.', 'İpi kalan makara rafa çıkar, sırası gelince kendiliğinden dokur.', 'Raf dolar ve hiçbir makara gidemezse ip karışır.'],
      mot: { goz: ['Göz', 'Kem gözden korur'], sandik: ['Sandıklı', 'Çeyiz ve yuva dileği'], yildiz: ['Yıldız', 'Mutluluk ve bereket'], koc: ['Koçboynuzu', 'Güç ve bereket'], muska: ['Muska', 'Koruma ve şans'], eli: ['Eli belinde', 'Annelik ve bereket'], su: ['Su yolu', 'Temiz su ve yaşam'], hayat: ['Hayat ağacı', 'Ölümsüzlük'], pitrak: ['Pıtrak', 'Koruma ve bolluk'], kus: ['Kuş', 'Şans ve mutluluk'], tarak: ['Tarak', 'Yuvayı korur'], el: ['El', 'Beş parmak nazara karşı'] } },
    en: { bol: n => 'Level ' + n, gunluk: 'Daily kilim', zor: 'Hard level', seri: n => 'Streak ' + n, o1: 'Tap a spool to weave', o2: 'Leftover thread waits on the shelf', o3: 'It weaves on when its turn comes', dolu: 'Shelf is full, this won’t fit', es: 'Its tied partner must be in front too', kap: 'Wrapped spools open at the front', bag: 'Tied spools go together', kedi: 'The cat takes a shelf spot until it wakes', kediG: 'The cat left, one more spot', zin: n => 'Chain ×' + n, ov: ['Nice!', 'Great!', 'Legendary!'],
      kaz: 'Kilim finished!', kay: 'Tangled!', kayN: 'No room left on the shelf', kayY: n => n + '% of the kilim is woven', yer: 'Add a shelf spot', bas: 'Try again', sonra: n => 'Go to level ' + n, yilN: n => 'For three stars, keep at most ' + n + (n > 1 ? ' spools' : ' spool') + ' on the shelf', gtS: n => n + (n > 1 ? ' days' : ' day') + ' in a row. New one tomorrow', gtO: 'Weave the daily kilim', gtB: 'New kilim tomorrow', duvar: 'My kilims', duvarN: (n, t) => n + ' / ' + t + ' kilims', yeni: 'Hung on your wall', mola: 'Paused', devam: 'Continue', nasil: 'How to play', ses: 'Sound', vib: 'Vibration', dil: 'Türkçe', tamam: 'Got it', geriN: 'Last move undone', hedi: 'One extra shelf spot this time',
      kural: ['Tap one of the front spools. It weaves the open stitches of its colour.', 'A stitch opens once the one below it is woven.', 'Leftover thread waits on the shelf and weaves by itself when its turn comes.', 'If the shelf is full and no spool can go, the thread tangles.'],
      mot: { goz: ['Eye', 'Wards off the evil eye'], sandik: ['Dowry chest', 'A wish for a home'], yildiz: ['Star', 'Happiness and plenty'], koc: ['Ram’s horn', 'Power and plenty'], muska: ['Amulet', 'Protection and luck'], eli: ['Hands on hips', 'Motherhood'], su: ['Running water', 'Fresh water and life'], hayat: ['Tree of life', 'Immortality'], pitrak: ['Burdock', 'Protection and plenty'], kus: ['Bird', 'Luck and happiness'], tarak: ['Comb', 'Protects the home'], el: ['Hand', 'Five fingers against the evil eye'] } }
  };
  const L = () => D[K.dil];
  // ---- Ses ve titreşim ----
  let ac; const ton = (f, t, d, tip = 'triangle', v = .1, f2) => { const o = ac.createOscillator(), g = ac.createGain(), z = ac.currentTime + t; o.type = tip; o.frequency.setValueAtTime(f, z); if (f2) o.frequency.exponentialRampToValueAtTime(f2, z + d); g.gain.setValueAtTime(v, z); g.gain.exponentialRampToValueAtTime(.001, z + d); o.connect(g).connect(ac.destination); o.start(z); o.stop(z + d); };
  // Hicaz dizisine yakın notalar: dokundukça yükselir
  const NOTA = [294, 311, 370, 392, 440, 466, 554, 587, 622, 740, 784, 880], SES = { bas: () => ton(330, 0, .07, 'sine', .15, 440), ilmek: n => ton(NOTA[n % 12], 0, .07, 'triangle', .05), sira: () => ton(150, 0, .1, 'square', .05, 90), raf: () => ton(200, 0, .1, 'sine', .18, 140), olmaz: () => ton(160, 0, .13, 'square', .04), zincir: n => [0, 2, 4].forEach((k, i) => ton(NOTA[Math.min(11, k + n)], i * .06, .18)), kazan: () => [0, 2, 4, 7, 6, 7, 9, 11].forEach((k, i) => ton(NOTA[k], i * .1, .24)), yildiz: n => ton([587, 740, 880][n], 0, .3, 'triangle', .14), kaybet: () => [440, 392, 311].forEach((f, i) => ton(f, i * .18, .28)) };
  const TIT = { yildiz: 18, bas: 10, raf: 14, olmaz: [30, 40, 30], sira: 12, zincir: [20, 30, 30], kazan: [40, 60, 40, 60, 140], kaybet: [200, 80, 200] };
  // Uygulamada titreşim telefonun dokunsal motorundan gelir, tarayıcıda Vibration API'den
  const HAP = { yildiz: ['impact', { style: 'MEDIUM' }], bas: ['impact', { style: 'LIGHT' }], raf: ['impact', { style: 'MEDIUM' }], olmaz: ['impact', { style: 'HEAVY' }], sira: ['impact', { style: 'LIGHT' }], zincir: ['impact', { style: 'HEAVY' }], kazan: ['notification', { type: 'SUCCESS' }], kaybet: ['notification', { type: 'ERROR' }] };
  function cal(k, n = 1) {
    if (K.vib && TIT[k] && !yerel('Haptics', ...HAP[k])) try { navigator.vibrate && navigator.userActivation?.hasBeenActive !== false && navigator.vibrate(TIT[k]); } catch (e) {}
    if (K.ses) try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); SES[k](n); } catch (e) {}
  }
  // ---- Durum: s motorun gerçek durumu, ekrandaki her şey onu olay sırasıyla izler ----
  let no = K.no || 0, s = K.s && K.s.v === 1 ? K.s : null, once = null, kilit = false;
  let W, H, dpr, q, kx, ky, kw, kh, rafY, sx, sw, sy, ms, rs, cen = 0, alt = 0, arka, sp = {}, desenC, kumasC, isikC, isinC, kutC, vurus = null, sonHamle = 0;
  let vy = [], mak = new Map(), rafG = [], isler = [], is = null, parca = [], yazi = [], tak = [], kediCik = 0, sonZin = 0, el = null;
  const bugun = (g = 0) => { const t = new Date(); t.setDate(t.getDate() + g); return t.getFullYear() * 10000 + (t.getMonth() + 1) * 100 + t.getDate(); };
  const bolum = n => B[n <= B.length ? n - 1 : 12 + (n - 1 - B.length) % (B.length - 12)];
  const desen = a => M.desen(a.ad, a.palet, a.kenar);
  function boyutla() {
    dpr = Math.min(2.5, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cen = $('cen').offsetHeight; alt = $('alt').offsetHeight; cv.width = W * dpr; cv.height = H * dpr;
    const ust = cen + 66, ga = Math.min(W, 640);
    q = Math.floor(Math.min((ga - 60) / EN, (H - alt - ust - 22 - 26 - 74 - Math.max(150, H * .19)) / BOY)); kw = q * EN; kh = q * BOY; kx = Math.round((W - kw) / 2);
    const bos = H - alt - ust - 48 - kh; rs = Math.max(46, Math.min(76, bos * .24)); ky = ust + 22; rafY = Math.round(ky + kh + 28 + rs * 1.08 + Math.min(14, bos * .02)); sw = Math.min(W - 16, Math.max(kw + 48, 340)); sx = (W - sw) / 2; sy = rafY + 28;
    ms = Math.min((sw - 28) / 4.2, (H - alt - sy - 24) / 2, 108);
    sp = {}; for (let r = 1; r < 8; r++) { for (let v = 0; v < 3; v++) sp[`i${r}${v}`] = C.ilmek(r, q * dpr, v); sp['a' + r] = C.acik(r, q * dpr, dpr); } sp.kap = C.makara(1, ms * dpr, 1, true); sp.tarak = C.tarak(kw + 14, 24, dpr);
    arka = C.sahne({ W, H, dpr, q, kx, ky, kw, kh, rafY, sx, sw, sy }); isikC = C.kumasIsik(kw, kh); desenCiz(); if (s) { kumasKur(); mak.forEach(m => { const h = hedef(m); if (h) [m.x, m.y, m.o] = h; }); }
  }
  // Makara resimleri ilk gerektiğinde çizilir: 9 doluluk adımı, 7 renk
  const makR = (r, d) => sp[`m${r}${d}`] = sp[`m${r}${d}`] || C.makara(r, ms * dpr, d / 8), mekR = r => sp['k' + r] = sp['k' + r] || C.mekik(Math.max(17, q) * dpr, r);
  const desenCiz = () => { if (s) desenC = C.desen(s.d, EN, BOY, q, dpr); };
  // Dokunan ilmekler tek tuvale bir kez basılır, her karede yeniden çizilmez
  const ilR = i => sp[`i${s.d[i]}${(i * 7) % 3}`];
  function kumasBas(i) { const g = kumasC.getContext('2d'), c = i % EN, u = BOY - 1 - Math.floor(i / EN); g.drawImage(ilR(i), Math.round(c * q * dpr), Math.round(u * q * dpr), Math.ceil(q * dpr), Math.ceil(q * dpr)); }
  function kumasKur() { kumasC = C.tuval(kw * dpr, kh * dpr); tak = tak.filter(t => t.p); for (let c = 0; c < EN; c++) for (let r = 0; r < vy[c]; r++) kumasBas(r * EN + c); }
  const yerI = i => [kx + i % EN * q, ky + (BOY - 1 - Math.floor(i / EN)) * q];
  const sutX = k => W / 2 + (k - (s.yig.length - 1) / 2) * Math.min(ms * 1.16, (sw - 22) / s.yig.length), rafX = i => W / 2 + (i - (s.yer - 1) / 2) * Math.min(rs * 1.08, sw / s.yer);
  function hedef(m) { // [x, alt y, ölçek]
    if (m.yer === 'yigin') { const k = s.yig.findIndex(y => y.some(z => z.id === m.id)); if (k < 0) return null; const i = s.yig[k].findIndex(z => z.id === m.id); return [sutX(k), sy + 23 + ms * (1.02 + i * .6), i ? .82 : 1]; }
    if (m.yer === 'raf') { const i = rafG.indexOf(m.id); return [rafX(i), rafY + 5, rs / ms]; }
    if (m.yer === 'tezgah') return [Math.min(W - ms * .33, kx + kw + 6), ky + kh + 34, .66];
    return null;
  }
  function kurGoruntu() { mak.clear(); rafG = s.raf.map(m => m.id); vy = s.y.slice(); isler = []; is = null; parca = []; yazi = []; tak = []; vurus = null; kutC = null; s.yig.flat().forEach(m => mak.set(m.id, { ...m, top: m.n, yer: 'yigin' })); s.raf.forEach(m => mak.set(m.id, { ...m, top: Math.max(m.n, m.top || 14), yer: 'raf' })); kediCik = kediVar() ? 0 : 1; mak.forEach(m => { const h = hedef(m); [m.x, m.y, m.o] = h; }); desenCiz(); kumasKur(); }
  const kediVar = () => s.kedi && s.dokunan < s.kedi;

  // ---- Çizim ----
  let son = 0, uyan = 0, raf = 0; const kipir = (t = 0) => { uyan = Math.max(uyan, performance.now() + t); if (!raf) { son = performance.now(); raf = requestAnimationFrame(don); } };
  function don(z) { raf = 0; const dt = Math.min(50, z - son); son = z; ilerle(dt, z); ciz(z); if (is || isler.length || parca.length || yazi.length || tak.length || z < uyan || vurus || (!document.hidden && (el || kediVar()) && !$('perde').classList.contains('a'))) raf = requestAnimationFrame(don); }
  // Parçacık: kısa kıvrık iplik, dönerek düşer
  const sac = (X, Y, n, r, v = 160) => { if (az) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, k = v * (.3 + Math.random() * .7); parca.push({ x: X, y: Y, a: Math.cos(a) * k, b: Math.sin(a) * k - v * .4, t: 0, m: .5 + Math.random() * .5, r: r[i % r.length], w: 3 + Math.random() * 3, q: a, d: (Math.random() - .5) * 14 }); } };
  function ilerle(dt, z) {
    let hareket = false;
    mak.forEach((m, id) => { const h = hedef(m); if (!h) return; const e = az ? 1 : 1 - Math.pow(.0000012, dt / 1000); for (const [k, v] of [['x', h[0]], ['y', h[1]], ['o', h[2]]]) { m[k] += (v - m[k]) * e; if (Math.abs(v - m[k]) > .3) hareket = true; } if (m.sal > 0) { m.sal -= dt / 300; hareket = true; } if (m.uc > 0) { m.uc -= dt / 330; hareket = true; if (m.uc <= 0) m.kon = 1; } if (m.kon > 0) { m.kon -= dt / 260; hareket = true; } });
    if (vurus && (vurus.t += dt / 240) >= 1) vurus = null;
    if (hareket) uyan = Math.max(uyan, z + 60);
    let kalan = dt * (1 + isler.length * .5) * (az ? 4 : 1);
    while (kalan > 0 && (is || isler.length)) { if (!is) basla1(isler.shift()); const v = Math.min(kalan, is.sure - is.t); is.t += v; kalan -= Math.max(v, .01); adim(); if (is.t >= is.sure) { const f = is.son; is = null; f && f(); } }
    parca = parca.filter(p => { p.t += dt / 1000; p.x += p.a * dt / 1000; p.y += p.b * dt / 1000; p.b += 420 * dt / 1000; return p.t < p.m; });
    yazi = yazi.filter(y => (y.t += dt / 1000) < 1.1); tak = tak.filter(t => { t.t += dt / (t.p ? 380 : 190); if (t.t < 1) return true; if (!t.p) kumasBas(t.i); }); if (kediCik > 0 && kediCik < 1) { kediCik = Math.min(1, kediCik + dt / 600); uyan = z + 60; }
  }
  function basla1(o) {
    is = { o, t: 0, sure: 0, i: 0 }; const m = mak.get(o.id);
    if (o.h) {
      m.yer = 'tezgah'; m.uc = 1; if (o.tur === 'devam') { rafG = rafG.filter(i => i !== o.id); }
      is.once = 150; is.sure = is.once + o.h.length * 34 + 60; is.n0 = m.n;
      is.son = () => { if (!m.n) { sac(m.x, m.y - ms * .3, 12, [C.RENK[m.r][0], C.RENK[m.r][1]], 150); mak.delete(o.id); } else if (o.tur === 'devam') { m.yer = 'raf'; m.uc = 1; rafG.push(o.id); } };
      if (o.tur === 'devam') { cal('zincir', o.zin); if (o.zin > 1 && o.zin > sonZin) { yazi.push({ m: L().zin(o.zin), x: W / 2, y: ky + kh * .45, t: 0, b: 30 + Math.min(o.zin, 5) * 3 }); if (o.zin > 2) yazi.push({ m: L().ov[Math.min(2, o.zin - 3)], x: W / 2, y: ky + kh * .45 + 42, t: -.1, b: 26 }); } sonZin = o.zin; } else if (o.tur === 'yolla') sonZin = 0;
    } else if (o.tur === 'raf') { m.yer = 'raf'; m.uc = 1; rafG.push(o.id); cal('raf'); is.sure = 90; }
    else if (o.tur === 'kedi') { kediCik = .01; ipucu(L().kediG); is.sure = 10; }
    else if (o.tur === 'son') { is.sure = o.b === 'kazandi' ? 2300 : 350; $('ipucu').classList.remove('a'); if (o.b === 'kazandi') { cal('kazan'); vurus = { r: BOY - 1, t: 0 }; kutC = C.tuval(1, 1); C.kucuk(kutC, s.d, EN, BOY, Math.round(q * dpr)); isinC = isinC || C.isinlar(300); } else cal('kaybet'); is.son = () => (o.b === 'kazandi' ? kazandi : kaybetti)(); }
  }
  function adim() {
    const o = is.o; if (!o.h) return; const m = mak.get(o.id), n = Math.min(o.h.length, Math.floor((is.t - is.once) / 34) + 1);
    while (is.i < n && is.t >= is.once) { const i = o.h[is.i++], c = i % EN, r = Math.floor(i / EN); vy[c] = r + 1; m.n--; tak.push({ i, t: 0 }); if (is.i % 2) cal('ilmek', is.i / 2 | 0); if (vy.every(v => v > r)) { cal('sira'); vurus = { r, t: 0 }; tak.push({ i: r * EN, t: 0, p: 1 }); } }
  }
  function makCiz(m) {
    const a = ms * m.o, d = m.n ? Math.max(1, Math.min(8, Math.ceil(m.n / m.top * 8))) : 0, kap = m.kap && m.yer === 'yigin' && !onde(m.id), uc = Math.max(0, m.uc || 0), kon = az ? 0 : Math.max(0, m.kon || 0);
    const X = m.x + (m.sal > 0 ? Math.sin(m.sal * 25) * 6 * m.sal : 0), Y = m.y - (az ? 0 : Math.sin(uc * Math.PI) * 46), yay = Math.sin(kon * 9) * .09 * kon, e = m.yer === 'tezgah' && !uc && is?.o.id === m.id ? Math.sin(is.t / 45) * .035 : az ? 0 : Math.sin(uc * Math.PI * 2) * .2;
    x.save(); x.translate(X, Y); x.rotate(e); x.scale(1 + yay, 1 - yay); x.drawImage(kap ? sp.kap : makR(m.r, d), -a / 2, -a * 1.02, a, a * 1.1);
    x.font = `700 ${Math.round(a * .35)}px Fredoka,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = a * .1; x.lineJoin = 'round'; x.strokeStyle = kap ? '#5e0d1d' : C.RENK[m.r][4]; const t = kap ? '?' : m.n, y = -a * .45; x.strokeText(t, 0, y + a * .018); x.fillStyle = '#fff'; x.fillText(t, 0, y); x.restore();
  }
  const onde = id => s.yig.some(y => y[0]?.id === id);
  // Kutlama: ışık kilimi tarar, kilim tezgâhtan kalkıp öne gelir ve dalgalanır
  function kutlama() {
    const t = is.t, h = (a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))), g = h(600, 1100), y = 1 - Math.pow(1 - g, 3), cx = W / 2, cy = ky + kh / 2 + y * (H * .4 - ky - kh / 2), o = 1 + y * .1, S = 26, kw2 = kw * o, kh2 = (kh + 2 * C.SAC * q) * o, dalga = az ? 0 : 5 * y * (1 - h(1700, 2300) * .6);
    if (g > 0) {
      x.fillStyle = `rgba(42,18,6,${.62 * y})`; x.fillRect(0, 0, W, H); const R = Math.max(W, 420) * .95; x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .5 * y; x.translate(cx, cy); x.rotate(t / 2600); x.drawImage(isinC, -R, -R, 2 * R, 2 * R); x.restore();
      for (let i = 0; i < S; i++) { const w = kutC.width / S, f = i * .42 + t / 170, dy = Math.sin(f) * dalga, X = cx - kw2 / 2 + i * kw2 / S; x.drawImage(kutC, i * w, 0, w, kutC.height, X, cy - kh2 / 2 + dy, kw2 / S + .6, kh2); const k = Math.cos(f) * .13 * y; x.fillStyle = k > 0 ? `rgba(255,243,196,${k})` : `rgba(42,18,6,${-k})`; x.fillRect(X, cy - kh2 / 2 + C.SAC * q * o + dy, kw2 / S + .6, kh * o); }
      if (!is.sac && t > 1000) { is.sac = 1; for (let i = 0; i < 6; i++) sac(W * (i + .5) / 6, H * .12, 8, s.a && [1, 2, 4, 5, 6].map(r => C.RENK[r][i % 2]), 280); }
    } else { const k = h(150, 600); if (k > 0) { x.save(); x.beginPath(); x.rect(kx, ky, kw, kh); x.clip(); x.translate(kx - 90 + k * (kw + 220), ky + kh / 2); x.rotate(.45); x.fillStyle = C.gec(x, -45, 0, 45, 0, '#fff3c400', '#fff3c499', '#fff3c400'); x.fillRect(-45, -kh, 90, kh * 2); x.restore(); } }
  }
  function ciz(z = performance.now()) {
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.drawImage(arka, 0, 0, W, H); x.drawImage(desenC, kx, ky, kw, kh);
    // Dokunmuş kumaş; üst kenarı desen kâğıdına ince gölge düşürür
    for (let c = 0; c < EN; c++) if (vy[c] && vy[c] < BOY) { const Y = ky + (BOY - vy[c]) * q; for (let k = 0; k < 4; k++) { x.fillStyle = `rgba(42,18,6,${.22 - k * .05})`; x.fillRect(kx + c * q, Y - 1.5 * (k + 1), q, 1.5); } }
    const es2 = vurus && !az ? Math.sin(vurus.t * Math.PI) * 2 : 0; x.drawImage(kumasC, kx, ky + es2, kw, kh - es2);
    tak.forEach(t => { if (t.t < 0 || t.p) return; const [X, Y] = yerI(t.i), k = t.t, g = k < .6 ? .7 + k / .6 * .38 : 1.08 - (k - .6) * .2, b = k < .6 ? 1.35 - k / .6 * .43 : .92 + (k - .6) * .2; x.save(); x.translate(X + q / 2, Y + q - (1 - k) * 5); if (!az) x.scale(g, b); x.drawImage(ilR(t.i), -q / 2, -q, q, q); if (k < .5) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = .35 * (1 - k * 2); x.drawImage(ilR(t.i), -q / 2, -q, q, q); } x.restore(); });
    // Biten sıradan geçen ışık bandı
    tak.forEach(t => { if (!t.p) return; const [, Y] = yerI(t.i), X = kx - 60 + t.t * (kw + 120); x.save(); x.beginPath(); x.rect(kx, Y, kw, q); x.clip(); x.fillStyle = C.gec(x, X - 34, 0, X + 34, 0, '#fff3c400', '#fff3c4aa', '#fff3c400'); x.fillRect(X - 34, Y, 68, q); x.restore(); });
    x.drawImage(isikC, kx - 6, ky - 6, kw + 12, kh + 12);
    // Sırası gelen ilmekler: öndeki bir makarayla dokunabilecekler hafifçe nefes alır
    const on = new Set(s.yig.map(y => y[0] && !y[0].kap0 && y[0].r)), can = !az && z - sonHamle < 7000 ? Math.sin((z - sonHamle) / 220) * .045 + .02 : 0;
    for (let c = 0; c < EN; c++) if (vy[c] < BOY) { const i = vy[c] * EN + c, [X, Y] = yerI(i), k = q * 1.3 * (1 + (on.has(s.d[i]) ? can : 0)); x.drawImage(sp['a' + s.d[i]], X + q / 2 - k / 2, Y + q / 2 - k / 2, k, k); }
    if (vurus && !az) { const t = vurus.t, Y = ky + (BOY - 1 - vurus.r) * q - 20 + Math.sin(Math.min(1, t * 1.6) * Math.PI) * 11; x.globalAlpha = Math.min(1, t * 8, (1 - t) * 5); x.drawImage(sp.tarak, kx - 7, Y, kw + 14, 24); x.globalAlpha = 1; }
    // Raf yerleri: ahşapta oyuk. Tek yer kaldıysa kızarır
    const dolu = rafG.length + (s.kedi && kediCik < 1 ? 1 : 0), son1 = s.yer - dolu === 1; for (let i = 0; i < s.yer; i++) { const X = rafX(i), w = rs * .33; x.fillStyle = son1 && i >= rafG.length ? `rgba(207,47,58,${.62 + (az ? 0 : Math.sin(z / 180) * .2)})` : '#5a2d1277'; x.beginPath(); x.ellipse(X, rafY + 1, w, 3.6, 0, 0, 7); x.fill(); x.strokeStyle = '#ffe3b599'; x.lineWidth = 1; x.beginPath(); x.ellipse(X, rafY + 1.6, w, 3.6, 0, .2, 2.94); x.stroke(); }
    if (s.kedi && kediCik < 1) { x.globalAlpha = 1 - kediCik; C.kedi(x, rafX(s.yer - 1) + kediCik * 80, rafY + 4 - Math.sin(kediCik * 3) * 40, rs * .98, z); x.globalAlpha = 1; }
    // Sandık: arkadaki makaralar gölgede, öndekiler ışıkta
    const l = [...mak.values()], ar = [], onl = []; s.yig.forEach(y => { for (let i = y.length - 1; i >= 0; i--) { const m = mak.get(y[i].id); if (m && m.yer === 'yigin' && m.y - ms < H) (i ? ar : onl).push(m); } });
    x.save(); x.beginPath(); x.roundRect(sx + 6, sy + 17, sw - 12, H, 12); x.clip(); ar.forEach(makCiz); x.fillStyle = C.gec(x, 0, sy + ms * .9, 0, Math.max(H, sy + ms * 2.4), '#3a1a0a22', '#3a1a0abb'); x.fillRect(sx, sy + 17, sw, H); x.restore(); onl.forEach(makCiz);
    // Bağlı makaraların ipi; eşi daha aşağıdaysa makaranın üstünde düğüm
    const bg = {}; s.yig.flat().forEach(m => m.bag && (bg[m.bag] = bg[m.bag] || []).push(mak.get(m.id))); for (const k in bg) if (bg[k].length === 2 && Math.max(bg[k][0].y, bg[k][1].y) - ms * .6 < H - alt) { const [a, b] = bg[k], Ya = a.y - ms * a.o * .22, Yb = b.y - ms * b.o * .22, ip = (w, r, d) => { x.strokeStyle = r; x.lineWidth = w; x.lineCap = d ? 'butt' : 'round'; x.setLineDash(d || []); x.beginPath(); x.moveTo(a.x + ms * a.o * .34, Ya); x.quadraticCurveTo((a.x + b.x) / 2, Math.max(Ya, Yb) + ms * .2, b.x - ms * b.o * .34, Yb); x.stroke(); x.setLineDash([]); }; ip(10, '#5a2d12'); ip(6.5, '#f0ae24'); ip(6.5, '#b8741088', [2, 5]); ip(1.6, '#ffeca8aa'); }
    else bg[k].forEach(a => { x.fillStyle = '#f0ae24'; x.strokeStyle = '#5a2d12'; x.lineWidth = 2; for (const e of [-1, 1]) { x.beginPath(); x.ellipse(a.x + ms * a.o * (.3 + e * .08), a.y - ms * a.o * .22, ms * a.o * .09, ms * a.o * .055, e * .5, 0, 7); x.fill(); x.stroke(); } });
    l.filter(m => m.yer !== 'yigin').forEach(makCiz);
    // Mekik ve ip
    if (is?.o.h) { const o = is.o, m = mak.get(o.id), f = Math.max(0, (is.t - is.once) / 34), i = Math.min(o.h.length - 1, Math.floor(f)), P = yerI(o.h[Math.max(0, i)] ?? 0), Q = yerI(o.h[Math.min(o.h.length - 1, i + 1)] ?? 0), k = Math.min(1, f - i), X = P[0] + (Q[0] - P[0]) * k + q / 2, Y = P[1] + (Q[1] - P[1]) * k + q / 2; if (o.h.length && is.t >= is.once) {
      const R = C.RENK[m.r], sar = Math.max(m.y, Y) + 14 + Math.sin(z / 60) * 4; x.beginPath(); x.moveTo(m.x, m.y - ms * m.o * .5); x.quadraticCurveTo((m.x + X) / 2, sar, X, Y); x.lineCap = 'round'; for (const [w, r] of [[5.4, R[4]], [3.6, R[0]]]) { x.lineWidth = w; x.strokeStyle = r; x.stroke(); } x.setLineDash([3, 5]); x.lineWidth = 1.2; x.strokeStyle = R[3]; x.stroke(); x.setLineDash([]);
      const a = Math.max(17, q), yon = Math.sign(Q[0] - P[0]) || 1; x.save(); x.translate(X, Y); x.rotate(yon * .13); x.drawImage(mekR(m.r), -a * 1.2, -a * .6, a * 2.4, a * 1.4); x.restore(); } }
    if (is?.o.tur === 'son' && is.o.b === 'kazandi') kutlama();
    parca.forEach(p => { x.save(); x.translate(p.x, p.y); x.rotate(p.q + p.d * p.t); x.globalAlpha = Math.min(1, (1 - p.t / p.m) * 2); x.strokeStyle = p.r; x.lineWidth = 2.6; x.lineCap = 'round'; x.beginPath(); x.arc(0, 0, p.w, 0, 2.6); x.stroke(); x.restore(); }); x.globalAlpha = 1;
    yazi.forEach(y => { if (y.t < 0) return; const o = az ? 1 : Math.min(1, y.t * 7) * (1 + Math.max(0, .25 - y.t) * .8); x.save(); x.translate(y.x, y.y - y.t * 26); x.scale(o, o); x.globalAlpha = Math.min(1, (1.1 - y.t) * 3); x.font = `700 ${y.b}px Fredoka,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 10; x.lineJoin = 'round'; x.strokeStyle = '#5e0d1d'; x.strokeText(y.m, 0, 3); x.fillStyle = C.gec(x, 0, -y.b / 2, 0, y.b / 2, '#fff6e2', '#ffd05a', '#f0ae24'); x.fillText(y.m, 0, 0); x.restore(); });
    if (el != null && s.yig[el]?.[0]) { const m = mak.get(s.yig[el][0].id), t = Math.sin(z / 260) * 5; if (m) { x.save(); x.translate(m.x + ms * .12, m.y - ms * .18 + t); x.lineJoin = 'round'; const yol = () => { x.beginPath(); x.moveTo(-6, 26); x.lineTo(-6, 0); x.arc(0, 0, 6, Math.PI, 0); x.lineTo(6, 13); x.quadraticCurveTo(24, 14, 22, 28); x.lineTo(18, 42); x.quadraticCurveTo(17, 46, 12, 46); x.lineTo(0, 46); x.quadraticCurveTo(-4, 46, -7, 42); x.lineTo(-17, 28); x.quadraticCurveTo(-15, 18, -6, 26); x.closePath(); }; x.save(); x.translate(3, 5); yol(); x.fillStyle = '#2a120655'; x.fill(); x.restore(); yol(); x.fillStyle = C.gec(x, 0, -6, 0, 46, '#ffffff', '#ffe9cf'); x.fill(); x.strokeStyle = '#5a2d12'; x.lineWidth = 2.5; x.stroke(); x.beginPath(); x.moveTo(6, 14); x.lineTo(6, 22); x.moveTo(13, 16); x.lineTo(13, 23); x.lineWidth = 1.6; x.stroke(); rrK(-7, 46, 20, 7); x.restore(); } }
  }
  const rrK = (X, Y, w, h) => { C.rr(x, X, Y, w, h, 3); x.fillStyle = '#cf2f3a'; x.fill(); x.lineWidth = 2; x.stroke(); };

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
    const olay = M.yolla(s, k); once = yed; sonHamle = performance.now(); cal('bas'); isler.push(...olay); if (kv && !kediVar()) isler.push({ tur: 'kedi' });
    const b = M.bitti(s); if (b) { kilit = true; isler.push({ tur: 'son', b }); }
    baslik(); kaydet(); ogret(); kipir(300);
  }
  function geri() { if (kilit || !once || !s.geri) return; const g = s.geri - 1; s = once; s.geri = g; once = null; kurGoruntu(); baslik(); kaydet(); ipucu(L().geriN); ogret(); kipir(200); }
  cv.addEventListener('pointerdown', e => {
    if (is?.o.tur === 'son' && is.o.b === 'kazandi' && is.t > 500) { is.t = is.sure - 1; return kipir(100); } // kutlama dokununca atlanır
    if (kilit) return; let en = -1, u = 1e9; s.yig.forEach((y, k) => { if (!y.length) return; const d = Math.abs(e.clientX - sutX(k)); if (d < u) { u = d; en = k; } });
    if (e.clientY > sy - 14 && en >= 0 && u < ms * .62) bas(en);
  });
  addEventListener('keydown', e => { if (e.key >= '1' && e.key <= '4') bas(+e.key - 1); if (e.key === 'Escape') { if ($('devam')) perdeKapat(); else if (!$('perde').classList.contains('a')) menu(); } });

  // ---- Pencereler ----
  // Kart: ahşap çerçeve, üstte dokuma bordür; <h2> kurdeleye oturur. sinif: pencereye özel görünüm
  const perde = (h, bag, sinif = '') => { const p = $('perde'), k = h.match(/^<h2>.*?<\/h2>/)?.[0] || ''; p.innerHTML = `<div class="kart ${sinif}">${k}<div class="ic">${h.slice(k.length)}</div></div>`; p.classList.toggle('kut', sinif === 'zafer'); p.classList.add('a'); for (const i in bag) if ($(i)) $(i).onclick = bag[i]; p.querySelector('.ana')?.focus({ preventScroll: true }); };
  const perdeKapat = () => { $('perde').classList.remove('a'); $('perde').innerHTML = ''; kipir(200); };
  const YIL = 'M24 4.500c1.700 0 2.900 1.100 3.600 2.600l3.900 8.200 9 1.200c3.300.500 4.600 4.300 2.200 6.600l-6.600 6.200 1.700 8.900c.600 3.300-2.800 5.600-5.700 4L24 37.800l-8.100 4.400c-2.900 1.600-6.300-.700-5.700-4l1.700-8.900-6.600-6.200c-2.400-2.300-1.100-6.100 2.200-6.600l9-1.200 3.900-8.200c.700-1.500 1.900-2.600 3.600-2.600z';
  const yildizlar = n => `<div class="yil"><svg width="0" height="0"><defs><linearGradient id="yg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset=".5" stop-color="#f0ae24"/><stop offset="1" stop-color="#c97d12"/></linearGradient></defs></svg>${[0, 1, 2].map(i => `<svg viewBox="0 0 48 48" class="${i < n ? 'dolu' : ''}" style="animation-delay:${.15 + i * .22}s"><path d="${YIL}" fill="${i < n ? 'url(#yg)' : '#d9bf92'}" stroke="${i < n ? '#8a4f06' : '#b99a68'}" stroke-width="2.500"/>${i < n ? '<path d="M14 19c3-1 5-2.500 7-7" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/>' : ''}</svg>`).join('')}</div>`;
  function kazandi() {
    const T = L(), y = M.yildiz(s), mo = T.mot[s.a.ad]; let alt2;
    if (!s.odendi) { s.odendi = 1; K.kay = null; if (no) { K.y[no] = Math.max(K.y[no] || 0, y); if (no >= K.b) { K.b = no + 1; K.seri++; } } else { K.gs = K.gt === bugun(-1) ? K.gs + 1 : 1; K.gt = s.a.t; } kaydet(); yedekle(); }
    alt2 = no ? (y < 3 ? T.yilN(s.a.par) : T.yeni) : T.gtS(K.gs); const gv = no && no > 4 && K.gt !== bugun();
    perde(`<h2>${T.kaz}</h2>${yildizlar(y)}<canvas class="kilim" id="kc"></canvas><p><b>${mo[0]}</b><br>${mo[1]}</p><p>${alt2}</p><div class="d"><button id="ileri" class="ana">${T.sonra(K.b)}</button>${gv ? `<button id="gun2" class="yan">${T.gtO}</button>` : ''}</div>`, { ileri: () => baslat(K.b), gun2: () => baslat(0) }, 'zafer'); if (!az) for (let i = 0; i < y; i++) setTimeout(() => cal('yildiz', i), 330 + i * 220);
    C.kucuk($('kc'), s.d, EN, BOY, 30);
  }
  function kaybetti() {
    const T = L(), n = Math.floor(100 * s.dokunan / N);
    perde(`<h2>${T.kay}</h2><p>${T.kayN}</p><div class="cub"><i style="width:${n}%"></i></div><p>${T.kayY(n)}</p><div class="d">${s.ek ? `<button id="yer" class="ana">${T.yer}</button>` : ''}<button id="tekrar" class="${s.ek ? 'yan' : 'ana'}">${T.bas}</button></div>`, {
      yer: () => { M.ekRaf(s); kilit = false; perdeKapat(); if (M.bitti(s) === 'kaybetti') { kilit = true; isler.push({ tur: 'son', b: 'kaybetti' }); } cal('zincir', 2); kaydet(); kipir(500); }, tekrar: () => { if (no) K.seri = 0; K.kay = { n: no, s: (K.kay?.n === no ? K.kay.s : 0) + 1 }; baslat(no); } });
  }
  function menu() {
    const T = L(), g = K.gt === bugun();
    perde(`<h2>${T.mola}</h2><div class="d"><button id="devam" class="ana">${T.devam}</button><button id="gt" class="yan" ${g || !no ? 'disabled' : ''}>${g ? T.gtB : T.gunluk}</button><div class="iki"><button id="tek" class="yan">${T.bas}</button><button id="nas" class="yan">${T.nasil}</button><button id="ses" class="yan anah" role="switch" aria-checked="${!!K.ses}">${T.ses}<i></i></button><button id="vib" class="yan anah" role="switch" aria-checked="${!!K.vib}">${T.vib}<i></i></button></div><button id="dil" class="yan">${T.dil}</button></div>`, {
      devam: perdeKapat, gt: () => baslat(0), tek: () => { if (no && s.hamle) K.seri = 0; baslat(no); }, nas: () => perde(`<h2>${T.nasil}</h2><ol>${T.kural.map(k => `<li>${k}</li>`).join('')}</ol><div class="d"><button id="tm" class="ana">${T.tamam}</button></div>`, { tm: perdeKapat }),
      ses: () => { K.ses = !K.ses; kaydet(); menu(); }, vib: () => { K.vib = !K.vib; kaydet(); menu(); }, dil: () => { K.dil = K.dil === 'tr' ? 'en' : 'tr'; kaydet(); baslik(); ogret(); menu(); } });
  }
  function duvar() {
    const T = L(), bit = Object.keys(K.y).length;
    perde(`<h2>${T.duvar}</h2><p>${T.duvarN(bit, B.length)}</p><div class="duvar">${B.map((b, i) => `<button data-n="${i + 1}" ${K.y[i + 1] ? '' : 'disabled'} aria-label="${T.bol(i + 1)}, ${T.mot[b.ad][0]}"><canvas></canvas><i>${K.y[i + 1] ? '★'.repeat(K.y[i + 1]) : i + 1}</i></button>`).join('')}</div><div class="d alt"><button id="tm" class="ana">${T.tamam}</button></div>`, { tm: perdeKapat }, 'asili');
    $('perde').querySelectorAll('.duvar button').forEach((e, i) => { C.kucuk(e.firstChild, desen(B[i]), EN, BOY, 12); e.onclick = () => baslat(i + 1); });
    $('perde').querySelector(`[data-n="${Math.min(B.length, K.b)}"]`)?.scrollIntoView({ block: 'center' });
  }
  $('menuB').onclick = () => { if (!kilit) menu(); }; $('duvarB').onclick = () => { if (!kilit) duvar(); }; $('geriB').onclick = geri;
  const yenile = () => { boyutla(); kipir(200); }; addEventListener('resize', yenile);
  // iPhone güvenli alanı sayfa açıldıktan sonra bildirir
  const ga = new ResizeObserver(() => { if ($('cen').offsetHeight !== cen || $('alt').offsetHeight !== alt) yenile(); }); ga.observe($('cen')); ga.observe($('alt'));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kipir(200); else { ac?.suspend?.(); yedekle(); } });
  // Android geri tuşu: açık pencereyi kapatır, oyundayken molayı açar, moladayken uygulamayı küçültür
  // Capacitor sayfa açılırken dinleyicileri bir kez sıfırlar (Bridge.reset); erken kaydolan silinir, o yüzden yüklendikten sonra kaydolunur
  if (window.Capacitor?.isNativePlatform?.()) addEventListener('load', () => setTimeout(() => window.Capacitor.addListener?.('App', 'backButton', () => { if ($('tm')) perdeKapat(); else if (!kilit && !$('perde').classList.contains('a')) menu(); else yerel('App', 'minimizeApp'); }), 600));
  { // Kartların üst bordürü oyunun kendi ilmeğinden yapılır
    const c = C.tuval(28 * 8, 28), g = c.getContext('2d'); [1, 1, 4, 3, 2, 3, 4, 1].forEach((r, i) => g.drawImage(C.ilmek(r, 28, i % 3), i * 28, 0)); document.documentElement.style.setProperty('--bordur', `url(${c.toDataURL()})`); }
  // ---- Açılış: doğrudan oyun ----
  if (s) { boyutla(); kurGoruntu(); baslik(); ogret(); kipir(400); const b = M.bitti(s); if (b) { kilit = true; isler.push({ tur: 'son', b }); } } else baslat(K.b);
  document.fonts?.ready.then(() => kipir(100));
  window.__kl = { get s() { return s; }, get K() { return K; }, get mesgul() { return !!is || isler.length > 0; }, get kilit() { return kilit; }, get son() { return is?.o.tur === 'son' ? is.t : 0; }, bas, baslat, yer: k => [sutX(k), sy + 20 + ms * .5] };
}
