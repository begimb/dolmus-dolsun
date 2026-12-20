import test from 'node:test';
import assert from 'node:assert/strict';
import { pulses } from '../native/pattern.js';

test('tek sayı tek vuruş', () => {
  assert.deepEqual(pulses(12), [{ at: 0, style: 'MEDIUM' }]);
  assert.deepEqual(pulses(6), [{ at: 0, style: 'LIGHT' }]);
});
test('desen: aralar atlanır, başlangıçlar birikir', () => {
  assert.deepEqual(pulses([220, 90, 220]), [{ at: 0, style: 'LONG' }, { at: 310, style: 'LONG' }]);
  assert.deepEqual(pulses([25, 30, 25]), [{ at: 0, style: 'MEDIUM' }, { at: 55, style: 'MEDIUM' }]);
  assert.deepEqual(pulses([60, 60, 60]), [{ at: 0, style: 'HEAVY' }, { at: 120, style: 'HEAVY' }]);
});
test('0 ve boş desen titreşmez', () => { assert.deepEqual(pulses(0), []); assert.deepEqual(pulses([]), []); });
