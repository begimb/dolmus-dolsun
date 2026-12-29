// Şoför Karnesi: aya yayılan 20 basamaklı ödül yolu. Eşik ve ödül tablosu saf veri; hesaplar SAF üzerinden sınanır.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync('source/game.html', 'utf8');
const src = html.split('<script>').map(x => x.split('</script>')[0]).find(x => x.includes('module.exports = { COLORS'));
const mod = { exports: {} };
new Function('module', src)(mod);
const S = mod.exports.SAF;
const K = S.KARNE;

test('20 basamak; eşikler artar, aralık giderek açılır', () => {
  assert.equal(K.esik.length, 20);
  assert.equal(K.odul.length, 20);
  const fark = K.esik.map((e, i) => e - (i ? K.esik[i - 1] : 0));
  fark.forEach((f, i) => { assert.ok(Number.isInteger(f) && f > 0, 'basamak ' + (i + 1)); if (i) assert.ok(f >= fark[i - 1], 'aralık daralmaz: ' + (i + 1)); });
  assert.ok(fark[19] >= 3 * fark[0], 'son aralık ilkinden belirgin geniş');
});

test('aktif oyuncu (ayda ~250+ yıldız) sona ulaşır; günde 2 bölüm oynayan yarıyı geçer', () => {
  assert.ok(K.esik[19] <= 300 && K.esik[19] >= 220); // günde 8 bölüm oynayan ayın ilk haftasında bitirmesin
  // günde 2 bölüm, 30 gün, bölüm başına ortalama 2 yıldız, beşte biri kaybedilse bile
  assert.ok(S.karneBasamak(2 * 30 * 2 * 0.8) > 10);
  // ilk gün iki bölümde ilk ödül gelir
  assert.ok(K.esik[0] <= 4);
});

test('toplam ödül ekonomi ölçeğinin içinde, son basamak en büyüğü', () => {
  const t = S.karneTopla(K.odul.map((_, i) => i));
  assert.ok(t.c >= 1200 && t.c <= 1500, 'jeton ' + t.c);
  assert.ok(t.g >= 20 && t.g <= 30, 'elmas ' + t.g);
  assert.ok(t.h >= 1 && t.h <= 6, 'ipucu ' + t.h);
  const guc = Object.values(t.b).reduce((a, x) => a + x, 0);
  assert.ok(guc >= 1 && guc <= 8, 'güç ' + guc);
  for (const k of Object.keys(t.b)) assert.ok(['yer', 'kalkan', 'sure', 'cift'].includes(k), k);
  K.odul.forEach((o, i) => {
    for (const k of Object.keys(o)) assert.ok(['c', 'g', 'h', 'b'].includes(k), `basamak ${i + 1}: ${k}`);
    assert.ok((o.c || 0) + (o.g || 0) + (o.h || 0) + Object.keys(o.b || {}).length > 0, 'boş ödül yok: ' + (i + 1));
    if (i < 19) assert.ok((o.c || 0) < K.odul[19].c && (o.g || 0) < K.odul[19].g, 'son basamak en büyük: ' + (i + 1));
  });
});

test('ay anahtarı yerel takvim ayıdır; kalan gün ayın son gününde 1', () => {
  assert.equal(S.karneAy(new Date(2026, 11, 27)), '2026-12');
  assert.equal(S.karneAy(new Date(2027, 0, 1, 0, 0, 1)), '2027-01');
  assert.equal(S.karneAy(new Date(2026, 11, 31, 23, 59, 59)), '2026-12');
  assert.equal(S.karneKalanGun(new Date(2026, 11, 27)), 5);
  assert.equal(S.karneKalanGun(new Date(2026, 11, 31, 23, 0)), 1);
  assert.equal(S.karneKalanGun(new Date(2027, 1, 1)), 28);
  assert.equal(S.karneKalanGun(new Date(2028, 1, 1)), 29);
});

test('puan: yıldız sayısı, zor bölümde +1', () => {
  assert.equal(S.karnePuan(3, false), 3);
  assert.equal(S.karnePuan(3, true), 4);
  assert.equal(S.karnePuan(1, false), 1);
  assert.equal(S.karnePuan(undefined, true), 0);
  assert.equal(S.karnePuan(9, false), 3);
});

test('puan → basamak', () => {
  assert.equal(S.karneBasamak(0), 0);
  assert.equal(S.karneBasamak(K.esik[0] - 1), 0);
  assert.equal(S.karneBasamak(K.esik[0]), 1);
  assert.equal(S.karneBasamak(K.esik[9]), 10);
  assert.equal(S.karneBasamak(K.esik[19] - 1), 19);
  assert.equal(S.karneBasamak(K.esik[19]), 20);
  assert.equal(S.karneBasamak(99999), 20);
  assert.equal(S.karneBasamak(NaN), 0);
});

