import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, mkdtempSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

test('inject_pwa: oyun aynen kalır, uygulama eklentisi bir kez eklenir', () => {
  const out = join(mkdtempSync(join(tmpdir(), 'dd-')), 'index.html');
  execFileSync('python3', ['scripts/inject_pwa.py', 'source/game.html', out]);
  const html = readFileSync(out, 'utf8');
  assert.equal(html.split('src="native-shim.js"').length - 1, 1);
  assert.ok(!html.includes('C.Plugins.Haptics'));
  const game = readFileSync('source/game.html', 'utf8');
  const tail = game.slice(game.indexOf('<script>'), game.lastIndexOf('</body>'));
  assert.ok(html.includes(tail));
});
