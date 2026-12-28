// Meydan Okuma: tek başına (ortalama oyuncu ve sıralamayla kıyas) ve rakibe karşı (denk rakip seçilir, aynı tahta oynanır).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync('source/game.html', 'utf8');
const src = html.split('<script>').map(x => x.split('</script>')[0]).find(x => x.includes('module.exports = { COLORS'));
const mod = { exports: {} };
new Function('module', src)(mod);
const { SAF, solve } = mod.exports;
const imza = lv => JSON.stringify([lv.lanes, lv.queue]);

test('tahta numarası yerel günden gelir', () => {
  assert.equal(SAF.moGunNo(new Date(2026, 11, 28, 23, 59)), 20261228);
  assert.equal(SAF.moGunNo(new Date(2027, 0, 5, 0, 1)), 20270105);
});

test('aynı numara herkese aynı tahta; çözülebilir; Günün Bölümü ile aynı değil', () => {
  const a = SAF.moTahta(20261228), b = SAF.moTahta(20261228), c = SAF.moTahta(20261229);
  assert.equal(imza(a), imza(b));
  assert.notEqual(imza(a), imza(c));
  assert.ok(solve(a));
  assert.notEqual(imza(a), imza(SAF.gunBolum('2026-12-28', SAF.MO.SEVIYE)));
  assert.equal(a.n, SAF.MO.SEVIYE, 'tahta oyuncunun bölümüne göre değişmez');
});

test('puan: yıldız, hız ve bonus; sınırlar içinde tam sayı', () => {
  const p = SAF.moPuan;
  assert.equal(p({ stars: 3, sn: 0, bonus: 2 }), 3 * 200 + 300 + 100);
  assert.equal(p({ stars: 1, sn: 9999, bonus: 0 }), 200);
  assert.ok(p({ stars: 3, sn: 15, bonus: 0 }) > p({ stars: 3, sn: 30, bonus: 0 }), 'hızlı olan daha çok alır');
  assert.equal(p({ stars: 2, sn: 35, bonus: 1 }), 400 + 150 + 50);
  assert.equal(p({ stars: 9, sn: -5, bonus: 99 }), SAF.MO.MAKS, 'bozuk girdi tavanı aşmaz');
  assert.equal(p({ stars: 0, sn: NaN, bonus: NaN }), 200, 'kazanılan bölüm en az 1 yıldız sayılır');
  assert.ok(Number.isInteger(p({ stars: 2, sn: 33.7, bonus: 1 })));
});

test('kıyas: yeterli gerçek oyuncu varsa sunucunun ortalaması ve sırası', () => {
  const k = SAF.moKiyas(800, { say: 200, ort: 612.4, sira: 21 });
  assert.deepEqual(k, { tahmini: false, ort: 612, say: 200, sira: 21, yuzde: 11, ustte: true });
  assert.equal(SAF.moKiyas(100, { say: 50, ort: 600, sira: 50 }).yuzde, 100);
  assert.equal(SAF.moKiyas(100, { say: 50, ort: 600, sira: 50 }).ustte, false);
  assert.equal(SAF.moKiyas(900, { say: 50, ort: 600, sira: 1 }).yuzde, 2, 'birinci: ilk %2 (1/50)');
});

test('kıyas: az oyuncu, sunucu yok ya da bozuk cevap → tahmin, öyle işaretlenir, uydurma oyuncu sayısı yok', () => {
  for (const s of [null, undefined, { say: 3, ort: 900, sira: 1 }, { say: 'x' }, { say: 500, ort: NaN, sira: 2 }, { say: 500, ort: 600, sira: 0 }, { say: 500, ort: 600, sira: 501 }]) {
    const k = SAF.moKiyas(SAF.MO.MODEL.ort, s);
    assert.equal(k.tahmini, true); assert.equal(k.ort, SAF.MO.MODEL.ort); assert.equal(k.sira, 0); assert.equal(k.yuzde, 50);
  }
  assert.equal(SAF.moKiyas(600, { say: 3, ort: 900, sira: 1 }).say, 3, 'gerçek oyuncu sayısı yine de bildirilir');
  assert.equal(SAF.moKiyas(600, null).say, 0);
  const y = [300, 500, 680, 800, 1000].map(p => SAF.moKiyas(p, null).yuzde);
  assert.deepEqual([...y].sort((a, b) => b - a), y, 'puan arttıkça yüzde küçülür');
  assert.ok(y.every(v => v >= 1 && v <= 99));
});

