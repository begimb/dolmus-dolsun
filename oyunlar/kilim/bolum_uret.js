// Bölümleri seçer: her bölüm için çok sayıda dağıtım dener; çözülebilen, kayıp oranı hedefe yakın ve gerilimi sona kadar süren olanı bolumler.js'e yazar.
// Kullanım: node bolum_uret.js   (4 işlemde koşar)
const M = require('./motor.js'), C = require('./cozum.js'), fs = require('fs'), path = require('path'), { fork } = require('child_process');
const SAY = 72, GUN = 56, ESKI = 48; // ESKI: günün kilimlerinin tohumu bölüm sayısı 48 iken seçildi; sayı artınca değişmesinler
function ayar(n) {
  const zor = n % 5 === 0, nefes = n > 5 && n % 5 === 1, i = n - 1;
  const a = { ad: M.SIRA[i % 12], palet: (i * 3 + Math.floor(i / 12)) % 8, kenar: (i + Math.floor(i / 12)) % 4, yigin: n < 2 ? 3 : 4, raf: n === 3 || n > 11 && !nefes ? 3 : 4, boy: n < 4 ? [12, 20] : n < 9 ? [10, 17] : n < 24 ? [9, 15] : [8, 14] };
  if (n > 3) a.serit = n < 6 ? 1 : n >= 25 && n % 4 === 3 ? 3 : 2;
  if (n > 4) a.tam = 1;
  // Bir bölümde en çok iki özel şey (süre dahil); 21. bölümden sonra üç
  const O = { 7: 'k', 8: 'b', 9: 'kb', 10: 's', 11: 'b', 12: 'g', 13: 'bs', 14: 'ks', 15: 'bs', 16: 'g', 17: 'c', 18: 'bs', 19: 'gs', 20: 'kbs' }[n] || (n < 7 ? '' : ['kbs', 'kb', 'cks', 'bgs', n % 2 ? 'gs' : 'ks'][n % 5]);
  if (O.includes('k')) a.kapali = Math.min(6, 2 + Math.floor(n / 9)); if (O.includes('b')) a.boncuk = zor && n > 25 ? 3 : 2; if (O.includes('g')) a.bag = n < 19 ? 1 : 2; if (O.includes('c')) a.kedi = 107;
  // 26.12.2026: Begim "zorlaştırmamız lazım" dedi. İlk üç bölüm öğretir, sonrası dik çıkar; nefes bölümleri de artık kendiliğinden geçilmez
  const hedef = n < 3 ? 0 : n === 3 ? .15 : n === 4 ? .35 : nefes ? Math.min(.45, .3 + n * .004) : zor ? Math.min(.85, .62 + n * .006) : Math.min(.74, .46 + n * .008);
  return { a, hedef, zor, sn: O.includes('s') ? n < 21 ? 2.1 : n < 31 ? 1.9 : n < 41 ? 1.8 : 1.7 : 0 };
}
// Puan: hedefe uzaklık, artık kaybedilemeyen kuyruk, sona yakın kayıp (küçük olan iyi)
const puan = (o, h) => 2 * Math.abs(o.kayip - h) + o.kuyruk + 1.5 * Math.max(0, o.kuyruk - .4) - .5 * o.gec * (o.kayip > 0) + 4 * Math.max(0, o.kayip - .88);
function sec(a, hedef, bas, kolay, yeni) {
  const aday = []; for (let t = 1; t <= 320; t++) { const s = M.kur(a, bas + t); aday.push([kolay ? s.no / 100 + C.olc(s, 12).kayip : puan(C.olc(s, 14, 1, 'dusunen', 2), hedef), t]); }
  let en = null; for (const [, t] of aday.sort((x, y) => x[0] - y[0]).slice(0, 14)) { const s = M.kur(a, bas + t), o = C.olc(s, 80, 5, 'dusunen', 10), r = kolay || C.olc(s, 40, 5, 'renk').kayip, f = kolay ? s.no / 100 + o.kayip * 3 : puan(o, hedef) + 1.5 * Math.max(0, hedef + .1 - r); // düşünmeden renge basan geçemesin
    if (en && f >= en.f) continue; if (yeni && C.olc(s, 40, 3).kayip > .92) continue; /* sıradan oyuncuya şansa kalan bölüm seçilmez (testteki ölçüm); eski bölümler değişmesin diye yalnız yenilerde */ const c = C.coz(s); if (c) en = { f, t: bas + t, par: c.par }; }
  return en;
}
function uret(n) {
  if (n > SAY) { // günün kilimi: süresiz, 6 renk
    const i = n - SAY - 1, a = { ad: M.SIRA[(i * 5 + 3) % 12], palet: (i * 3 + 1) % 8, kenar: i % 4, yigin: 4, raf: 4, boy: [10, 17], serit: 2, tam: 1, boncuk: 2 }, e = sec(a, .5, 100000 + (i + ESKI + 1) * 1000); return { ...a, par: e.par, t: e.t };
  }
  const { a, hedef, zor, sn } = ayar(n); let en = sec(a, hedef, n * 1000, n < 3, n > ESKI), ilk;
  // 1. bölüm öğretir: önce tam dokuyan, sonra rafa kalan, sonra zinciri başlatan hamle
  if (n === 1) for (let t = 1; t < 4000 && !ilk; t++) {
    const s = M.kur(a, 1000 + t); if (s.no > 13 || C.olc(s, 20).kayip) continue;
    for (let k = 0; k < 27 && !ilk; k++) { const h = [Math.floor(k / 9), Math.floor(k / 3) % 3, k % 3], q = M.kopya(s), o = h.map(i => M.yolla(q, i)); if (o[0]?.length === 1 && o[1]?.length === 2 && o[1][0].h.length > 2 && o[2]?.some(e => e.tur === 'devam')) { ilk = h; en = { t: 1000 + t, par: C.coz(s).par }; } }
  }
  const s = M.kur(a, en.t), o = C.olc(s, 150, 9, 'dusunen', 20), r = C.olc(s, 150, 9, 'renk');
  console.log(`${n} ${a.ad} renk ${new Set(s.d).size} raf ${a.raf} makara ${s.no} par ${en.par} ${zor ? 'ZOR ' : ''}hedef %${Math.round(hedef * 100)} düşünen kaybı %${Math.round(o.kayip * 100)} renge basan %${Math.round(r.kayip * 100)} kuyruk %${Math.round(o.kuyruk * 100)} geç kayıp %${Math.round(o.gec * 100)}`);
  return { ...a, ...(sn ? { sn: Math.round(s.no * sn / 5) * 5 } : {}), par: en.par, t: en.t, ...(zor ? { zor: 1 } : {}), ...(ilk ? { ilk } : {}) };
}
if (process.argv[2] === 'isci') { process.on('message', n => process.send([n, uret(n)])); } else {
  const out = []; let sira = 0, biten = 0; const top = SAY + GUN;
  for (let i = 0; i < 4; i++) { const p = fork(__filename, ['isci']), ver = () => ++sira <= top ? p.send(sira) : p.kill(); p.on('message', ([n, b]) => { out[n - 1] = b; if (++biten === top) yaz(out); ver(); }); ver(); }
}
function yaz(out) {
  const l = q => '[\n' + q.map(b => '  ' + JSON.stringify(b)).join(',\n') + '\n]';
  fs.writeFileSync(path.join(__dirname, 'bolumler.js'), '// bolum_uret.js yazar, elle değiştirme. t = tohum, par = en az raf\n(function (r) { const B = ' + l(out.slice(0, SAY)) + ';\nB.gunluk = ' + l(out.slice(SAY)) + ';\nif (typeof module !== \'undefined\') module.exports = B; else r.Bolumler = B; })(this);\n');
}
