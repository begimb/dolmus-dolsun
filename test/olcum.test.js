// Ölçüm (kimliksiz toplam sayaçlar): istemcinin saf işlevleri. Sunucu ucu test/bulut.test.js'te.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync('source/game.html', 'utf8');
const src = html.split('<script>').map(x => x.split('</script>')[0]).find(x => x.includes('module.exports = { COLORS'));
const mod = { exports: {} };
new Function('module', src)(mod);
const S = mod.exports.SAF;
const O = { bugun: '2026-12-27', ilk: '2026-12-20', max: 12, p: 'ios' };

test('gün: yerel takvim günü, iki haneli; fark gün sayar', () => {
  assert.equal(S.olcumGun(new Date(2026, 0, 5, 23, 59)), '2026-01-05');
  assert.equal(S.olcumFark('2026-12-20', '2026-12-27'), 7);
  assert.equal(S.olcumFark('2026-02-28', '2026-03-01'), 1);
});

test('birikim: bölüm başına kazanma, kaybetme ve ödüllü reklam sayılır; sınırlar sıkıştırılır', () => {
  let d = {};
  d = S.olcumEkle(d, 'k', 3, '2026-12-27'); d = S.olcumEkle(d, 'k', 3, '2026-12-27'); d = S.olcumEkle(d, 'y', 4, '2026-12-27'); d = S.olcumEkle(d, 'o', undefined, '2026-12-27');
  assert.deepEqual([d.k, d.y, d.o, d.bas], [{ 3: 2 }, { 4: 1 }, 1, '2026-12-27']);
  assert.deepEqual(S.olcumEkle({}, 'k', 250, '2026-12-27').k, { 100: 1 }, '100 üstü bölüm 100 sayılır');
  assert.deepEqual(S.olcumEkle({}, 'y', 'x', '2026-12-27').y, { 1: 1 });
  for (let i = 0; i < 300; i++) { d = S.olcumEkle(d, 'k', 3, '2026-12-27'); d = S.olcumEkle(d, 'o', 0, '2026-12-27'); }
  assert.equal(d.k[3], 200); assert.equal(d.o, 200);
});

test('gövde: yalnız beklenen alanlar; hesap numarası, ad, cihaz kimliği yok', () => {
  const d = S.olcumEkle(S.olcumEkle({}, 'k', 5, O.bugun), 'y', 6, O.bugun);
  const g = S.olcumGovde(d, O);
  assert.deepEqual(g, { v: 1, p: 'ios', ilk: '2026-12-20', gun: 7, max: 12, aktif: 1, kazan: { 5: 1 }, kayip: { 6: 1 }, odul: 0 });
  assert.deepEqual(Object.keys(g).sort(), ['aktif', 'gun', 'ilk', 'kayip', 'kazan', 'max', 'odul', 'p', 'v']);
  // Durumda da kimlik yok: fazladan alan taşınmaz
  const kirli = S.olcumGovde({ ...d, id: 'abc', nick: 'Begim' }, O);
  assert.deepEqual(kirli, g);
  assert.equal(S.olcumGovde({}, { ...O, p: 'windows' }).p, 'web');
});

test('gövde: gün 60a, bölüm 100e sıkışır; ileri ya da çok eski ilk gün düzeltilir', () => {
  assert.equal(S.olcumGovde({}, { ...O, ilk: '2026-09-01' }).gun, 60);
  assert.equal(S.olcumGovde({}, { ...O, max: 340 }).max, 100);
  assert.equal(S.olcumGovde({}, { ...O, max: 0 }).max, 1);
  assert.deepEqual([S.olcumGovde({}, { ...O, ilk: '2027-01-05' }).ilk, S.olcumGovde({}, { ...O, ilk: '2027-01-05' }).gun], ['2026-12-27', 0]);
  const eski = S.olcumGovde({}, { ...O, ilk: '2024-01-01' });
  assert.equal(S.olcumFark(eski.ilk, O.bugun), 400); assert.equal(eski.gun, 60);
  assert.equal(S.olcumGovde({}, { ...O, ilk: 'bozuk' }).ilk, O.bugun);
});

