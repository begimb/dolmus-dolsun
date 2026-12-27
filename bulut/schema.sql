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
-- Hesap açma sınırı (POST /v1/hesap): k = gün + adres özetinin ilk 3 baytı (adresin kendisi ve tam özeti saklanmaz), n = o gün açılan hesap; satır ertesi gün silinir
CREATE TABLE IF NOT EXISTS hesap_sinir (k TEXT PRIMARY KEY, gun INTEGER NOT NULL, n INTEGER NOT NULL);
-- Ölçüm (POST /v1/olcum, GET /v1/olcum/ozet): yalnız toplam sayaçlar. Kişi, cihaz ya da hesap başına satır yok; hiçbir sütun kimlik taşımaz
-- ilk = oyuncunun ilk oynadığı gün, gun = o günden bu yana geçen gün (0..60), n = o gün oynayan oyuncu sayısı (1., 7., 30. gün geri dönüş)
CREATE TABLE IF NOT EXISTS olcum_gun (ilk TEXT NOT NULL, gun INTEGER NOT NULL, p TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (ilk, gun, p));
-- Bölüm başına toplam kazanma ve kaybetme
CREATE TABLE IF NOT EXISTS olcum_bolum (bolum INTEGER NOT NULL, p TEXT NOT NULL, kazan INTEGER NOT NULL, kayip INTEGER NOT NULL, PRIMARY KEY (bolum, p));
-- hafta = haftanın pazartesisi; n = o hafta en yüksek bölümü `bolum` olan oyuncu-günü sayısı
CREATE TABLE IF NOT EXISTS olcum_max (hafta TEXT NOT NULL, bolum INTEGER NOT NULL, p TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (hafta, bolum, p));
-- Takvim günü (UTC) başına oynayan oyuncu ve izlenen ödüllü reklam
CREATE TABLE IF NOT EXISTS olcum_takvim (gun TEXT NOT NULL, p TEXT NOT NULL, aktif INTEGER NOT NULL, odul INTEGER NOT NULL, PRIMARY KEY (gun, p));
