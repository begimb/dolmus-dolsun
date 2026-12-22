// Kilim motorunun kuralları ve bölümleri
const test = require('node:test'), assert = require('node:assert');
const M = require('../oyunlar/kilim/motor.js'), B = require('../oyunlar/kilim/bolumler.js'), { coz } = require('../oyunlar/kilim/cozum.js');
const bos = () => { const s = M.kur(B[0], 1); s.d.fill(9); s.raf = []; s.yig = [[], []]; return s; };
const mak = (r, n, id, x = {}) => ({ r, n, id, ...x });

test('makara yalnız altı dokunmuş ilmekleri dokur', () => {
  const s = bos(); s.d[0] = 1; s.d[13] = 1; s.d[26] = 2; s.d[14] = 1; s.yig[0] = [mak(1, 5, 1)];
  const [o, r] = M.yolla(s, 0); assert.deepEqual(o.h, [0, 13]); assert.equal(o.n, 3); assert.equal(r.tur, 'raf'); assert.equal(s.y[1], 0);
});
test('raftaki makara sırası gelince kendiliğinden devam eder ve biterse yer açar', () => {
  const s = bos(); s.d[0] = 1; s.d[13] = 2; s.raf = [mak(2, 1, 1)]; s.yig[0] = [mak(1, 1, 2)];
  const o = M.yolla(s, 0); assert.equal(o[1].tur, 'devam'); assert.equal(o[1].zin, 1); assert.equal(s.raf.length, 0);
});
test('raf doluyken sığmayan makara gidemez, hiçbiri gidemezse ip karışır', () => {
  const s = bos(); s.raf = Array.from({ length: s.yer }, (_, i) => mak(1, 2, i)); s.yig[0] = [mak(2, 4, 20)];
  assert(!M.olur(s, 0)); assert.equal(M.bitti(s), 'kaybetti'); assert(M.ekRaf(s)); assert(M.olur(s, 0)); assert(!M.ekRaf(s));
});
test('bağlı makaralar ancak ikisi de öndeyken ve birlikte gider', () => {
  const s = bos(); s.yig = [[mak(1, 1, 1, { bag: 1 })], [mak(2, 1, 2), mak(2, 1, 3, { bag: 1 })]];
  assert.equal(M.yolla(M.kopya(s), 0), null); M.yolla(s, 1); const o = M.yolla(s, 0); assert.equal(o.filter(e => e.tur === 'yolla').length, 2); assert.equal(s.yig.flat().length, 0);
});
test('kedi uyanana kadar bir yer eksik', () => { const s = bos(); s.kedi = 3; assert.equal(M.yerSay(s), s.yer - 1); s.dokunan = 3; assert.equal(M.yerSay(s), s.yer); });
test('ip toplamı desene tam eşit, 48 bölümün hepsi çözülür', () => {
  assert.equal(B.length, 48);
  B.forEach((b, i) => { const s = M.kur(b, b.t), say = {}; s.d.forEach(r => say[r] = (say[r] || 0) + 1); s.yig.flat().forEach(m => say[m.r] -= m.n); assert(Object.values(say).every(v => !v), `bölüm ${i + 1}`); const c = coz(s); assert(c, `bölüm ${i + 1} çözülmüyor`); assert.equal(c.par, b.par); c.yol.forEach(k => M.yolla(s, k)); assert.equal(M.bitti(s), 'kazandi'); assert.equal(M.yildiz(s), 3); });
});
test('öğretici: tam dokuma, rafa kalma, zincir', () => { const s = M.kur(B[0], B[0].t), o = B[0].ilk.map(k => M.yolla(s, k)); assert.equal(o[0].length, 1); assert.equal(o[1][1].tur, 'raf'); assert(o[2].some(e => e.tur === 'devam')); });
test('günün kilimi: önümüzdeki 400 gün çözülür', () => {
  for (let i = 0; i < 400; i++) { const d = new Date(2026, 11, 22 + i), g = M.gunluk(B, d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate()), c = coz(M.kur(g, g.t)); assert(c, 'gün ' + g.t); assert(c.par <= g.par); }
});
