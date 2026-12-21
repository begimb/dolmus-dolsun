// Simit Fırını motorunun kuralları
const test = require('node:test'), assert = require('node:assert');
const M = require('../oyunlar/simit-firini/motor.js'), { oyna } = require('../oyunlar/simit-firini/bot.js');
const bos = () => ({ ...M.yeni(1, 1), t: Array(64).fill(0), el: [0, 0, 0], hedef: Infinity });
const satir = (s, r, n = 8) => { for (let c = 0; c < n; c++) s.t[r * 8 + c] = 1; };

test('dolan sıra 2 hamlede pişer, daha önce alınamaz', () => {
  const s = bos(); satir(s, 0, 7);
  assert(M.koy(s, 0, 0, 7).some(o => o.tur === 'doldu')); assert.equal(M.al(s, 0), null);
  M.koy(s, 1, 4, 0); assert.equal(M.al(s, 0), null);
  assert(M.koy(s, 2, 4, 2).some(o => o.tur === 'hazir'));
  const [o] = M.al(s, 0); assert.equal(o.puan, 80); assert(s.t.slice(0, 8).every(v => !v));
});
test('yan yana iki sıra birlikte çıkar, puan katlanır', () => {
  const s = bos(); satir(s, 2); satir(s, 3); s.pis = { 2: 2, 3: 0 };
  const [o] = M.al(s, 2); assert.equal(o.kat, 2); assert.equal(o.puan, 320); assert.deepEqual(s.pis, {});
});
test('kesişen satır ve sütunun ortak hücresi bir kez sayılır', () => {
  const s = bos(); satir(s, 0); for (let r = 0; r < 8; r++) s.t[r * 8] = 1; s.pis = { 0: 2, 8: 1 };
  assert.equal(M.al(s, 0)[0].puan, 15 * 10 * 2);
});
test('alınmayan sıra yanar ve 3 kömür bırakır', () => {
  const s = bos(); satir(s, 0); s.pis = { 0: 4 };
  assert(M.koy(s, 0, 5, 5).some(o => o.tur === 'yandi')); assert.equal(s.t.filter(v => v === M.KOMUR).length, 3); assert.equal(s.puan, 1);
});
test('yer yokken pişen sıra varsa oyun bitmez, sıra hazır olur', () => {
  const s = bos(); s.t.fill(1); s.t[63] = 0; s.t[62] = 0; s.t[54] = 0; s.t[0] = 0; s.el = [0, 9, 9];
  M.koy(s, 0, 0, 0); assert.equal(M.bitti(s), null); assert(Object.values(s.pis).some(t => t >= M.PISME));
});
test('usta bir kez yer açar', () => { const s = bos(); s.t.fill(1); s.el = [9, 9, 9]; assert.equal(M.bitti(s), 'kaybetti'); assert(M.usta(s).length >= 24); assert.equal(M.bitti(s), null); assert.equal(M.usta(s), null); });
test('öğretici: üç hamlede çift sıra', () => { const s = M.yeni(1, 5); M.koy(s, 0, 4, 3); M.koy(s, 1, 5, 2); M.koy(s, 2, 0, 0); assert.equal(M.al(s, 4)[0].kat, 2); });
test('ilk günler kolay: bot en az %85 kazanır', () => { for (const g of [1, 2, 3]) { let k = 0; for (let i = 0; i < 40; i++) k += M.bitti(oyna(g, i * 31 + g, .12, 1)) === 'kazandi'; assert(k >= 34, `gün ${g}: ${k}/40`); } });
