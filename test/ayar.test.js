// Uzaktan ayar (www/ayar.json): yalnız veri. Tek doğrulayıcı oyunun mantık betiğinde (SAF.ayarDogrula);
// kabuk (native/adcap.js) reklam kurallarını onun çıktısından alır. Sınırlar oyuncuyu korur: gevşetme.
// Kabukla bütünleşme (reklam sıklığı) her değişiklikte koşsun diye test/adcap.test.js içinde.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RULES } from '../native/adcap.js';

const html = readFileSync('source/game.html', 'utf8');
const src = html.split('<script>').map(x => x.split('</script>')[0]).find(x => x.includes('module.exports = { COLORS'));
const mod = { exports: {} };
new Function('module', src)(mod);
const { ayarDogrula, ayarKur, ayarKayit, ayarEski } = mod.exports.SAF;

const PAKET = JSON.parse(readFileSync('www/ayar.json', 'utf8'));
const YERLESIK = { freeLevels: 8, everyLevels: 3, gapMs: 120000, dailyMax: 6, rewardQuietMs: 60000 };
const SINIR = { freeLevels: [5, 40], everyLevels: [2, 10], gapMs: [60000, 600000], dailyMax: [0, 10], rewardQuietMs: [30000, 300000] };
const kayit = (a, t = 1000) => JSON.stringify({ t, a });

test('paketteki ayar.json geçerli, doğrulayıcıdan aynen çıkar ve reklam kuralları yerleşik değerlerle aynı', () => {
  assert.deepEqual(ayarDogrula(PAKET), PAKET);
  assert.deepEqual(PAKET.reklam, YERLESIK);
  assert.deepEqual({ ...RULES }, YERLESIK, 'kabuktaki yerleşik kurallar');
});

test('eksik alan yerleşik değeri alır', () => {
  assert.deepEqual(ayarDogrula({ v: 1 }), { v: 1, reklam: YERLESIK, ac: {}, kapali: [] });
  assert.deepEqual(ayarDogrula({ v: 1, reklam: { dailyMax: 4 } }).reklam, { ...YERLESIK, dailyMax: 4 });
});

test('aşırı değer sınıra sıkışır (iki yönde)', () => {
  for (const [k, [az, cok]] of Object.entries(SINIR)) {
    assert.equal(ayarDogrula({ v: 1, reklam: { [k]: az - 1 } }).reklam[k], az, k + ' alt');
    assert.equal(ayarDogrula({ v: 1, reklam: { [k]: -5 } }).reklam[k], az, k + ' eksi');
    assert.equal(ayarDogrula({ v: 1, reklam: { [k]: cok + 1 } }).reklam[k], cok, k + ' üst');
    assert.equal(ayarDogrula({ v: 1, reklam: { [k]: 1e15 } }).reklam[k], cok, k + ' dev');
    assert.equal(ayarDogrula({ v: 1, reklam: { [k]: az } }).reklam[k], az);
    assert.equal(ayarDogrula({ v: 1, reklam: { [k]: cok } }).reklam[k], cok);
  }
  assert.deepEqual(ayarDogrula({ v: 1, ac: { karne: 0, gun: 101, yaris: 100 } }).ac, { karne: 1, gun: 100, yaris: 100 });
});

test('yanlış tip yerleşik değeri alır; ac içinde yanlış tip atılır (çağıranın varsayılanı geçer)', () => {
  for (const kotu of ['3', 2.5, null, true, [], {}, NaN, Infinity, 1e400]) {
    for (const k of Object.keys(YERLESIK)) assert.equal(ayarDogrula({ v: 1, reklam: { [k]: kotu } }).reklam[k], YERLESIK[k], k + ' ' + String(kotu));
    assert.deepEqual(ayarDogrula({ v: 1, ac: { karne: kotu } }).ac, {});
  }
  for (const kotu of ['x', 5, null, [1, 2]]) assert.deepEqual(ayarDogrula({ v: 1, reklam: kotu, ac: kotu, kapali: kotu }), { v: 1, reklam: YERLESIK, ac: {}, kapali: [] });
});

test('şema dışı alan yok sayılır', () => {
  const a = ayarDogrula({ v: 1, kod: 'alert(1)', adres: 'https://kotu.example/x.js', reklam: { freeLevels: 9, birim: 'ca-app-pub-1/2', url: 'http://x' }, ac: { 'Karne': 3, 'a b': 3, '<b>': 3, __proto__: 3, ['x'.repeat(25)]: 3, gun: 9 } });
  assert.deepEqual(Object.keys(a).sort(), ['ac', 'kapali', 'reklam', 'v']);
  assert.deepEqual(Object.keys(a.reklam).sort(), Object.keys(YERLESIK).sort());
  assert.deepEqual(a.ac, { gun: 9 });
  assert.equal(a.reklam.freeLevels, 9);
});

