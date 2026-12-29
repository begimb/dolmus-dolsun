# Google Play sayfaları: üç oyun (23.12.2026)

Yayınlanmadı, Play Console'a henüz girilmedi. Açıklama metinleri App Store dosyalarındaki "Açıklama" bölümleriyle aynıdır
(`dolmus-dolsun.md`, `puskul.md`, `simit-firini.md`; 4000 karakter sınırının altında). Burada yalnız Play'e özel alanlar var.

Görseller: `node scripts/magaza_gorsel.mjs <çıktı> hepsi --play` → her oyun için `tr/` ve `en/` (1320×2640, Play en çok 2:1 kabul eder),
`kapak-tr.jpg` / `kapak-en.jpg` (1024×500 öne çıkan görsel), `simge-512.png`.

## Alanlar

| Oyun | Paket | Ad (≤30) TR / EN | Kısa açıklama (≤80) TR | Kısa açıklama (≤80) EN |
|---|---|---|---|---|
| Dolmuş Dolsun | com.begimb.dolmusdolsun | Dolmuş Dolsun: Yolcu Bindir / Crazy Riders: Bus Stop Puzzle | Yolcuları kendi rengindeki araca bindir, koltuk boş kalmasın. 10 ülkede oyna. | Send each rider to the vehicle of their color. Leave no seat empty. |
| Püskül | com.begimb.kilim | Püskül: Kilim Bulmacası / Puskul: Kilim Weaving Puzzle | Makaraya dokun, ip kendi rengini dokusun, Anadolu motifi ortaya çıksın. | Tap a spool, let the thread weave its color and reveal an Anatolian motif. |
| Simit Fırını | com.begimb.simitfirini | Simit Fırını: Tepsi Bulmacası / Simit Bakery: Tray Puzzle | Hamurları tepsiye diz, sırayı doldur, simitleri yanmadan fırından al. | Fill the tray with dough, complete rows and tap them out before they burn. |

Varsayılan dil Türkçe (tr-TR), ek dil English (en-US). Tür: Oyun › Bulmaca. Etiket: Gündelik. Fiyat: ücretsiz.
Gizlilik: https://begimb.github.io/dolmus-dolsun/gizlilik.html · Destek: https://begimb.github.io/dolmus-dolsun/destek.html
Hedef sürüm: üç oyunda `targetSdkVersion 37`, en düşük Android 8 (`minSdk 26`).

## Uygulama içeriği beyanları (Play Console › Uygulama içeriği)

| Soru | Dolmuş Dolsun | Püskül | Simit Fırını |
|---|---|---|---|
| Reklam içeriyor mu | Evet (AdMob: oyuncu isterse ödüllü reklam; 8. bölümden sonra bölüm aralarında geçiş reklamı) | Evet (AdMob ödüllü reklam, oyuncu isterse) | Evet (AdMob ödüllü reklam, oyuncu isterse; reklamlı sürümle) |
| Uygulama erişimi | Tümü girişsiz açık | Tümü girişsiz açık | Tümü girişsiz açık |
| Hedef kitle | 13 yaş ve üstü | 13 yaş ve üstü | 13 yaş ve üstü |
| İçerik derecelendirme anketi | Oyun; şiddet, korku, cinsellik, kumar, uyuşturucu yok; oyuncular arası etkileşim: yalnız sıralamada ve Meydan Okuma'da takma ad | Oyun; hepsi yok; etkileşim: Meydan Okuma'da yalnız puan ve oyunun verdiği ad görünür | Oyun; hepsi yok; etkileşim: Meydan Okuma'da yalnız puan ve oyunun verdiği ad görünür |
| Uygulama içi satın alma | Yok | Yok | Yok |
| Haber, sağlık, finans, devlet uygulaması | Hayır | Hayır | Hayır |
| Reklam kimliği (AD_ID) | Kullanır (AdMob) | Kullanır (AdMob) | Kullanır (AdMob; reklamlı sürümle) |

