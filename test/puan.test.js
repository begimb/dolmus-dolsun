// Mağaza puanı isteme kuralı: iyi bir anın ardından (3 yıldız, 5. bölümden sonra), seyrek ve en çok 3 kez.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync('source/game.html', 'utf8');
const src = html.split('<script>').map(x => x.split('</script>')[0]).find(x => x.includes('module.exports = { COLORS'));
const mod = { exports: {} };
new Function('module', src)(mod);
const { puanSor } = mod.exports.SAF;
const GUN = 864e5, simdi = 1e12;
const iyi = { levelNo: 5, stars: 3, gun: false };

test('5. bölümden önce, 3 yıldız yokken ya da günün bölümünde sorulmaz', () => {
  assert.equal(puanSor(null, simdi, { ...iyi, levelNo: 4 }), false);
  assert.equal(puanSor(null, simdi, { ...iyi, stars: 2 }), false);
  assert.equal(puanSor(null, simdi, { ...iyi, gun: true }), false);
  assert.equal(puanSor(null, simdi, iyi), true);
});

test('iki soru arasında en az 60 gün, toplam en çok 3', () => {
  assert.equal(puanSor({ n: 1, t: simdi - 59 * GUN }, simdi, iyi), false);
  assert.equal(puanSor({ n: 1, t: simdi - 61 * GUN }, simdi, iyi), true);
  assert.equal(puanSor({ n: 3, t: simdi - 400 * GUN }, simdi, iyi), false);
});

test('saat geri alınmışsa ya da kayıt bozuksa sorulmaz', () => {
  assert.equal(puanSor({ n: 1, t: simdi + GUN }, simdi, iyi), false);
  assert.equal(puanSor({ n: 'x' }, simdi, iyi), false);
});
