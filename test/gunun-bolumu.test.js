// Günün Bölümü: her takvim günü tek özel bölüm, aylık takvimde damga, üst üste gün serisi.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync('source/game.html', 'utf8');
const src = html.split('<script>').map(x => x.split('</script>')[0]).find(x => x.includes('module.exports = { COLORS'));
const mod = { exports: {} };
new Function('module', src)(mod);
const { SAF, solve, newState, tap, levelParams } = mod.exports;
const imza = lv => JSON.stringify([lv.lanes, lv.queue]);
const gunler = (y, m, d, adet) => Array.from({ length: adet }, (_, i) => SAF.gunAnahtar(new Date(y, m, d + i)));

test('tarih anahtarı yerel güne göre, iki haneli', () => {
  assert.equal(SAF.gunAnahtar(new Date(2026, 11, 27, 23, 59)), '2026-12-27');
  assert.equal(SAF.gunAnahtar(new Date(2027, 0, 5, 0, 1)), '2027-01-05');
  assert.equal(SAF.gunDun('2027-01-01'), '2026-12-31');
  assert.equal(SAF.gunDun('2028-03-01'), '2028-02-29');
});

test('aynı tarih aynı bölüm, farklı tarih farklı bölüm', () => {
  const a = SAF.gunBolum('2026-12-27', 23), b = SAF.gunBolum('2026-12-27', 23), c = SAF.gunBolum('2026-12-28', 23);
  assert.equal(imza(a), imza(b));
  assert.deepEqual(a.solution, b.solution);
  assert.notEqual(imza(a), imza(c));
  const hepsi = new Set(gunler(2026, 11, 1, 30).map(k => imza(SAF.gunBolum(k, 23))));
  assert.equal(hepsi.size, 30);
});

test('zorluk: oyuncunun en yüksek bölümüne yakın, zor ayarında', () => {
  for (const [mx, n] of [[8, 10], [12, 10], [13, 15], [47, 45], [48, 50], [100, 100], [140, 100]]) {
    assert.equal(SAF.gunSeviye(mx), n, 'en yüksek ' + mx);
    assert.equal(levelParams(SAF.gunSeviye(mx)).hard, true);
  }
  const lv = SAF.gunBolum('2026-12-27', 23);
  assert.equal(lv.n, 25);
  assert.equal(lv.hard, true);
  assert.equal(lv.slots, levelParams(25).slots);
  assert.ok(lv.time > 0);
});

test('30 ardışık günün bölümü çözülebilir (yıl ve ay geçişi dahil)', () => {
  for (const [i, k] of gunler(2026, 11, 15, 30).entries()) {
    const lv = SAF.gunBolum(k, [8, 23, 61][i % 3]), s = newState(lv), sol = solve(lv);
    assert.ok(sol, k);
    for (const m of sol) tap(s, m);
    assert.equal(s.status, 'win', k);
    assert.ok(lv.time > sol.length, k + ': hamle başına 1 sn ile yetişir');
  }
});

test('seri: dün kazanıldıysa artar, gün atlandıysa 1 olur, aynı gün ikinci ödül yok', () => {
  let r = SAF.gunKazan({}, '2026-12-27');
  assert.deepEqual([r.kayit.seri, r.kayit.son, r.bonus, r.kayit.damga], [1, '2026-12-27', 0, ['2026-12-27']]);
  assert.equal(SAF.gunKazan(r.kayit, '2026-12-27'), null);
  r = SAF.gunKazan(r.kayit, '2026-12-28');
  assert.equal(r.kayit.seri, 2);
  assert.deepEqual(r.kayit.damga, ['2026-12-27', '2026-12-28']);
  r = SAF.gunKazan(r.kayit, '2026-12-30');
  assert.equal(r.kayit.seri, 1);
  r = SAF.gunKazan(r.kayit, '2027-01-01');
  assert.equal(r.kayit.seri, 1);
  r = SAF.gunKazan(r.kayit, '2027-01-02');
  assert.equal(r.kayit.seri, 2);
});

test('seri: her 7 günde bir ek 10 elmas', () => {
  let kayit = {}; const bonus = [];
  for (const k of gunler(2026, 11, 20, 15)) { const r = SAF.gunKazan(kayit, k); kayit = r.kayit; bonus.push(r.bonus); }
  assert.equal(kayit.seri, 15);
  assert.deepEqual(bonus, [0, 0, 0, 0, 0, 0, 10, 0, 0, 0, 0, 0, 0, 10, 0]);
});

test('görünen seri: bugün ya da dün kazanıldıysa sürer, yoksa 0', () => {
  const k = { seri: 4, son: '2026-12-26' };
  assert.equal(SAF.gunSeri(k, '2026-12-26'), 4);
  assert.equal(SAF.gunSeri(k, '2026-12-27'), 4);
  assert.equal(SAF.gunSeri(k, '2026-12-28'), 0);
  assert.equal(SAF.gunSeri({}, '2026-12-28'), 0);
});

test('damga listesi sınırsız büyümez', () => {
  let kayit = {};
  for (const k of gunler(2026, 0, 1, 120)) kayit = SAF.gunKazan(kayit, k).kayit;
  assert.ok(kayit.damga.length <= 62);
  assert.equal(kayit.damga.at(-1), '2026-04-30');
  assert.equal(kayit.seri, 120);
});

test('ay takvimi: pazartesiyle başlar, damgalı günler ve bugün işaretli', () => {
  const t = SAF.gunTakvim(2026, 11, ['2026-12-01', '2026-12-26', '2026-11-30'], '2026-12-27'); // 1 Aralık 2026 salı
  assert.equal(t.bos, 1);
  assert.equal(t.gunler.length, 31);
  assert.deepEqual(t.gunler.filter(g => g.damga).map(g => g.g), [1, 26]);
  assert.deepEqual(t.gunler.filter(g => g.bugun).map(g => g.g), [27]);
  assert.equal(SAF.gunTakvim(2027, 1, [], '2027-02-10').bos, 0); // 1 Şubat 2027 pazartesi
  assert.equal(SAF.gunTakvim(2027, 1, [], '2027-02-10').gunler.length, 28);
  assert.equal(SAF.gunTakvim(2028, 1, [], '2028-02-10').gunler.length, 29);
  assert.equal(SAF.gunTakvim(2026, 10, [], '2026-12-27').bos, 6); // 1 Kasım 2026 pazar
  assert.equal(SAF.gunTakvim(2026, 10, [], '2026-12-27').gunler.some(g => g.bugun), false);
});