Hedef kitle neden 13+: çocuklara yönelik seçilirse Aileler politikası devreye girer (reklam ağı sertifikası, ek inceleme). Oyunların içeriği her yaşa uygundur; yaş derecelendirmesini anket belirler.

## Veri güvenliği formu

**Püskül ve Simit Fırını** (Simit'te reklamlı sürümle; eldeki 1.0/1 AAB reklamsızdır, o yüklenirse "veri toplanmıyor"): veri toplanıyor ve paylaşılıyor (paylaşım yalnız AdMob); aktarımda şifreli (HTTPS). Oyunun kendisi kimliksiz sayaç tutar (Ayarlar / Menü › Anonim ölçüm ile kapanır); meydan okuma oynanırsa rastgele hesap numarasıyla günün puanı 30 gün durur. Silme isteği: meydan okuma penceresinde "Puan kaydımı sil".

| Veri türü | Toplanıyor | Paylaşılıyor | Amaç | Zorunlu |
|---|---|---|---|---|
| Uygulama etkileşimleri, tanılama (oyunun kimliksiz sayaçları; Püskül'de hata sayısı da) | Evet | Hayır | Analiz | Hayır |
| Kullanıcı kimlikleri (meydan okuma: rastgele hesap numarası) | Evet | Hayır | Uygulama işlevi | Hayır |
| Oyun içi içerik (meydan okuma: puan, bölüm, oyunun verdiği ad) | Evet | Hayır | Uygulama işlevi | Hayır |
| Cihaz veya diğer kimlikler (reklam kimliği, AdMob) | Evet | Evet | Reklam, analiz | Hayır |
| Yaklaşık konum (IP'den, AdMob) | Evet | Evet | Reklam | Hayır |
| Uygulama etkileşimleri, tanılama (AdMob) | Evet | Evet | Reklam, analiz | Hayır |

**Dolmuş Dolsun:** veri toplanıyor ve paylaşılıyor; aktarımda şifreli (HTTPS); kullanıcı silme isteyebilir (Ayarlar › "Verilerimi sil").

| Veri türü | Toplanıyor | Paylaşılıyor | Amaç | Zorunlu |
|---|---|---|---|---|
| Kullanıcı kimlikleri (oyunun ürettiği hesap numarası) | Evet | Hayır | Uygulama işlevi (bulut kaydı, sıralama) | Hayır (bulut kapalıyken oynanır) |
| Uygulama etkileşimleri, oyun içi içerik (puan, takma ad) | Evet | Hayır | Uygulama işlevi | Hayır |
| Uygulama etkileşimleri, tanılama (kimliksiz sayaçlar: geçilen bölüm, hata sayısı) | Evet | Hayır | Analiz | Hayır |
| Cihaz veya diğer kimlikler (reklam kimliği, AdMob) | Evet | Evet | Reklam, analiz | Hayır |
| Yaklaşık konum (IP'den, AdMob) | Evet | Evet | Reklam | Hayır |
| Uygulama etkileşimleri, tanılama (AdMob) | Evet | Evet | Reklam, analiz | Hayır |

AdMob satırlarını göndermeden önce Google'ın güncel tablosuyla karşılaştır: https://developers.google.com/admob/android/privacy/play-data-disclosure

## Yayına giden yol (kişisel geliştirici hesabı)

1. Hesapta kimlik doğrulama ve Android cihazla doğrulama biter (Begim, telefonda Play Console uygulaması).
2. Her oyun için yükleme anahtarı (.jks) üretilir, güvenli yerde saklanır; Play App Signing açık kalır. İmzalı AAB derlenir.
3. Play Console'da üç uygulama oluşturulur, yukarıdaki alanlar ve görseller girilir.
4. Kapalı test: en az 12 test kullanıcısı, kesintisiz 14 gün katılımda kalmalı (Google'ın yeni kişisel hesap şartı:
   https://support.google.com/googleplay/android-developer/answer/14151465). Sonra "Üretime erişim başvurusu" yapılır.
5. Google onayından sonra üretim sürümü. En erken tarih: kapalı testin başladığı gün + 14 gün + inceleme (birkaç gün).
