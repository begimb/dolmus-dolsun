// Android geri tuşu (iPhone'da yok): en üstteki şeyi oyunun kendi düğmesiyle kapatır, böylece oyun durumu bozulmaz.
// Pencere → kapatma düğmesi; garaj → ✕; oyun → ana ekran; ana ekran ya da seçim bekleyen pencere → uygulama arkaya.
export const KAPAT = '#no, #bn, #cno, #wX, #close, #okE, #okT, #ok:not(.secim)'; // .secim: "Devam" seçimi onaylar (şehir), geri tuşu onaylamaz
export function geri(doc, kucult) {
  const son = s => [...doc.querySelectorAll(s)].filter(e => e.style.display !== 'none').pop();
  const o = son('.overlay'), g = son('.gar');
  const b = o ? o.querySelector(KAPAT) : g ? g.querySelector('#gx') : son('#splash') ? null : doc.querySelector('#home');
  if (b) b.click(); else kucult();
}
