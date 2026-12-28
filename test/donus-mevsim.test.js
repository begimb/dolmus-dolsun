// Hoş geldin hediyesi (uzun süre gelmeyen oyuncu) ve tarihe bağlı mevsim teması (ilk: yılbaşı).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync('source/game.html', 'utf8');
const src = html.split('<script>').map(x => x.split('</script>')[0]).find(x => x.includes('module.exports = { COLORS'));
const mod = { exports: {} };
new Function('module', src)(mod);
const { SAF } = mod.exports;
const GUN = 864e5, T = new Date(2026, 11, 27, 12).getTime();

test('hoş geldin: 3 tam günden az yok, 3-6 gün küçük, 7 gün ve üstü büyük', () => {
  assert.equal(SAF.donusHediye(T - 2 * GUN, T), null);
  assert.equal(SAF.donusHediye(T - 3 * GUN + 1000, T), null, '3 günden 1 sn eksik');
  assert.deepEqual(SAF.donusHediye(T - 3 * GUN, T), { gun: 3, c: 100, i: 1, g: 0 });
  assert.deepEqual(SAF.donusHediye(T - 6 * GUN - 23 * 3600e3, T), { gun: 3, c: 100, i: 1, g: 0 });
  assert.deepEqual(SAF.donusHediye(T - 7 * GUN, T), { gun: 7, c: 200, i: 2, g: 3 });
  assert.deepEqual(SAF.donusHediye(T - 400 * GUN, T), { gun: 7, c: 200, i: 2, g: 3 });
});

test('hoş geldin: saat geri alınmışsa (son görülme gelecekte) ya da kayıt yoksa hediye yok', () => {
  assert.equal(SAF.donusHediye(T + 5 * GUN, T), null);
  assert.equal(SAF.donusHediye(T + 1, T), null);
  for (const bos of [0, null, undefined, 'dün', NaN]) assert.equal(SAF.donusHediye(bos, T), null);
});

test('hoş geldin hediyesi oyunun ödül ölçeğinde kalır', () => {
  for (const h of SAF.DONUS) assert.ok(h.c <= 200 && h.i <= 2 && h.g <= 3);
});

const m = (y, ay, g) => SAF.mevsim(new Date(y, ay - 1, g, 12));
test('yılbaşı: 20 Aralık - 5 Ocak, uçlar dahil', () => {
  assert.equal(m(2026, 12, 19), null);
  assert.equal(m(2026, 12, 20).id, 'yilbasi');
  assert.equal(SAF.mevsim(new Date(2026, 11, 20, 0, 0, 0)).id, 'yilbasi', 'ilk günün ilk anı');
  assert.equal(m(2026, 12, 31).id, 'yilbasi');
  assert.equal(m(2027, 1, 1).id, 'yilbasi');
  assert.equal(m(2027, 1, 5).id, 'yilbasi');
  assert.equal(SAF.mevsim(new Date(2027, 0, 5, 23, 59, 59)).id, 'yilbasi', 'son günün son anı');
  assert.equal(m(2027, 1, 6), null);
  assert.equal(m(2027, 1, 10), null);
  assert.equal(m(2026, 7, 1), null);
});

test('mevsim hediyesi anahtarı: yıl dönümünde aynı mevsim tek, sonraki yıl ayrı', () => {
  assert.equal(m(2026, 12, 27).anahtar, 'yilbasi-2026');
  assert.equal(m(2027, 1, 3).anahtar, m(2026, 12, 27).anahtar);
  assert.notEqual(m(2027, 12, 25).anahtar, m(2027, 1, 3).anahtar);
  assert.equal(m(2026, 1, 2).anahtar, 'yilbasi-2025');
});

test('yıl içinde kalan aralık da çalışır (tabloya tek satır eklemek yeter)', () => {
  const T2 = [{ id: 'bahar', bas: [4, 20], son: [5, 5] }];
  const b = (ay, g) => SAF.mevsim(new Date(2027, ay - 1, g), T2);
  assert.equal(b(4, 19), null); assert.equal(b(4, 20).anahtar, 'bahar-2027'); assert.equal(b(5, 5).id, 'bahar'); assert.equal(b(5, 6), null);
  assert.equal(SAF.mevsim(new Date(2027, 0, 1), T2), null);
});

test('mevsim tablosu: hediye küçük, kar öğesi en çok 24', () => {
  for (const x of SAF.MEVSIMLER) { assert.ok(x.hediye.c <= 150 && x.hediye.g <= 3); assert.ok(x.ad); }
  assert.ok(SAF.KAR_N <= 24);
});
