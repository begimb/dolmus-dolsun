// Kesintisiz Sefer: 7 bölümü üst üste kazanma yarışı (24 saat, 4 sanal rakip, sonra 24 saat dinlenme).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync('source/game.html', 'utf8');
const src = html.split('<script>').map(x => x.split('</script>')[0]).find(x => x.includes('module.exports = { COLORS'));
const mod = { exports: {} };
new Function('module', src)(mod);
const { SY, syDurum, syAc, syKazan, sySenk, syRakipler, syRakipAdim, sySira, syOdul } = mod.exports.SAF;

const T0 = 1800000000000, SA = 3600e3, BOT = 40;
// streak: oyunun kendi serisi (kazanınca artar, kurtarmasız kayıpta 0'a döner)
const oyna = (st, sonuclar, now = T0 + 60e3, streak = 0) => {
  const olaylar = [];
  for (const k of sonuclar) {
    if (k === 'K') { streak++; const r = syKazan(st, now, { streak }, BOT); st = r.st; olaylar.push(r); }
    else if (k === 'G') { streak++; const r = syKazan(st, now, { streak, gun: true }, BOT); st = r.st; olaylar.push(r); }
    else { streak = 0; st = sySenk(st, now, streak); }
    now += 60e3;
  }
  return { st, olaylar, streak, now };
};

test('maxLevel 9: yarış yok; 10: açılışta kendiliğinden başlar', () => {
  assert.equal(syDurum(null, T0, 9), 'yok');
  assert.equal(syAc(null, T0, 9, 5), null);
  assert.equal(syDurum(null, T0, 10), 'hazir');
  const st = syAc(null, T0, 10, 5);
  assert.equal(syDurum(st, T0, 10), 'etkin');
  assert.equal(st.n, 0);
  assert.equal(syDurum(st, T0, 9), 'yok');
  assert.deepEqual(syAc(st, T0 + SA, 10, 99), st, 'etkin yarış yenisiyle değişmez');
  assert.equal(syKazan(null, T0, { streak: 1 }, BOT).olay, null);
});

test('7 ardışık galibiyet bitirir, ödül bir kez verilir', () => {
  const { st, olaylar, streak, now } = oyna(syAc(null, T0, 10, 5), 'KKKKKKK', T0 + 60e3, 4);
  assert.deepEqual(olaylar.map(o => o.olay), ['adim', 'adim', 'adim', 'adim', 'adim', 'adim', 'bitti']);
  assert.deepEqual(olaylar.map(o => o.st.n), [1, 2, 3, 4, 5, 6, 7]);
  assert.equal(olaylar[6].ilk, true, 'ilk dakikalarda bitiren oyuncu birincidir');
  assert.equal(syDurum(st, now, 20), 'dinlenme');
  const r = syKazan(st, now, { streak: streak + 1 }, BOT);
  assert.equal(r.olay, null);
  assert.deepEqual(r.st, st);
  assert.deepEqual(syOdul(false), { jeton: 150, elmas: 5, kalkan: 0 });
  assert.deepEqual(syOdul(true), { jeton: 150, elmas: 5, kalkan: 1 });
});

test('arada seri kırılırsa sayaç sıfırlanır, süre içinde yeniden denenir', () => {
  let { st, streak, now } = oyna(syAc(null, T0, 10, 5), 'KKKX');
  assert.equal(st.n, 0);
  assert.equal(syDurum(st, now, 12), 'etkin');
  ({ st, streak, now } = oyna(st, 'KK', now, streak));
  assert.equal(st.n, 2);
  // Açılış görülmeden kayıp + kazanma: oyunun serisi 1'e düşmüştür, sayaç 1 olur
  const r = syKazan(st, now, { streak: 1 }, BOT);
  assert.equal(r.st.n, 1);
  assert.equal(r.olay, 'adim');
  const son = oyna(r.st, 'KKKKKK', now, 1);
  assert.equal(son.olaylar.at(-1).olay, 'bitti');
  assert.equal(son.olaylar.filter(o => o.olay === 'bitti').length, 1);
});

test('özel bölüm (ctx.gun) sayılmaz, seriyi de bozmaz', () => {
  const { st, olaylar } = oyna(syAc(null, T0, 10, 5), 'KKGK');
  assert.equal(olaylar[2].olay, null);
  assert.equal(st.n, 3);
});

