// Kilim karakterleri: göğüsten yukarı çizilmiş, dört yüz ifadeli altı kişi. SVG olarak üretilir; pencerelerde doğrudan, tuvalde resim olarak kullanılır.
(function (root) {
  let no = 0;
  // İfadeler: iyi (gülümser), sevinc, telas, uzgun
  const e = (x, y, rx, ry, f, ek = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${ek}/>`;
  const p = (d, f, ek = '') => `<path d="${d}" fill="${f}" ${ek}/>`;
  const c = (d, r, w, ek = '') => `<path d="${d}" fill="none" stroke="${r}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${ek}/>`;
  const iki = f => f(-1) + f(1), X = (s, d) => 60 + s * d;
  // Kilim süslü yaka bandı
  const baklava = (y, r1, r2) => [-24, -12, 0, 12, 24].map((d, i) => p(`M${60 + d - 5} ${y}l5-5 5 5-5 5z`, i % 2 ? r1 : r2)).join('');

  function yuz(o, m) { // ortak yüz: göz, kaş, burun, ağız
    const g = o.g || '#3a1d10', ka = o.kas || g, y = 63; let s = '';
    s += iki(k => e(X(k, 19), 73, 6, 4, '#f0705a', 'opacity=".35"'));
    if (m === 'sevinc') s += iki(k => c(`M${X(k, 11) - 5.5} ${y + 1.5}q5.500-7.500 11 0`, g, 3.2));
    else s += iki(k => e(X(k, 11), y, 5.6, m === 'telas' ? 7.2 : 6.4, '#fff') + e(X(k, 11) + (m === 'telas' ? 0 : .6), y + (m === 'uzgun' ? 1.6 : .4), 4, 4.8, g) + e(X(k, 11) - 1, y - 1.6, 1.5, 1.7, '#fff') + (o.kirpik ? c(`M${X(k, 11) - 5.6} ${y - 3}q5.600-6 11.200 0`, g, 2.2) + c(`M${X(k, 17)} ${y - 3}l${k * 2.6}-2.200`, g, 1.8) : ''));
    const kk = { iyi: [0, 0], sevinc: [-3, -1], telas: [-5, -4], uzgun: [-1, -4] }[m];
    s += iki(k => c(`M${X(k, 17)} ${y - 11 + kk[0] - kk[1]}Q${X(k, 11)} ${y - 15 + kk[0]} ${X(k, 6)} ${y - 11.5 + kk[0] + kk[1]}`, ka, o.kalin || 2.8));
    s += c('M58.500 70q1.500 2.400 3.600 0', o.bg, 2.4);
    if (!o.agizsiz) s += m === 'sevinc' ? p('M49 76.500q11 3 22 0q-1.500 12-11 12t-11-12z', '#7a1f22') + p('M51 77.200q9 2.200 18 0l-1 3q-8 1.600-16 0z', '#fff') + e(60, 86, 5, 2.4, '#ee7a72') : m === 'telas' ? e(60, 81.500, 4.200, 5, '#7a1f22') : m === 'uzgun' ? c('M53 83.500q7-6 14 0', '#8a3524', 3) : c('M51.500 78q8.500 7.500 17 0', '#8a3524', 3);
    if (m === 'telas') s += p('M88 44c4 6 5.500 8.500 5.500 11a5.500 5.500 0 01-11 0c0-2.500 1.500-5 5.500-11z', '#7fd0f2', 'stroke="#fff" stroke-width="1.500"');
    return s;
  }
  const govde = (f, ek = '') => p('M14 124c0-22 14-31 32-33h28c18 2 32 11 32 33z', f) + ek;
  const boyun = o => p('M50 80h20v14q-10 9-20 0z', o.tg), kafa = (o, r = 27) => iki(k => e(X(k, r), 66, 5, 7, o.tg)) + e(60, 63, r, 28, 'url(#t)');

  const K = {
    elif: { ten: ['#ffdcb8', '#f3b98a'], tg: '#e5a274', bg: '#d98f63', g: '#4a2614', kirpik: 1, ciz(m, o) {
      return p('M84 66c14 8 15 30 9 44-1.500 4-9 4-9-1 0-14-1-28-6-36z', '#6b3518') + c('M84 82q6 3 11-1M86 94q5 3 10-1', '#4a2210', 2.4) + e(89, 111, 5, 4, '#ffd05a')
        + govde('#f4e3c1', p('M24 124c1-17 8-26 20-30l10 30zM96 124c-1-17-8-26-20-30l-10 30z', '#2f8f63') + baklava(116, '#cf2f3a', '#f0ae24')) + boyun(o) + kafa(o)
        + p('M31 63C29 42 40 32 60 32s31 10 29 31c-8-4-15-10-18-15-8 8-26 14-40 15z', '#7a3f1d')
        + p('M29 60C26 30 42 18 60 18s34 12 31 42c-4-13-13-23-31-23S33 47 29 60z', 'url(#a)') + c('M31 55c4-12 14-20.500 29-20.500S85 43 89 55', '#ffe3b5', 2.4, 'stroke-dasharray=".1 5.500"')
        + [[42, 32, '#fff6e2'], [60, 26, '#ffd05a'], [78, 32, '#fff6e2']].map(([x, y, r]) => [0, 72, 144, 216, 288].map(a => `<circle cx="${x + 3.4 * Math.cos(a / 57.3)}" cy="${y + 3.4 * Math.sin(a / 57.3)}" r="2.500" fill="${r}"/>`).join('') + `<circle cx="${x}" cy="${y}" r="2.200" fill="#cf2f3a"/>`).join('') + yuz(o, m); }, a: ['#ee5a5c', '#b3202f'] },
    zeynep: { ten: ['#f7c79c', '#dd9a68'], tg: '#cc8656', bg: '#b97346', g: '#2a1a14', kirpik: 1, kalin: 3.2, ciz(m, o) {
      return p('M26 60C22 28 40 16 60 16s38 12 34 44c-1 14 4 24 6 34-14 5-66 5-80 0 2-10 7-20 6-34z', '#2b1a1c') + c('M30 70q-3 12-5 20M90 70q3 12 5 20M36 80q-2 8-4 13M84 80q2 8 4 13', '#54343a', 2.4)
        + govde('#8b4aa0', p('M44 92l16 20 16-20 6 3-22 29-22-29z', '#ffd05a') + c('M28 120q32 8 64 0', '#e0b4ec', 2.4, 'stroke-dasharray="4 4"')) + boyun(o) + kafa(o) + iki(k => c(`M${X(k, 28)} 73v5`, '#d98e14', 2) + `<circle cx="${X(k, 28)}" cy="81" r="3.600" fill="#ffd05a" stroke="#b87410" stroke-width="1.200"/>`)
        + p('M32 62c-1-20 12-29 28-29s29 9 28 29c-6-3-10-9-12-15-10 7-24 7-31 2-3 6-7 11-13 13z', '#2b1a1c') + c('M40 40q8-6 18-6', '#6b4650', 2.6) + p('M36 32q24-14 48 0l-2 6q-22-12-44 0z', '#f0ae24') + [44, 52, 60, 68, 76].map(x => `<circle cx="${x}" cy="${33 - Math.abs(x - 60) * -.16}" r="2" fill="#fff6e2"/>`).join('') + yuz(o, m) + e(74, 77, 1.300, 1.300, '#5a2d12'); } },
    hasan: { ten: ['#f6c69e', '#d99a6c'], tg: '#c78556', bg: '#b87446', g: '#33251e', kas: '#e8e2da', kalin: 5, agizsiz: 1, ciz(m, o) {
      const by = m === 'sevinc' ? -2 : m === 'uzgun' ? 2 : 0;
      return govde('#7c5a3a', p('M46 92l14 32 14-32q-14 8-28 0z', '#f4e3c1') + iki(k => p(`M${X(k, 14)} 92l${k * 10} 2-${0} 30h${-k * 18}z`, '#a8784c')) + c('M40 104v18M80 104v18', '#d9bd8c', 2.4, 'stroke-dasharray="3 4"')) + boyun(o) + kafa(o, 28) + iki(k => p(`M${X(k, 28)} 52q${k * 5} 8 ${k * 1} 17q${-k * 5}-6-${0}-17z`, '#f4efe8')) + yuz(o, m)
        + (m === 'sevinc' ? p('M51 82q9 9 18 0z', '#7a1f22') : m === 'telas' ? e(60, 86, 3.600, 4, '#7a1f22') : c(m === 'uzgun' ? 'M55 88q5-4 10 0' : 'M54 85q6 4.500 12 0', '#8a3524', 2.6))
        + p(`M60 ${75 + by}c-6-4-13-1-17 3-3 3-7 3-9 1 2 8 14 10 26 3 12 7 24 5 26-3-2 2-6 2-9-1-4-4-11-7-17-3z`, '#fffaf2', 'stroke="#d8cdbf" stroke-width="1.200"')
        + p('M27 48C26 28 42 20 60 20s34 8 33 28q-33-11-66 0z', 'url(#a)') + p('M27 49q33-13 66 0 4 5-2 6-31-11-62 0-6-1-2-6z', '#3d2c20') + c('M44 24q-6 8-7 19M76 24q6 8 7 19M60 21v20', '#4c382877', 2) + `<circle cx="60" cy="21" r="3" fill="#4c3828"/>`; }, a: ['#8b6a4c', '#5a412d'] },
    ayse: { ten: ['#ffd9ba', '#eab08a'], tg: '#dc9c76', bg: '#cc8560', g: '#4b3a33', kas: '#cfc6bd', ciz(m, o) {
      return govde('#2b57a8', p('M42 92q18 16 36 0l6 3q-24 26-48 0z', '#93bbf5') + baklava(118, '#fff6e2', '#f0ae24')) + boyun(o) + kafa(o) + p('M34 56c3-11 12-17 26-17s23 6 26 17c-9-1-18-5-26-12-8 7-17 11-26 12z', '#efe9e2')
        + p('M60 14C34 14 25 34 27 62c1 16 8 28 17 35l6-6C40 84 34 72 34 60c0-14 11-21 26-21s26 7 26 21c0 12-6 24-16 31l6 6c9-7 16-19 17-35 2-28-7-48-33-48z', 'url(#a)') + c('M36 74c2 8 6 14 13 19M84 74c-2 8-6 14-13 19M34 58c0-14 11-21 26-21s26 7 26 21', '#8b4aa0', 2, 'stroke-dasharray=".1 5"') + [[40, 30], [60, 24], [80, 30], [33, 48], [87, 48]].map(([x, y]) => p(`M${x} ${y - 3.5}l3 3.500-3 3.500-3-3.500z`, '#cf2f3a')).join('') + yuz(o, m)
        + iki(k => `<circle cx="${X(k, 11)}" cy="64" r="9.200" fill="#ffffff2e" stroke="#b87410" stroke-width="2.200"/>`) + c('M57.500 63q2.500-2 5 0', '#b87410', 2.2) + c('M40 72q1 3 3 4M80 72q-1 3-3 4', o.bg, 1.6); }, a: ['#fffaf0', '#e3d3b8'] },
    kemal: { ten: ['#e9b184', '#c98655'], tg: '#b57444', bg: '#9d5f35', g: '#22160f', kalin: 4.4, ciz(m, o) {
      return govde('#f4e3c1', p('M38 94h8l4 14h20l4-14h8v30H38z', '#2f6f8f') + c('M50 116h20', '#93d0e0', 2.6) + [['#cf2f3a', 30, 112], ['#f0ae24', 90, 108], ['#8b4aa0', 94, 118], ['#2f8f63', 26, 120]].map(([r, x, y]) => e(x, y, 4, 3, r)).join('')) + boyun(o) + kafa(o, 28)
        + p('M31 62c0 22 10 35 29 35s29-13 29-35c-3 8-8 11-14 11-5-4-9-4-15-1-6-3-10-3-15 1-6 0-11-3-14-11z', '#2b1c14') + (m === 'sevinc' || m === 'telas' ? '' : p('M50 77q10 5 20 0 0 7-10 7t-10-7z', '#3a271c')) + yuz(o, m)
        + p('M31 54C28 28 44 20 60 20s32 8 29 34q-29-9-58 0z', 'url(#a)') + p('M30 51q30-10 60 0v6q-30-10-60 0z', '#92182a') + [38, 49, 60, 71, 82].map(x => p(`M${x - 3.500} ${53 - (22 - Math.abs(x - 60)) * .13}l3.500-3 3.500 3-3.500 3z`, '#ffd05a')).join('') + c('M46 24q-5 8-6 20M74 24q5 8 6 20M60 21v22', '#92182a88', 2); }, a: ['#e0535a', '#a9212f'] },
    tekir: { ten: ['#a196ab', '#6b6272'], tg: '#5a5162', ciz(m, o) {
      const g = '#2f8f63', G = '#1b1622'; let s = govde('#6b6272', e(60, 118, 20, 20, '#f3ebe6') + c('M22 112q8 1 11 5M98 112q-8 1-11 5M28 103q6 1 9 5M92 103q-6 1-9 5', '#3a3341', 4)) + iki(k => p(`M${X(k, 10)} 42L${X(k, 31)} 14q${k * 6} 18 ${k * 1} 38z`, '#6b6272') + p(`M${X(k, 17)} 38L${X(k, 29)} 22q${k * 3} 10 ${k * 1} 22z`, '#f0a5a8')) + e(60, 65, 34, 29, 'url(#t)') + c('M60 38v11M50 39.500l1.500 9M70 39.500l-1.500 9M28 66h9M29 75l8-2M92 66h-9M91 75l-8-2', '#3a3341', 4) + e(60, 78, 16, 12, '#f3ebe6');
      s += m === 'sevinc' ? iki(k => c(`M${X(k, 15) - 6.500} 65q6.500-9 13 0`, G, 3.4)) : iki(k => e(X(k, 15), 63, 7.6, m === 'telas' ? 9 : 8, '#dff5c8') + e(X(k, 15), 63, 6.6, m === 'telas' ? 8 : 7, g) + e(X(k, 15), 63.500, m === 'telas' ? 4.6 : 3, 6, G) + e(X(k, 15) - 1.800, 60.500, 1.800, 2, '#fff') + (m === 'uzgun' ? c(`M${X(k, 23)} 57l${-k * 12}-4`, '#4a4252', 4) : ''));
      s += p('M55.500 72h9l-4.500 4.500z', '#e5707c') + (m === 'sevinc' ? p('M52 79q8 3 16 0-1 10-8 10t-8-10z', '#7a1f22') + e(60, 86, 4, 2.4, '#ee7a72') : m === 'telas' ? e(60, 83, 3.600, 4, '#7a1f22') : m === 'uzgun' ? c('M53 85q7-6 14 0', G, 2.6) : c('M60 76v3q-1 5-7 4M60 79q1 5 7 4', G, 2.6)) + iki(k => c(`M${X(k, 20)} 77l${k * 19}-3M${X(k, 20)} 81l${k * 18} 3`, '#ffffffcc', 1.6));
      return s + p('M36 95q24 12 48 0v7q-24 12-48 0z', '#cf2f3a') + e(60, 107, 6.500, 6.500, '#2b7de0', 'stroke="#ffd05a" stroke-width="1.800"') + e(60, 107, 3.600, 3.600, '#fff') + e(60, 107, 1.800, 1.800, '#0a1433'); } }
  };
  // ad'ın resmi. m: ifade. Her çağrıda ayrı kimlikli renk geçişleri: aynı sayfada çok resim olabilir
  function svg(ad, m = 'iyi', ek = '') {
    const o = K[ad], i = 'k' + ++no, ge = (n, [a, b]) => `<linearGradient id="${i}${n}" x1=".3" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120" aria-hidden="true" ${ek}><defs>${ge('t', o.ten)}${o.a ? ge('a', o.a) : ''}</defs>${o.ciz(m, o).replace(/url\(#(\w)\)/g, `url(#${i}$1)`)}</svg>`;
  }
  const res = {}; // tuval için resim; yüklenene kadar null
  function resim(ad, m = 'iyi') { const k = ad + m; if (!res[k]) { res[k] = new Image(); res[k].src = 'data:image/svg+xml,' + encodeURIComponent(svg(ad, m, '').replace('width="120" height="120"', 'width="240" height="240"')); } return res[k].complete && res[k].naturalWidth ? res[k] : null; }
  root.Karakter = { svg, resim, ADLAR: Object.keys(K) };
  if (typeof module !== 'undefined') module.exports = root.Karakter;
})(typeof window === 'undefined' ? {} : window);