test('puan eklenince yeni ulaşılan basamak bildirilir, yoksa 0', () => {
  const d = new Date(2026, 11, 10);
  let r = S.karneEkle({ m: '2026-12', p: 0, got: [] }, 1);
  assert.deepEqual(r, { st: { m: '2026-12', p: 1, got: [] }, yeni: 0 });
  r = S.karneEkle(r.st, K.esik[0] - 1);
  assert.equal(r.yeni, 1);
  // tek bölüm iki eşiği birden geçerse en yükseği söylenir
  r = S.karneEkle({ m: '2026-12', p: K.esik[1] - 1, got: [] }, K.esik[2] - K.esik[1] + 1);
  assert.equal(r.yeni, 3);
  assert.equal(S.karneEkle({ m: '2026-12', p: K.esik[19] + 5, got: [] }, 4).yeni, 0);
  assert.equal(S.karneAy(d), '2026-12');
});

test('bekleyen: ulaşılmış ama alınmamış basamaklar', () => {
  assert.deepEqual(S.karneBekleyen({ m: 'x', p: K.esik[3], got: [0, 2] }), [1, 3]);
  assert.deepEqual(S.karneBekleyen({ m: 'x', p: 0, got: [] }), []);
  // ulaşılmamış basamak "alındı" yazılmış olsa da (bozuk kayıt) bekleyen hesabı bozulmaz
  assert.deepEqual(S.karneBekleyen({ m: 'x', p: K.esik[1], got: [7] }), [0, 1]);
});

test('al: yalnız ulaşılmış ve alınmamış basamak verilir, ikinci kez verilmez', () => {
  const st = { m: '2026-12', p: K.esik[1], got: [] };
  const a = S.karneAl(st, 1);
  assert.deepEqual(a.odul, S.karneTopla([1]));
  assert.deepEqual(a.st.got, [1]);
  assert.equal(S.karneAl(a.st, 1).odul, null);
  assert.equal(S.karneAl(a.st, 2).odul, null, 'ulaşılmamış basamak alınamaz');
  assert.equal(S.karneAl(a.st, -1).odul, null);
  assert.equal(S.karneAl(a.st, 1.5).odul, null);
  assert.deepEqual(st.got, [], 'girdi değişmez');
});

test('ay dönümü: alınmamış ulaşılmış ödüller verilir, yol sıfırlanır', () => {
  const st = { m: '2026-12', p: K.esik[4] + 1, got: [0, 1, 3] };
  const ayni = S.karneDon(st, new Date(2026, 11, 31, 23, 59));
  assert.equal(ayni.odul, null);
  assert.deepEqual(ayni.st, st);
  const r = S.karneDon(st, new Date(2027, 0, 1, 0, 1));
  assert.deepEqual(r.st, { m: '2027-01', p: 0, got: [] });
  assert.deepEqual(r.odul, S.karneTopla([2, 4]));
  // ikinci kez çağrılınca bir daha vermez
  assert.equal(S.karneDon(r.st, new Date(2027, 0, 2)).odul, null);
  // hepsi alınmışsa ya da hiç puan yoksa ödül yok, yine sıfırlanır
  const bos = S.karneDon({ m: '2026-12', p: K.esik[0], got: [0] }, new Date(2027, 0, 5));
  assert.equal(bos.odul, null);
  assert.equal(bos.st.m, '2027-01');
});

test('kayıt yoksa ya da bozuksa temiz başlar, çökmeden', () => {
  const d = new Date(2026, 11, 27);
  for (const bad of [null, undefined, 5, 'x', [], {}, { m: 5, p: 'çok', got: 'yok' }, { m: '2026-12', p: -4, got: [1, 'a', 99, -1, 1] }]) {
    const r = S.karneDon(bad, d);
    assert.equal(r.st.m, '2026-12');
    assert.ok(Number.isInteger(r.st.p) && r.st.p >= 0);
    assert.ok(Array.isArray(r.st.got) && r.st.got.every(i => Number.isInteger(i) && i >= 0 && i < 20));
  }
  assert.deepEqual(S.karneDon({ m: '2026-12', p: 7.9, got: [1, 1, 0] }, d).st, { m: '2026-12', p: 7, got: [0, 1] });
  assert.equal(S.karneDon(null, d).odul, null);
});

test('toplama: jeton, elmas, ipucu ve güçler ayrı ayrı toplanır', () => {
  const hepsi = S.karneTopla(K.odul.map((_, i) => i));
  let c = 0, g = 0, h = 0; const b = {};
  for (const o of K.odul) { c += o.c || 0; g += o.g || 0; h += o.h || 0; for (const k in (o.b || {})) b[k] = (b[k] || 0) + o.b[k]; }
  assert.deepEqual(hepsi, { c, g, h, b });
  assert.deepEqual(S.karneTopla([]), { c: 0, g: 0, h: 0, b: {} });
});
