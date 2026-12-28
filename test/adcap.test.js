import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RULES, kuralKur, fresh, load, save, canShow, noteLevelDone, noteShown, noteRewarded, dayOf, KEY } from '../native/adcap.js';

const T0 = new Date(2026, 11, 19, 12, 0, 0).getTime();
const memStore = () => { const m = new Map(); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), m }; };
// "Sonraki bölüm": sayaç artar, kural uygunsa gösterilir (ads.js ile aynı sıra)
const after = (st, levelNo, now, lost = false) => {
  st = noteLevelDone(st);
  const ok = canShow(st, { levelNo, now, lost });
  return { st: ok ? noteShown(st, now) : st, ok };
};

test('ilk 8 bölümde geçiş reklamı yok, 9. bölümde olabilir', () => {
  let st = fresh();
  for (let n = 1; n <= 8; n++) { const r = after(st, n, T0 + n * 600000); assert.equal(r.ok, false, `bölüm ${n}`); st = r.st; }
  assert.equal(after(st, 9, T0 + 9 * 600000).ok, true);
});

test('en az 3 bölümde bir', () => {
  let st = fresh(), t = T0, shown = [];
  for (let n = 9; n <= 20; n++) { t += 600000; const r = after(st, n, t); st = r.st; if (r.ok) shown.push(n); }
  assert.deepEqual(shown, [9, 12, 15, 18]);
});

test('son gösterimden en az 120 sn', () => {
  let st = noteShown(fresh(), T0);
  st = { ...st, sinceShown: 5 };
  assert.equal(canShow(st, { levelNo: 20, now: T0 + RULES.gapMs - 1 }), false);
  assert.equal(canShow(st, { levelNo: 20, now: T0 + RULES.gapMs }), true);
});

test('günde en fazla 6, ertesi gün sıfırlanır', () => {
  let st = fresh(), t = T0, n = 9, count = 0;
  for (let i = 0; i < 40; i++) { t += 200000; const r = after(st, n++, t); st = r.st; if (r.ok && dayOf(t) === dayOf(T0)) count++; if (dayOf(t) !== dayOf(T0)) break; }
  assert.equal(count, 6);
  const tomorrow = new Date(2026, 11, 20, 9, 0, 0).getTime();
  st = { ...st, sinceShown: 3 };
  assert.equal(canShow(st, { levelNo: n, now: tomorrow }), true);
  assert.equal(noteShown(st, tomorrow).today, 1);
});

test('son 60 sn içinde ödüllü izlendiyse yok', () => {
  const st = noteRewarded(fresh(), T0);
  assert.equal(canShow(st, { levelNo: 30, now: T0 + 59999 }), false);
  assert.equal(canShow(st, { levelNo: 30, now: T0 + RULES.rewardQuietMs }), true);
});

test('kayıp ekranında asla', () => {
  assert.equal(canShow(fresh(), { levelNo: 50, now: T0, lost: true }), false);
});

test('sayaçlar localStorage\'da kalır; bozuk kayıt sıfırlanır', () => {
  const s = memStore();
  const st = noteRewarded(noteShown(fresh(), T0), T0 + 5);
  save(s, st);
  assert.deepEqual(load(s), st);
  s.setItem(KEY, '{bozuk');
  assert.deepEqual(load(s), fresh());
  assert.deepEqual(load(memStore()), fresh());
});

// ---- Uzaktan ayar (www/ayar.json) ile bütünleşme: kurallar yalnız oyundaki doğrulayıcıdan (SAF.ayarDogrula) geçerek değişir ----
// Doğrulayıcının kendi tablosu: test/ayar.test.js. Buradakiler güvenlik testidir: sınırları gevşetme.
const oyun = { exports: {} };
new Function('module', readFileSync('source/game.html', 'utf8').split('<script>').map(x => x.split('</script>')[0]).find(x => x.includes('module.exports = { COLORS')))(oyun);
const { ayarKur } = oyun.exports.SAF;
const YERLESIK = { freeLevels: 8, everyLevels: 3, gapMs: 120000, dailyMax: 6, rewardQuietMs: 60000 };
const kayit = a => JSON.stringify({ t: 1000, a });
const gosterilenler = (ilk, son, aralikMs) => {
  let st = fresh(), t = T0; const g = [];
  for (let n = ilk; n <= son; n++) { t += aralikMs; st = noteLevelDone(st); if (canShow(st, { levelNo: n, now: t })) { st = noteShown(st, t); g.push(n); } }
  return g;
};

test('kabuk: ayar yokken ya da bozukken kurallar yerleşik kalır', () => {
  for (const r of [undefined, null, 5, 'x', {}, { freeLevels: 9 }, { ...YERLESIK, everyLevels: '2' }, { ...YERLESIK, gapMs: 0.5 }, { ...YERLESIK, dailyMax: -1 }, { ...YERLESIK, everyLevels: NaN }]) {
    kuralKur({ ...YERLESIK, dailyMax: 1 }); kuralKur(r);
    assert.deepEqual({ ...RULES }, YERLESIK, JSON.stringify(r));
  }
  kuralKur(ayarKur(null).reklam);
  assert.deepEqual({ ...RULES }, YERLESIK);
});

test('kabuk: uzaktan gelen geçerli kural uygulanır (daha seyrek reklam)', () => {
  try {
    kuralKur(ayarKur(kayit({ v: 1, reklam: { freeLevels: 12, everyLevels: 5 } })).reklam);
    assert.deepEqual({ ...RULES }, { ...YERLESIK, freeLevels: 12, everyLevels: 5 });
    assert.deepEqual(gosterilenler(1, 30, 600000), [13, 18, 23, 28]);
    assert.equal(fresh().sinceShown, 5);
  } finally { kuralKur(null); }
  assert.deepEqual({ ...RULES }, YERLESIK);
});

test('kabuk: ele geçirilmiş dosya bile reklamı her bölümde gösteremez', () => {
  try {
    kuralKur(ayarKur(kayit({ v: 1, reklam: { freeLevels: 0, everyLevels: 0, gapMs: 0, dailyMax: 999, rewardQuietMs: 0 } })).reklam);
    assert.deepEqual(gosterilenler(1, 5, 600000), [], 'ilk 5 bölüm her zaman reklamsız');
    const g = gosterilenler(1, 60, 600000 / 60); // bölüm başına 10 sn: hızlı oyuncu
    for (let i = 1; i < g.length; i++) assert.ok(g[i] - g[i - 1] >= 2, 'art arda iki bölümde reklam: ' + g);
    assert.ok(g.length <= 10, 'günde en çok 10: ' + g.length);
    let st = noteShown(fresh(), T0); st = { ...st, sinceShown: 9 };
    assert.equal(canShow(st, { levelNo: 50, now: T0 + 59999 }), false, 'iki reklam arası en az 60 sn');
    assert.equal(canShow(fresh(), { levelNo: 50, now: T0, lost: true }), false, 'kayıp ekranında asla');
  } finally { kuralKur(null); }
});
