# Dolmuş Dolsun – reklam ve ekonomi planı (reklam-maksimizasyon-ajani, 19.12.2026)

Gelir senaryoları gizli finans dokümanında. Hiçbir hesap açılmadı, SDK eklenmedi.

## Mevcut durum
Koddaki 6 reklam noktasının hepsi sahte (`setTimeout` ile 1 sn bekleyip ödül veriyor). SDK, uygulama içi satın alma ve geçiş reklamı yok.
1. Bölüm başı güçlendirici (`#bAd`): 1 rastgele bedava güçlendirici.
2. Bölüm sonu reklam merdiveni (`AD_LADDER=[30,50,100]`): 3 reklamla +180 jeton.
3. Süre bitince: reklamla +15 sn ya da 60 jeton.
4. Durak tıkanınca: reklamla +1 yer ya da 60 jeton.
5. Geri al: 6. bölümden sonra ikinci geri alma reklamlı.
6. Reklamsız ödüller: günlük çark, 7 günlük seri, günlük görevler, durak sorusu (5 elmas), haftalık etkinlik.

## Yerleşim önerisi
- Ödüllü reklamlar yerinde kalsın; "kaybedince devam" en doğal yer.
- Merdiveni 2 adıma indir: "bölüm ödülünü 2 katı" + "+50".
- Günlük çarka "reklamla 1 kez daha çevir" (günde 1).
- Geçiş reklamı: ilk 8 bölümde yok; sonra yalnız "Sonraki bölüm"de, en az 3 bölümde bir, en az 120 sn arayla, günde en fazla 6; son 60 sn'de ödüllü izlendiyse yok; kayıp ekranında asla.
- Banner yok.

## Ağ ve eklenti
- `@capacitor-community/admob` 9.1.0 (16.12.2026), Capacitor 9 uyumlu, UMP ve ATT destekli. AdMob ile başla (ücretsiz). Alternatif `@capgo/capacitor-admob` 9.0.3.
- AppLovin MAX için Capacitor 9 eklentisi yok; mediation sonra AdMob adaptörleriyle.
- Uyum: içerik derecesi G, KVKK aydınlatma + izin ekranı; 13 yaş altı hedeflenirse Families/COPPA.

## Ekonomideki dengesizlikler
- Jeton fazla akıyor: mağaza (4.020) + bakım (2.050) 20-30 bölümde bitiyor.
- 60 jetonluk "devam" çok ucuz: 3. bölümden sonra 150 ya da katlanan fiyat (60→120→240).
- Bakım yükseltmesi bilet gelirini %75'e kadar artırıyor, enflasyonu hızlandırıyor.
- Elmasın parayla ya da reklamla alındığı kapı yok.
- İpucu 30 jeton, ucuz.

## Kurulum iş listesi (urun-gelistirici)
1. [Begim] AdMob hesabı, Android + iOS uygulamaları, ödüllü ve geçiş reklam birimi kimlikleri.
2. [Begim] UMP izin mesajı ve ATT metni; `app-ads.txt` siteye.
3. [yapıldı, atlas/admob] `npm i @capacitor-community/admob@9.1.0`, `npx cap sync`.
4. [yapıldı, atlas/admob] Manifest/Info.plist kimlikleri, `NSUserTrackingUsageDescription`; gerçek kimlikler gelene kadar Google test kimlikleri.
5. [yapıldı, atlas/admob: `native/ads.js`, `window.ddAds`] `native/shim.js`: `showRewarded(onReward)`, `showInterstitial()`; web'de sahte akış yedek.
6. [yapıldı, atlas/admob; reklam yoksa "Reklam şu an yok" + düğme geri açılır] 6 `setTimeout` noktası: ödül yalnız "reklam tamamlandı" olayında; reklam yoksa düğme gizli.
7. [yapıldı, atlas/admob: `native/adcap.js`] Geçiş reklamı sıklık sınırlayıcısı (`localStorage` sayaçları).
8. Ekonomi ayarları: devam fiyatı, merdiven, çark.
9. Analitik: gösterim başına gelir kaydı.
10. [Begim] Gerçek kimlikler, TestFlight + Android dahili test.

Kaynaklar: https://www.npmjs.com/package/@capacitor-community/admob , https://www.npmjs.com/package/@capgo/capacitor-admob , https://blog.playio.co/mobile-game-ecpm-benchmarks-2026 , https://appodeal.com/the-mobile-ecpm-report-updated-q4-2024-view
