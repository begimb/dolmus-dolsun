# Püskül (klasör ve paket adı: kilim)

22 Aralık 2026'da adı Kilim'den Püskül'e çevrildi; kedisi, logosu ve simgesi aynı karakter. Paket kimliği `com.begimb.kilim` değişmez.

Yol haritasının şubat oyunu. Makaraya dokun, ip kendi rengindeki açık ilmekleri dokusun, bölüm sonunda gerçek bir kilim motifi çıksın.

- `motor.js` kurallar, `cizim.js` çizimler, `oyun.js` ekran, `bolumler.js` 48 bölüm (`bolum_uret.js` yazar).
- Zorluk: `node bolum_uret.js` her bölüm için 320 dağıtım dener; hedef kayıp oranına yakın, gerilimi sona süren ve düşünmeden oynanınca kaybedilen dağıtımı seçer. Hedefler `ayar(n)` içindedir. Kural değişince yeniden çalıştır.
- Yenilik sırası: 3 dar raf, 4 renk kuşağı, 5 TAM ve Altın mekik, 6 altı renk, 7 kapalı makara, 8 nazar boncuğu, 10 dar süre, 12 bağlı makaralar, 17 kedi, 21 üç yerlik raf.
- `dukkan.js` akçe, güçler, karakterler, süre ve yarış kuralları (ekrandan bağımsız, testli). `karakter.js` altı dokumacının resimlerini verir (dörder yüz ifadesi, `cizim3b/insan.py` ile çizilir).
- Süre: 4. bölümden itibaren her bölümde. Dar süreli ve zor bölümler yarıştır; rakip süre dolunca bitirir. Haftanın kilimi süresizdir.
- Akçe oynayarak (uygulamada istenirse ödüllü reklamla) kazanılır, gerçek para yoktur. Akçe güçlere, yeni dokumacılara ve atölye görünümlerine gider.
- `reklam.js` ödüllü reklam (aşağıda "Reklamlar"), `reklam_kontrol.mjs` tarayıcıda sahte köprüyle dener.
- `cozum.js` tam çözücü ve zorluk ölçümü, `sanal_oyuncu.mjs` ekrandan oynayan bot, `test/kilim.test.js` testler.
- Yazı tipi Fredoka (SIL Open Font License). Motif anlamlarının kaynağı: https://en.wikipedia.org/wiki/Kilim_motifs

## Uygulama (`uygulama/`)

Capacitor kabuğu, paket adı `com.begimb.kilim`. Web dosyaları üst klasörden kopyalanır: `npm ci`, sonra `npm run android` ya da `npm run ios` (Node 24).
MacBook'ta `scripts/ios.zsh kilim-sim` simülatörde oynatır, `scripts/ios.zsh kilim-testflight` main'den TestFlight'a yükler.
`.github/workflows/kilim.yml` her değişiklikte ikisini de derler, emülatörde ve simülatörde oynatır; APK ile ekran görüntüleri `kilim-uygulama` dalındadır.

## Reklamlar (AdMob, yalnız ödüllü)

Uygulamada (Android/iOS) `@capacitor-community/admob` 9.1.0; web/PWA'da reklam yok, düğmeler hiç çizilmez, sahte reklam da yok. Geçiş reklamı yok.

- `reklam.js`: izin akışı, yükleme, gösterim. Ödül yalnız eklentinin "ödül kazanıldı" olayından sonra, reklam kapanınca verilir. Yarıda kapatma, yüklenememe, gösterilememe ödül vermez; düğme geri açılır, "Reklam şu an yok" (ya da "Ödül için sonuna kadar izle") çıkar.
- İzin kapalı başlar: Google'ın izin bilgisi (UMP) alınamazsa ya da "reklam istenebilir" demezse o oturumda SDK başlamaz, iPhone'da izleme izni (ATT) sorulmaz, reklam istenmez.
- İzin penceresi öğreticide açılmaz: reklam, ilk teklifin mümkün olduğu 4. bölüm açılırken başlar. Avrupa'da Mola › "Reklam gizliliği" düğmesi çıkar.
- Yerleşim ve sınırlar `dukkan.js` `REKLAM` içinde (testli), ilk 3 bölümde teklif yok:
  1. Bölüm sonu "2 kat akçe": bölümün kazandırdığı kadar daha, bölüm başına bir kez, ödül 20 akçeden azsa teklif yok, günde 4.
  2. Kaybedince "videoyla devam": güçle aynı etki (rafta +1 yer ya da +15 sn), bölüm başına bir kez, bölümün bedava hakkı bittikten sonra ve yalnız oyunu gerçekten sürdürecekse, günde 4.
  3. Dükkân "izle, 40 akçe kazan": günde 3.
- Kimlikler tek yerde: reklam birimleri `reklam.js` `AYAR` (`canli` gerçek, `test` Google'ın örnek birimleri); uygulama kimlikleri
  `uygulama/android/app/src/main/res/values/strings.xml` (`admob_app_id`) ve `uygulama/ios/App/App/Info.plist` (`GADApplicationIdentifier`).

**Gerçek reklam yalnız mağaza derlemesinde.** Depodaki kod her zaman Google'ın test birimlerini ister (`DERLEME_CANLI = false`, elle değiştirilmez).
İki kilit: (1) derleme anında `PUSKUL_ADS_LIVE=1 npm run www` (`uygulama/kopyala.mjs`) yalnız `www/` kopyasına canlı bayrağı yazar; (2) çalışma anında
debug derleme (`Capacitor.DEBUG`: Android debuggable APK, iOS Debug/simülatör) canlı bayrakla bile test birimi ister. `kilim.yml` ve `kilim-testflight` derlemeleri
bayrağı vermez, hep test reklamlıdır. Canlı bayraklı mağaza derlemesi TestFlight'ta da görünür ve gerçek reklam ister: o sürümde reklama dokunulmaz,
yüklemeden sonra `npm run www` bayraksız yeniden çalıştırılır (yoksa sonraki `cap sync` de canlı kopyayı taşır). Kendi reklamımıza kendi cihazımızdan tıklamak geçersiz trafik sayılır, hesap kapanabilir.

Kontrol: `npm test` (kökte; `test/puskul-reklam.test.js` her `test:hizli` koşusunda da çalışır), `node oyunlar/kilim/reklam_kontrol.mjs <çıktı>` (tarayıcı, sahte köprü, TR/EN ekran görüntüleri).
Yayından önce: AdMob'da UMP/GDPR mesajı, `app-ads.txt`, uygulamanın mağaza kaydına bağlanması.
