# Kilim (prototip)

Yol haritasının şubat oyunu. Makaraya dokun, ip kendi rengindeki açık ilmekleri dokusun, bölüm sonunda gerçek bir kilim motifi çıksın.

- `motor.js` kurallar, `cizim.js` çizimler, `oyun.js` ekran, `bolumler.js` 48 bölüm (`bolum_uret.js` yazar).
- `cozum.js` tam çözücü ve zorluk ölçümü, `sanal_oyuncu.mjs` ekrandan oynayan bot, `test/kilim.test.js` testler.
- Yazı tipi Fredoka (SIL Open Font License). Motif anlamlarının kaynağı: https://en.wikipedia.org/wiki/Kilim_motifs

## Uygulama (`uygulama/`)

Capacitor kabuğu, paket adı `com.begimb.kilim`. Web dosyaları üst klasörden kopyalanır: `npm ci`, sonra `npm run android` ya da `npm run ios` (Node 24).
`.github/workflows/kilim.yml` her değişiklikte ikisini de derler, emülatörde ve simülatörde oynatır; APK ile ekran görüntüleri `kilim-uygulama` dalındadır.
