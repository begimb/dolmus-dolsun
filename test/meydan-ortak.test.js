// Püskül ve Simit'in ortak meydan.js'i Dolmuş Dolsun'daki SAF.mo* ile aynı kararları verir.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const html = readFileSync('source/game.html', 'utf8'), src = html.split('<script>').map(x => x.split('</script>')[0]).find(x => x.includes('module.exports = { COLORS'));
const mod = { exports: {} }; new Function('module', src)(mod); const { SAF } = mod.exports;
const oy = { exports: {} }; new Function('module', readFileSync('oyunlar/kilim/meydan.js', 'utf8'))(oy); const Y = oy.exports, model = SAF.MO.MODEL;

test('ortak meydan: sabitler ve kararlar Dolmuş ile aynı', () => {
  for (const [a, b] of [['MAKS', 'MAKS'], ['GERCEK', 'GERCEK'], ['BOT_TAHTA', 'BOT_TAHTA'], ['TEK', 'TEK_JETON'], ['RAKIP', 'RAKIP_JETON'], ['RAKIP_GUN', 'RAKIP_GUN'], ['GUN', 'GUN']]) assert.equal(Y.MO[a], SAF.MO[b]);
  for (const s of [null, { say: 3, ort: 900, sira: 1 }, { say: 200, ort: 612.4, sira: 21 }, { say: 500, ort: 600, sira: 501 }]) for (const p of [200, 640, 1000]) assert.deepEqual(Y.kiyas(p, s, model), SAF.moKiyas(p, s));
  for (let t = 0; t < 50; t++) { const a = Y.bot(t, 34, ['A', 'B'], model); assert.ok(a.bot && a.p >= 200 && a.p <= 1000 && Math.abs(a.lv - 34) <= 6 && a.b >= Y.MO.BOT_TAHTA); assert.deepEqual(a, Y.bot(t, 34, ['A', 'B'], model)); }
  for (const v of [{ n: 'Ayşe', lv: 31.6, p: 640, gun: 20261226 }, { n: 'a', lv: 3, p: 500, gun: 20261101 }, { p: 99999, gun: 20261226 }, null, []]) assert.deepEqual(Y.rakipSuz(v, 20261228), SAF.moRakipSuz(v, 20261228));
  let a = null, b = null;
  for (let i = 0; i < 12; i++) { const o = { tur: i % 3 ? 'rakip' : 'tek', gun: 20261228 + (i > 9), b: i + 1, p: 300 + i, sonuc: ['kazandi', 'kazandi', 'kaybetti', 'berabere'][i % 4] }, x = Y.isle(a, o), y = SAF.moKaydet(b, o); assert.equal(x.odul, y.jeton); assert.deepEqual(x.kayit, y.kayit); a = x.kayit; b = y.kayit; }
});
test('ortak meydan: puan sınırları ve rakip adında işaret kalmaz', () => {
  assert.equal(Y.puan({ yildiz: 3, hiz: 1, bonus: 1 }), 1000); assert.equal(Y.puan({ yildiz: 0, hiz: NaN, bonus: -4 }), 200); assert.equal(Y.puan({ yildiz: 9, hiz: 7, bonus: 9 }), 1000);
  assert.equal(Y.rakipSuz({ n: '"><img onerror=1>Ali&', lv: 2, p: 5, gun: 20261228 }, 20261228).n, 'Ali');
});

test('Püskül tahtası: herkese aynı, o günün kilimi değil, süreli ve kazanılabilir; güçler ve karakter etkisiz', () => {
  const rq = createRequire(import.meta.url), M = rq('../oyunlar/kilim/motor.js'), B = rq('../oyunlar/kilim/bolumler.js'), C = rq('../oyunlar/kilim/cozum.js'), Dk = rq('../oyunlar/kilim/dukkan.js');
  let kaz = 0, p = [];
  for (let i = 0; i < 56; i++) {
    const b = i < 28 ? 20261201 + i : Y.MO.BOT_TAHTA + i, s = Dk.meydanKur(M, B, b); assert.deepEqual(s, Dk.meydanKur(M, B, b)); assert.ok(s.a.sn > 25 && s.kal === s.a.sn * 1000 && s.kisi === '' && !s.rak);
    if (i < 28) assert.notDeepEqual(s.d, M.kur(M.gunluk(B, b), M.gunluk(B, b).t).d, 'günün kilimi değil: ' + b);
    // Hatasız oynayan çözücü, hamle başına 1,6 sn
    while (!M.bitti(s)) { const sec = []; s.yig.forEach((_, k) => { const t = M.kopya(s); if (M.yolla(t, k)) sec.push([k, C.deger(t, 1)]); }); if (s.mek && s.raf.length && (!sec.length || s.raf.length >= M.yerSay(s))) { M.altin(s, C.altinSec(s)); continue; } M.yolla(s, sec.sort((a, b) => b[1] - a[1])[0][0]); s.kal = Math.max(0, s.kal - 1600); }
    if (M.bitti(s) === 'kazandi') { kaz++; const q = Dk.meydanPuan(M, Y, s); assert.ok(Number.isInteger(q) && q >= 200 && q <= 1000); p.push(q); }
  }
  assert.ok(kaz >= 45, 'kazanılan ' + kaz); const ort = p.reduce((a, b) => a + b, 0) / p.length; assert.ok(ort > Dk.MEYDAN.model.ort && ort < 900, 'iyi oyuncu tahmini ortalamanın üstünde: ' + ort);
});
test('ortak dosya: sunucuya yalnız acik iken gidilir; bilgisayar tahtası yazılmaz', async () => {
  const eski = globalThis.fetch; let n = 0; globalThis.fetch = async () => { n++; throw new Error('ağ'); };
  try { assert.equal(await Y.ag('puskul', false).yaz(20261228, 500, 9, 'x'), null); assert.equal(await Y.ag('puskul', false).rakip(9, []), null); assert.equal(await Y.ag('puskul', true).yaz(Y.MO.BOT_TAHTA + 1, 500, 9, 'x'), null); assert.equal(n, 0); } finally { globalThis.fetch = eski; }
});
