// Zorluk ölçer: `node bot.js [oyun=200]`. Bot, dalgınlık oranı kadar rastgele oynar; sabırlı bot zincir için bekler.
const M = require('./motor.js');
function deger(s) {
  let v = 0; const { N } = M, d = i => s.t[i] !== 0;
  for (let id = 0; id < 16; id++) { const k = M.huc(id).filter(d).length; v += k === 8 ? 14 : k * k / 14; }
  for (let i = 0; i < 64; i++) { const x = i % N, y = i >> 3; if (x < 7 && d(i) !== d(i + 1)) v -= 1; if (y < 7 && d(i) !== d(i + 8)) v -= 1; if (d(i)) v -= .9; }
  return v;
}
function oyna(gun, tohum, dalgin, sabir, enFazla = 400) {
  const s = M.yeni(gun, tohum);
  while (!M.bitti(s) && s.hamle < enFazla) {
    const hz = Object.keys(s.pis).map(Number).filter(i => s.pis[i] >= M.PISME);
    const yer = s.el.some(p => p != null && M.yerler(s, p).length);
    for (const id of hz) if (id in s.pis) {
      const g = M.grup(s, id), dolu = s.t.filter(Boolean).length;
      if (!yer || !sabir || g.length > 1 || M.kalan(s.pis[id]) === 1 || dolu > 40) M.al(s, id);
    }
    if (M.bitti(s)) break;
    const sec = []; s.el.forEach((p, k) => p != null && M.yerler(s, p).forEach(([r, c]) => sec.push([k, r, c])));
    if (!sec.length) continue;
    let en = sec[Math.floor(Math.random() * sec.length)];
    if (Math.random() >= dalgin) { let b = -1e9; for (const m of sec) { const e = { ...s, t: s.t.slice() }; M.SEKIL[s.el[m[0]]][0].forEach(([y, x]) => e.t[(m[1] + y) * 8 + m[2] + x] = 1); const v = deger(e); if (v > b) { b = v; en = m; } } }
    M.koy(s, ...en);
  }
  return s;
}
module.exports = { oyna };
if (require.main === module) {
  const n = +(process.argv[2] || 200);
  for (const g of [1, 2, 3, 5, 6, 8, 10, 11, 15, 20, 30, 0]) {
    const sat = [[.12, 0], [.12, 1], [.25, 1]].map(([d, sb]) => { const o = Array.from({ length: n }, (_, i) => oyna(g, i * 7919 + g, d, sb)); const ort = f => o.reduce((a, s) => a + f(s), 0) / n;
      return g ? `kayıp %${Math.round(100 * ort(s => M.bitti(s) !== 'kazandi'))} hamle ${ort(s => s.hamle).toFixed(0)} zincir ${ort(s => s.zincir).toFixed(1)}` : `puan ${ort(s => s.puan).toFixed(0)} hamle ${ort(s => s.hamle).toFixed(0)}`; });
    console.log(`gün ${g || 'sonsuz'} hedef ${M.gunAyar(g).hedef} | aceleci: ${sat[0]} | sabırlı: ${sat[1]} | dalgın: ${sat[2]}`);
  }
}
