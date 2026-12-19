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

## iOS (MacBook, tek komut)

Nivo/Tokala ile aynı makine kilidiyle (aynı anda tek derleme). Her zaman arka planda çalıştır, yalnız `SONUÇ:` satırını oku.

- `scripts/ios.zsh sim` → testler, `www/` derlemesi, `cap sync ios`, simülatörde derle-kur-aç, ekran görüntüsü `shots/`.
- `scripts/ios.zsh sim 'level=4&city=istanbul'` → yalnız ekran görüntüsü için oyunu o bölümden açar (`scripts/start_at.py`), sonra `www/`'yi temizler.
- `scripts/ios.zsh testflight` → yalnız GitHub'daki main'in son commit'inden arşiv + TestFlight yüklemesi (takım H468N573X3).

Uygulama içi eklenti `native/shim.js` (`npm run shim` → `www/native-shim.js`): iOS'ta `navigator.vibrate` olmadığı için
titreşim desenini Capacitor Haptics ile çalar; arka plandan dönünce `AudioContext` "interrupted" kalmasın diye sesi yeniden başlatır.
Bundle ID `com.begimb.dolmusdolsun`, yalnız iPhone, yalnız dikey.
