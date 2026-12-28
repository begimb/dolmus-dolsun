# Dolmuş Dolsun

Telefonda oynanan yolcu bindirme bulmacası. Bu depo, Claude artifact'ında geliştirilen oyunu
(tek `index.html`) üç şekilde dağıtır:

| Nereye | Nasıl | Ücret |
|---|---|---|
| Web (PWA, ana ekrana eklenir, internetsiz çalışır) | `site` dalı → Cloudflare Pages | Ücretsiz |
| Android APK / AAB | GitHub Actions (`.github/workflows/build.yml`) | Ücretsiz (Actions dakikaları) |
| iOS | Mac'te Xcode ile, aşağıdaki adımlar | Apple Developer hesabı (zaten var) |

## Klasörler

- `source/game.html` – artifact'tan alınan oyunun ham hâli. Oyun güncellenince sadece bu dosya değişir.
- `scripts/inject_pwa.py` – ham oyuna manifest, ikon, service worker ve titreşim köprüsünü ekleyip `www/index.html` yazar.
- `www/` – yayınlanan web dosyaları (manifest, `sw.js`, ikonlar, `indir.html` indirme sayfası).
- `android/`, `ios/` – Capacitor yerel projeleri. `assets/` ikon ve açılış ekranı kaynakları.
- `scripts/esitlik_ekran.mjs` – iPhone (WebKit) | Android | web ekranlarını yan yana çeker, piksel farkını ve sistem yazı tipine düşen yazıları listeler. Kural: ekranda sistem emojisi/yazı tipi yok (`test/esitlik.test.js`).
- Gömülü çizim ve yazılar: Google Noto Emoji (Apache 2.0), flag-icons (MIT), Nunito ve Noto Sans SC (SIL OFL 1.1), DejaVu Sans Bold (serbest lisans).

## Oyunu güncellemek

```bash
cp <yeni index.html> source/game.html
python3 scripts/inject_pwa.py source/game.html www/index.html
# sw.js içindeki VERSION'ı artır (dd-v2 ...), böylece kurulu PWA'lar yeni sürümü alır
npx cap sync
git commit -am "Oyun güncellendi" && git push
```

`main`'e her push'ta Actions APK/AAB derler ve `site` dalını günceller; Cloudflare Pages oradan yayınlar.

## Android: Google Play için imzalı AAB

Actions, aşağıdaki 4 gizli değişken varsa imzalı `dolmus-dolsun.aab` üretir; yoksa paylaşılabilir test APK'sı
ve imzasız AAB üretir. GitHub → Settings → Secrets and variables → Actions:

- `ANDROID_KEYSTORE_BASE64` – yükleme anahtarının (`.jks`) base64 hâli
- `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_PASSWORD`, `ANDROID_KEY_ALIAS`

Anahtar üretmek (bir kez, güvenli yerde sakla):

```bash
keytool -genkeypair -v -keystore upload.jks -alias dolmusdolsun -keyalg RSA -keysize 2048 -validity 10000
base64 -w0 upload.jks   # çıktıyı ANDROID_KEYSTORE_BASE64'e yapıştır
```

Play Console'da "Play App Signing" açık kalsın; anahtar kaybolursa yükleme anahtarı sıfırlanabilir.

## iOS: Mac'e gerek yok (GitHub'ın ücretsiz Mac makinesi)

Depo herkese açık olduğu için GitHub Actions'ın macOS makineleri ücretsiz. `main`'e her push'ta
`.github/workflows/ios.yml`:

1. Uygulamayı Xcode 26 ile derler, iPhone simülatöründe açar, ekran görüntüsü alır
   (Actions → çalıştırma → *ios-simulator-ekranlari*).
2. Aşağıdaki 4 gizli değişken varsa imzalı derlemeyi **TestFlight'a yükler**. Sertifika ya da profil
   uğraşı yok: Xcode, Apple'ın bulut imzalamasını API anahtarıyla kendisi yapar.

### TestFlight için bir kerelik hazırlık (Apple hesabında, ~10 dk)

