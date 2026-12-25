# Püskül (klasör ve paket adı: kilim)

22 Aralık 2026'da adı Kilim'den Püskül'e çevrildi; kedisi, logosu ve simgesi aynı karakter. Paket kimliği `com.begimb.kilim` değişmez.

Yol haritasının şubat oyunu. Makaraya dokun, ip kendi rengindeki açık ilmekleri dokusun, bölüm sonunda gerçek bir kilim motifi çıksın.

- `motor.js` kurallar, `cizim.js` çizimler, `oyun.js` ekran, `bolumler.js` 48 bölüm (`bolum_uret.js` yazar).
- Zorluk: `node bolum_uret.js` her bölüm için 320 dağıtım dener; hedef kayıp oranına yakın, gerilimi sona süren ve düşünmeden oynanınca kaybedilen dağıtımı seçer. Hedefler `ayar(n)` içindedir. Kural değişince yeniden çalıştır.
- Yenilik sırası: 3 dar raf, 4 renk kuşağı, 5 TAM ve Altın mekik, 6 altı renk, 7 kapalı makara, 8 nazar boncuğu, 10 dar süre, 12 bağlı makaralar, 17 kedi, 21 üç yerlik raf.
- `dukkan.js` akçe, güçler, karakterler, süre ve yarış kuralları (ekrandan bağımsız, testli). `karakter.js` altı dokumacının resimlerini verir (dörder yüz ifadesi, `cizim3b/insan.py` ile çizilir).
- Süre: 4. bölümden itibaren her bölümde. Dar süreli ve zor bölümler yarıştır; rakip süre dolunca bitirir. Haftanın kilimi süresizdir.
- Akçe yalnız oynayarak kazanılır, gerçek para yoktur. Akçe güçlere, yeni dokumacılara ve atölye görünümlerine gider.
- `cozum.js` tam çözücü ve zorluk ölçümü, `sanal_oyuncu.mjs` ekrandan oynayan bot, `test/kilim.test.js` testler.
- Yazı tipi Fredoka (SIL Open Font License). Motif anlamlarının kaynağı: https://en.wikipedia.org/wiki/Kilim_motifs

## Uygulama (`uygulama/`)

Capacitor kabuğu, paket adı `com.begimb.kilim`. Web dosyaları üst klasörden kopyalanır: `npm ci`, sonra `npm run android` ya da `npm run ios` (Node 24).
MacBook'ta `scripts/ios.zsh kilim-sim` simülatörde oynatır, `scripts/ios.zsh kilim-testflight` main'den TestFlight'a yükler.
`.github/workflows/kilim.yml` her değişiklikte ikisini de derler, emülatörde ve simülatörde oynatır; APK ile ekran görüntüleri `kilim-uygulama` dalındadır.

## Web sayfası

Adres (yayınlanınca): `https://begimb.github.io/puskul/`, indirme sayfası `indir.html`. `begimb/begimb.github.io` deposunun `puskul/` klasöründen yayınlanır:

1. `node web.mjs && node web_kontrol.mjs`
2. `web-cikti/` içeriği `begimb.github.io/puskul/` klasörüne kopyalanır, main'e gider.
3. `node web_kontrol.mjs /tmp/puskul-web https://begimb.github.io/puskul/` ile canlı sayfa denenir.
