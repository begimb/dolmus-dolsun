// Hata sayacı: betik hatası ve yakalanmamış söz reddi kimliksiz sayılır ('xs'), mevcut ölçüm yoluyla gider.
// Mesaj metni, yığın, adres hiçbir yere yazılmaz. Ölçümü kapatan oyuncuda sayılmaz.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync('source/game.html', 'utf8');
const src = html.split('<script>').map(x => x.split('</script>')[0]).find(x => x.includes('module.exports = { COLORS'));
const mod = { exports: {} };
new Function('module', src)(mod);
const S = mod.exports.SAF;

test('hata sayacı: bekleyen sayaçlara yalnız xs eklenir, 50 ile sınırlı', () => {
  assert.deepEqual(JSON.parse(S.hataEkle(null)), { b: { xs: 1 } });
  assert.deepEqual(JSON.parse(S.hataEkle('bozuk{')), { b: { xs: 1 } });
  assert.deepEqual(JSON.parse(S.hataEkle('{"k":20261227,"g":20261227,"b":{"k3":1,"xs":2}}')), { k: 20261227, g: 20261227, b: { k3: 1, xs: 3 } });
  assert.equal(JSON.parse(S.hataEkle('{"b":{"xs":50}}')).b.xs, 50);
});
test('hata sayacı: ölçümü kapatan oyuncuda yazılmaz', () => { assert.equal(S.hataEkle('{"x":1,"b":{}}'), null); });
test('hata sayacı: oturumda en çok 3 kez sayar; ölçüm kurulmadan önce depoya, sonra ölçüme yazar', () => {
  const depo = [], olcum = []; let hazir = null;
  const gor = S.hataSayaci({ yaz: () => depo.push(1), say: () => hazir });
  gor(); assert.deepEqual([depo.length, olcum.length], [1, 0]);
  hazir = k => olcum.push(k); gor(); gor(); gor(); gor();
  assert.deepEqual([depo.length, olcum], [1, ['xs', 'xs']]);
});
test('hata sayacı: dinleyici olayın içeriğini okumaz (mesaj, dosya, yığın gönderilmez)', () => {
  const blok = html.match(/\/\/ ---- Hata sayacı ----[\s\S]*?addEventListener\('unhandledrejection'[^\n]*/);
  assert(blok, 'oyunda hata dinleyicisi var');
  assert.match(blok[0], /addEventListener\('error'/);
  assert.doesNotMatch(blok[0] + src.match(/SAF\.hataEkle[\s\S]*?SAF\.hataSayaci[^\n]*/)[0], /\.message|\.stack|\.filename|\.reason|\.error\b|lineno|location\.href/);
});
test('hata sayacı: sunucu anahtarı kabul eder, sorgu ve gizlilik metinleri söyler', () => {
  const re = new RegExp(readFileSync('bulut/worker.js', 'utf8').match(/OLCUM_ANAHTAR = \/(.+?)\/,/)[1]);
  assert(re.test(S.HATA.anahtar)); assert(!re.test('h1x'));
  assert.match(readFileSync('bulut/olcum.sql', 'utf8'), /'xs'/);
  const g = readFileSync('www/gizlilik.html', 'utf8');
  assert.match(g, /hata verdiğinde yalnız bir sayaç/); assert.match(g, /only a counter goes up/);
  assert.match(readFileSync('studio/magaza/dolmus-dolsun.md', 'utf8'), /hata sayacı/i);
});
