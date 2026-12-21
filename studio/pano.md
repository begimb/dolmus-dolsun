# Atlas Stüdyo – İş panosu

Durum: `YAPILACAK` · `SÜRÜYOR` · `BEGİM'DE` (YK onayı/hesabı gerekir) · `BİTTİ`. Her satır: ürün, iş, sahibi, bitti ölçütü.
Son güncelleme: 21.12.2026 CEO turu.

## Dolmuş Dolsun
| Durum | İş | Sahibi | Bitti ölçütü |
|---|---|---|---|
| BEGİM'DE | PR #27 birleştir: sanal oyuncu botu + lunapark zorluk, 🔥 seri, 2 kayıptan sonra yardım, tek dokunuşla şehir | urun-gelistirici | Sanal oyuncu 20/20 bölüm, ilk dokunuş 7,4 sn |
| YAPILACAK | Sanal oyuncuyu CI'a bağla (her PR'da 10 bölüm, rapor PR'a) | test-ajani | PR'da sanal oyuncu özeti |
| BEGİM'DE | PR #20 birleştir (CI yeşil): mobil testler (Android sürüm sabitleme + iPhone donma kurtarma, PR #16'yı içerir) | urun-gelistirici → Begim | CI yeşil, main'de "Oyun testleri" yeşil |
| BEGİM'DE | PR #21 birleştir (CI yeşil): 8 görsel düzeltme (tablet otoparkı, rozet, bildirim, ipucu, ⌂, açılış kontrastı, "Ticket Hunt", İ noktası) | urun-gelistirici, CEO görüntülerle doğruladı | CI yeşil |
| BEGİM'DE | PR #19 birleştir (CI yeşil): gerçek reklam anahtarı derleme anında (`ads_live`), CI ve debug hep test reklamı | urun-gelistirici | CI yeşil |
| BEGİM'DE | PR #18 (Reklam gizliliği düğmesi, AEA/UK) — iPhone işi altyapı donmasıyla kırmızıydı; PR #20 sonrası yeniden koşmalı | urun-gelistirici | CI yeşil |
| BEGİM'DE | Mağazaya gönderim: App Store incelemesi (eksik: inceleme iletişim telefonu, AB trader beyanı) ve `ads_live=true` mağaza derlemesi | Begim onayı, Atlas yürütür | Uygulama incelemede |
| BEGİM'DE | Google Play: kimlik doğrulama + Android cihazda Play Console girişi; ardından 12 test kullanıcısıyla 14 gün kapalı test | Begim | Kapalı test başladı |
| SÜRÜYOR | iOS TestFlight | iOS thread'i | TestFlight'ta sürüm (1.0/105 yüklü) |
| YAPILACAK | Görsel kontrol betiğini genişlet: tr-TR dil, oyun ekranı, garaj, hazine, bölüm sonu adımları | gorsel-kontrol-ajani | Betik bu turdaki 8 bulguyu kendisi yakalıyor |
| YAPILACAK | iPhone test görüntülerinde iOS "Allow tracking" (ATT) penceresi oyunu örtüyor: testte izin penceresini kapat | test-ajani | Galeride oyun görünüyor |
| YAPILACAK | Bildirim balonu oyun ekranında "OTOPARK / ÖNDEKİNE DOKUN" etiketlerini kısa süre örtüyor [düşük] | urun-gelistirici | Görsel kontrolde yok |
| YAPILACAK | Ücretsiz analitik (Firebase/GameAnalytics): kurulum, ilk bölüm bitirme, D1/D7, reklam izleme | urun-gelistirici | Olaylar test cihazında görünüyor |
| YAPILACAK | Ekonomi ayarı: devam fiyatı katlanan, merdiven 2 adım, çarka reklamla 2. çevirme | urun-gelistirici | Test + görsel kontrol |
| YAPILACAK | Lansman videoları için ekran kayıtları (Tam hesap, Neden kaybettin, Ankara/İzmir, garaj/çark) | urun-gelistirici | 5 kayıt hazır |
| YAPILACAK | Kapalı test için 12 test kullanıcısı bulma planı (ücretsiz kanallar) | oyuncu-kazanim-ajani | Liste + davet metni taslağı (göndermek Begim onayıyla) |
| BİTTİ | AdMob hesabı, birimler, test reklamı (PR #6, #14) | Begim + urun-gelistirici | 19.12 |
| BİTTİ | App Store kaydı: ad, metinler, gizlilik, 6 ekran görüntüsü | iOS thread'i | 19.12 |
| BİTTİ | Google Play kişisel hesabı "Atlas Stüdyo" açıldı | Begim | 20.12 |
| BİTTİ | Zorluk, süre, garaj, elmas, hazine durağı, kısa metinler (PR #9, #12, #13, #15, #17) | urun-gelistirici | main'de |
| BİTTİ | Mağaza sayfası taslağı, reklam/ekonomi planı, lansman planı | kazanım, reklam, pazarlama ajanları | 19.12 |
| BİTTİ | Küçük telefon otoparkı, "51 YOLCU ›" ve başlık | urun-gelistirici | 19.12 |

## Stüdyo
| Durum | İş | Sahibi | Bitti ölçütü |
|---|---|---|---|
| YAPILACAK | Gider envanteri (Nivo: Cloudflare, Supabase, Modal, Meta; Claude aboneliği) | finans-ajani | Finans dokümanında açık soru kalmadı |
| YAPILACAK | Tokala / AI Yönetişim ürün kartı: hedef kitle, aşama, gelir modeli | Atlas | ATLAS.md ürün tablosunda doldu |