test('kapali süzülür: yalnız kısa [a-z0-9-] dizeler, yinelenen atılır, en çok 20', () => {
  assert.deepEqual(ayarDogrula({ v: 1, kapali: ['yaris', 'yaris', 'Gun', '', 5, null, '<img src=x onerror=alert(1)>', 'javascript:alert(1)', 'a'.repeat(25), 'a'.repeat(24), 'cark-2', ['x'], { a: 1 }] }).kapali,
    ['yaris', 'a'.repeat(24), 'cark-2']);
  assert.equal(ayarDogrula({ v: 1, kapali: Array.from({ length: 500 }, (_, i) => 'o' + i) }).kapali.length, 20);
  assert.equal(Object.keys(ayarDogrula({ v: 1, ac: Object.fromEntries(Array.from({ length: 500 }, (_, i) => ['o' + i, 5])) }).ac).length, 20);
});

test('v bilinenden büyükse ya da geçersizse dosya yok sayılır', () => {
  for (const v of [2, 99, 0, -1, '1', 1.5, null, undefined]) assert.equal(ayarDogrula({ ...PAKET, v }), null, String(v));
  for (const ham of [null, undefined, 'metin', 5, [], [PAKET]]) assert.equal(ayarDogrula(ham), null);
});

test('kötü niyetli dosya: reklam her bölümde gösterilemez, HTML ve kod hiçbir yere geçmez', () => {
  const kotu = { v: 1, reklam: { freeLevels: 0, everyLevels: 0, gapMs: 0, dailyMax: 999, rewardQuietMs: 0 }, ac: { karne: '<script>alert(1)</script>' }, kapali: ['<script>alert(1)</script>', 'yaris"><img>'], html: '<b>x</b>' };
  const a = ayarDogrula(kotu);
  assert.deepEqual(a.reklam, { freeLevels: 5, everyLevels: 2, gapMs: 60000, dailyMax: 10, rewardQuietMs: 30000 });
  assert.deepEqual(a.ac, {}); assert.deepEqual(a.kapali, []);
  assert.deepEqual(Object.keys(a).sort(), ['ac', 'kapali', 'reklam', 'v']);
});

test('saklanan kayıt: bu oturumun ayarı; kayıt yoksa ya da bozuksa yerleşik', () => {
  for (const m of [null, undefined, '', '{bozuk', 'null', '5', '[]', '{}', kayit(null), kayit({ ...PAKET, v: 2 })]) {
    const A = ayarKur(m);
    assert.deepEqual({ ...A.reklam }, YERLESIK, String(m));
    assert.equal(A.ac('karne', 6), 6); assert.equal(A.kapali('yaris'), false); assert.equal(A.t, 0);
  }
  const A = ayarKur(kayit({ v: 1, reklam: { everyLevels: 4 }, ac: { karne: 12 }, kapali: ['yaris'] }, 777));
  assert.equal(A.t, 777);
  assert.equal(A.reklam.everyLevels, 4);
  assert.equal(A.ac('karne', 6), 12);
  assert.equal(A.ac('gun', 8), 8, 'dosyada olmayan eşik: çağıranın varsayılanı');
  assert.equal(A.ac('constructor', 3), 3); assert.equal(A.ac('__proto__', 3), 3); assert.equal(A.ac('toString', 3), 3);
  assert.equal(A.kapali('yaris'), true); assert.equal(A.kapali('karne'), false);
  assert.throws(() => { 'use strict'; A.reklam.everyLevels = 1; }, TypeError, 'oturum ortasında değişmez');
});

test('saklanan kayıt da yeniden doğrulanır (elle bozulmuş localStorage)', () => {
  const A = ayarKur(kayit({ v: 1, reklam: { everyLevels: 0, dailyMax: 999 }, ac: { karne: 5000 }, kapali: ['<x>'] }));
  assert.equal(A.reklam.everyLevels, 2); assert.equal(A.reklam.dailyMax, 10);
  assert.equal(A.ac('karne', 6), 100); assert.equal(A.kapali('<x>'), false);
});

test('indirilen gövde: geçerliyse alınma zamanıyla saklanacak metin, değilse null', () => {
  const m = ayarKayit(JSON.stringify({ ...PAKET, ac: { karne: 9 }, fazla: 1 }), 5000);
  assert.deepEqual(JSON.parse(m), { t: 5000, a: { ...PAKET, ac: { karne: 9 } } });
  assert.equal(ayarKur(m).ac('karne', 6), 9);
  for (const g of ['', '<!doctype html><html>404</html>', '{bozuk', 'null', JSON.stringify({ ...PAKET, v: 2 }), undefined, null, 5, JSON.stringify({ ...PAKET, dolgu: 'x'.repeat(5000) })]) assert.equal(ayarKayit(g, 5000), null, String(g).slice(0, 30));
});

test('en çok 6 saatte bir yeniden çekilir; saat geri alınmışsa da çekilir', () => {
  const S = 3600000, simdi = 100 * S;
  assert.equal(ayarEski(0, simdi), true, 'hiç alınmamış');
  assert.equal(ayarEski(simdi - 1000, simdi), false);
  assert.equal(ayarEski(simdi - 6 * S + 1, simdi), false);
  assert.equal(ayarEski(simdi - 6 * S, simdi), true);
  assert.equal(ayarEski(simdi + 5000, simdi), true, 'gelecekten kayıt');
  assert.equal(ayarEski(NaN, simdi), true);
});
