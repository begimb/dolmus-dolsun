// Kilim oyun motoru: ekrandan bağımsız kurallar. Hem sayfa hem testler aynı dosyayı kullanır.
// Desen W x H ilmek, 0. sıra en alttadır. Bir ilmek ancak altındaki dokunmuşsa dokunur.
// Oyuncu öndeki makaralardan birini tezgâha yollar. Makara kendi rengindeki açık ilmekleri dokur; ipi kalırsa rafa çıkar.
// Raftaki makara, sırası gelince kendiliğinden dokumaya devam eder (zincir). Rafta yer kalmaz ve hiçbir makara yollanamazsa ip karışır.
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
  function desen(ad, palet, kenar) {
    const [z, a, b, c, k] = PALET[palet], R = { '.': z, z, a, b, c, k }, d = Array(N);
    for (let r = 0; r < H; r++) for (let s = 0; s < W; s++) {
      const ust = H - 1 - r, x = Math.abs(s - 6); let h;
      if (!r || !s || r === H - 1 || s === W - 1) h = KENAR[kenar](Math.min(ust, r), Math.min(s, W - 1 - s));
      else h = ELLE[ad] ? ELLE[ad][ust - 1][5 - x] : FORMUL[ad](x, ust - 7);
      d[r * W + s] = R[h];
    }
    return d;
  }

  // ---- Bölüm kurma ----
  const kar = (s, l) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rast(s) * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  // a: { ad, palet, kenar, yigin, raf, boy: [en az, en çok], kapali, bag, kedi }
  function kur(a, tohum) {
    const s = { v: 1, a, tohum: tohum | 0, d: desen(a.ad, a.palet, a.kenar), y: Array(W).fill(0), yig: [], raf: [], yer: a.raf, kedi: a.kedi || 0, hamle: 0, dokunan: 0, zincir: 0, tepe: 0, geri: 1, ek: 1, no: 0 };
    const say = {}, l = []; s.d.forEach(r => say[r] = (say[r] || 0) + 1);
    for (const r in say) { let k = say[r]; const [en, cok] = a.boy, p = Math.max(1, Math.round(k / (en + rast(s) * (cok - en)))); for (let i = p; i > 0; i--) { const n = i === 1 ? k : Math.max(3, Math.round(k / i + (rast(s) - .5) * 6)); l.push({ r: +r, n, id: ++s.no }); k -= n; } }
    kar(s, l); s.yig = Array.from({ length: a.yigin }, () => []);
    l.forEach((m, i) => s.yig[i % a.yigin].push(m));
    for (let i = 0; i < (a.kapali || 0); i++) { const y = s.yig[Math.floor(rast(s) * a.yigin)], m = y[1 + Math.floor(rast(s) * (y.length - 1))]; if (m) m.kap = 1; }
    for (let i = 0; i < (a.bag || 0); i++) { const k = Math.floor(rast(s) * (a.yigin - 1)), e = 1 + Math.floor(rast(s) * 3), p = s.yig[k][e], q = s.yig[k + 1][e]; if (p && q && !p.bag && !q.bag) p.bag = q.bag = i + 1; }
    return s;
  }

  // ---- Kurallar ----
  // Mekik soldan sağa, sonra sağdan sola gider; geçtiği her sütunda sıradaki ilmek kendi rengindeyse bir ilmek dokur.
  function dokuMakara(s, m) {
    const h = []; let bos = 0, yon = 1;
    while (m.n && bos < 2) { let v = 0; for (let i = 0; i < W && m.n; i++) { const c = yon > 0 ? i : W - 1 - i, r = s.y[c]; if (r < H && s.d[r * W + c] === m.r) { s.y[c]++; m.n--; h.push(r * W + c); v++; } } yon = -yon; bos = v ? 0 : bos + 1; }
    s.dokunan += h.length; return h;
  }
  const yerSay = s => s.yer - (s.kedi && s.dokunan < s.kedi ? 1 : 0);
  const es = (s, k) => { const m = s.yig[k]?.[0]; return m?.bag ? s.yig.findIndex((y, i) => i !== k && y[0]?.bag === m.bag) : -1; };
  function yolla(s, k) { // durumu değiştirir; sığmazsa null
    const m0 = s.yig[k]?.[0]; if (!m0) return null;
    const e = es(s, k); if (m0.bag && e < 0) return null;
    const olay = [], zin = new Set(); s.hamle++; // zincir: bu hamlede raftan devam eden farklı makara sayısı
    for (const q of m0.bag ? [k, e] : [k]) {
      const m = { r: s.yig[q][0].r, n: s.yig[q][0].n, id: s.yig[q][0].id }; s.yig[q].shift();
      const h = dokuMakara(s, m); olay.push({ tur: 'yolla', k: q, id: m.id, r: m.r, h, n: m.n });
      if (m.n) { s.raf.push(m); olay.push({ tur: 'raf', id: m.id }); }
      for (let i = 0; i < s.raf.length; i++) { // en eski makara önce
        const b = s.raf[i], h2 = dokuMakara(s, b); if (!h2.length) continue;
        zin.add(b.id); olay.push({ tur: 'devam', id: b.id, r: b.r, h: h2, n: b.n, zin: zin.size });
        if (!b.n) s.raf.splice(i, 1); i = -1;
      }
      if (s.raf.length > yerSay(s)) return null;
      s.tepe = Math.max(s.tepe, s.raf.length);
    }
    s.zincir = Math.max(s.zincir, zin.size);
    return olay;
  }
  const kopya = s => ({ ...s, y: s.y.slice(), yig: s.yig.map(y => y.slice()), raf: s.raf.map(m => ({ ...m })) });
  const olur = (s, k) => !!yolla(kopya(s), k);
  const bitti = s => s.dokunan === N ? 'kazandi' : s.yig.some((_, k) => olur(s, k)) ? null : 'kaybetti';
  // Yedek raf: bölümde bir kez bir yer açar
  function ekRaf(s) { if (!s.ek) return false; s.ek = 0; s.yer++; return true; }
  const yildiz = s => 1 + (s.tepe <= s.a.par + 1 && s.ek) + (s.tepe <= s.a.par && s.ek);

  // Günün kilimi: aynı tarih herkese aynı kilimi verir
  function gunluk(B, tarih) { const { ilk, zor, kedi, ...a } = B[14 + Math.floor(rast({ tohum: tarih }) * 24)]; return { ...a, raf: 5, yigin: 4, par: 3, t: tarih }; }

  const api = { gunluk, W, H, N, SIRA, PALET, desen, kur, yolla, olur, bitti, ekRaf, yildiz, kopya, es, yerSay, rast };
  if (typeof module !== 'undefined') module.exports = api; else root.Motor = api;
})(this);
