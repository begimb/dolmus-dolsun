// Takım formaları: her ülkenin kendi takım renkleri olmalı, veri çizilebilir ve çevrilebilir olmalı.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync('source/game.html', 'utf8');
const cut = (a, b) => src.slice(src.indexOf(a), src.indexOf(b));
const code = cut('const COUNTRIES = {', "// Bölümler 5'erli gruplar");
const { COUNTRIES, KITS, KIT_ITEMS, KIT_BY_ID, D } = new Function(`const I18N = { D: {} }; ${code}; return { COUNTRIES, KITS, KIT_ITEMS, KIT_BY_ID, D: I18N.D };`)();

test('her ülkenin en az 5 forması var, fazladan ülke yok', () => {
  assert.deepEqual(Object.keys(KITS).sort(), Object.keys(COUNTRIES).sort());
  for (const c in KITS) assert.ok(KITS[c].length >= 5, c);
});
test('Türkiye: sarı-kırmızı, siyah-beyaz, bordo-mavi', () => {
  const tr = KIT_ITEMS.filter(k => k.land === 'tr').map(k => k.name);
  for (const n of ['Sarı-kırmızı forma', 'Siyah-beyaz forma', 'Bordo-mavi forma']) assert.ok(tr.includes(n), n);
});
test('kimlikler tekil; her formanın deseni çizilebiliyor, İngilizcesi var, fiyatı aynı', () => {
  assert.equal(new Set(KIT_ITEMS.map(k => k.id)).size, KIT_ITEMS.length);
  const draw = cut('function kitSVG(', '// ---- Şoför avatarı');
  for (const k of KIT_ITEMS) {
    assert.ok(draw.includes(`      ${KIT_BY_ID[k.id].pat}: () =>`), k.id);
    assert.ok(/ jersey$/.test(D[k.name]) && D[k.d], k.name);
    assert.equal(k.cost, 1800);
  }
});
test('aynı ülkede aynı ad iki kez yok', () => {
  const s = KIT_ITEMS.map(k => k.land + k.name); assert.equal(new Set(s).size, s.length);
});
