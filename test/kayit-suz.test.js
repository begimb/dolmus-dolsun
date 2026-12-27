// Buluttan gelen kayıt telefona yazılmadan önce süzülür (SAF.kayitSuz) ve final ekranındaki yıldız toplamı sayıya çevrilip sınırlanır:
// kayıttan gelen bir değer ekrana HTML olarak giremez.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const html = readFileSync('source/game.html', 'utf8');
const src = html.split('<script>').map(x => x.split('</script>')[0]).find(x => x.includes('module.exports = { COLORS'));
const mod = { exports: {} };
new Function('module', src)(mod);
const S = mod.exports.SAF, j = JSON.stringify;

test('kayıt süzgeci: geçerli kayıt aynen geçer', () => {
  const d = { level: '12', maxLevel: '13', coins: '250', nick: '"Ayşe"', stars: '{"1":3,"2":0,"101":2}', tutDone: 'true', owned: '["hat:kasket"]', league: 'null', yeniAnahtar: '{"a":1}' };
  assert.deepEqual(S.kayitSuz(d), d);
});
test('kayıt süzgeci: türü yanlış bilinen anahtar yok sayılır', () => {
  const kotu = { level: '"12"', coins: '{"a":1}', gems: 'null1', tutDone: '1', nick: '5', stars: '[3,3]', owned: '{"0":"x"}', equip: '"klasik"', hints: 'NaN' };
  assert.deepEqual(S.kayitSuz({ ...kotu, maxLevel: '7' }), { maxLevel: '7' });
});
test('kayıt süzgeci: HTML taşıyan değer, bozuk JSON, garip anahtar adı girmez', () => {
  assert.deepEqual(S.kayitSuz({ nick: j('<img src=x onerror=alert(1)>'), stars: j({ 1: '<b>3</b>' }), 'a b': '1', '__proto__': '{}', bilinmeyen: j({ x: '<script>' }), bozuk: '{', sayi: 5, mix: j('x'.repeat(65)) }), {});
});
test('kayıt süzgeci: yıldız 0-3 arası tam sayı, bölüm numarası 1-999', () => {
  for (const s of [{ 1: 4 }, { 1: -1 }, { 1: 1.5 }, { 1: '3' }, { 0: 1 }, { 1000: 1 }, { x: 1 }]) assert.deepEqual(S.kayitSuz({ stars: j(s) }), {}, j(s));
  assert.deepEqual(S.kayitSuz(null), {}); assert.deepEqual(S.kayitSuz([1]), {});
});
test('oyun: bulut kaydı süzgeçten geçer; final ekranı yıldızları sayıya çevirip 0-3 arasına sıkıştırır', () => {
  assert.match(html, /Object\.entries\(SAF\.kayitSuz\(rem\.d\)\)\.forEach\(\(\[k, v\]\) => \{ try \{ localStorage\.setItem\('dd_' \+ k, v\)/);
  assert.doesNotMatch(html, /Object\.entries\(rem\.d\)/);
  assert.match(html, /\+n <= MAXLV \? Math\.max\(0, Math\.min\(3, Number\(best\[n\]\) \|\| 0\)\) : 0/);
});
test('süzgeçteki tür listesi oyunun okuduğu anahtarlarla çelişmez (varsayılan değerin türü aynı)', () => {
  const tur = v => v === 'null' ? null : /^(true|false)$/.test(v) ? 'mantik' : /^-?\d/.test(v) || v.startsWith('Date.now') || v.startsWith('Math.') ? 'sayi' : v[0] === "'" ? 'yazi' : v[0] === '{' ? 'nesne' : v[0] === '[' ? 'dizi' : null;
  for (const [, k, v] of html.matchAll(/store\.get\('([A-Za-z0-9_]+)', ([^,)]+)/g)) { const t = tur(v.trim()); if (t && S.KAYIT_TUR[k]) assert.equal(S.KAYIT_TUR[k], t, k); }
});
