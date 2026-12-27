// Garaj: günün fırsatı (%30 indirim) ve elmas paketleri. Gerçek para yok; her şey jeton ve elmasla.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync('source/game.html', 'utf8');
const src = html.split('<script>').map(x => x.split('</script>')[0]).find(x => x.includes('module.exports = { COLORS'));
const mod = { exports: {} };
new Function('module', src)(mod);
const { SAF } = mod.exports;

const ESYA = [{ k: 'hat:bere', cost: 360 }, { k: 'hat:fes', cost: 700 }, { k: 'skin:alev', cost: 1260 }, { k: 'pax:turist', cost: 1600 }, { k: 'hat:kasket', cost: 0 }];

test('aynı gün hep aynı fırsat; sıra değişse de değişmez; günler arasında değişir', () => {
  const a = SAF.firsatSec('2026-12-27', ESYA, []);
  assert.ok(a);
  for (let i = 0; i < 5; i++) assert.equal(SAF.firsatSec('2026-12-27', ESYA, []), a);
  assert.equal(SAF.firsatSec('2026-12-27', [...ESYA].reverse(), []), a);
  const gunler = new Set();
  for (let g = 1; g <= 28; g++) gunler.add(SAF.firsatSec('2026-11-' + g, ESYA, []));
  assert.ok(gunler.size >= 3, 'günden güne değişmeli: ' + [...gunler]);
});

test('sahip olunan ve ücretsiz eşya fırsat olmaz', () => {
  for (let g = 1; g <= 60; g++) {
    const k = SAF.firsatSec('2026-10-' + g, ESYA, ['hat:bere', 'skin:alev']);
    assert.ok(['hat:fes', 'pax:turist'].includes(k), k);
  }
});

test('aday yoksa null', () => {
  assert.equal(SAF.firsatSec('2026-12-27', ESYA, ESYA.map(e => e.k)), null);
  assert.equal(SAF.firsatSec('2026-12-27', [], []), null);
  assert.equal(SAF.firsatSec('2026-12-27', [{ k: 'hat:kasket', cost: 0 }], []), null);
});

test('indirimli fiyat tam sayı ve taban fiyatın %70\'i (±1)', () => {
  const fiyatlar = [...src.matchAll(/cost: (\d+)/g)].map(m => +m[1]).concat([...html.matchAll(/cost: (\d+)/g)].map(m => +m[1])).filter(Boolean);
  assert.ok(fiyatlar.length > 40, 'garaj fiyatları kaynaktan okunmalı');
  for (const c of fiyatlar.concat([1, 3, 7, 999, 4501])) {
    const f = SAF.firsatFiyat(c);
    assert.ok(Number.isSafeInteger(f), c + ' -> ' + f);
    assert.ok(Math.abs(f - c * 0.7) <= 1, c + ' -> ' + f);
    assert.ok(f < c || c < 2);
  }
});

test('üç paket: içerik var olan elmas dükkânı kalemleri, fiyat tek tek toplamdan %20-25 ucuz ve tam sayı', () => {
  // GEMSHOP arayüz betiğinde; tek tek fiyatları kaynaktan ayıkla
  const blok = html.slice(html.indexOf('const GEMSHOP = ['), html.indexOf('];', html.indexOf('const GEMSHOP = [')));
  const tek = Object.fromEntries([...blok.matchAll(/id: '(\w+)'[^\n]*?gem: (\d+)/g)].map(m => [m[1], +m[2]]));
  assert.ok(Object.keys(tek).length >= 5);
  assert.equal(SAF.PAKETLER.length, 3);
  assert.equal(new Set(SAF.PAKETLER.map(p => p.id)).size, 3);
  for (const p of SAF.PAKETLER) {
    assert.ok(p.items.length >= 2, p.id);
    assert.ok(!(p.id in tek), 'paket kimliği dükkân kalemiyle çakışmamalı: ' + p.id);
    for (const i of p.items) assert.ok(tek[i] > 0 && i !== 'mega', p.id + ': ' + i);
    const toplam = p.items.reduce((a, i) => a + tek[i], 0), f = SAF.paketFiyat(toplam);
    assert.ok(Number.isSafeInteger(f), p.id);
    assert.ok(f <= toplam * 0.8 && f >= toplam * 0.75, `${p.id}: ${toplam} -> ${f}`);
    assert.equal(SAF.paketUcuz(toplam, f), true);
  }
  assert.equal(SAF.paketUcuz(100, 81), false);
  assert.equal(SAF.paketUcuz(100, 74), false);
  assert.equal(SAF.paketUcuz(100, 77.5), false);
});
