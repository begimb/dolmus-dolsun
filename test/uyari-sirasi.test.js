const test = require('node:test');
const assert = require('node:assert');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const src = readFileSync(join(__dirname, '..', 'source', 'game.html'), 'utf8');

test('süre ve kalkış uyarısı "yeni araç" penceresinden önce gelir', () => {
  const i = src.indexOf('else if (acil)'), j = src.indexOf('else if (needMini)');
  assert.ok(i > 0 && j > i, 'kaybettiren kural, araç tanıtımının arkasında kalmamalı');
  assert.match(src, /const acil = level\.time && !store\.get\('timeSeen', false\) \? 'time' : level\.depart/);
});

test('hazine kartı: genel kart zemini mor zemini ezmez', () => {
  const genel = src.indexOf('#app .card {'), hazine = src.search(/#app \.card\.chestcard \{ background: radial-gradient/);
  assert.ok(genel > 0 && hazine > genel);
});
