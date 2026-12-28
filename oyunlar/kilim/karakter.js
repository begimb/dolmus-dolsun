// Kilim karakterleri: yirmi iki dokumacı, dörder yüz ifadesi. 3B çizilir (cizim3b/insan.py), resimler g/k-<ad>-<ifade>.webp
(function (root) {
  const ADLAR = ['elif', 'zeynep', 'hasan', 'ayse', 'kemal', 'tekir', 'defne', 'mert', 'nazli', 'efe', 'karabas', 'pamuk', 'bade', 'damla', 'sude', 'tugce', 'hulya', 'ibrahim', 'huseyin', 'can', 'tevfik', 'erden'], IFADE = ['iyi', 'sevinc', 'telas', 'uzgun'], res = {};
  const yol = (ad, m = 'iyi') => `g/k-${ad}-${m}.webp`;
  const html = (ad, m, ek = '') => `<img src="${yol(ad, m)}" alt="" ${ek}>`;
  // Tuval için resim; yüklenene kadar null
  const resim = (ad, m = 'iyi') => { const i = res[ad + m] = res[ad + m] || Object.assign(new Image(), { src: yol(ad, m) }); return i.complete && i.naturalWidth ? i : null; };
  // Oynayan ve rakip önceden yüklenir: yüz değişirken boşluk görünmesin
  const yukle = (...a) => a.forEach(k => k && IFADE.forEach(m => resim(k, m)));
  root.Karakter = { ADLAR, IFADE, yol, html, resim, yukle };
  if (typeof module !== 'undefined') module.exports = root.Karakter;
})(typeof window === 'undefined' ? {} : window);
