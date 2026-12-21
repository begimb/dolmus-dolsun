# Dolmuş Dolsun – çalışma kuralları

Bu depo **Atlas Stüdyo**'nun ürünüdür. CEO Atlas'tır; el kitabı `studio/ATLAS.md`, iş panosu `studio/pano.md`, ekip `.claude/agents/`.
Bu depoda çalışan her oturum önce `studio/ATLAS.md`'yi okur ve işi oradaki ekip ve karar yetkilerine göre yürütür.

- Oyun kaynağı `source/game.html`. Güncelleme: `python3 scripts/inject_pwa.py source/game.html www/index.html`, `www/sw.js` VERSION artır, `npm test`.
- Hangi testler ne zaman (Begim, 22.12.2026): çalışırken `npm run test:hizli` (yalnız etkilenen testler; reklam ve süre kuralları her
  seferinde); main'e almadan ve mağaza/TestFlight sürümünden önce bir kez `npm test` (tümü; `scripts/ios.zsh` ve GitHub zaten koşar).
  Seçim: `scripts/etkilenen_testler.py` (Graphify haritası + metin araması), liste `scripts/test-secim.json`; emin olamazsa tümünü koşar.
- Görsel kontrol: `node scripts/gorsel_kontrol.mjs www/index.html /tmp/gk '' '#play'`.
- Depo herkese açık: bütçe, gelir, anahtar, kişisel veri yazma.
- Türkçe yaz. Test etmeden "bitti" deme. Önce ücretsiz yolu seç.
