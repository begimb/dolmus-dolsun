// Bölüm ölçümü: tam çözücü (en az raf kullanan yolu bulur) ve oyuncu benzetimleri (kayıp oranı, gerilim).
const M = require('./motor.js');
// Raf tepe değeri en düşük çözüm, Altın mekik kullanmadan. Bulamazsa null.
function coz(s0, sinir = 60000) {
  for (let tepe = 1; tepe <= s0.yer; tepe++) {
    const gor = new Set(), q = [[M.kopya(s0), []]]; let say = 0;
    while (q.length && say++ < sinir) {
      const [s, yol] = q.pop(); if (s.dokunan === M.N) return { par: tepe, yol };
      s.yig.forEach((y, k) => { if (!y.length) return; const t = M.kopya(s); if (!M.yolla(t, k) || t.tepe > tepe) return; const a = t.yig.map(z => z.length + ':' + z.reduce((n, m) => n + m.n, 0)).join() + '|' + t.raf.map(m => m.r + ':' + m.n).sort() + '|' + t.y + t.kedi; if (!gor.has(a)) { gor.add(a); q.push([t, [...yol, k]]); } });
    }
  }
  return null;
}
const secenek = s => { const o = []; s.yig.forEach((y, k) => { if (!y.length) return; const t = M.kopya(s); if (M.yolla(t, k)) o.push([k, t]); }); return o; };
const puan = s => s.dokunan === M.N ? 50 : s.dokunan / 13 - 2.2 * s.raf.length - (s.raf.length >= M.yerSay(s) ? 4 : 0) + s.mek * 3 + s.tam * .8;
// Düşünen oyuncu: iki hamle ileri bakar, rafı boş tutmaya ve çok dokumaya çalışır; kapalı makaranın rengini bilmez
function deger(s, der, ilk) {
  const v = puan(s); if (!der || s.dokunan === M.N) return v;
  let en = -40; s.yig.forEach((y, k) => { if (!y.length) return; if (y[0].kap && !ilk) { en = Math.max(en, v - 1); return; } const t = M.kopya(s); if (M.yolla(t, k)) en = Math.max(en, deger(t, der - 1)); });
  return en;
}
// Mekiği en çok işe yarayan raf makarasına kullanır
const altinSec = s => { let b = 0, e = -99; s.raf.forEach((_, i) => { const t = M.kopya(s); M.altin(t, i); const v = puan(t); if (v > e) { e = v; b = i; } }); return b; };
const OYUNCU = {
  dusunen: (s, o, rnd) => rnd() < .12 ? o[Math.floor(rnd() * o.length)] : o.map(a => [deger(a[1], 1) + rnd() * .3, a]).sort((a, b) => b[0] - a[0])[0][1],
  // Hiç düşünmeden en çok görünen renge basan oyuncu
  renk: (s, o, rnd) => o.map(a => [s.y.filter((y, c) => y < M.H && s.d[y * M.W + c] === s.yig[a[0]][0].r).length + rnd() * .5, a]).sort((a, b) => b[0] - a[0])[0][1],
  rastgele: (s, o, rnd) => o[Math.floor(rnd() * o.length)]
};
// Bir oyun oynatır. gerilim: kuyruk = artık kaybedilemeyen son hamlelerin payı
function oyna(s0, kim, rnd, gerilim) {
  let s = M.kopya(s0), hamle = 0, garanti = -1, altin = 0;
  for (;;) {
    if (s.dokunan === M.N) return { b: 'kazandi', s, hamle, altin, kuyruk: garanti < 0 ? 0 : (hamle - garanti) / hamle };
    const o = secenek(s); if (s.mek && s.raf.length && (!o.length || s.raf.length >= M.yerSay(s))) { M.altin(s, altinSec(s)); altin++; continue; }
    if (!o.length) return { b: 'kaybetti', s, hamle, altin, kuyruk: 0 };
    s = OYUNCU[kim](s, o, rnd)[1]; hamle++;
    if (gerilim && garanti < 0) { let ok = true; for (let i = 0; i < 12 && ok; i++) ok = oyna(s, 'rastgele', rnd).b === 'kazandi'; if (ok) garanti = hamle; }
  }
}
// n oyunda { kayip, gec: kayıpların kaçı kilimin %60'ı dokunmuşken, kuyruk }
function olc(s, n, t = 1, kim = 'dusunen', gerilim = 0) {
  const q = { tohum: t }, rnd = () => M.rast(q); let k = 0, g = 0, ku = 0, kn = 0;
  for (let i = 0; i < n; i++) { const o = oyna(s, kim, rnd, i < gerilim); if (o.b === 'kaybetti') { k++; g += o.s.dokunan >= .6 * M.N; } else if (i < gerilim) { ku += o.kuyruk; kn++; } }
  return { kayip: k / n, gec: k ? g / k : 0, kuyruk: kn ? ku / kn : 0 };
}
module.exports = { coz, oyna, olc, deger, altinSec };
