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
  assert.deepEqual(S.kayitSuz({ city: j('<img src=x onerror=alert(1)>'), stars: j({ 1: '<b>3</b>' }), 'a b': '1', '__proto__': '{}', bilinmeyen: j({ x: '<script>' }), bozuk: '{', sayi: 5, mix: j('x'.repeat(65)) }), {});
});
test('kayıt süzgeci: \\u003c kaçışıyla yazılmış HTML de girmez (çözülmüş değere bakılır)', () => {
  const kacis = '{"a":"\\u003cimg src=x onerror=alert(1)\\u003e"}';
  assert(!kacis.includes('<')); assert.equal(JSON.parse(kacis).a, '<img src=x onerror=alert(1)>');
  assert.deepEqual(S.kayitSuz({ equip: kacis, bilinmeyen: kacis, binv: '{"yer":"\\u003cb\\u003e1"}', mix: '"\\u0022 onload=\\u0022x"', gizli: '["\\u0026lt;"]', album: '{"\\u003ci\\u003e":1}', derin: '[[[{"x":["\\u003c"]}]]]' }), {});
});
test('kayıt süzgeci: iç alanlar sonlu sayı olmalı; saklanan metin denetlenen değerin kendisidir', () => {
  for (const [k, v] of [['event', { prog: '5' }], ['event', { prog: 1, got: 'x' }], ['tasks', { list: [{ id: 'a', prog: '2' }] }], ['tasks', { list: 'x' }], ['binv', { yer: '3' }], ['league', { pts: '9' }], ['karne', { p: [] }], ['bonusPts', { 1: null }]]) assert.deepEqual(S.kayitSuz({ [k]: j(v) }), {}, k + ' ' + j(v));
  const iyi = { event: j({ id: 'bilet', prog: 12, got: 1 }), tasks: j({ d: '2026-12-28', list: [{ id: 'kazan3', prog: 2, done: false }] }), binv: j({ yer: 2 }), league: j({ w: '2026-52', tier: 1, pts: 40 }) };
  assert.deepEqual(S.kayitSuz(iyi), iyi);
  assert.deepEqual(S.kayitSuz({ level: ' 12 ', stars: '{ "1" : 3 }' }), { level: '12', stars: '{"1":3}' });
});
test('kayıt süzgeci: takma ad serbest metindir (ekrana esc ile yazılır), kırılmaz', () => {
  assert.deepEqual(S.kayitSuz({ nick: j("Ali'nin <3 & co") }), { nick: j("Ali'nin <3 & co") });
  for (const m of html.matchAll(/\$\{[^}]*nick\(\)[^}]*\}/g)) assert.match(m[0], /esc\(|slice\(0, 16\)/, m[0]);
});
test('oyun: kayıttan gelen sayaçlar ekrana sayıya çevrilerek yazılır', () => {
  for (const k of ['${+ev.prog || 0}', '${+tk.prog || 0}', '${+binv[b.id] || 0}', '${+have[it.id] || 0}', '${+ev.ev.prog || 0}']) assert(html.includes(k), k);
  assert.doesNotMatch(html, /\$\{(ev\.prog|tk\.prog|binv\[b\.id\]|have\[it\.id\]|ev\.ev\.prog)\}/);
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

test('kayıt biçimi: bölüm 1-999 tam sayı, sayaçlar eksi olamaz, lig kademesi 0-4', () => {
  for (const [k, v] of [['level', -5], ['level', 2.5], ['level', 0], ['level', 1e9], ['maxLevel', 2.5], ['maxLevel', 1001], ['coins', -1], ['gems', -3], ['hints', -1], ['streak', -2], ['league', { w: 'x', tier: 'a', pts: 1 }], ['league', { w: 'x', tier: 5, pts: 1 }], ['league', { w: 'x', tier: 1.5, pts: 1 }], ['league', { w: 3, tier: 1, pts: 1 }], ['league', { w: 'x', tier: 0, pts: -1 }]]) {
    assert.equal(S.kayitBicim(k, v), false, k + ' ' + j(v)); assert.deepEqual(S.kayitSuz({ [k]: j(v) }), {}, k + ' ' + j(v));
  }
  for (const [k, v] of [['level', 1], ['level', 999], ['maxLevel', 1000], ['coins', 0], ['league', { w: '2026-52', tier: 4, pts: 0 }], ['league', null], ['level', null], ['bilinmeyen', 'x']]) assert.equal(S.kayitBicim(k, v), true, k + ' ' + j(v));
});
test('oyun: açılışta telefondaki kayıt da aynı biçim denetiminden geçer, bozuksa varsayılana düşer', () => {
  assert.match(html, /get\(k, d\) \{ try \{ const m = localStorage\.getItem\('dd_' \+ k\); if \(m == null\) return d; const v = JSON\.parse\(m\); return SAF\.kayitBicim\(k, v\) \? v : d; \} catch \(e\) \{ return d; \} \}/);
});
