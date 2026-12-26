// Dükkân kuralları: akçe kazanma, güçler, karakterler, atölye görünümleri. Ekrandan bağımsızdır, testler de bunu kullanır. Gerçek para yoktur.
(function (root) {
  // Güçler: bölüm içinde harcanır. f = fiyat (akçe)
  const GUC = { geri: 30, sure: 40, raf: 60, mekik: 80 };
  // Karakterler: seçilen kişi dokur, ötekiler yarışlarda rakip olur (Püskül hariç: o hep senin yanındadır)
  const KISI = { elif: 0, zeynep: 300, hasan: 450, defne: 500, ayse: 600, mert: 700, tekir: 800, nazli: 950, kemal: 1100, efe: 1400, karabas: 1800, pamuk: 2400 };
  const TEMA = { turkuaz: 0, gunbatimi: 400, zeytin: 600, gece: 900 };
  const YER_EN = 6;
  // Günlük hediye: yedi basamak, gün kaçırınca başa dönmez. Yedinci günden sonra yeniden başlar
  const HEDIYE = [{ ak: 30 }, { ak: 40 }, { ak: 50, guc: 'geri' }, { ak: 60 }, { ak: 80, guc: 'sure' }, { ak: 100 }, { ak: 200, guc: 'mekik' }];
  // Kilim sandığı: her beş kilimde bir. Her ikinci sandık büyüktür; bazılarından dokumacı ya da atölye çıkar
  const SANDIK = 5, OZEL = { 2: ['kisi', 'defne'], 4: ['tema', 'gunbatimi'], 6: ['kisi', 'karabas'], 8: ['tema', 'zeytin'] }, YERINE = 250, HAFTA = 300;
  // Yeni oyuncunun kesesi. Dükkândan önce oynamış olana bitirdiği her bölüm için 40 akçe yazılır
  const bas = y => ({ ak: 100 + 40 * Object.keys(y || {}).length, guc: { geri: 1, sure: 1, raf: 1, mekik: 1 }, kisi: 'elif', kisiler: ['elif'], tema: 'turkuaz', temalar: ['turkuaz'], hed: 0 });
  const harca = (K, f) => K.ak < f ? false : (K.ak -= f, true);
  const gucAl = (K, g) => harca(K, GUC[g]) && !!++K.guc[g];
  // Alınmışsa seçer, alınmamışsa alıp seçer
  const sec = (K, tur, ad) => { const l = K[tur === 'kisi' ? 'kisiler' : 'temalar']; if (!l.includes(ad)) { if (!harca(K, (tur === 'kisi' ? KISI : TEMA)[ad])) return false; l.push(ad); } K[tur] = ad; return true; };
  // Sıradaki hediye: Defne akçeyi ikiye katlar
  const hediyeN = K => { const h = HEDIYE[(K.hs || 0) % 7]; return { ...h, ak: h.ak * (K.kisi === 'defne' ? 2 : 1) }; };
  const hediye = (K, gun) => { if (K.hed === gun) return null; const h = hediyeN(K); K.hed = gun; K.hs = (K.hs || 0) + 1; K.ak += h.ak; if (h.guc) K.guc[h.guc]++; return h; };
  // Açılmayı bekleyen sandık sayısı ve sıradakine kadar biten kilim
  const sandikVar = K => Math.max(0, Math.floor((K.b - 1) / SANDIK) - (K.san || 0)), sandikDolu = K => sandikVar(K) ? SANDIK : (K.b - 1) % SANDIK;
  function sandikAc(K) {
    if (!sandikVar(K)) return null; const n = K.san = (K.san || 0) + 1, buyuk = n % 2 === 0, g = Object.keys(GUC), o = { n, buyuk, ak: (buyuk ? 200 : 100) + 10 * Math.min(n, 10), guc: [] };
    for (let i = 0; i < (buyuk ? 2 : 1) + (K.kisi === 'karabas' ? 1 : 0); i++) o.guc.push(g[(n + i) % g.length]);
    if (OZEL[n]) { const [tur, ad] = OZEL[n], l = K[tur === 'kisi' ? 'kisiler' : 'temalar']; if (l.includes(ad)) o.ak += YERINE; else { l.push(ad); o[tur] = ad; } }
    K.ak += o.ak; o.guc.forEach(k => K.guc[k]++); return o;
  }
  // Haftanın yedi parçası bitince: akçe ve her güçten bir tane
  const haftaOdul = K => { K.ak += HAFTA; for (const k in GUC) K.guc[k]++; return HAFTA; };
  // Bölüm sonu akçesi. ilk: ilk kez bitti; eski: önceki en iyi yıldız. Tekrar oynanan bölüm yalnız yeni yıldızı ve küçük bir payı öder
  function odul({ gunluk, ilk, y, eski = 0, kal = 0, sn = 0, tamlar = 0, yaris, kisi }) {
    const p = gunluk ? { bolum: 75 } : { bolum: ilk ? 30 : 5, yildiz: (kisi === 'nazli' ? 15 : 10) * Math.max(0, y - eski) };
    if (sn && (ilk || gunluk)) p.sure = Math.min(20, Math.floor(kal / 1000 / 2));
    if (ilk || gunluk) p.tam = 2 * Math.min(5, tamlar);
    if (yaris && ilk) p.yaris = kisi === 'efe' ? 60 : 20;
    if (kisi === 'zeynep') p.kisi = Math.ceil(Object.values(p).reduce((a, b) => a + b, 0) / 2);
    return { p, top: Object.values(p).reduce((a, b) => a + b, 0) };
  }
  // Süre: 4. bölümden itibaren her bölümde. Bölümün kendi süresi varsa dardır, yoksa makara başına 2,8 saniyeden başlar, bölümler ilerledikçe 2,2'ye iner.
  // Saat yalnız düşünürken işler, dokuma canlandırmasında durur
  const makSn = n => n < 11 ? 2.8 : n < 21 ? 2.5 : 2.2, sure = (n, a, makara) => a.sn || (n > 3 ? Math.round(makara * makSn(n) / 5) * 5 : 0);
  // Yarış: dar süreli ve zor bölümler
  const yaris = (n, a) => n > 3 && !!(a.sn || a.zor);
  const rakip = (n, kisi) => { const l = Object.keys(KISI).filter(k => k !== kisi && k !== 'tekir'); return l[Math.floor(n * 7 / 5) % l.length]; };
  // Karakter gücünü ve süreyi kurulmuş bölüme işler
  function hazirla(s, n, kisi) {
    s.kisi = kisi; const sn = sure(n, s.a, s.no); if (yaris(n, s.a)) s.rak = rakip(n, kisi);
    if (sn || kisi === 'tekir') s.a = { ...s.a }; if (sn) s.a.sn = sn + (kisi === 'hasan' ? 8 : 0); if (kisi === 'tekir') delete s.a.kedi;
    if (kisi === 'pamuk') s.yer = Math.min(YER_EN, s.yer + 1); if (kisi === 'ayse') s.geri = 3; if (kisi === 'kemal' && s.a.tam) s.tam = 1; s.kal = (s.a.sn || 0) * 1000; return s;
  }
  // Kaybedince devam: ilk on bölümde ve haftanın kiliminde ilki bedava, sonra güçle ya da akçeyle. Raf en çok YER_EN yere büyür
  const devamBedava = (s, n) => !!s.ek && n <= 10, devamOlur = (s, g) => g !== 'raf' || s.yer < YER_EN;
  // Mert: süre bitince bir kez 10 saniye daha
  const sonSans = s => s.kisi === 'mert' && !s.sans ? (s.sans = 1, s.kal = 10000) : 0;
  const tamSn = s => s.kisi === 'elif' ? 3 : 2;
  // Bir güç bu durumda işe yarar mı. geri'yi ekran bilir (önceki hamle)
  const yarar = (s, g) => g === 'sure' ? !!s.a.sn && s.kal > 0 : g === 'raf' ? s.yer < YER_EN : g === 'mekik' ? !!s.a.tam && !s.mek : true;
  const uygula = (s, g) => { if (g === 'sure') s.kal += 15000; if (g === 'raf') s.yer++; if (g === 'mekik') s.mek = 1; };
  const api = { GUC, KISI, TEMA, HEDIYE, SANDIK, OZEL, HAFTA, bas, gucAl, sec, hediye, hediyeN, sandikVar, sandikDolu, sandikAc, haftaOdul, sonSans, harca, odul, sure, makSn, yaris, rakip, hazirla, tamSn, yarar, uygula, devamBedava, devamOlur };
  if (typeof module !== 'undefined') module.exports = api; else root.Dukkan = api;
})(this);
