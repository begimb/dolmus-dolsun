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
| `POST /v1/hesap` | Yeni hesap + anahtar (aynı ağdan günde en çok 200; adres saklanmaz, yalnız günlük kısa özet parçası) |
| `GET/PUT /v1/kayit` | Kaydı oku / yaz (yalnız daha yenisi üstüne yazar) |
| `PUT /v1/skor`, `GET /v1/skorlar` | Gerçek oyuncu puanı / ilk 200 |
| `POST /v1/kod`, `POST /v1/kod/kullan` | Taşıma kodu al / kullan |
| `POST /v1/bildir` | Uygunsuz takma adı bildir (3 ayrı hesap → ad silinir) |
| `POST /v1/destek` | Destek formu mesajı (hesapsız; günde en çok 200, 180 gün saklanır). Mesajlar yalnız D1'deki `destek` tablosundan okunur |
| `DELETE /v1/hesap` | Hesabı ve tüm verisini sil |
| `POST /v1/olcum` | Kimliksiz kullanım özeti (hesapsız). Yalnız toplam sayaçları artırır; kişi, cihaz ya da hesap başına satır yok |
| `GET /v1/olcum/ozet` | Yalnız `Authorization: Bearer <OLCUM_ANAHTAR>` ile (secret: `npx wrangler secret put OLCUM_ANAHTAR`; yoksa 404). Toplamlar: kohort başına 1., 3., 7., 30. gün geri dönüş, bölüm başına kayıp oranı, günlük ödüllü reklam, en yüksek bölüm dağılımı |

## Ölçüm (kimliksiz)
- İstemci (`source/game.html`, "Ölçüm" blokları) günün ilk açılışında "bugün oynadı" işaretini, uygulama arka plana geçince biriken bölüm sayaçlarını yollar:
  `{ v: 1, p: 'ios'|'android'|'web', ilk: 'YYYY-AA-GG', gun: 0..60, max: 1..100, aktif: 0|1, kazan: {bölüm: adet}, kayip: {bölüm: adet}, odul: adet }`.
  Hesap numarası, takma ad, cihaz kimliği gövdede yoktur; istek `credentials: 'omit'` ile ve `Authorization` başlığı olmadan gider.
- Sunucu gövdeyi katı doğrular (en çok 4 KB, tip ve aralık, bölüm 1..100, adet 0..200, tarih en çok 400 gün eski), bilinmeyen alanı okumaz, adresi ve tarayıcı bilgisini saklamaz.
- Tablolar: `olcum_gun` (ilk gün kohortu × kaçıncı gün), `olcum_bolum` (bölüm başına kazanma, kaybetme), `olcum_max` (haftalık en yüksek bölüm dağılımı), `olcum_takvim` (günlük oyuncu ve ödüllü reklam).
- Hız sınırı hesap açmadakiyle aynı düzen (`hesap_sinir`): aynı ağdan günde en çok 3000 gönderim. Özet anahtarla okunur. Adres saklanmaz; gün + adres özetinin ilk 3 baytı durur, ertesi gün silinir.
- Sayılar yaklaşık: uygulamayı silip yeniden kuran yeni oyuncu sayılır; kimlik olmadığı için uydurma gönderim tek tek ayıklanamaz (yalnız hız sınırı ve aralık denetimi var).

## Güncelleme
1. `bulut/worker.js` değiştir, `node --test test/bulut.test.js` ve `node test/bulut-e2e.mjs` (Miniflare + Playwright gerekir).
2. Cloudflare'e yükle: `npx wrangler deploy` (bu klasördeki `wrangler.toml` ile) ya da Cloudflare panelinden.
3. Tablo değişikliği varsa **Worker'dan önce** (yoksa puan yazma hata verir) `bulut/schema.sql`'i D1'de çalıştır.