test('günde bir: "bugün oynadı" işareti günde bir kez gider; sayaç yoksa ikinci istek yok', () => {
  const g = S.olcumGovde({}, O);
  assert.equal(g.aktif, 1);
  const sonra = S.olcumAl({}, O.bugun);
  assert.equal(S.olcumGovde(sonra, O), null, 'aynı gün, sayaç yok: gönderilmez');
  const oynadi = S.olcumEkle(sonra, 'k', 2, O.bugun);
  assert.deepEqual([S.olcumGovde(oynadi, O).aktif, S.olcumGovde(oynadi, O).kazan], [0, { 2: 1 }], 'aynı gün sayaç gider, işaret yinelenmez');
  assert.equal(S.olcumGovde(sonra, { ...O, bugun: '2026-12-28' }).aktif, 1, 'ertesi gün yeniden');
  assert.equal(S.olcumGovde(sonra, { ...O, bugun: '2026-12-28' }).gun, 8);
});

test('başarısız gönderim: sayaçlar silinmez, o gün yeniden denenmez, ertesi gün gider', () => {
  const once = S.olcumEkle(S.olcumEkle({ son: '2026-12-26' }, 'k', 5, O.bugun), 'o', 0, O.bugun);
  let d = S.olcumAl(once, O.bugun);
  assert.deepEqual([d.k, d.o, d.son], [{}, 0, O.bugun]);
  d = S.olcumEkle(d, 'k', 5, O.bugun); // istek yoldayken bir bölüm daha
  d = S.olcumGeri(d, once, O.bugun);
  assert.deepEqual([d.k, d.o, d.son, d.bekle], [{ 5: 2 }, 1, '2026-12-26', O.bugun]);
  assert.equal(S.olcumGovde(d, O), null, 'aynı gün yeniden denenmez');
  const g = S.olcumGovde(d, { ...O, bugun: '2026-12-28' });
  assert.deepEqual([g.aktif, g.kazan, g.odul], [1, { 5: 2 }, 1]);
});

test('14 gün sınırı: daha eski birikim atılır, "bugün oynadı" işareti yine gider', () => {
  let d = S.olcumEkle({}, 'y', 9, '2026-12-01');
  d = S.olcumGeri(S.olcumAl(d, '2026-12-01'), d, '2026-12-01');
  assert.deepEqual(S.olcumGovde(d, { ...O, bugun: '2026-12-15' }).kayip, { 9: 1 }, '14. günde durur');
  const g = S.olcumGovde(d, { ...O, bugun: '2026-12-16' });
  assert.deepEqual([g.kayip, g.aktif], [{}, 1]);
  assert.deepEqual(S.olcumEkle(d, 'k', 2, '2026-12-16').y, {}, 'yeni sayaç eskiyi taşımaz');
  assert.equal(S.olcumEkle(d, 'k', 2, '2026-12-16').bas, '2026-12-16');
});

test('arayüz: kimlik anahtarı okunmaz, çerez gitmez, bulut kapalıyken gönderilmez', () => {
  const blok = html.split('// ---- Ölçüm: kimliksiz kullanım özeti')[1].split('// ---- Sıralama (deneme')[0];
  assert.doesNotMatch(blok, /getAcc|ACC|myId|nick|api\(|Authorization/);
  assert.match(blok, /credentials: 'omit'/); assert.match(blok, /keepalive: true/);
  assert.match(blok, /if \(!httpCloud /);
  assert.match(blok, /'ddo_olcum'/, 'anahtar dd_ ile başlamaz: bulut kaydına girmez');
  assert.match(html, /k === ACC \|\| k === 'ddo_olcum'/, 'Verilerimi sil sayaçları da siler');
});