test('24 saat dolunca yarış kapanır, dinlenme başlar; dinlenmede yeni yarış başlamaz', () => {
  const st = oyna(syAc(null, T0, 10, 5), 'KKK').st;
  assert.equal(syDurum(st, T0 + SY.SURE - 1, 12), 'etkin');
  const gec = T0 + SY.SURE + 1;
  assert.equal(syDurum(st, gec, 12), 'dinlenme');
  const r = syKazan(st, gec, { streak: 9 }, BOT);
  assert.equal(r.olay, null);
  assert.equal(r.st.n, 3);
  assert.deepEqual(syAc(st, gec, 12, 77), st);
  assert.equal(syDurum(st, T0 + SY.SURE + SY.DINLENME - 1, 12), 'dinlenme');
  const yeniAn = T0 + SY.SURE + SY.DINLENME;
  assert.equal(syDurum(st, yeniAn, 12), 'hazir');
  const yeni = syAc(st, yeniAn, 12, 77);
  assert.deepEqual([yeni.t0, yeni.seed, yeni.n], [yeniAn, 77, 0]);
  // Bitiren oyuncu için dinlenme bitişten sayılır
  const b = oyna(syAc(null, T0, 10, 5), 'KKKKKKK', T0 + 2 * SA).st;
  assert.equal(syDurum(b, b.son + SY.DINLENME - 1, 12), 'dinlenme');
  assert.equal(syAc(b, b.son + SY.DINLENME - 1, 12, 8), b);
  assert.equal(syDurum(b, b.son + SY.DINLENME, 12), 'hazir');
});

test('rakipler: aynı tohum aynı sonuç, zamanla azalmaz, en çok 2 rakip bitirir', () => {
  let birBitiren = 0, ikiBitiren = 0;
  for (let seed = 1; seed <= 300; seed++) {
    const a = syRakipler(seed, BOT), b = syRakipler(seed, BOT);
    assert.deepEqual(a, b);
    assert.equal(a.length, SY.RAKIP);
    assert.equal(new Set(a.map(r => r.i)).size, SY.RAKIP, 'dört ayrı ad');
    a.forEach(r => assert.ok(r.i >= 0 && r.i < BOT));
    const once = a.map(() => 0);
    for (let g = 0; g <= SY.SURE; g += SY.SURE / 96) {
      a.forEach((r, k) => {
        const adim = syRakipAdim(r, g);
        assert.ok(adim >= once[k] && adim <= SY.HEDEF && Number.isInteger(adim), `tohum ${seed}`);
        once[k] = adim;
      });
    }
    assert.ok(a.every(r => syRakipAdim(r, 0) === 0));
    assert.ok(a.every(r => syRakipAdim(r, SY.SURE * 5) === syRakipAdim(r, SY.SURE)), 'süre bitince rakip durur');
    const biten = once.filter(x => x === SY.HEDEF).length;
    assert.ok(biten >= 1 && biten <= 2, `tohum ${seed}: ${biten}`);
    if (biten === 1) birBitiren++; else ikiBitiren++;
    // Oyuncunun şansı gerçek: ilk 12 saatte hiçbir rakip bitirmez
    assert.ok(a.every(r => syRakipAdim(r, 12 * SA) < SY.HEDEF), `tohum ${seed}`);
    assert.ok(once.some(x => x < SY.HEDEF - 1), 'düşen rakip var');
  }
  assert.ok(birBitiren > 30 && ikiBitiren > 30);
  assert.notDeepEqual(syRakipler(1, BOT), syRakipler(2, BOT));
});

test('sıralama: adıma göre, eşitlikte oyuncu önde; bitiş sırası saate göre', () => {
  let st = oyna(syAc(null, T0, 10, 5), 'KKK').st;
  let sira = sySira(st, T0 + 5 * 60e3, BOT);
  assert.equal(sira.length, 5);
  assert.equal(sira[0].ben, true);
  assert.equal(sira[0].adim, 3);
  for (let i = 1; i < sira.length; i++) assert.ok(sira[i - 1].adim >= sira[i].adim);
  // Süre sonunda bitiren rakip, 3'te kalan oyuncunun önünde; düşenler işaretli
  sira = sySira(st, T0 + SY.SURE + SA, BOT);
  assert.equal(sira[0].ben, false);
  assert.equal(sira[0].bitti, true);
  assert.ok(sira.some(r => r.dustu));
  assert.deepEqual(sira, sySira(st, T0 + SY.SURE * 3, BOT), 'yarış bitince tablo donar');
  // Geç bitiren oyuncu: önce bitiren rakip birinci kalır, oyuncu ilk bitiren sayılmaz
  const ilkRakip = syRakipler(5, BOT).filter(r => r.h === SY.HEDEF).sort((a, b) => a.T - b.T)[0];
  const gecAn = T0 + ilkRakip.T + 60e3;
  const g = oyna(syAc(null, T0, 10, 5), 'KKKKKKK', gecAn);
  assert.equal(g.olaylar.at(-1).olay, 'bitti');
  assert.equal(g.olaylar.at(-1).ilk, false);
  sira = sySira(g.st, g.now, BOT);
  assert.equal(sira[0].ben, false);
  assert.equal(sira[1].ben, true);
});