1. **Uygulama kaydı:** [App Store Connect](https://appstoreconnect.apple.com) → *Uygulamalar* → **+** → *Yeni Uygulama* →
   Platform iOS, Ad "Dolmuş Dolsun", Dil Türkçe, Paket Kimliği `com.begimb.dolmusdolsun`
   (listede yoksa önce [Identifiers](https://developer.apple.com/account/resources/identifiers/list) sayfasında
   aynı kimlikle *App ID* oluştur), SKU `dolmusdolsun`.
2. **API anahtarı:** App Store Connect → *Kullanıcılar ve Erişim* → *Entegrasyonlar* → *App Store Connect API* →
   *Ekip Anahtarları* → **+** → ad "GitHub", erişim **Admin** (bulut imzalama Admin ister) → *.p8* dosyasını indir
   (yalnızca bir kez indirilebilir).
3. **GitHub → Settings → Secrets and variables → Actions → New repository secret:**
   - `APPSTORE_KEY_ID` – anahtar satırındaki *Key ID*
   - `APPSTORE_ISSUER_ID` – aynı sayfanın üstündeki *Issuer ID*
   - `APPSTORE_KEY_P8` – indirilen `.p8` dosyasının tüm içeriği (BEGIN/END satırlarıyla)
   - `APPLE_TEAM_ID` – [Membership](https://developer.apple.com/account#MembershipDetailsCard) sayfasındaki *Team ID*
4. Actions → *iOS derle* → *Run workflow* (dal: `main`). 10-20 dk sonra derleme TestFlight'ta görünür;
   *TestFlight* sekmesinde kendini ve arkadaşlarını test kullanıcısı olarak ekle, iPhone'a **TestFlight**
   uygulamasından kur.

## iOS (MacBook, tek komut)

Nivo/Tokala ile aynı makine kilidiyle (aynı anda tek derleme). Her zaman arka planda çalıştır, yalnız `SONUÇ:` satırını oku.

- `scripts/ios.zsh sim` → testler, `www/` derlemesi, `cap sync ios`, simülatörde derle-kur-aç, ekran görüntüsü `shots/`.
- `scripts/ios.zsh sim 'level=4&city=istanbul'` → yalnız ekran görüntüsü için oyunu o bölümden açar (`scripts/start_at.py`), sonra `www/`'yi temizler.
- `scripts/ios.zsh testflight` → yalnız GitHub'daki main'in son commit'inden arşiv + TestFlight yüklemesi (takım H468N573X3).

Uygulama içi eklenti `native/shim.js` (`npm run shim` → `www/native-shim.js`): iOS'ta `navigator.vibrate` olmadığı için
titreşim desenini Capacitor Haptics ile çalar; arka plandan dönünce `AudioContext` "interrupted" kalmasın diye sesi yeniden başlatır.
Bundle ID `com.begimb.dolmusdolsun`, yalnız iPhone, yalnız dikey.

## Reklamlar (AdMob)

Uygulamada (Android/iOS) gerçek AdMob reklamları `@capacitor-community/admob` 9.1.0 ile gelir; web/PWA'da reklam yok,
oyun eski sahte akışı (1 sn bekle, ödül ver) kullanır.

- `native/ads.js` – izin akışı (UMP, iOS'ta ardından ATT), ödüllü + geçiş reklamını önceden yükler, `window.ddAds`'i kurar.
  Ödül yalnız eklentinin "ödül kazanıldı" olayından sonra, reklam kapanınca verilir. Yüklenemezse oyuncu "Reklam şu an yok" görür, ödül yok.
- `native/adcap.js` – geçiş reklamı sıklığı: ilk 8 bölümde yok, en az 3 bölümde bir, en az 120 sn arayla, günde en fazla 6,
  son 60 sn içinde ödüllü izlendiyse yok, kayıp ekranında asla. Sayaçlar `localStorage` `dd_adcap`.
- Uygulama kimlikleri: `android/app/src/main/res/values/strings.xml` (`admob_app_id`) ve `ios/App/App/Info.plist` (`GADApplicationIdentifier`).
- Kontrol: `npm test` (adcap + ads birim testleri, canlı anahtar denetimleri), `node scripts/reklam_web_kontrol.mjs` (tarayıcıda reklam düğmesi ve bedava ödül yok + uygulama yolu).

**Gerçek reklam anahtarı (derleme anında):** Kodda elle `true` yapılmaz. `native/ads.js`'teki `ADS_LIVE`'ı
`scripts/build_shim.mjs` (`npm run shim`) belirler: yalnız `DD_ADS_LIVE=1` ortam değişkeni varsa gerçek birimler gömülür,
başka her durumda (yerel, CI, `test.yml`) Google test birimleri. Üretilen dosyanın ilk satırı durumu söyler:
`/* dd-ads-live: false */` ya da `true`. Depodaki `www/native-shim.js` her zaman `false` olmalı (`npm test` denetler).
İkinci kilit çalışma anında: debug derlemede (Android debuggable APK, iOS Debug/simülatör → `Capacitor.DEBUG`)
canlı derleme olsa da test birimi istenir. Emülatör/simülatör, `test.yml` ve push'la tetiklenen derlemeler hep test reklamlıdır;
kendi reklamımıza kendi cihazımızdan tıklamak/yüklemek geçersiz trafik sayılır, hesap kapanabilir.

**Mağaza derlemesi nasıl alınır (yalnız gönderim anında):**
- Android (Play): GitHub > Actions > **Uygulamayı derle** > Run workflow > `ads_live` işaretle > Run. Yükleme anahtarı
  (secrets) yoksa iş durur. Çıktı `dolmus-dolsun-android-1.0.N-magaza-canli-reklam` içindeki imzalı `dolmus-dolsun.aab`
  Play Console'a yüklenir. Bu koşu `site` dalını (indirilebilir APK) güncellemez; o APK'yı kendi telefonunuza kurmayın.
- iOS (App Store): GitHub > Actions > **iOS derle** > Run workflow > `ads_live` işaretle > Run. Simülatör işi yine test
  reklamlıdır; TestFlight'a yüklenen Release derlemesi canlıdır (iş özetinde "reklam: CANLI"). App Store'a bu derleme
  gönderilir; TestFlight'ta bu derlemeyi ekip oynamasın (oynanacaksa cihazı AdMob > Ayarlar > Test cihazları'na ekleyin).
- Günlük TestFlight/APK derlemeleri (push) test reklamlı kalır. Yerelde: `DD_ADS_LIVE=1 npm run shim` (commit etmeyin).

Yayından önce: AdMob'da UMP/GDPR mesajı, `app-ads.txt`, Google'ın tam SKAdNetwork listesi (Info.plist).
