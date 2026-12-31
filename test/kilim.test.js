// Kilim motorunun kuralları ve bölümleri
const test = require('node:test'), assert = require('node:assert');
const M = require('../oyunlar/kilim/motor.js'), B = require('../oyunlar/kilim/bolumler.js'), { coz, olc } = require('../oyunlar/kilim/cozum.js');
const bos = () => { const s = M.kur(B[0], 1); s.d.fill(9); s.raf = []; s.yig = [[], []]; return s; };
const mak = (r, n, id, x = {}) => ({ r, n, id, ...x });

test('makara yalnız altı dokunmuş ilmekleri dokur', () => {
  const s = bos(); s.d[0] = 1; s.d[13] = 1; s.d[26] = 2; s.d[14] = 1; s.yig[0] = [mak(1, 5, 1)];
  const [o, r] = M.yolla(s, 0); assert.deepEqual(o.h, [0, 13]); assert.equal(o.n, 3); assert.equal(r.tur, 'raf'); assert.equal(s.y[1], 0);
});
test('raftaki makara sırası gelince kendiliğinden devam eder ve biterse yer açar', () => {
  const s = bos(); s.d[0] = 1; s.d[13] = 2; s.raf = [mak(2, 1, 1)]; s.yig[0] = [mak(1, 1, 2)];
  const o = M.yolla(s, 0); assert.equal(o[1].tur, 'devam'); assert.equal(o[1].zin, 1); assert.equal(s.raf.length, 0);
});
test('raf doluyken sığmayan makara gidemez, hiçbiri gidemezse ip karışır', () => {
  const s = bos(); s.raf = Array.from({ length: s.yer }, (_, i) => mak(1, 2, i)); s.yig[0] = [mak(2, 4, 20)];
  assert(!M.olur(s, 0)); assert.equal(M.bitti(s), 'kaybetti'); assert(M.ekRaf(s)); assert(M.olur(s, 0)); assert(!M.ekRaf(s));
});
test('bağlı makaralar ancak ikisi de öndeyken ve birlikte gider', () => {
  const s = bos(); s.yig = [[mak(1, 1, 1, { bag: 1 })], [mak(2, 1, 2), mak(2, 1, 3, { bag: 1 })]];
  assert.equal(M.yolla(M.kopya(s), 0), null); M.yolla(s, 1); const o = M.yolla(s, 0); assert.equal(o.filter(e => e.tur === 'yolla').length, 2); assert.equal(s.yig.flat().length, 0);
});
test('kedi sonradan gelir, boş yere yatar ve kalkmaz', () => {
  const s = bos(); s.a = { ...s.a, kedi: 2 }; s.d[0] = s.d[1] = s.d[2] = 1; s.yig[0] = [mak(1, 1, 1), mak(1, 2, 2)];
  assert(!M.yolla(s, 0).some(o => o.tur === 'kedi')); assert.equal(M.yerSay(s), s.yer); assert(M.yolla(s, 0).some(o => o.tur === 'kedi')); assert.equal(M.yerSay(s), s.yer - 1);
});
test('üç TAM bir Altın mekik verir, mekik raftaki makarayı bitirir', () => {
  const s = bos(); s.a = { ...s.a, tam: 1 }; s.d[0] = s.d[1] = s.d[2] = 1; s.d[3] = 2; s.d[16] = 3; s.yig[0] = [mak(1, 1, 1), mak(1, 1, 2), mak(1, 1, 3)]; s.yig[1] = [mak(2, 1, 4)]; s.raf = [mak(3, 1, 5)];
  assert.equal(M.altin(M.kopya(s), 0), null); M.yolla(s, 0); M.yolla(s, 0); assert.equal(s.mek, 0); const o = M.yolla(s, 0); assert.equal(o[0].tam, 3); assert.equal(s.mek, 1); assert.equal(s.tam, 0);
  const a = M.altin(s, 0); assert.deepEqual(a[0].h, [3, 16]); assert.deepEqual(a[0].b, { 4: 1 }); assert.equal(s.raf.length, 0); assert.equal(s.yig[1].length, 0, 'ipi biten makara kalkar');
});
test('mekik eldeyken ve rafta makara varken oyun kaybedilmez', () => { const s = bos(); s.raf = Array.from({ length: s.yer }, (_, i) => mak(1, 2, i)); s.yig[0] = [mak(2, 4, 20)]; s.mek = 1; assert.equal(M.bitti(s), null); });
test('boncuk patlayınca üç sütun yukarı dokunur, ip önce raftan düşer', () => {
  const s = bos(); s.d.fill(2); s.d[5] = 1; s.bon = [5]; s.raf = [mak(2, 4, 7)]; s.y[4] = s.y[6] = 0; s.yig[0] = [mak(1, 1, 1)]; s.yig[1] = [mak(2, 90, 8, { bag: 1 }), mak(2, 60, 9)];
  const t = M.kopya(s), o = M.yolla(t, 0).find(e => e.tur === 'patla'); assert.equal(o.h.length, 9); assert.deepEqual(o.b, { 7: 4, 9: 5 });
});
test('her hamleden sonra kalan ip, kalan ilmeklere eşit (mekik ve boncuk dahil)', () => {
  const r = { tohum: 4 }; for (let n = 7; n < 48; n++) { const s = M.kur(B[n], B[n].t); while (!M.bitti(s)) { if (s.mek && s.raf.length) M.altin(s, 0); else { const k = Math.floor(M.rast(r) * s.yig.length); if (!M.olur(s, k)) continue; M.yolla(s, k); } const say = {}; s.d.forEach((v, i) => { if (Math.floor(i / 13) >= s.y[i % 13]) say[v] = (say[v] || 0) + 1; }); [...s.raf, ...s.yig.flat()].forEach(m => say[m.r] -= m.n); assert(Object.values(say).every(v => !v), 'bölüm ' + (n + 1)); } }
});
test('son koşu yalnız kaybedilemeyecekken başlar ve kazandırır', () => {
  let n = 0; for (const b of B) { const s = M.kur(b, b.t); for (const k of coz(s).yol) { const y = M.sonKosu(s); if (y) { y.forEach(i => assert(M.yolla(s, i))); assert.equal(M.bitti(s), 'kazandi'); n++; break; } M.yolla(s, k); } } assert(n > 30);
});
test('ip toplamı desene tam eşit, 72 bölümün hepsi çözülür', () => {
  assert.equal(B.length, 72);
  B.forEach((b, i) => { const s = M.kur(b, b.t), say = {}; s.d.forEach(r => say[r] = (say[r] || 0) + 1); s.yig.flat().forEach(m => say[m.r] -= m.n); assert(Object.values(say).every(v => !v), `bölüm ${i + 1}`); const c = coz(s); assert(c, `bölüm ${i + 1} çözülmüyor`); assert.equal(c.par, b.par); c.yol.forEach(k => M.yolla(s, k)); assert.equal(M.bitti(s), 'kazandi'); assert.equal(M.yildiz(s), 3); });
});
test('öğretici: tam dokuma, rafa kalma, zincir', () => { const s = M.kur(B[0], B[0].t), o = B[0].ilk.map(k => M.yolla(s, k)); assert.equal(o[0].length, 1); assert.equal(o[1][1].tur, 'raf'); assert(o[2].some(e => e.tur === 'devam')); });
test('günün kilimi: listenin hepsi çözülür, her gün ve haftanın her günü farklı', () => {
  B.gunluk.forEach((g, i) => { const c = coz(M.kur(g, g.t)); assert(c && c.par === g.par, 'gün ' + i); });
  const h = Array.from({ length: 7 }, (_, i) => M.gunluk(B, 20261228 + (i < 4 ? i : 8869 + i)).t); assert.equal(new Set(h).size, 7); assert.equal(M.gunNo(20270101) - M.gunNo(20261231), 1);
});
test('zorluk: 3. bölümden sonra düşünmeden basan çoğunlukla kaybeder', () => { const k = B.slice(3).map(b => olc(M.kur(b, b.t), 25, 3, 'renk').kayip); assert(k.reduce((a, b) => a + b) / k.length > .7); });
test('zorluk eğrisi: ilk üç bölüm öğretir, düşünen oyuncu da sonra giderek daha çok kaybeder', () => {
  const k = B.map(b => olc(M.kur(b, b.t), 40, 3).kayip), ort = (a, b) => k.slice(a, b).reduce((x, y) => x + y) / (b - a);
  assert(k[0] === 0 && k[1] === 0 && k[2] < .3); assert(ort(3, 12) > .38, 'başı ' + ort(3, 12)); assert(ort(12, 24) > .48, 'ortası ' + ort(12, 24)); assert(ort(24, 48) > .55, 'sonu ' + ort(24, 48));
  assert(k.every(v => v < .97), 'şansa kalan bölüm yok');
});
test('bağlı makara: patlayan boncuk eşin ipini bitirirse sıradaki makara kendiliğinden gitmez', () => {
  const a = { ad: 'el', palet: 1, kenar: 3, yigin: 4, raf: 6, boy: [8, 14], serit: 2, tam: 1, bag: 2, boncuk: 3 };
  for (const [t, yol] of [[806, [0, 3, 3, 2, 2, 0, 1, 2, 3, 3, 1, 3, 0]], [1333, [3, 3, 3, 1, 0, 3, 0, 1, 0, 2, 2, 1, 0]]]) {
    const s = M.kur(a, t); yol.slice(0, -1).forEach(k => assert(M.yolla(s, k))); const k = yol.at(-1), m = s.yig[k][0], es = s.yig[M.es(s, k)][0]; assert(m.bag && es.bag === m.bag);
    const g = M.yolla(s, k).filter(o => o.tur === 'yolla'); assert.deepEqual(g.map(o => o.id), [m.id]); assert(!s.yig.flat().some(z => z.id === es.id), 'eşin ipi bitti, kalktı');
  }
});

