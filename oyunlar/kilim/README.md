# Püskül (klasör ve paket adı: kilim)

22 Aralık 2026'da adı Kilim'den Püskül'e çevrildi; kedisi, logosu ve simgesi aynı karakter. Paket kimliği `com.begimb.kilim` değişmez.

Yol haritasının şubat oyunu. Makaraya dokun, ip kendi rengindeki açık ilmekleri dokusun, bölüm sonunda gerçek bir kilim motifi çıksın.

- `motor.js` kurallar, `cizim.js` çizimler, `oyun.js` ekran, `bolumler.js` 72 bölüm (`bolum_uret.js` yazar).
- Zorluk: `node bolum_uret.js` her bölüm için 320 dağıtım dener; hedef kayıp oranına yakın, gerilimi sona süren ve düşünmeden oynanınca kaybedilen dağıtımı seçer. Hedefler `ayar(n)` içindedir. Kural değişince yeniden çalıştır.
- Yenilik sırası: 3 dar raf, 4 renk kuşağı, 5 TAM ve Altın mekik, 6 altı renk, 7 kapalı makara, 8 nazar boncuğu, 10 dar süre, 12 bağlı makaralar, 17 kedi, 12 üç yerlik raf (nefes bölümleri hariç), 19 iki bağlı çift.
- Ana ekran Dolmuş Dolsun ile aynı düzendedir: üstte ayarlar ve kese, ortada tezgâh, önünde canlı kedi (koşarak gelir, oynar, dokununca sevilir), solda kilim sandığı, sağda günlük hediye, altta tek büyük düğme ve dört sekme (Kilimler, Haftalık, Dokumacı, Atölye). Yeni oyuncu görmez, doğrudan 1. bölüme başlar. Denemesi: `node uygulama/deneme/ana_ekran.cjs`.
- `dukkan.js` akçe, güçler, karakterler, süre ve yarış kuralları (ekrandan bağımsız, testli). `karakter.js` 22 dokumacının (ikisi hayvan dostu: Karabaş, Pamuk) resimlerini verir (dörder yüz ifadesi, `cizim3b/insan.py` ile çizilir).
- Ödüller: 7 adımlık günlük hediye (gün kaçınca sıfırlanmaz), her 5 kilimde bir sandık (2. sandıkta Defne, 4. ve 8. sandıkta atölye, 6. sandıkta Karabaş), haftanın kilimi bitince 300 akçe ve dört güç. Sayılar `dukkan.js` içindedir.
- Sahnede hep tek Püskül vardır. Oyunda rafın sağ ucunda oturur, raf dolarken telaşlanır, 7 saniye beklenirse bir makara gösterir, kaybedince ipe dolanır. Rakip olmaz.
- Kedi oyunda da canlıdır: zincir 3 olunca, boncukta, altın mekikte ve son koşuda yumağın peşinden rafın üstünden koşar; ipuçlarını o verir.
- Süre: 4. bölümden itibaren her bölümde, yalnız düşünürken işler. Makara başına 2,8 saniyeden 2,2'ye iner; dar süreli bölümlerde 2,1'den 1,7'ye (`bolum_uret.js`). Dar süreli ve zor bölümler yarıştır; rakip süre dolunca bitirir. Tezgâhın üstündeki sıralama tablosunda öndeki üst şeritte durur; geçilince şeritler yer değiştirir ve yazıyla haber verilir. Haftanın kilimi süresizdir.
- Akçe oynayarak (uygulamada istenirse ödüllü reklamla) kazanılır, gerçek para yoktur. Akçe güçlere, yeni dokumacılara ve atölye görünümlerine gider.
- Dükkân dört sekmedir: Güçler (günün fırsatı, üç paket, güçler), Dokumacı (fiyata göre sıralı 22 dokumacı), Püskül (kedinin görünümleri: örgü bere, çiçek tacı, duman, smokin; altın taç yalnız Usta Yolu'ndan), Atölye. Günün fırsatı alınmamış bir eşyayı gün boyu yüzde 30 ucuz verir. Yeni alınan eşya ışık ve konfetiyle kutlanır.
- Günün görevleri (ana ekranda üstteki liste düğmesi): her gün üç görev, üçü bitince ek ödül. Usta Yolu (madalya düğmesi): ayda bir yenilenen 15 basamaklı ödül yolu; puan kilim bitirmekten (yıldız kadar) ve görevlerden (5) gelir. Üst üste ilk bitirişlerde seri ödülü vardır. Kuralların hepsi `dukkan.js` içinde, testleri `test/kilim.test.js` içinde.
- Püskül'ün görünümleri `KEDI=<ad> python cizim3b/kedi.py <klasör>/<ad>` (ardından aynı komuta `otur pati kos dans`) ile çizilir, `paket.py` bunları `g/<ad>-ked-*.webp` ve `g/<ad>-kedi-*.webp` yapar. Oyunda `kediGiy()` şeritleri yükleyip CSS değişkenleriyle değiştirir.
- `reklam.js` ödüllü reklam (aşağıda "Reklamlar"), `reklam_kontrol.mjs` tarayıcıda sahte köprüyle dener.
- `cozum.js` tam çözücü ve zorluk ölçümü, `sanal_oyuncu.mjs` ekrandan oynayan bot, `test/kilim.test.js` testler.
- Yazı tipi Fredoka (SIL Open Font License). Motif anlamlarının kaynağı: https://en.wikipedia.org/wiki/Kilim_motifs

## Uygulama (`uygulama/`)

Capacitor kabuğu, paket adı `com.begimb.kilim`. Web dosyaları üst klasörden kopyalanır: `npm ci`, sonra `npm run android` ya da `npm run ios` (Node 24).
MacBook'ta `scripts/ios.zsh kilim-sim` simülatörde oynatır, `scripts/ios.zsh kilim-testflight` main'den TestFlight'a yükler.
`.github/workflows/kilim.yml` her değişiklikte ikisini de derler, emülatörde ve simülatörde oynatır; APK ile ekran görüntüleri `kilim-uygulama` dalındadır.

## Reklamlar (AdMob, yalnız ödüllü)

Uygulamada (Android/iOS) `@capacitor-community/admob` 9.1.0; web/PWA'da reklam yok, düğmeler hiç çizilmez, sahte reklam da yok (`web.mjs` `reklam.js`'i web sayfasına koymaz). Geçiş reklamı yok.

