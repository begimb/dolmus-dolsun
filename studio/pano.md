# Atlas Stüdyo – İş panosu

Durum: `YAPILACAK` · `SÜRÜYOR` · `BEGİM'DE` (YK onayı/hesabı gerekir) · `BİTTİ`. Her satır: ürün, iş, sahibi, bitti ölçütü.

## Dolmuş Dolsun
| Durum | İş | Sahibi | Bitti ölçütü |
|---|---|---|---|
| SÜRÜYOR | iPhone + Android testlerini otomatikleştir | test-ajani (ayrı thread kuruyor) | Actions'ta emülatör/simülatör testleri yeşil |
| SÜRÜYOR | iOS TestFlight | urun-gelistirici / Mac'teki Atlas | TestFlight'ta sürüm |
| BEGİM'DE | Google Play geliştirici hesabı (25 USD, bir kez) | Begim | Hesap açık |
| BİTTİ | Küçük telefonda otopark basıktı: artık 3 sıra görünüyor (otopark 115 → 217 px) | urun-gelistirici, CEO doğruladı | 360×640'ta ≥2 sıra (19.12) |
| BİTTİ | "51 YOLCU ›" 44 px, tek satır; başlık "Bölüm 4 · Üsküdar" sığıyor | urun-gelistirici, CEO doğruladı | Görsel kontrol TEMİZ, 4 boyut (19.12) |
| YAPILACAK | Tablette otoparkın üst yarısı boş; ipucu parlaması tabelayı bulanıklaştırıyor; ⌂ silik; açılış alt başlığı zayıf kontrast; 360'ta minibüs durakta "8 boş" rozeti taşıyor [orta/düşük] | urun-gelistirici → gorsel-kontrol-ajani | Görsel kontrolde bulgu yok |
| YAPILACAK | Tanıtım penceresi açılırken arkadaki bildirim ("Taksim yolcusu sırada değil…") pencere başlığının üstüne biniyor [düşük] | urun-gelistirici | Pencere açıkken bildirim yok |
| YAPILACAK | Ücretsiz analitik ekle (Firebase/GameAnalytics): kurulum, ilk bölüm bitirme, D1/D7, reklam izleme olayları | urun-gelistirici | Olaylar test cihazında görünüyor |
| BİTTİ | App Store + Google Play mağaza sayfası taslağı (TR/EN) — `studio/magaza/dolmus-dolsun.md` | oyuncu-kazanim-ajani | Hazır (19.12) |
| YAPILACAK | Mağaza için 6 ekran görüntüsü (taslaktaki sıra) | urun-gelistirici | 6.7" ve 6.5" boyutlarında görüntüler |
| BİTTİ | Reklam ve ekonomi planı — `studio/plan/reklam.md` | reklam-maksimizasyon-ajani | Hazır (19.12) |
| BEGİM'DE | AdMob hesabı + reklam birimi kimlikleri (ücretsiz) | Begim | Kimlikler hazır |
| YAPILACAK | Ekonomi ayarı: devam 60 → katlanan fiyat, merdiven 2 adım, çarka reklamla 2. çevirme | urun-gelistirici | Test + görsel kontrol |
| YAPILACAK | AdMob eklentisi test kimlikleriyle (gerçek kimlik gelene kadar) | urun-gelistirici | Android emülatörde test reklamı görünüyor |
| BİTTİ | 2 haftalık lansman planı + 5 video senaryosu + basın bülteni — `studio/plan/lansman.md` | pazarlama-ajani | Hazır (19.12) |
| YAPILACAK | Lansman videoları için ekran kayıtları (Tam hesap, Neden kaybettin, Ankara/İzmir, garaj/çark) | urun-gelistirici | 5 kayıt hazır |
| YAPILACAK | Stüdyo gider envanteri (Nivo altyapısı dahil) | finans-ajani | Finans dokümanı Bütçe bölümünde açık soru kalmadı |

## Nivo
| Durum | İş | Sahibi | Bitti ölçütü |
|---|---|---|---|
| YAPILACAK | Ürün durumu ve gider envanteri (Cloudflare, Supabase, Modal, Meta) | finans-ajani | Finans dokümanına işlendi |

## Tokala / AI Yönetişim
| Durum | İş | Sahibi | Bitti ölçütü |
|---|---|---|---|
| YAPILACAK | Ürün kartı: hedef kitle, aşama, gelir modeli | Atlas | ATLAS.md ürün tablosunda doldu |
