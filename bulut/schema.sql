-- Dolmuş Dolsun bulut kaydı (Cloudflare D1)
-- Her cihazın kendi gizli anahtarı var (özeti saklanır); taşıma koduyla bağlanan cihazlar aynı hesap id'sini paylaşır
CREATE TABLE IF NOT EXISTS anahtar (ozet TEXT PRIMARY KEY, id TEXT NOT NULL, olusturma INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS kayit (id TEXT PRIMARY KEY, t INTEGER NOT NULL, d TEXT NOT NULL, guncelleme INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS skor (id TEXT PRIMARY KEY, n TEXT NOT NULL, s INTEGER NOT NULL, lv INTEGER NOT NULL, t INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS skor_s ON skor (s DESC);
-- Sıralama yalnız adını yazmış hesapları döndürür (GET /v1/skorlar)
CREATE INDEX IF NOT EXISTS skor_adli ON skor (s DESC) WHERE n <> 'Oyuncu';
CREATE TABLE IF NOT EXISTS kod (kod TEXT PRIMARY KEY, id TEXT NOT NULL, bitis INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS kod_id ON kod (id);
-- Uygunsuz ad bildirimleri: id = bildirilen, kim = bildiren hesap
CREATE TABLE IF NOT EXISTS bildirim (id TEXT NOT NULL, kim TEXT NOT NULL, t INTEGER NOT NULL, PRIMARY KEY (id, kim));
-- Destek formu (www/destek.html): iletisim isteğe bağlı; satırlar 180 gün sonra silinir. Uçtan okunmaz, yalnız D1'den bakılır
CREATE TABLE IF NOT EXISTS destek (no INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER NOT NULL, oyun TEXT NOT NULL, mesaj TEXT NOT NULL, iletisim TEXT NOT NULL, dil TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS destek_t ON destek (t);
-- Kimliksiz oyuncu ölçümü (POST /v1/olcum): yalnız toplam sayaç. kohort yalnız geri dönüş (a0-a90) satırlarında dolu; oyuncuya ait satır yoktur
CREATE TABLE IF NOT EXISTS olcum (gun INTEGER NOT NULL, oyun TEXT NOT NULL, olay TEXT NOT NULL, kohort INTEGER NOT NULL DEFAULT 0, n INTEGER NOT NULL, PRIMARY KEY (gun, oyun, olay, kohort)) WITHOUT ROWID;
-- Hesap açma sınırı (POST /v1/hesap): k = gün + adres özetinin ilk 3 baytı (adresin kendisi ve tam özeti saklanmaz), n = o gün açılan hesap; satır ertesi gün silinir
CREATE TABLE IF NOT EXISTS hesap_sinir (k TEXT PRIMARY KEY, gun INTEGER NOT NULL, n INTEGER NOT NULL);
-- Meydan okuma (PUT/GET /v1/meydan, POST /v1/meydan/rakip): gun = tahta numarası (YYYYAAGG), hesap başına en iyi puan; n = takma ad (rakibe gösterilir), lv = oyuncunun bölümü
-- 30 günden eski satırlar yazarken silinir; hesap silinince satırları da silinir
CREATE TABLE IF NOT EXISTS meydan (oyun TEXT NOT NULL, gun INTEGER NOT NULL, id TEXT NOT NULL, p INTEGER NOT NULL, lv INTEGER NOT NULL, n TEXT NOT NULL, t INTEGER NOT NULL, PRIMARY KEY (oyun, gun, id)) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS meydan_p ON meydan (oyun, gun, p);
CREATE INDEX IF NOT EXISTS meydan_lv ON meydan (oyun, lv, gun);
CREATE INDEX IF NOT EXISTS meydan_id ON meydan (id);
-- Tahta başına 20 puanlık dilim özeti: kaç oyuncu, puan toplamı (ortalama ve sıra buradan)
CREATE TABLE IF NOT EXISTS meydan_ozet (oyun TEXT NOT NULL, gun INTEGER NOT NULL, kova INTEGER NOT NULL, n INTEGER NOT NULL, toplam INTEGER NOT NULL, PRIMARY KEY (oyun, gun, kova)) WITHOUT ROWID;