test('bilgisayar rakip: tohumla aynı, oyuncuya yakın bölümde, puanı geçerli aralıkta, bot diye işaretli', () => {
  const adlar = ['A', 'B', 'C', 'D'];
  const a = SAF.moBot(7, 34, adlar), b = SAF.moBot(7, 34, adlar);
  assert.deepEqual(a, b);
  assert.equal(a.bot, true);
  assert.ok(adlar.includes(a.n));
  for (let s = 0; s < 200; s++) {
    const r = SAF.moBot(s, 34, adlar);
    assert.ok(Math.abs(r.lv - 34) <= 6 && r.lv >= 1, 'bölüm yakın: ' + r.lv);
    assert.ok(r.p >= 200 && r.p <= SAF.MO.MAKS && Number.isInteger(r.p));
    assert.ok(r.b >= SAF.MO.BOT_TAHTA, 'bot tahtası gün tahtalarıyla çakışmaz');
  }
  assert.ok(new Set(Array.from({ length: 50 }, (_, s) => SAF.moBot(s, 34, adlar).p)).size > 10, 'puanlar çeşitli');
  assert.equal(SAF.moBot(3, 1, adlar).lv >= 1, true);
});

test('sunucudan gelen rakip süzülür: yalnız ad, bölüm, puan ve son 7 günün tahtası', () => {
  const bugun = 20261228;
  assert.deepEqual(SAF.moRakipSuz({ n: ' Ayşe <b>K.</b> ', lv: 31.6, p: 640, gun: 20261226, id: 'x' }, bugun), { n: 'Ayşe K.', lv: 32, p: 640, b: 20261226, bot: false });
  assert.equal(SAF.moRakipSuz({ n: '', lv: 5, p: 640, gun: 20261226 }, bugun).n, 'Oyuncu');
  for (const kotu of [null, [], { n: 'a', lv: 3, p: 99999, gun: 20261226 }, { n: 'a', lv: 3, p: 500, gun: 20261101 }, { n: 'a', lv: 3, p: 500, gun: 20261229 + 5 }, { n: 'a', lv: 3, p: 500, gun: 90000001 }, { n: 'a', lv: 3, p: 'x', gun: bugun }])
    assert.equal(SAF.moRakipSuz(kotu, bugun), null);
  assert.equal(SAF.moRakipSuz({ n: 'a', lv: 3, p: 500, gun: 20261231 }, 20270102).b, 20261231, 'yıl dönümünde de 7 gün');
});

test('sonuç: bölümü kaybeden yenilir; puanlar eşitse berabere', () => {
  assert.equal(SAF.moSonuc(700, 640), 'kazandi');
  assert.equal(SAF.moSonuc(640, 640), 'berabere');
  assert.equal(SAF.moSonuc(639, 640), 'kaybetti');
  assert.equal(SAF.moSonuc(null, 640), 'kaybetti');
});

test('kayıt ve ödül: tek başına günde bir ödül, en iyi puan saklanır', () => {
  let r = SAF.moKaydet(null, { tur: 'tek', gun: 20261228, b: 20261228, p: 600 });
  assert.equal(r.jeton, SAF.MO.TEK_JETON);
  assert.equal(r.kayit.tek.p, 600);
  const ikinci = SAF.moKaydet(r.kayit, { tur: 'tek', gun: 20261228, b: 20261228, p: 500 });
  assert.equal(ikinci.jeton, 0); assert.equal(ikinci.kayit.tek.p, 600, 'düşük puan en iyiyi ezmez');
  assert.equal(SAF.moKaydet(ikinci.kayit, { tur: 'tek', gun: 20261228, b: 20261228, p: 900 }).kayit.tek.p, 900);
  const yarin = SAF.moKaydet(ikinci.kayit, { tur: 'tek', gun: 20261229, b: 20261229, p: 300 });
  assert.equal(yarin.jeton, SAF.MO.TEK_JETON); assert.equal(yarin.kayit.tek.p, 300);
});

