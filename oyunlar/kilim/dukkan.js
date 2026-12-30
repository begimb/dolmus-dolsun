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
  const tamamla = K => { K.kediler = (K.kediler || []).filter(k => k in KEDI && k !== 'takke'); K.kediler.unshift('takke'); if (!K.kediler.includes(K.kedi)) K.kedi = 'takke'; if (!K.y || typeof K.y !== 'object') K.y = {}; K.es = ESYA.map(e => e[0]).filter(a => (Array.isArray(K.es) ? K.es : []).includes(a)); if (!K.bil || typeof K.bil !== 'object') delete K.bil; if (K.pu && typeof K.pu !== 'object') delete K.pu;
    // 48 bölümlük sürümde 49 ve sonrası eski bölümlerin tekrarıydı; yeni 49-72 oynanmamış sayılır
    if (!K.v72) { if (K.b > 49) { for (const n in K.y) if (+n > 48) delete K.y[n]; K.b = 49; } K.v72 = 1; }
    // Açılan sandık geçilen bölümden çok olamaz: geçişte bölüm 49'a inen oyuncu 101. bölüme dek sandıksız kalıyordu
    if (K.san > Math.floor((K.b - 1) / SANDIK)) K.san = Math.floor((K.b - 1) / SANDIK);
    return K; };
  // Atölye eşyaları: toplanan yıldızla açılır, dokununca odaya konur ve akçe verir
  const ESYA = [['hali', 6], ['saksi', 14], ['raf', 24], ['lamba', 36], ['pencere', 50], ['semaver', 66], ['sedir', 84], ['cikrik', 104]], ESYA_AK = 25;
  const yildiz = K => Object.values(K.y || {}).reduce((t, v) => t + Math.min(3, Math.max(0, Math.floor(+v) || 0)), 0);
  const esyalar = K => { const y = yildiz(K), e = K.es || []; return ESYA.map(([ad, n]) => ({ ad, n, var: e.includes(ad), hazir: !e.includes(ad) && y >= n })); };
  const esyaSira = K => esyalar(K).find(e => !e.var) || null;
  const esyaKoy = (K, ad) => { if (!esyalar(K).find(e => e.ad === ad)?.hazir) return null; (K.es = K.es || []).push(ad); K.ak += A.esya; return { ad, ak: A.esya }; };
  // Geri çağırma bildirimleri: son oyundan sonraki 7 günün her akşamına (19:00) bir hatırlatma. Oyun her açılışta yarından başlayarak yeniden planlar: girilen güne bildirim gitmez, girilmeyen güne o gün gider
  const BILDIRIM = ['hediye', 'ozlem', 'hediye', 'ozlem', 'hediye', 'ozlem', 'usta'].map((tur, i) => ({ id: 7101 + i, tur, gun: i + 1 }));
  const bildirimPlan = (K, simdi) => { if (K.bil?.ac !== true) return []; const d = new Date(simdi); return BILDIRIM.map(({ id, tur, gun }) => ({ id, tur, at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + gun, A.bilSaat).getTime() })); };
  // İzin 1. bölüm bitince sorulur; "şimdi değil" diyene 3 günde bir, en çok 3 kez. gun: gün numarası
  const bildirimSor = (K, gun) => !kapali('bilsor') && K.b > 1 && (!K.bil || (!K.bil.ac && !K.bil.el && K.bil.n < 3 && gun - K.bil.sor >= 3));
  // ---- Mağaza puanı: sistemin kendi penceresi yalnız iyi bir andan sonra istenir. K.pu: { n: kaç kez, g: son gün no }; K.hs: hediye alınan ayrı gün sayısı ----
  const PUAN = { yildiz: 3, bolum: 8, gun: 3, kez: 3, ara: 30 };
  const puanSor = (K, gun, y) => !kapali('puan') && y >= PUAN.yildiz && K.b > PUAN.bolum && (K.hs || 0) >= PUAN.gun && (K.pu?.n || 0) < PUAN.kez && (!K.pu || gun - K.pu.g >= PUAN.ara);
  const puanCevap = (K, gun) => { K.pu = { n: (K.pu?.n || 0) + 1, g: gun }; };
  const bildirimCevap = (K, gun, evet, el) => { K.bil = { ac: !!evet, sor: gun, n: (K.bil?.n || 0) + 1, ...(el ? { el: 1 } : {}) }; };
  const harca = (K, f) => K.ak < f ? false : (K.ak -= f, true);
  const gucF = (K, g) => GUC[g] - (K.kisi === 'ibrahim' ? 10 : 0), gucAl = (K, g) => harca(K, gucF(K, g)) && !!++K.guc[g];
  const LISTE = { kisi: 'kisiler', tema: 'temalar', kedi: 'kediler' }, FIYAT = { kisi: KISI, tema: TEMA, kedi: KEDI };
  const paketAl = (K, p) => harca(K, PAKET[p].f) && (Object.keys(PAKET[p].guc).forEach(g => K.guc[g] += PAKET[p].guc[g]), true);
  // Alınmışsa seçer, alınmamışsa alıp seçer
  const sec = (K, tur, ad) => { const l = K[LISTE[tur]]; if (!l.includes(ad)) { if (!harca(K, FIYAT[tur][ad])) return false; l.push(ad); } K[tur] = ad; return true; };
  // Günün fırsatı: alınmamış bir dokumacı, kedi görünümü ya da atölye yüzde 30 ucuz. Gün içinde sabit, alınınca biter
  function firsat(K, gun) {
    if (kapali('firsat') || K.fg === gun) return null; const l = []; for (const tur in FIYAT) for (const ad in FIYAT[tur]) if (!K[LISTE[tur]].includes(ad) && isFinite(FIYAT[tur][ad])) l.push([tur, ad]);
    if (K.fr?.g !== gun) K.fr = l.length ? { g: gun, e: l[(Math.imul(gun, 2654435761) >>> 0) % l.length] } : null; // günün seçimi saklanır: başka şey alınca fırsat değişmez
    if (!K.fr || !l.some(e => e[0] === K.fr.e[0] && e[1] === K.fr.e[1])) return null; const [tur, ad] = K.fr.e, eski = FIYAT[tur][ad]; return { tur, ad, eski, f: Math.round(eski * (100 - A.firsat) / 1000) * 10 };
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
    const p = gunluk ? { bolum: kisi === 'sude' ? 100 : 75 } : { bolum: ilk ? A.bolum : 5, yildiz: (kisi === 'nazli' ? 15 : 10) * Math.max(0, y - eski) + (kisi === 'tevfik' && y === 3 && eski < 3 ? 15 : 0) };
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
    s.kisi = kisi; const sn = Math.round(sure(n, s.a, s.no) * A.sure / 100); if (yaris(n, s.a)) s.rak = rakip(n, kisi);
    if (sn || kisi === 'tekir') s.a = { ...s.a }; if (sn) s.a.sn = sn + (kisi === 'hasan' ? 8 : 0) + (kisi === 'erden' && s.rak ? 6 : 0); if (kisi === 'tekir') delete s.a.kedi;
    if (kisi === 'pamuk') s.yer = Math.min(YER_EN, s.yer + 1); if (kisi === 'ayse') s.geri = 3; if (kisi === 'kemal' && s.a.tam) s.tam = 1; s.kal = (s.a.sn || 0) * 1000; return s;
  }
  // Kaybedince devam: ilk on bölümde ve haftanın kiliminde ilki bedava, sonra güçle ya da akçeyle. Raf en çok YER_EN yere büyür
  const devamBedava = (s, n) => !!s.ek && n <= (s.kisi === 'can' ? Math.max(25, A.devam) : A.devam), devamOlur = (s, g) => g !== 'raf' || s.yer < YER_EN;
  // Mert: süre bitince bir kez 10 saniye daha
  const sonSans = s => s.kisi === 'mert' && !s.sans ? (s.sans = 1, s.kal = 10000) : 0;
  const tamSn = s => s.kisi === 'elif' ? 3 : 2;
  // Bir güç bu durumda işe yarar mı. geri'yi ekran bilir (önceki hamle)
  const yarar = (s, g) => g === 'sure' ? !!s.a.sn && s.kal > 0 : g === 'raf' ? s.yer < YER_EN : g === 'mekik' ? !!s.a.tam && !s.mek : true;
  const sureEk = s => s.kisi === 'damla' ? 22 : 15;
  const uygula = (s, g) => { if (g === 'sure') s.kal += sureEk(s) * 1000; if (g === 'raf') s.yer++; if (g === 'mekik') s.mek = 1; };

  // ---- Meydan okuma tahtası: herkese aynı. Günlük listeden seçilir (o günün kilimi değil), raf bir yer geniş, süre makara başına 2,8 sn; karakter gücü, uzaktan ayar ve güçler etkilemez.
  // MODEL: 56 tahtada dalgın bir sanal oyuncunun kazandığı puanların ortası (bkz. test/meydan-ortak.test.js); yeterli gerçek oyuncu yokken tahmin ve bilgisayar rakip bundan çıkar
  const MEYDAN = { b: 8, sn: 2.8, model: { ort: 670, ss: 140 } };
  function meydanKur(M, B, b) {
    const G = B.gunluk, g = G[(b > 5e7 ? b : M.gunNo(b) + (G.length >> 1)) % G.length], a = { ...g, raf: g.raf + 1, par: g.par + 1 }, s = M.kur(a, a.t);
    s.kisi = ''; a.sn = Math.round(s.no * MEYDAN.sn); s.kal = a.sn * 1000; return s;
  }
  const meydanPuan = (M, Y, s) => Y.puan({ yildiz: M.yildiz(s), hiz: s.kal / (s.a.sn * 1000), bonus: s.tamlar / 6 });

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
  // Saat geri alınırsa (gun < g) eski sayaç sürer. Sayacın günü bir haftadan ilerideyse saat yanlış ileri gitmiştir: sayaç yine sürer ama günü bugüne çekilir, yıllarca kilitli kalmaz
  const rkNo = g => Date.UTC(Math.floor(g / 10000), Math.floor(g / 100) % 100 - 1, g % 100) / 864e5;
  const rkGun = (K, gun) => { if (!K.rk || !(gun <= K.rk.g)) K.rk = { g: gun, kat: 0, devam: 0, dukkan: 0 }; else if (rkNo(K.rk.g) - rkNo(gun) > 7) K.rk.g = gun; return K.rk; };
  // Taşıma kodundan gelen sayaç: bilinen alanlar, sınır içinde; değilse yok sayılır. rkBirles: aynı telefona eski kod yüklemek sınırı sıfırlamasın
  const rkSuz = r => duz(r) && tarih(r.g) && Object.keys(REKLAM.gun).every(y => tam(r[y], 0, REKLAM.gun[y])) ? { g: r.g, kat: r.kat, devam: r.devam, dukkan: r.dukkan } : undefined;
  const rkBirles = (a, b) => { a = rkSuz(a); b = rkSuz(b); if (!a || !b) return a || b; if (a.g !== b.g) return a.g > b.g ? a : b; return { g: a.g, kat: Math.max(a.kat, b.kat), devam: Math.max(a.devam, b.devam), dukkan: Math.max(a.dukkan, b.dukkan) }; };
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
  // ---- Uzaktan ayar: web sayfasıyla yayınlanan ayar.json bu sayıları sürüm çıkarmadan değiştirir. Dosya gelmezse ya da bozuksa gömülü değerler geçerlidir.
  // AYAR_SINIR: [gömülü değer, en az, en çok]; sınır dışı ya da tam sayı olmayan değer tek başına yok sayılır. fiyat, firsat ve sure yüzdedir.
  // kapali: acil kapatma anahtarları (puan isteme, paylaşma, bildirim izni kartı, günün fırsatı, ölçüm, meydan okuma)
  const AYAR_V = 1, AYAR_KAPALI = ['puan', 'paylas', 'bilsor', 'firsat', 'olcum', 'meydan'], HEDIYE_SINIR = [10, 500];
  const AYAR_SINIR = { donus: [100, 0, 500], esya: [25, 0, 200], bolum: [30, 10, 100], fiyat: [100, 50, 200], firsat: [30, 10, 60], puanBolum: [8, 3, 72], puanGun: [3, 1, 30], bilSaat: [19, 9, 21], sure: [100, 80, 150], devam: [10, 0, 72] };
  const var_ = (o, k) => Object.prototype.hasOwnProperty.call(o, k), duz = o => !!o && typeof o === 'object' && !Array.isArray(o), tam = (v, az, cok) => Number.isSafeInteger(v) && v >= az && v <= cok;
  const TABLO = [GUC, KISI, KEDI, TEMA], FIYAT0 = TABLO.map(t => ({ ...t })), PAKET0 = Object.keys(PAKET).map(p => PAKET[p].f), HEDIYE0 = HEDIYE.map(h => h.ak), A = { kapali: [] }, kapali = ad => A.kapali.includes(ad);
  function ayarUygula(ham) {
    const gec = duz(ham) && tam(ham.v, 1, AYAR_V), sayi = gec && duz(ham.sayi) ? ham.sayi : {};
    for (const k in AYAR_SINIR) { const [v, az, cok] = AYAR_SINIR[k]; A[k] = var_(sayi, k) && tam(sayi[k], az, cok) ? sayi[k] : v; }
    const h = gec && Array.isArray(ham.hediye) && ham.hediye.length === HEDIYE0.length && ham.hediye.every(n => tam(n, ...HEDIYE_SINIR)) ? ham.hediye : HEDIYE0, f = n => isFinite(n) ? Math.round(n * A.fiyat / 500) * 5 : n;
    HEDIYE.forEach((x, i) => { x.ak = h[i]; }); DONUS.ak = A.donus; PUAN.bolum = A.puanBolum; PUAN.gun = A.puanGun;
    TABLO.forEach((t, i) => { for (const k in t) t[k] = f(FIYAT0[i][k]); }); Object.keys(PAKET).forEach((p, i) => { PAKET[p].f = f(PAKET0[i]); });
    A.kapali = gec && Array.isArray(ham.kapali) ? AYAR_KAPALI.filter(k => ham.kapali.includes(k)) : [];
    return A;
  }
  ayarUygula(null);

  // ---- Kimliksiz oyuncu ölçümü (Simit Fırını'ndaki www/olcum.js ile aynı metin). Kimlik, ad, cihaz ya da reklam numarası gönderilmez: yalnız sayaç artar.
  // Kaç oyuncunun geri döndüğünü telefon hesaplar: ilk açtığı günü ve o günden beri geçen gün sayısını yollar. Oyuncu kapatabilir.
  // h: { k: ilk gün (YYYYAAGG), g: sayılan son gün, b: bekleyen sayaçlar, x: 1 ise kapalı }. Sunucu ve anahtarlar: bulut/worker.js
  function olcumKur({ oyun, h, sakla, gonder, simdi = () => new Date() }) {
    const no = d => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(), gun = n => Date.UTC(Math.floor(n / 10000), Math.floor(n / 100) % 100 - 1, n % 100) / 864e5;
    h.b = h.b || {}; let bas = 0, yolda = false;
    const say = (k, n = 1) => { if (h.x) return; if (!(k in h.b) && Object.keys(h.b).length >= 60) return; h.b[k] = Math.min(50, (h.b[k] || 0) + n); sakla(); };
    function yolla() {
      const p = Object.entries(h.b).slice(0, 12); if (h.x || yolda || !p.length) return null; yolda = true;
      for (const [k] of p) delete h.b[k]; sakla(); // yanıt gelmeden uygulama kapanırsa iki kez sayılmasın
      return gonder({ oyun, k: h.k, o: Object.fromEntries(p) }).then(ok => { if (!ok) throw 0; yolda = false; }).catch(() => { yolda = false; for (const [k, n] of p) say(k, n); });
    }
    return {
      say, yolla,
      ac() { const b = no(simdi()); bas = +simdi(); if (h.x) return; h.k = h.k || b; if (h.g !== b) { h.g = b; const y = gun(b) - gun(h.k); if (y >= 0 && y <= 90) say('a' + y); sakla(); } yolla(); },
      // Oturum süresi yalnız beş aralıktan biri olarak sayılır: 1, 3, 5, 10 dakika
      kapan() { if (bas) { const dk = (simdi() - bas) / 6e4; bas = 0; say('d' + [1, 3, 5, 10].filter(s => dk >= s).length); } yolla(); },
      get acik() { return !h.x; }, cevir() { h.x = h.x ? 0 : 1; if (h.x) h.b = {}; sakla(); return !h.x; },
    };
  }
  // Püskül'ün sayaçları: a0-a90 açılış günü, d0-d4 oturum süresi, k<bölüm> kazanılan ve x<bölüm> kaybedilen bölüm (g: günün kilimi), pay paylaşma.
  // hata: yakalanmayan hata sayısı (mesaj, yığın, adres gönderilmez). Sunucunun bugün kabul ettiği anahtarlardan Püskül'de başka anlamı olmayan "xs" kullanılır.
  const OLCUM = { pay: 'pay', hata: 'xs' }, olcumAd = (tur, n) => tur + (n ? Math.min(n, 999) : 'g');

  // ---- İlerlemeyi taşıma: kayıt metin kodu olarak verilir, yeni telefonda yapıştırılır (sunucu yok). Kod: PSK1.<base64 JSON>.<özet>
  // Kod güvensiz girdidir: özet tutmalı, sonra yalnız bilinen alanlar tür ve sınır denetimiyle yeni bir nesneye kopyalanır. Cihaza özel alanlar (bildirim izni, ölçüm, süren bölüm) taşınmaz.
  const TASI = 'PSK1', TASI_EN = 20000, TASI_B = 5000, TASI_AK = 999999, TASI_SAN = 10, // bölüm 72'den sonra döner, sınırı yok: elle yazılan kod için makul tavanlar; bekleyen sandık en çok TASI_SAN
     tasiOzet = m => { let h = 2166136261; for (let i = 0; i < m.length; i++) h = Math.imul(h ^ m.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
  const tarih = v => tam(v, 20200101, 20991231) ? v : 0;
  function tasiSuz(h) {
    if (!duz(h) || !tam(h.b, 1, TASI_B) || !tam(h.ak, 0, TASI_AK) || !duz(h.y) || !duz(h.guc)) return null;
    const K = { b: h.b, ak: h.ak, y: {}, guc: {}, v72: 1, ses: h.ses !== false, vib: h.vib !== false, dil: h.dil === 'en' ? 'en' : 'tr', gor: {}, gt: tarih(h.gt) || '', hed: tarih(h.hed) };
    for (const n of Object.keys(h.y)) if (/^[1-9]\d{0,4}$/.test(n) && +n < h.b && tam(h.y[n], 1, 3)) K.y[n] = h.y[n];
    for (const g in GUC) { if (!var_(h.guc, g) || !tam(h.guc[g], 0, 9999)) return null; K.guc[g] = h.guc[g]; }
    for (const tur in LISTE) { const l = h[LISTE[tur]], t = FIYAT[tur]; if (!Array.isArray(l) || !l.length || l.length > Object.keys(t).length || !l.every(a => typeof a === 'string' && var_(t, a)) || !l.includes(h[tur])) return null; K[LISTE[tur]] = [...new Set(l)]; K[tur] = h[tur]; }
    for (const k of ['seri', 'gs', 'hs', 'san', 'alt']) K[k] = tam(h[k], 0, 100000) ? h[k] : 0;
    if (duz(h.gor)) for (const k of Object.keys(h.gor).slice(0, 80)) if (/^[A-Za-z0-9]{1,16}$/.test(k)) K.gor[k] = 1;
    { const cs = Math.floor((K.b - 1) / SANDIK); K.san = Math.min(cs, Math.max(K.san, cs - TASI_SAN)); }
    if (tarih(h.fg)) K.fg = h.fg; { const r = rkSuz(h.rk); if (r) K.rk = r; }
    // Günün görevleri: bilinen görev, kendi hedefi ve ödülüyle, en çok üç ve tekrarsız; uymuyorsa taşınmaz (yeni cihaz günün görevlerini baştan kurar)
    if (duz(h.gv) && tarih(h.gv.g) && Array.isArray(h.gv.l) && h.gv.l.length <= 3 && new Set(h.gv.l.map(g => g?.t)).size === h.gv.l.length && h.gv.l.every(g => duz(g) && typeof g.t === 'string' && var_(GOREV, g.t) && g.n === GOREV[g.t].n && g.ak === GOREV[g.t].ak && tam(g.h, 0, g.n))) K.gv = { g: h.gv.g, l: h.gv.l.map(g => ({ t: g.t, n: g.n, h: g.h, ak: g.ak, ...(g.al && g.h >= g.n ? { al: 1 } : {}) })) };
    K.es = [...new Set(Array.isArray(h.es) ? h.es : [])].filter(a => ESYA.some(e => e[0] === a));
    if (duz(h.pu) && tam(h.pu.n, 0, PUAN.kez) && tam(h.pu.g, 0, 1e6)) K.pu = { n: h.pu.n, g: h.pu.g };
    if (duz(h.yol) && tam(h.yol.ay, 202001, 209912) && tam(h.yol.p, 0, 1e6) && tam(h.yol.al, 0, YOL.length)) K.yol = { ay: h.yol.ay, p: h.yol.p, al: h.yol.al };
    if (duz(h.hf) && tam(h.hf.h, 0, 1e6) && Array.isArray(h.hf.g) && h.hf.g.length <= 7 && h.hf.g.every(g => tam(g, 0, 6)) && new Set(h.hf.g).size === h.hf.g.length) K.hf = { h: h.hf.h, g: [...h.hf.g] };
    return K;
  }
  const tasiKod = K => { const h = tasiSuz(K); if (!h) return ''; const m = btoa(JSON.stringify(h)); return `${TASI}.${m}.${tasiOzet(m)}`; };
  function tasiCoz(kod) {
    if (typeof kod !== 'string' || kod.length > TASI_EN) return null; const p = kod.replace(/\s+/g, '').split('.');
    if (p.length !== 3 || p[0] !== TASI || !p[1] || tasiOzet(p[1]) !== p[2]) return null;
    try { return tasiSuz(JSON.parse(atob(p[1]))); } catch (e) { return null; }
  }
  const api = { MEYDAN, meydanKur, meydanPuan, AYAR_SINIR, ayarUygula, kapali, olcumKur, OLCUM, olcumAd, tasiKod, tasiCoz, tasiSuz, tasiOzet,  ESYA, ESYA_AK, yildiz, esyalar, esyaSira, esyaKoy, BILDIRIM, bildirimPlan, bildirimSor, bildirimCevap, PUAN, puanSor, puanCevap, GUC, KISI, TEMA, KEDI, PAKET, GOREV, GOREV_P, HEPSI, YOL, kediYol, tamamla, gucF, paketAl, firsat, firsatAl, sureEk, gorevler, gorevIsle, gorevBekleyen, gorevAl, yolIsle, yolDurum, yolAl, HEDIYE, SANDIK, OZEL, HAFTA, bas, gucAl, sec, hediye, hediyeN, DONUS, donus, sandikVar, sandikDolu, sandikAc, haftaOdul, sonSans, harca, odul, sure, makSn, yaris, rakip, hazirla, tamSn, yarar, uygula, devamBedava, devamOlur, REKLAM, rkBirles, reklamKalan, reklamOlur, reklamAkce, katAk, katOlur, reklamKat, reklamDevamOlur, reklamDevam };
  if (typeof module !== 'undefined') module.exports = api; else root.Dukkan = api;
})(this);
