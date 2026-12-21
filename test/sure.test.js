// Süre dengesi (begim 2026-12-21): "sürekli süreyi arttırıyorsun, yetişmeme riski olsun".
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync('source/game.html', 'utf8');
const src = html.split('<script>').map(x => x.split('</script>')[0]).find(x => x.includes('module.exports = { COLORS'));
const mod = { exports: {} };
new Function('module', src)(mod);
const { levelParams, generateLevel, solve, newState, tap, TIME } = mod.exports;

test('süre 6. bölümde başlar, giderek kısalır, zor bölümde daha kısadır', () => {
  assert.equal(levelParams(5).perMove, 0);
  assert.ok(levelParams(6).perMove <= 2.2);
  for (const n of [6, 11, 21, 31, 61]) assert.ok(levelParams(n + 1).perMove <= levelParams(n).perMove, 'bölüm ' + n);
  assert.ok(levelParams(10).perMove < levelParams(9).perMove && levelParams(10).perMove < levelParams(11).perMove);
});

test('ekleme az, ceza çok: tek ek süre iki erken kalkışı geçmez', () => {
  assert.ok(TIME.penalty >= 5);
  assert.ok(TIME.boost <= 10 && TIME.rescue <= 10 && TIME.gift < TIME.penalty);
  assert.ok(TIME.boost <= 2 * TIME.penalty);
});

test('her bölüm hızlı oyuncuyla (hamle 1 sn) ek süresiz bitirilebilir', () => {
  for (const n of [6, 10, 15, 25, 50, 100]) {
    const lv = generateLevel(n), s = newState(lv);
    let left = lv.time;
    for (const m of solve(lv)) { left -= 1; tap(s, m); }
    assert.equal(s.status, 'win');
    assert.ok(left > 0, `bölüm ${n}: ${left}`);
  }
});