test('kayıt ve ödül: rakibe karşı galibiyet ödülü günde sınırlı, skor tablosu tutulur', () => {
  let k = null, toplam = 0;
  for (let i = 0; i < SAF.MO.RAKIP_GUN + 3; i++) { const r = SAF.moKaydet(k, { tur: 'rakip', gun: 20261228, b: 50000000 + i, sonuc: 'kazandi' }); k = r.kayit; toplam += r.jeton; }
  assert.equal(toplam, SAF.MO.RAKIP_GUN * SAF.MO.RAKIP_JETON);
  assert.equal(k.g, SAF.MO.RAKIP_GUN + 3);
  let r = SAF.moKaydet(k, { tur: 'rakip', gun: 20261228, b: 1, sonuc: 'kaybetti' });
  assert.equal(r.jeton, 0); assert.equal(r.kayit.m, 1);
  r = SAF.moKaydet(r.kayit, { tur: 'rakip', gun: 20261228, b: 2, sonuc: 'berabere' });
  assert.equal(r.jeton, 0); assert.equal(r.kayit.g, k.g); assert.equal(r.kayit.m, 1);
  r = SAF.moKaydet(r.kayit, { tur: 'rakip', gun: 20261229, b: 3, sonuc: 'kazandi' });
  assert.equal(r.jeton, SAF.MO.RAKIP_JETON, 'yeni gün sınır sıfırlanır');
});

test('oynanan tahtalar hatırlanır (son 10, bilgisayar tahtaları hariç), bozuk kayıt temizlenir', () => {
  let k = null;
  for (let i = 0; i < 12; i++) k = SAF.moKaydet(k, { tur: 'rakip', gun: 20261228, b: 20261201 + i, sonuc: 'kaybetti' }).kayit;
  assert.equal(k.oyn.length, 10);
  assert.equal(k.oyn.at(-1), 20261212);
  const t = SAF.moTemiz({ g: -3, m: 'x', oyn: [1, 'a', 2.5, 20261228], tek: { gun: 'x', p: 5 }, od: { gun: 1, n: 99 }, sira: 7 });
  assert.deepEqual(t, { g: 0, m: 0, oyn: [1, 20261228], tek: null, od: { gun: 1, n: 99 }, bot: 0 });
  assert.deepEqual(SAF.moTemiz('bozuk'), { g: 0, m: 0, oyn: [], tek: null, od: { gun: 0, n: 0 }, bot: 0 });
});

test('bilgisayar maçları gerçek tahtaları unutturmaz; tahta oyun başlarken görülmüş sayılır', () => {
  let k = SAF.moGor(null, 20261227); assert.deepEqual(k.oyn, [20261227]);
  for (let i = 0; i < 12; i++) k = SAF.moKaydet(k, { tur: 'rakip', gun: 20261228, b: SAF.MO.BOT_TAHTA + i, sonuc: 'kaybetti' }).kayit;
  assert.deepEqual(k.oyn, [20261227]); assert.equal(k.m, 12);
});
test('yarım maç kayıtta kalır, sonuç yazılınca kalkar', () => {
  const k = SAF.moTemiz({ mac: { b: 20261227, p: 480, n: 'Ze<b>y"nep', x: 1 } }); assert.deepEqual(k.mac, { b: 20261227, p: 480, n: 'Zebynep' });
  const s = SAF.moKaydet(k, { tur: 'rakip', gun: 20261228, b: 20261227, sonuc: 'kaybetti' }).kayit; assert.equal(s.mac, undefined); assert.equal(s.m, 1);
  assert.equal(SAF.moTemiz({ mac: { b: 'x', p: 1 } }).mac, undefined);
});
test('gece yarısı: 8 gün önceki tahta kabul edilir, 9 gün önceki edilmez; geçen tur kendi gününe yazılır', () => {
  assert.ok(SAF.moRakipSuz({ n: 'A', lv: 1, p: 500, gun: 20261220 }, 20261228)); assert.equal(SAF.moRakipSuz({ n: 'A', lv: 1, p: 500, gun: 20261219 }, 20261228), null);
  const a = SAF.moKaydet(null, { tur: 'tek', gun: 20261227, b: 20261227, p: 700 }), b = SAF.moKaydet(a.kayit, { tur: 'tek', gun: 20261228, b: 20261228, p: 400 }); assert.equal(b.jeton, 30); assert.equal(b.kayit.tek.p, 400);
});
