// Kilim oyun motoru: ekrandan bağımsız kurallar. Hem sayfa hem testler aynı dosyayı kullanır.
// Desen W x H ilmek, 0. sıra en alttadır. Bir ilmek ancak altındaki dokunmuşsa dokunur.
// Oyuncu öndeki makaralardan birini tezgâha yollar. Makara kendi rengindeki açık ilmekleri dokur; ipi kalırsa rafa çıkar.
// Raftaki makara, sırası gelince kendiliğinden dokumaya devam eder (zincir). Rafta yer kalmaz ve hiçbir makara yollanamazsa ip karışır.
// TAM: yollanan makara rafa uğramadan tam biter. 3 TAM bir Altın mekik verir; mekik raftaki bir makarayı bitirir.
// Boncuk: dokununca patlar, üç sütunda bedava ilmek dokur. Bedava ilmeğin ipi aynı renkli bir makaradan düşer, ip toplamı hep desene eşit kalır.
(function (root) {
  const W = 13, H = 15, N = W * H;
  const rast = s => { s.tohum = (s.tohum + 0x6D2B79F5) | 0; let t = Math.imul(s.tohum ^ s.tohum >>> 15, 1 | s.tohum); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  // ---- Desenler: iç alanın sol yarısı (6 sütun, sonuncusu orta eksen), 13 sıra, yukarıdan aşağı. Harf = renk yeri, nokta = zemin ----
  const ELLE = {
    koc: ['......', '.aaaa.', '.a..aa', '.a.a.a', '.aaa.a', '.....a', '..bb.a', '.....a', '.aaa.a', '.a.a.a', '.a..aa', '.aaaa.', '......'],
    eli: ['......', '....bb', '....bb', '.....a', '.aaaaa', '.a...a', '.aa..a', '..aaaa', '....aa', '...aac', '..aacc', '.aaccc', '.aaaaa'],
    hayat: ['.....b', '...b.a', '....aa', '.b...a', '..a..a', '...a.a', '.b..aa', '..a..a', '...a.a', '....aa', '.....a', '...ccc', '..cccc'],
    tarak: ['......', '.aaaaa', '.a.a.a', '.a.a.a', '......', '.bbbbb', '..c.c.', '.bbbbb', '......', '.a.a.a', '.a.a.a', '.aaaaa', '......'],
    kus: ['......', '.aa...', 'baa..c', '..aa.c', '...a.c', '.a.a.c', '.aaa.c', '.aaa.c', '..a..c', '..a..c', '.bb..c', '....cc', '...ccc'],
    el: ['......', '.....a', '...a.a', '...a.a', '.a.a.a', '.a.a.a', '.aaaaa', '.aaaba', '.aabbb', '..aaba', '..aaaa', '...ccc', '...ccc']
  };
  // Formülle çizilenler: x = eksenden uzaklık (0-5), y = ortadan uzaklık (-6..6)
  const FORMUL = {
    goz: (x, y) => { const m = x + Math.abs(y); return m < 1 ? 'c' : m < 3 ? 'b' : m < 5 ? 'a' : m === 6 ? 'b' : '.'; },
    yildiz: (x, y) => { y = Math.abs(y); const k = Math.max(x, y), m = x + y; return m < 2 ? 'c' : k < 3 && m < 4 ? 'b' : k < 4 || m < 6 ? 'a' : '.'; },
    su: (x, y) => { const k = ((y + 6 + Math.abs((x + 1) % 6 - 3)) % 6 + 6) % 6; return k < 2 ? 'a' : k === 3 ? 'b' : '.'; },
    muska: (x, y) => { const a = 6 - Math.abs(y); return !y ? 'c' : a - 1 >= 5 - x && a > 0 ? (a - 1 - (5 - x)) % 3 === 1 ? 'b' : 'a' : '.'; },
    sandik: (x, y) => { const k = Math.max(x, Math.abs(y) - 1); return k < 1 ? 'c' : k === 2 ? 'b' : k === 4 ? 'a' : k === 1 ? 'a' : '.'; },
    pitrak: (x, y) => { y = Math.abs(y); const m = x + y; return m < 2 ? 'c' : m < 4 ? 'a' : (x === y && x < 5) || (x === 0 && y < 6) || (y === 0 && x < 6) ? 'b' : '.'; }
  };
  const SIRA = ['goz', 'sandik', 'yildiz', 'koc', 'muska', 'eli', 'su', 'hayat', 'pitrak', 'kus', 'tarak', 'el'];
  // Kenar suyu: çevredeki tek sıra ilmek
  const KENAR = [() => 'k', (r, c) => (r + c) % 2 ? 'k' : 'z', (r, c) => ((r + c) % 4 < 2 ? 'k' : 'z'), (r, c) => ((r + c) % 3 ? 'k' : 'a')];
  // Renkler: 1 kök kırmızısı, 2 lacivert, 3 krem, 4 hardal, 5 çam yeşili, 6 turuncu, 7 mor. Sıra: zemin, a, b, c, kenar
  const PALET = [[1, 3, 2, 4, 2], [2, 3, 1, 4, 1], [3, 1, 2, 5, 2], [5, 3, 4, 1, 1], [1, 4, 5, 3, 5], [4, 2, 3, 1, 1], [2, 6, 3, 7, 7], [7, 3, 6, 4, 2]];
  // serit: kilimin üst kısmında zemin (2'de motif de) palette olmayan bir renge döner. 1: 5 renk, 2: 6 renk, 3: iki kuşak, 6 renk
  function desen(ad, palet, kenar, serit = 0) {
    const [z, a, b, c, k] = PALET[palet], R = { '.': z, z, a, b, c, k }, d = Array(N);
    for (let r = 0; r < H; r++) for (let s = 0; s < W; s++) {
      const ust = H - 1 - r, x = Math.abs(s - 6); let h;
      if (!r || !s || r === H - 1 || s === W - 1) h = KENAR[kenar](Math.min(ust, r), Math.min(s, W - 1 - s));
      else h = ELLE[ad] ? ELLE[ad][ust - 1][5 - x] : FORMUL[ad](x, ust - 7);
      d[r * W + s] = R[h];
    }
    if (serit) {
      const bos = [1, 2, 3, 4, 5, 6, 7].filter(q => !PALET[palet].includes(q));
      d.forEach((v, i) => { const r = Math.floor(i / W); if (serit === 3 ? r < 5 : r < 7) return; if (v === z) d[i] = bos[serit === 3 && r >= 10 ? 1 : 0]; else if (v === a && serit === 2) d[i] = bos[1]; });
    }
    return d;
  }

  // ---- Bölüm kurma ----
  const kar = (s, l) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rast(s) * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  // a: { ad, palet, kenar, serit, yigin, raf, boy: [en az, en çok], kapali, bag, kedi: kaç ilmekte gelir, tam: 1, boncuk: sayı, sn: süre }
  function kur(a, tohum) {
    const s = { v: 2, a, tohum: tohum | 0, d: desen(a.ad, a.palet, a.kenar, a.serit), y: Array(W).fill(0), yig: [], raf: [], yer: a.raf, kedi: 0, tam: 0, tamlar: 0, mek: 0, bon: [], pat: [], hamle: 0, dokunan: 0, zincir: 0, tepe: 0, geri: 1, ek: 1, no: 0 };
    const say = {}, l = []; s.d.forEach(r => say[r] = (say[r] || 0) + 1);
    for (const r in say) { let k = say[r]; const [en, cok] = a.boy, p = Math.max(1, Math.round(k / (en + rast(s) * (cok - en)))); for (let i = p; i > 0; i--) { const n = i === 1 ? k : Math.max(3, Math.round(k / i + (rast(s) - .5) * 6)); l.push({ r: +r, n, id: ++s.no }); k -= n; } }
    kar(s, l); s.yig = Array.from({ length: a.yigin }, () => []);
    l.forEach((m, i) => s.yig[i % a.yigin].push(m));
    for (let i = 0; i < (a.kapali || 0); i++) { const y = s.yig[Math.floor(rast(s) * a.yigin)], m = y[1 + Math.floor(rast(s) * (y.length - 1))]; if (m) m.kap = 1; }
    for (let i = 0; i < (a.bag || 0); i++) { const k = Math.floor(rast(s) * (a.yigin - 1)), e = 1 + Math.floor(rast(s) * 3), p = s.yig[k][e], q = s.yig[k + 1][e]; if (p && q && !p.bag && !q.bag) p.bag = q.bag = i + 1; }
    for (let i = 0, g = 0; i < (a.boncuk || 0) && g < 200; g++) { const r = 3 + Math.floor((i + rast(s)) * 9 / a.boncuk), c = 1 + Math.floor(rast(s) * (W - 2)); if (s.bon.every(b => Math.abs(b % W - c) + Math.abs(Math.floor(b / W) - r) > 3)) { s.bon.push(r * W + c); i++; } }
    return s;
  }

  // ---- Kurallar ----
  // Mekik soldan sağa, sonra sağdan sola gider; geçtiği her sütunda sıradaki ilmek kendi rengindeyse bir ilmek dokur.
  const ilmekAt = (s, i, h) => { s.y[i % W]++; s.dokunan++; h.push(i); if (s.bon.includes(i)) s.pat.push(i); };
  function dokuMakara(s, m) {
    const h = []; let bos = 0, yon = 1;
    while (m.n && bos < 2) { let v = 0; for (let i = 0; i < W && m.n; i++) { const c = yon > 0 ? i : W - 1 - i, r = s.y[c]; if (r < H && s.d[r * W + c] === m.r) { m.n--; ilmekAt(s, r * W + c, h); v++; } } yon = -yon; bos = v ? 0 : bos + 1; }
    return h;
  }
  // İp borcu: bedava dokunan ilmeğin ipi önce raftaki en eskiden, sonra tezgâhtaki makaradan (m), sonra sandıkta en arkadakinden düşer
  function borc(s, r, m, b) {
    let q = s.raf.find(z => z.r === r && z.n) || (m && m.r === r && m.n ? m : null);
    if (!q) { let e = -1, y0; s.yig.forEach(y => y.forEach((z, i) => { if (z.r === r && z.n && i > e) { e = i; y0 = y; } })); if (!y0) return false; q = y0[e] = { ...y0[e] }; }
    q.n--; b[q.id] = (b[q.id] || 0) + 1; return true;
  }
  const bedava = (s, c, m, h, b) => { const i = s.y[c] * W + c; if (s.y[c] >= H || !borc(s, s.d[i], m, b)) return false; ilmekAt(s, i, h); return true; };
  // İpi biten makaralar kalkar; bağlı makaranın eşi çözülür
  function supur(s) {
    s.raf = s.raf.filter(m => m.n); const coz = s.yig.flat().filter(m => !m.n && m.bag).map(m => m.bag);
    s.yig = s.yig.map(y => y.filter(m => m.n).map(m => coz.includes(m.bag) ? { ...m, bag: 0 } : m));
  }
  function patlat(s, m, olay) { while (s.pat.length) { const i = s.pat.shift(), c = i % W, h = [], b = {}; for (let j = 0; j < 3; j++) for (const k of [c, c - 1, c + 1]) if (k >= 0 && k < W) bedava(s, k, m, h, b); olay.push({ tur: 'patla', i, h, b }); } supur(s); }
  function zincirle(s, olay, zin) {
    for (let i = 0; i < s.raf.length; i++) { // en eski makara önce
      const b = s.raf[i], h = dokuMakara(s, b); if (!h.length) continue;
      zin.add(b.id); olay.push({ tur: 'devam', id: b.id, r: b.r, h, n: b.n, zin: zin.size }); patlat(s, null, olay); i = -1;
    }
    if (s.a.kedi && !s.kedi && s.dokunan >= s.a.kedi && s.dokunan < N && s.raf.length < s.yer) { s.kedi = 1; olay.push({ tur: 'kedi' }); }
  }
  const mekikVer = s => { if (s.tam >= 3 && !s.mek) { s.tam = 0; s.mek = 1; return 1; } return 0; };
  // Kedi kilimin yarısından sonra gelir ve kalkmaz; raf doluysa boş yer bekler
  const yerSay = s => s.yer - s.kedi;
  const es = (s, k) => { const m = s.yig[k]?.[0]; return m?.bag ? s.yig.findIndex((y, i) => i !== k && y[0]?.bag === m.bag) : -1; };
  function yolla(s, k) { // durumu değiştirir; sığmazsa null
    const m0 = s.yig[k]?.[0]; if (!m0) return null;
    const e = es(s, k); if (m0.bag && e < 0) return null;
    const olay = [], zin = new Set(); s.hamle++; // zincir: bu hamlede raftan devam eden farklı makara sayısı
    const esId = e >= 0 ? s.yig[e][0].id : 0;
    for (const q of m0.bag ? [k, e] : [k]) {
      if (q === e && s.yig[q][0]?.id !== esId) continue; // ilk makaranın patlattığı boncuk eşin ipini bitirdiyse eş kalkmıştır
      const m = { r: s.yig[q][0].r, n: s.yig[q][0].n, id: s.yig[q][0].id }; s.yig[q].shift();
      const h = dokuMakara(s, m), o = { tur: 'yolla', k: q, id: m.id, r: m.r, h, n: m.n }; olay.push(o);
      if (!m.n && s.a.tam) { s.tam++; s.tamlar++; o.tam = Math.min(3, s.tam); o.mek = mekikVer(s); }
      patlat(s, m, olay); if (m.n) { s.raf.push(m); olay.push({ tur: 'raf', id: m.id }); }
      zincirle(s, olay, zin);
      if (s.raf.length > yerSay(s)) return null;
      s.tepe = Math.max(s.tepe, s.raf.length);
    }
    s.zincir = Math.max(s.zincir, zin.size);
    return olay;
  }
  // Altın mekik: raftaki i. makarayı bitirir. Rengine en yakın sütuna gider, aradaki ilmekleri de bedava dokur
  function altin(s, i) {
    const m = s.raf[i]; if (!s.mek || !m) return null; s.mek = 0; mekikVer(s); s.raf.splice(i, 1); const h = [], b = {}, olay = [{ tur: 'altin', id: m.id, r: m.r, h, b, n: 0 }];
    while (m.n) {
      let en = 99, c = -1; for (let k = 0; k < W; k++) for (let r = s.y[k]; r < H; r++) if (s.d[r * W + k] === m.r) { if (r - s.y[k] < en) { en = r - s.y[k]; c = k; } break; }
      if (c < 0) break; while (en-- > 0) bedava(s, c, null, h, b); ilmekAt(s, s.y[c] * W + c, h); m.n--;
    }
    patlat(s, null, olay); const zin = new Set(); zincirle(s, olay, zin); s.zincir = Math.max(s.zincir, zin.size); return olay;
  }
  const kopya = s => ({ ...s, pat: [], y: s.y.slice(), yig: s.yig.map(y => y.slice()), raf: s.raf.map(m => ({ ...m })) });
  const olur = (s, k) => !!yolla(kopya(s), k);
  const bitti = s => s.dokunan === N ? 'kazandi' : (s.mek && s.raf.length) || s.yig.some((_, k) => olur(s, k)) ? null : 'kaybetti';
  // Yedek raf: bölümde bir kez bir yer açar
  function ekRaf(s) { if (!s.ek) return false; s.ek = 0; s.yer++; return true; }
  const yildiz = s => 1 + (s.tepe <= s.a.par + 1 && s.ek) + (s.tepe <= s.a.par && s.ek);

  // Son koşu: kalan az makaranın her sırası kazandırıyorsa bir sıra döner, yoksa null
  function sonKosu(s, en = 5) {
    if (s.dokunan === N || s.yig.flat().length > en) return null; let ilk = null;
    const gez = (t, yol) => { if (t.dokunan === N) { ilk = ilk || yol; return true; } let bir = false; for (let k = 0; k < t.yig.length; k++) { if (!t.yig[k].length || es(t, k) < 0 && t.yig[k][0].bag) continue; const u = kopya(t); if (!yolla(u, k) || !gez(u, [...yol, k])) return false; bir = true; } return bir; };
    return gez(s, []) ? ilk : null;
  }
  // Günün kilimi: aynı tarih herkese aynı kilimi verir. Liste bolum_uret.js'ten gelir, hepsi çözülür
  const gunNo = t => Math.round(Date.UTC(Math.floor(t / 10000), Math.floor(t / 100) % 100 - 1, t % 100) / 864e5);
  const gunluk = (B, tarih) => { const G = B.gunluk; return { ...G[gunNo(tarih) % G.length], tarih }; };

  const api = { gunluk, gunNo, altin, sonKosu, W, H, N, SIRA, PALET, desen, kur, yolla, olur, bitti, ekRaf, yildiz, kopya, es, yerSay, rast };
  if (typeof module !== 'undefined') module.exports = api; else root.Motor = api;
})(this);
