// Dükkân kuralları: akçe kazanma, güçler, karakterler, atölye görünümleri. Ekrandan bağımsızdır, testler de bunu kullanır. Gerçek para yoktur.
(function (root) {
  // Güçler: bölüm içinde harcanır. f = fiyat (akçe)
  const GUC = { geri: 30, sure: 40, raf: 60, mekik: 80 };
  // Karakterler: seçilen kişi dokur, ötekiler yarışlarda rakip olur
  const KISI = { elif: 0, zeynep: 300, hasan: 450, ayse: 600, tekir: 800, kemal: 1100 };
  const TEMA = { turkuaz: 0, gunbatimi: 400, zeytin: 600, gece: 900 };
  const HEDIYE = 30, YER_EN = 6;
  // Yeni oyuncunun kesesi. Dükkândan önce oynamış olana bitirdiği her bölüm için 40 akçe yazılır
  const bas = y => ({ ak: 100 + 40 * Object.keys(y || {}).length, guc: { geri: 1, sure: 1, raf: 1, mekik: 1 }, kisi: 'elif', kisiler: ['elif'], tema: 'turkuaz', temalar: ['turkuaz'], hed: 0 });
  const harca = (K, f) => K.ak < f ? false : (K.ak -= f, true);
  const gucAl = (K, g) => harca(K, GUC[g]) && !!++K.guc[g];
  // Alınmışsa seçer, alınmamışsa alıp seçer
  const sec = (K, tur, ad) => { const l = K[tur === 'kisi' ? 'kisiler' : 'temalar']; if (!l.includes(ad)) { if (!harca(K, (tur === 'kisi' ? KISI : TEMA)[ad])) return false; l.push(ad); } K[tur] = ad; return true; };
  const hediye = (K, gun) => K.hed === gun ? 0 : (K.hed = gun, K.ak += HEDIYE, HEDIYE);
  // Bölüm sonu akçesi. ilk: ilk kez bitti; eski: önceki en iyi yıldız. Tekrar oynanan bölüm yalnız yeni yıldızı ve küçük bir payı öder
  function odul({ gunluk, ilk, y, eski = 0, kal = 0, sn = 0, tamlar = 0, yaris, kisi }) {
    const p = gunluk ? { bolum: 50 } : { bolum: ilk ? 20 : 5, yildiz: 10 * Math.max(0, y - eski) };
    if (sn && (ilk || gunluk)) p.sure = Math.min(20, Math.floor(kal / 1000 / 2));
    if (ilk || gunluk) p.tam = 2 * Math.min(5, tamlar);
    if (yaris && ilk) p.yaris = 20;
    if (kisi === 'zeynep') p.kisi = Math.ceil(Object.values(p).reduce((a, b) => a + b, 0) / 2);
    return { p, top: Object.values(p).reduce((a, b) => a + b, 0) };
  }
  // Süre: 4. bölümden itibaren her bölümde. Bölümün kendi süresi varsa dardır, yoksa makara başına 3,6 saniyelik rahat süre
  const sure = (n, a, makara) => a.sn || (n > 3 ? Math.round(makara * 3.6 / 5) * 5 : 0);
  // Yarış: dar süreli ve zor bölümler
  const yaris = (n, a) => n > 3 && !!(a.sn || a.zor);
  const rakip = (n, kisi) => { const l = Object.keys(KISI).filter(k => k !== kisi); return l[Math.floor(n * 7 / 5) % l.length]; };
  // Karakter gücünü ve süreyi kurulmuş bölüme işler
  function hazirla(s, n, kisi) {
    s.kisi = kisi; const sn = sure(n, s.a, s.no); if (yaris(n, s.a)) s.rak = rakip(n, kisi);
    if (sn || kisi === 'tekir') s.a = { ...s.a }; if (sn) s.a.sn = sn + (kisi === 'hasan' ? 8 : 0); if (kisi === 'tekir') delete s.a.kedi;
    if (kisi === 'ayse') s.geri = 3; if (kisi === 'kemal' && s.a.tam) s.tam = 1; s.kal = (s.a.sn || 0) * 1000; return s;
  }
  const tamSn = s => s.kisi === 'elif' ? 3 : 2;
  // Bir güç bu durumda işe yarar mı. geri'yi ekran bilir (önceki hamle)
  const yarar = (s, g) => g === 'sure' ? !!s.a.sn && s.kal > 0 : g === 'raf' ? s.yer < YER_EN : g === 'mekik' ? !!s.a.tam && !s.mek : true;
  const uygula = (s, g) => { if (g === 'sure') s.kal += 15000; if (g === 'raf') s.yer++; if (g === 'mekik') s.mek = 1; };
  // Ödüllü reklam (yalnız uygulamada, oyuncu isterse). Ödül oynayarak kazanılanla aynı ölçüdedir; satın alma yoktur.
  // ilk: öğretici bölümlerde (ilk 3) teklif yok. akce: dükkân videosu, en ucuz güçten biraz fazla. enAz: bundan küçük bölüm ödülü ikiye katlanmaz
  // gun: yer başına günlük sınır (kat: bölüm sonu 2 kat akçe, devam: kaybedince sürdür, dukkan: video izle akçe kazan)
  const REKLAM = { ilk: 3, akce: 40, enAz: 20, gun: { kat: 4, devam: 4, dukkan: 3 } };
  const rkGun = (K, gun) => K.rk && K.rk.g === gun ? K.rk : (K.rk = { g: gun, kat: 0, devam: 0, dukkan: 0 });
  const reklamKalan = (K, yer, gun) => Math.max(0, REKLAM.gun[yer] - (rkGun(K, gun)[yer] || 0));
  // no: oynanan bölüm (günün kiliminde 0, dükkânda verilmez; o zaman oyuncunun vardığı bölüme bakılır)
  const reklamOlur = (K, yer, gun, no) => (no || K.b) > REKLAM.ilk && reklamKalan(K, yer, gun) > 0;
  const rkSay = (K, yer, gun) => { rkGun(K, gun)[yer]++; };
  function reklamAkce(K, gun) { if (!reklamOlur(K, 'dukkan', gun)) return 0; rkSay(K, 'dukkan', gun); K.ak += REKLAM.akce; return REKLAM.akce; }
  // 2 kat akçe: bölümün kazandırdığı kadar daha, bölüm başına bir kez
  const katOlur = (K, s, gun, no) => !!s.od && !s.od.kat && s.od.top >= REKLAM.enAz && reklamOlur(K, 'kat', gun, no);
  function reklamKat(K, s, gun, no) { if (!katOlur(K, s, gun, no)) return 0; rkSay(K, 'kat', gun); s.od.kat = s.od.top; K.ak += s.od.top; return s.od.top; }
  // Videoyla devam: güçle aynı etki (rafta bir yer ya da 15 saniye), bölüm başına bir kez, bölümün bedava hakkı (ek) bittikten sonra.
  // bitti (Motor.bitti) verilirse ödülün oyunu gerçekten sürdüreceğine bakılır: kurtarmayacaksa teklif edilmez, reklam boşa izletilmez
  const surer = (s, sureBitti, bitti) => !bitti || bitti(sureBitti ? s : { ...s, yer: s.yer + 1 }) !== 'kaybetti';
  const devamOlur = (K, s, gun, no, sureBitti, bitti) => !s.ek && !s.rk && (!!sureBitti || s.yer < YER_EN) && surer(s, sureBitti, bitti) && reklamOlur(K, 'devam', gun, no);
  function reklamDevam(K, s, gun, no, sureBitti, bitti) { if (!devamOlur(K, s, gun, no, sureBitti, bitti)) return false; rkSay(K, 'devam', gun); s.rk = 1; if (sureBitti) s.kal = 15000; else s.yer++; return true; }
  const api = { GUC, KISI, TEMA, HEDIYE, REKLAM, bas, gucAl, sec, hediye, harca, odul, sure, yaris, rakip, hazirla, tamSn, yarar, uygula, reklamKalan, reklamOlur, reklamAkce, katOlur, reklamKat, devamOlur, reklamDevam };
  if (typeof module !== 'undefined') module.exports = api; else root.Dukkan = api;
})(this);
