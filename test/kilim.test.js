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
test('ip toplamı desene tam eşit, 48 bölümün hepsi çözülür', () => {
  assert.equal(B.length, 48);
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
test('günlük hediye günde bir kez', () => { const K = Dk.bas({}); assert.equal(Dk.hediye(K, 20261222).ak, 30); assert.equal(Dk.hediye(K, 20261222), null); assert.equal(Dk.hediye(K, 20261225).ak, 40, 'gün kaçırınca başa dönmez'); assert.equal(K.ak, 170); K.kisi = 'defne'; assert.deepEqual(Dk.hediye(K, 20261226), { ak: 100, guc: 'geri' }); assert.equal(K.guc.geri, 2); });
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
