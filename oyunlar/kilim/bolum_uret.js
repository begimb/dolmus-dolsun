// Bölümleri seçer: her bölüm için çok sayıda dağıtım dener, çözülebilen ve kayıp oranı hedefe en yakın olanı bolumler.js'e yazar.
// Kullanım: node bolum_uret.js [bölüm sayısı=48]
const M = require('./motor.js'), C = require('./cozum.js'), fs = require('fs'), path = require('path');
const SAY = +(process.argv[2] || 48);
function ayar(n) {
  const zor = n % 5 === 0, nefes = n > 5 && n % 5 === 1, i = n - 1;
  const a = { ad: M.SIRA[i % 12], palet: (i * 3 + Math.floor(i / 12)) % 8, kenar: (i + Math.floor(i / 12)) % 4, yigin: n < 3 ? 3 : 4, raf: n < 8 ? 5 : 4, boy: n < 4 ? [12, 20] : n < 20 ? [10, 17] : [8, 15] };
  if (n >= 7 && !nefes) a.kapali = Math.min(6, 2 + Math.floor((n - 7) / 7));
  if (n >= 12 && n % 3 === 0) a.bag = n < 24 ? 1 : 2;
  if (n >= 17 && n % 4 === 1) { a.kedi = 60 + (n % 3) * 20; a.raf = 5; }
  if (zor && n > 5) a.yigin = 3; if (zor && n > 20) { a.raf = a.kedi ? 5 : 4; a.kapali = 5; }
  const hedef = n < 4 ? 0 : nefes ? .04 : zor ? Math.min(.7, .28 + n * .011) : Math.min(.35, .03 + n * .01);
  return { a, hedef, zor };
}
const out = [];
for (let n = 1; n <= SAY; n++) {
  const { a, hedef, zor } = ayar(n); const aday = [];
  for (let t = 1; t <= 150; t++) {
    const s = M.kur(a, n * 1000 + t), o = (C.kayip(s, .12, 20) + C.kayip(s, .35, 20)) / 2, f = Math.abs(o - hedef) + (n < 4 ? s.no / 100 : 0);
    aday.push({ f, t });
  }
  // İlk elemeden geçen 8 adayı daha çok oyunla ölç: az oyunla ölçülen kayıp yanıltıcı
  let en = null; for (const { t } of aday.sort((x, y) => x.f - y.f).slice(0, 8)) { const s = M.kur(a, n * 1000 + t), o1 = C.kayip(s, .12, 60, 5), o2 = C.kayip(s, .35, 60, 5), f = Math.abs((o1 + o2) / 2 - hedef) + Math.max(0, o1 - hedef - .06) + (n < 4 ? s.no / 100 : 0); if (en && f >= en.f) continue; const c = C.coz(s); if (c) en = { f, t, par: c.par }; }
  let ilk; // 1. bölüm öğretir: önce tam dokuyan, sonra rafa kalan, sonra zinciri başlatan hamle
  if (n === 1) for (let t = 1; t < 4000 && !ilk; t++) {
    const s = M.kur(a, 1000 + t); if (s.no > 13 || C.kayip(s, .35, 20)) continue;
    for (let k = 0; k < 27 && !ilk; k++) { const h = [Math.floor(k / 9), Math.floor(k / 3) % 3, k % 3], q = M.kopya(s), o = h.map(i => M.yolla(q, i)); if (o[0]?.length === 1 && o[1]?.length === 2 && o[1][0].h.length > 2 && o[2]?.some(e => e.tur === 'devam')) { ilk = h; en = { t, par: C.coz(s).par }; } }
  }
  const s = M.kur(a, n * 1000 + en.t); // seçileni daha çok oyunla yeniden ölç
  const k1 = C.kayip(s, .12, 150, 9), k2 = C.kayip(s, .35, 150, 9);
  out.push({ ...a, par: en.par, t: n * 1000 + en.t, ...(zor ? { zor: 1 } : {}), ...(ilk ? { ilk } : {}) });
  console.log(`${n} ${a.ad} yığın ${a.yigin} raf ${a.raf} makara ${s.no} par ${en.par} ${zor ? 'ZOR ' : ''}hedef %${Math.round(hedef * 100)} kayıp dikkatli %${Math.round(k1 * 100)} dalgın %${Math.round(k2 * 100)}`);
}
fs.writeFileSync(path.join(__dirname, 'bolumler.js'), '// bolum_uret.js yazar, elle değiştirme. t = tohum, par = en az raf\n(function (r) { const B = [\n' + out.map(b => '  ' + JSON.stringify(b)).join(',\n') + '\n]; if (typeof module !== \'undefined\') module.exports = B; else r.Bolumler = B; })(this);\n');
