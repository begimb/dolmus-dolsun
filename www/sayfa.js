// Tanıtım, Destek ve Gizlilik sayfalarının ortak betiği.
// Dil: adresin sonundaki #en / #tr, yoksa tarayıcının dili (tanıtım sayfasında adresin kendisi: indir.html Türkçe, download.html İngilizce). Oyun: ?oyun=dolmus|puskul|simit (bulut/worker.js OYUNLAR ile aynı anahtarlar).
(function () {
  var d = document, h = d.documentElement;
  var OYUN = {
    dolmus: { tr: 'Dolmuş Dolsun', en: 'Crazy Riders', git: './', simge: 'icons/icon-192.png' },
    puskul: { tr: 'Püskül', en: 'Püskül' }, // web sayfası yayınlanınca git eklenir
    simit: { tr: 'Simit Fırını', en: 'Simit Fırını', git: 'https://begimb.github.io/simit-firini/' },
  };
  var oyun = new URLSearchParams(location.search).get('oyun');
  if (!Object.prototype.hasOwnProperty.call(OYUN, oyun)) oyun = 'dolmus';
  var o = OYUN[oyun]; h.dataset.oyun = oyun;
  // İkizi olan sayfa (indir.html ↔ download.html): dil adrese bağlıdır, tarayıcının diline göre çevrilmez; arama motoru iki dili ayrı adreste görür
  var es = h.dataset.es;
  function dilSec() {
    var k = location.hash.slice(1);
    var ist = k === 'en' || /-en$/.test(k) ? 'en' : k === 'tr' ? 'tr' : '';
    if (es) { if (ist && ist !== h.lang) location.replace(es + location.search); return h.lang; }
    return ist || (/^tr\b/i.test(navigator.language || 'tr') ? 'tr' : 'en');
  }
  function uygula(dil) {
    var en = dil === 'en';
    h.lang = dil; h.dataset.dil = dil;
    if (h.dataset.baslikEn) { if (!h.dataset.baslikTr) h.dataset.baslikTr = d.title; d.title = en ? h.dataset.baslikEn : h.dataset.baslikTr; }
    d.querySelectorAll('[data-en]').forEach(function (e) { if (e.dataset.tr === undefined) e.dataset.tr = e.innerHTML; e.innerHTML = en ? e.dataset.en : e.dataset.tr; });
    d.querySelectorAll('[data-en-src]').forEach(function (e) {
      if (!e.dataset.trSrc) { e.dataset.trSrc = e.getAttribute('src'); e.dataset.trAlt = e.alt; }
      e.src = en ? e.dataset.enSrc : e.dataset.trSrc; e.alt = en ? e.dataset.enAlt : e.dataset.trAlt;
    });
    // Sayfalar arası bağlantılar dili ve oyunu taşır
    d.querySelectorAll('a[data-sayfa]').forEach(function (a) { a.href = (en && a.dataset.sayfa === 'indir.html' ? 'download.html' : a.dataset.sayfa) + (oyun === 'dolmus' ? '' : '?oyun=' + oyun) + (en ? '#en' : ''); });
    d.querySelectorAll('.oyun-ad').forEach(function (e) { e.textContent = o[dil]; });
    d.querySelectorAll('.dil').forEach(function (b) { b.textContent = en ? 'Türkçe' : 'English'; b.lang = en ? 'tr' : 'en'; b.hidden = false; });
  }
  // Oyuna dönüş: Dolmuş ve Simit'in web sayfası var; Püskül'ünki yayınlanana dek bağlantı gösterilmez
  d.querySelectorAll('a.oyun-git').forEach(function (a) {
    if (o.git) a.href = o.git; else if (a.classList.contains('oyun')) a.removeAttribute('href'); else a.hidden = true;
  });
  d.querySelectorAll('img.oyun-simge').forEach(function (i) { if (!o.simge) i.remove(); });
  d.querySelectorAll('select[name=oyun] option').forEach(function (s) { s.defaultSelected = s.selected = s.value === oyun; }); // form sıfırlanınca da seçili kalır
  d.querySelectorAll('.dil').forEach(function (b) {
    b.addEventListener('click', function () { if (es) { location.href = es + location.search; return; } var yeni = h.dataset.dil === 'en' ? 'tr' : 'en'; history.replaceState(null, '', location.pathname + location.search + '#' + yeni); uygula(yeni); });
  });
  // Videolar: dosya yalnız dokununca iner. Kapağın yerine geçer, adı altında kalır; aynı anda tek video konuşur.
  d.querySelectorAll('[data-video]').forEach(b => b.addEventListener('click', () => {
    const y = 'video/1/' + b.dataset.video, v = document.createElement('video'), t = document.createElement('track');
    v.src = y + '.mp4'; v.poster = y + '.jpg'; v.controls = true; v.playsInline = true; v.setAttribute('aria-label', b.querySelector('b').textContent);
    t.kind = 'captions'; t.srclang = 'tr'; t.label = 'Türkçe'; t.src = y + '.vtt'; v.append(t);
    document.querySelectorAll('#videolar video').forEach(o => o.pause());
    v.addEventListener('play', () => document.querySelectorAll('#videolar video').forEach(o => { if (o !== v) o.pause(); }));
    b.replaceWith(v, ...b.querySelectorAll('b, b + span')); v.focus(); v.play().catch(() => {});
  }));
  addEventListener('hashchange', function () { uygula(dilSec()); });
  uygula(dilSec());
  // Görünüm: sistem teması, ya da elle açık / koyu. Seçim bu tarayıcıda saklanır; ilk boyama için sayfanın başındaki küçük betik uygular.
  var tema = d.querySelector('.tema'), acikSistem = matchMedia('(prefers-color-scheme: light)');
  function temaDurum() { var acik = h.dataset.tema ? h.dataset.tema === 'acik' : acikSistem.matches; if (tema) tema.setAttribute('aria-pressed', String(acik)); return acik; }
  if (tema) tema.addEventListener('click', function () { var yeni = temaDurum() ? 'koyu' : 'acik'; h.dataset.tema = yeni; try { localStorage.setItem('dolmus.tema', yeni); } catch (e) {} temaDurum(); });
  acikSistem.addEventListener('change', temaDurum); temaDurum();
})();
