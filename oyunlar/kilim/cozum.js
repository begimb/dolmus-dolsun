// Bölüm ölçümü: tam çözücü (en az raf kullanan yolu bulur) ve oyuncu benzetimi (kayıp oranı).
const M = require('./motor.js');
// Raf tepe değeri en düşük çözüm. Durum anahtarı: yığın boyları, raf, sütun boyları. Bulamazsa null.
function coz(s0, sinir = 60000) {
  for (let tepe = 1; tepe <= M.yerSay({ ...s0, kedi: 0 }); tepe++) {
    const gor = new Set(), q = [[M.kopya(s0), []]]; let say = 0;
    while (q.length && say++ < sinir) {
      const [s, yol] = q.pop(); if (s.dokunan === M.N) return { par: tepe, yol };
      s.yig.forEach((y, k) => { if (!y.length) return; const t = M.kopya(s); if (!M.yolla(t, k) || t.tepe > tepe) return; const a = t.yig.map(z => z.length).join() + '|' + t.raf.map(m => m.r + ':' + m.n).sort() + '|' + t.y; if (!gor.has(a)) { gor.add(a); q.push([t, [...yol, k]]); } });
    }
  }
  return null;
}
// Düşünen oyuncu: iki hamle ileri bakar, rafı boş tutmaya ve çok dokumaya çalışır; kapalı makaranın rengini bilmez. dal oranında rastgele basar.
function deger(s, der, ilk) {
  if (s.dokunan === M.N) return 50;
  const v = s.dokunan / 13 - 2.2 * s.raf.length - (s.raf.length >= M.yerSay(s) ? 4 : 0); if (!der) return v;
  let en = -40; s.yig.forEach((y, k) => { if (!y.length) return; if (y[0].kap && !ilk) { en = Math.max(en, v - 1); return; } const t = M.kopya(s); if (M.yolla(t, k)) en = Math.max(en, deger(t, der - 1)); });
  return en;
}
function oyna(s0, dal, rnd) {
  const s = M.kopya(s0);
  for (;;) {
    const sec = []; s.yig.forEach((_, k) => { const t = M.kopya(s); if (M.yolla(t, k)) sec.push([k, t]); });
    if (s.dokunan === M.N) return { b: 'kazandi', s }; if (!sec.length) return { b: 'kaybetti', s };
    if (rnd() < dal) { M.yolla(s, sec[Math.floor(rnd() * sec.length)][0]); continue; }
    sec.forEach(q => q[2] = deger(q[1], 1) + rnd() * .3); M.yolla(s, sec.sort((a, b) => b[2] - a[2])[0][0]);
  }
}
function kayip(s0, dal, n, t = 1) { const q = { tohum: t }, rnd = () => M.rast(q); let k = 0; for (let i = 0; i < n; i++) k += oyna(s0, dal, rnd).b === 'kaybetti'; return k / n; }
module.exports = { coz, oyna, kayip, deger };
if (require.main === module) {
  for (const [yigin, raf, boy] of [[3, 5, [10, 18]], [3, 4, [10, 18]], [4, 5, [10, 18]], [4, 4, [10, 18]], [4, 5, [7, 13]], [4, 4, [7, 13]], [3, 4, [7, 13]], [4, 3, [10, 18]]]) {
    let c = 0, par = 0, k1 = [], k2 = [], n = 0; const z = Date.now();
    for (let i = 0; i < 24; i++) { const s = M.kur({ ad: M.SIRA[i % 12], palet: i % 8, kenar: i % 4, yigin, raf, boy }, i * 77 + 3); n += s.no; const r = coz(s); if (r) { c++; par += r.par; } k1.push(kayip(s, .12, 40)); k2.push(kayip(s, .35, 40)); }
    const o = l => Math.round(100 * l.reduce((a, b) => a + b) / l.length); console.log(`yığın ${yigin} raf ${raf} boy ${boy} makara ${(n / 24).toFixed(1)} çözülen ${c}/24 par ${(par / c).toFixed(1)} kayıp dikkatli %${o(k1)} dalgın %${o(k2)} ${Date.now() - z}ms`);
  }
}