- `reklam.js`: izin akışı, yükleme, gösterim. Ödül yalnız eklentinin "ödül kazanıldı" olayından sonra, reklam kapanınca verilir. Yarıda kapatma, yüklenememe, gösterilememe ödül vermez; düğme geri açılır, "Reklam şu an yok" (ya da "Ödül için sonuna kadar izle") çıkar.
- İzin kapalı başlar: Google'ın izin bilgisi (UMP) alınamazsa ya da "reklam istenebilir" demezse o oturumda SDK başlamaz, iPhone'da izleme izni (ATT) sorulmaz, reklam istenmez.
- İzin penceresi öğreticide açılmaz: reklam, ilk teklifin mümkün olduğu 4. bölüm açılırken başlar. Açık bir kartın üstüne açılmaz; pencere açıkken bölüm süresi ve dokunuş durur (takılırsa oyun kilitlenmez). Reklam bundan sonra önceden yüklenir. Meydan okumada hiçbir teklif yok. Avrupa'da Ayarlar ve Mola pencerelerinde "Reklam gizliliği" düğmesi çıkar.
- Yerleşim ve sınırlar `dukkan.js` `REKLAM` içinde (testli), ilk 3 bölümde teklif yok:
  1. Bölüm sonu "2 kat akçe": bölümün kazandırdığı kadar daha (haftanın yedi parçası bitince gelen toplu ödül katlanmaz), bölüm başına bir kez, ödül 20 akçeden azsa teklif yok, günde 4.
  2. Kaybedince "videoyla devam": güçle aynı etki (rafta +1 yer ya da `sureEk` kadar süre: 15 sn, Damla'da 22; güç gibi üç yıldız hakkını harcar), bölüm başına bir kez, yalnız bedava devam yokken (`devamBedava`: ilk 10 bölümde ve haftanın kiliminde ilk devam bedavadır) ve yalnız oyunu gerçekten sürdürecekse, günde 4.
  3. Dükkân (Güçler sekmesi) "izle, 40 akçe kazan": günde 3. En ucuz güç 30, günlük hediyenin ilk günü 30, görev ödülleri 30-60 akçe.
- Kimlikler tek yerde: reklam birimleri `reklam.js` `AYAR` (`canli` gerçek, `test` Google'ın örnek birimleri); uygulama kimlikleri
  `uygulama/android/app/src/main/res/values/strings.xml` (`admob_app_id`) ve `uygulama/ios/App/App/Info.plist` (`GADApplicationIdentifier`).

**Gerçek reklam yalnız mağaza derlemesinde.** Depodaki kod her zaman Google'ın test birimlerini ister (`DERLEME_CANLI = false`, elle değiştirilmez).
İki kilit: (1) derleme anında `PUSKUL_ADS_LIVE=1 npm run www` (`uygulama/kopyala.mjs`) yalnız `www/` kopyasına canlı bayrağı yazar; (2) çalışma anında
debug derleme (`Capacitor.DEBUG`: Android debuggable APK, iOS Debug/simülatör) canlı bayrakla bile test birimi ister. `kilim.yml` ve `kilim-testflight` derlemeleri
bayrağı vermez, hep test reklamlıdır. Canlı bayraklı mağaza derlemesi TestFlight'ta da görünür ve gerçek reklam ister: o sürümde reklama dokunulmaz,
yüklemeden sonra `npm run www` bayraksız yeniden çalıştırılır (yoksa sonraki `cap sync` de canlı kopyayı taşır). Kendi reklamımıza kendi cihazımızdan tıklamak geçersiz trafik sayılır, hesap kapanabilir.

Kontrol: `npm test` (kökte; `test/puskul-reklam.test.js` her `test:hizli` koşusunda da çalışır), `node oyunlar/kilim/reklam_kontrol.mjs <çıktı>` (tarayıcı, sahte köprü, TR/EN ekran görüntüleri).
Yayından önce: AdMob'da UMP/GDPR mesajı, `app-ads.txt`, uygulamanın mağaza kaydına bağlanması.

## Web sayfası

Adres (yayınlanınca): `https://begimb.github.io/puskul/`, indirme sayfası `indir.html`. `begimb/begimb.github.io` deposunun `puskul/` klasöründen yayınlanır:

1. `node web.mjs && node web_kontrol.mjs`
2. `web-cikti/` içeriği `begimb.github.io/puskul/` klasörüne kopyalanır, main'e gider.
3. `node web_kontrol.mjs /tmp/puskul-web https://begimb.github.io/puskul/` ile canlı sayfa denenir.

`node oyunlar/kilim/web.mjs` oyun dosyalarını ve `web/` klasörünü `web-cikti/` içinde birleştirir (yayın adresi `https://begimb.github.io/puskul/`), `node oyunlar/kilim/web_kontrol.mjs` çıktıyı alt adreste açıp tanıtım, gizlilik ve destek sayfalarını, ilk hamleyi ve internetsiz açılışı dener.

`node oyunlar/kilim/esitlik_ekran.mjs <klasör> [sahne,sahne]` iPhone (WebKit), Android ve web ekranlarını yan yana çeker, farkı ölçer. Görünüm değişince koş: üçü aynı kalmalı.
Arama motorları için `web.mjs` tanıtım sayfasını iki adrese yazar (`indir.html` Türkçe, `download.html` İngilizce) ve her sayfaya başlık, paylaşım kartı (`web/tanitim/kart.jpg`), `sitemap.xml`, `llms.txt` ekler; `robots.txt` begimb.github.io kökündedir.
`web/indir.html` tanıtım sayfası, `gizlilik.html` ve `destek.html` yan sayfalar; görünüm `sayfa.css`, dil ve destek formu `sayfa.js`. Tanıtım ekran görüntüleri (`web/tanitim/`, Türkçe ve İngilizce) oyundan üretilir: `node oyunlar/kilim/web_ekran.mjs`.

## Atölyem ve bildirimler (27.12.2026)
- **Atölyem:** toplanan yıldızla sekiz eşya açılır (`Dk.ESYA`), dokununca odaya konur ve 25 akçe verir. Çizim: `cizim3b/esya.py`, resimler `g/e-*.webp`.
- **Bildirim:** yalnız uygulamada, telefonda zamanlanır (`@capacitor/local-notifications`, sunucu yok): son oyundan sonraki 7 günün her birinde 19:00'da bir hatırlatma (`Dk.bildirimPlan`). Oyuna girince plan yarından başlayarak yenilenir, yani girilen güne bildirim gitmez. İzin açılışta sorulmaz; 1. bölüm bitince ("İleri" ya da eve dönüş) oyunun kendi kartı sorar, "Şimdi değil" diyene 3 günde bir, en çok 3 kez. Web sayfasında bildirim yoktur: kapalı sayfaya zamanlanmış bildirim sunucu (web push) ister. Ayarlarda aç-kapa. Tam saatli alarm izni manifestten çıkarılır.

## Ölçüm, uzaktan ayar, ilerlemeyi taşıma (28.12.2026)
- **Ağ:** oyun yalnız üç uca çıkar (`test/magaza.test.js` sınar): meydan okuma (`meydan.js`, yalnız oyuncu açınca), kimliksiz ölçüm `POST https://dolmus-bulut.nivo-web.workers.dev/v1/olcum` ve uzaktan ayar `https://begimb.github.io/puskul/ayar.json`. İkisi de yalnız uygulamada (geliştirme derlemesi değil) ve yayındaki sitede çalışır; çerez ve geldiği adres gönderilmez.
- **Ölçüm** (`Dk.olcumKur`, Simit Fırını'ndaki `www/olcum.js` ile aynı metin): `a0`-`a90` açılış günü, `d0`-`d4` oturum süre aralığı, `k<bölüm>` kazanılan, `x<bölüm>` kaybedilen bölüm (`kg`/`xg` günün kilimi), `pay` paylaşma, `xs` yakalanmayan hata sayısı (mesaj, yığın, adres gitmez). Kimlik, ad, cihaz bilgisi yok. Ayarlar › Anonim ölçüm kapatır. Sunucu: `bulut/worker.js`, sorgular `bulut/olcum.sql` (hata: `olay = 'xs'`).
- **Uzaktan ayar:** `web/ayar.json` web sayfasıyla yayınlanır; değiştirmek için yalnız o dosya `begimb.github.io/puskul/` altında güncellenir, sürüm gerekmez. Oyun en çok 6 saatte bir indirir, bir sonraki açılışta uygular. Alanlar ve sınırlar `dukkan.js` `AYAR_SINIR` içinde (hediye, dönüş ödülü, eşya ve bölüm akçesi, fiyat ve fırsat yüzdesi, puan isteme eşiği, bildirim saati, süre yüzdesi, bedava devam bölümü); sınır dışı değer yok sayılır, dosya gelmezse gömülü değerler geçerlidir. `kapali`: `puan`, `paylas`, `bilsor`, `firsat`, `olcum`, `meydan` (acil kapatma). Service worker bu dosyayı önbelleğe almaz.
- **İlerlemeyi taşı:** Ayarlar'da kayıt `PSK1.<base64>.<özet>` kodu olarak verilir, öbür cihazda yapıştırılır (sunucu yok). İçe alınan kod güvensiz girdidir: `Dk.tasiCoz` özeti ve her alanı tür ve sınırla denetler, yalnız bilinen alanları yeni nesneye kopyalar. Bildirim izni, ölçüm kaydı ve süren bölüm taşınmaz.
- **Meydan okuma** (8. bölümden sonra ana ekranda): tek başına (ortalama ve sıra) ya da rakibe karşı. Kurallar ve sunucu bağı `meydan.js` (Simit Fırını'ndaki `www/meydan.js` ile bire bir aynı dosya; Dolmuş Dolsun'daki `SAF.mo*` ile aynı kararlar, `test/meydan-ortak.test.js`), tahta ve puan `Dk.meydanKur`/`Dk.meydanPuan`, ekran `oyun.js`. Uçtan uca deneme: `node test/meydan-puskul-e2e.mjs`. Sunucuda en az 20 oyuncu yoksa sonuç "tahmini" yazar; denk oyuncu yoksa rakip "bilgisayar" yazar.
- Bunlardan biri değişirse gizlilik sayfaları (`web/gizlilik.html`, `www/gizlilik.html`), `PrivacyInfo.xcprivacy` ve `studio/magaza/puskul.md` birlikte değişir.
- **Katman:** durağan sahne (`arka`) oyun tuvalinin altında ayrı bir tuvaldir (`#ca`); oyun tuvali her karede silinir, sahne yeniden basılmaz. Sarsıntı, yakınlaşma ve bitiş sahnesinde sahne eskisi gibi tuvale çizilir. Dolabın gölgesi ve ön eşik gibi geçişli boyamalar `sabit()` ile bir kez hazır resme çizilir.
- **Hız:** makaralar renk başına ayrı şerittir (`g/makara-1..7.webp`); durağan sahne ve hazır resimler ölçü değişmedikçe yeniden çizilmez; desen kâğıdı sahneye bir kez basılır.
