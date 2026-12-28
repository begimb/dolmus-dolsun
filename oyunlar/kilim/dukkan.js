// Dükkân kuralları: akçe kazanma, güçler, karakterler, atölye görünümleri. Ekrandan bağımsızdır, testler de bunu kullanır. Gerçek para yoktur.
(function (root) {
  // Güçler: bölüm içinde harcanır. f = fiyat (akçe)
  const GUC = { geri: 30, sure: 40, raf: 60, mekik: 80 };
  // Karakterler: seçilen kişi dokur, ötekiler yarışlarda rakip olur (Püskül hariç: o hep senin yanındadır)
  const KISI = { elif: 0, zeynep: 300, hasan: 450, defne: 500, ayse: 600, mert: 700, tekir: 800, nazli: 950, kemal: 1100, efe: 1400, karabas: 1800, pamuk: 2400, bade: 350, damla: 550, sude: 650, tugce: 750, hulya: 900, ibrahim: 1000, huseyin: 1200, can: 1300, tevfik: 1500, erden: 1700 };
  // Püskül'ün görünümleri. Taç satılmaz: usta yolunun son ödülüdür
  const KEDI = { takke: 0, bere: 400, cicek: 700, duman: 1000, smokin: 1400, tac: Infinity }, kediYol = (k, f) => `g/${k && k !== 'takke' ? k + '-' : ''}${f}.webp`;
  // Güç paketleri: tek tek almaktan ucuz
  const PAKET = { sepet: { f: 150, guc: { geri: 1, sure: 1, raf: 1, mekik: 1 } }, yaris: { f: 190, guc: { sure: 3, mekik: 2 } }, usta: { f: 420, guc: { geri: 3, sure: 3, raf: 3, mekik: 3 } } };
  const TEMA = { turkuaz: 0, gunbatimi: 400, zeytin: 600, gece: 900 };
  const YER_EN = 6;
  // Günlük hediye: yedi basamak, gün kaçırınca başa dönmez. Yedinci günden sonra yeniden başlar
  const HEDIYE = [{ ak: 30 }, { ak: 40 }, { ak: 50, guc: 'geri' }, { ak: 60 }, { ak: 80, guc: 'sure' }, { ak: 100 }, { ak: 200, guc: 'mekik' }];
  // Kilim sandığı: her beş kilimde bir. Her ikinci sandık büyüktür; bazılarından dokumacı ya da atölye çıkar
  const SANDIK = 5, OZEL = { 2: ['kisi', 'defne'], 4: ['tema', 'gunbatimi'], 6: ['kisi', 'karabas'], 8: ['tema', 'zeytin'] }, YERINE = 250, HAFTA = 300;
  // Yeni oyuncunun kesesi. Dükkândan önce oynamış olana bitirdiği her bölüm için 40 akçe yazılır
  const bas = y => ({ ak: 100 + 40 * Object.keys(y || {}).length, guc: { geri: 1, sure: 1, raf: 1, mekik: 1 }, kisi: 'elif', kisiler: ['elif'], tema: 'turkuaz', temalar: ['turkuaz'], kedi: 'takke', kediler: ['takke'], hed: 0 });
  // Eski kayıtta olmayan alanlar
  const tamamla = K => { K.kediler = (K.kediler || []).filter(k => k in KEDI && k !== 'takke'); K.kediler.unshift('takke'); if (!K.kediler.includes(K.kedi)) K.kedi = 'takke'; if (!K.y || typeof K.y !== 'object') K.y = {}; K.es = ESYA.map(e => e[0]).filter(a => (Array.isArray(K.es) ? K.es : []).includes(a)); if (!K.bil || typeof K.bil !== 'object') delete K.bil; return K; };
  // Atölye eşyaları: toplanan yıldızla açılır, dokununca odaya konur ve akçe verir
  const ESYA = [['hali', 6], ['saksi', 14], ['raf', 24], ['lamba', 36], ['pencere', 50], ['semaver', 66], ['sedir', 84], ['cikrik', 104]], ESYA_AK = 25;
  const yildiz = K => Object.values(K.y || {}).reduce((t, v) => t + Math.min(3, Math.max(0, Math.floor(+v) || 0)), 0);
  const esyalar = K => { const y = yildiz(K), e = K.es || []; return ESYA.map(([ad, n]) => ({ ad, n, var: e.includes(ad), hazir: !e.includes(ad) && y >= n })); };
  const esyaSira = K => esyalar(K).find(e => !e.var) || null;
  const esyaKoy = (K, ad) => { if (!esyalar(K).find(e => e.ad === ad)?.hazir) return null; (K.es = K.es || []).push(ad); K.ak += ESYA_AK; return { ad, ak: ESYA_AK }; };
  // Geri çağırma bildirimleri: yarın akşam hediye ve görevler, 3. ve 7. gün birer hatırlatma. Hep 19:00, günde en çok bir. Oyun her açılışta yeniden planlar
  const BILDIRIM = [[1, 'hediye'], [3, 'ozlem'], [7, 'usta']];
  const bildirimPlan = (K, simdi) => { if (K.bil?.ac !== true) return []; const d = new Date(simdi); return BILDIRIM.map(([g, tur], i) => ({ id: 7101 + i, tur, at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + g, 19).getTime() })); };
  // İzin ilk üç bölümden sonra sorulur; "şimdi değil" diyene 7 gün sonra bir kez daha. gun: gün numarası
  const bildirimSor = (K, gun) => K.b > 3 && (!K.bil || (!K.bil.ac && !K.bil.el && K.bil.n < 2 && gun - K.bil.sor >= 7));
  const bildirimCevap = (K, gun, evet, el) => { K.bil = { ac: !!evet, sor: gun, n: (K.bil?.n || 0) + 1, ...(el ? { el: 1 } : {}) }; };
  const harca = (K, f) => K.ak < f ? false : (K.ak -= f, true);
  const gucF = (K, g) => GUC[g] - (K.kisi === 'ibrahim' ? 10 : 0), gucAl = (K, g) => harca(K, gucF(K, g)) && !!++K.guc[g];
  const LISTE = { kisi: 'kisiler', tema: 'temalar', kedi: 'kediler' }, FIYAT = { kisi: KISI, tema: TEMA, kedi: KEDI };
  const paketAl = (K, p) => harca(K, PAKET[p].f) && (Object.keys(PAKET[p].guc).forEach(g => K.guc[g] += PAKET[p].guc[g]), true);
  // Alınmışsa seçer, alınmamışsa alıp seçer
  const sec = (K, tur, ad) => { const l = K[LISTE[tur]]; if (!l.includes(ad)) { if (!harca(K, FIYAT[tur][ad])) return false; l.push(ad); } K[tur] = ad; return true; };
  // Günün fırsatı: alınmamış bir dokumacı, kedi görünümü ya da atölye yüzde 30 ucuz. Gün içinde sabit, alınınca biter
  function firsat(K, gun) {
    if (K.fg === gun) return null; const l = []; for (const tur in FIYAT) for (const ad in FIYAT[tur]) if (!K[LISTE[tur]].includes(ad) && isFinite(FIYAT[tur][ad])) l.push([tur, ad]);
    if (K.fr?.g !== gun) K.fr = l.length ? { g: gun, e: l[(Math.imul(gun, 2654435761) >>> 0) % l.length] } : null; // günün seçimi saklanır: başka şey alınca fırsat değişmez
    if (!K.fr || !l.some(e => e[0] === K.fr.e[0] && e[1] === K.fr.e[1])) return null; const [tur, ad] = K.fr.e, eski = FIYAT[tur][ad]; return { tur, ad, eski, f: Math.round(eski * .7 / 10) * 10 };
  }
  const firsatAl = (K, gun) => { const f = firsat(K, gun); if (!f || !harca(K, f.f)) return false; K[LISTE[f.tur]].push(f.ad); K[f.tur] = f.ad; K.fg = gun; return f; };
  // Sıradaki hediye: Defne akçeyi ikiye katlar
  const hediyeN = K => { const h = HEDIYE[(K.hs || 0) % 7]; return { ...h, ak: h.ak * (K.kisi === 'defne' ? 2 : 1) }; };
  // Geri dönüş: son hediyeden 3 gün ve daha uzun ara verip dönen oyuncunun ilk hediyesine eklenir. gun: YYYYAAGG sayısı
  const DONUS = { ak: 100, guc: 'mekik' }, gunMs = g => Date.UTC(Math.floor(g / 1e4), Math.floor(g / 100) % 100 - 1, g % 100), donus = (K, gun) => !!K.hed && gunMs(gun) - gunMs(K.hed) >= 3 * 864e5;
  const hediye = (K, gun) => { if (K.hed === gun) return null; const h = hediyeN(K); if (donus(K, gun)) { h.don = DONUS; K.ak += DONUS.ak; K.guc[DONUS.guc]++; } K.hed = gun; K.hs = (K.hs || 0) + 1; K.ak += h.ak; if (h.guc) K.guc[h.guc]++; return h; };
  // Açılmayı bekleyen sandık sayısı ve sıradakine kadar biten kilim
  const sandikVar = K => Math.max(0, Math.floor((K.b - 1) / SANDIK) - (K.san || 0)), sandikDolu = K => sandikVar(K) ? SANDIK : (K.b - 1) % SANDIK;
  function sandikAc(K) {
    if (!sandikVar(K)) return null; const n = K.san = (K.san || 0) + 1, buyuk = n % 2 === 0, g = Object.keys(GUC), o = { n, buyuk, ak: Math.round(((buyuk ? 200 : 100) + 10 * Math.min(n, 10)) * (K.kisi === 'bade' ? 1.5 : 1)), guc: [] };
    for (let i = 0; i < (buyuk ? 2 : 1) + (K.kisi === 'karabas' ? 1 : 0); i++) o.guc.push(g[(n + i) % g.length]);
    if (OZEL[n]) { const [tur, ad] = OZEL[n], l = K[tur === 'kisi' ? 'kisiler' : 'temalar']; if (l.includes(ad)) o.ak += YERINE; else { l.push(ad); o[tur] = ad; } }
    K.ak += o.ak; o.guc.forEach(k => K.guc[k]++); return o;
  }
  // Haftanın yedi parçası bitince: akçe ve her güçten bir tane
  const haftaOdul = K => { const h = HAFTA + (K.kisi === 'hulya' ? 150 : 0); K.ak += h; for (const k in GUC) K.guc[k]++; return h; };
  // Bölüm sonu akçesi. ilk: ilk kez bitti; eski: önceki en iyi yıldız. Tekrar oynanan bölüm yalnız yeni yıldızı ve küçük bir payı öder
  function odul({ gunluk, ilk, y, eski = 0, kal = 0, sn = 0, tamlar = 0, yaris, kisi, seri = 0 }) {
    const p = gunluk ? { bolum: kisi === 'sude' ? 100 : 75 } : { bolum: ilk ? 30 : 5, yildiz: (kisi === 'nazli' ? 15 : 10) * Math.max(0, y - eski) + (kisi === 'tevfik' && y === 3 && eski < 3 ? 15 : 0) };
    if (sn && (ilk || gunluk)) p.sure = Math.min(20, Math.floor(kal / 1000 / 2)) * (kisi === 'huseyin' ? 2 : 1);
    if (ilk || gunluk) p.tam = (kisi === 'tugce' ? 4 : 2) * Math.min(5, tamlar);
    // Kazanma serisi: üst üste ilk bitirişlerde seri başına 5 akçe, en çok 25
    if (ilk && seri > 1) p.seri = 5 * Math.min(5, seri);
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
    if (sn || kisi === 'tekir') s.a = { ...s.a }; if (sn) s.a.sn = sn + (kisi === 'hasan' ? 8 : 0) + (kisi === 'erden' && s.rak ? 6 : 0); if (kisi === 'tekir') delete s.a.kedi;
    if (kisi === 'pamuk') s.yer = Math.min(YER_EN, s.yer + 1); if (kisi === 'ayse') s.geri = 3; if (kisi === 'kemal' && s.a.tam) s.tam = 1; s.kal = (s.a.sn || 0) * 1000; return s;
  }
  // Kaybedince devam: ilk on bölümde ve haftanın kiliminde ilki bedava, sonra güçle ya da akçeyle. Raf en çok YER_EN yere büyür
  const devamBedava = (s, n) => !!s.ek && n <= (s.kisi === 'can' ? 25 : 10), devamOlur = (s, g) => g !== 'raf' || s.yer < YER_EN;
  // Mert: süre bitince bir kez 10 saniye daha
  const sonSans = s => s.kisi === 'mert' && !s.sans ? (s.sans = 1, s.kal = 10000) : 0;
  const tamSn = s => s.kisi === 'elif' ? 3 : 2;
  // Bir güç bu durumda işe yarar mı. geri'yi ekran bilir (önceki hamle)
  const yarar = (s, g) => g === 'sure' ? !!s.a.sn && s.kal > 0 : g === 'raf' ? s.yer < YER_EN : g === 'mekik' ? !!s.a.tam && !s.mek : true;
  const sureEk = s => s.kisi === 'damla' ? 22 : 15;
  const uygula = (s, g) => { if (g === 'sure') s.kal += sureEk(s) * 1000; if (g === 'raf') s.yer++; if (g === 'mekik') s.mek = 1; };

  // ---- Günlük görevler: her gün üç görev. b: görevin çıkabileceği ilk bölüm ----
  const GOREV = { kilim: { n: 2, ak: 40 }, yildiz: { n: 5, ak: 50 }, uc: { n: 1, ak: 50 }, zincir: { n: 1, ak: 40 }, tam: { n: 3, ak: 40, b: 6 }, yaris: { n: 1, ak: 60, b: 5 }, gunluk: { n: 1, ak: 50, b: 6 }, guc: { n: 1, ak: 30, b: 2 } }, HEPSI = { ak: 60, guc: 'mekik' }, GOREV_P = 5;
  function gorevler(K, gun) {
    if (K.gv?.g === gun) return K.gv.l; const l = Object.keys(GOREV).filter(t => (GOREV[t].b || 0) <= K.b), o = [];
    for (let i = 0; o.length < 3 && l.length; i++) o.push(...l.splice((gun * 13 + i * 5 + Math.floor(gun / 100)) % l.length, 1));
    K.gv = { g: gun, l: o.map(t => ({ t, n: GOREV[t].n, h: 0, ak: GOREV[t].ak })) }; return K.gv.l;
  }
  // olay: { kilim: 1, yildiz: 3, ... }. Yeni biten görevlerin sırasını verir
  const gorevIsle = (K, gun, olay) => gorevler(K, gun).map((g, i) => { if (!olay[g.t] || g.h >= g.n) return -1; g.h = Math.min(g.n, g.h + olay[g.t]); return g.h >= g.n ? i : -1; }).filter(i => i >= 0);
  const gorevBekleyen = (K, gun) => gorevler(K, gun).filter(g => g.h >= g.n && !g.al).length;
  function gorevAl(K, gun, i, ay = Math.floor(gun / 100)) {
    const l = gorevler(K, gun), g = l[i]; if (!g || g.h < g.n || g.al) return null; g.al = 1; K.ak += g.ak; yolIsle(K, ay, GOREV_P); const o = { ak: g.ak, p: GOREV_P };
    if (l.every(q => q.al)) { K.ak += HEPSI.ak; K.guc[HEPSI.guc]++; o.hepsi = HEPSI; } return o;
  }
  // ---- Usta yolu: ayda bir yenilenen ödül basamakları. Puan: kazanılan her yıldız 1, biten her görev 5 ----
  const YOL = [{ ak: 50 }, { guc: ['geri'] }, { ak: 80 }, { guc: ['sure'] }, { kedi: 'bere' }, { ak: 120 }, { guc: ['raf'] }, { ak: 150 }, { guc: ['mekik'] }, { ak: 200 }, { guc: ['geri', 'sure'] }, { ak: 250 }, { guc: ['raf', 'mekik'] }, { ak: 300 }, { kedi: 'tac' }].map((o, i) => ({ ...o, p: 10 + 2 * i }));
  const yol_ = (K, ay) => K.yol?.ay === ay ? K.yol : (K.yol = { ay, p: 0, al: 0 });
  const yolIsle = (K, ay, puan) => { yol_(K, ay).p += puan; return K.yol.p; };
  function yolDurum(K, ay) { const y = yol_(K, ay); let acik = 0, t = 0; while (acik < YOL.length && t + YOL[acik].p <= y.p) t += YOL[acik++].p; return { p: y.p, acik, al: y.al, kalan: acik < YOL.length ? t + YOL[acik].p - y.p : 0, esik: acik < YOL.length ? YOL[acik].p : 0 }; }
  function yolAl(K, ay) {
    const d = yolDurum(K, ay); if (d.al >= d.acik) return null; const y = YOL[K.yol.al++], o = { n: K.yol.al };
    if (y.kedi) { if (K.kediler.includes(y.kedi)) o.ak = YERINE; else { K.kediler.push(y.kedi); o.kedi = y.kedi; } } else if (y.ak) o.ak = y.ak;
    if (o.ak) K.ak += o.ak; if (y.guc) { o.guc = y.guc; y.guc.forEach(g => K.guc[g]++); } return o;
  }

  // ---- Ödüllü reklam ----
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
  // 2 kat akçe: bölümün kazandırdığı kadar daha, bölüm başına bir kez. Haftanın yedi parçası bitince gelen toplu ödül (p.hafta) katlanmaz
  const katAk = s => s.od ? s.od.top - (s.od.p?.hafta || 0) : 0;
  const katOlur = (K, s, gun, no) => !!s.od && !s.od.kat && katAk(s) >= REKLAM.enAz && reklamOlur(K, 'kat', gun, no);
  function reklamKat(K, s, gun, no) { if (!katOlur(K, s, gun, no)) return 0; const n = katAk(s); rkSay(K, 'kat', gun); s.od.kat = n; K.ak += n; return n; }
  // Videoyla devam: güçle aynı etki (rafta bir yer ya da sureEk kadar saniye; güç gibi üç yıldız hakkını da harcar), bölüm başına bir kez,
  // yalnız bedava devam yokken (devamBedava: ilk bölümlerde ve haftanın kiliminde ilk devam bedavadır, video onun yerine geçmez).
  // bitti (Motor.bitti) verilirse ödülün oyunu gerçekten sürdüreceğine bakılır: kurtarmayacaksa teklif edilmez, reklam boşa izletilmez
  const surer = (s, sureBitti, bitti) => !bitti || bitti(sureBitti ? s : { ...s, yer: s.yer + 1 }) !== 'kaybetti';
  const reklamDevamOlur = (K, s, gun, no, sureBitti, bitti) => !devamBedava(s, no || 0) && !s.rk && (!!sureBitti || s.yer < YER_EN) && surer(s, sureBitti, bitti) && reklamOlur(K, 'devam', gun, no);
  function reklamDevam(K, s, gun, no, sureBitti, bitti) { if (!reklamDevamOlur(K, s, gun, no, sureBitti, bitti)) return false; rkSay(K, 'devam', gun); s.rk = 1; s.ek = 0; if (sureBitti) s.kal = sureEk(s) * 1000; else s.yer++; return true; }
  const api = { ESYA, ESYA_AK, yildiz, esyalar, esyaSira, esyaKoy, bildirimPlan, bildirimSor, bildirimCevap, GUC, KISI, TEMA, KEDI, PAKET, GOREV, GOREV_P, HEPSI, YOL, kediYol, tamamla, gucF, paketAl, firsat, firsatAl, sureEk, gorevler, gorevIsle, gorevBekleyen, gorevAl, yolIsle, yolDurum, yolAl, HEDIYE, SANDIK, OZEL, HAFTA, bas, gucAl, sec, hediye, hediyeN, DONUS, donus, sandikVar, sandikDolu, sandikAc, haftaOdul, sonSans, harca, odul, sure, makSn, yaris, rakip, hazirla, tamSn, yarar, uygula, devamBedava, devamOlur, REKLAM, reklamKalan, reklamOlur, reklamAkce, katAk, katOlur, reklamKat, reklamDevamOlur, reklamDevam };
  if (typeof module !== 'undefined') module.exports = api; else root.Dukkan = api;
})(this);
