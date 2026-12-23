-- Dolmuş Dolsun bulut kaydı (Cloudflare D1)
-- Her cihazın kendi gizli anahtarı var (özeti saklanır); taşıma koduyla bağlanan cihazlar aynı hesap id'sini paylaşır
CREATE TABLE IF NOT EXISTS anahtar (ozet TEXT PRIMARY KEY, id TEXT NOT NULL, olusturma INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS kayit (id TEXT PRIMARY KEY, t INTEGER NOT NULL, d TEXT NOT NULL, guncelleme INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS skor (id TEXT PRIMARY KEY, n TEXT NOT NULL, s INTEGER NOT NULL, lv INTEGER NOT NULL, t INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS skor_s ON skor (s DESC);
CREATE TABLE IF NOT EXISTS kod (kod TEXT PRIMARY KEY, id TEXT NOT NULL, bitis INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS kod_id ON kod (id);
-- Uygunsuz ad bildirimleri: id = bildirilen, kim = bildiren hesap
CREATE TABLE IF NOT EXISTS bildirim (id TEXT NOT NULL, kim TEXT NOT NULL, t INTEGER NOT NULL, PRIMARY KEY (id, kim));
