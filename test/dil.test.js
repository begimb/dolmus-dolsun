// İngilizce sözlük: çeviride yer tutucular {0},{1}… olmalı; {n}/{r} kalırsa ekranda "Level {n}" diye görünür.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

test('İngilizce çevirilerde {n} ya da {r} kalmaz', () => {
  const html = fs.readFileSync(path.join(__dirname, '../source/game.html'), 'utf8');
  const ciftler = [...html.matchAll(/"((?:[^"\\]|\\.)*)"\s*:\s*"((?:[^"\\]|\\.)*)"/g)];
  assert.ok(ciftler.length > 500, 'sözlük bulunamadı');
  assert.deepEqual(ciftler.filter(([, , en]) => /\{[nr]\}/.test(en)).map(([, tr]) => tr), []);
});
