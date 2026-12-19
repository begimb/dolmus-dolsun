# Dolmuş Dolsun – mağaza formlarının cevapları (19.12.2026)

Metinler: `studio/magaza/dolmus-dolsun.md`. Görseller: `studio/magaza/gorseller/` (iOS 1320×2868 = 6,9", Android 1080×1920, öne çıkan grafik 1024×500, ikon 512×512).
Gizlilik politikası: https://begimb.github.io/dolmus-dolsun/gizlilik.html (destek e-postası girilince yayına alınacak; yayıncı adı "Atlas Stüdyo").

## Ortak
| Alan | Cevap |
|---|---|
| Kategori | Oyun › Bulmaca (Puzzle) |
| Fiyat | Ücretsiz, uygulama içi satın alma yok |
| Reklam içerir | Evet (Google AdMob, ödüllü + geçiş; içerik derecesi G) |
| Giriş / hesap | Yok (inceleme için kullanıcı adı gerekmez) |
| Hedef yaş | 13+ (çocuklara yönelik değil; Families programına girilmez) |
| Dil | Türkçe (ana), İngilizce mağaza metni |
| Destek URL'si | https://begimb.github.io/dolmus-dolsun/ |

## Google Play – İçerik derecelendirmesi (IARC anketi)
Kategori: Oyun. Şiddet, kan, korku, cinsellik, çıplaklık, küfür, uyuşturucu/alkol/tütün, kumar (gerçek para), kullanıcılar arası iletişim, kullanıcı içeriği paylaşımı, konum paylaşımı: **Hayır**. Dijital satın alma: **Hayır**. Beklenen sonuç: PEGI 3 / Herkes.
Not: "Günlük çark" gerçek para veya satın alma içermez, yalnız oyun içi jeton verir → kumar değil.

## Google Play – Veri güvenliği
Geliştirici kendisi veri toplamaz; aşağıdakiler AdMob SDK'sı içindir.
| Veri türü | Toplanıyor | Paylaşılıyor | Amaç | Zorunlu mu |
|---|---|---|---|---|
| Cihaz veya diğer kimlikler (reklam kimliği) | Evet | Evet (Google) | Reklam/pazarlama, dolandırıcılık önleme | Zorunlu değil (izinle) |
| Yaklaşık konum (IP'den) | Evet | Evet (Google) | Reklam, dolandırıcılık önleme | Zorunlu |
| Uygulama etkileşimleri (reklam etkileşimi) | Evet | Evet (Google) | Reklam, analiz | Zorunlu |
| Kilitlenme günlükleri, tanılama | Evet | Evet (Google) | Analiz | Zorunlu |
- Veriler aktarımda şifreleniyor: **Evet**.
- Kullanıcı veri silme isteyebilir mi: oyun ilerlemesi yalnız cihazda; "Baştan başla" ve uygulamayı silmek siler. Geliştiricide hesap verisi yok.
- Bağımsız güvenlik incelemesi: Hayır.

## Google Play – Diğer beyanlar
| Beyan | Cevap |
|---|---|
| Uygulama erişimi | Tüm işlevler kısıtlamasız |
| Reklam kimliği (Android 13+) | Kullanılıyor: reklam (AdMob). Manifest'te `com.google.android.gms.permission.AD_ID` AdMob SDK'sıyla geliyor |
| Haber uygulaması / sağlık / finans / devlet | Hayır |
| Hedef kitle ve içerik | 13-15, 16-17, 18+ (13 altı seçilmez) |
| Hesap türü | Kişisel (begim 19.12: şirket konuları şimdilik askıda). Geliştirici adı: Atlas Stüdyo. Yeni kişisel hesap: üretime çıkmadan önce 12 testçiyle 14 gün kapalı test zorunlu |

## App Store Connect
| Alan | Cevap |
|---|---|
| Yaş derecesi anketi | Tüm içerik soruları "Yok"; reklam var → 4+ (reklamlar G ile sınırlı) |
| App Privacy (Uygulama Gizliliği) | "Kullanıcıyı izlemek için kullanılan veri": Cihaz kimliği (Reklam), Ürün etkileşimi (Reklam). "Kullanıcıya bağlı olmayan veri": Kaba konum, Tanılama. Amaç: Üçüncü taraf reklamcılık, Analiz |
| ATT | Evet, `NSUserTrackingUsageDescription` var |
| Export compliance | Standart HTTPS dışında şifreleme yok → muaf (`ITSAppUsesNonExemptEncryption = NO`) |
| İnceleme notu | "Hesap gerekmez. Reklamlar ödüllü düğmelerde ve 9. bölümden sonra bölüm geçişlerinde görünür." |

## Begim'in gireceği bilgiler (yalnız bunlar)
1. Kişisel kimlik doğrulaması (Google Play, AdMob ödeme profili): ad, adres, kimlik belgesi.
2. 12 kapalı testçinin Gmail adresleri (aile/arkadaş; davet metnini Atlas hazırlar).
3. Destek e-postası (mağazada ve gizlilik sayfasında görünür).
4. Banka/vergi bilgisi (AdMob ödemeleri için).
5. Yasal onay kutuları (Google Play Geliştirici Dağıtım Sözleşmesi, ücret 25 USD).
