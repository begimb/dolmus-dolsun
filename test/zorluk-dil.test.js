// Begim (25.12.2026): "1-4 kolay, 5'ten itibaren zorlaşsın; hepsinin İngilizcesi olsun" (Dolmuş Dolsun ve Püskül)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const rq = createRequire(import.meta.url), oku = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

// 1-4 kolay; 5'ten 10'a düşüş yok, 10 belirgin biçimde 5'ten zor; 10'dan sonra hiçbir bölüm 5'ten kolay değil
function egri(kayip, sonraki) {
  for (const n of [1, 2, 3, 4]) assert.ok(kayip(n) <= 0.1, `bölüm ${n} kolay değil: ${kayip(n)}`);
  const k = [5, 6, 7, 8, 9, 10].map(kayip), yaz = k.map(v => Math.round(v * 100)).join(' ');
  assert.ok(k[0] > 0.1, '5. bölüm hâlâ kolay: ' + yaz);
  for (let i = 1; i < 6; i++) assert.ok(k[i] > k[i - 1], `${i + 5}. bölüm bir öncekinden kolay: ${yaz}`);
  assert.ok(k[5] >= k[0] + 0.25, '10. bölüm yeterince zor değil: ' + yaz);
  for (const n of sonraki) assert.ok(kayip(n) > k[0], `bölüm ${n}, 5. bölümden kolay`);
}

test('Dolmuş Dolsun: 1-4 kolay, 5-10 her bölüm daha zor', () => {
  const src = oku('source/game.html').split('<script>').map(x => x.split('</script>')[0]).find(x => x.includes('module.exports = { COLORS')), mod = { exports: {} };
  new Function('module', src)(mod); const { generateLevel, smartLoss, levelParams } = mod.exports;
  egri(n => smartLoss(generateLevel(n), 2000, n * 77 + 1, 0.12), [11, 16, 21, 31, 41]);
  for (const n of [1, 2, 3, 4]) assert.deepEqual([levelParams(n).depart, levelParams(n).perMove, levelParams(n).slots], [0, 0, 5]);
});
test('Püskül: 1-4 kolay, 5-10 her bölüm daha zor', () => {
  const M = rq('../oyunlar/kilim/motor.js'), B = rq('../oyunlar/kilim/bolumler.js'), { olc } = rq('../oyunlar/kilim/cozum.js');
  egri(n => olc(M.kur(B[n - 1], B[n - 1].t), 600, 77).kayip, [11, 16, 21, 26, 31, 36, 41, 46]);
});
test('Püskül: her Türkçe metnin İngilizcesi var, İngilizcede Türkçe kalmamış', () => {
  const D = new Function('M', oku('oyunlar/kilim/oyun.js').match(/const D = \{[\s\S]*?\n  \};/)[0] + 'return D')({});
  const gez = (a, b, yol) => {
    assert.equal(typeof b, typeof a, yol + ' İngilizcede yok');
    if (a && typeof a === 'object') { assert.deepEqual(Object.keys(b), Object.keys(a), yol); for (const k in a) gez(a[k], b[k], yol + '.' + k); return; }
    const m = typeof b === 'function' ? b(3, 4) + b(1, 4) : b;
    if (yol !== '.dil' && !/^\.kisi\.\w+\.0$/.test(yol)) assert.doesNotMatch(m.replace(/Püskül|Ayşe/g, ''), /[çğıöşüÇĞİÖŞÜ]/, yol);
  };
  gez(D.tr, D.en, '');
});
