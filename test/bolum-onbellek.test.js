// Bölüm önbelleği ve sonsuz hat: sıradaki bölüm önceden (iş parçacığında ya da boşta) üretilir; sonuç tohumlu üretimle bire bir aynıdır.
// 100. bölümden sonra aynı kurallı üretici devam eder (zorluk 100. bölüm düzeyinde kalır).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const html = readFileSync('source/game.html', 'utf8');
const src = html.split('<script>').map(x => x.split('</script>')[0]).find(x => x.includes('module.exports = { COLORS'));
const mod = { exports: {} };
new Function('module', src)(mod);
const { SAF: S, generateLevel, levelParams, targetLoss, solve } = mod.exports;

test('üretim tohumlu: aynı bölüm her üretimde bire bir aynı ve yapısal kopyaya dayanıklı', () => {
  for (const n of [1, 6, 10, 37]) {
    const a = generateLevel(n);
    assert.deepEqual(generateLevel(n), a);
    assert.deepEqual(JSON.parse(JSON.stringify(a)), a, n + ': JSON kopyası aynı');
    assert.deepEqual(structuredClone(a), a, n + ': iş parçacığından gelen kopya aynı');
  }
});
test('önbellek: bir kez üretir, her seferinde taze kopya verir, önceden konan bölümü yeniden üretmez', () => {
  let adet = 0; const depo = S.bolumDepo(n => { adet++; return generateLevel(n); });
  const a = depo.al(8); assert.deepEqual(a, generateLevel(8)); assert.equal(adet, 1);
  a.lanes[0].length = 0; a.queue.length = 0;                       // oyun bölümü değiştirse de önbellek bozulmaz
  assert.deepEqual(depo.al(8), generateLevel(8)); assert.equal(adet, 1);
  assert.equal(depo.var(9), false); depo.koy(9, structuredClone(generateLevel(9))); assert.equal(depo.var(9), true);
  assert.deepEqual(depo.al(9), generateLevel(9)); assert.equal(adet, 1);
});
test('önbellek: en çok 6 bölüm tutar (bellek şişmez)', () => {
  const depo = S.bolumDepo(n => ({ n }));
  for (let n = 1; n <= 9; n++) depo.al(n);
  assert.deepEqual([1, 2, 3, 4, 9].map(depo.var), [false, false, false, true, true]);
});
test('sonsuz hat: 100’den sonra kurallar 100. bölüm düzeyinde kalır, bölümler çözülebilir ve birbirinden farklı', () => {
  for (const n of [101, 104, 105, 250, 999]) {
    const es = 95 + (n % 5 || 5);                                   // 96-100 arasındaki eş bölüm (aynı zor/nefes sırası)
    assert.deepEqual(levelParams(n), levelParams(es), n + ' kuralları');
    assert.equal(targetLoss(n), targetLoss(es), n + ' hedef kayıp');
  }
  const a = generateLevel(101), b = generateLevel(106), yuz = generateLevel(96);
  for (const lv of [a, b]) { assert(solve(lv), 'çözülebilir'); assert(lv.time > 0); }
  assert.notDeepEqual(a.queue, b.queue); assert.notDeepEqual(a.queue, yuz.queue);
});
test('oyun: sonsuz hat ve önbellek bağlı', () => {
  assert.match(html, /const MAXLV = 100, SONLV = 999;/);
  assert.match(html, /n = Math\.min\(SONLV, Math\.max\(1, n\)\);/);
  assert.match(html, /const lv = bolumDepo\.al\(n\);/);
  assert.match(html, /bolumHazirla\(n \+ 1\)/);
  assert.match(html, /"Yola devam: sonsuz hat": "/);
});

test('1-100. bölümler bire bir aynı kalır (zorluk Begim’in kararı; özetler dal başındaki üretimden alındı)', () => {
  const ozet = JSON.parse(readFileSync('test/bolum-ozet-1-100.json', 'utf8'));
  for (let n = 1; n <= 100; n++) assert.equal(createHash('sha256').update(JSON.stringify(generateLevel(n))).digest('hex').slice(0, 16), ozet[n], n + '. bölüm değişmiş');
});
test('sonsuz hat: 101+ bölümlerde ölçülen kayıp hedefe 0,15 içinde (nefes bölümleri dahil)', () => {
  for (const n of [101, 102, 103, 106, 111, 116, 121, 166, 205, 999]) {
    const lv = generateLevel(n);
    assert(Math.abs(lv.loss - targetLoss(n)) <= 0.15, `${n}: hedef ${targetLoss(n).toFixed(2)}, ölçülen ${lv.loss.toFixed(2)}`);
    assert(solve(lv), n + ' çözülebilir');
  }
});

test('oyun: hazır olmayan bölüme atlanınca (harita, meydan) üretim ana iş parçacığında yapılmaz, iş parçacığı beklenir', () => {
  assert.match(html, /function bolumGit\(n\) \{\n\s*n = Math\.min\(SONLV, Math\.max\(1, n\)\);\n\s*if \(!bolumIsci \|\| bolumDepo\.var\(n\)\) return startLevel\(n\);/);
  assert.match(html, /Bölüm hazırlanıyor…/); assert.match(html, /'Bölüm hazırlanıyor…': 'Getting the level ready…'/);
  assert.match(html, /\.mapst:not\(\.off\)'\)\.forEach\(b => b\.onclick = \(\) => \{ o\.remove\(\); document\.querySelectorAll\('#splash'\)\.forEach\(x => x\.remove\(\)\); bolumGit\(\+b\.dataset\.n\); \}\);/);
});
