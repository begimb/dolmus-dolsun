// Kilim motorunun kuralları ve bölümleri
const test = require('node:test'), assert = require('node:assert');
const M = require('../oyunlar/kilim/motor.js'), B = require('../oyunlar/kilim/bolumler.js'), { coz, olc } = require('../oyunlar/kilim/cozum.js');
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
test('kedi sonradan gelir, boş yere yatar ve kalkmaz', () => {
  const s = bos(); s.a = { ...s.a, kedi: 2 }; s.d[0] = s.d[1] = s.d[2] = 1; s.yig[0] = [mak(1, 1, 1), mak(1, 2, 2)];
  assert(!M.yolla(s, 0).some(o => o.tur === 'kedi')); assert.equal(M.yerSay(s), s.yer); assert(M.yolla(s, 0).some(o => o.tur === 'kedi')); assert.equal(M.yerSay(s), s.yer - 1);
});
test('üç TAM bir Altın mekik verir, mekik raftaki makarayı bitirir', () => {
  const s = bos(); s.a = { ...s.a, tam: 1 }; s.d[0] = s.d[1] = s.d[2] = 1; s.d[3] = 2; s.d[16] = 3; s.yig[0] = [mak(1, 1, 1), mak(1, 1, 2), mak(1, 1, 3)]; s.yig[1] = [mak(2, 1, 4)]; s.raf = [mak(3, 1, 5)];
  assert.equal(M.altin(M.kopya(s), 0), null); M.yolla(s, 0); M.yolla(s, 0); assert.equal(s.mek, 0); const o = M.yolla(s, 0); assert.equal(o[0].tam, 3); assert.equal(s.mek, 1); assert.equal(s.tam, 0);
  const a = M.altin(s, 0); assert.deepEqual(a[0].h, [3, 16]); assert.deepEqual(a[0].b, { 4: 1 }); assert.equal(s.raf.length, 0); assert.equal(s.yig[1].length, 0, 'ipi biten makara kalkar');
});
test('mekik eldeyken ve rafta makara varken oyun kaybedilmez', () => { const s = bos(); s.raf = Array.from({ length: s.yer }, (_, i) => mak(1, 2, i)); s.yig[0] = [mak(2, 4, 20)]; s.mek = 1; assert.equal(M.bitti(s), null); });
test('boncuk patlayınca üç sütun yukarı dokunur, ip önce raftan düşer', () => {
  const s = bos(); s.d.fill(2); s.d[5] = 1; s.bon = [5]; s.raf = [mak(2, 4, 7)]; s.y[4] = s.y[6] = 0; s.yig[0] = [mak(1, 1, 1)]; s.yig[1] = [mak(2, 90, 8, { bag: 1 }), mak(2, 60, 9)];
  const t = M.kopya(s), o = M.yolla(t, 0).find(e => e.tur === 'patla'); assert.equal(o.h.length, 9); assert.deepEqual(o.b, { 7: 4, 9: 5 });
});
test('her hamleden sonra kalan ip, kalan ilmeklere eşit (mekik ve boncuk dahil)', () => {
  const r = { tohum: 4 }; for (let n = 7; n < 48; n++) { const s = M.kur(B[n], B[n].t); while (!M.bitti(s)) { if (s.mek && s.raf.length) M.altin(s, 0); else { const k = Math.floor(M.rast(r) * s.yig.length); if (!M.olur(s, k)) continue; M.yolla(s, k); } const say = {}; s.d.forEach((v, i) => { if (Math.floor(i / 13) >= s.y[i % 13]) say[v] = (say[v] || 0) + 1; }); [...s.raf, ...s.yig.flat()].forEach(m => say[m.r] -= m.n); assert(Object.values(say).every(v => !v), 'bölüm ' + (n + 1)); } }
});
test('son koşu yalnız kaybedilemeyecekken başlar ve kazandırır', () => {
  let n = 0; for (const b of B) { const s = M.kur(b, b.t); for (const k of coz(s).yol) { const y = M.sonKosu(s); if (y) { y.forEach(i => assert(M.yolla(s, i))); assert.equal(M.bitti(s), 'kazandi'); n++; break; } M.yolla(s, k); } } assert(n > 30);
});
test('ip toplamı desene tam eşit, 48 bölümün hepsi çözülür', () => {
  assert.equal(B.length, 48);
  B.forEach((b, i) => { const s = M.kur(b, b.t), say = {}; s.d.forEach(r => say[r] = (say[r] || 0) + 1); s.yig.flat().forEach(m => say[m.r] -= m.n); assert(Object.values(say).every(v => !v), `bölüm ${i + 1}`); const c = coz(s); assert(c, `bölüm ${i + 1} çözülmüyor`); assert.equal(c.par, b.par); c.yol.forEach(k => M.yolla(s, k)); assert.equal(M.bitti(s), 'kazandi'); assert.equal(M.yildiz(s), 3); });
});
test('öğretici: tam dokuma, rafa kalma, zincir', () => { const s = M.kur(B[0], B[0].t), o = B[0].ilk.map(k => M.yolla(s, k)); assert.equal(o[0].length, 1); assert.equal(o[1][1].tur, 'raf'); assert(o[2].some(e => e.tur === 'devam')); });
test('günün kilimi: listenin hepsi çözülür, her gün ve haftanın her günü farklı', () => {
  B.gunluk.forEach((g, i) => { const c = coz(M.kur(g, g.t)); assert(c && c.par === g.par, 'gün ' + i); });
  const h = Array.from({ length: 7 }, (_, i) => M.gunluk(B, 20261228 + (i < 4 ? i : 8869 + i)).t); assert.equal(new Set(h).size, 7); assert.equal(M.gunNo(20270101) - M.gunNo(20261231), 1);
});
test('zorluk: 3. bölümden sonra düşünmeden basan çoğunlukla kaybeder', () => { const k = B.slice(3).map(b => olc(M.kur(b, b.t), 25, 3, 'renk').kayip); assert(k.reduce((a, b) => a + b) / k.length > .5); });