// ---- Dükkân, karakterler, süre ----
const Dk = require('../oyunlar/kilim/dukkan.js'), Kr = require('../oyunlar/kilim/karakter.js');
test('kese: yeni oyuncu 100 akçeyle, eski oyuncu bitirdiği bölümler kadar fazlasıyla başlar', () => { assert.equal(Dk.bas({}).ak, 100); assert.equal(Dk.bas({ 1: 3, 2: 1 }).ak, 180); });
test('akçe yetmezse hiçbir şey alınmaz ve kese eksiye düşmez', () => {
  const K = Dk.bas({}); K.ak = 59; assert(!Dk.gucAl(K, 'raf')); assert(!Dk.sec(K, 'kisi', 'zeynep')); assert(!Dk.sec(K, 'tema', 'gece')); assert.deepEqual([K.ak, K.guc.raf, K.kisi, K.tema], [59, 1, 'elif', 'turkuaz']);
  K.ak = 60; assert(Dk.gucAl(K, 'raf')); assert.deepEqual([K.ak, K.guc.raf], [0, 2]);
});
test('alınan karakter bir kez ödenir, sonra bedava seçilir', () => { const K = Dk.bas({}); K.ak = 350; assert(Dk.sec(K, 'kisi', 'zeynep')); assert.equal(K.ak, 50); assert(Dk.sec(K, 'kisi', 'elif')); assert(Dk.sec(K, 'kisi', 'zeynep')); assert.equal(K.ak, 50); });
test('geri dönüş ödülü: 3 gün ve daha uzun aradan sonraki ilk hediyeye 100 akçe ve altın mekik eklenir', () => {
  const K = Dk.bas({}); assert.equal(Dk.donus(K, 20261222), false); Dk.hediye(K, 20261222); // ilk gün: ara yok
  assert.equal(Dk.donus(K, 20261224), false); assert.equal(Dk.hediye(K, 20261224).don, undefined); // 2 gün ara: yok
  const ak = K.ak, mk = K.guc.mekik; assert.equal(Dk.donus(K, 20270102), true); // yıl sonunu aşan 9 gün
  const h = Dk.hediye(K, 20270102); assert.deepEqual(h.don, Dk.DONUS); assert.equal(K.ak, ak + h.ak + Dk.DONUS.ak); assert.equal(K.guc.mekik, mk + 1);
  assert.equal(Dk.donus(K, 20270102), false); assert.equal(Dk.hediye(K, 20270102), null); // aynı gün ikinci kez yok
  assert.equal(Dk.donus(K, 20270105), true); assert.equal(Dk.donus(K, 20270104), false); // tam 3 gün sınırı
});
test('günlük hediye günde bir kez', () => { const K = Dk.bas({}); assert.equal(Dk.hediye(K, 20261222).ak, 30); assert.equal(Dk.hediye(K, 20261222), null); assert.equal(Dk.hediye(K, 20261224).ak, 40, 'gün kaçırınca başa dönmez'); assert.equal(K.ak, 170); K.kisi = 'defne'; assert.deepEqual(Dk.hediye(K, 20261226), { ak: 100, guc: 'geri' }); assert.equal(K.guc.geri, 2); });
test('kilim sandığı: beş kilimde bir, bir kez açılır, eski oyuncunun hakkı da durur', () => {
  const K = Dk.bas({}); K.b = 5; assert.equal(Dk.sandikVar(K), 0); assert.equal(Dk.sandikDolu(K), 4); assert.equal(Dk.sandikAc(K), null); assert.equal(K.ak, 100);
  K.b = 11; assert.equal(Dk.sandikVar(K), 2); const a = Dk.sandikAc(K); assert.equal(K.ak, 100 + a.ak); assert.equal(a.guc.length, 1); const b = Dk.sandikAc(K); assert.equal(b.kisi, 'defne'); assert(K.kisiler.includes('defne')); assert.equal(b.guc.length, 2); assert.equal(Dk.sandikAc(K), null);
  const T = Dk.bas({}); T.b = 11; T.san = 1; T.kisiler.push('defne'); T.kisi = 'karabas'; const c = Dk.sandikAc(T); assert.equal(c.kisi, undefined); assert.equal(c.ak, b.ak + 250, 'zaten varsa akçe verir'); assert.equal(c.guc.length, 3);
});
test('hafta bitince akçe ve her güçten bir tane', () => { const K = Dk.bas({}); assert.equal(Dk.haftaOdul(K), 300); assert.equal(K.ak, 400); assert.deepEqual(K.guc, { geri: 2, sure: 2, raf: 2, mekik: 2 }); });
test('bölüm sonu akçesi: tekrar oynayan yalnız yeni yıldızı ve küçük payı alır', () => {
  const a = Dk.odul({ ilk: true, y: 3, kal: 9000, sn: 40, tamlar: 4, yaris: true }); assert.deepEqual(a.p, { bolum: 30, yildiz: 30, sure: 4, tam: 8, yaris: 20 }); assert.equal(a.top, 92);
  assert.equal(Dk.odul({ ilk: false, y: 3, eski: 3, kal: 9000, sn: 40, tamlar: 9, yaris: true }).top, 5); assert.equal(Dk.odul({ ilk: true, y: 3, kisi: 'zeynep' }).top, 90); assert.equal(Dk.odul({ ilk: true, y: 3, kisi: 'nazli' }).p.yildiz, 45); assert.equal(Dk.odul({ ilk: true, y: 1, yaris: true, kisi: 'efe' }).p.yaris, 60);
});
test('kaybedince devam ilk on bölümde bir kez bedava, sonra ücretli; raf altı yeri geçmez', () => { const s = M.kur(B[11], B[11].t); assert(Dk.devamBedava(s, 0) && Dk.devamBedava(s, 10)); assert(!Dk.devamBedava(s, 11)); s.ek = 0; assert(!Dk.devamBedava(s, 5)); assert(Dk.devamOlur(s, 'raf')); s.yer = 6; assert(!Dk.devamOlur(s, 'raf') && Dk.devamOlur(s, 'sure')); });
test('süre bölümler ilerledikçe daralır', () => { assert(Dk.makSn(4) > Dk.makSn(15) && Dk.makSn(15) > Dk.makSn(30)); const o = (a, b) => { const l = B.slice(a, b).filter(x => x.sn).map(x => x.sn / M.kur(x, x.t).no); return l.reduce((p, q) => p + q) / l.length; }; assert(o(9, 20) > o(30, 48)); });
test('süre 4. bölümde başlar, haftanın kilimi süresiz, dar süre korunur', () => {
  B.forEach((b, i) => { const s = Dk.hazirla(M.kur(b, b.t), i + 1, 'elif'); if (i < 3) assert(!s.a.sn); else assert.equal(s.a.sn, b.sn || Math.round(s.no * Dk.makSn(i + 1) / 5) * 5); assert.equal(s.kal, (s.a.sn || 0) * 1000); assert.equal(!!s.rak, i > 2 && !!(b.sn || b.zor)); assert.notEqual(s.rak, 'elif'); if (s.a.sn) assert(b.sn === s.a.sn || b.sn === undefined); });
  assert(!Dk.hazirla(M.kur(B.gunluk[0], B.gunluk[0].t), 0, 'elif').a.sn);
});
test('karakter güçleri bölümün kendisini bozmaz', () => {
  const kedili = B.findIndex(b => b.kedi), kur = k => Dk.hazirla(M.kur(B[kedili], B[kedili].t), kedili + 1, k); assert(kur('elif').a.kedi); assert(!kur('tekir').a.kedi); for (let n = 1; n < 60; n++) assert.notEqual(Dk.rakip(n, 'elif'), 'tekir', 'Püskül rakip olmaz'); assert(B[kedili].kedi, 'bölüm listesi değişmemeli');
  assert.equal(kur('pamuk').yer, Math.min(6, kur('elif').yer + 1)); { const s = kur('mert'); s.kal = 0; assert(Dk.sonSans(s)); assert.equal(s.kal, 10000); assert(!Dk.sonSans(s)); assert(!Dk.sonSans(kur('elif'))); } assert.equal(kur('kemal').tam, 1); assert.equal(kur('ayse').geri, 3); assert.equal(Dk.tamSn(kur('elif')), 3); assert.equal(Dk.tamSn(kur('hasan')), 2); assert.equal(Dk.hazirla(M.kur(B[9], B[9].t), 10, 'hasan').a.sn, B[9].sn + 8);
});
test('güçler yalnız işe yarayacakken kullanılır', () => { const s = Dk.hazirla(M.kur(B[9], B[9].t), 10, 'elif'); for (const g of ['sure', 'raf', 'mekik']) { assert(Dk.yarar(s, g)); Dk.uygula(s, g); } assert.equal(s.kal, B[9].sn * 1000 + 15000); assert(!Dk.yarar(s, 'mekik')); Dk.uygula(s, 'raf'); assert.equal(s.yer, 6); assert(!Dk.yarar(s, 'raf')); assert(!Dk.yarar(M.kur(B[0], B[0].t), 'sure')); });
test('her karakterin dört ifadesi çizilir ve adı iki dilde vardır', () => { assert.deepEqual(Kr.ADLAR.slice().sort(), Object.keys(Dk.KISI).sort()); const g = f => require('fs').readFileSync(`${__dirname}/../oyunlar/kilim/${f}`, 'base64'); for (const k of Kr.ADLAR) assert.equal(new Set(Kr.IFADE.map(m => g(Kr.yol(k, m)))).size, 4, k); for (const t of Object.keys(Dk.TEMA).slice(1)) assert.notEqual(g(`g/duvar-${t}.webp`), g(`g/sandik-${t}.webp`)); const o = require('fs').readFileSync(__dirname + '/../oyunlar/kilim/oyun.js', 'utf8'); for (const k of [...Kr.ADLAR, ...Object.keys(Dk.TEMA)]) assert.equal(o.split(`${k}: [`).length + o.split(`${k}: '`).length - 2, 2, k); });
test('uygulama kabuğu index.html içindeki bütün betikleri kopyalar', () => { const fs = require('fs'), d = __dirname + '/../oyunlar/kilim/', ko = fs.readFileSync(d + 'uygulama/kopyala.mjs', 'utf8'); for (const [, f] of fs.readFileSync(d + 'index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) assert(ko.includes(`'${f}'`), f); });

// Tarayıcıya özel: iPhone'da titreşim (switch hilesi) ve kalıcı kayıt isteği. Uygulamada ikisi de çalışmaz.
const oyunJs = require('fs').readFileSync(`${__dirname}/../oyunlar/kilim/oyun.js`, 'utf8');
const oyunParca = (ad, ortam) => { const m = oyunJs.match(new RegExp(`\\n  function ${ad}\\([^)]*\\) \\{[\\s\\S]*?\\n  \\}`)); assert(m, ad + ' yok'); return new Function(...Object.keys(ortam), `let dokLbl; ${m[0]}; return ${ad};`)(...Object.values(ortam)); };
test('Püskül tarayıcıda: Vibration API varsa o, yoksa (iPhone) gizli switch kutusuna her vuruş için bir tık', () => {
  const tit = []; let tik = 0; const bekle = [];
  const etiket = { style: {}, setAttribute() {}, addEventListener() {}, click: () => tik++, set innerHTML(v) { this.ic = v; } };
  const document = { createElement: () => etiket, body: { appendChild: e => { document.ekli = e; } } };
  const ortam = { navigator: { vibrate: p => tit.push(p) }, document, setTimeout: (f, ms) => bekle.push([f, ms]) };
  oyunParca('webTit', ortam)([12, 40, 12]); assert.deepEqual(tit, [[12, 40, 12]]); assert.equal(tik, 0); assert(!document.ekli, 'Android\'de kutu eklenmez');
  ortam.navigator = { userActivation: { hasBeenActive: false }, vibrate: p => tit.push(p) };
  oyunParca('webTit', ortam)(25); assert.equal(tit.length, 1, 'dokunuştan önce titreşim istenmez');
  ortam.navigator = {};
  const f = oyunParca('webTit', ortam); f([40, 60, 40, 60, 140]);
  assert.match(etiket.ic, /type="checkbox" switch/); assert.equal(document.ekli, etiket);
  assert.equal(tik, 1, 'ilk tık hemen (dokunuş anında)'); bekle.forEach(([g]) => g()); assert.equal(tik, 3, 'üç vuruş, üç tık'); assert.deepEqual(bekle.map(b => b[1]), [120, 240]);
  f(12); assert.equal(tik, 4);
  assert.match(oyunJs, /!yerel\('Haptics', \.\.\.HAP\[k\]\)\) try \{ webTit\(TIT\[k\]\)/, 'uygulamada Haptics, yalnız tarayıcıda webTit');
});
test('Püskül tarayıcıda kaydın silinmemesini ister; uygulamada ve Firefox\'ta (izin penceresi açar) istemez', () => {
  const dene = (Capacitor, ua = 'Safari', storage) => { let n = 0; storage = storage === undefined ? { persist: () => { n++; return Promise.resolve(true); } } : storage; oyunParca('kaliciKayit', { window: { Capacitor }, navigator: { userAgent: ua, storage } })(); return n; };
  assert.equal(dene(undefined), 1); assert.equal(dene({ isNativePlatform: () => false }), 1);
  assert.equal(dene({ isNativePlatform: () => true }), 0); assert.equal(dene(undefined, 'Mozilla/5.0 Firefox/140'), 0);
  assert.equal(dene(undefined, 'Safari', null), 0); assert.equal(dene(undefined, 'Safari', {}), 0);
  assert.match(oyunJs, /\n  kaliciKayit\(\);/);
});
test('Püskül\'ün Destek ve Gizlilik bağlantıları Püskül\'ü seçili açar', () => {
  assert(oyunJs.includes("bag = K.dil === 'tr' ? '' : '#en'"));
  assert(oyunJs.includes('destek.html?oyun=puskul${bag}')); assert(oyunJs.includes('gizlilik.html?oyun=puskul${bag}'));
});

// ---- 27.12.2026: yeni dokumacılar, kedi görünümleri, fırsat, paket, günlük görev, usta yolu ----
test('on yeni dokumacının gücü kurallarda işler', () => {
  const kur = (k, n = 10) => Dk.hazirla(M.kur(B[n - 1], B[n - 1].t), n, k), K0 = k => ({ ...Dk.bas({}), kisi: k, b: 6 });
  { const a = K0('elif'), b = K0('bade'); assert.equal(Dk.sandikAc(b).ak, Math.round(Dk.sandikAc(a).ak * 1.5), 'Bade: sandık akçesi bir buçuk kat'); }
  { const s = kur('damla'), e = kur('elif'), k = s.kal; Dk.uygula(s, 'sure'); Dk.uygula(e, 'sure'); assert.equal(s.kal - k, 22000, 'Damla: ek süre 22 saniye'); assert.equal(Dk.sureEk(s), 22); assert.equal(Dk.sureEk(e), 15); }
  assert.equal(Dk.odul({ gunluk: true, y: 2, kisi: 'sude' }).p.bolum, 100, 'Sude: günün kilimi 25 akçe fazla');
  assert.equal(Dk.odul({ ilk: true, y: 1, tamlar: 3, kisi: 'tugce' }).p.tam, 12, 'Tuğçe: TAM akçesi iki kat');
  { const K = K0('hulya'); assert.equal(Dk.haftaOdul(K), 450, 'Hülya: hafta ödülü 150 fazla'); }
  { const K = K0('ibrahim'); K.ak = 20; assert.equal(Dk.gucF(K, 'geri'), 20); assert(Dk.gucAl(K, 'geri')); assert.equal(K.ak, 0, 'İbrahim: güçler 10 akçe ucuz'); assert.equal(Dk.gucF(K0('elif'), 'geri'), 30); }
  assert.equal(Dk.odul({ ilk: true, y: 1, kal: 20000, sn: 40, kisi: 'huseyin' }).p.sure, 20, 'Hüseyin: süre ödülü iki kat');
  { const s = kur('can', 12); assert(Dk.devamBedava(s, 25)); assert(!Dk.devamBedava(s, 26)); assert(!Dk.devamBedava(kur('elif', 12), 11), 'Can: devam 25. bölüme kadar bedava'); }
  assert.equal(Dk.odul({ ilk: true, y: 3, kisi: 'tevfik' }).p.yildiz, 45, 'Tevfik: ilk üç yıldızda 15 akçe fazla'); assert.equal(Dk.odul({ ilk: true, y: 2, kisi: 'tevfik' }).p.yildiz, 20);
  { const n = B.findIndex((b, i) => i > 3 && Dk.yaris(i + 1, b)) + 1; assert.equal(kur('erden', n).a.sn, kur('elif', n).a.sn + 6, 'Erden: yarışlar 6 saniye uzun'); }
});
test('kedi görünümü: eski kayıt tamamlanır, akçeyle alınır, taç yalnız usta yolundan çıkar', () => {
  const K = Dk.bas({}); delete K.kedi; delete K.kediler; Dk.tamamla(K); assert.deepEqual([K.kedi, K.kediler], ['takke', ['takke']]);
  K.ak = Dk.KEDI.bere; assert(Dk.sec(K, 'kedi', 'bere')); assert.deepEqual([K.ak, K.kedi], [0, 'bere']); assert(Dk.sec(K, 'kedi', 'takke'));
  K.ak = 1e6; assert(!Dk.sec(K, 'kedi', 'tac'), 'taç satılmaz'); assert.equal(K.ak, 1e6);
  const fs = require('fs'), d = __dirname + '/../oyunlar/kilim/'; for (const k of Object.keys(Dk.KEDI)) for (const f of ['ked-otur', 'ked-pati', 'ked-kos', 'ked-dans', 'kedi-bak', 'kedi-mutlu', 'kedi-uzgun', 'kedi-uyur']) assert(fs.existsSync(d + Dk.kediYol(k, f)), k + ' ' + f);
  assert.equal(Dk.kediYol('takke', 'ked-otur'), 'g/ked-otur.webp');
});
test('günün fırsatı: her gün alınmamış bir şey yüzde 30 ucuz, günde bir kez', () => {
  const K = Dk.bas({}); K.ak = 5000; const f = Dk.firsat(K, 20261227); assert(f && f.f < f.eski && f.f === Math.round(f.eski * .7 / 10) * 10); assert.notDeepEqual(Dk.firsat(K, 20261228).ad, f.ad, 'ertesi gün değişir');
  assert.deepEqual(Dk.firsat(K, 20261227), f, 'gün içinde sabit'); assert(Dk.firsatAl(K, 20261227)); assert.equal(K.ak, 5000 - f.f); assert(K[{ kisi: 'kisiler', kedi: 'kediler', tema: 'temalar' }[f.tur]].includes(f.ad)); assert.equal(Dk.firsat(K, 20261227), null, 'alınınca biter'); assert(!Dk.firsatAl(K, 20261227));
  const Z = Dk.bas({}); Z.ak = 9000; const z = Dk.firsat(Z, 20261227), baska = Object.keys(Dk.KISI).find(k => k !== 'elif' && k !== z.ad); Dk.sec(Z, 'kisi', baska); assert.deepEqual(Dk.firsat(Z, 20261227), z, 'başka şey alınca fırsat değişmez'); Dk.sec(Z, z.tur, z.ad); assert.equal(Dk.firsat(Z, 20261227), null, 'tam fiyata alınınca fırsat biter');
  const cesit = new Set(); for (let g = 20270101; g <= 20270130; g++) cesit.add(Dk.firsat(Dk.bas({}), g).ad); assert(cesit.size >= 10, 'otuz günde en az on ayrı fırsat: ' + cesit.size);
  const E = Dk.tamamla({ kedi: 'x"><img>', kediler: ['bere', 'yok'] }); assert.deepEqual([E.kedi, E.kediler], ['takke', ['takke', 'bere']], 'bozuk kayıttaki görünüm adı atılır');
  const Y = Dk.bas({}); Y.ak = 0; assert(!Dk.firsatAl(Y, 20261227)); assert.equal(Dk.firsat(Y, 20261227).tur !== 'kedi' || Dk.firsat(Y, 20261227).ad !== 'tac', true);
});
test('güç paketleri tek tek almaktan ucuzdur', () => {
  for (const p in Dk.PAKET) { const { f, guc } = Dk.PAKET[p], tek = Object.keys(guc).reduce((a, g) => a + Dk.GUC[g] * guc[g], 0); assert(f < tek * .85 && f > tek * .5, p); }
  const K = Dk.bas({}); K.ak = Dk.PAKET.sepet.f - 1; assert(!Dk.paketAl(K, 'sepet')); K.ak++; assert(Dk.paketAl(K, 'sepet')); assert.equal(K.ak, 0); assert.deepEqual(K.guc, { geri: 2, sure: 2, raf: 2, mekik: 2 });
});
test('günlük görevler: günde üç görev, ilerler, ödülü bir kez verir, ertesi gün yenilenir', () => {
  const K = Dk.bas({}); K.b = 20; const l = Dk.gorevler(K, 20261227); assert.equal(l.length, 3); assert.equal(new Set(l.map(g => g.t)).size, 3); assert.equal(Dk.gorevler(K, 20261227), l);
  const yeni = Dk.bas({}); yeni.b = 2; assert(Dk.gorevler(yeni, 20261227).every(g => !Dk.GOREV[g.t].b || Dk.GOREV[g.t].b <= 2), 'açılmamış özellik görev olmaz');
  const g = l[0]; assert(!Dk.gorevAl(K, 20261227, 0), 'bitmeden alınmaz'); const bit = Dk.gorevIsle(K, 20261227, { [g.t]: g.n + 5 }); assert.deepEqual(bit, [0]); assert.equal(g.h, g.n); assert.deepEqual(Dk.gorevIsle(K, 20261227, { [g.t]: 1 }), [], 'bir kez haber verir');
  const ak = K.ak, o = Dk.gorevAl(K, 20261227, 0); assert.equal(o.ak, g.ak); assert.equal(K.ak, ak + g.ak); assert(!Dk.gorevAl(K, 20261227, 0)); assert.equal(Dk.gorevBekleyen(K, 20261227), 0);
  for (const i of [1, 2]) Dk.gorevIsle(K, 20261227, { [l[i].t]: l[i].n }); assert.equal(Dk.gorevBekleyen(K, 20261227), 2); Dk.gorevAl(K, 20261227, 1); const son = Dk.gorevAl(K, 20261227, 2); assert(son.hepsi, 'üçü bitince ek ödül'); assert.equal(K.guc.mekik, 2);
  assert.notEqual(Dk.gorevler(K, 20261228), l); assert(Dk.gorevler(K, 20261228).every(q => !q.h && !q.al));
});
test('usta yolu: yıldız ve görev puanıyla ilerler, ödüller sırayla alınır, ay değişince sıfırlanır', () => {
  const K = Dk.bas({}), ay = 202612; assert.deepEqual(Dk.yolDurum(K, ay), { p: 0, acik: 0, al: 0, kalan: Dk.YOL[0].p, esik: Dk.YOL[0].p }); assert.equal(Dk.yolAl(K, ay), null);
  Dk.yolIsle(K, ay, Dk.YOL[0].p + Dk.YOL[1].p); assert.equal(Dk.yolDurum(K, ay).acik, 2); const ak = K.ak, a = Dk.yolAl(K, ay); assert.equal(a.n, 1); assert.equal(K.ak, ak + (a.ak || 0)); assert(Dk.yolAl(K, ay)); assert.equal(Dk.yolAl(K, ay), null);
  Dk.yolIsle(K, ay, 1e4); let son; for (let o; (o = Dk.yolAl(K, ay));) son = o; assert.equal(son.n, Dk.YOL.length); assert.equal(son.kedi, 'tac'); assert(K.kediler.includes('tac')); assert(Dk.sec(K, 'kedi', 'tac'), 'kazanılan taç giyilir');
  assert(Dk.YOL.every((y, i) => !i || y.p >= Dk.YOL[i - 1].p), 'basamaklar gittikçe uzar'); assert.equal(Dk.yolDurum(K, 202701).p, 0); assert.equal(Dk.yolDurum(K, 202701).al, 0);
  const B = Dk.bas({}); Dk.yolIsle(B, ay, 1e4); Dk.YOL.forEach((y, i) => { const g = { ...B.guc }, o = Dk.yolAl(B, ay); assert.equal(o.ak || 0, y.ak || 0, 'basamak ' + (i + 1) + ' yalnız yazan akçeyi verir'); for (const k in g) assert.equal(B.guc[k] - g[k], (y.guc || []).filter(q => q === k).length); });
  const T = Dk.bas({}); T.kediler.push('bere', 'tac'); Dk.yolIsle(T, ay, 1e4); let top = 0; for (let o; (o = Dk.yolAl(T, ay));) { assert(!o.kedi); top += o.ak || 0; } assert(top > 0, 'zaten varsa yerine akçe');
});
test('kazanma serisi ilk bitirişte ek akçe verir', () => { assert.equal(Dk.odul({ ilk: true, y: 1, seri: 3 }).p.seri, 15); assert.equal(Dk.odul({ ilk: true, y: 1, seri: 9 }).p.seri, 25); assert.equal(Dk.odul({ ilk: false, y: 1, seri: 3 }).p.seri, undefined); assert.equal(Dk.odul({ ilk: true, y: 1, seri: 1 }).p.seri, undefined); });
test('atölye eşyaları: yıldızla açılır, bir kez konur, akçe verir, bozuk kayıt temizlenir', () => {
  const K = Dk.bas({}); K.y = { 1: 3, 2: 2 }; assert.equal(Dk.yildiz(K), 5); assert.equal(Dk.esyalar(K).some(e => e.hazir), false); assert.equal(Dk.esyaKoy(K, 'hali'), null);
  K.y[3] = 1; assert.deepEqual(Dk.esyalar(K).filter(e => e.hazir).map(e => e.ad), ['hali']); const ak = K.ak; assert.deepEqual(Dk.esyaKoy(K, 'hali'), { ad: 'hali', ak: Dk.ESYA_AK }); assert.equal(K.ak, ak + Dk.ESYA_AK);
  assert.equal(Dk.esyaKoy(K, 'hali'), null, 'ikinci kez konmaz'); assert.equal(K.ak, ak + Dk.ESYA_AK); assert.equal(Dk.esyaKoy(K, 'yok'), null); assert.equal(Dk.esyaSira(K).ad, 'saksi');
  assert.ok(Dk.ESYA.at(-1)[1] <= 48 * 3, 'son eşya bütün yıldızlarla alınabilir'); assert.ok(Dk.ESYA.every((e, i) => !i || e[1] > Dk.ESYA[i - 1][1]));
  assert.deepEqual(Dk.tamamla({ es: ['hali', 'hali', 'x"><img>', 'raf'], y: 'bozuk' }).es, ['hali', 'raf']); assert.equal(Dk.yildiz({ y: { 1: 'a', 2: 9 } }), 3, 'bozuk yıldız sayılmaz, en çok 3');
});
test('geri çağırma bildirimleri: izin verilmişse girilmeyen 7 günün her akşamı bir tane; kapalıysa hiç', () => {
  const K = Dk.bas({}), t = new Date(2026, 11, 27, 23, 40).getTime(); assert.deepEqual(Dk.bildirimPlan(K, t), [], 'sorulmadan bildirim yok');
  Dk.bildirimCevap(K, 100, true); const p = Dk.bildirimPlan(K, t); assert.deepEqual(p.map(b => b.tur), ['hediye', 'ozlem', 'hediye', 'ozlem', 'hediye', 'ozlem', 'usta']); assert.deepEqual(p.map(b => b.id), [7101, 7102, 7103, 7104, 7105, 7106, 7107]);
  assert.deepEqual(p.map(b => { const d = new Date(b.at); return [d.getMonth(), d.getDate(), d.getHours()]; }), [[11, 28, 19], [11, 29, 19], [11, 30, 19], [11, 31, 19], [0, 1, 19], [0, 2, 19], [0, 3, 19]], 'ay ve yıl sonunu geçer, hep 19:00');
  assert.equal(new Date(Dk.bildirimPlan(K, new Date(2026, 11, 28, 9).getTime())[0].at).getDate(), 29, 'girilen güne bildirim gitmez');
  Dk.bildirimCevap(K, 101, false); assert.deepEqual(Dk.bildirimPlan(K, t), []);
});
test('bildirim izni: 1. bölümden sonra sorulur, "şimdi değil" denince 3 günde bir, en çok 3 kez', () => {
  const K = Dk.bas({}); assert.equal(Dk.bildirimSor(K, 100), false, '1. bölüm bitmeden sorulmaz'); K.b = 2; assert.equal(Dk.bildirimSor(K, 100), true);
  Dk.bildirimCevap(K, 100, false); assert.equal(Dk.bildirimSor(K, 102), false); assert.equal(Dk.bildirimSor(K, 103), true); Dk.bildirimCevap(K, 103, false); assert.equal(Dk.bildirimSor(K, 106), true); Dk.bildirimCevap(K, 106, false); assert.equal(Dk.bildirimSor(K, 300), false, 'en çok 3 kez');
  const E = Dk.bas({}); E.b = 9; Dk.bildirimCevap(E, 100, true); assert.equal(Dk.bildirimSor(E, 200), false, 'evet diyene sorulmaz'); assert.equal(Dk.tamamla({ bil: 'x' }).bil, undefined);
});

test('web önbelleği: sürüm değişince oyuncunun aldığı kedi görünümü yeni önbelleğe taşınır, komşu oyunlara dokunulmaz', async () => {
  const kod = require('fs').readFileSync(require('path').join(__dirname, '../oyunlar/kilim/web/sw.js'), 'utf8').replace('__SURUM__', 'yeni').replace('__DOSYALAR__', '["./"]');
  const depo = new Map(), kasa = ad => { if (!depo.has(ad)) depo.set(ad, new Map()); const m = depo.get(ad); return { keys: async () => [...m.keys()].map(url => ({ url })), match: async q => m.get(q.url ?? q), put: async (q, r) => { m.set(q.url ?? q, r); } }; };
  const olay = {}, self = { addEventListener: (ad, f) => { olay[ad] = f; }, clients: { claim: async () => {} } };
  const caches = { open: async ad => kasa(ad), keys: async () => [...depo.keys()], delete: async ad => depo.delete(ad) };
  const A = 'https://x/puskul/g/duman-ked-otur.webp', B = 'https://x/puskul/g/bere-ked-kos.webp', C = 'https://x/puskul/oyun.js?v=eski';
  kasa('puskul-eski').put(A, 'eski-A'); kasa('puskul-eski').put(B, 'eski-B'); kasa('puskul-eski').put(C, 'eski-kod'); kasa('simit-v1').put('s', 1);
  const fetch = async () => { throw new Error('taşırken ağa gidilmez'); };
  new Function('self', 'caches', 'fetch', 'location', kod)(self, caches, fetch, { origin: 'https://x' });
  let bekle; olay.activate({ waitUntil: p => { bekle = p; } }); await bekle;
  assert.deepEqual([...depo.keys()].sort(), ['puskul-yeni', 'simit-v1']);
  const y = depo.get('puskul-yeni'); assert.equal(y.get(A), 'eski-A'); assert.equal(y.get(B), 'eski-B'); assert.equal(y.has(C), false, 'eski kod taşınmaz');
});

test('mağaza puanı: yalnız iyi bir andan sonra, en çok 3 kez ve 30 gün arayla istenir', () => {
  const K = Dk.bas({}); K.b = 9; K.hs = 3; assert.equal(Dk.puanSor(K, 100, 3), true);
  assert.equal(Dk.puanSor(K, 100, 2), false, 'üç yıldız değilse yok'); assert.equal(Dk.puanSor({ ...K, b: 8 }, 100, 3), false, 'ilk 8 bölümde yok'); assert.equal(Dk.puanSor({ ...K, hs: 2 }, 100, 3), false, 'üç ayrı günde gelmemişse yok');
  Dk.puanCevap(K, 100); assert.deepEqual(K.pu, { n: 1, g: 100 }); assert.equal(Dk.puanSor(K, 129, 3), false); assert.equal(Dk.puanSor(K, 130, 3), true);
  Dk.puanCevap(K, 130); Dk.puanCevap(K, 160); assert.equal(Dk.puanSor(K, 999, 3), false, 'üçten sonra hiç');
  assert.equal(Dk.tamamla({ pu: 'x' }).pu, undefined);
});

test('72 bölüme geçiş: eski döngüde 48 sonrası kazanılan yıldızlar silinir, oyuncu 49dan başlar, bir kez', () => {
  const K = Dk.bas({}); K.b = 60; K.y = {}; for (let n = 1; n < 60; n++) K.y[n] = 3; Dk.tamamla(K);
  assert.deepEqual([K.b, K.y[48], K.y[49], K.y[59], Object.keys(K.y).length], [49, 3, undefined, undefined, 48]);
  K.b = 55; K.y[49] = 2; Dk.tamamla(K); assert.deepEqual([K.b, K.y[49]], [55, 2], 'ikinci kez dokunmaz');
  const Y = Dk.bas({}); Y.b = 30; Y.y = { 29: 3 }; Dk.tamamla(Y); assert.deepEqual([Y.b, Y.y[29]], [30, 3], '48e gelmemiş oyuncu etkilenmez');
});

// ---- Kimliksiz ölçüm (Simit Fırını'ndaki www/olcum.js ile aynı kurallar) ----
const oku = y => require('node:fs').readFileSync(require('node:path').join(__dirname, '..', y), 'utf8');
const olcumDene = () => {
  const h = {}, giden = []; let t = new Date(2026, 11, 27, 10), ok = true;
  const o = Dk.olcumKur({ oyun: 'puskul', h, sakla: () => {}, gonder: async v => { giden.push(v); if (!ok) throw new Error('ağ yok'); return true; }, simdi: () => t });
  return { h, giden, o, an: d => { t = d; }, ag: v => { ok = v; } };
};
test('ölçüm: günde bir kez sayılır; ilk gün ve geçen gün gider, kimlik gitmez', async () => {
  const { h, giden, o, an } = olcumDene(); o.ac(); await new Promise(setImmediate); assert.deepEqual(giden, [{ oyun: 'puskul', k: 20261227, o: { a0: 1 } }]);
  o.ac(); assert.equal(giden.length, 1); an(new Date(2027, 0, 3, 9)); o.ac(); await new Promise(setImmediate);
  assert.deepEqual(giden[1], { oyun: 'puskul', k: 20261227, o: { a7: 1 } }); assert.deepEqual(Object.keys(h).sort(), ['b', 'g', 'k']);
});
test('ölçüm: internet yoksa sayaç kaybolmaz; süre aralığı doğru', async () => {
  const { h, giden, o, an, ag } = olcumDene(); ag(false); o.say('k3'); o.ac(); await new Promise(setImmediate); assert.deepEqual(h.b, { k3: 1, a0: 1 });
  ag(true); an(new Date(2026, 11, 27, 10, 6)); o.kapan(); await new Promise(setImmediate); assert.deepEqual(giden[1].o, { k3: 1, a0: 1, d3: 1 }); assert.deepEqual(h.b, {});
});
test('ölçüm: kapatılınca hiçbir şey sayılmaz ve gitmez', () => {
  const { h, giden, o } = olcumDene(); o.say('k1'); assert.equal(o.cevir(), false); o.say('k2'); o.ac(); o.kapan(); assert.deepEqual(h.b, {}); assert.equal(giden.length, 0); assert.equal(o.cevir(), true);
});
test('ölçüm: oyunun yolladığı her anahtarı sunucu kabul eder; oyun adı sunucunun listesinde', () => {
  const w = oku('bulut/worker.js'), desen = new RegExp(w.match(/const OLCUM_ANAHTAR = \/(.*?)\/,/)[1]);
  const ad = []; for (let n = 0; n <= 90; n++) ad.push('a' + n); for (let d = 0; d < 5; d++) ad.push('d' + d);
  for (const n of [0, 1, 72, 73, 500, 5000]) ad.push(Dk.olcumAd('k', n), Dk.olcumAd('x', n)); ad.push(Dk.OLCUM.pay, Dk.OLCUM.hata);
  for (const a of ad) assert.match(a, desen, a);
  assert.deepEqual([Dk.olcumAd('k', 0), Dk.olcumAd('x', 7), Dk.olcumAd('k', 5000)], ['kg', 'x7', 'k999']); assert.notEqual(Dk.OLCUM.hata, Dk.olcumAd('x', 0));
  assert(w.match(/const OYUNLAR = \[([^\]]*)\]/)[1].includes("'puskul'"));
});

// ---- Uzaktan ayar: gömülü değerler, sınır denetimi, acil kapatma ----
const ayarSifir = () => Dk.ayarUygula(null);
test('uzaktan ayar: dosya yoksa ya da bozuksa gömülü değerler', () => {
  for (const ham of [null, undefined, 'x', 5, [], {}, { v: 2 }, { v: 0 }, { v: '1' }, { v: 1.5 }]) {
    const a = Dk.ayarUygula(ham); assert.deepEqual([a.donus, a.fiyat, a.firsat, a.puanBolum, a.bilSaat, a.sure, a.devam, a.kapali], [100, 100, 30, 8, 19, 100, 10, []]);
    assert.deepEqual([Dk.HEDIYE.map(h => h.ak), Dk.GUC.raf, Dk.KISI.zeynep, Dk.PAKET.usta.f, Dk.KEDI.tac, Dk.KISI.elif], [[30, 40, 50, 60, 80, 100, 200], 60, 300, 420, Infinity, 0]);
  }
});
test('uzaktan ayar: geçerli değer uygulanır, sınır dışı ve bozuk değer tek tek yok sayılır', () => {
  const a = Dk.ayarUygula({ v: 1, sayi: { donus: 150, bolum: 9999, fiyat: 150, firsat: '40', puanBolum: 12, puanGun: -1, bilSaat: 3, devam: 15, sure: 120, __proto__: { esya: 100 } }, hediye: [40, 50, 60, 70, 90, 110, 250], kapali: ['puan', 'yok', 7, 'olcum'] });
  assert.deepEqual([a.donus, a.bolum, a.fiyat, a.firsat, a.puanBolum, a.puanGun, a.bilSaat, a.devam, a.sure, a.esya], [150, 30, 150, 30, 12, 3, 19, 15, 120, 25]);
  assert.deepEqual(a.kapali, ['puan', 'olcum']); assert(Dk.kapali('puan') && !Dk.kapali('paylas'));
  assert.deepEqual([Dk.HEDIYE[0].ak, Dk.HEDIYE[6].ak, Dk.DONUS.ak, Dk.GUC.geri, Dk.KISI.zeynep, Dk.PAKET.sepet.f, Dk.KEDI.tac, Dk.PUAN.bolum], [40, 250, 150, 45, 450, 225, Infinity, 12]);
  assert.equal(Dk.odul({ ilk: true, y: 0 }).p.bolum, 30); assert.equal(Dk.devamBedava({ ek: 1 }, 15), true);
  // bir hediye bile bozuksa liste olduğu gibi kalır
  assert.deepEqual(Dk.ayarUygula({ v: 1, hediye: [40, 50, 60, 70, 90, 110, 99999] }) && Dk.HEDIYE.map(h => h.ak), [30, 40, 50, 60, 80, 100, 200]);
  ayarSifir(); assert.equal(Dk.GUC.geri, 30);
});
test('uzaktan ayar: acil kapatma puan istemeyi, izin kartını ve fırsatı durdurur; süre çarpanı ve bildirim saati işler', () => {
  const K = Dk.bas({}); K.b = 20; K.hs = 5; assert.equal(Dk.puanSor(K, 100, 3), true); assert.equal(Dk.bildirimSor(K, 100), true); assert(Dk.firsat(K, 20261227));
  Dk.ayarUygula({ v: 1, kapali: ['puan', 'bilsor', 'firsat'], sayi: { sure: 150, bilSaat: 10, firsat: 50 } });
  assert.deepEqual([Dk.puanSor(K, 100, 3), Dk.bildirimSor(K, 100), Dk.firsat(K, 20261227)], [false, false, null]);
  K.bil = { ac: true }; assert.equal(new Date(Dk.bildirimPlan(K, new Date(2026, 11, 27, 12).getTime())[0].at).getHours(), 10);
  const s1 = Dk.hazirla(M.kur(B[9], 1), 10, 'elif').a.sn; ayarSifir(); const s0 = Dk.hazirla(M.kur(B[9], 1), 10, 'elif').a.sn; assert.equal(s1, Math.round(s0 * 1.5));
  Dk.ayarUygula({ v: 1, sayi: { firsat: 50 } }); const f = Dk.firsat(K, 20261227); assert.equal(f.f, Math.round(f.eski * .5 / 10) * 10); ayarSifir();
});
test('uzaktan ayar: yayınlanan ayar.json gömülü değerlerle aynı; service worker onu önbelleğe almaz', () => {
  const j = JSON.parse(oku('oyunlar/kilim/web/ayar.json')), a = { ...Dk.ayarUygula(j) }, h = Dk.HEDIYE.map(x => x.ak), b = Dk.ayarUygula(null);
  assert.deepEqual(a, { ...b }); assert.deepEqual(h, Dk.HEDIYE.map(x => x.ak)); assert.deepEqual(Object.keys(j.sayi).sort(), Object.keys(Dk.AYAR_SINIR).sort());
  assert.match(oku('oyunlar/kilim/web/sw.js'), /ayar\\\.json/); assert.match(oku('oyunlar/kilim/web.mjs'), /ayar\\\.json/);
});

// ---- İlerlemeyi taşıma kodu: güvensiz girdi ----
const dolu = () => { const K = Dk.bas({}); Object.assign(K, { y: {}, b: 31, ak: 1234, seri: 4, ses: false, vib: true, dil: 'en', gor: { seri: 1 }, gt: 20261226, gs: 3, hed: 20261227, hs: 9, san: 5, es: ['hali', 'saksi'], alt: 2, pu: { n: 1, g: 9000 }, yol: { ay: 202612, p: 40, al: 2 }, hf: { h: 2900, g: [0, 2] } }); for (let n = 1; n < 31; n++) K.y[n] = 1 + n % 3; K.kisiler.push('zeynep'); K.kisi = 'zeynep'; K.kediler.push('bere'); K.temalar.push('gece'); K.guc.mekik = 7; return Dk.tamamla(K); };
test('taşıma kodu: dışa aktarılan ilerleme aynen geri gelir; cihaza özel alanlar taşınmaz', () => {
  const K = dolu(); K.bil = { ac: true, sor: 1, n: 1 }; K.ol = { k: 20261201, b: { k3: 1 } }; K.kay = { n: 31, s: 2 }; K.no = 31; K.s = { v: 2 };
  const kod = Dk.tasiKod(K), Y = Dk.tasiCoz('  ' + kod.slice(0, 40) + '\n ' + kod.slice(40) + ' ');
  assert.match(kod, /^PSK1\.[A-Za-z0-9+/=]+\.[a-z0-9]+$/); assert(Y);
  for (const k of ['b', 'ak', 'y', 'guc', 'kisi', 'kisiler', 'kedi', 'kediler', 'tema', 'temalar', 'seri', 'ses', 'vib', 'dil', 'gor', 'gt', 'gs', 'hed', 'hs', 'san', 'es', 'alt', 'pu', 'yol', 'hf', 'v72']) assert.deepEqual(Y[k], K[k], k);
  for (const k of ['bil', 'ol', 'kay', 'no', 's']) assert(!(k in Y), k);
});
test('taşıma kodu: bozuk, eski sürüm, çok uzun ya da metin olmayan kod reddedilir', () => {
  const kod = Dk.tasiKod(dolu()), [, m, o] = kod.split('.');
  for (const k of [null, 5, {}, '', 'merhaba', kod.slice(0, -1), kod.replace('PSK1', 'PSK2'), 'PSK1.' + m.slice(0, 20) + (m[20] === 'A' ? 'B' : 'A') + m.slice(21) + '.' + o, 'PSK1.' + m + '.' + o + '.x', 'PSK1.' + 'A'.repeat(30000) + '.' + o]) assert.equal(Dk.tasiCoz(k), null, String(k).slice(0, 30));
});
test('taşıma kodu: özeti doğru ama içi kurala uymayan kod reddedilir ya da süzülür; prototip kirlenmez', () => {
  const yap = h => { const m = Buffer.from(typeof h === 'string' ? h : JSON.stringify(h)).toString('base64'); return 'PSK1.' + m + '.' + Dk.tasiOzet(m); }, iyi = () => JSON.parse(JSON.stringify(Dk.tasiSuz(dolu())));
  assert(Dk.tasiCoz(yap(iyi())));
  for (const boz of [h => { h.ak = 1e12; }, h => { h.ak = -5; }, h => { h.b = 0; }, h => { h.b = 1.5; }, h => { h.guc.mekik = 1e9; }, h => { delete h.guc.geri; }, h => { h.kisi = 'yok'; }, h => { h.kisiler = ['elif']; }, h => { h.kediler.push('__proto__'); }, h => { h.temalar = 'gece'; }, h => { h.y = [3]; }, h => { h.kedi = 'tac'; }]) { const h = iyi(); boz(h); assert.equal(Dk.tasiCoz(yap(h)), null, boz.toString()); }
  for (const ham of ['[1]', 'null', '"x"', '{', '{"__proto__":{"b":5,"ak":1}}']) assert.equal(Dk.tasiCoz(yap(ham)), null, ham);
  const Y = Dk.tasiCoz(yap('{"__proto__":{"kirli":1},"constructor":{"prototype":{"kirli":1}},"fazla":"<img onerror=x>",' + JSON.stringify(iyi()).slice(1).replace('"y":{', '"y":{"__proto__":3,"999":3,"0":2,"5":9,"abc":1,')));
  assert(Y); assert.equal({}.kirli, undefined); assert.equal(Object.prototype.kirli, undefined); assert(!('fazla' in Y) && !Object.keys(Y).includes('constructor'));
  assert.deepEqual([Y.y[999], Y.y[0], Y.y[5], Y.y.abc, Object.keys(Y.y).length], [undefined, undefined, 3, undefined, 30]);
  const Z = iyi(); Z.gor = { ['a'.repeat(40)]: 1, 'x<y': 1, tamam: 5 }; Z.es = ['hali', 'yok', 5]; Z.dil = 'de'; Z.hed = 5; Z.pu = { n: 99, g: 1 }; Z.hf = { h: 1, g: [0, 9, 0] };
  const S = Dk.tasiCoz(yap(Z)); assert.deepEqual([S.gor, S.es, S.dil, S.hed, S.pu, S.hf], [{ tamam: 1 }, ['hali'], 'tr', 0, undefined, undefined]);
});

// ---- İnceleme bulguları (28.12.2026) ----
test('72 bölüme geçiş: 48i geçmiş eski oyuncu sandık kaybetmez (açılan sandık sayısı yeni bölüme göre düzelir)', () => {
  const K = Dk.bas({}); Object.assign(K, { b: 100, san: 19, y: {} }); delete K.v72; for (let n = 1; n < 100; n++) K.y[n] = 2;
  Dk.tamamla(K); assert.deepEqual([K.b, K.san, Dk.sandikVar(K)], [49, 9, 0]);
  K.b = 51; assert.equal(Dk.sandikVar(K), 1, '50. bölümden sonra sandık çıkar');
  const Y = Dk.bas({}); Object.assign(Y, { b: 30, san: 2 }); delete Y.v72; Dk.tamamla(Y); assert.equal(Y.san, 2, 'bekleyen sandık durur');
});
test('taşıma kodu: günün görev ilerlemesi ve alınmış fırsat taşınır; kurala uymayanı taşınmaz', () => {
  const yap = h => { const m = Buffer.from(JSON.stringify(h)).toString('base64'); return 'PSK1.' + m + '.' + Dk.tasiOzet(m); };
  const K = dolu(), gun = 20261228, l = Dk.gorevler(K, gun); Dk.gorevIsle(K, gun, { [l[0].t]: 99 }); Dk.gorevAl(K, gun, 0); K.fg = gun;
  const Y = Dk.tasiCoz(Dk.tasiKod(K)); assert.deepEqual(Y.gv, K.gv); assert.equal(Y.fg, gun);
  assert.equal(Dk.gorevAl(Y, gun, 0), null, 'alınmış görev yeni cihazda yeniden alınmaz'); assert.equal(Dk.firsat(Y, gun), null);
  const iyi = () => JSON.parse(JSON.stringify(Dk.tasiSuz(K)));
  for (const boz of [h => { h.gv.l[0].ak = 9999; }, h => { h.gv.l[0].t = 'yok'; }, h => { h.gv.l[0].h = 50; }, h => { h.gv.l[1] = h.gv.l[0]; }, h => { h.gv.l.push(h.gv.l[0]); }, h => { h.gv.g = 5; }, h => { h.gv.l = 'x'; }, h => { h.gv.l[0].n = 1; }]) { const h = iyi(); boz(h); const S = Dk.tasiCoz(yap(h)); assert(S, boz.toString()); assert.equal(S.gv, undefined, boz.toString()); }
  const h = iyi(); h.fg = 'x'; assert.equal(Dk.tasiCoz(yap(h)).fg, undefined);
});
test('taşıma kodu: elle yazılan kod uçuk bölüm, akçe ya da yığınla sandık veremez', () => {
  const yap = h => { const m = Buffer.from(JSON.stringify(h)).toString('base64'); return 'PSK1.' + m + '.' + Dk.tasiOzet(m); }, iyi = () => JSON.parse(JSON.stringify(Dk.tasiSuz(dolu())));
  for (const boz of [h => { h.b = 100000; }, h => { h.b = 5001; }, h => { h.ak = 1e7; }, h => { h.ak = 1000000; }]) { const h = iyi(); boz(h); assert.equal(Dk.tasiCoz(yap(h)), null, boz.toString()); }
  const h = iyi(); h.b = 5000; h.san = 0; const S = Dk.tasiCoz(yap(h)); assert(S); assert(Dk.sandikVar(S) <= 10, 'bekleyen sandık ' + Dk.sandikVar(S));
  const g = iyi(); g.san = 500; assert.equal(Dk.sandikVar(Dk.tasiCoz(yap(g))), 0); assert.equal(Dk.tasiCoz(yap(g)).san, 6, 'açılan sandık bölümden çok olamaz');
  const d = dolu(); d.san = 4; assert.equal(Dk.tasiCoz(Dk.tasiKod(d)).san, 4, 'gerçek bekleyen sandık taşınır');
});
test('inceleme bulguları: sandık çıkan kazanmada da Paylaş var; uçan akçe ekran okuyucudan gizli; Usta Yolu listesi klavyeyle kaydırılır; geç yüklenen tema resmi beklenir', () => {
  const sandikli = oyunJs.match(/\$\{sv \? `(.*?)` : `<button id="ileri" class="ana">/)[1];
  assert.match(sandikli, /id="sanB"/); assert.match(sandikli, /id="pay"/); assert.match(sandikli, /kapali\('paylas'\)/);
  assert(oyunJs.includes("c.alt = ''; c.setAttribute('aria-hidden', 'true'); c.className = 'ucA'"));
  assert.match(oyunJs, /class="yolL" tabindex="0" role="group" aria-label=/);
  assert.match(oyunJs, /C\.temalar\.then\(/);
});
test('hız: durağan sahne ayrı katmandır; dokunan ilmek, dolabın içi ve kutlamanın arkası her karede yeniden boyanmaz', () => {
  const html = require('fs').readFileSync(`${__dirname}/../oyunlar/kilim/index.html`, 'utf8');
  assert.match(html, /<div id="kat"><canvas id="ca" aria-hidden="true"><\/canvas><canvas id="ck" aria-hidden="true"><\/canvas><canvas id="cd" aria-hidden="true"><\/canvas><canvas id="c"/); assert.match(html, /#kat,#c,#ca\{position:fixed/); assert.match(html, /#kut,#kut>\*\{position:fixed/);
  const govde = ad => { const i = oyunJs.indexOf(`\n  function ${ad}(`); assert(i > 0, ad); return oyunJs.slice(i, oyunJs.indexOf('\n  }\n', i)); };
  const kare = ['ciz', 'tezgahCiz', 'ustCiz', 'kutlama', 'saatCiz', 'yarisCiz', 'gosterge', 'makCiz'].map(govde).join('\n');
  assert.doesNotMatch(kare, /shadowBlur|\.filter = /, 'karede bulanık gölge yok');
  assert.doesNotMatch(kare, /drawImage\(arka, 0, 0/, 'tam ekran sahne tuvale basılmaz');
  assert.match(oyunJs, /function kumasBas\(i\) \{.*kumE\.getContext/); assert.doesNotMatch(kare + govde('dolapCiz'), /arka\.getContext/, 'oyun sürerken tam ekran katman değişmez'); assert.match(govde('dolapCiz'), /if \(k === dolK\) return/); assert.match(govde('ciz'), /else if \(!kutE\) \{ halka = \[\]/);
});
test('hız: yavaş telefonda önce hareketli tuval, sonra sahne iner; akıcı telefonda ve düşük güç modunda dokunulmaz', () => {
  const i = oyunJs.indexOf('  let keskin = 2.5'), kod = oyunJs.slice(i, oyunJs.indexOf('  function boyutla()', i)); assert(i > 0);
  const dene = (oran, ms) => new Function('dpr', 'sure', `const cv = {}, W = 390, H = 844; let sonCiz = 1; ${kod} cvBoy(); for (let k = 0; k < 200; k++) hizla(sure(k)); return [dd, kucult];`)(oran, ms);
  assert.deepEqual(dene(2.5, () => 16.7), [2.5, 0]);
  assert.deepEqual(dene(2.5, () => 33.3), [2.5, 0], 'düşük güç modu: saniyede sabit 30 kare');
  assert.deepEqual(dene(2.5, k => k % 2 ? 50 : 16.7), [1, 1.25]); assert.deepEqual(dene(2, k => k % 2 ? 17 : 33), [1, 1.5]);
  assert.deepEqual(dene(1, () => 60), [1, 0]);
});
test('iPhone, Android ve web aynı görünür: simgeler gömülü yazı tipinde, Android açılışı, bildirimi ve kenarları iPhone gibi', () => {
  const oku = f => require('fs').readFileSync(`${__dirname}/../oyunlar/kilim/${f}`, 'utf8'), css = oku('fonts/fredoka.css'), html = oku('index.html');
  // Sistem yazı tipine düşen işaret iki telefonda farklı görünür (paylaşım metnindeki emoji başka uygulamada açılır, o serbest)
  for (const k of new Set((oyunJs + html).match(/[\u2190-\u2bff]/g))) if (k !== '⭐') assert(css.includes('U+' + k.codePointAt(0).toString(16).toUpperCase()), k + ' gömülü yazı tipinde yok');
  for (const w of [500, 700]) assert.match(css, new RegExp(`font-weight:${w};[^}]*kilim-simge`), 'ağırlık aralığı yazılırsa Chromium öbür harfleri bulamaz');
  assert(!/textBaseline = 'middle'/.test(oyunJs), 'dikey orta WebKit ve Chromium\'da farklı');
  assert.match(oyunJs, /'createChannel', \{ id: 'puskul'[^}]*importance: 2 \}[\s\S]*channelId: 'puskul'/);
  const ay = JSON.parse(oku('uygulama/capacitor.config.json')).plugins.LocalNotifications, res = 'uygulama/android/app/src/main/res/'; oku(`${res}drawable/${ay.smallIcon}.xml`);
  assert.match(oku(res + 'values/styles.xml'), /windowSplashScreenAnimatedIcon">@drawable\/acilis_rozet</); oku(res + 'drawable-xxhdpi/acilis_rozet.png');
  assert.match(oku('uygulama/android/app/src/main/java/com/begimb/kilim/MainActivity.java'), /setTextZoom\(100\)/);
});
