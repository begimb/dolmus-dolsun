// Kilim ekranı: tek tuval üstünde dokuma sahnesi, dokunuş, canlandırma, ses, titreşim, pencereler.
// Yakalanmayan hatalar yalnız sayılır (mesaj, yığın, adres tutulmaz); sayı kimliksiz ölçümle gider
let kilimHata = 0, kilimHataGit = null; for (const o of ['error', 'unhandledrejection']) addEventListener(o, () => { kilimHata++; if (kilimHataGit) kilimHataGit(); });
window.Cizim.hazir.then(() => {
  document.getElementById('yukle').remove();
  const M = window.Motor, B = window.Bolumler, C = window.Cizim, Dk = window.Dukkan, Kr = window.Karakter, { W: EN, H: BOY, N } = M, $ = i => document.getElementById(i);
  const cv = $('c'), x = cv.getContext('2d'), az = matchMedia('(prefers-reduced-motion:reduce)').matches;
  // Uygulamada telefonun özelliklerine Capacitor köprüsüyle ulaşılır; tarayıcıda null döner.
  const yerel = (eklenti, is, veri = {}) => { const P = window.Capacitor; return P?.isNativePlatform?.() && P.nativePromise ? P.nativePromise(eklenti, is, veri).catch(() => null) : null; };
  // Ödüllü reklam yalnız uygulamada vardır: tarayıcıda Rk null kalır, hiçbir reklam düğmesi çizilmez (reklam.js)
  // rkIzin: Google ya da iPhone izin penceresi oyunun üstünde (açıldığı an); süre ve giriş durur (ortulu). rkSurer: izin akışı sürüyor, bilAcik: bildirim izni soruluyor
  let rkIzin = 0, rkSurer = false, bilAcik = false;
  const Rk = window.Reklam?.yerel(window, a => rkPencere(a));
  // ---- Kayıt ----
  // Oyunun üstü örtülü mü: açık pencere ya da ana ekran varken süre durur, dokunuş oyuna geçmez
  const evde = () => !$('ev').hidden, ortulu = () => !!rkIzin || evde() || $('perde').classList.contains('a');
  // Uzaktan ayar: açılışta saklı olan uygulanır (sınır denetimi Dk.ayarUygula içinde), yenisi bir sonraki açılış için arka planda alınır
  const AYAR_KEY = 'kilim_ayar'; let ayarT = 0; try { const a = JSON.parse(localStorage.getItem(AYAR_KEY)); ayarT = +a.t || 0; Dk.ayarUygula(a.a); } catch (e) {}
  const KEY = 'kilim1'; let K = {}, tasindi = false; try { K = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  K = { b: 1, y: {}, seri: 0, ses: true, vib: true, dil: (navigator.language || 'tr').startsWith('tr') ? 'tr' : 'en', gor: {}, gt: '', gs: 0, ...K };
  if (!K.guc) K = { ...K, ...Dk.bas(K.y) }; Dk.tamamla(K);
  const kaydet = () => { if (tasindi) return; try { localStorage.setItem(KEY, JSON.stringify({ ...K, no, s })); } catch (e) {} };
  // iPhone, yer azalınca sayfa kaydını silebilir: uygulamada ilerlemenin bir kopyası telefonun kendi deposunda durur
  const yedekle = () => yerel('Preferences', 'set', { key: KEY, value: localStorage.getItem(KEY) || '' });
  if (!localStorage.getItem(KEY)) yerel('Preferences', 'get', { key: KEY })?.then(o => { if (o?.value && K.b === 1 && !Object.keys(K.y).length) { localStorage.setItem(KEY, o.value); location.reload(); } });
  // Tarayıcıda Safari, uzun süre açılmayan sitenin kaydını silebilir: tarayıcıdan kaydı kalıcı tutmasını iste.
  // Uygulamada gerekmez (yedek Preferences'ta); Firefox bu istekte izin penceresi açtığı için orada sorulmaz.
  function kaliciKayit() {
    if (window.Capacitor?.isNativePlatform?.() || /Firefox/.test(navigator.userAgent)) return;
    try { navigator.storage?.persist?.()?.catch?.(() => {}); } catch (e) {}
  }
  kaliciKayit();
  // ---- Diller ----
  const D = {
    tr: { sureY: g => '+' + g + ' sn', yaris: 'Yarış', yarisN: 'Kilimi önce bitiren kazanır', yarK: a => a + ' senden önce bitirdi', sen: 'Sen', onde: 'Öne geçtin!', gecti: a => a + ' seni geçti!', yarW: a => a + ' geride kaldı!', kazN: n => '+' + n + ' akçe', odP: { bolum: 'Kilim', yildiz: 'Yıldız', sure: 'Süre', tam: 'TAM', yaris: 'Yarış', kisi: 'Zeynep', hafta: 'Hafta', kat: 'Video' }, dukkan: 'Dükkân', sek: ['Güçler', 'Dokumacı', 'Püskül', 'Atölye'], akce: 'akçe', yetmez: n => n + ' akçe daha gerek', al: 'Al', secB: 'Seç', secili: 'Seçili', hedB: n => 'Hediyeni al, ' + n + ' akçe', hedY: 'Bugünkü hediyeyi aldın, yarın yine gel', var: n => 'Sende ' + n, yaramaz: 'Bu bölümde işe yaramaz', geriY: 'Geri alınacak hamle yok', mekV: 'Mekiğin zaten hazır', bed: 'bedava', kapat: 'Tamam', yeniE: 'YENİ', yeniS: 'Artık senin!', kdA: { takke: 'Püsküllü takke', bere: 'Örgü bere', cicek: 'Çiçek tacı', duman: 'Duman', smokin: 'Smokin', tac: 'Altın taç' }, firsat: 'Günün fırsatı', firK: z => 'Son ' + z, pkT: 'Paketler', ind: n => '%' + n + ' ucuz', pk: { sepet: ['Başlangıç sepeti'], yaris: ['Yarış çantası'], usta: ['Usta sandığı'] },
      me: 'Meydan okuma', meK: 'Meydan', meN: 'Herkes aynı kilimi dokur. Puan: yıldız, hız ve TAM.', meT: 'Tek başına', meTn: 'Ortalama oyuncuyla kıyaslan', meTb: p => 'Bugünkü en iyin ' + p + '. Geçmeyi dene.', meR: 'Rakibe karşı', meRn: (g, m) => 'Sana denk bir rakip seçilir<br>' + g + ' galibiyet, ' + m + ' mağlubiyet', meG: 'Puanın sunucuda rastgele bir numarayla tutulur, adın gitmez.', meSil: 'Puan kaydımı sil', meSilT: 'Silindi', meSilY: 'Silinemedi, internete bağlanıp yeniden dene',
      meA: 'Rakip aranıyor', meAn: ['Bölümüne yakın oyunculara bakılıyor…', 'Puanlar karşılaştırılıyor…', 'Rakibin seçiliyor…'], meF: 'Rakibin hazır', meBot: 'Bilgisayar rakip: şu an sana denk oyuncu yok', meGer: 'Gerçek oyuncu', sen: 'Sen', meGec: 'Geçmen gereken puan', meTekD: 'İkiniz de aynı kilimi dokursunuz ve tek denemen var. Bitiremez ya da bırakırsan maç rakibin olur.', meO: 'Başla', meH: p => 'Hedef ' + p, meBir: 'Maçı bırak',
      meW: 'Maçı aldın!', meE0: 'Berabere', meL: a => a + ' kazandı', meYar: 'Kilim bitmedi, maç rakibin.', meOd: 'Ödül', meOdY: 'Bugünkü maç ödüllerini topladın, maçlar sayılmaya devam eder.', meY: 'Yeni rakip', meS: 'Sonucun', mePu: 'puan', meEn: p => 'bugünkü en iyin ' + p, meBek: 'Sıralama alınıyor…', meOrt: 'Ortalama', meOrtG: 'Ortalama oyuncu', meOrtT: 'Tahmini ortalama oyuncu', meYer: 'Sıran', meYerT: 'Tahmini yerin', meIlk: y => 'ilk %' + y, meGo: 'Günün ödülü', meTah: 'Tahmin: bu kilimi bugün henüz yeterli oyuncu dokumadı.', meGN: n => 'Bugün bu kilimi ' + n + ' oyuncu dokudu.', meTek: 'Bir daha dene',
      esT: 'Atölyem', esya: { hali: 'Halı', saksi: 'Saksı', raf: 'Yumak rafı', lamba: 'Fener', pencere: 'Pencere', semaver: 'Semaver', sedir: 'Sedir', cikrik: 'Çıkrık' }, esK: (n, a) => a + ' için ' + n + ' yıldız daha', esH: 'Yeni eşya hazır, dokun!', esKoy: 'Yerleştir', esTam: 'Atölye tamam!', bil: 'Bildirimler', bilS: 'Oyuna girmediğin gün hediyeni ve görevlerini akşam bir kez hatırlatalım mı?', bilE: 'Evet', bilH: 'Şimdi değil', bilY: 'Telefonun ayarlarından Püskül’e bildirim izni ver.', bilM: { hediye: 'Günün hediyesi ve yeni görevlerin hazır.', ozlem: 'Püskül yumağının başında bekliyor. Bir kilim dokuyalım mı?', usta: 'Usta Yolu ödüllerin seni bekliyor.' }, gorev: 'Günün görevleri', gv: { kilim: n => n + ' kilim bitir', yildiz: n => n + ' yıldız topla', uc: () => 'Bir bölümü 3 yıldızla bitir', zincir: () => 'Üçlü zincir yap', tam: n => n + ' kez TAM yap', yaris: () => 'Bir yarış kazan', gunluk: () => 'Günün kilimini doku', guc: () => 'Bir güç kullan' }, gvY: z => 'Yeni görevlere ' + z, gvB: 'Al', gvH: 'Üçünü de bitir', gvT: 'Görev tamam!', gvA: n => n + ' görev seni bekliyor',
      yol: 'Usta Yolu', yolA: n => 'Sonraki ödüle ' + n + ' puan', yolK: g => 'Ay bitimine ' + g + ' gün', yolS: 'Kilim bitir, görev yap, puan topla. Yol her ay yenilenir.', yolB: 'Ödülü al', yolTam: 'Bu ayın yolu tamam!', yolP: n => '+' + n + ' usta puanı', yolda: 'Usta Yolu’nda', seriO: (n, a) => 'Seri ×' + n + ' +' + a, sonraB: a => a + ' sonraki bölümde seninle',
      guc: { geri: ['Geri al', 'Son hamleyi geri alır. Her bölümde ilki bedava'], sure: ['Ek süre', 'Saate 15 saniye ekler'], raf: ['Raf yeri', 'Rafta bir yer daha açar'], mekik: ['Altın mekik', 'Raftaki bir makarayı bitirir'] },
      kisi: { elif: ['Elif', 'Çırak', 'Her TAM 2 yerine 3 saniye kazandırır', 'Hadi yarışalım!'], zeynep: ['Zeynep', 'Tüccar', 'Bölüm sonunda yarısı kadar fazla akçe', 'Pazara ben yetişirim!'], hasan: ['Hasan Dede', 'Çoban', 'Süreli bölümler 8 saniye uzun', 'Acele işe şeytan karışır!'], ayse: ['Ayşe Nine', 'Usta dokumacı', 'Her bölümde üç bedava geri alma', 'Ben bunu gözüm kapalı dokurum!'], tekir: ['Püskül', 'Atölyenin kedisi', 'Artık rafa kedi yatmaz', 'Mırr, ipler benim!'], defne: ['Defne', 'Minik çırak', 'Günlük hediyenin akçesi iki kat', 'Ben hepinizden hızlıyım!'], mert: ['Mert', 'Balıkçı', 'Süre bitince bir kez 10 saniye daha', 'Rüzgâr benden yana!'], nazli: ['Nazlı', 'Gelin', 'Her yeni yıldız 5 akçe fazla', 'Çeyizim yarına hazır!'], efe: ['Ali Efe', 'Zeybek', 'Yarış kazanınca üç kat ödül', 'Haydi bre, meydan benim!'], karabas: ['Karabaş', 'Çoban köpeği', 'Her sandıktan bir güç fazla', 'Hav! Yumağı ben kaparım!'], pamuk: ['Pamuk', 'Kuzu', 'Rafta her zaman bir yer fazla', 'Meee, bu yün benim!'], kemal: ['Kemal Usta', 'Boyacı', 'Altın mekik göstergesi bir dolu başlar', 'Renkler benden sorulur!'],
        bade: ['Bade', 'Sandık avcısı', 'Sandıktan yarısı kadar fazla akçe çıkar', 'Sandık açmaya bayılırım!'], damla: ['Damla', 'Boyacı çırağı', 'Ek süre 15 yerine 22 saniye verir', 'Her rengi ben karıştırırım!'], sude: ['Sude', 'Çiçekçi', 'Günün kilimi 100 akçe kazandırır', 'Her güne taze bir kilim!'], tugce: ['Tuğçe', 'Terzi', 'TAM akçesi iki kat', 'Ölçtüm, biçtim, tam oldu!'], hulya: ['Hülya Hanım', 'Koleksiyoncu', 'Altın hafta 150 akçe fazla verir', 'Güzel kilim gözümden kaçmaz.'],
        ibrahim: ['İbrahim Usta', 'Bakırcı', 'Dükkânda güçler 10 akçe ucuz', 'Pazarlık benim işim!'], huseyin: ['Hüseyin Amca', 'Saatçi', 'Kalan sürenin akçesi iki kat', 'Vakit nakittir evlat.'], can: ['Can', 'Kurye', '25. bölüme kadar devam etmek bedava', 'Yetişirim, merak etme!'], tevfik: ['Tevfik Usta', 'Simitçi', 'İlk üç yıldıza 15 akçe fazla', 'Sıcak sıcak, taze taze!'], erden: ['Erden', 'Bahçıvan', 'Yarışlarda 6 saniye fazla süre', 'Sabırla dokunan kilim solmaz.'] },
      tema: { turkuaz: 'Turkuaz sabah', gunbatimi: 'Gün batımı', zeytin: 'Zeytin bahçesi', gece: 'Yıldızlı gece' }, bol: n => n + '. bölüm', gunluk: 'Günün kilimi', zor: 'Zor bölüm', seri: n => 'Seri ' + n, o1: 'Makaraya dokun, ip dokusun', o2: 'İpi kalan makara rafta bekler', o3: 'Sırası gelince kendi dokur', dolu: 'Raf dolu, bu ip sığmaz', es: 'Bağlı makaranın eşi de önde olmalı', kap: 'Kapalı makara öne gelince açılır', bag: 'Bağlı iki makara birlikte gider', kedi: 'Dikkat, birazdan rafa kedi yatacak', kediG: 'Kedi rafa yattı!', tam: 'TAM!', tamN: 'Üç TAM bir altın mekik', mekN: 'Mekik hazır, rafa dokun', mekY: 'Önce üç TAM yap', bon: 'Boncuğa ulaş, patlasın', sure: 'Süre ilk dokunuşta başlar', kosu: 'Son koşu!', sr: 'Süre doldu!', srN: 'Biraz daha hızlı', sr15: n => '+' + n + ' saniye', seriN: 'Serin sürüyor, mekik doluyor', hafta: 'Haftanın kilimi', haftaN: n => n < 7 ? n + ' / 7 parça dokundu' : 'Hepsi tamam, altın hafta!', gunler: ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'], altH: n => n + ' altın hafta', zin: n => 'Zincir ×' + n, ov: ['Güzel!', 'Harika!', 'Efsane!'],
      kaz: 'Kilim bitti!', kay: 'İp karıştı!', kayN: 'Rafta yer kalmadı', kayZ: n => 'Az kalmıştı, yalnız ' + n + ' ilmek!', kayY: n => 'Kilimin %' + n + ' kadarı dokundu', yer: 'Rafa yer aç', bas: 'Baştan dene', sonra: n => n + '. bölüme geç', yilN: n => n > 1 ? 'Üç yıldız için rafta en çok ' + n + ' makara beklet' : 'Üç yıldız için rafta 1 makaradan fazla bekletme', gtS: n => 'Üst üste ' + n + ' gün. Yarın yenisi var',  gtB: 'Yarın yeni kilim var', duvar: 'Kilimlerim', duvarN: (n, t) => n + ' / ' + t + ' kilim', yeni: 'Duvarına asıldı', mola: 'Mola', devam: 'Devam et', ev: 'Ana ekran', ayar: 'Ayarlar', hediye: 'Hediye', yarin: 'Yarın', ac: 'Aç', sandik: 'Kilim sandığı', sanB: 'Büyük sandık', sanAc: 'Sandığı aç', topla: 'Hediyeyi al', birazdan: 'Sonra aç', sanK: n => n + ' kilim sonra sandık', sanH: 'Sandığın hazır!', yeniK: a => a + ' artık seninle!', yeniT: a => a + ' açıldı!', hedT: 'Her gün hediye', pay: 'Paylaş', payM: 'Sen de dokuyabilir misin?', payN: 'Resmi kaydetmek için basılı tut', don: n => 'Seni özledik! Bugün ayrıca ' + n + ' akçe ve altın mekik', hedG: n => n + '. gün', hafO: 'Yedi parçaya 300 akçe ve dört güç', sanO: n => n + '. bölümün sandığında', sekE: ['Kilimler', 'Haftalık', 'Dokumacı', 'Atölye'], olc: 'Anonim ölçüm', tasi: 'İlerlemeyi taşı', tasiS: 'Yeni telefonuna geçerken bu kodu kopyala, orada Ayarlar › İlerlemeyi taşı’ya yapıştır.', tasiKodA: 'İlerleme kodun', tasiKop: 'Kodu kopyala', tasiKopT: 'Kopyalandı', tasiAl: 'Öbür telefondan gelen kodu yapıştır', tasiYuk: 'Kodu yükle', tasiBoz: 'Kod geçersiz. Tamamını kopyaladığına bak.', tasiOnay: (b, y) => `Koddaki ilerleme (${b}. bölüm, ${y} yıldız) bu telefondakinin yerine geçecek.`, tasiEvet: 'Değiştir', vazgec: 'Vazgeç', nasil: 'Nasıl oynanır?', ses: 'Ses', vib: 'Titreşim', dil: 'English', tamam: 'Tamam', geriN: 'Son hamle geri alındı', hedi: 'Bu kez rafta bir yer fazla', rkIzle: 'İzle', rkKat: '2 kat akçe', rkAkce: n => 'İzle, ' + n + ' akçe kazan', rkKalan: n => 'Bugün kalan video: ' + n, rkBitti: 'Bugünkü videolar bitti', rkYok: 'Reklam şu an yok', rkIptal: 'Ödül için sonuna kadar izle', rkGiz: 'Reklam gizliliği',
      kural: ['Öndeki makaralardan birine dokun. İp, kendi rengindeki açık ilmekleri dokur.', 'Bir ilmek ancak altı dokunmuşsa açılır.', 'İpi kalan makara rafa çıkar, sırası gelince kendiliğinden dokur.', 'Raf dolar ve hiçbir makara gidemezse ip karışır.', 'İpi tam yeten makara TAM olur. Üç TAM, raftaki bir makarayı bitiren altın mekiği verir.'],
      mot: { goz: ['Göz', 'Kem gözden korur'], sandik: ['Sandıklı', 'Çeyiz ve yuva dileği'], yildiz: ['Yıldız', 'Mutluluk ve bereket'], koc: ['Koçboynuzu', 'Güç ve bereket'], muska: ['Muska', 'Koruma ve şans'], eli: ['Eli belinde', 'Annelik ve bereket'], su: ['Su yolu', 'Temiz su ve yaşam'], hayat: ['Hayat ağacı', 'Ölümsüzlük'], pitrak: ['Pıtrak', 'Koruma ve bolluk'], kus: ['Kuş', 'Şans ve mutluluk'], tarak: ['Tarak', 'Yuvayı korur'], el: ['El', 'Beş parmak nazara karşı'] } },
    en: { sureY: g => '+' + g + ' s', yaris: 'Race', yarisN: 'First to finish the kilim wins', yarK: a => a + ' finished before you', sen: 'You', onde: 'You’re ahead!', gecti: a => a + ' passed you!', yarW: a => a + ' was left behind!', kazN: n => '+' + n + ' coins', odP: { bolum: 'Kilim', yildiz: 'Stars', sure: 'Time', tam: 'EXACT', yaris: 'Race', kisi: 'Zeynep', hafta: 'Week', kat: 'Video' }, dukkan: 'Shop', sek: ['Boosts', 'Weavers', 'Püskül', 'Workshop'], akce: 'coins', yetmez: n => n + ' more coins needed', al: 'Buy', secB: 'Choose', secili: 'Chosen', hedB: n => 'Take your gift, ' + n + ' coins', hedY: 'Today’s gift is taken, come back tomorrow', var: n => 'You have ' + n, yaramaz: 'No use in this level', geriY: 'No move to undo', mekV: 'Your shuttle is ready already', bed: 'free', kapat: 'Done', yeniE: 'NEW', yeniS: 'Yours now!', kdA: { takke: 'Tasselled cap', bere: 'Knit beanie', cicek: 'Flower crown', duman: 'Smoky', smokin: 'Tuxedo', tac: 'Golden crown' }, firsat: 'Daily deal', firK: z => z + ' left', pkT: 'Bundles', ind: n => n + '% off', pk: { sepet: ['Starter basket'], yaris: ['Race bag'], usta: ['Master’s chest'] },
      me: 'Challenge', meK: 'Versus', meN: 'Everyone weaves the same kilim. Score: stars, speed and FULL rows.', meT: 'Solo', meTn: 'Compare with the average player', meTb: p => "Today's best is " + p + '. Try to beat it.', meR: 'Versus', meRn: (g, m) => 'We pick a rival at your level<br>' + g + (g === 1 ? ' win, ' : ' wins, ') + m + (m === 1 ? ' loss' : ' losses'), meG: 'Your score is kept on our server under a random number, never your name.', meSil: 'Delete my scores', meSilT: 'Deleted', meSilY: 'Could not delete, go online and try again',
      meA: 'Finding a rival', meAn: ['Looking at players near your level…', 'Comparing scores…', 'Picking your rival…'], meF: 'Your rival', meBot: 'Computer rival: no player at your level right now', meGer: 'Real player', sen: 'You', meGec: 'Score to beat', meTekD: 'You both weave the same kilim and you get one try. Fail or quit and the match goes to your rival.', meO: 'Start', meH: p => 'Beat ' + p, meBir: 'Give up the match',
      meW: 'You won the match!', meE0: 'Draw', meL: a => a + ' won', meYar: 'The kilim was not finished, so the match goes to your rival.', meOd: 'Reward', meOdY: "You've collected today's match rewards; matches still count.", meY: 'New rival', meS: 'Your result', mePu: 'points', meEn: p => "today's best " + p, meBek: 'Getting the ranking…', meOrt: 'Average', meOrtG: 'Average player', meOrtT: 'Estimated average player', meYer: 'Your rank', meYerT: 'Estimated place', meIlk: y => 'top ' + y + '%', meGo: 'Daily reward', meTah: 'Estimate: not enough players have woven this kilim today.', meGN: n => n + ' players wove this kilim today.', meTek: 'Try again',
      esT: 'My workshop', esya: { hali: 'Rug', saksi: 'Plant', raf: 'Yarn shelf', lamba: 'Lantern', pencere: 'Window', semaver: 'Samovar', sedir: 'Divan', cikrik: 'Spinning wheel' }, esK: (n, a) => n + ' more star' + (n > 1 ? 's' : '') + ' for the ' + String(a).toLowerCase(), esH: 'New item ready, tap it!', esKoy: 'Place', esTam: 'Workshop complete!', bil: 'Notifications', bilS: 'On days you don’t play, shall we send one evening reminder about your gift and quests?', bilE: 'Yes', bilH: 'Not now', bilY: 'Allow notifications for Püskül in your phone settings.', bilM: { hediye: 'Today’s gift and new quests are ready.', ozlem: 'Püskül is waiting by the yarn. Weave a kilim?', usta: 'Your Master’s Path rewards are waiting.' }, gorev: 'Daily quests', gv: { kilim: n => 'Finish ' + n + ' kilims', yildiz: n => 'Collect ' + n + ' stars', uc: () => 'Finish a level with 3 stars', zincir: () => 'Make a chain of three', tam: n => 'Get EXACT ' + n + ' times', yaris: () => 'Win a race', gunluk: () => 'Weave the daily kilim', guc: () => 'Use a boost' }, gvY: z => 'New quests in ' + z, gvB: 'Claim', gvH: 'Finish all three', gvT: 'Quest done!', gvA: n => n + ' quests waiting',
      yol: 'Master’s Path', yolA: n => n + ' points to the next reward', yolK: g => g + ' days left this month', yolS: 'Finish kilims and quests to earn points. The path restarts every month.', yolB: 'Take reward', yolTam: 'This month’s path is done!', yolP: n => '+' + n + ' path points', yolda: 'On the Master’s Path', seriO: (n, a) => 'Streak ×' + n + ' +' + a, sonraB: a => a + ' joins you next level',
      guc: { geri: ['Undo', 'Takes back the last move. First one is free in each level'], sure: ['Extra time', 'Adds 15 seconds'], raf: ['Shelf spot', 'Opens one more shelf spot'], mekik: ['Golden shuttle', 'Finishes one shelf spool'] },
      kisi: { elif: ['Elif', 'Apprentice', 'Each EXACT gives 3 seconds, not 2', 'Let’s race!'], zeynep: ['Zeynep', 'Trader', 'Half as many coins again per level', 'I’ll beat you to the market!'], hasan: ['Grandpa Hasan', 'Shepherd', 'Timed levels last 8 seconds longer', 'Haste makes waste!'], ayse: ['Granny Ayşe', 'Master weaver', 'Three free undos in each level', 'I weave this with eyes closed!'], tekir: ['Püskül', 'Workshop cat', 'No cat naps on your shelf', 'Purr, the yarn is mine!'], defne: ['Defne', 'Little helper', 'Daily gift coins are doubled', 'I’m faster than all of you!'], mert: ['Mert', 'Fisherman', '10 more seconds once when time runs out', 'The wind is with me!'], nazli: ['Nazlı', 'Bride', '5 extra coins for each new star', 'My dowry will be ready!'], efe: ['Ali Efe', 'Folk hero', 'Triple reward for winning a race', 'Come on, the stage is mine!'], karabas: ['Karabaş', 'Sheepdog', 'One extra boost from every chest', 'Woof! That yarn is mine!'], pamuk: ['Pamuk', 'Lamb', 'Always one more shelf spot', 'Baa, that’s my wool!'], kemal: ['Master Kemal', 'Dyer', 'The shuttle gauge starts one full', 'Colours are my trade!'],
        bade: ['Bade', 'Chest hunter', 'Chests give half as many coins again', 'I love opening chests!'], damla: ['Damla', 'Dyer’s apprentice', 'Extra time gives 22 seconds, not 15', 'I mix every colour!'], sude: ['Sude', 'Florist', 'The daily kilim pays 100 coins', 'A fresh kilim every day!'], tugce: ['Tuğçe', 'Tailor', 'EXACT coins are doubled', 'Measured, cut, exact!'], hulya: ['Mrs Hülya', 'Collector', 'A golden week pays 150 more coins', 'I never miss a fine kilim.'],
        ibrahim: ['Master İbrahim', 'Coppersmith', 'Boosts cost 10 coins less', 'Haggling is my craft!'], huseyin: ['Uncle Hüseyin', 'Watchmaker', 'Coins for time left are doubled', 'Time is money, kid.'], can: ['Can', 'Courier', 'Continuing is free up to level 25', 'I’ll make it, don’t worry!'], tevfik: ['Master Tevfik', 'Simit seller', 'First three stars pay 15 more coins', 'Hot and fresh!'], erden: ['Erden', 'Gardener', '6 more seconds in races', 'A patient kilim never fades.'] },
      tema: { turkuaz: 'Turquoise morning', gunbatimi: 'Sunset', zeytin: 'Olive grove', gece: 'Starry night' }, bol: n => 'Level ' + n, gunluk: 'Daily kilim', zor: 'Hard level', seri: n => 'Streak ' + n, o1: 'Tap a spool to weave', o2: 'Leftover thread waits on the shelf', o3: 'It weaves on when its turn comes', dolu: 'Shelf is full, this won’t fit', es: 'Its tied partner must be in front too', kap: 'Wrapped spools open at the front', bag: 'Tied spools go together', kedi: 'Watch out, a cat will nap on the shelf', kediG: 'The cat took a spot!', tam: 'EXACT!', tamN: 'Three EXACTs, a golden shuttle', mekN: 'Shuttle ready, tap the shelf', mekY: 'Get three EXACTs first', bon: 'Reach the bead, it bursts', sure: 'The clock starts on your first tap', kosu: 'Final run!', sr: 'Time’s up!', srN: 'A little faster', sr15: n => '+' + n + ' seconds', seriN: 'Your streak fills the shuttle', hafta: 'Kilim of the week', haftaN: n => n < 7 ? n + ' / 7 pieces woven' : 'All done, a golden week!', gunler: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'], altH: n => n + (n > 1 ? ' golden weeks' : ' golden week'), zin: n => 'Chain ×' + n, ov: ['Nice!', 'Great!', 'Legendary!'],
      kaz: 'Kilim finished!', kay: 'Tangled!', kayN: 'No room left on the shelf', kayZ: n => 'So close, only ' + n + ' stitches left!', kayY: n => n + '% of the kilim is woven', yer: 'Add a shelf spot', bas: 'Try again', sonra: n => 'Go to level ' + n, yilN: n => 'For three stars, keep at most ' + n + (n > 1 ? ' spools' : ' spool') + ' on the shelf', gtS: n => n + (n > 1 ? ' days' : ' day') + ' in a row. New one tomorrow',  gtB: 'New kilim tomorrow', duvar: 'My kilims', duvarN: (n, t) => n + ' / ' + t + ' kilims', yeni: 'Hung on your wall', mola: 'Paused', devam: 'Continue', ev: 'Home', ayar: 'Settings', hediye: 'Gift', yarin: 'Tomorrow', ac: 'Open', sandik: 'Kilim chest', sanB: 'Big chest', sanAc: 'Open chest', topla: 'Claim gift', birazdan: 'Later', sanK: n => n + (n > 1 ? ' kilims' : ' kilim') + ' to the chest', sanH: 'Your chest is ready!', yeniK: a => a + ' joins you!', yeniT: a => a + ' unlocked!', hedT: 'A gift every day', pay: 'Share', payM: 'Can you weave it too?', payN: 'Press and hold the picture to save it', don: n => 'We missed you! Today you also get ' + n + ' coins and a golden shuttle', hedG: n => 'Day ' + n, hafO: 'Seven pieces give 300 coins and four boosts', sanO: n => 'In the level ' + n + ' chest', sekE: ['Kilims', 'Weekly', 'Weavers', 'Workshop'], olc: 'Anonymous stats', tasi: 'Move progress', tasiS: 'Moving to a new phone? Copy this code, then paste it there in Settings › Move progress.', tasiKodA: 'Your progress code', tasiKop: 'Copy code', tasiKopT: 'Copied', tasiAl: 'Paste the code from your other phone', tasiYuk: 'Load code', tasiBoz: 'That code isn’t valid. Check you copied all of it.', tasiOnay: (b, y) => `The progress in the code (level ${b}, ${y} star${y === 1 ? '' : 's'}) will replace the progress on this phone.`, tasiEvet: 'Replace', vazgec: 'Cancel', nasil: 'How to play', ses: 'Sound', vib: 'Vibration', dil: 'Türkçe', tamam: 'Got it', geriN: 'Last move undone', hedi: 'One extra shelf spot this time', rkIzle: 'Watch', rkKat: 'Double coins', rkAkce: n => 'Watch, earn ' + n + ' coins', rkKalan: n => 'Videos left today: ' + n, rkBitti: 'No more videos today', rkYok: 'No ad right now', rkIptal: 'Watch to the end for the reward', rkGiz: 'Ad privacy',
      kural: ['Tap one of the front spools. It weaves the open stitches of its colour.', 'A stitch opens once the one below it is woven.', 'Leftover thread waits on the shelf and weaves by itself when its turn comes.', 'If the shelf is full and no spool can go, the thread tangles.', 'A spool used up exactly is an EXACT. Three earn a golden shuttle that finishes a shelf spool.'],
      mot: { goz: ['Eye', 'Wards off the evil eye'], sandik: ['Dowry chest', 'A wish for a home'], yildiz: ['Star', 'Happiness and plenty'], koc: ['Ram’s horn', 'Power and plenty'], muska: ['Amulet', 'Protection and luck'], eli: ['Hands on hips', 'Motherhood'], su: ['Running water', 'Fresh water and life'], hayat: ['Tree of life', 'Immortality'], pitrak: ['Burdock', 'Protection and plenty'], kus: ['Bird', 'Luck and happiness'], tarak: ['Comb', 'Protects the home'], el: ['Hand', 'Five fingers against the evil eye'] } }
  };
  const L = () => D[K.dil];
  // ---- Ses ve titreşim ----
  let ac; const ton = (f, t, d, tip = 'triangle', v = .1, f2) => { const o = ac.createOscillator(), g = ac.createGain(), z = ac.currentTime + t; o.type = tip; o.frequency.setValueAtTime(f, z); if (f2) o.frequency.exponentialRampToValueAtTime(f2, z + d); g.gain.setValueAtTime(v, z); g.gain.exponentialRampToValueAtTime(.001, z + d); o.connect(g).connect(ac.destination); o.start(z); o.stop(z + d); };
  // Hicaz dizisine yakın notalar: dokundukça yükselir
  const NOTA = [294, 311, 370, 392, 440, 466, 554, 587, 622, 740, 784, 880], SES = { bas: () => ton(330, 0, .07, 'sine', .15, 440), ilmek: n => ton(NOTA[n % 12], 0, .07, 'triangle', .05), sira: () => ton(150, 0, .1, 'square', .05, 90), raf: () => ton(200, 0, .1, 'sine', .18, 140), olmaz: () => ton(160, 0, .13, 'square', .04), zincir: n => [0, 2, 4].forEach((k, i) => ton(NOTA[Math.min(11, k + n)], i * .06, .18)), kazan: () => [0, 2, 4, 7, 6, 7, 9, 11].forEach((k, i) => ton(NOTA[k], i * .1, .24)), yildiz: n => ton([587, 740, 880][n], 0, .3, 'triangle', .14), kaybet: () => [440, 392, 311].forEach((f, i) => ton(f, i * .18, .28)), tam: n => [0, 4, 7].forEach((j, i) => ton(NOTA[Math.min(11, j + n)], i * .05, .22, 'triangle', .13)), akce: () => [0, 1, 2].forEach(i => { ton(1319, i * .07, .06, 'square', .025); ton(1976, i * .07 + .03, .16, 'sine', .07); }), altin: () => [0, 2, 4, 6, 7, 9, 11].forEach((j, i) => ton(NOTA[j] * 2, i * .045, .2, 'sine', .09)), patla: () => { ton(190, 0, .32, 'sine', .3, 45); ton(1500, .02, .16, 'triangle', .07, 420); ton(2300, .05, .2, 'sine', .05, 900); }, miyav: () => { ton(520, 0, .16, 'sawtooth', .035, 760); ton(760, .16, .26, 'sawtooth', .035, 430); }, tik: n => { ton(n < 4 ? 150 : 110, 0, .12, 'sine', .3, 60); ton(n < 4 ? 1175 : 880, 0, .05, 'square', .03); if (n < 4) ton(150, .5, .1, 'sine', .22, 60); } };
  const TIT = { akce: [12, 40, 12, 40, 12], tam: [15, 25, 25], altin: [20, 20, 20, 20, 40], patla: [70, 30, 40], miyav: 25, tik: 12, yildiz: 18, bas: 10, raf: 14, olmaz: [30, 40, 30], sira: 12, zincir: [20, 30, 30], kazan: [40, 60, 40, 60, 140], kaybet: [200, 80, 200] };
  // Uygulamada titreşim telefonun dokunsal motorundan gelir, tarayıcıda Vibration API'den
  const HAP = { akce: ['impact', { style: 'LIGHT' }], tam: ['notification', { type: 'SUCCESS' }], altin: ['impact', { style: 'HEAVY' }], patla: ['impact', { style: 'HEAVY' }], miyav: ['impact', { style: 'MEDIUM' }], tik: ['impact', { style: 'LIGHT' }], yildiz: ['impact', { style: 'MEDIUM' }], bas: ['impact', { style: 'LIGHT' }], raf: ['impact', { style: 'MEDIUM' }], olmaz: ['impact', { style: 'HEAVY' }], sira: ['impact', { style: 'LIGHT' }], zincir: ['impact', { style: 'HEAVY' }], kazan: ['notification', { type: 'SUCCESS' }], kaybet: ['notification', { type: 'ERROR' }] };
  // Tarayıcıda titreşim: Android'de Vibration API. iPhone'da bu API yok; iOS 18+ gizli "switch" kutusuna tıklama hafif bir
  // dokunuş titreşimi verir (Dolmuş Dolsun'daki hile), her vuruş için bir tık. Uygulamada buraya gelinmez.
  let dokLbl;
  function webTit(p) {
    if (navigator.vibrate) { if (navigator.userActivation?.hasBeenActive !== false) navigator.vibrate(p); return; }
    if (!dokLbl) {
      dokLbl = document.createElement('label'); dokLbl.setAttribute('aria-hidden', 'true');
      dokLbl.style.cssText = 'position:fixed;left:-200px;top:0;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden';
      dokLbl.innerHTML = '<input type="checkbox" switch tabindex="-1">'; dokLbl.addEventListener('click', e => e.stopPropagation());
      document.body.appendChild(dokLbl);
    }
    const vurus = Array.isArray(p) ? p.filter((_, i) => i % 2 === 0).length : 1, tik = () => { try { dokLbl.click(); } catch (e) {} };
    tik(); for (let i = 1; i < vurus; i++) setTimeout(tik, i * 120);
  }
  // Ses motoru açılışta, boş anda kurulur: ilk dokunuşta kurulunca kare takılıyordu. Çalmaya yine ilk dokunuşla başlar
  const sesKur = () => { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); }; setTimeout(() => { if (K.ses) try { sesKur(); } catch (e) {} }, 900);
  function cal(k, n = 1) {
    if (K.vib && TIT[k] && !yerel('Haptics', ...HAP[k])) try { webTit(TIT[k]); } catch (e) {}
    if (K.ses) try { sesKur(); if (ac.state !== 'running') ac.resume(); /* iPhone'da aramadan sonra 'interrupted' olur */ SES[k](n); } catch (e) {}
  }
  // ---- Durum: s motorun gerçek durumu, ekrandaki her şey onu olay sırasıyla izler ----
  let no = K.no || 0, s = K.s && K.s.v === 2 ? K.s : null, once = null, kilit = false;
  // Oyunun ağa çıktığı iki adres: kimliksiz ölçüm ve uzaktan ayar. Yalnız uygulamada (geliştirme derlemesi değil) ve yayındaki sitede çalışırlar
  const OLCUM_UC = 'https://dolmus-bulut.nivo-web.workers.dev/v1/olcum', AYAR_UC = 'https://begimb.github.io/puskul/ayar.json';
  const canli = (() => { const P = window.Capacitor; return !!window.fetch && (P?.isNativePlatform?.() ? P.DEBUG !== true : location.hostname === 'begimb.github.io'); })();
  const olcum = canli && !Dk.kapali('olcum') ? Dk.olcumKur({ oyun: 'puskul', h: K.ol = K.ol || {}, sakla: () => kaydet(), gonder: v => fetch(OLCUM_UC, { method: 'POST', keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(v) }).then(r => r.ok || r.status === 400) }) : null;
  kilimHataGit = () => { if (olcum && kilimHata) { olcum.say(Dk.OLCUM.hata, Math.min(kilimHata, 5)); kilimHata = 0; } }; kilimHataGit();
  let rk, sk, st, W, H, dpr, q, kx, ky, kw, kh, rafY, sx, sw, sy, ms, rs, cen = 0, alt = 0, altG = 0, arka, sp = {}, desenC, dolK = '', isikC, isinC, kutC, vurus = null, sonHamle = 0;
  let vy = [], mak = new Map(), rafG = [], isler = [], is = null, parca = [], yazi = [], tak = [], kediCik = 0, sonZin = 0, el = null, onz = null, halka = [], sars = 0, sira = 0, sY = 0, ek = 0, tamG = 0, mekG = 0, mekP = 0, kosu = false, sonSn = 0, kizil, ruh = null, ruhT = 0;
  // Bir ilmeğin dokunma süresi (ms)
  const TK = 25;
  const bugun = (g = 0) => { const t = new Date(); t.setDate(t.getDate() + g); return t.getFullYear() * 10000 + (t.getMonth() + 1) * 100 + t.getDate(); };
  const bolum = n => B[n <= B.length ? n - 1 : 12 + (n - 1 - B.length) % (B.length - 12)];
  const desen = a => M.desen(a.ad, a.palet, a.kenar, a.serit);
  // Çözünürlük telefonun hızına uyar. Kareler yetişmiyorsa (16 kare ortalaması 24 ms üstü) oyun sürerken önce yalnız hareketli tuval (c) bir basamak
  // iner: sahne, kumaş, dolap ve duran makaralar kendi katmanında keskin kalır. Yetmezse ilk boş anda sahne de iner. Kareler hep 30-40 ms arasındaysa
  // sınır çizim değil telefonun kendi ayarıdır (iPhone'un düşük güç modu, saniyede 30 kare): dokunulmaz. Yalnız bu açılış için geçerlidir, saklanmaz
  let keskin = 2.5, dd = 1, ddT = 9, hizT = 0, hizN = -2, hizA = 99, hizU = 0, kucult = 0;
  const hizSil = () => { hizT = hizU = 0; hizN = -2; hizA = 99; }, cvBoy = () => { dd = Math.min(ddT, dpr); cv.width = W * dd; cv.height = H * dd; hizSil(); };
  function hizla(ms) {
    if (kucult || hizN++ < 0) return; hizT += ms; hizA = Math.min(hizA, ms); hizU = Math.max(hizU, ms); if (hizN < 16) return;
    const o = hizT / hizN, sabit = hizA > 30 && hizU < 40; hizSil(); if (o <= 24 || sabit) return;
    if (dd > 1) { ddT = dd > 1.5 ? 1.5 : 1; cvBoy(); sonCiz = 0; } else if (dpr > 1.25) kucult = dpr > 1.5 && o < 33 ? 1.5 : 1.25;
  }
  function boyutla() {
    if (kutE) kutSil(); dpr = Math.min(keskin, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cen = $('cen').offsetHeight; altG = $('alt').offsetHeight; const yan = W > H && H < 560, kisa = H < 720; alt = altG + (yan || $('guc').hidden ? 0 : kisa ? 56 : 64); cvBoy();
    // Tezgâh çerçevesi ilmekle birlikte büyür: her yanda 1,45 ilmek
    // Yarışta iki şerit için tezgâhın üstünde ek yer açılır
    ek = s?.rak && !yan ? (kisa ? 24 : 26) : 0; const ust = cen + 60 + ek, ga = Math.min(W, 640), kasa = kisa ? 126 : Math.max(130, H * (W > H * .8 ? .22 : .135)); // kareye yakın ekran (açık katlanan telefon, yatay tablet): makaralar küçülüp kesilmesin
    q = Math.floor(Math.min((ga - 4) / (EN + 2.9), (H - alt - ust - 24 - 34 - 52 - kasa) / (BOY + 2.9))); kw = q * EN; kh = q * BOY; kx = Math.round((W - kw) / 2); ky = Math.round(ust + 1.45 * q);
    const bos = H - alt - ust - q * (BOY + 2.9) - 24; rs = Math.max(48, Math.min(84, bos * .26)); sw = Math.min(W - 6, Math.max(kw + 3.2 * q, 340)); sx = (W - sw) / 2; rk = Math.min(.5, sw / 1024); sk = Math.min(.5, sw / 1024);
    rafY = Math.round(ky + kh + 1.45 * q + rs * 1.02 + 4 + Math.min(12, bos * .02)); sy = Math.round(rafY + 58 * rk + 10); st = sy + 84 * sk;
    // Yan tutulan telefon: tezgâh solda, raf ve sandık sağda
    if (yan) {
      q = Math.floor((H - 12) / (BOY + 2.9)); kw = q * EN; kh = q * BOY; kx = Math.round(118 + 1.45 * q); ky = Math.round((H - kh) / 2); sx = kx + kw + 1.45 * q + 10; sw = Math.min(W - sx - 6, 460); rk = sk = Math.min(.5, sw / 1024);
      rs = 48; rafY = Math.round(cen + 62 + rs * 1.05); sy = Math.round(rafY + 58 * rk + 6); st = sy + 84 * sk;
    }
    ms = Math.min((sw - 130 * sk) / 4.05, (H - alt - st - 4) / 1.75, 118);
    // Hazır resimler ve durağan sahne yalnız ölçüler değişince yeniden çizilir: aynı ekranda yeni bölüm ya da baştan deneme bunları bekletmez
    const spK = [q, dpr, ms, rs, kw].join(), arK = [W, H, dpr, q, kx, ky, kw, kh, rafY, sx, sw, sy, rk, sk, K.tema].join();
    if (spK !== spAn) { spAn = spK; sp = {}; for (let r = 1; r < 8; r++) { for (let v = 0; v < 3; v++) sp[`i${r}${v}`] = C.ilmek(r, q * dpr, v); sp['a' + r] = C.acik(r, q * dpr, dpr); } sp.kap = C.makara(1, ms * dpr, 1, true); sp.yuva = C.yuva(rs * .92 * dpr); sp.tarak = C.tarak(kw + 14, 24, dpr); sp.bon = C.boncuk(q * 1.5 * dpr); sp.altin = C.mekik(24 * dpr, 0); kizil = C.kizil();
    // Boş raf yerinde duran soluk makara silueti: rafın makara beklediği ve kaç yer kaldığı ilk bakışta okunur
    { const m = C.makara(1, rs * dpr, 1), g = (sp.hayal = C.tuval(m.width, m.height)).getContext('2d'); g.drawImage(m, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff6e2'; g.fillRect(0, 0, m.width, m.height); } }
    if (arK !== arAn) { arAn = arK; temaEksik(K.tema); arka = C.sahne({ W, H, dpr, q, kx, ky, kw, kh, rafY, sx, sw, sy, rk, sk, tema: K.tema }); arka.id = 'ca'; arka.setAttribute('aria-hidden', 'true'); $('ca').replaceWith(arka); isikC = C.kumasIsik(kw, kh); yerlestir(kumE, kx, ky, kw, kh); yerlestir(dolE, sx + 60 * sk, st, sw - 120 * sk, H - st); dolK = ''; } desenCiz(); if (s) { kumasKur(); mak.forEach(m => { const h = hedef(m); if (h) [m.x, m.y, m.o] = h; }); }
  }
  // Makara resimleri ilk gerektiğinde çizilir: 9 doluluk adımı, 7 renk
  const makR = (r, d) => sp[`m${r}${d}`] = sp[`m${r}${d}`] || C.makara(r, ms * dpr, d / 8), mekR = r => sp['k' + r] = sp['k' + r] || C.mekik(Math.max(22, q) * dpr, r);
  // Desen kâğıdı bölüm boyunca değişmez: durağan sahnenin (arka) üstüne bir kez basılır, her karede ayrıca çizilmez
  const desenCiz = () => { if (!s) return; desenC = C.desen(s.d, EN, BOY, q, dpr); const g = arka.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.imageSmoothingQuality = x.imageSmoothingQuality; g.drawImage(desenC, kx, ky, kw, kh); };
  // Dokunan kumaş (ck) ve dolabın içi (cd) kendi küçük katmanlarındadır. Oyun sürerken tam ekran sahne (ca) hiç değişmez: telefon,
  // tek ilmek değişse bile değişen tuvalin tamamını ekrana yeniden yollar. Tuval tam piksele oturur; X, Y tuvalin ekrandaki piksel yeri
  const kumE = $('ck'), dolE = $('cd');
  function yerlestir(c, X, Y, w, h) { c.X = Math.floor(X * dpr); c.Y = Math.floor(Y * dpr); c.width = Math.max(1, Math.ceil((X + w) * dpr) - c.X); c.height = Math.max(1, Math.ceil((Y + h) * dpr) - c.Y); c.style.cssText = `left:${c.X / dpr}px;top:${c.Y / dpr}px;width:${c.width / dpr}px;height:${c.height / dpr}px`; }
  const ilR = i => sp[`i${s.d[i]}${(i * 7) % 3}`];
  function kumasBas(i) { const [X, Y] = yerI(i), a = Math.ceil(q * dpr); kumE.getContext('2d').drawImage(ilR(i), Math.round(X * dpr) - kumE.X, Math.round(Y * dpr) - kumE.Y, a, a); }
  function kumasKur() { kumE.getContext('2d').clearRect(0, 0, kumE.width, kumE.height); tak = tak.filter(t => t.p); for (let c = 0; c < EN; c++) for (let r = 0; r < vy[c]; r++) kumasBas(r * EN + c); }
  const yerI = i => [kx + i % EN * q, ky + (BOY - 1 - Math.floor(i / EN)) * q];
  const sutX = k => sx + sw / 2 + (k - (s.yig.length - 1) / 2) * Math.min(ms * 1.12, (sw - 130 * sk) / s.yig.length), kedW = () => s.yer > 6 ? 0 : Math.min(88, rs * 1.18), rafX = i => sx + 6 + (sw - 12 - kedW() * .84) / 2 + (i - (s.yer - 1) / 2) * Math.min(rs * 1.12, (sw - 20 - kedW() * .84) / s.yer);
  function hedef(m) { // [x, alt y, ölçek]
    if (m.yer === 'yigin') { const k = s.yig.findIndex(y => y.some(z => z.id === m.id)); if (k < 0) return null; const i = s.yig[k].findIndex(z => z.id === m.id); return [sutX(k), st + ms * (1.04 + i * .58), i ? .84 : 1]; }
    if (m.yer === 'raf') { const i = rafG.indexOf(m.id); return [rafX(i), rafY + 5, rs / ms]; }
    if (m.yer === 'tezgah') return [Math.min(W - ms * .33, kx + kw + 6), ky + kh + 34, .66];
    return null;
  }
  // zum: TAM ve zincirde kısa yakınlaşma; giris: bölüm açılırken desenin alttan üste belirmesi; danR: kazanınca dans eden kedi
  let zum = 0, giris = 1; const danR = new Image(); danR.src = 'g/ked-dans.webp';
  function kurGoruntu(gir) { dolK = ''; kosT = 0; zum = 0; giris = gir && !az ? 0 : 1; mak.clear(); rafG = s.raf.map(m => m.id); vy = s.y.slice(); isler = []; is = null; parca = []; yazi = []; tak = []; vurus = null; kutC = null; s.yig.flat().forEach(m => mak.set(m.id, { ...m, top: m.n, yer: 'yigin' })); s.raf.forEach(m => mak.set(m.id, { ...m, top: Math.max(m.n, m.top || 14), yer: 'raf' })); kediCik = s.kedi; tamG = s.tam; mekG = s.mek; kosu = false; ruh = null; onz = null; halka = []; sars = 0; mak.forEach(m => { const h = hedef(m); [m.x, m.y, m.o] = h; }); if (gir && !az) s.yig.forEach((y, k) => y.forEach((m, i) => { const o = mak.get(m.id); o.y += ms * (1.2 + k * .5 + i * .3); o.kon = 1.6; })); desenCiz(); kumasKur(); }
  // Süre: ilk dokunuşta başlar; canlandırmada, pencerede ve uygulama arkadayken durur
  const saat = () => s.a.sn && s.hamle && !kilit && s.kal > 0 && !ortulu();

  // ---- Çizim ----
  let son = 0, uyan = 0, raf = 0; const kipir = (t = 0) => { uyan = Math.max(uyan, performance.now() + t); if (!raf) { son = performance.now(); raf = requestAnimationFrame(don); } };
  function don(z) {
    raf = 0; const dt = Math.max(0, Math.min(50, z - son)); if (!kutE && z - son < 1000) hizla(z - son); son = z; ilerle(dt, z);
    const hareket = is || isler.length || parca.length || yazi.length || tak.length || halka.length || z < uyan || vurus, acik = !document.hidden && !ortulu(), bekle = acik && (el != null || s.kedi || mekG || s.a.kedi && s.dokunan > 80), sa = acik && saat();
    // Yalnız saat işlerken (ip saniyede birkaç piksel kısalır) saniyede 15 kare yeter; yarışta ve son 10 saniyede her kare çizilir
    if (hareket || bekle || !sa || s.rak || s.kal <= 10000 || z - sonCiz >= 60) { ciz(z); sonCiz = z; }
    if (kucult && !is && !isler.length && !onz) { keskin = kucult; kucult = 0; boyutla(); ciz(z); }
    if (hareket || bekle || sa) raf = requestAnimationFrame(don);
  }
  let sonCiz = 0, sonTf = '', spAn = '', arAn = '';
  // Parçacık: kısa kıvrık iplik, dönerek düşer
  const sac = (X, Y, n, r, v = 160) => { if (az) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, k = v * (.3 + Math.random() * .7); parca.push({ x: X, y: Y, a: Math.cos(a) * k, b: Math.sin(a) * k - v * .4, t: 0, m: .5 + Math.random() * .5, r: r[i % r.length], w: 3 + Math.random() * 3, q: a, d: (Math.random() - .5) * 14 }); } };
  // Dört kollu pırıltı
  const piril = (X, Y, n, g, r = ['#ffffff', '#fff3b0', '#ffd84a']) => { if (az) return; for (let i = 0; i < n; i++) parca.push({ y4: 1, x: X + (Math.random() - .5) * g, y: Y + (Math.random() - .5) * g * .6, a: 0, b: -16, t: -Math.random() * .25, m: .45 + Math.random() * .4, r: r[i % r.length], w: 6 + Math.random() * 9, q: Math.random() * 1.5, d: 2 }); };
  function ilerle(dt, z) {
    let hareket = false;
    mak.forEach((m, id) => { const h = hedef(m); if (!h) return; const e = az ? 1 : 1 - Math.pow(.0000012, dt / 1000); for (const [k, v] of [['x', h[0]], ['y', h[1]], ['o', h[2]]]) { m[k] += (v - m[k]) * e; if (Math.abs(v - m[k]) > .3) hareket = true; } if (m.sal > 0) { m.sal -= dt / 300; hareket = true; } if (m.uc > 0) { m.uc -= dt / 330; hareket = true; if (m.uc <= 0) m.kon = 1; } if (m.kon > 0) { m.kon -= dt / 260; hareket = true; } });
    if (vurus && (vurus.t += dt / 240) >= 1) vurus = null;
    if (hareket) uyan = Math.max(uyan, z + 60); if (ruh && z > ruhT) ruh = null; yuzYaz(); kediYaz();
    if (saat() && !is && !isler.length) { s.kal = Math.max(0, s.kal - dt); const n = Math.ceil(s.kal / 1000); if (n <= 10 && n !== sonSn && n) cal('tik', n); if (n === 10 && sonSn > 10) yazi.push({ m: '10!', x: kx + kw / 2, y: ky + kh * .4, t: 0, b: 54 }); sonSn = n; if (!s.kal && Dk.sonSans(s)) { cal('altin'); ruhla('sevinc', 1200); yazi.push({ m: L().sureY(10), x: kx + kw / 2, y: ky + 60, t: 0, b: 44 }); sonSn = 11; } if (!s.kal) { kilit = true; onz = null; isler.push({ tur: 'son', b: 'kaybetti' }); kaydet(); } }
    if (sars > 0 || zum > 0) uyan = Math.max(uyan, z + 60); if (sars > 0) sars -= dt / 260; if (zum > 0) zum = Math.max(0, zum - dt / 340); if (giris < 1) { if (!$('vs').className) giris = Math.min(1, giris + dt / 620); uyan = Math.max(uyan, z + 60); } if (mekP > 0) mekP -= dt / 500; halka = halka.filter(h => (h.t += dt / 420) < 1);
    let kalan = dt * (1 + isler.length * .5) * (az ? 4 : kosu ? 1.8 : 1);
    while (kalan > 0 && (is || isler.length)) { if (!is) basla1(isler.shift()); const v = Math.min(kalan, is.sure - is.t); is.t += v; kalan -= Math.max(v, .01); adim(); if (is.t >= is.sure) { const f = is.son; is = null; f && f(); } }
    parca = parca.filter(p => { p.t += dt / 1000; p.x += p.a * dt / 1000; p.y += p.b * dt / 1000; if (!p.y4) p.b += (p.k ? 260 : p.lif ? 130 : 420) * dt / 1000; return p.t < p.m; });
    yazi = yazi.filter(y => (y.t += dt / 1000) < 1.1); tak = tak.filter(t => { t.t += dt / (t.p ? 380 : 190); if (t.t < 1) return true; if (!t.p) kumasBas(t.i); }); if (kediCik > 0 && kediCik < 1) { kediCik = Math.min(1, kediCik + dt / 520); uyan = z + 60; }
  }
  function basla1(o) {
    is = { o, t: 0, sure: 0, i: 0 }; const m = mak.get(o.id);
    if (o.tur === 'patla') { ruhla('sevinc', 1200); kediKos(); // boncuk: kısa donma, dalga, sarsıntı; ilmekler yukarı fırlar
      const [X, Y] = yerI(o.i); cal('patla'); is.once = 80; is.sure = 80 + o.h.length * TK + 160; sars = 1; halka.push({ x: X + q / 2, y: Y + q / 2, t: 0 }, { x: X + q / 2, y: Y + q / 2, t: -.25 }); piril(X + q / 2, Y + q / 2, 14, q * 6, ['#ffffff', '#bfe8ff', '#6cc4f5']); sac(X + q / 2, Y + q / 2, 16, ['#2b7de0', '#ffffff', '#9ad4ff'], 260); dus(o.b);
    } else if (o.tur === 'altin') {
      cal('altin'); m.yer = 'tezgah'; m.uc = 1; rafG = rafG.filter(i => i !== o.id); mekG = s.mek; tamG = s.tam; is.once = 200; is.sure = 200 + o.h.length * TK + 60; dus(o.b); is.son = () => { sac(m.x, m.y - ms * .3, 18, ['#ffd05a', '#fff3c4', '#f0ae24'], 220); mak.delete(o.id); };
    } else if (o.h) {
      m.yer = 'tezgah'; m.uc = 1; if (o.tur === 'devam') { rafG = rafG.filter(i => i !== o.id); }
      is.once = 95; is.sure = is.once + o.h.length * TK + 45;
      is.son = () => { if (o.tam) tamOl(m, o); if (!m.n) { sac(m.x, m.y - ms * .3, 12, [C.RENK[m.r][0], C.RENK[m.r][1]], 150); mak.delete(o.id); } else if (o.tur === 'devam') { m.yer = 'raf'; m.uc = 1; rafG.push(o.id); } };
      if (o.tur === 'devam') { if (!az) { zum = Math.min(1, .35 + o.zin * .15); halka.push({ x: m.x, y: m.y - ms * .3, t: 0, r: C.RENK[m.r][1] }); } cal('zincir', o.zin); if (o.zin === 3) { kediKos(); gorevOlay({ zincir: 1 }); } if (!kosu && o.zin > 2 && o.zin > sonZin) { yazi = yazi.filter(y => !y.zin && !y.tam); yazi.push({ zin: 1, m: L().zin(o.zin), x: kx + kw / 2, y: ky + kh * .45, t: 0, b: 30 + Math.min(o.zin, 5) * 3 }); if (o.zin > 2) yazi.push({ zin: 1, m: L().ov[Math.min(2, o.zin - 3)], x: kx + kw / 2, y: ky + kh * .45 + 42, t: -.1, b: 26 }); } sonZin = o.zin; } else if (o.tur === 'yolla') sonZin = 0;
    } else if (o.tur === 'raf') { m.yer = 'raf'; m.uc = 1; rafG.push(o.id); cal('raf'); is.sure = 90; }
    else if (o.tur === 'kedi') { ruhla('telas', 1500); kediCik = .01; cal('miyav'); ipucu(L().kediG, 1500); is.sure = 260; }
    else if (o.tur === 'kosu') { kosu = true; kediKos(); cal('zincir', 4); $('ipucu').classList.remove('a'); yazi = yazi.filter(y => !y.zin && !y.tam); yazi.push({ m: L().kosu, x: kx + kw / 2, y: ky + kh * .4, t: 0, b: 40 }); is.sure = 200; }
    else if (o.tur === 'son') { is.sure = o.b === 'kazandi' ? 2300 : 1300; $('ipucu').classList.remove('a'); ruhla(o.b === 'kazandi' ? 'sevinc' : 'uzgun', 1e7); document.body.classList.toggle('kutla', o.b === 'kazandi'); if (o.b === 'kazandi') { cal('kazan'); yazi = []; vurus = { r: BOY - 1, t: 0 }; kutC = C.tuval(1, 1); C.kucuk(kutC, s.d, EN, BOY, Math.round(q * dpr)); } else { cal('kaybet'); sars = 1; yazi = []; } is.son = () => (o.b === 'kazandi' ? kazandi : kaybetti)(); }
  }
  // Bedava ilmeklerin ipi bu makaralardan düşer
  function dus(b) { for (const id in b) { const m = mak.get(+id); if (!m) continue; m.n -= b[id]; m.kon = 1; if (m.yer === 'raf' || m.yer === 'tezgah') yazi.push({ m: '-' + b[id], x: m.x, y: m.y - ms * m.o, t: 0, b: 20 }); if (m.n <= 0) { sac(m.x, m.y - ms * .3, 14, [C.RENK[m.r][0], C.RENK[m.r][1]], 170); mak.delete(+id); rafG = rafG.filter(i => i !== +id); } } }
  function tamOl(m, o) {
    cal('tam', o.tam); gorevOlay({ tam: 1 }); ruhla('sevinc', 1100); if (!az) { zum = 1; halka.push({ x: m.x, y: m.y - ms * .3, t: 0, r: '#ffe27a' }, { x: m.x, y: m.y - ms * .3, t: -.22, r: '#fff6e2' }); } piril(m.x, m.y - ms * .3, 10, 90); sac(m.x, m.y - ms * .3, 14, ['#ffd05a', '#fff3c4', '#f0ae24'], 220); yazi = yazi.filter(y => !y.tam); yazi.push({ tam: 1, m: L().tam + (s.a.sn ? ' ' + L().sureY(Dk.tamSn(s)) : ''), x: Math.min(W - (s.a.sn ? 108 : 70), m.x - 20), y: ky + kh - 14, t: 0, b: 32 });
    tamG = o.mek ? 0 : o.tam; mekP = 1; if (o.mek) { mekG = 1; cal('altin'); kediKos(); if (!K.gor.mek) { K.gor.mek = 1; ipucu(L().mekN, 3500); } }
  }
  function adim() {
    const o = is.o; if (!o.h) return; const m = mak.get(o.id), n = Math.min(o.h.length, Math.floor((is.t - is.once) / TK) + 1);
    while (is.i < n && is.t >= is.once) { const i = o.h[is.i++], c = i % EN, r = Math.floor(i / EN); vy[c] = r + 1; if (m && s.d[i] === m.r) m.n--; tak.push({ i, t: 0 }); if (!az && !(is.i % 2)) { const [X, Y] = yerI(i), R = C.RENK[s.d[i]]; parca.push({ lif: 1, x: X + q / 2, y: Y + q * .3, a: (Math.random() - .5) * 70, b: -50 - Math.random() * 50, t: 0, m: .5 + Math.random() * .3, r: R[Math.random() < .5 ? 1 : 3], w: 1.6 + Math.random() * 1.8 }); } if (is.i % 2) cal('ilmek', is.i / 2 | 0); if (vy.every(v => v > r)) { cal('sira'); vurus = { r, t: 0 }; piril(kx + kw / 2, ky + (BOY - .5 - r) * q, 9, kw * 1.05); tak.push({ i: r * EN, t: 0, p: 1 }); } }
  }
  function makCiz(m, x) {
    const a = ms * m.o, d = m.n ? Math.max(1, Math.min(8, Math.ceil(m.n / m.top * 8))) : 0, kap = m.kap && m.yer === 'yigin' && !onde(m.id), uc = Math.max(0, m.uc || 0), kon = az ? 0 : Math.max(0, m.kon || 0);
    const kay = !az && m.yer === 'raf' && is?.o.tur === 'son' && is.o.b === 'kaybetti' ? Math.sin(is.t / 22 + m.id) * 4 * (1 - is.t / is.sure) : 0, X = m.x + kay + (m.sal > 0 ? Math.sin(m.sal * 25) * 6 * m.sal : 0), Y = m.y - (az ? 0 : Math.sin(uc * Math.PI) * 46), bu = onz?.id === m.id ? .08 : 0, yay = Math.sin(kon * 9) * .12 * kon, e = m.yer === 'tezgah' && !uc && is?.o.id === m.id ? Math.sin(is.t / 45) * .035 : az ? 0 : Math.sin(uc * Math.PI * 2) * .2;
    x.save(); x.translate(X, Y); x.rotate(e); x.scale(1 + yay + bu, 1 - yay + bu); x.drawImage(kap ? sp.kap : makR(m.r, d), -a / 2, -a * 1.02, a, a * 1.1);
    x.font = `700 ${Math.round(a * .37)}px Fredoka,sans-serif`; x.textAlign = 'center'; x.lineWidth = a * .12; x.lineJoin = 'round'; x.strokeStyle = kap ? '#7a0d22' : C.RENK[m.r][4]; const t = kap ? '?' : m.n, y = (kap ? -a * .34 : -a * .47) + C.orta(a * .37); x.strokeText(t, 0, y + a * .018); x.fillStyle = '#fff'; x.fillText(t, 0, y); x.restore();
  }
  const onde = id => s.yig.some(y => y[0]?.id === id);
  // Kutlamanın arkası: donmuş oyun, karartma ve dönen ışık. Üçü ayrı katmandır, tarayıcı onları yeniden boyamadan karıştırır ve döndürür
  let kutE = null; const kutSil = () => { if (kutE) { kutE.remove(); kutE = null; } };
  function kutKat() {
    const c = C.tuval(cv.width, cv.height), R = Math.max(W, 420) * .95; c.getContext('2d').drawImage(cv, 0, 0); isinC = isinC || C.isinlar(300); isinC.style.width = isinC.style.height = 2 * R + 'px';
    kutE = document.createElement('div'); kutE.id = 'kut'; kutE.setAttribute('aria-hidden', 'true'); kutE.append(c, document.createElement('b'), isinC); cv.before(kutE);
  }
  // Kutlama: ışık kilimi tarar, kilim tezgâhtan kalkıp öne gelir ve dalgalanır
  function kutlama(z0) {
    const t = is.t, h = (a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))), g = h(600, 1100), y = 1 - Math.pow(1 - g, 3), cx = kx + kw / 2 + y * (W - 2 * kx - kw) / 2, cy = ky + kh / 2 + y * (H * .37 - ky - kh / 2), o = 1 + y * .1, S = 26, kw2 = kw * o, kh2 = (kh + 2 * C.SAC * q) * o, dalga = az ? 0 : 5 * y * (1 - h(1700, 2300) * .6);
    if (g > 0 && kutE) {
      const [, kr2, is2] = kutE.children, R = Math.max(W, 420) * .95; kr2.style.opacity = .62 * y; is2.style.opacity = .6 * y; is2.style.transform = `translate(${cx - R}px,${cy - R}px) rotate(${az ? 0 : t / 2600}rad)`;
      for (let i = 0; i < S; i++) { const w = kutC.width / S, f = i * .42 + t / 170, dy = Math.sin(f) * dalga, X = cx - kw2 / 2 + i * kw2 / S; x.drawImage(kutC, i * w, 0, w, kutC.height, X, cy - kh2 / 2 + dy, kw2 / S + .6, kh2); const k = Math.cos(f) * .13 * y; x.fillStyle = k > 0 ? `rgba(255,243,196,${k})` : `rgba(42,18,6,${-k})`; x.fillRect(X, cy - kh2 / 2 + C.SAC * q * o + dy, kw2 / S + .6, kh * o); }
      if (!is.sac && t > 850) { is.sac = 1; if (!az) for (let i = 0; i < 90; i++) { const sol = i % 2; parca.push({ k: 6 + Math.random() * 8, x: sol ? -10 : W + 10, y: H * .55, a: (sol ? 1 : -1) * (60 + Math.random() * 360), b: -260 - Math.random() * 420, t: 0, m: 1.6 + Math.random(), r: C.RENK[1 + i % 7][i % 3 ? 0 : 1], w: 7 + Math.random() * 6, q: Math.random() * 6, d: (Math.random() - .5) * 12 }); } piril(cx, cy, 26, kw2 * 1.2); }
      const kz = h(820, 1150); if (kz > 0) { const b = Math.min(W * .5, 230, H * .28), zip = az ? 0 : Math.abs(Math.sin((t - 1150) / 170)) * 26 * (t > 1150 ? 1 : 0), e = 1 - Math.pow(1 - kz, 3); const kr = s.rak === 'tekir' && Kr.resim(s.kisi, 'sevinc'), Y = H + 14 + (1 - e) * b * 1.3 - zip; if (kr) x.drawImage(kr, cx - b * .55, Y - b * .95, b * 1.1, b * 1.1); else if (danR.naturalWidth) { const w = danR.width / 12, k = az ? 0 : Math.floor(t / 85) % 12, bw = b * 1.15, bh = bw * danR.height / w; x.drawImage(danR, k * w, 0, w, danR.height, cx - bw / 2, H + 14 + (1 - e) * b * 1.3 - bh, bw, bh); } else C.kedi(x, cx, Y, b, z0, 'mutlu'); }
    } else { const k = h(150, 600); if (k > 0) { x.save(); x.beginPath(); x.rect(kx, ky, kw, kh); x.clip(); x.translate(kx - 90 + k * (kw + 220), ky + kh / 2); x.rotate(.45); x.fillStyle = C.gec(x, -45, 0, 45, 0, '#fff3c400', '#fff3c499', '#fff3c400'); x.fillRect(-45, -kh, 90, kh * 2); x.restore(); } }
  }
  // Dolabın içi: arkadaki makaralar, üstlerindeki gölge ve ön eşik. Yalnız biri bir pikselden çok kıpırdayınca ya da değişince yeniden çizilir
  // Öndeki makara kıpırdamıyorsa o da dolabın katmanına basılır: her karede yeniden çizilmez
  const duran = m => { const h = m.yer === 'yigin' && !(m.kon > 0 || m.sal > 0 || m.uc > 0) && onz?.id !== m.id && hedef(m); return !!h && Math.abs(h[0] - m.x) < .3 && Math.abs(h[1] - m.y) < .3; };
  function dolapCiz(ar, on) {
    const esik = alt > altG ? H - alt - 5 : H, k = esik + ar.map(m => [m.id, m.n, Math.round(m.x * dpr), Math.round(m.y * dpr), m.o.toFixed(2), m.kap && !onde(m.id) ? 1 : 0, m.kon > 0 ? m.kon : 0, m.sal > 0 ? m.sal : 0, m.uc > 0 ? m.uc : 0, onz?.id === m.id ? 1 : 0]).join('|') + '#' + on.map(m => [m.id, m.n, Math.round(m.x * dpr), Math.round(m.y * dpr)]).join('|');
    if (k === dolK) return; dolK = k;
    const g = dolE.getContext('2d'), x0 = dolE.X / dpr, en = dolE.width / dpr; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, dolE.width, dolE.height); g.setTransform(dpr, 0, 0, dpr, -dolE.X, -dolE.Y); ar.forEach(m => makCiz(m, g));
    g.fillStyle = C.gec(g, 0, st + ms * .9, 0, Math.max(esik - 2, st + ms * 1.5), [0, '#2a0f0422'], [.5, '#2a0f0466'], [1, '#1c0a05f5']); g.fillRect(x0, st, en, H - st);
    // Güç düğmeleri dolabın ön eşiğine oturur; arkadaki makaralar eşiğin ardında karanlığa iner, düğmelerin altında yarım sayı kalmaz
    if (alt > altG) { g.fillStyle = C.gec(g, 0, esik - 12, 0, esik, '#1c0a0500', '#1c0a05cc'); g.fillRect(x0, esik - 12, en, 12); g.fillStyle = C.gec(g, 0, esik, 0, H, [0, '#f0bd7c'], [.05, '#c98544'], [.12, '#8a4d22'], [.6, '#5e2f12'], [1, '#3f1d0a']); g.fillRect(x0, esik, en, H - esik); g.fillStyle = '#ffe3b566'; g.fillRect(x0, esik + 1, en, 1.5); }
    on.forEach(m => makCiz(m, g));
  }
  function ciz(z = performance.now()) {
    // Sarsıntı ve yakınlaşma bütün katmanlara birden (#kat) CSS dönüşümüyle verilir: tarayıcı hazır resmi kaydırır, tuvallere yeniden bir şey çizilmez.
    // Sarsarken hafif büyür ki kenarda boşluk açılmasın
    const sa = az ? 0 : Math.max(0, sars), zo = (az ? 0 : Math.sin(Math.min(1, zum) * Math.PI) * .016) + Math.min(1, sa) * .026, tf = zo ? `translate(${(Math.sin(z / 14) * 5 * sa).toFixed(2)}px,${(Math.cos(z / 11) * 4 * sa).toFixed(2)}px) scale(${(1 + zo).toFixed(4)})` : '';
    if (tf !== sonTf) { sonTf = tf; const k = $('kat').style; k.transformOrigin = `${kx + kw / 2}px ${ky + kh / 2}px`; k.transform = tf; }
    x.setTransform(dd, 0, 0, dd, 0, 0);
    // Önce durağan sahnede değişen varsa o basılır
    let onl = []; const l = [...mak.values()], ar = [], kal = new Set(); s.yig.forEach(y => { for (let i = y.length - 1; i >= 0; i--) { const m = mak.get(y[i].id); if (m) kal.add(m.id); if (m && m.yer === 'yigin' && m.y - ms < H) (i ? ar : onl).push(m); } }); l.forEach(m => { if (m.yer === 'yigin' && !kal.has(m.id)) onl.push(m); }); const dur = onl.filter(duran); onl = onl.filter(m => !dur.includes(m)); dolapCiz(ar, dur);
    // Durağan sahne (arka) oyun tuvalinin altında ayrı bir katmandır: her karede tüm ekranı yeniden basmak yerine tuval silinir.
    // Kutlamada kilim havalanınca altındaki oyun donar (kutKat): tuvale yalnız kilim, kedi ve konfeti çizilir
    const kut = is?.o.tur === 'son' && is.o.b === 'kazandi', don2 = kut && is.t > 600; sil = () => x.clearRect(0, 0, W + 1, H + 1);
    // Donan resme uçuşan parçacık ve halka girmez, yoksa arkada asılı kalırlar
    if (!don2) kutSil(); else if (!kutE) { halka = []; sil(); tezgahCiz(z, l, onl); kutKat(); }
    sil(); if (!don2) tezgahCiz(z, l, onl); if (kut) kutlama(z);
    // Kaybedince kenarlar kızarır, dolan raf parlar
    else if (is?.o.tur === 'son') { const k = Math.min(1, is.t / 200); x.globalAlpha = .75 * k; x.drawImage(kizil, 0, 0, W, H); if (s.a.sn && s.kal <= 0) x.globalAlpha = 0; x.globalAlpha *= .6 + (az ? 0 : Math.sin(z / 70) * .3); x.strokeStyle = '#ff3b4a'; x.lineWidth = 5; C.rr(x, sx + 8, rafY - rs * 1.08, sw - 16 - kedW() * .84, rs * 1.25, 16); x.stroke(); x.globalAlpha = 1; }
    ustCiz(z);
  }
  // Tezgâh, raf, dolabın önü, mekik: oyunun hareketli yarısı
  function tezgahCiz(z, l, onl) {
    // Bölüm açılırken desen köşeden köşeye ilmek ilmek belirir
    if (giris < 1) { const w = desenC.width / EN, h = desenC.height / BOY; x.fillStyle = '#5a3a20'; x.fillRect(kx, ky, kw, kh); for (let i = 0; i < N; i++) { const c = i % EN, v = BOY - 1 - Math.floor(i / EN), k = Math.max(0, Math.min(1, giris * 2.6 - (c + BOY - 1 - v) / (EN + BOY) * 1.6)); if (!k) continue; const o = k < .7 ? k / .7 * 1.14 : 1.14 - (k - .7) / .3 * .14, X = kx + (c + .5) * q, Y = ky + (v + .5) * q; x.drawImage(desenC, c * w, v * h, w, h, X - q * o / 2, Y - q * o / 2, q * o, q * o); } }
    // Dokunmuş kumaşın üst kenarı desen kâğıdına ince gölge düşürür. Kumaş kendi katmanındadır; bölüm açılışında üstü örtüldüğü için oradan alınır
    if (giris < 1) for (let c = 0; c < EN; c++) if (vy[c]) { const X = kx + c * q, Y = ky + (BOY - vy[c]) * q, h = vy[c] * q; x.drawImage(kumE, Math.max(0, X * dpr - kumE.X), Math.max(0, Y * dpr - kumE.Y), Math.min(q * dpr, kumE.width), Math.min(h * dpr, kumE.height), X, Y, q, h); }
    for (let c = 0; c < EN; c++) if (vy[c] && vy[c] < BOY) { const Y = ky + (BOY - vy[c]) * q; for (let k = 0; k < 4; k++) { x.fillStyle = `rgba(42,18,6,${.22 - k * .05})`; x.fillRect(kx + c * q, Y - 1.5 * (k + 1), q, 1.5); } }
    tak.forEach(t => { if (t.t < 0 || t.p) return; const [X, Y] = yerI(t.i), k = t.t, g = k < .6 ? .7 + k / .6 * .38 : 1.08 - (k - .6) * .2, b = k < .6 ? 1.35 - k / .6 * .43 : .92 + (k - .6) * .2; x.save(); x.translate(X + q / 2, Y + q - (1 - k) * 5); if (!az) x.scale(g, b); x.drawImage(ilR(t.i), -q / 2, -q, q, q); if (k < .5) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = .35 * (1 - k * 2); x.drawImage(ilR(t.i), -q / 2, -q, q, q); } x.restore(); });
    // Biten sıradan geçen ışık bandı
    tak.forEach(t => { if (!t.p) return; const [, Y] = yerI(t.i), X = kx - 60 + t.t * (kw + 120); x.save(); x.beginPath(); x.rect(kx, Y, kw, q); x.clip(); x.fillStyle = C.gec(x, X - 34, 0, X + 34, 0, '#fff3c400', '#fff3c4aa', '#fff3c400'); x.fillRect(X - 34, Y, 68, q); x.restore(); });
    // Kenar gölgesi: ortası boş olduğu için yalnız üst, sol ve sağ şerit çizilir
    x.drawImage(isikC, 0, 0, kw + 12, 16, kx - 6, ky - 6, kw + 12, 16); x.drawImage(isikC, 0, 16, 14, kh - 4, kx - 6, ky + 10, 14, kh - 4); x.drawImage(isikC, kw - 2, 16, 14, kh - 4, kx + kw - 8, ky + 10, 14, kh - 4);
    // Sırası gelen ilmekler: öndeki bir makarayla dokunabilecekler hafifçe nefes alır
    const on = new Set(s.yig.map(y => y[0] && !y[0].kap0 && y[0].r)), can = !az && z - sonHamle < 7000 ? Math.sin((z - sonHamle) / 220) * .045 + .02 : 0;
    if (giris >= .6) for (let c = 0; c < EN; c++) if (vy[c] < BOY) { const i = vy[c] * EN + c, [X, Y] = yerI(i), k = q * 1.3 * (1 + (on.has(s.d[i]) ? can : 0)); x.drawImage(sp['a' + s.d[i]], X + q / 2 - k / 2, Y + q / 2 - k / 2, k, k); }
    // Nazar boncukları: dokunana kadar parlar
    if (giris >= .8) s.bon.forEach(i => { const c = i % EN; if (vy[c] > Math.floor(i / EN)) return; const [X, Y] = yerI(i), k = q * 1.42 * (1 + (az ? 0 : Math.sin(z / 300 + i) * .05)); x.drawImage(sp.bon, X + q / 2 - k / 2, Y + q / 2 - k / 2, k, k); });
    // Basılı makaranın dokuyacağı ilmekler
    if (onz) { x.lineWidth = 2.6; for (const i of onz.h) { const [X, Y] = yerI(i); x.fillStyle = '#ffd05a66'; x.strokeStyle = '#fff3c4'; C.rr(x, X + 1.5, Y + 1.5, q - 3, q - 3, q * .24); x.fill(); x.stroke(); } }
    halka.forEach(h => { if (h.t < 0) return; const R = q * (.6 + h.t * 5); x.globalAlpha = (1 - h.t) * .9; x.strokeStyle = h.r || '#bee8ff'; x.lineWidth = 9 * (1 - h.t) + 1; x.beginPath(); x.arc(h.x, h.y, R, 0, 7); x.stroke(); }); x.globalAlpha = 1;
    if (vurus && !az) { const t = vurus.t, Y = ky + (BOY - 1 - vurus.r) * q - 20 + Math.sin(Math.min(1, t * 1.6) * Math.PI) * 11; x.globalAlpha = Math.min(1, t * 8, (1 - t) * 5); x.drawImage(sp.tarak, kx - 7, Y, kw + 14, 24); x.globalAlpha = 1; }
    // Raf yerleri: ahşapta oyuk. Tek yer kaldıysa kızarır
    x.globalAlpha = .13; for (let i = rafG.length; i < s.yer - (kediCik > 0 ? 1 : 0); i++) x.drawImage(sp.hayal, rafX(i) - rs / 2, rafY + 5 - rs * 1.02, rs, rs * 1.1); x.globalAlpha = 1;
    const dolu = rafG.length + (kediCik > 0 ? 1 : 0), son1 = s.yer - dolu === 1; for (let i = 0; i < s.yer; i++) { const X = rafX(i), w = rs * .92, h = w * sp.yuva.height / sp.yuva.width; if (son1 && i >= rafG.length) { const R = rs * (.75 + (az ? 0 : Math.sin(z / 180) * .1)); x.fillStyle = C.isik(x, X, rafY - 2, R, '#ff2038ee', '#ff203800'); x.save(); x.translate(0, rafY - 2); x.scale(1, .42); x.translate(0, -rafY + 2); x.fillRect(X - R, rafY - R, 2 * R, 2 * R); x.restore(); } x.drawImage(sp.yuva, X - w / 2, rafY - h * .55, w, h); }
    // Kedi rafın ucundan kalkıp son yere atlar ve uyur
    if (kediCik > 0) { const t = 1 - kediCik; C.kedi(x, rafX(s.yer - 1) + t * kedW(), rafY + 5 - Math.sin(t * 3.1) * 70, rs * 1.02, z); }
    kosCiz(z); if (s.a.tam) gosterge(z); if (s.a.sn) saatCiz(z);
    // Dolabın önündeki makaralar
    onl.forEach(m => makCiz(m, x));
    // Bağlı makaraların ipi; eşi daha aşağıdaysa makaranın üstünde düğüm
    const bg = {}; s.yig.flat().forEach(m => m.bag && (bg[m.bag] = bg[m.bag] || []).push(mak.get(m.id))); for (const k in bg) if (bg[k].length === 2 && Math.max(bg[k][0].y, bg[k][1].y) - ms * .6 < H - alt) { const [a, b] = bg[k], Ya = a.y - ms * a.o * .22, Yb = b.y - ms * b.o * .22, ip = (w, r, d) => { x.strokeStyle = r; x.lineWidth = w; x.lineCap = d ? 'butt' : 'round'; x.setLineDash(d || []); x.beginPath(); x.moveTo(a.x + ms * a.o * .34, Ya); x.quadraticCurveTo((a.x + b.x) / 2, Math.max(Ya, Yb) + ms * .2, b.x - ms * b.o * .34, Yb); x.stroke(); x.setLineDash([]); }; ip(10, '#5a2d12'); ip(6.5, '#f0ae24'); ip(6.5, '#b8741088', [2, 5]); ip(1.6, '#ffeca8aa'); }
    else bg[k].forEach(a => { x.fillStyle = '#f0ae24'; x.strokeStyle = '#5a2d12'; x.lineWidth = 2; for (const e of [-1, 1]) { x.beginPath(); x.ellipse(a.x + ms * a.o * (.3 + e * .08), a.y - ms * a.o * .22, ms * a.o * .09, ms * a.o * .055, e * .5, 0, 7); x.fill(); x.stroke(); } });
    l.filter(m => m.yer !== 'yigin').forEach(m => makCiz(m, x));
    // Mekik ve ip
    if (is?.o.h && mak.has(is.o.id)) { const o = is.o, m = mak.get(o.id), f = Math.max(0, (is.t - is.once) / TK), i = Math.min(o.h.length - 1, Math.floor(f)), P = yerI(o.h[Math.max(0, i)] ?? 0), Q = yerI(o.h[Math.min(o.h.length - 1, i + 1)] ?? 0), k = Math.min(1, f - i), X = P[0] + (Q[0] - P[0]) * k + q / 2, Y = P[1] + (Q[1] - P[1]) * k + q / 2; if (o.h.length && is.t >= is.once) {
      const R = C.RENK[m.r], sar = Math.max(m.y, Y) + 14 + Math.sin(z / 60) * 4; x.beginPath(); x.moveTo(m.x, m.y - ms * m.o * .5); x.quadraticCurveTo((m.x + X) / 2, sar, X, Y); x.lineCap = 'round'; for (const [w, r] of [[5.4, R[4]], [3.6, R[0]]]) { x.lineWidth = w; x.strokeStyle = r; x.stroke(); } x.setLineDash([3, 5]); x.lineWidth = 1.2; x.strokeStyle = R[3]; x.stroke(); x.setLineDash([]);
      const a = Math.max(22, q), yon = Math.sign(Q[0] - P[0]) || 1; x.save(); x.translate(X, Y); x.rotate(yon * .13); if (o.tur === 'altin') { x.fillStyle = C.isik(x, 0, 0, a * 2, '#ffe27acc', '#ffe27a00'); x.fillRect(-a * 2, -a * 2, a * 4, a * 4); } x.drawImage(o.tur === 'altin' ? sp.altin : mekR(m.r), -a * 1.2, -a * .6, a * 2.4, a * 1.4); x.restore(); } }
    if (onz?.tam) { const m = mak.get(onz.id); if (m) { x.font = '700 20px Fredoka,sans-serif'; x.textAlign = 'center'; x.lineWidth = 7; x.lineJoin = 'round'; x.strokeStyle = '#5e0d1d'; x.strokeText(L().tam, m.x, m.y - ms * 1.06); x.fillStyle = '#ffd05a'; x.fillText(L().tam, m.x, m.y - ms * 1.06); } }
  }
  // Parçacıklar, yazılar ve işaret eli her şeyin üstündedir
  function ustCiz(z) {
    parca.forEach(p => { if (p.t < 0) return; if (p.lif) { x.globalAlpha = Math.min(1, (1 - p.t / p.m) * 2) * .9; x.fillStyle = p.r; x.beginPath(); x.arc(p.x, p.y, p.w, 0, 7); x.fill(); return; }  if (p.y4) { const u = Math.sin(p.t / p.m * Math.PI) * p.w; x.save(); x.translate(p.x, p.y); x.rotate(p.q + p.t * p.d); x.fillStyle = p.r; x.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, e = i % 2 ? u * .22 : u; x[i ? 'lineTo' : 'moveTo'](Math.cos(a) * e, Math.sin(a) * e); } x.fill(); x.restore(); return; } if (p.k) { x.save(); x.translate(p.x, p.y); x.rotate(p.q + p.d * p.t); x.scale(1, Math.cos(p.t * p.k)); x.globalAlpha = Math.min(1, (1 - p.t / p.m) * 3); x.fillStyle = p.r; x.fillRect(-p.w / 2, -p.w * .8, p.w, p.w * 1.6); x.restore(); return; } x.save(); x.translate(p.x, p.y); x.rotate(p.q + p.d * p.t); x.globalAlpha = Math.min(1, (1 - p.t / p.m) * 2); x.strokeStyle = p.r; x.lineWidth = 2.6; x.lineCap = 'round'; x.beginPath(); x.arc(0, 0, p.w, 0, 2.6); x.stroke(); x.restore(); }); x.globalAlpha = 1;
    yazi.forEach(y => { if (y.t < 0) return; const o = az ? 1 : Math.min(1, y.t * 7) * (1 + Math.max(0, .25 - y.t) * .8); x.save(); x.translate(y.x, y.y - y.t * 26); x.scale(o, o); x.globalAlpha = Math.min(1, (1.1 - y.t) * 3); x.font = `700 ${y.b}px Fredoka,sans-serif`; x.textAlign = 'center'; const orta = C.orta(y.b); x.lineWidth = 10; x.lineJoin = 'round'; x.strokeStyle = '#5e0d1d'; x.strokeText(y.m, 0, 3 + orta); x.fillStyle = C.gec(x, 0, -y.b / 2, 0, y.b / 2, '#fff6e2', '#ffd05a', '#f0ae24'); x.fillText(y.m, 0, orta); x.restore(); });
    // İşaret eli makaranın sağ alt kenarına yandan dokunur: ne öndeki ne arkadaki makaranın sayısını örter. Her dokunuşta parmak ucundan halka yayılır
    if (el != null && s.yig[el]?.[0]) { const m = mak.get(s.yig[el][0].id), f = az ? 0 : z % 1300 / 1300, t = az ? 1 : f < .22 ? Math.sin(f / .22 * Math.PI) : 0, X = m && m.x + ms * .37, Y = m && m.y - ms * .2; if (m) { if (f > .12 && f < .7) { const k = (f - .12) / .58; x.strokeStyle = `rgba(255,246,226,${(1 - k) * .95})`; x.lineWidth = 3.5 * (1 - k) + 1; x.beginPath(); x.arc(X - 4, Y - 4, 5 + k * ms * .3, 0, 7); x.stroke(); } x.save(); x.translate(X + (1 - t) * 4, Y + (1 - t) * 6); x.rotate(-.5); x.translate(0, 6); x.lineJoin = 'round'; const yol = () => { x.beginPath(); x.moveTo(-6, 26); x.lineTo(-6, 0); x.arc(0, 0, 6, Math.PI, 0); x.lineTo(6, 13); x.quadraticCurveTo(24, 14, 22, 28); x.lineTo(18, 42); x.quadraticCurveTo(17, 46, 12, 46); x.lineTo(0, 46); x.quadraticCurveTo(-4, 46, -7, 42); x.lineTo(-17, 28); x.quadraticCurveTo(-15, 18, -6, 26); x.closePath(); }; x.save(); x.translate(3, 5); yol(); x.fillStyle = '#2a120655'; x.fill(); x.restore(); yol(); x.fillStyle = C.gec(x, 0, -6, 0, 46, '#ffffff', '#ffe9cf'); x.fill(); x.strokeStyle = '#5a2d12'; x.lineWidth = 2.5; x.stroke(); x.beginPath(); x.moveTo(6, 14); x.lineTo(6, 22); x.moveTo(13, 16); x.lineTo(13, 23); x.lineWidth = 1.6; x.stroke(); rrK(-7, 46, 20, 7); x.restore(); } }
  }
  // TAM göstergesi ve Altın mekik, tezgâhın alt kirişinde
  function gosterge(z) {
    const Y = ky + kh + .58 * q, p = az ? 0 : Math.max(0, mekP);
    C.rr(x, kx + kw / 2 - 74, Y - 15, 148, 30, 15); x.fillStyle = '#4a2411e6'; x.fill(); x.lineWidth = 1.6; x.strokeStyle = '#ffe3b5aa'; x.stroke();
    for (let i = 0; i < 3; i++) { const X = kx + kw / 2 - 53 + i * 24, d = tamG > i, r = 9.5 * (1 + (d && i === tamG - 1 ? p * .7 : 0)); x.beginPath(); x.moveTo(X, Y - r); x.lineTo(X + r, Y); x.lineTo(X, Y + r); x.lineTo(X - r, Y); x.closePath(); x.fillStyle = d ? C.gec(x, 0, Y - r, 0, Y + r, '#fff3c4', '#ffd05a', '#d98e14') : '#00000055'; x.fill(); x.lineWidth = 1.4; x.strokeStyle = d ? '#7a4a08' : '#ffe3b577'; x.stroke(); }
    const X = kx + kw / 2 + 41, b = mekG ? 1.12 + (az ? 0 : Math.sin(z / 220) * .07) + p * .5 : 1; if (mekG) { x.fillStyle = C.isik(x, X, Y, 34 * b, '#ffe27add', '#ffe27a00'); x.fillRect(X - 40, Y - 40, 80, 80); }
    x.globalAlpha = mekG ? 1 : .38; x.drawImage(sp.altin, X - 26 * b, Y - 15 * b, 52 * b, 30.3 * b); x.globalAlpha = 1;
    // Mekik hazırken raftaki makaraların arkası altın gibi parlar
    if (mekG && !is) rafG.forEach(id => { const m = mak.get(id); if (!m) return; const R = rs * (.72 + (az ? 0 : Math.sin(z / 220) * .05)); x.fillStyle = C.isik(x, m.x, m.y - rs * .5, R, '#ffe27aff', '#ffe27a00', rs * .2); x.fillRect(m.x - R, m.y - rs * .5 - R, 2 * R, 2 * R); });
  }
  // Saatin zemini gölgesiyle bir kez çizilir: her karede bulanık gölge telefonda pahalıdır
  function saatR(son) {
    const ad = 'sa' + (son ? 1 : 0); if (sp[ad]) return sp[ad]; const c = sp[ad] = C.tuval(72 * dpr, 48 * dpr), g = c.getContext('2d'); g.scale(dpr, dpr); g.translate(36, 24);
    g.shadowColor = '#2a120688'; g.shadowBlur = 5 * dpr; g.shadowOffsetY = 2 * dpr; C.rr(g, -26, -14, 52, 28, 14); g.fillStyle = son ? '#cf2f3a' : '#fff6e2'; g.fill(); g.shadowColor = '#0000'; g.lineWidth = 2; g.strokeStyle = son ? '#fff6e2' : '#a8642c'; g.stroke(); return c;
  }
  // Süre: üst kirişte kısalan ip. Son 10 saniyede tutuşur, kenarlar kızarır
  function saatCiz(z) {
    const sn = Math.ceil(s.kal / 1000), son = sn <= 10 && s.hamle > 0 && s.kal > 0, x0 = kx - 14, en = kw + 28, Y = ky - .58 * q, f = Math.min(1, s.kal / 1000 / s.a.sn), X = x0 + en * f, vur = son && !az ? Math.max(0, 1 - (1 - (s.kal % 1000) / 1000) * 3) : 0;
    if (s.rak) return yarisCiz(sn, son, vur, z); C.rr(x, x0, Y - 5, en, 10, 5); x.fillStyle = '#4a2411'; x.fill(); if (f > .02) { C.rr(x, x0 + 1.5, Y - 3.5, Math.max(4, en * f - 3), 7, 3.5); x.fillStyle = son ? C.gec(x, 0, Y - 4, 0, Y + 4, '#ff9a8f', '#cf2f3a') : C.gec(x, 0, Y - 4, 0, Y + 4, '#fff3c4', '#f0ae24', '#b87410'); x.fill(); x.save(); x.clip(); x.strokeStyle = '#7a4a0866'; x.lineWidth = 1.4; x.beginPath(); for (let i = x0; i < X; i += 6) { x.moveTo(i, Y + 4); x.lineTo(i + 5, Y - 4); } x.stroke(); x.restore(); }
    if (son) { const a = az ? 0 : Math.sin(z / 45) * 2; for (const [r, h, k] of [['#ff7a2a', 15, 7], ['#ffd05a', 10, 4.6], ['#fff6e2', 5, 2.4]]) { x.fillStyle = r; x.beginPath(); x.moveTo(X - k, Y); x.quadraticCurveTo(X - k, Y - h * .5, X + a, Y - h - a); x.quadraticCurveTo(X + k, Y - h * .5, X + k, Y); x.arc(X, Y, k, 0, Math.PI); x.fill(); } }
    const w = 52, o = 1 + vur * .28 + (son ? .12 : 0); x.save(); x.translate(kx + kw / 2, Y); x.scale(o, o); x.drawImage(saatR(son), -w / 2 - 10, -24, w + 20, 48); x.font = '700 19px Fredoka,sans-serif'; x.textAlign = 'center'; x.fillStyle = son ? '#fff' : '#4a2411'; x.fillText(sn, 0, 1 + C.orta(19)); x.restore();
    if (son && !kilit) { x.globalAlpha = .35 + vur * .5; x.drawImage(kizil, 0, 0, W, H); x.globalAlpha = 1; }
  }
  // Yarış: sıralama tablosu. Önde olan üst şeride çıkar; geçilince iki şerit yer değiştirir ve yazıyla haber verilir
  function yarisCiz(sn, son, vur, z) {
    const h = 1.45 * q + ek - 4, y0 = ky - h - 3, x0 = kx - 14, en = kw + 28, sh = (h - 6) / 2, R = Math.min(15, sh / 2), ben = vy.reduce((a, b) => a + b, 0) / N, o = Math.max(0, Math.min(1, 1 - s.kal / 1000 / s.a.sn));
    // Küçük farklarda şeritler titremesin diye geçiş %4 farkla sayılır
    const once = sira; if (ben === 1) sira = 0; else if (o > ben + .04 || (s.kal <= 0 && o > ben)) sira = 1; else if (ben > o + .04) sira = 0;
    if (sira !== once && s.hamle && !kilit) { yazi = yazi.filter(y => !y.yr); yazi.push({ yr: 1, m: sira ? L().gecti(L().kisi[s.rak][0]) : L().onde, x: kx + kw / 2, y: ky + 2.2 * q, t: 0, b: 24 }); cal(sira ? 'dur' : 'yildiz', 1); }
    sY = az || Math.abs(sira - sY) < .01 ? sira : sY + (sira - sY) * .14; if (sY !== sira) kipir(100);
    C.rr(x, x0, y0, en, h, 14); x.fillStyle = '#4a2411f2'; x.fill(); x.lineWidth = 2; x.strokeStyle = '#ffe3b5aa'; x.stroke();
    const bas = x0 + 26, bit = x0 + en - 58, kos = is && !az ? Math.abs(Math.sin(z / 90)) * 2 : 0, yazX = (m, X, Y, r, hiz = 'center') => { x.textAlign = hiz; x.fillStyle = r; x.fillText(m, X, Y + 1 + C.orta(parseInt(x.font.slice(4)))); };
    const serit = (k, m, f, renk, ad, yer, ilk, sek) => { // yer: 0 üst, 1 alt şerit (arası kayarken)
      const Y = y0 + 2 + sh / 2 + yer * (sh + 2), X = bas + R + (bit - bas - 2 * R) * f;
      C.rr(x, bas, Y - sh / 2 + 1, bit - bas, sh - 2, sh / 2 - 1); x.fillStyle = '#00000055'; x.fill(); C.rr(x, bas, Y - sh / 2 + 1, X - bas + R, sh - 2, sh / 2 - 1); x.fillStyle = renk; x.fill(); if (ilk) { x.lineWidth = 1.8; x.strokeStyle = '#ffd05a'; C.rr(x, bas, Y - sh / 2 + 1, bit - bas, sh - 2, sh / 2 - 1); x.stroke(); }
      x.font = '700 13px Fredoka,sans-serif'; const sag = X + R + 6 + x.measureText(ad).width < bit; yazX(ad, sag ? X + R + 6 : X - R - 6, Y, '#fff6e2', sag ? 'left' : 'right');
      x.beginPath(); x.arc(X, Y - sek, R, 0, 7); x.fillStyle = '#fff6e2'; x.fill(); const i = Kr.resim(k, m); if (i) { x.save(); x.clip(); x.drawImage(i, X - R * 1.5, Y - sek - R * 1.25, R * 3, R * 3); x.restore(); } else kipir(120); x.lineWidth = 2.2; x.strokeStyle = '#fff6e2'; x.beginPath(); x.arc(X, Y - sek, R, 0, 7); x.stroke();
      x.beginPath(); x.arc(x0 + 14, Y, 9, 0, 7); x.fillStyle = ilk ? '#ffd05a' : '#cfc3b4'; x.fill(); x.font = '700 13px Fredoka,sans-serif'; yazX(ilk ? 1 : 2, x0 + 14, Y, '#4a2411');
    };
    const l = [() => serit(s.rak, kilit && ben === 1 ? 'uzgun' : sira ? 'sevinc' : ben > o + .12 ? 'telas' : 'iyi', o, '#cf2f3a', L().kisi[s.rak][0], 1 - sY, sira === 1, 0), () => serit(s.kisi, ruh || (o > ben + .1 ? 'telas' : 'iyi'), ben, '#2f8f63', L().sen, sY, sira === 0, kos)]; if (!sira) l.reverse(); l.forEach(f => f());
    // Damalı bitiş ve saat
    for (let j = 0; j * 4 < h - 8; j++) for (let i = 0; i < 2; i++) { x.fillStyle = (i + j) % 2 ? '#4a2411' : '#fff6e2'; x.fillRect(bit + 2 + i * 4, y0 + 4 + j * 4, 4, Math.min(4, h - 8 - j * 4)); }
    const Y = y0 + h / 2, w = 40, b = 1 + vur * .2; x.save(); x.translate(x0 + en - 25, Y); x.scale(b, b); C.rr(x, -w / 2, -15, w, 30, 12); x.fillStyle = son ? '#cf2f3a' : '#fff6e2'; x.fill(); x.lineWidth = 2; x.strokeStyle = son ? '#fff6e2' : '#a8642c'; x.stroke(); x.font = '700 19px Fredoka,sans-serif'; yazX(sn, 0, 0, son ? '#fff' : '#4a2411'); x.restore();
    if (son && !kilit) { x.globalAlpha = .35 + vur * .5; x.drawImage(kizil, 0, 0, W, H); x.globalAlpha = 1; }
  }
  const rrK = (X, Y, w, h) => { C.rr(x, X, Y, w, h, 3); x.fillStyle = '#cf2f3a'; x.fill(); x.lineWidth = 2; x.stroke(); };

  // ---- Oyun akışı ----
  let ipT = 0;
  // iPhone, uygulama yeniden açılınca çentik payını 0 bildirebiliyor: uzun ekranlı iPhone'da pay elle verilir
  if (window.Capacitor?.getPlatform?.() === 'ios' && Math.max(screen.width, screen.height) / Math.min(screen.width, screen.height) > 2) { for (const [v, y, n] of [['--u', 'top', 60], ['--a', 'bottom', 30]]) document.documentElement.style.setProperty(v, `max(env(safe-area-inset-${y},0px),${n}px)`); }
  function ipucu(m, ms2 = 2300) { const e = $('ipucu'); e.innerHTML = `<img src="${Dk.kediYol(K.kedi, 'kedi-bak')}" alt="">`; const y = document.createElement('span'); y.textContent = m; e.append(y); e.classList.remove('a'); void e.offsetWidth; e.classList.add('a'); clearTimeout(ipT); ipT = setTimeout(() => e.classList.remove('a'), ms2); }
  const bir = (k, m) => { if (!K.gor[k]) { K.gor[k] = 1; ipucu(m, 3600); return true; } };
  // Günün görevleri oyun sırasında ilerler; biten görevi Püskül haber verir
  function gorevOlay(olay) { if (Dk.gorevIsle(K, bugun(), olay).length) { ipucu(L().gvT, 2600); cal('yildiz', 2); } }
  function baslik() { const T = L(); $('gun').textContent = s.mey ? s.mey.r ? T.meH(s.mey.r.p) : T.meK : no ? T.bol(no) : T.gunluk; const alt = [s.rak ? T.yaris : T.mot[s.a.ad][0], s.a.zor && T.zor, no && K.seri > 1 && T.seri(K.seri)].filter(Boolean), m = $('mot'); document.documentElement.lang = K.dil; akceYaz(); gucYaz(); do m.textContent = alt.join(' · '); while (m.scrollWidth > m.clientWidth + 1 && alt.pop() && alt.length); }
  // Püskül'ün hareketli resmi (g/ked-*.webp şeritleri). hal: otur, pati, kos
  // Şerit tam inmeden kedi görünmez, yoksa soğuk açılışta bir an yalnız fesi çizilir
  let kedHaz = false; Promise.all(['otur', 'pati', 'kos'].map(h => { const i = new Image(); i.src = `g/ked-${h}.webp`; return i.decode().catch(() => {}); })).then(() => { kedHaz = true; if (s) kediYaz(); if (evde()) kediGel(); });
  // Püskül'ün görünümü (dükkândan seçilir): şeritler inince değişir, yarım yüklü kedi görünmez
  function kediGiy() {
    const k = K.kedi, y = f => Dk.kediYol(k, f), st = document.documentElement.style, V = { ko: 'ked-otur', kp: 'ked-pati', kd: 'ked-dans', kk: 'ked-kos', ku: 'kedi-uzgun' };
    Promise.all(Object.values(V).map(f => { const i = new Image(); i.src = y(f); return i.decode().catch(() => {}); })).then(() => { if (K.kedi !== k) return; for (const v in V) st.setProperty('--' + v, `url(${y(V[v])})`); kosR.src = y('ked-kos'); danR.src = y('ked-dans'); });
    ['uyur', 'bak', 'mutlu', 'uzgun'].forEach(a => { const i = new Image(); i.onload = () => { if (K.kedi === k) { C.R['kedi-' + a] = i; kipir(200); } }; i.src = y('kedi-' + a); });
  }
  const ked = (hal, ek = '') => `<i class="ked ${hal} ${ek}"></i>`;
  // Sahnede hep tek Püskül vardır. Oyunda rafın sağ ucunda oturur; büyük anlarda yumağın peşinden rafın üstünde, makaraların arkasından koşar
  const KOS = 1900, kosR = new Image(), yumR = new Image(); kosR.src = 'g/ked-kos.webp'; yumR.src = 'g/o-yumak.webp';
  function kediKos() { if (az || kosT || !kosR.complete || evde()) return; kosT = performance.now(); kipir(KOS + 100); kediYaz(); }
  function kosCiz(z) {
    if (!kosT) return; const k = (z - kosT) / KOS; if (k >= 1 || is?.o.tur === 'son') { kosT = 0; return kediYaz(); } if (!kosR.width) return;
    const w = Math.max(84, Math.min(124, rs * 1.5)), g = kosR.width / 8, h = w * kosR.height / g, X = sx + sw - k * (sw + w * 1.9), Y = rafY + 10, y = w * .34;
    x.save(); x.beginPath(); x.rect(sx, 0, sw, H); x.clip(); x.drawImage(kosR, Math.floor(z / 62) % 8 * g, 0, g, kosR.height, X + y, Y - h, w, h); x.translate(X + y / 2, Y - y / 2 - Math.abs(Math.sin(z / 110)) * 7); x.rotate(-z / 80); x.drawImage(yumR, -y / 2, -y / 2, y, y); x.restore();
  }
  // Oturan Püskül: dokunuşa bakar, TAM'da oynar, raf dolarken telaşlanır, kaybedince ipe dolanır
  let kosT = 0, oyK = '', durtT = 0;
  function kediYaz() {
    if (!s) return; const e = $('oyK'), son = is?.o.tur === 'son' && is.o.b, w = kedW(), h = !kedHaz || evde() || !w || kosT || kediCik > 0 || kilit && !son && !is && !isler.length || son === 'kazandi' ? 'yok' : son ? 'uz' : ruh === 'sevinc' ? 'pati' : dar() ? 'otur telas' : 'otur', a = h + [w, sx, sw, rafY];
    if (a === oyK) return; oyK = a; e.className = h === 'uz' || h === 'yok' ? h : 'ked ' + h; e.style.cssText = `--k:${w}px;left:${sx + sw - w * .97}px;top:${rafY + 9 - w * 1.15}px`;
  }
  // Yedi saniye hamle yoksa Püskül oynanabilir bir makarayı gösterir
  function durt() {
    clearTimeout(durtT); if (kilit || az) return; durtT = setTimeout(() => {
      if (!kilit && !ortulu() && !is && !isler.length && el == null && !document.hidden) { let en = -1, u = 0; s.yig.forEach((y, k) => { if (!y.length || !M.olur(s, k)) return; const h = M.yolla(M.kopya(s), k)?.[0]?.h?.length || 0; if (h > u) { u = h; en = k; } }); const m = en >= 0 && mak.get(s.yig[en][0].id); if (m) { m.kon = 1.6; piril(m.x, m.y - ms * .5, 7, ms); ruhla('sevinc', 1200); kipir(1300); } } durt(); }, 7000);
  }
  // Akçeler kaynaktan keseye uçar, kese sayar
  function akceUc(kay, n) {
    if (!kay || !n || az) return; const p = document.createElement('div'), r = kay.getBoundingClientRect(), ad = Math.min(10, 4 + Math.ceil(n / 25)); p.className = 'ucK'; p.innerHTML = AK + `<b>${K.ak - n}</b>`; document.body.append(p);
    // Dar ekranda sayaç pencere başlığının üstüne biniyordu: başlığa değiyorsa altına iner
    { const bs = $('perde').querySelector('.kart h2')?.getBoundingClientRect(), pr = p.getBoundingClientRect(); if (bs && bs.right > pr.left - 6 && bs.bottom > pr.top && bs.top < pr.bottom) p.style.top = bs.bottom + 6 + 'px'; }
    const h = p.firstChild.getBoundingClientRect(), b = p.lastChild;
    for (let i = 0; i < ad; i++) { const c = new Image(), x0 = r.left + r.width / 2 + (Math.random() - .5) * 60, y0 = r.top + r.height / 2, dx = h.left + h.width / 2 - x0, dy = h.top + h.height / 2 - y0, yx = (Math.random() - .5) * 130, yy = 20 + Math.random() * 50; c.src = 'g/o-akce.webp'; c.alt = ''; c.setAttribute('aria-hidden', 'true'); c.className = 'ucA'; c.style.cssText = `left:${x0 - 16}px;top:${y0 - 16}px`; document.body.append(c);
      c.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: `translate(${yx}px,${yy}px) scale(1.15)`, opacity: 1, offset: .35, easing: 'cubic-bezier(.6,0,.9,.6)' }, { transform: `translate(${dx}px,${dy}px) scale(.8)`, opacity: 1 }], { duration: 720, delay: i * 65, fill: 'both' }).onfinish = () => { c.remove(); b.textContent = Math.round(K.ak - n + n * (i + 1) / ad); p.animate([{ transform: 'scale(1.16)' }, { transform: 'none' }], 130); if (i % 3 === 0) cal('akce'); }; }
    setTimeout(() => p.remove(), 720 + ad * 65 + 700);
  }
  function baslat(n, tarih = bugun(), mey) {
    $('ev').hidden = true; no = n; const a = n ? bolum(n) : M.gunluk(B, tarih); if (mey) { s = Dk.meydanKur(M, B, mey.b); s.mey = mey; } else s = Dk.hazirla(M.kur(a, a.t), n, K.kisi);
    // Zor bölümde kazanma serisi TAM göstergesini dolu başlatır; üç kayıptan sonra raf bir yer geniştir
    const seri = n > 5 && a.zor ? Math.min(2, K.seri) : 0; s.tam = Math.max(s.tam, seri); const hedi = K.kay?.n === n && K.kay.s >= 3; if (hedi) s.yer++;
    once = null; kilit = false; el = null; sonSn = 0; sira = sY = 0; perdeKapat(); $('ipucu').classList.remove('a'); $('guc').hidden = n === 1 || !!mey; boyutla(); kurGoruntu(1); baslik(); kaydet(); ogret(); if (hedi) ipucu(L().hedi, 3000); else if (seri) bir('seri', L().seriN); yarisAc(); durt(); kipir(400); if (document.readyState === 'complete') rkBaslat();
  }
  function ogret() {
    if (no === 1 && s.hamle < 3) { el = s.a.ilk[s.hamle]; ipucu([L().o1, L().o2, L().o3][s.hamle], 60000); } else { if (el != null) $('ipucu').classList.remove('a'); el = null; }
    if (no !== 1 && !s.hamle) for (const [v, g] of [[s.a.tam, 'tam'], [s.a.sn, 'sure'], [s.a.kedi, 'kedi'], [s.a.boncuk, 'bon'], [s.a.bag, 'bag'], [s.a.kapali, 'kap']]) if (v && bir(g, L()[g === 'tam' ? 'tamN' : g])) break;
  }
  function bas(k) {
    if (kilit || ortulu() || !s.yig[k]?.length) return; const m = mak.get(s.yig[k][0].id), yed = M.kopya(s);
    if (!M.olur(s, k)) { m.sal = 1; cal('olmaz'); ipucu(s.yig[k][0].bag && M.es(s, k) < 0 ? L().es : s.mek && s.raf.length ? L().mekN : L().dolu); return kipir(400); }
    cal('bas'); oynandi(M.yolla(s, k), yed);
  }
  // Altın mekiği raftaki makaraya kullanır
  function altin(id) {
    if (kilit || ortulu()) return; const i = s.raf.findIndex(m => m.id === id), m = mak.get(id); if (i < 0) return;
    if (!s.mek) { m.sal = 1; cal('olmaz'); if (s.a.tam) ipucu(L().mekY); return kipir(400); }
    $('ipucu').classList.remove('a'); const yed = M.kopya(s); oynandi(M.altin(s, i), yed);
  }
  function oynandi(olay, yed) {
    durt(); once = yed; sonHamle = performance.now(); isler.push(...olay); if (s.a.sn) s.kal = Math.min(Math.max(s.a.sn * 1000, s.kal), s.kal + Dk.tamSn(s) * 1000 * olay.filter(o => o.tam).length);
    let b = M.bitti(s); const yol = !b && (!no || no > 3) && M.sonKosu(s);
    if (yol) { const t = s.tepe; isler.push({ tur: 'kosu' }); yol.forEach(k => isler.push(...M.yolla(s, k))); s.tepe = t; b = 'kazandi'; }
    if (b) { kilit = true; isler.push({ tur: 'son', b }); }
    baslik(); kaydet(); ogret(); kipir(300);
  }
  // Güç kullanma: elde yoksa dükkânın güç sayfası açılır
  function guc(g) {
    if (kilit || ortulu()) return; const T = L(), bedava = g === 'geri' && s.geri > 0;
    if (g === 'geri' && !once) { cal('olmaz'); return ipucu(T.geriY); } if (!Dk.yarar(s, g)) { cal('olmaz'); return ipucu(g === 'mekik' && s.mek ? T.mekV : T.yaramaz); }
    if (!bedava) { if (!K.guc[g]) return dukkan(0); K.guc[g]--; gorevOlay({ guc: 1 }); }
    if (g === 'geri') { if (!bedava) s.geri = 1; return geri(); }
    Dk.uygula(s, g); if (once) { const k = s.kal; Dk.uygula(once, g); once.kal = k; } // geri alınca satın alınan güç kaybolmasın
    ruhla('sevinc', 1100); cal('altin'); if (g === 'mekik') { mekG = 1; mekP = 1; ipucu(T.mekN); } else yazi.push({ m: g === 'sure' ? T.sureY(Dk.sureEk(s)) : '+1', x: g === 'sure' ? kx + kw / 2 : sx + sw / 2, y: g === 'sure' ? ky + 40 : rafY - rs * .6, t: 0, b: 40 });
    gucYaz(); kaydet(); kipir(600);
  }
  function geri() { if (kilit || !once || !s.geri) return; const g = s.geri - 1, { kal, sans } = s; s = once; s.geri = g; s.kal = kal; s.sans = sans; once = null; kurGoruntu(); baslik(); kaydet(); ipucu(L().geriN); ogret(); kipir(200); }
  // Basınca makaranın dokuyacağı ilmekler görünür, bırakınca gider; parmak kayarsa iptal
  const nere = e => { let en = -1, u = 1e9; s.yig.forEach((y, k) => { if (!y.length) return; const d = Math.abs(e.clientX - sutX(k)); if (d < u) { u = d; en = k; } }); return e.clientY > sy + 4 && en >= 0 && u < ms * .62 ? en : -1; };
  cv.addEventListener('pointerdown', e => {
    if (is?.o.tur === 'son' && is.t > 500) { is.t = is.sure - 1; return kipir(100); } // kutlama ve kaybetme sahnesi dokununca atlanır
    if ($('vs').className) vsKapat(); if (kilit) return; const k = nere(e);
    if (k >= 0) { const m = s.yig[k][0], o = is ? null : M.yolla(M.kopya(s), k)?.[0]; onz = { k, id: m.id, h: o?.h || [], tam: o && !o.n && s.a.tam }; try { cv.setPointerCapture(e.pointerId); } catch (_) {} return kipir(1500); }
    if (e.clientY > rafY - rs * 1.25 && e.clientY < rafY + 16) { const id = rafG.find(id => Math.abs(mak.get(id).x - e.clientX) < rs * .56); if (id) altin(id); }
  });
  cv.addEventListener('pointerup', e => { if (!onz) return; const k = onz.k; onz = null; if (nere(e) === k) bas(k); else kipir(100); });
  cv.addEventListener('pointercancel', () => { onz = null; kipir(100); });
  addEventListener('keydown', e => { if (e.key >= '1' && e.key <= '4') bas(+e.key - 1); if (e.key === 'Escape' && !rkAcik) { if ($('tm')) $('tm').click(); else if ($('devam')) perdeKapat(); else if (!ortulu()) menu(); } });

  // ---- Karakter, akçe, güç çubuğu ----
  const AK = '<img class="ak" src="g/o-akce.webp" alt="">';
  const GS = { geri: 'geri', sure: 'sure', raf: 'rafarti', mekik: 'mekik' };
  const gucSvg = g => `<img class="gi" src="g/o-${GS[g]}.webp" alt="">`;
  for (const g in GS) { const b = document.createElement('button'); b.id = 'g-' + g; b.innerHTML = gucSvg(g) + '<b></b>'; $('guc').append(b); }
  const akceYaz = () => { $('akceB').innerHTML = AK + `<b>${K.ak}</b>`; $('akceB').setAttribute('aria-label', L().dukkan + ', ' + K.ak + ' ' + L().akce); };
  function gucYaz() { const T = L(); for (const g in Dk.GUC) { const b = $('g-' + g), n = K.guc[g], bd = g === 'geri' && s.geri > 0; b.lastChild.textContent = bd ? n + s.geri : n || '+'; b.className = (Dk.yarar(s, g) && (g !== 'geri' || once) ? '' : 'sol') + (n || bd ? '' : ' yok'); b.setAttribute('aria-label', T.guc[g][0] + ', ' + T.var(bd ? n + s.geri : n)); } }
  // Yüz ifadesi: olay anlarında verilen ruh, yoksa tehlikede telaş
  const ruhla = (m, t) => { ruh = m; ruhT = performance.now() + t; }, dar = () => !kilit && s.hamle > 0 && (s.a.sn && s.kal < 10000 || M.yerSay(s) - rafG.length <= 1 && s.dokunan < N || s.a.kedi && !s.kedi && s.dokunan > s.a.kedi - 25);
  let yuzK = ''; const kisiYaz = () => { yuzK = ''; yuzYaz(); $('kisiB').setAttribute('aria-label', L().kisi[K.kisi][0]); };
  function yuzYaz() { if (!s) return; const k = s.kisi || K.kisi, m = ruh || (dar() ? 'telas' : 'iyi'); if (k + m === yuzK) return; yuzK = k + m; $('kisiB').innerHTML = Kr.html(k, m); }
  const temaYaz = () => { const t = C.TEMA[K.tema], r = document.documentElement.style; r.setProperty('--golge', t.golge); r.setProperty('--zemin', t.zemin); r.background = document.body.style.background = document.querySelector('meta[name=theme-color]').content = t.zemin; };
  // Yarış açılışı: iki dokumacı karşı karşıya, dokununca ya da 1,6 saniyede gider. Baştan denerken çıkmaz; ipucu onun bitmesini bekler
  let vsT = 0; const vsKapat = () => { clearTimeout(vsT); $('vs').className = ''; document.body.classList.remove('vsA'); };
  function yarisAc() { vsKapat(); Kr.yukle(s.kisi, s.rak); if (!s.rak || K.kay?.n === no && K.kay.s) return; const T = L(), y = (k, m) => `<div>${Kr.html(k, m)}<b>${T.kisi[k][0]}</b></div>`; $('vs').innerHTML = `<div class="vk"><h3>${T.yaris}!</h3><div class="vy">${y(s.kisi, 'iyi')}<i>VS</i>${y(s.rak, 'sevinc')}</div><p>“${T.kisi[s.rak][3]}”</p><small>${T.yarisN}</small></div>`; $('vs').className = 'a'; document.body.classList.add('vsA'); vsT = setTimeout(vsKapat, 1600); }

  // ---- Ödüllü reklam: yalnız uygulamada (Rk), yalnız oyuncu isterse. Ödüller ve günlük sınırlar dukkan.js REKLAM'da ----
  const VD = '<svg class="vd" viewBox="0 0 24 24" aria-hidden="true"><rect x="1.500" y="4.500" width="21" height="15" rx="4.500" fill="#cf2f3a" stroke="#7a0d22" stroke-width="1.400"/><path d="M9.800 8.300v7.400l6.400-3.700z" fill="#fff"/></svg>';
  const rkOlur = (yer, sureBitti) => !!Rk && !s.mey && (yer === 'kat' ? Dk.katOlur(K, s, bugun(), no) : yer === 'devam' ? Dk.reklamDevamOlur(K, s, bugun(), no, sureBitti, M.bitti) : Dk.reklamOlur(K, 'dukkan', bugun()));
  const rkN = m => { const e = $('rkN'); if (e) e.textContent = m; };
  // İzin penceresi (Google'ın formu, iPhone'da izleme izni) öğretici bölümlerde açılmaz: reklam, ilk teklifin mümkün olduğu bölümde başlar
  let rkBasladi = false; const rkBaslat = () => { if (!Rk || rkBasladi || K.b <= Dk.REKLAM.ilk) return; rkBasladi = true; setTimeout(rkBekle, 1200); };
  // Açık kartın (ör. bildirim izni) ya da sistem sorusunun üstüne açılmaz, kapanmasını bekler. Oyuncu bu arada videoya basarsa hemen başlar
  const rkBekle = () => { if (bilAcik || $('perde').classList.contains('a')) setTimeout(rkBekle, 500); else rkAc(); };
  let rkAcildi = false; const rkAc = () => { if (rkAcildi) return; rkAcildi = rkSurer = true; Rk.baslat().finally(() => { rkSurer = false; }); };
  // Pencere takılır da hiç kapanmazsa oyun kilitlenmez: 3 sn'den sonra sayfaya ulaşan dokunuş (üstte pencere yok demektir) açar. Süreyle açılmaz: form uzun okunabilir
  const rkPencere = a => { rkIzin = a ? performance.now() : 0; kipir(200); };
  addEventListener('pointerdown', () => { if (rkIzin && performance.now() - rkIzin > 3000) rkPencere(false); }, true);
  // Reklamı gösterir. ver() yalnız reklam sonuna kadar izlenip kapanınca çalışır; yoksa düğme geri açılır, kısa bildirim çıkar
  let rkAcik = false;
  async function rkIzle(b, ver, bildir = rkN) {
    if (rkAcik || !Rk) return; const p = $('perde'), kart = p.firstChild; rkAcik = true; p.classList.add('rkac'); kart.inert = true; b.disabled = true; bildir('');
    // Reklam sürerken pencere kilitli: oyun durumu değişmez, izlenen reklamın ödülü her zaman uygulanır
    rkAc(); const son = await Rk.odullu(); rkAcik = false; p.classList.remove('rkac'); kart.inert = false; kipir(200);
    if (son === 'ok') return ver();
    if (b.isConnected) b.disabled = false; cal('olmaz'); bildir(L()[son === 'iptal' ? 'rkIptal' : 'rkYok']);
  }
  // ---- Dükkân ----
  // Atölye görünümünün küçük resmi
  // Seçili olmayan görünümlerin duvar ve sandığı oyun başladıktan sonra yüklenir (C.temalar). O arada biri çizildiyse resimler gelince yeniden çizilir
  let temaBek = false; const temaEksik = t => { const i = C.R['duvar-' + t]; if (i && !i.naturalWidth) temaBek = true; };
  C.temalar.then(() => { if (!temaBek) return; arAn = ''; boyutla(); if (evde()) evCiz(); kipir(200); document.querySelectorAll('canvas[data-t]').forEach(c => temaResmi(c, c.dataset.t)); });
  function temaResmi(c, tema) { temaEksik(tema); const W = 300, H = 270; c.width = W; c.height = H; c.getContext('2d').drawImage(C.sahne({ W, H, dpr: 1, q: 9, kx: 91, ky: 38, kw: 117, kh: 135, rafY: 198, sx: 40, sw: 220, sy: 220, rk: .2, sk: .2, tema }), 0, 0); const k = C.tuval(1, 1); C.kucuk(k, desen(B[0]), EN, BOY, 6); c.getContext('2d').drawImage(k, 0, 9, 78, 90, 91, 38, 117, 135); }
  // Sandıktan bedava çıkan dokumacı ya da atölye: hangi bölümün sandığında
  const ozel = ad => { const n = Object.keys(Dk.OZEL).find(i => Dk.OZEL[i][1] === ad); return n && +n > (K.san || 0) ? n * Dk.SANDIK : 0; };
  // Dükkân eşyası: dokumacı, Püskül görünümü ya da atölye. gorsel: kartta ve kutlamada aynı resim
  const LST = { kisi: 'kisiler', kedi: 'kediler', tema: 'temalar' }, YENI = ['bade', 'damla', 'sude', 'tugce', 'hulya', 'ibrahim', 'huseyin', 'can', 'tevfik', 'erden', 'bere', 'cicek', 'duman', 'smokin', 'tac'];
  const gorsel = (tur, ad) => tur === 'kisi' ? Kr.html(ad, 'sevinc') : tur === 'kedi' ? `<img class="kdi" src="${Dk.kediYol(ad, 'kedi-mutlu')}" alt="">` : tur === 'esya' ? `<img class="kdi" src="g/e-${ad}.webp" alt="">` : `<canvas data-t="${ad}"></canvas>`, adi = (tur, ad) => tur === 'kisi' ? L().kisi[ad][0] : L()[tur === 'kedi' ? 'kdA' : tur][ad];
  const giy = tur => { if (tur === 'kisi') kisiYaz(); if (tur === 'kedi') kediGiy(); if (tur === 'tema') { temaYaz(); boyutla(); if (evde()) evCiz(); kipir(200); } };
  const AY = () => Math.floor(bugun() / 100), kalan = () => { const t = new Date(), d = new Date(t); d.setHours(24, 0, 0, 0); const dk = Math.ceil((d - t) / 60000), tr = K.dil === 'tr'; return tr ? `${Math.floor(dk / 60)} sa ${dk % 60} dk` : `${Math.floor(dk / 60)}h ${dk % 60}m`; };
  // Yeni alınan eşya ışıklar ve konfetiyle bir an ortada görünür; dokununca kapanır
  function yeniKut(tur, ad) {
    const e = document.createElement('div'), R = ['#e3122b', '#ffbe0a', '#12a856', '#1f62e6', '#a033d6', '#ff7a1c']; e.className = 'yeniK'; e.setAttribute('role', 'status');
    e.innerHTML = `<i class="isin"></i>${gorsel(tur, ad)}<b>${adi(tur, ad)}</b><span>${L().yeniS}</span>` + (az ? '' : Array.from({ length: 22 }, (_, i) => `<s style="background:${R[i % 6]};--x:${Math.round(Math.cos(i * 2.4) * (90 + i * 7))}px;--y:${Math.round(Math.sin(i * 2.4) * (90 + i * 7) - 40)}px;animation-delay:${.1 + i % 5 * .04}s"></s>`).join(''));
    document.body.append(e); e.querySelectorAll('canvas').forEach(c => temaResmi(c, c.dataset.t)); cal('altin'); setTimeout(() => cal('yildiz', 2), 260); e.onclick = () => e.remove(); setTimeout(() => e.remove(), az ? 1200 : 2100);
  }
  const dukKapat = () => { perdeKapat(); if (!s.mey && s.kisi !== K.kisi && !s.hamle) arkada(() => baslat(no, s.a.tarih, s.mey)); else if (evde()) ev(); };
  function dukkan(sek = 0, uyari = '') {
    const T = L(), gun = bugun(), fiyat = f => `${AK}${f}`, TUR = [0, 'kisi', 'kedi', 'tema'][sek], fr = K.fg === gun ? null : Dk.firsat(K, gun);
    const alB = (id, var_, secili, f) => `<button data-al="${id}" class="${secili ? 'secili' : var_ ? 'yan' : 'al'}${!var_ && K.ak < f ? ' az' : ''}" ${secili ? 'disabled' : ''}>${secili ? T.secili : var_ ? T.secB : fiyat(f)}</button>`;
    const kart = (tur, k, ek = '') => { const var_ = K[LST[tur]].includes(k), f = Dk[tur.toUpperCase()][k]; return `<div class="kk${K[tur] === k ? ' bu' : ''}${f >= 1000 ? ' efs' : f >= 600 ? ' nad' : ''}">${!var_ && YENI.includes(k) ? `<i class="yn">${T.yeniE}</i>` : ''}${gorsel(tur, k).replace('sevinc', K[tur] === k ? 'sevinc' : 'iyi')}<b>${adi(tur, k)}</b>${ek}${ozel(k) && !var_ ? `<small><u>${T.sanO(ozel(k))}</u></small>` : ''}${f === Infinity && !var_ ? `<button data-yol="1" class="yan">${T.yolda}</button>` : alB(k, var_, K[tur] === k, f)}</div>`; };
    const sirali2 = tur => Object.keys(Dk[tur.toUpperCase()]).sort((a, b) => Dk[tur.toUpperCase()][a] - Dk[tur.toUpperCase()][b]);
    const firH = fr ? `<div class="fir"><i class="isin"></i>${gorsel(fr.tur, fr.ad)}<div><em>${T.firsat}</em><b>${adi(fr.tur, fr.ad)}</b><small>${T.firK(kalan())}</small></div><span class="fy"><s>${fr.eski}</s><button data-fir="1" class="al${K.ak < fr.f ? ' az' : ''}" aria-label="${T.firsat}, ${adi(fr.tur, fr.ad)}, ${fr.f} ${T.akce}">${fiyat(fr.f)}</button></span></div>` : '';
    const pkH = Object.keys(Dk.PAKET).map((p, i) => { const q = Dk.PAKET[p], tam = Object.keys(q.guc).reduce((a, g) => a + Dk.GUC[g] * q.guc[g], 0); return `<div class="satir pk"><u class="ind">${T.ind(Math.round(100 - 100 * q.f / tam))}</u><span class="gs"><img src="g/o-${['kese', 'hediye', 'sandikk'][i]}.webp" alt=""></span><div><b>${T.pk[p][0]}</b><small>${Object.keys(q.guc).map(g => `<span>${gucSvg(g)}×${q.guc[g]}</span>`).join(' ')}</small></div><button data-pk="${p}" class="al${K.ak < q.f ? ' az' : ''}" aria-label="${T.pk[p][0]}, ${T.al}, ${q.f} ${T.akce}">${fiyat(q.f)}</button></div>`; }).join('');
    const ic = [() => firH + `<button id="hed" class="hed" ${K.hed === gun ? 'disabled' : ''}>${K.hed === gun ? T.hedY : AK + T.hedB(Dk.hediyeN(K).ak)}</button>${rkOlur('dukkan') ? `<button id="rkAkce" class="hed rka">${VD}${T.rkAkce(Dk.REKLAM.akce)}<small>${T.rkKalan(Dk.reklamKalan(K, 'dukkan', gun))}</small></button>` : Rk && !s.mey && K.b > Dk.REKLAM.ilk ? `<p class="rks">${T.rkBitti}</p>` : ''}<h3>${T.pkT}</h3>${pkH}<h3>${T.sek[0]}</h3>` + Object.keys(Dk.GUC).map(g => `<div class="satir"><span class="gs">${gucSvg(g)}</span><div><b>${T.guc[g][0]}</b><small>${g === 'sure' ? T.guc[g][1].replace('15', Dk.sureEk(s.hamle ? s : K)) : T.guc[g][1]}</small><em>${T.var(K.guc[g])}</em></div><button data-al="${g}" class="al${K.ak < Dk.gucF(K, g) ? ' az' : ''}" aria-label="${T.guc[g][0]}, ${T.al}, ${Dk.gucF(K, g)} ${T.akce}">${fiyat(Dk.gucF(K, g))}</button></div>`).join(''),
      () => `<div class="kisiler">${sirali2('kisi').map(k => kart('kisi', k, `<em>${T.kisi[k][1]}</em><small>${T.kisi[k][2]}</small>`)).join('')}</div>`,
      () => firH + `<div class="kisiler">${sirali2('kedi').map(k => kart('kedi', k)).join('')}</div>`,
      () => `<div class="kisiler">${Object.keys(Dk.TEMA).map(k => kart('tema', k)).join('')}</div>`][sek]();
    const kay = $('perde').querySelector('.dk')?.dataset.s == sek ? $('perde').querySelector('.dk').scrollTop : 0;
    perde(`<h2>${T.dukkan}</h2><div class="kese">${uyari ? `<span role="status">${uyari}</span>` : ''}${AK}<b>${K.ak}</b></div><div class="sek" role="tablist">${T.sek.map((a, i) => `<button role="tab" data-s="${i}" aria-selected="${i === sek}">${a}</button>`).join('')}</div><div class="dk" data-s="${sek}">${ic}</div><div class="d alt"><button id="tm" class="ana">${T.kapat}</button></div>`, { tm: dukKapat, hed: hediyeler, rkAkce: e => rkIzle(e.currentTarget, () => { if (Dk.reklamAkce(K, bugun())) { cal('akce'); bitir(); } }, m => m && dukkan(0, m)) }, 'asili duk' + ($('perde').querySelector('.duk') ? ' dur' : ''));
    const p = $('perde'), bitir = u => { kaydet(); yedekle(); akceYaz(); gucYaz(); dukkan(sek, u); }, yok = f => { cal('olmaz'); dukkan(sek, T.yetmez(f - K.ak)); }; p.querySelector('.dk').scrollTop = kay; sirali(sek ? '.kk' : '.satir');
    p.querySelectorAll('[data-s]').forEach(b => { if (b.tagName === 'BUTTON') b.onclick = () => dukkan(+b.dataset.s); });
    p.querySelectorAll('canvas').forEach(c => temaResmi(c, c.dataset.t));
    p.querySelectorAll('[data-yol]').forEach(b => b.onclick = ustaYolu);
    p.querySelectorAll('[data-pk]').forEach(b => b.onclick = () => { const q = b.dataset.pk; if (!Dk.paketAl(K, q)) return yok(Dk.PAKET[q].f); cal('akce'); setTimeout(() => cal('altin'), 180); bitir(''); });
    p.querySelectorAll('[data-fir]').forEach(b => b.onclick = () => { const o = Dk.firsatAl(K, gun); if (!o) return yok(fr.f); cal('akce'); giy(o.tur); yeniKut(o.tur, o.ad); bitir(o.tur === 'kisi' && s.hamle && s.kisi !== o.ad ? T.sonraB(T.kisi[o.ad][0]) : ''); });
    p.querySelectorAll('[data-al]').forEach(b => b.onclick = () => {
      const id = b.dataset.al, f = TUR ? Dk[TUR.toUpperCase()][id] : Dk.gucF(K, id), yeni = TUR && !K[LST[TUR]].includes(id);
      if (!(TUR ? Dk.sec(K, TUR, id) : Dk.gucAl(K, id))) return yok(f);
      cal(!TUR || yeni ? 'akce' : 'bas'); giy(TUR); if (yeni) yeniKut(TUR, id); bitir(TUR === 'kisi' && s.hamle && s.kisi !== id ? T.sonraB(T.kisi[id][0]) : '');
    });
  }
  // Günün görevleri: her gün üç görev, üçü de bitince ek ödül. Ödül burada toplanır, Usta Yolu puanı da verir
  function gorevP() {
    const T = L(), gun = bugun(), l = Dk.gorevler(K, gun), hep = l.every(g => g.al), YP = `<img class="ak" src="g/o-yol.webp" alt="">`;
    perde(`<h2>${T.gorev}</h2><p class="gvS">${T.gvY(kalan())}</p>${l.map((g, i) => `<div class="gv${g.al ? ' ok' : g.h >= g.n ? ' haz' : ''}"><div><b>${T.gv[g.t](g.n)}</b><u><i style="width:${100 * g.h / g.n}%"></i></u><small>${g.h}/${g.n} · ${AK}${g.ak} · ${YP}${Dk.GOREV_P}</small></div>${g.al ? '<em>✓</em>' : `<button data-gv="${i}" class="al" ${g.h < g.n ? 'disabled' : ''}>${T.gvB}</button>`}</div>`).join('')}<div class="gvH${hep ? ' ok' : ''}"><img src="g/o-hediye.webp" alt=""><span><b>${T.gvH}</b><small>${AK}${Dk.HEPSI.ak} + ${gucSvg(Dk.HEPSI.guc)}</small></span>${hep ? '<em>✓</em>' : ''}</div><div class="d"><button id="tm" class="ana">${T.tamam}</button></div>`, { tm: () => { perdeKapat(); evYaz(); } }, 'gvK' + ($('perde').querySelector('.gvK') ? ' dur' : ''));
    $('perde').querySelectorAll('[data-gv]').forEach(b => b.onclick = () => { const i = +b.dataset.gv, o = Dk.gorevAl(K, gun, i); if (!o) return; cal('akce'); if (o.hepsi) setTimeout(() => cal('altin'), 220); kaydet(); yedekle(); akceYaz(); gucYaz(); evYaz(); gorevP(); akceUc($('perde').querySelectorAll('.gv')[i], o.ak + (o.hepsi ? o.hepsi.ak : 0)); }); sirali('.gv');
  }
  // Atölyem: yıldız toplandıkça odaya eşya konur. Hazır eşyaya dokununca yerine oturur
  const ODA = { lamba: [15, 0, 20], pencere: [49, 5, 38], raf: [83, 9, 30], semaver: [15, 41, 24], sedir: [49, 37, 44], cikrik: [84, 40, 30], hali: [56, 62, 62], saksi: [14, 66, 22] };
  function atolye() {
    const T = L(), l = Dk.esyalar(K), y = Dk.yildiz(K), sr = Dk.esyaSira(K), te = C.TEMA[K.tema] || C.TEMA.turkuaz;
    perde(`<h2>${T.esT}</h2><p class="odS"><b>★ ${y}</b> ${sr ? sr.hazir ? T.esH : T.esK(sr.n - y, T.esya[sr.ad]) : T.esTam}</p><div class="oda" style="background:linear-gradient(180deg,${te.zemin},${te.golge})"><i></i>${l.map(e => `<button data-es="${e.ad}" class="${e.var ? 'var' : e.hazir ? 'haz' : 'kil'}" style="left:${ODA[e.ad][0] - ODA[e.ad][2] / 2}%;top:${ODA[e.ad][1]}%;width:${ODA[e.ad][2]}%" ${e.hazir ? '' : 'disabled'} aria-label="${T.esya[e.ad]}${e.var ? '' : e.hazir ? ', ' + T.esKoy : ', ★ ' + e.n}"><img src="g/e-${e.ad}.webp" alt="">${e.var ? '' : `<u>${e.hazir ? T.esKoy : '★ ' + e.n}</u>`}</button>`).join('')}</div><div class="d"><button id="tm" class="ana">${T.tamam}</button></div>`, { tm: () => { perdeKapat(); evYaz(); } }, 'odaK' + ($('perde').querySelector('.odaK') ? ' dur' : ''));
    // Kenardaki eşyanın etiketi odanın dışına taşmasın (dar ekranda "Yerleştir" kesiliyordu): etiket odanın içine kaydırılır
    { const en = $('perde').querySelector('.oda').clientWidth; $('perde').querySelectorAll('.oda u').forEach(u => { const b = u.parentNode, orta = b.offsetLeft + b.offsetWidth / 2, yari = u.offsetWidth / 2 * 1.12 + 4 /* hazır eşya 1,12 kat büyüyüp küçülür */, k = Math.max(0, yari - orta) - Math.max(0, orta + yari - en); if (k) u.style.marginLeft = k / 1.12 + 'px'; }); }
    $('perde').querySelectorAll('[data-es]').forEach(b => b.onclick = () => { const o = Dk.esyaKoy(K, b.dataset.es); if (!o) return; kaydet(); yedekle(); akceYaz(); evYaz(); atolye(); yeniKut('esya', o.ad); });
  }
  // Usta Yolu: ayda bir yenilenen on beş basamaklı ödül yolu. Puan kilim bitirmekten ve görevlerden gelir
  function ustaYolu() {
    const T = L(), ay = AY(), d = Dk.yolDurum(K, ay), t = new Date(), gk = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate() - t.getDate() + 1;
    const od = o => o.kedi ? `<img class="kdi" src="${Dk.kediYol(o.kedi, 'kedi-mutlu')}" alt="${T.kdA[o.kedi]}">` : o.ak ? `${AK}<b>${o.ak}</b>` : `<span>${o.guc.map(gucSvg).join('')}</span>`;
    perde(`<h2>${T.yol}</h2><p class="yolS"><img src="g/o-yol.webp" alt=""><span><b>${d.esik ? T.yolA(d.kalan) : T.yolTam}</b><br>${T.yolK(gk)}</span></p><u class="yolU"><i style="width:${d.esik ? 100 * (d.esik - d.kalan) / d.esik : 100}%"></i></u><div class="yolL" tabindex="0" role="group" aria-label="${T.yol}">${Dk.YOL.map((o, i) => `<div class="ya${i < d.al ? ' al1' : i < d.acik ? ' haz' : ''}${o.kedi ? ' buy' : ''}"><small>${i + 1}</small>${od(o)}${i < d.al ? '<em>✓</em>' : ''}</div>`).join('')}</div><p class="yolN">${T.yolS}</p><div class="d alt">${d.al < d.acik ? `<button id="yolB" class="ana">${T.yolB}</button>` : `<button id="tm" class="ana">${T.tamam}</button>`}</div>`, { tm: dukKapat, yolB: () => { const o = Dk.yolAl(K, ay); if (!o) return; cal('akce'); kaydet(); yedekle(); akceYaz(); gucYaz(); evYaz(); ustaYolu(); if (o.kedi) { K.kedi = o.kedi; kediGiy(); kaydet(); yeniKut('kedi', o.kedi); } else { cal('altin'); if (o.ak) akceUc($('perde').querySelectorAll('.ya')[o.n - 1], o.ak); } } }, 'asili yolK' + ($('perde').querySelector('.yolK') ? ' dur' : ''));
    const bu = $('perde').querySelectorAll('.ya')[Math.min(Dk.YOL.length - 1, d.al)]; if (bu) bu.scrollIntoView({ block: 'center' }); sirali('.ya');
  }

  // ---- Pencereler ----
  // Kart: ahşap çerçeve, üstte dokuma bordür; <h2> kurdeleye oturur. sinif: pencereye özel görünüm
  const perde = (h, bag, sinif = '') => { const p = $('perde'), kb = !/zafer|asili|sanP|kayip/.test(sinif), k = h.match(/^<h2>.*?<\/h2>/)?.[0] || ''; p.innerHTML = `<div class="kart ${sinif}${kb ? ' kedili' : ''}">${kb ? `<img class="kb" src="${Dk.kediYol(K.kedi, 'kedi-bak')}" alt="">` : ''}${k}<div class="ic">${h.slice(k.length).split('<!--alt-->')[0]}</div>${h.split('<!--alt-->')[1] || ''}</div>`; p.classList.toggle('kut', /zafer|sanP/.test(sinif)); p.classList.add('a'); for (const i in bag) if ($(i)) $(i).onclick = bag[i]; const o = p.querySelector('.kart'), ic = o.querySelector('.ic');
    // Ekran okuyucu pencerenin adını başlıktan okur; kaydırılan içerik klavyeyle de kaydırılır
    p.setAttribute('aria-label', o.querySelector('h2')?.textContent || 'Püskül'); ic.tabIndex = 0; o.tabIndex = -1; o.focus({ preventScroll: true }); kediYaz(); };
  // Görünen kartlar sırayla belirir; aynı pencere yenilenirken (dur) oynamaz
  const sirali = sec => { const p = $('perde'); if (az || p.querySelector('.dur')) return; let n = 0; p.querySelectorAll(sec).forEach(e => { const r = e.getBoundingClientRect(); if (r.bottom < 0 || r.top > H || n > 15) return; e.style.animation = `belir .32s ${.03 + n++ * .022}s cubic-bezier(.3,1.5,.5,1) backwards`; }); };
  const perdeKapat = () => { document.body.classList.remove('kutla'); $('perde').classList.remove('a'); $('perde').innerHTML = ''; kipir(200); };
  const yildizlar = n => `<div class="yil">${[0, 1, 2].map(i => `<img src="g/y${i < n ? 1 : 0}.webp" alt="" class="${i < n ? 'dolu' : ''}" style="animation-delay:${.15 + i * .22}s">`).join('')}${[0, 1, 2].map(i => i < n ? `<s style="left:calc(50% + var(--yo)*${i - 1});animation-delay:${.4 + i * .22}s"></s>` : '').join('')}</div>`;
  // Kilim ruloyla aşağı açılır: açılan kısım düz, ucunda gölgeli rulo
  function ser(c) {
    const w = c.width, h = c.height, g = c.getContext('2d'), k = C.tuval(w, h), t0 = performance.now() + 260; k.getContext('2d').drawImage(c, 0, 0);
    const f = z => { if (!c.isConnected) return; const u = Math.max(0, Math.min(1, (z - t0) / 780)), e = 1 - Math.pow(1 - u, 2.4), y = h * e, R = h * .058 * Math.pow(1 - u, .5); g.clearRect(0, 0, w, h); if (y > 1) g.drawImage(k, 0, 0, w, y, 0, 0, w, y);
      if (u < 1) { const Y = Math.max(0, y - R), b = 2 * R, a = Math.min(b, h - y); g.fillStyle = '#2a120655'; g.fillRect(4, y + R, w - 8, R * .5); g.save(); g.translate(0, Y + b); g.scale(1, -1); if (a > 1) g.drawImage(k, 0, y, w, a, 0, 0, w, b); g.restore(); g.fillStyle = C.gec(g, 0, Y, 0, Y + b, '#2a120688', '#ffffff66', '#2a120622', '#2a1206bb'); g.fillRect(0, Y, w, b); requestAnimationFrame(f); } };
    f(0);
  }
  function kazandi() {
    if (s.mey) return meyKazandi();
    const T = L(), y = M.yildiz(s), mo = T.mot[s.a.ad]; let alt2;
    if (!s.odendi) { s.odendi = 1; olcum?.say(Dk.olcumAd('k', no)); const ilk = no ? !K.y[no] : !haftam().includes(haf(s.a.tarih)[1]); s.od = Dk.odul({ gunluk: !no, ilk, y, eski: K.y[no] || 0, kal: s.kal, sn: s.a.sn, tamlar: s.tamlar, yaris: !!s.rak, kisi: s.kisi, seri: no ? K.seri + 1 : 0 }); s.gvT = Dk.gorevIsle(K, bugun(), { kilim: 1, yildiz: y, uc: +(y === 3), yaris: +!!s.rak, gunluk: +!no }).length; s.yp = ilk ? y : 1; Dk.yolIsle(K, AY(), s.yp); K.ak += s.od.top; K.kay = null; if (no) { K.y[no] = Math.max(K.y[no] || 0, y); if (no >= K.b) { K.b = no + 1; K.seri++; } } else { const h = haf(s.a.tarih); if (s.a.tarih === bugun()) { K.gs = K.gt === bugun(-1) ? K.gs + 1 : 1; K.gt = s.a.tarih; } if (h[0] === haf(bugun())[0]) { const g = haftam(); if (!g.includes(h[1])) { g.push(h[1]); if (g.length === 7) { K.alt = (K.alt || 0) + 1; s.od.p.hafta = Dk.haftaOdul(K); s.od.top += s.od.p.hafta; } } } } kaydet(); yedekle(); }
    alt2 = no ? (s.rak ? T.yarW(T.kisi[s.rak][0]) : y < 3 ? T.yilN(s.a.par) : '') : T.gtS(K.gs || 1); akceYaz(); const od = s.od || { top: 0 }, sv = no && Dk.sandikVar(K), ki = s.kisi || K.kisi;
    // Ödül kutusu: video izlenince toplam ve "Video +n" etiketiyle yeniden yazılır, düğme kalkar
    const odulH = () => `<b>${AK}+<span id="say">${od.top + (od.kat || 0)}</span></b><div class="oe">${[od.p?.seri && T.seriO(K.seri, od.p.seri), `<img class="ak" src="g/o-yol.webp" alt="">${T.yolP(s.yp || y)}`, s.gvT && `<u>${T.gvT}</u>`, od.kat && `${VD}${T.odP.kat}\u00a0+${od.kat}`].filter(Boolean).map(m => `<i>${m}</i>`).join('')}</div>${rkOlur('kat') ? `<button id="rkKat" class="rkb">${VD}${T.rkKat}<small>+${Dk.katAk(s)}</small></button>` : ''}<small id="rkN" class="rkn" role="status"></small>`;
    perde(`<h2>${T.kaz}</h2>${yildizlar(y)}<div class="sahne">${ki === 'tekir' ? '' : Kr.html(ki, 'sevinc', 'class="kis sol"')}<canvas class="kilim" id="kc"></canvas>${ked('dans', 'sag')}</div><p>${alt2 ? (s.rak ? Kr.html(s.rak, 'uzgun', 'class="rk"') : '') + alt2 : `<b>${mo[0]}</b> · ${mo[1]}`}</p>${od.top ? `<div class="odul">${odulH()}</div>` : ''}${no && !sv ? sanCub() : ''}<!--alt--><div class="d">${sv ? `<button id="sanB" class="ana san"><img src="g/o-sandikk.webp" alt="">${T.sanAc}</button><div class="iki${Dk.kapali('paylas') ? '' : ' uc'}"><button id="evB" class="yan">${T.ev}</button>${Dk.kapali('paylas') ? '' : `<button id="pay" class="yan">${T.pay}</button>`}<button id="ileri" class="yan">${T.birazdan}</button></div>` : `<button id="ileri" class="ana">${T.sonra(K.b)}</button>${Dk.kapali('paylas') ? `<button id="evB" class="yan">${T.ev}</button>` : `<div class="iki"><button id="evB" class="yan">${T.ev}</button><button id="pay" class="yan">${T.pay}</button></div>`}`}</div>`, { pay: () => paylas(no, y, mo[0]), sanB: () => sandik(() => baslat(K.b)), ileri: () => bilSor(() => baslat(K.b)) || (puanVar(y) ? gecis(() => { baslat(K.b); ev(); puanIste(); }) : baslat(K.b)), evB: () => gecis(() => { baslat(K.b); ev(); bilSor() || puanVar(y) && puanIste(); }), rkKat: e => rkIzle(e.currentTarget, () => { if (!Dk.reklamKat(K, s, bugun(), no)) return; kaydet(); yedekle(); akceYaz(); cal('akce'); const k = $('perde').querySelector('.odul'); if (k) k.innerHTML = odulH(); }) }, 'zafer' + (rkOlur('kat') ? ' rkv' : '')); if (!az) for (let i = 0; i < y; i++) setTimeout(() => cal('yildiz', i), 330 + i * 220); if (od.top) { const n = od.top + (od.kat || 0), e = $('say'); sayac(e, n); setTimeout(() => e.isConnected && akceUc(e, n), 1250); }
    C.kucuk($('kc'), s.d, EN, BOY, 30); if (!az) ser($('kc'));
  }
  function kaybetti() {
    if (s.mey?.r) return meyMac(null);
    const T = L(), n = Math.floor(100 * s.dokunan / N), sr = s.a.sn && s.kal <= 0; if (olcum && !s.olX && !s.mey) { s.olX = 1; olcum.say(Dk.olcumAd('x', no)); }
    const g = sr ? 'sure' : 'raf', vr = K.guc[g], f = Dk.gucF(K, g), bdv = Dk.devamBedava(s, no || 0), ac2 = !s.mey && Dk.devamOlur(s, g) && (bdv || vr || K.ak >= f), bed = bdv ? T.bed : vr ? '×' + vr : AK + f, rd = rkOlur('devam', sr); akceYaz();
    const surdur = () => { once = null; ruh = null; kilit = false; perdeKapat(); baslik(); if (M.bitti(s) === 'kaybetti') { kilit = true; isler.push({ tur: 'son', b: 'kaybetti' }); } cal('zincir', 2); kaydet(); kipir(500); };
    perde(`<h2>${sr ? T.sr : T.kay}</h2><div class="sahne">${(s.kisi || K.kisi) === 'tekir' ? '' : Kr.html(s.kisi || K.kisi, 'uzgun', 'class="buy"')}<img src="${Dk.kediYol(K.kedi, 'kedi-uzgun')}" alt="" class="buy">${sr && s.rak ? Kr.html(s.rak, 'sevinc', 'class="buy"') : ''}</div><p>${sr ? s.rak ? T.yarK(T.kisi[s.rak][0]) : T.srN : T.kayN}</p>${n < 15 ? '' : `<div class="cub"><i style="width:${n}%"></i></div><p>${n < 75 ? T.kayY(n) : T.kayZ(N - s.dokunan)}</p>`}<div class="d">${ac2 ? `<button id="yer" class="ana">${sr ? T.sr15(Dk.sureEk(s)) : T.yer}<small>${bed}</small></button>` : ''}${rd ? `<button id="rkDevam" class="${ac2 ? 'yan' : 'ana'}">${sr ? T.sr15(Dk.sureEk(s)) : T.yer}<small>${VD}${T.rkIzle}</small></button>` : ''}<button id="tekrar" class="${ac2 || rd ? 'yan' : 'ana'}">${T.bas}</button>${s.mey ? `<button id="evB" class="yan">${T.ev}</button>` : ''}</div><small id="rkN" class="rkn" role="status"></small>`, {
      evB: () => gecis(ev),
      yer: () => { if (!bdv && !vr && !Dk.gucAl(K, g)) return; if (!bdv) { s.ek = 0; K.guc[g]--; Dk.uygula(s, g); gorevOlay({ guc: 1 }); } else if (sr) { s.ek = 0; s.kal = Dk.sureEk(s) * 1000; } else M.ekRaf(s); surdur(); }, rkDevam: e => rkIzle(e.currentTarget, () => { if (Dk.reklamDevam(K, s, bugun(), no, sr, M.bitti)) surdur(); }), tekrar: () => { if (s.mey) return baslat(0, bugun(), s.mey); if (no) K.seri = 0; K.kay = { n: no, s: (K.kay?.n === no ? K.kay.s : 0) + 1 }; baslat(no, s.a.tarih); } }, 'kayip');
  }
  // ---- Meydan okuma: tek başına (ortalama oyuncu ve sıralamayla kıyas) ya da rakibe karşı. Kurallar meydan.js, tahta Dk.meydanKur ----
  // s.mey = { b: tahta, r: rakip ya da yok }. Ana ilerlemeye, görevlere, seriye dokunmaz; yarım kalan bölüm K.bek'te bekler, meydandan çıkınca geri gelir
  const Y = window.Meydan, meAg = Y.ag('puskul', canli && !Dk.kapali('meydan')), meAdlar = Object.keys(Dk.KISI), CIZ = '<img class="meI" src="g/o-meydan.webp" alt="">';
  // Sunucuya giden ad kişisel değil: dokumacının adı + bir kez çekilen sayı
  const meAd = () => D.tr.kisi[K.kisi][0] + ' ' + (K.mn = K.mn || 10 + Math.floor(Math.random() * 90));
  const meYuz = r => meAdlar.find(k => D.tr.kisi[k][0] === r.n.split(' ')[0]) || meAdlar[[...r.n].reduce((a, c) => a + c.charCodeAt(0), 0) % meAdlar.length];
  const meBas = mey => gecis(() => { if (!s.mey && suren()) K.bek = { no, s }; K.m = Y.basla(K.m, mey.b); baslat(0, bugun(), mey); });
  const meSat = (a, b) => `<div class="meS"><span>${a}</span><b>${b}</b></div>`, meVs = (a, b, son) => `<div class="meV"><div class="${son === 'kazandi' ? 'kz' : ''}">${a}</div><i>VS</i><div class="${son === 'kaybetti' ? 'kz' : ''}">${b}</div></div>`;
  const meYan = (kim, ad, alt, ruh) => `${Kr.html(kim, ruh)}<b>${ad}</b>${alt}`;
  function meydan() {
    const T = L(), k = Y.temiz(K.m), t = k.tek?.gun === bugun() ? k.tek.p : 0;
    perde(`<h2>${CIZ}${T.me}</h2>${Dk.kapali('meydan') ? '' /* uzaktan kapatılınca yalnız puan silme kalır */ : `<p>${T.meN}</p><button id="meT" class="meB"><img src="g/o-yol.webp" alt=""><b>${T.meT}</b><small>${t ? T.meTb(t) : T.meTn + ' <nobr>· +' + Y.MO.TEK + ' ' + AK + '</nobr>'}</small></button><button id="meR" class="meB">${CIZ}<b>${T.meR}</b><small>${T.meRn(k.g, k.m)}</small></button>`}<p class="meG">${T.meG}${meAg.var() ? ` <button id="meSil">${T.meSil}</button>` : ''}</p><!--alt--><div class="d"><button id="tm" class="yan">${T.tamam}</button></div>`, {
      tm: perdeKapat, meT: () => meBas({ b: bugun() }), meR: meAra, meSil: async () => { $('meSil').disabled = true; const ok = await meAg.sil(); if ($('meSil')) $('meSil').textContent = ok ? T.meSilT : T.meSilY; } });
  }
  // Rakip arama: önce sunucudan bölümü yakın gerçek bir oyuncu; yoksa ya da ağ yoksa bilgisayar rakip, kartta öyle yazar
  async function meAra() {
    if (Dk.kapali('meydan')) return meydan();
    const T = L(), k = Y.temiz(K.m), gun = bugun(); let i = 0;
    perde(`<h2>${T.meA}</h2><div class="meD">${CIZ}</div><p id="meAd" role="status">${T.meAn[0]}</p><div class="d"><button id="tm" class="yan">${T.vazgec}</button></div>`, { tm: meydan });
    const e = $('meAd'), tik = setInterval(() => { if (++i < 3) e.textContent = T.meAn[i]; }, 600), [v] = await Promise.all([meAg.rakip(K.b, [gun, ...k.oyn]), new Promise(r => setTimeout(r, 1800))]); clearInterval(tik);
    if (!e.isConnected) return; let r = Y.rakipSuz(v, gun); if (!r) { r = Y.bot(k.bot + gun % 1e5 * 7, K.b, meAdlar.map(a => D.tr.kisi[a][0]), Dk.MEYDAN.model); k.bot++; K.m = k; kaydet(); }
    perde(`<h2>${T.meF}</h2><p class="meE">${r.bot ? T.meBot : T.meGer}</p>${meVs(meYan(K.kisi, T.sen, `<small>${T.bol(K.b)}</small>`, 'iyi'), meYan(meYuz(r), r.n, `<small>${T.bol(r.lv)}</small>`, 'sevinc'))}${meSat(T.meGec, r.p)}<p class="meG">${T.meTekD}</p><!--alt--><div class="d"><button id="meO" class="ana">${T.meO}</button><button id="tm" class="yan">${T.vazgec}</button></div>`, { tm: meydan, meO: () => meBas({ b: r.b, r }) });
  }
  // Maç ya da tur kaydı bir kez işlenir (yeniden açılışta tekrar ödül vermez)
  function meIsle(p) {
    const m = s.mey, sonuc = m.r && Y.sonuc(p, m.r.p); if (s.odendi) return s.mod; s.odendi = 1;
    const o = Y.isle(K.m, { tur: m.r ? 'rakip' : 'tek', gun: m.r ? bugun() : m.b, b: m.b, p, sonuc }); K.m = o.kayit; K.ak += o.odul; s.mod = { r: m.r, p, sonuc, od: o.odul }; akceYaz(); kaydet(); yedekle(); return s.mod;
  }
  const meyMac = p => meyKart(meIsle(p));
  function meyKart({ r, p, sonuc, od }) {
    const T = L(), kz = sonuc === 'kazandi', kapa = () => evde() ? perdeKapat() : gecis(ev);
    perde(`<h2>${kz ? T.meW : sonuc === 'berabere' ? T.meE0 : T.meL(r.n)}</h2>${meVs(meYan(K.kisi, T.sen, `<em>${p ?? '–'}</em>`, kz ? 'sevinc' : 'uzgun'), meYan(meYuz(r), r.n, `<em>${r.p}</em>`, kz ? 'uzgun' : 'sevinc'), sonuc)}${p == null ? `<p class="meG">${T.meYar}</p>` : ''}${od ? meSat(T.meOd, '+' + od + ' ' + AK) : kz ? `<p class="meG">${T.meOdY}</p>` : ''}<!--alt--><div class="d"><button id="meY" class="ana">${T.meY}</button><button id="tm" class="yan">${T.tamam}</button></div>`, { tm: kapa, meY: () => { if (!evde()) ev(); meAra(); } }, kz ? 'zafer' : '');
  }
  function meyKazandi() {
    const p = Dk.meydanPuan(M, Y, s), m = s.mey, ilk = !s.odendi, o = meIsle(p), gonder = ilk ? meAg.yaz(m.b, p, K.b, meAd()) : Promise.resolve(null); if (m.r) return meyKart(o);
    const T = L(), en = K.m.tek?.p ?? p, yer = v => Math.max(3, Math.min(97, (v - 200) / 8));
    const ciz = c => {
      const k = Y.kiyas(en, c, Dk.MEYDAN.model), bek = c === undefined;
      perde(`<h2>${T.meS}</h2>${yildizlar(M.yildiz(s))}<div class="meP">${p}<small>${T.mePu}${en > p ? ' · ' + T.meEn(en) : ''}</small></div>${bek ? `<p class="meG" role="status">${T.meBek}</p>` : `<div class="meC" aria-hidden="true"><i style="left:${yer(k.ort)}%"><u>${T.meOrt} ${k.ort}</u></i><i class="ben" style="left:${yer(en)}%"><u>${T.sen} ${en}</u></i></div>${meSat(k.tahmini ? T.meOrtT : T.meOrtG, k.ort)}${meSat(k.tahmini ? T.meYerT : T.meYer, (k.tahmini ? '' : k.sira + ' / ' + k.say + ' · ') + T.meIlk(k.yuzde))}`}${o.od ? meSat(T.meGo, '+' + o.od + ' ' + AK) : ''}${bek ? '' : `<p class="meG">${k.tahmini ? T.meTah : T.meGN(k.say)}</p>`}<!--alt--><div class="d"><button id="tm" class="ana">${T.tamam}</button><button id="meY" class="yan">${T.meTek}</button></div>`, { tm: () => gecis(ev), meY: () => baslat(0, bugun(), { b: bugun() }) }, 'zafer' + (bek ? '' : ' dur'));
    };
    const s0 = s; ciz(undefined); gonder.then(c => { if (s === s0 && $('meY')) ciz(c); });
  }
  // Meydandan çıkış: yarım kalan bölüm geri gelir. Başlamış maç bırakıldıysa rakibindir, sonuç kartı döner
  function meyCik() {
    const mac = s.mey.r && s.hamle && !s.odendi ? meIsle(null) : null, b = K.bek; delete K.bek;
    if (b?.s?.v === 2) { no = b.no; s = b.s; once = null; kilit = false; el = null; isler = []; is = null; $('guc').hidden = no === 1; boyutla(); kurGoruntu(); baslik(); } else baslat(K.b); return mac;
  }
  // Mola: oyunun içinden açılır, yalnız bölümle ilgili düğmeler. Ayarlar: ana ekrandan açılır
  const ayarlar = T => `<div class="iki"><button id="ses" class="yan anah" role="switch" aria-checked="${!!K.ses}">${T.ses}<i></i></button><button id="vib" class="yan anah" role="switch" aria-checked="${!!K.vib}">${T.vib}<i></i></button></div>${uyg() ? `<button id="bild" class="yan anah" role="switch" aria-checked="${K.bil?.ac === true}">${T.bil}<i></i></button>${bilRed ? `<p class="bilY">${T.bilY}</p>` : ''}` : ''}`;
  // Avrupa'da reklam izni düğmesi: kart uzamasın diye başka bir düğmeyle yan yana durur
  const rkGizle = (T, b) => { const g = Rk?.gizlilikGerek() ? `<button id="rkGiz" class="yan">${T.rkGiz}</button>` : ''; return g ? `<div class="iki">${b}${g}</div>` : b; };
  // ---- Geri çağırma bildirimleri: yalnız uygulamada, telefonda zamanlanır (sunucu yok). Oyun arka plana geçerken yeniden planlanır ----
  const uyg = () => !!window.Capacitor?.isNativePlatform?.(), BID = Dk.BILDIRIM.map(({ id }) => ({ id })), gunN = () => M.gunNo(bugun()); let bilRed = false;
  // at gerçek Date olarak gider: iOS köprüsü onu NSDate'e çevirir (dizgiyi çevirmez), Android JSON'da ISO dizgisi olur
  // Aynı kimlikle yeniden planlamak eskisinin yerine geçer; iptal yalnız kapatınca gerekir
  // Android kanalı iPhone'daki gibi sessizdir (importance 2); eklentinin kendi kanalı alarm sesiyle çalar. iPhone'da createChannel yoktur, hatası yutulur
  function bilPlan() { const T = L(), p = Dk.bildirimPlan(K, Date.now()); if (!p.length) return void yerel('LocalNotifications', 'cancel', { notifications: BID }); yerel('LocalNotifications', 'createChannel', { id: 'puskul', name: T.bil, importance: 2 }); yerel('LocalNotifications', 'schedule', { notifications: p.map(b => ({ id: b.id, channelId: 'puskul', title: 'Püskül', body: T.bilM[b.tur], isExactNotification: false, schedule: { at: new Date(b.at), allowWhileIdle: true } })) }); }
  const bilIzin = (el, son) => { bilAcik = true; yerel('LocalNotifications', 'requestPermissions')?.then(o => { bilAcik = false; bilRed = o?.display !== 'granted'; Dk.bildirimCevap(K, gunN(), !bilRed, el); kaydet(); bilPlan(); if (son) son(); else if (bilRed) { const T = L(); perde(`<h2>${T.bil}</h2><p>${T.bilY}</p><div class="d"><button id="tm" class="ana">${T.tamam}</button></div>`, { tm: perdeKapat }); } }); };
  // İzin açılışta sorulmaz: oyuncu bir bölümden ana ekrana dönünce, önce oyunun kendi kartıyla
  // ---- Sonuç kartı: biten kilimin resmi, bölüm ve yıldızlarla 1080 karelik paylaşım görseli. Ağ isteği yok; telefonda sistemin paylaşım penceresi, tarayıcıda Web Share ya da basılı tutup kaydetme ----
  function kartCiz(bn, y, motif) {
    const T = L(), c = C.tuval(1080, 1080), g = c.getContext('2d'), yz = (m, x, yy, b, r, a = 'center') => { g.font = `700 ${b}px Fredoka,sans-serif`; g.textAlign = a; g.fillStyle = r; g.fillText(m, x, yy + C.orta(b)); };
    g.fillStyle = C.gec(g, 0, 0, 0, 1080, '#2f7fc4', '#123a73'); g.fillRect(0, 0, 1080, 1080);
    g.globalAlpha = .08; g.fillStyle = '#fff'; for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) if ((i + j) % 2) { g.save(); g.translate(45 + i * 90, 45 + j * 90); g.rotate(Math.PI / 4); g.fillRect(-16, -16, 32, 32); g.restore(); } g.globalAlpha = 1;
    C.rr(g, 70, 70, 940, 940, 56); g.fillStyle = '#fff6e2'; g.fill(); g.lineWidth = 12; g.strokeStyle = '#e2a25c'; g.stroke();
    yz('Püskül', 540, 165, 112, '#d8362f'); yz((bn ? T.bol(bn) + ' · ' : '') + motif, 540, 262, 46, '#6b4220');
    for (let i = 0; i < 3; i++) { const r = C.R[i < y ? 'y1' : 'y0'], w = i === 1 ? 118 : 100; if (r?.naturalWidth) g.drawImage(r, 540 + (i - 1) * 128 - w / 2, (i === 1 ? 352 : 362) - w / 2, w, w); }
    const k = C.tuval(1, 1), q = Math.floor(440 / Math.max(EN, BOY)); C.kucuk(k, s.d, EN, BOY, q); const kw = k.width * 440 / Math.max(k.width, k.height), kh = k.height * 440 / Math.max(k.width, k.height);
    g.save(); g.shadowColor = '#0003'; g.shadowBlur = 24; g.shadowOffsetY = 10; g.drawImage(k, 540 - kw / 2, 440 + (440 - kh) / 2, kw, kh); g.restore();
    const kd = C.R['kedi-mutlu']; if (kd?.naturalWidth) { const w = 230, h = w * kd.height / kd.width; g.drawImage(kd, 755, 905 - h, w, h); }
    yz(T.payM, 110, 950, 44, '#123a73', 'left'); return c;
  }
  const PAY_ADRES = 'https://begimb.github.io/puskul/'; // tıklanabilir, düz https; paylaşılan metnin sonunda
  async function paylas(bn, y, motif) {
    olcum?.say(Dk.OLCUM.pay);
    const T = L(), url = kartCiz(bn, y, motif).toDataURL('image/png'), m = `🧶 Püskül · ${(bn ? T.bol(bn) + ' · ' : '') + motif} ${'⭐'.repeat(y)}\n${T.payM}\n${PAY_ADRES}`;
    try {
      const d = yerel('Filesystem', 'writeFile', { path: 'puskul.png', data: url.split(',')[1], directory: 'CACHE' });
      if (d) { const o = await d; if (o?.uri) await yerel('Share', 'share', { title: 'Püskül', text: m, files: [o.uri], dialogTitle: T.pay }); return; }
      else { const f = new File([Uint8Array.from(atob(url.split(',')[1]), q => q.charCodeAt(0))], 'puskul.png', { type: 'image/png' }); if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f], text: m }); return; } }
    } catch (e) { if (e?.name === 'AbortError' || /cancel/i.test(e?.message || '')) return; }
    perde(`<img class="payR" src="${url}" alt=""><p>${T.payN}</p><div class="d"><button id="tm" class="ana">${T.tamam}</button></div>`, { tm: kazandi });
  }
  // Mağaza puanı: kendi kartımız yok, sistemin penceresi istenir (gösterip göstermemeye sistem karar verir). Yalnız uygulamada ve ana ekranda: süreli bölümün üstüne pencere açılmasın
  const puanVar = y => uyg() && !rkSurer && Dk.puanSor(K, gunN(), y), puanIste = () => { Dk.puanCevap(K, gunN()); kaydet(); yerel('InAppReview', 'requestReview'); };
  function bilSor(son) { if (!uyg() || rkSurer || !Dk.bildirimSor(K, gunN())) return false; const T = L(); perde(`<h2>${T.bil}</h2><p>${T.bilS}</p><div class="d"><button id="bilE" class="ana">${T.bilE}</button><button id="bilH" class="yan">${T.bilH}</button></div>`, { bilE: () => { perdeKapat(); bilIzin(0, son); }, bilH: () => { Dk.bildirimCevap(K, gunN(), false); kaydet(); perdeKapat(); if (son) son(); } }); return true; }
  // Açılışta ve öne gelince de planlanır: oyun açıkken bugünün bildirimi çıkmasın
  document.addEventListener('visibilitychange', () => { if (K.bil?.ac) bilPlan(); }); if (K.bil?.ac) bilPlan();
  function menu() {
    const T = L(), e = evde(), bag = K.dil === 'tr' ? '' : '#en';
    perde(e ? `<h2>${T.ayar}</h2><div class="d">${ayarlar(T)}${olcum ? `<button id="olc" class="yan anah" role="switch" aria-checked="${olcum.acik}">${T.olc}<i></i></button>` : ''}${rkGizle(T, `<button id="tasi" class="yan">${T.tasi}</button>`)}<div class="iki"><button id="nas" class="yan">${T.nasil}</button><button id="dil" class="yan">${T.dil}</button></div><button id="tm" class="ana">${T.tamam}</button></div><p class="giz"><a href="https://begimb.github.io/dolmus-dolsun/gizlilik.html?oyun=puskul${bag}" target="_blank" rel="noopener">${K.dil === 'tr' ? 'Gizlilik' : 'Privacy'}</a> · <a href="https://begimb.github.io/dolmus-dolsun/destek.html?oyun=puskul${bag}" target="_blank" rel="noopener">${K.dil === 'tr' ? 'Destek' : 'Support'}</a></p>`
      : `<h2>${T.mola}</h2><div class="d"><button id="devam" class="ana">${T.devam}</button>${s.mey?.r ? `<button id="evB" class="yan">${s.hamle ? T.meBir : T.ev}</button>` : `<div class="iki"><button id="evB" class="yan">${T.ev}</button><button id="tek" class="yan">${T.bas}</button></div>`}${ayarlar(T)}${rkGizle(T, `<button id="nas" class="yan">${T.nasil}</button>`)}</div>`, {
      devam: perdeKapat, tm: perdeKapat, evB: () => gecis(() => { const m = s.mey; ev(); if (!m) bilSor(); }), tek: () => { if (no && s.hamle) K.seri = 0; baslat(no, s.a.tarih, s.mey); }, nas: () => perde(`<h2>${T.nasil}</h2><ol>${T.kural.map(k => `<li>${k}</li>`).join('')}</ol><div class="d"><button id="tm" class="ana">${T.tamam}</button></div>`, { tm: perdeKapat }),
      olc: () => { olcum.cevir(); menu(); }, tasi: () => tasiP(),
      bild: () => { if (K.bil?.ac) { Dk.bildirimCevap(K, gunN(), false, 1); kaydet(); bilPlan(); menu(); } else bilIzin(1, menu); }, ses: () => { K.ses = !K.ses; kaydet(); menu(); }, vib: () => { K.vib = !K.vib; kaydet(); menu(); }, dil: () => { K.dil = K.dil === 'tr' ? 'en' : 'tr'; kaydet(); baslik(); ogret(); evYaz(); menu(); }, rkGiz: () => Rk.gizlilikAc() });
  }
  // ---- Ana ekran: Dolmuş Dolsun ile aynı düzen. Üstte ayar ve kese, ortada sahne, sağda günlük hediye, altta tek büyük düğme ve dört sekme ----
  const KILIT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.500 11V8a4.500 4.500 0 019 0v3" fill="none" stroke="#fff6e2" stroke-width="2.600"/><rect x="4.500" y="10.500" width="15" height="10.500" rx="3" fill="#ffd05a"/></svg>';
  const suren = () => !kilit && s.hamle > 0; // yarım kalan bölüm
  // Ana ekranı kapatmadan arkadaki bölümü değiştirir
  const arkada = f => { const e = evde(); f(); if (e) ev(); };
  // Sayfa geçişi: renkli ilmek sıraları iki yandan gelip ekranı örter, arkasında sayfa değişir, sıralar karşı yana kayar. Dokunmayı kesmez
  let gecS = 0; const GEC = 460;
  function gecis(f) {
    if (az || !document.body.animate) return f(); if (gecS) return; gecS = 1; const e = $('gecis'), n = 11, a = Math.ceil(H / n), renk = [1, 4, 2, 3, 5, 6, 1, 7, 4, 2, 5];
    if (e.dataset.a != a) { e.dataset.a = a; e.innerHTML = ''; for (let i = 0; i < n; i++) { const b = document.createElement('i'); b.style.cssText = `top:${i * a}px;height:${a + 1}px;background:url(${C.ilmek(renk[i], a).toDataURL()}) 0 0/${a}px ${a}px`; e.append(b); } }
    e.style.display = 'block'; [...e.children].forEach((b, i) => { const y = i % 2 ? 1 : -1, x = k => ({ transform: `translateX(${k * 104}%)` }), d = i * .008; b.animate([{ ...x(y), offset: 0, easing: 'cubic-bezier(.2,.7,.3,1)' }, { ...x(0), offset: .24 + d }, { ...x(0), offset: .44 + d, easing: 'cubic-bezier(.6,0,.8,.4)' }, { ...x(-y), offset: 1 }], { duration: GEC, fill: 'both' }); });
    setTimeout(f, GEC * .34); setTimeout(() => { gecS = 0; e.style.display = 'none'; }, GEC + 20);
  }
  // Odak kenardan koşarak gelen kediye kayınca tarayıcı ana ekranı yana kaydırmasın
  $('ev').addEventListener('scroll', e => { e.currentTarget.scrollLeft = e.currentTarget.scrollTop = 0; });
  // İlerlemeyi taşıma: kayıt metin kodu olur (Dk.tasiKod), yeni telefonda buraya yapıştırılır. Sunucu yok. Yapıştırılan kod güvensiz girdidir: Dk.tasiCoz'dan geçmeyen kullanılmaz
  function tasiP() {
    const T = L(), kod = Dk.tasiKod(K);
    perde(`<h2>${T.tasi}</h2><p>${T.tasiS}</p><textarea id="tsK" class="tsK" readonly rows="2" aria-label="${T.tasiKodA}">${kod}</textarea><div class="d"><button id="tsKop" class="yan">${T.tasiKop}</button></div><p class="tsA"><label for="tsG">${T.tasiAl}</label></p><textarea id="tsG" class="tsK" rows="2" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea><p id="tsU" class="bilY" role="alert"></p><div class="d"><button id="tsYuk" class="yan">${T.tasiYuk}</button><button id="tm" class="ana">${T.tamam}</button></div>`, {
      tm: menu,
      tsKop: async () => { const e = $('tsK'); let ok = false; try { await navigator.clipboard.writeText(kod); ok = true; } catch (h) { e.focus(); e.select(); try { ok = document.execCommand('copy'); } catch (h2) {} } if (ok && $('tsKop')) { cal('yildiz', 1); $('tsKop').textContent = T.tasiKopT; } },
      tsYuk: () => {
        const Y = Dk.tasiCoz($('tsG').value); if (!Y) { $('tsU').textContent = T.tasiBoz; return cal('olmaz'); }
        perde(`<h2>${T.tasi}</h2><p>${T.tasiOnay(Y.b, Dk.yildiz(Y))}</p><div class="d"><button id="tsEvet" class="ana">${T.tasiEvet}</button><button id="tsHayir" class="yan">${T.vazgec}</button></div>`, { tsHayir: tasiP, tsEvet: () => {
          // Bildirim izni ve ölçüm kaydı bu telefona aittir, koddan gelmez; günlük video sayacının büyüğü kalır. Yeniden açılana dek eski kayıt üstüne yazılmasın
          try { localStorage.setItem(KEY, JSON.stringify({ ...Y, ol: K.ol, bil: K.bil, rk: Dk.rkBirles(K.rk, Y.rk) })); } catch (e) { return tasiP(); } tasindi = true; Promise.resolve(yedekle()).finally(() => location.reload()); } });
      } });
  }
  function ev() { perdeKapat(); vsKapat(); onz = null; const mac = s.mey && meyCik(); if (kilit) baslat(K.b); vsKapat(); $('ev').hidden = false; kosT = 0; kediYaz(); evYaz(); kaydet(); kediGel(); if (mac) meyKart(mac); }
  function oyna() {
    cal('bas'); gecis(oynaAc);
  }
  function oynaAc() {
    if (!suren() && (no !== K.b || s.hamle)) return baslat(K.b);
    $('ev').hidden = true; if (!s.hamle) yarisAc(); ogret(); durt(); kipir(400);
  }
  function evYaz() {
    if (!evde()) return; const T = L(), a = suren() ? s.a : bolum(K.b), ad = no || !suren() ? T.bol(suren() ? no : K.b) : T.gunluk, haz = K.hed !== bugun(), kap = K.b < 6, bit = Object.keys(K.y).length;
    $('evA').innerHTML = AK + `<b>${K.ak}</b>`; $('evA').setAttribute('aria-label', T.dukkan + ', ' + K.ak + ' ' + T.akce); $('evM').setAttribute('aria-label', T.ayar);
    const sv = Dk.sandikVar(K); $('evN').className = 'evY' + (sv ? ' haz' : ''); $('evN').lastChild.innerHTML = sv ? T.ac + '!' : `<u><i style="width:${100 * Dk.sandikDolu(K) / Dk.SANDIK}%"></i></u>${Dk.sandikDolu(K)}/${Dk.SANDIK}`; $('evN').setAttribute('aria-label', sv ? T.ac + ', ' + T.sanAc : `${Dk.sandikDolu(K)}/${Dk.SANDIK}, ${T.sanK(Dk.SANDIK - Dk.sandikDolu(K))}`);
    $('evH').className = 'evY' + (haz ? ' haz' : ''); $('evH').lastChild.textContent = haz ? T.hediye : T.yarin; $('evH').setAttribute('aria-label', (haz ? T.hediye + ', ' + T.hedB(Dk.hediyeN(K).ak) : T.yarin + ', ' + T.hedY));
    $('evO').innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.500l12.500 7.500L7 19.500z" fill="#fff" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg><s class="par"></s><span>${suren() ? T.devam : ad}</span>`; $('evB2').textContent = [suren() && ad, T.mot[a.ad][0], !suren() && a.zor && T.zor, K.seri > 1 && T.seri(K.seri)].filter(Boolean).join(' · ');
    const gb = Dk.gorevler(K, bugun()).filter(g => !g.al).length, gh = Dk.gorevBekleyen(K, bugun()), yd = Dk.yolDurum(K, AY()), yb = yd.acik - yd.al; $('evG').lastChild.textContent = gb || ''; $('evG').lastChild.className = gh ? 'haz' : ''; $('evG').setAttribute('aria-label', T.gorev + (gb ? ', ' + T.gvA(gb) : '')); $('evU').lastChild.textContent = yb || ''; $('evU').lastChild.className = 'haz'; const eh = Dk.esyalar(K).filter(e => e.hazir).length; $('evE').lastChild.textContent = eh || ''; $('evE').lastChild.className = 'haz'; $('evE').setAttribute('aria-label', T.esT + (eh ? ', ' + eh : '') + ', ★ ' + Dk.yildiz(K)); $('evU').setAttribute('aria-label', T.yol + ', ' + (yd.esik ? T.yolA(yd.kalan) : T.yolTam));
    $('evV').hidden = Dk.kapali('meydan') ? !meAg.var() : K.b < Dk.MEYDAN.b; $('evV').className = 'evY' + (Y.temiz(K.m).tek?.gun === bugun() ? '' : ' haz'); $('evV').lastChild.textContent = T.meK; $('evV').setAttribute('aria-label', T.me);
    Kr.resim(K.kisi, 'iyi'); $('evK').src = Kr.yol(K.kisi, 'sevinc'); $('evK').hidden = K.kisi === 'tekir';
    const alt = [`${bit}/${B.length}`, kap ? KILIT + 6 : haftam().length + '/7', `${K.kisiler.length}/${Object.keys(Dk.KISI).length}`, `${K.temalar.length}/${Object.keys(Dk.TEMA).length}`];
    $('evS').innerHTML = T.sekE.map((t, i) => `<button data-e="${i}" ${i === 1 && kap ? 'disabled' : ''}>${i === 2 ? Kr.html(K.kisi, 'iyi') : '<canvas></canvas>'}<b>${t}</b><small>${alt[i]}</small></button>`).join('');
    const [c0, c1, c3] = $('evS').querySelectorAll('canvas'); C.kucuk(c0, desen(B[Math.min(B.length, Math.max(1, K.b - 1)) - 1]), EN, BOY, 12); C.kucuk(c1, desen(M.gunluk(B, bugun())), EN, BOY, 12); temaResmi(c3, K.tema);
    [duvar, hafta, () => dukkan(1), () => dukkan(3)].forEach((f, i) => $('evS').children[i].onclick = f); evCiz();
  }
  // Püskül ana ekrana yumağının peşinden koşarak girer, oturur, arada yumakla oynar; dokununca mırlar
  let kedT = 0; const kedHal = (h, ms2) => { clearTimeout(kedT); $('evP2').className = 'ked ' + h; if (ms2) kedT = setTimeout(() => { kedHal('otur'); kedT = setTimeout(kedOyna, 6000); }, ms2); };
  const kedOyna = () => { if (evde() && !document.hidden) kedHal('pati', 3600); };
  function kediGel() { if (!kedHaz) return kedHal('yok'); if (az) return kedHal('otur'); kedHal('kos gel', 1150); }
  function kediSev() { cal('miyav'); kedHal('pati', 2400); if (az) return; for (let i = 0; i < 5; i++) { const k = document.createElement('i'); k.className = 'kalp'; k.textContent = '♥'; k.style.cssText = `left:${20 + i * 14}%;animation-delay:${i * .09}s`; $('evP2').append(k); setTimeout(() => k.remove(), 1500); } }
  // Dokumacı arada gülümseyip selam verir
  let selT = 0; function selam() { clearTimeout(selT); if (az) return; const f = g => { if (!evde()) return; const e = $('evK'), k = K.kisi; if (!document.hidden && Kr.resim(k, 'iyi')) { e.src = Kr.yol(k, g ? 'sevinc' : 'iyi'); e.classList.toggle('sel', g); } selT = setTimeout(() => f(!g), g ? 1500 : 3800); }; selT = setTimeout(() => f(false), 1700); }
  // Tezgâh kendi kendine dokur: mekik gidip gelir, her geçişte bir sıra biter. Kilim dolunca parlar, silinir, baştan dokunur. Yarım kalan bölümde durur: orada gerçek ilerleme görünür
  let dokT = 0; function evDoku(q, kx, ky, d) {
    clearTimeout(dokT); const c = $('evW'), m = $('evMk'); c.className = ''; c.width = q * EN * dpr; c.height = q * BOY * dpr; m.hidden = true; if (az || suren()) return;
    Object.assign(c.style, { left: kx + 'px', top: ky + 'px', width: q * EN + 'px', height: q * BOY + 'px' }); const g = c.getContext('2d'), a = q * dpr, sp = {}; let r = 5, k = 0; const mk = C.mekik(q * .9 * dpr, 0); m.width = mk.width; m.height = mk.height; m.getContext('2d').drawImage(mk, 0, 0); m.style.width = q * 2.16 + 'px';
    const f = () => {
      if (!evde()) return; if (document.hidden || $('perde').classList.contains('a')) { dokT = setTimeout(f, 500); return; }
      if (r >= BOY) { m.hidden = true; if (k++ < 1) { c.className = 'par'; dokT = setTimeout(f, 2600); } else { c.className = 'sil'; dokT = setTimeout(() => { g.clearRect(0, 0, c.width, c.height); c.className = ''; r = 5; k = 0; f(); }, 700); } return; }
      const i = r % 2 ? EN - 1 - k : k, n = d[r * EN + i]; g.drawImage(sp[n] = sp[n] || C.ilmek(n, a), i * a, (BOY - 1 - r) * a, a + .5, a + .5); m.hidden = false; m.style.transform = `translate(${kx + (i + .5) * q - q * 1.08}px,${ky + (BOY - .5 - r) * q - q * .63}px)`; if (++k >= EN) { k = 0; r++; } dokT = setTimeout(f, k ? 95 : 260); };
    dokT = setTimeout(f, 900);
  }
  // Sahne resmi: tezgâhta sıradaki kilim durur, yarım kalan bölümde gerçekten dokunduğu kadarı görünür
  function evCiz() {
    if (!evde()) return; const c = $('evC'), yan = W > H && H < 560, p = $('evP').getBoundingClientRect(), a = suren() ? s.a : bolum(K.b), adH = $('evAd').getBoundingClientRect().bottom, sagW = yan ? p.left : W; $('ev').style.setProperty('--evp', p.height + 'px');
    const ustB = adH + 6, altB = yan ? H - 14 : p.top - 16, q = Math.max(6, Math.min((altB - ustB) / (BOY + 3.4), (Math.min(sagW, 560) - (yan ? 110 : 84)) / (EN + 3))), bos = altB - ustB - q * (BOY + 3);
    const kx = (sagW - q * EN) / 2, ky = ustB + bos * .55 + q * 1.5, d = suren() ? s.d : desen(a), y = suren() ? s.y : Array(EN).fill(5);
    c.width = W * dpr; c.height = H * dpr; c.getContext('2d').drawImage(C.evSahne({ W, H, dpr, q, kx, ky, EN, BOY, d, y, tema: K.tema, p: yan ? { x: p.left - 10, y: Math.max(8, p.top - 44), w: p.width + 20 } : { x: (W - Math.min(W, 620)) / 2, y: p.top - 14, w: Math.min(W, 620) } }), 0, 0);
    evDoku(q, kx, ky, d); selam();
    const k = $('evK').style, b = Math.min(q * 9.2, 210), dip = yan ? H : p.top - 10; k.width = k.height = b + 'px'; k.left = Math.max(-b * .1, kx - 1.5 * q - b * .3) + 'px'; k.top = dip - b + 'px';
    const e = $('evP2').style, kb = Math.min(q * 9.4, 220); e.setProperty('--k', kb + 'px'); e.left = Math.min(sagW - kb * .97, kx + q * EN - kb * .52) + 'px'; e.top = dip - kb * 1.1 + 'px';
    const y2 = ky - q * .2, x2 = Math.max(8, kx - 1.5 * q - 46); Object.assign($('evN').style, { top: y2 + 'px', left: x2 + 'px' }); Object.assign($('evH').style, { top: y2 + 'px', left: Math.min(sagW - 84, kx + q * EN + 1.5 * q - 30) + 'px' });
    const v = $('evV'), nh = $('evN').offsetHeight + 8; Object.assign(v.style, yan ? { top: y2 + 'px', left: x2 + 84 + 'px' } : { top: y2 + nh + 'px', left: x2 + 'px' });
  }
  // ---- Ödüller ----
  const sayac = (e, n) => { if (!e || az) return; const t0 = performance.now() + 700, f = z => { if (!e.isConnected) return; const k = Math.max(0, Math.min(1, (z - t0) / 700)); e.textContent = Math.round(n * k); if (k < 1) requestAnimationFrame(f); }; e.textContent = 0; requestAnimationFrame(f); };
  const sanCub = () => { const T = L(), d = Dk.sandikDolu(K), v = Dk.sandikVar(K); return `<div class="sanC${v ? ' haz' : ''}"><img src="g/o-sandikk.webp" alt=""><div>${v ? T.sanH : T.sanK(Dk.SANDIK - d)}<u>${[0, 1, 2, 3, 4].map(i => `<i class="${i < d ? 'v' : ''}"></i>`).join('')}</u></div></div>`; };
  const parca1 = (img, yazi_, i, ek = '') => `<div class="od1 ${ek}" style="animation-delay:${.04 + i * .1}s">${img}<b>${yazi_}</b></div>`;
  // Kilim sandığı: önce kapalı durur, dokununca açılır. son: pencere kapanınca
  function sandik(son) {
    const T = L(); if (!Dk.sandikVar(K)) { cal('olmaz'); return perde(`<h2>${T.sandik}</h2><div class="sanS"><img src="g/o-sandikk.webp" alt=""></div>${sanCub()}<div class="d"><button id="tm" class="ana">${T.tamam}</button></div>`, { tm: perdeKapat }, 'sanP'); }
    const buyuk = ((K.san || 0) + 1) % 2 === 0;
    new Image().src = 'g/o-sandika.webp'; // açılınca boşluk görünmesin
    perde(`<h2>${buyuk ? T.sanB : T.sandik}</h2><div class="sanS bekle"><img src="g/o-sandikk.webp" alt="">${ked('otur')}</div><p>${T.sanH}</p><div class="d"><button id="sanA" class="ana">${T.sanAc}</button></div>`, { sanA: () => {
      const o = Dk.sandikAc(K); if (!o) return; kaydet(); yedekle(); akceYaz(); gucYaz(); $('sanA').disabled = true; cal('patla'); const kap = $('perde').querySelector('.sanS'); kap.className = 'sanS titre'; setTimeout(() => {
      if (!kap.isConnected) return; cal('altin');
      const l = [[`<img src="g/o-kese.webp" alt="">`, '+' + o.ak], ...Object.keys(Dk.GUC).filter(g => o.guc.includes(g)).map(g => [gucSvg(g), '×' + o.guc.filter(k => k === g).length])], oz = o.kisi ? [Kr.html(o.kisi, 'sevinc'), T.yeniK(T.kisi[o.kisi][0])] : o.tema ? ['<canvas id="ozT"></canvas>', T.yeniT(T.tema[o.tema])] : 0;
      perde(`<h2>${buyuk ? T.sanB : T.sandik}</h2><div class="sanS acik"><s></s><img src="g/o-sandika.webp" alt="">${ked('pati')}</div>${oz ? parca1(...oz, 0, 'oz') : ''}<div class="ods">${l.map((a, i) => parca1(...a, i + 1)).join('')}</div><div class="d"><button id="tm" class="ana">${T.tamam}</button></div>`, { tm: () => { perdeKapat(); son(); } }, 'sanP dur'); if (o.tema) temaResmi($('ozT'), o.tema); setTimeout(() => akceUc($('perde').querySelector('.ods .od1'), o.ak), 900); }, az ? 0 : 620);
    } }, 'sanP');
  }
  // Yedi günlük hediye merdiveni
  function hediyeler() {
    const T = L(), haz = K.hed !== bugun(), n = K.hs || 0, sira = haz ? n % 7 : (n - 1 + 7) % 7;
    perde(`<h2>${T.hedT}</h2><div class="hedM">${Dk.HEDIYE.map((h, i) => `<div class="${i < sira || i === sira && !haz ? 'al1' : ''}${i === sira ? ' bu' : ''}"><small>${T.hedG(i + 1)}</small><img src="g/o-${i === 6 ? 'hediye' : i > 3 ? 'kese' : 'akce'}.webp" alt=""><b>${h.ak * (K.kisi === 'defne' ? 2 : 1)}</b>${h.guc ? gucSvg(h.guc) : ''}</div>`).join('')}</div><p>${haz ? (Dk.donus(K, bugun()) ? `<b class="donus">${T.don(Dk.DONUS.ak)}</b>` : '') : T.hedY}</p><div class="d">${haz ? `<button id="hedA" class="ana">${T.topla}</button>` : `<button id="tm" class="ana">${T.tamam}</button>`}</div>`, { tm: () => { perdeKapat(); evYaz(); }, hedA: () => { const o = K.ak; if (!Dk.hediye(K, bugun())) return; cal('akce'); setTimeout(() => cal('altin'), 200); kaydet(); yedekle(); akceYaz(); gucYaz(); evYaz(); hediyeler(); akceUc($('perde').querySelector('.bu'), K.ak - o); } }, 'hedK' + ($('perde').querySelector('.hedK') ? ' dur' : ''));
  }
  // Haftanın kilimi: her gün bir parça. Kaçan gün hafta bitmeden dokunabilir, gelecek günler kapalı
  const haf = t => { const g = M.gunNo(t) + 3; return [Math.floor(g / 7), g % 7]; }, haftam = () => { const h = haf(bugun())[0]; if (K.hf?.h !== h) K.hf = { h, g: [] }; return K.hf.g; };
  function hafta() {
    const T = L(), g = haftam(), b = haf(bugun())[1];
    perde(`<h2>${T.hafta}</h2><p class="hafP"><img src="g/o-kese.webp" alt=""><span><b>${T.haftaN(g.length)}</b><br>${T.hafO}</span></p><div class="duvar hafta${g.length > 6 ? ' altin' : ''}">${T.gunler.map((d, i) => `<button class="${i === b ? 'bugun' : ''}${g.includes(i) ? ' bit' : ''}" ${i > b || g.includes(i) ? 'disabled' : ''}><canvas></canvas><i>${g.includes(i) ? '★' : d}</i></button>`).join('')}</div><div class="d alt"><button id="tm" class="ana">${T.tamam}</button></div>`, { tm: perdeKapat }, 'asili haftalik');
    $('perde').querySelectorAll('.duvar button').forEach((e, i) => { const t = bugun(i - b); C.kucuk(e.firstChild, desen(M.gunluk(B, t)), EN, BOY, 12); e.onclick = () => gecis(() => baslat(0, t)); }); sirali('.duvar button');
  }
  function duvar() {
    const T = L(), bit = Object.keys(K.y).length;
    perde(`<h2>${T.duvar}</h2><p>${T.duvarN(bit, B.length)}${K.alt ? ' · ' + T.altH(K.alt) : ''}</p><div class="duvar">${B.map((b, i) => `<button data-n="${i + 1}" class="${i + 1 === K.b ? 'sira' : ''}" ${K.y[i + 1] || i + 1 === K.b ? '' : 'disabled'} aria-label="${T.bol(i + 1)}, ${T.mot[b.ad][0]}"><canvas></canvas><i>${K.y[i + 1] ? '★'.repeat(K.y[i + 1]) : i + 1 === K.b ? '▶ ' + (i + 1) : i + 1}</i></button>`).join('')}</div><div class="d alt"><button id="tm" class="ana">${T.tamam}</button></div>`, { tm: perdeKapat }, 'asili');
    $('perde').querySelectorAll('.duvar button').forEach((e, i) => { C.kucuk(e.firstChild, desen(B[i]), EN, BOY, 12); e.onclick = () => gecis(() => baslat(i + 1)); });
    $('perde').querySelector(`[data-n="${Math.min(B.length, K.b)}"]`)?.scrollIntoView({ block: 'center' }); sirali('.duvar button');
  }
  $('menuB').onclick = () => { if (!kilit && !rkIzin) menu(); }; $('kisiB').onclick = () => { if (!kilit && !ortulu()) dukkan(1); }; $('akceB').onclick = () => { if (!kilit && !ortulu()) dukkan(0); }; for (const g in Dk.GUC) $('g-' + g).onclick = () => guc(g);
  $('evM').onclick = menu; $('evA').onclick = () => dukkan(0); $('evO').onclick = oyna; $('evK').onclick = () => dukkan(1);
  $('evV').onclick = meydan; $('evH').onclick = hediyeler; $('evG').onclick = gorevP; $('evU').onclick = ustaYolu; $('evE').onclick = atolye; $('evN').onclick = () => sandik(ev); $('evP2').onclick = kediSev; $('oyK').onclick = () => { if (kilit || ortulu()) return; cal('miyav'); ruhla('sevinc', 1300); kipir(1400); };
  const yenile = () => { boyutla(); evCiz(); kipir(200); }; addEventListener('resize', yenile);
  // iPhone güvenli alanı sayfa açıldıktan sonra bildirir
  const ga = new ResizeObserver(() => { if ($('cen').offsetHeight !== cen || $('alt').offsetHeight !== altG) yenile(); }); ga.observe($('cen')); ga.observe($('alt'));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kipir(200); else { onz = null; ac?.suspend?.(); if (s.a.sn) kaydet(); yedekle(); } });
  // Android geri tuşu: açık pencereyi kapatır, oyundayken molayı açar, moladayken uygulamayı küçültür
  // Capacitor sayfa açılırken dinleyicileri bir kez sıfırlar (Bridge.reset); erken kaydolan silinir, o yüzden yüklendikten sonra kaydolunur
  const yuklu = f => document.readyState === 'complete' ? f() : addEventListener('load', f);
  if (window.Capacitor?.isNativePlatform?.()) yuklu(() => setTimeout(() => window.Capacitor.addListener?.('App', 'backButton', () => { if (rkAcik) return; if ($('tm')) $('tm').click(); else if (!kilit && !ortulu()) menu(); else yerel('App', 'minimizeApp'); }), 600));
  // Reklam: sayfa açıldıktan sonra (Capacitor erken kaydolan dinleyicileri siler), öğretici bittiyse
  yuklu(rkBaslat);
  // Odak çerçevesi yalnız klavyeyle gezene görünür
  addEventListener('keydown', () => document.body.classList.add('klavye')); addEventListener('pointerdown', () => document.body.classList.remove('klavye'));
  // ---- Açılış: doğrudan oyun ----
  temaYaz(); kisiYaz(); kediGiy();
  if (s) { $('guc').hidden = no === 1 || !!s.mey; boyutla(); kurGoruntu(); baslik(); ogret(); kipir(400); const b = s.a.sn && s.kal <= 0 ? 'kaybetti' : M.bitti(s); if (b) { kilit = true; isler.push({ tur: 'son', b }); } } else baslat(K.b);
  // İlk oyuncu doğrudan ilk kilime başlar, sonra oyun hep ana ekrandan açılır
  if (!kilit && (K.b > 1 || Object.keys(K.y).length)) ev();
  document.fonts?.ready.then(() => { dolK = ''; kipir(100); });
  if (olcum) { olcum.ac(); document.addEventListener('visibilitychange', () => document.hidden ? olcum.kapan() : olcum.ac()); }
  // Uzaktan ayar en çok 6 saatte bir tazelenir; dosya kaldırıldıysa (404) gömülü değerlere dönülür, ağ yoksa eldeki kalır
  if (canli && !(Date.now() - ayarT >= 0 && Date.now() - ayarT < 6 * 3600000)) setTimeout(() => fetch(AYAR_UC, { cache: 'no-cache', credentials: 'omit', referrerPolicy: 'no-referrer' }).then(r => r.ok ? r.text() : r.status === 404 ? 'null' : Promise.reject(0)).then(m => { if (m.length < 4000) localStorage.setItem(AYAR_KEY, JSON.stringify({ t: Date.now(), a: JSON.parse(m) })); }).catch(() => {}), 2500);
  window.__kl = { get s() { return s; }, get K() { return K; }, get mesgul() { return !!is || isler.length > 0; }, get kilit() { return kilit; }, altin, guc, dukkan, gorev: gorevP, yol: ustaYolu, atolye, bilSor, kazandi, kartCiz, ev, get evde() { return evde(); }, raf: id => { const m = mak.get(id); return m && [m.x, rafY - rs * .5]; }, get son() { return is?.o.tur === 'son' ? is.t : 0; }, bas, baslat, yer: k => [sutX(k), st + ms * .55] };
});
