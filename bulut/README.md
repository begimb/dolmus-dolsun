# Bulut kaydı (Cloudflare Worker + D1)

Uygulamada (iPhone, Android) ve sitede oyuncunun ilerlemesi ve gerçek oyuncu sıralaması bu sunucuda tutulur.
claude.ai prototipinde ise artifact veritabanı kullanılır; ikisi de `source/game.html` içindeki aynı küçük arayüzü (`artifactNet` / `httpNet`) kullanır.

- Adres: `https://dolmus-bulut.nivo-web.workers.dev/v1`
- Cloudflare ücretsiz katmanı: Worker (günde 100.000 istek) + D1 veritabanı (5 GB, günde 5 milyon satır okuma, 100.000 satır yazma).
- Giriş yok: ilk açılışta cihaz rastgele bir hesap kimliği ve gizli anahtar alır (`localStorage.ddb_hesap`). Sunucu yalnız anahtarın SHA-256 özetini saklar.
- Başka cihaza taşıma: açılış ekranında "☁️ Başka cihazda devam et" → 8 karakterlik kod (24 saat, tek kullanım) → diğer cihazda kodu gir.
- Çakışma kuralı: en son kaydedilen kazanır (`t` zaman damgası).

| Uç | Ne yapar |
|---|---|
| `POST /v1/hesap` | Yeni hesap + anahtar (aynı ağdan günde en çok 60; adres saklanmaz, yalnız günlük kısa özet parçası) |
| `GET/PUT /v1/kayit` | Kaydı oku / yaz (yalnız daha yenisi üstüne yazar) |
| `PUT /v1/skor`, `GET /v1/skorlar` | Gerçek oyuncu puanı / ilk 200 |
| `PUT/GET /v1/meydan`, `POST /v1/meydan/rakip` | Meydan okuma: gün tahtasına en iyi puan, oyuncu sayısı, ortalama ve sıra / son 7 günden bölümü yakın rakip (30 gün saklanır) |
| `POST /v1/kod`, `POST /v1/kod/kullan` | Taşıma kodu al / kullan |
| `POST /v1/bildir` | Uygunsuz takma adı bildir (3 ayrı hesap → ad silinir) |
| `POST /v1/destek` | Destek formu mesajı (hesapsız; günde en çok 200, 180 gün saklanır). Mesajlar yalnız D1'deki `destek` tablosundan okunur |
| `POST /v1/olcum` | Kimliksiz oyuncu ölçümü: yalnız günlük toplam sayaç (hesapsız; günde en çok 40.000 yazma). Okuma ucu yok, sorgular `bulut/olcum.sql` |
| `DELETE /v1/hesap` | Hesabı ve tüm verisini sil |

## Güncelleme
1. `bulut/worker.js` değiştir, `node --test test/bulut.test.js` ve `node test/bulut-e2e.mjs` (Miniflare + Playwright gerekir).
2. Cloudflare'e yükle: `npx wrangler deploy` (bu klasördeki `wrangler.toml` ile) ya da Cloudflare panelinden.
3. Tablo değişikliği varsa **Worker'dan önce** (yoksa puan yazma hata verir) `bulut/schema.sql`'i D1'de çalıştır.
