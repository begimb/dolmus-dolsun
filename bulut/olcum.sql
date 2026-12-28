-- Oyuncu ölçümü sorguları (D1 konsolunda tek tek çalıştırılır). ?1 = oyun: 'dolmus' ya da 'simit'
-- 1) Geri dönüş: ilk açılış gününe göre 1., 7. ve 30. günde dönen oyuncu yüzdesi
SELECT kohort, SUM(CASE WHEN olay = 'a0' THEN n ELSE 0 END) AS yeni,
  ROUND(100.0 * SUM(CASE WHEN olay = 'a1' THEN n ELSE 0 END) / NULLIF(SUM(CASE WHEN olay = 'a0' THEN n ELSE 0 END), 0), 1) AS d1,
  ROUND(100.0 * SUM(CASE WHEN olay = 'a7' THEN n ELSE 0 END) / NULLIF(SUM(CASE WHEN olay = 'a0' THEN n ELSE 0 END), 0), 1) AS d7,
  ROUND(100.0 * SUM(CASE WHEN olay = 'a30' THEN n ELSE 0 END) / NULLIF(SUM(CASE WHEN olay = 'a0' THEN n ELSE 0 END), 0), 1) AS d30
FROM olcum WHERE oyun = ?1 AND kohort > 0 GROUP BY kohort ORDER BY kohort;

-- 2) Bölüm/gün hunisi: kaç kez geçildi, kaç kez kaybedildi, kayıp yüzdesi
SELECT CAST(SUBSTR(olay, 2) AS INTEGER) AS bolum, SUM(CASE WHEN olay LIKE 'k%' THEN n ELSE 0 END) AS kazanma, SUM(CASE WHEN olay LIKE 'x%' THEN n ELSE 0 END) AS kayip,
  ROUND(100.0 * SUM(CASE WHEN olay LIKE 'x%' THEN n ELSE 0 END) / SUM(n), 1) AS kayip_yuzde
FROM olcum WHERE oyun = ?1 AND olay GLOB '[kx][0-9]*' GROUP BY bolum ORDER BY bolum;

-- 3) Oturum süresi (d0 <1 dk, d1 1-3, d2 3-5, d3 5-10, d4 10+), paylaşma, ödüllü reklam ve hata sayacı (xs: Dolmuş Dolsun'da betik hatası; gün gün bakmak için GROUP BY'a gun ekle)
SELECT olay, SUM(n) AS adet FROM olcum WHERE oyun = ?1 AND (olay GLOB 'd[0-4]' OR olay IN ('pay', 'od', 'xs')) GROUP BY olay ORDER BY olay;
