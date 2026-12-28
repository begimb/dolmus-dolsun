// Meydan okuma bağlantısı: paylaşılan adres bölüm numarasını taşır; arkadaş o bölümü açtıysa doğrudan oynar, açmadıysa hiçbir şey atlanmaz.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync('source/game.html', 'utf8');
const src = html.split('<script>').map(x => x.split('</script>')[0]).find(x => x.includes('module.exports = { COLORS'));
const mod = { exports: {} };
new Function('module', src)(mod);
const S = mod.exports.SAF;
const T = 'https://ornek.test/oyun/';

test('adres: bölüm numarası eklenir; geçersiz numarada (günün bölümü, 0, kesir) yalın adres kalır', () => {
  assert.equal(S.meydanAdres(T, 12), T + '?meydan=12');
  assert.equal(S.meydanAdres(T, 999), T + '?meydan=999');
  for (const n of [0, -1, 2.5, 1000, NaN, '12', null, undefined]) assert.equal(S.meydanAdres(T, n), T);
});
test('okuma: yalnız 1-999 arası düz sayı kabul edilir', () => {
  assert.deepEqual(S.meydanOku('12', 30), { n: 12, acik: true });
  assert.deepEqual(S.meydanOku('30', 30), { n: 30, acik: true });
  for (const m of [null, undefined, '', '0', '012', '1000', '-3', '2.5', '1e2', 'abc', '12<script>', ' 12', 12]) assert.equal(S.meydanOku(m, 30), null, String(m));
});
test('yeni oyuncu: henüz açmadığı bölüme götürülmez (öğretici ve sıra atlanmaz); 1. bölüm herkese açık', () => {
  assert.deepEqual(S.meydanOku('12', 1), { n: 12, acik: false });
  assert.deepEqual(S.meydanOku('1', 1), { n: 1, acik: true });
});
test('oyun: paylaşım adresi bölümü taşır, açılışta satır çıkar, iki dilde yazılı', () => {
  assert.match(html, /const url = SAF\.meydanAdres\(PAY_ADRES, no\);/);
  assert.match(html, /paylas\(payYazi\(levelNo, stars, [^\n]*\), gunMod \? 0 : levelNo\)/);
  assert.match(html, /SAF\.meydanOku\(params\.get\('meydan'\), Math\.max\(store\.get\('level', 1\), store\.get\('maxLevel', 1\)\)\)/);
  assert.match(html, /'Meydan okuma': 'Challenge'/);
  assert.match(html, /'Seni bekliyor': 'Waiting for you'/);
  assert.doesNotMatch(html, /startLevel\(\+params\.get\('meydan'\)/);
});

test('meydan bölümü ana ilerlemeyi değiştirmez: kayıtlı bölüm yazılmaz, bitince oyuncu kendi bölümüne döner', () => {
  assert.match(html, /levelNo = n; if \(!gunMod && !meydanDon\) store\.set\('level', n\);/);
  assert.match(html, /if \(m\.acik\) b\.onclick = \(\) => \{ meydanBitti = true; meydanDon = store\.get\('level', 1\); s\.remove\(\); bolumGit\(m\.n\); \};/);
  assert.match(html, /const goNext = \(\) => \{ if \(gunMod \|\| meydanDon\) \{ o\.remove\(\); splash\(\); return; \}/);
  assert.match(html, /if \(meydanDon\) \{ meydanDon = 0; levelNo = store\.get\('level', 1\); \}/);
});
test('meydan satırı gerçekten 44 px; kısa ekranda Sefer şeridiyle üst üste binmez', () => {
  assert.match(html, /#meydan \{ min-height: 44px; margin-bottom: 4px; \} #meydan::after \{ display: none; \}/);
  assert.match(html, /@media \(max-height: 700px\) \{ #meydan \+ #sysr \{ display: none; \} \}/);
});
