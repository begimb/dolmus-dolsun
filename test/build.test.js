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

test('inject_pwa: test betiği yalnız --autotest ile eklenir', () => {
  const dir = mkdtempSync(join(tmpdir(), 'dd-'));
  execFileSync('python3', ['scripts/inject_pwa.py', 'source/game.html', join(dir, 'a.html')]);
  assert.ok(!readFileSync(join(dir, 'a.html'), 'utf8').includes('autotest.js'));
  execFileSync('python3', ['scripts/inject_pwa.py', 'source/game.html', join(dir, 'b.html'), '--autotest']);
  assert.equal(readFileSync(join(dir, 'b.html'), 'utf8').split('src="autotest.js"').length - 1, 1);
  assert.ok(readFileSync(join(dir, 'autotest.js'), 'utf8').includes('DDTEST'));
});
