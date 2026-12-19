import test from 'node:test';
import assert from 'node:assert/strict';
import { RULES, fresh, load, save, canShow, noteLevelDone, noteShown, noteRewarded, dayOf, KEY } from '../native/adcap.js';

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
