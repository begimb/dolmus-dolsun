// Simit Fırını oyun motoru: ekrandan bağımsız kurallar. Hem sayfa hem testler aynı dosyayı kullanır.
// Tepsi 8x8. Dolan sıra PISME hamle pişer, sonra ALMA hamle boyunca alınabilir; alınmazsa yanar ve KOMUR kadar kömür bırakır.
// Yan yana ya da kesişen dolu sıralar birlikte alınır: puan = hücre x 10 x sıra sayısı.
(function (root) {
  const N = 8, PISME = 2, ALMA = 3, KOMUR = 9;
  // [hücreler, ağırlık, ürün rengi]
  const SEKIL = [
    [[[0, 0]], 2, 1], [[[0, 0], [0, 1]], 4, 2], [[[0, 0], [1, 0]], 4, 2],
    [[[0, 0], [0, 1], [0, 2]], 6, 3], [[[0, 0], [1, 0], [2, 0]], 6, 3],
    [[[0, 0], [0, 1], [0, 2], [0, 3]], 5, 4], [[[0, 0], [1, 0], [2, 0], [3, 0]], 5, 4],
    [[[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]], 2, 5], [[[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], 2, 5],
    [[[0, 0], [0, 1], [1, 0], [1, 1]], 6, 1], [[[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]], 3, 5], [[[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [2, 1]], 3, 5],
    [[[0, 0], [1, 0], [1, 1]], 4, 2], [[[0, 0], [0, 1], [1, 0]], 4, 2], [[[0, 0], [0, 1], [1, 1]], 4, 2], [[[0, 1], [1, 0], [1, 1]], 4, 2],
    [[[0, 0], [1, 0], [2, 0], [2, 1]], 3, 3], [[[0, 1], [1, 1], [2, 0], [2, 1]], 3, 3], [[[0, 0], [0, 1], [0, 2], [1, 0]], 3, 3], [[[0, 0], [1, 0], [1, 1], [1, 2]], 3, 3],
    [[[0, 0], [0, 1], [0, 2], [1, 1]], 3, 4], [[[0, 1], [1, 0], [1, 1], [1, 2]], 3, 4], [[[0, 1], [0, 2], [1, 0], [1, 1]], 2, 1], [[[0, 0], [0, 1], [1, 1], [1, 2]], 2, 1]
  ];
  const rast = s => { s.tohum = (s.tohum + 0x6D2B79F5) | 0; let t = Math.imul(s.tohum ^ s.tohum >>> 15, 1 | s.tohum); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const huc = id => Array.from({ length: N }, (_, i) => id < N ? id * N + i : i * N + id - N); // 0-7 satır, 8-15 sütun
  const komsu = (a, b) => (a < N) !== (b < N) || Math.abs(a - b) === 1;

  function sigar(s, p, r, c) { return SEKIL[p][0].every(([y, x]) => { const Y = r + y, X = c + x; return Y >= 0 && X >= 0 && Y < N && X < N && !s.t[Y * N + X]; }); }
  function yerler(s, p) { const o = []; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (sigar(s, p, r, c)) o.push([r, c]); return o; }
  function sec(s, liste) { let top = 0; for (const i of liste) top += SEKIL[i][1]; let k = rast(s) * top; for (const i of liste) if ((k -= SEKIL[i][1]) < 0) return i; return liste[0]; }
  function dagit(s) {
    const hepsi = SEKIL.map((_, i) => i);
    s.el = [0, 1, 2].map(() => sec(s, hepsi));
    if (!s.el.some(p => yerler(s, p).length)) { const u = hepsi.filter(p => yerler(s, p).length); if (u.length) s.el[Math.floor(rast(s) * 3)] = sec(s, u); }
  }

  // Gün ayarı: her 5. gün yoğun, ertesi gün rahat. gun=0 sonsuz mod.
  function gunAyar(g) {
    if (!g) return { hedef: Infinity, komur: 0, zor: false };
    const zor = g % 5 === 0, nefes = g > 5 && g % 5 === 1;
    let h = 400 + 200 * Math.min(g - 1, 12) + 60 * Math.max(0, g - 13);
    if (zor) h *= 1.35; if (nefes) h *= .7;
    return { hedef: Math.round(h / 50) * 50, komur: g < 3 ? 0 : Math.min(8, Math.floor(g / 2) + (zor ? 2 : 0) - (nefes ? 2 : 0)), zor };
  }
  function yeni(gun, tohum) {
    const a = gunAyar(gun), s = { t: Array(N * N).fill(0), pis: {}, el: [], tohum: tohum | 0, puan: 0, hamle: 0, gun, hedef: a.hedef, zor: a.zor, zincir: 0, sira: 0, yanan: 0, usta: 1 };
    for (let k = 0; k < a.komur;) { const i = Math.floor(rast(s) * N * N); if (!s.t[i]) { s.t[i] = KOMUR; k++; } }
    if (gun === 1) { // öğretici: ilk parça tam boşluğa oturur
      [0, 1, 2, 6, 7].forEach((c, i) => s.t[4 * N + c] = [3, 3, 3, 2, 2][i]);
      [0, 1, 5, 6, 7].forEach((c, i) => s.t[5 * N + c] = [2, 2, 3, 3, 3][i]);
      s.el = [3, 3, 9];
    } else dagit(s);
    return s;
  }
  const durum = t => t < PISME ? 'pisiyor' : 'hazir';
  const kalan = t => t < PISME ? PISME - t : PISME + ALMA - t;

  function ilerlet(s, olay) {
    for (const id of Object.keys(s.pis)) if (++s.pis[id] >= PISME + ALMA) {
      const h = huc(+id), kom = [1, 4, 6]; delete s.pis[id]; s.yanan++;
      h.forEach((i, k) => s.t[i] = kom.includes(k) ? KOMUR : 0);
      olay.push({ tur: 'yandi', id: +id, h });
      for (const d of Object.keys(s.pis)) if (huc(+d).some(i => !s.t[i])) delete s.pis[d];
    } else if (s.pis[id] === PISME) olay.push({ tur: 'hazir', id: +id });
  }
  function doluBul(s, olay) { for (let id = 0; id < 2 * N; id++) if (!(id in s.pis) && huc(id).every(i => s.t[i])) { s.pis[id] = 0; olay.push({ tur: 'doldu', id }); } }
  // Hiçbir parça sığmıyor ama fırında sıra varsa beklenir: pişen sıra kendiliğinden hazır olur, oyuncu haksız yere kaybetmez.
  function bekle(s, olay) {
    while (!s.el.some(p => p != null && yerler(s, p).length) && Object.keys(s.pis).length && !Object.values(s.pis).some(t => t >= PISME)) { olay.push({ tur: 'bekle' }); ilerlet(s, olay); }
  }
  function koy(s, k, r, c) {
    const p = s.el[k]; if (p == null || !sigar(s, p, r, c)) return null;
    const olay = [], [h, , renk] = SEKIL[p];
    h.forEach(([y, x]) => s.t[(r + y) * N + c + x] = renk);
    s.el[k] = null; s.hamle++; s.puan += h.length;
    ilerlet(s, olay); doluBul(s, olay);
    if (s.el.every(x => x == null)) { dagit(s); olay.push({ tur: 'dagit' }); }
    bekle(s, olay);
    return olay;
  }
  function grup(s, id) {
    const g = new Set([id]), q = [id], hep = Object.keys(s.pis).map(Number);
    while (q.length) { const a = q.pop(); for (const b of hep) if (!g.has(b) && komsu(a, b)) { g.add(b); q.push(b); } }
    return [...g];
  }
  function al(s, id) {
    if (!(id in s.pis) || s.pis[id] < PISME) return null;
    const g = grup(s, id), h = [...new Set(g.flatMap(huc))], puan = h.length * 10 * g.length;
    g.forEach(i => delete s.pis[i]);
    const renk = h.map(i => s.t[i]); h.forEach(i => s.t[i] = 0);
    s.puan += puan; s.sira += g.length; s.zincir = Math.max(s.zincir, g.length);
    const olay = [{ tur: 'alindi', g, h, renk, puan, kat: g.length }];
    bekle(s, olay);
    return olay;
  }
  const bitti = s => s.puan >= s.hedef ? 'kazandi' : !Object.keys(s.pis).length && !s.el.some(p => p != null && yerler(s, p).length) ? 'kaybetti' : null;
  const yildiz = s => 1 + (s.zincir >= 2) + (s.zincir >= 3);
  // Günde bir kez: kömürler ve en dolu 3 satır temizlenir, yeni parçalar gelir.
  function usta(s) {
    if (!s.usta) return null; s.usta = 0;
    const dolu = [...Array(N).keys()].sort((a, b) => huc(b).filter(i => s.t[i]).length - huc(a).filter(i => s.t[i]).length).slice(0, 3);
    const h = [...new Set([...dolu.flatMap(huc), ...s.t.keys()].filter((i, k) => s.t[i] && (k < 3 * N || s.t[i] === KOMUR)))];
    h.forEach(i => s.t[i] = 0); s.pis = {}; dagit(s);
    return h;
  }
  const api = { N, PISME, ALMA, KOMUR, SEKIL, huc, sigar, yerler, gunAyar, yeni, koy, al, grup, bitti, yildiz, usta, durum, kalan };
  if (typeof module !== 'undefined') module.exports = api; else root.Motor = api;
})(this);
