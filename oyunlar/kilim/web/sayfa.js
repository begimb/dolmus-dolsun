// Püskül web sayfaları: dil seçimi ve destek formu. Hiçbir şey saklamaz.
// Dil sırası: adres (#en, #tr), oyunun kaydındaki dil, tarayıcının dili.
(() => {
  const kok = document.documentElement, DIL = ['tr', 'en'];
  const oyunDili = () => { try { return JSON.parse(localStorage.getItem('kilim1')).dil; } catch (e) {} };
  const adres = () => DIL.find(d => d === location.hash.slice(1));
  // data-en="…" metni, data-en-href / -src / -alt / -content / -placeholder / -lang ise o özelliği İngilizceye çevirir; Türkçesi ilk hâlidir
  const cevrilen = [...document.querySelectorAll('*')].flatMap(e => [...e.attributes].filter(a => a.name === 'data-en' || a.name.startsWith('data-en-')).map(a => {
    const oz = a.name.slice(8); return { e, oz, tr: oz ? e.getAttribute(oz) : e.textContent, en: a.value };
  }));
  function uygula(d) {
    if (!DIL.includes(d)) d = 'tr'; kok.lang = d;
    for (const { e, oz, tr, en } of cevrilen) { const v = d === 'en' ? en : tr; if (oz) e.setAttribute(oz, v); else e.textContent = v; }
  }
  // Tanıtım sayfasının her dili ayrı adrestedir (web.mjs üretir): dil düğmesi öbür sayfaya gider, eski #en / #tr bağlantıları oraya yönlenir
  const dilA = document.querySelector('.dil'), sabit = dilA && !dilA.getAttribute('href').startsWith('#');
  const git = () => { const d = adres(); if (d && d !== kok.lang) location.replace(dilA.href); };
  if (sabit) git(); else uygula(adres() || oyunDili() || (/^tr/i.test(navigator.language || 'tr') ? 'tr' : 'en'));
  addEventListener('hashchange', () => { const d = adres(); if (sabit) git(); else if (d) { uygula(d); scrollTo(0, 0); } });

  // Ekran şeridi yalnız yana kaydırılabiliyorken klavye odağı alır
  const serit = document.querySelector('.serit'), odak = () => { serit.tabIndex = serit.scrollWidth > serit.clientWidth ? 0 : -1; };
  if (serit) { odak(); addEventListener('resize', odak); }

  // Videolar: dosya yalnız dokununca iner. Kapağın yerine geçer, adı altında kalır; aynı anda tek video konuşur.
  document.querySelectorAll('[data-video]').forEach(b => b.addEventListener('click', () => {
    const y = 'video/1/' + b.dataset.video, v = document.createElement('video'), t = document.createElement('track');
    v.src = y + '.mp4'; v.poster = y + '.jpg'; v.controls = true; v.playsInline = true; v.setAttribute('aria-label', b.querySelector('b').textContent);
    t.kind = 'captions'; t.srclang = 'tr'; t.label = 'Türkçe'; t.src = y + '.vtt'; v.append(t);
    document.querySelectorAll('#videolar video').forEach(o => o.pause());
    v.addEventListener('play', () => document.querySelectorAll('#videolar video').forEach(o => { if (o !== v) o.pause(); }));
    b.replaceWith(v, ...b.querySelectorAll('b, b + span')); v.focus(); v.play().catch(() => {});
  }));

  // Destek formu: Atlas Stüdyo'nun ortak destek ucuna yazar (okuma ucu yok). `web` gizli tuzak alandır.
  const f = document.querySelector('form[data-uc]'); if (!f) return;
  const b = f.querySelector('button'), d = f.querySelector('.durum'), m = f.querySelector('textarea');
  let surer = false, durum = '';
  const y = k => f.dataset[k + (kok.lang === 'en' ? 'En' : '')];
  const yaz = k => { durum = k; d.textContent = k ? y(k) : ''; };
  addEventListener('hashchange', () => yaz(durum)); // dil değişince görünen durum mesajı da çevrilir
  f.addEventListener('submit', async e => {
    e.preventDefault(); if (surer) return;
    if (m.value.trim().length < 5) { yaz('kisa'); m.focus(); return; } // yalnız boşluktan oluşan mesaj gönderilmez
    surer = true; b.setAttribute('aria-disabled', 'true'); yaz(''); // disabled değil: klavye odağı yerinde kalsın
    try {
      const r = await fetch(f.dataset.uc, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(15000), body: JSON.stringify({ ...Object.fromEntries(new FormData(f)), oyun: 'puskul', dil: kok.lang }) });
      yaz(r.ok ? 'tamam' : r.status === 429 ? 'cok' : 'hata'); if (r.ok) f.reset();
    } catch (h) { yaz('olmadi'); }
    surer = false; b.removeAttribute('aria-disabled');
  });
})();
