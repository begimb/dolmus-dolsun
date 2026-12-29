// Meydan okuma: tek başına (ortalama oyuncu ve sıralamayla kıyas) ya da rakibe karşı (denk rakip seçilir, ikisi aynı tahtayı oynar).
// Ekrandan bağımsız kurallar ve sunucu bağı. Aynı dosya Püskül'de (oyunlar/kilim) ve Simit Fırını'nda (www) durur; Dolmuş Dolsun'daki SAF.mo* ile aynı kurallar.
// Tahta numarası (b): gün tahtası YYYYAAGG, bilgisayar rakibin tahtası BOT_TAHTA + sayaç. Sunucu: dolmus-dolsun/bulut/worker.js /v1/meydan
(function (root) {
  const MO = { MAKS: 1000, GERCEK: 20, BOT_TAHTA: 50000000, TEK: 30, RAKIP: 40, RAKIP_GUN: 5, GUN: 7 };
  const gunNo = d => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  const tarih = no => { const d = new Date(Math.floor(no / 10000), Math.floor(no / 100) % 100 - 1, no % 100); return Number.isInteger(no) && gunNo(d) === no ? d : null; };
  const rng = t => { let a = t | 0; return () => { a = (a + 0x6D2B79F5) | 0; let v = Math.imul(a ^ a >>> 15, 1 | a); v = v + Math.imul(v ^ v >>> 7, 61 | v) ^ v; return ((v ^ v >>> 14) >>> 0) / 4294967296; }; };
  const nesne = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}, tam = v => Number.isInteger(v) && v >= 0 ? v : 0;
  // Puan 200-1000: yıldız (200'er), hiz 0-1 (en çok 300), bonus 0-1 (en çok 100). hiz ve bonusun ne olduğunu oyun belirler
  const oran = v => Math.max(0, Math.min(1, +v || 0)), puan = ({ yildiz, hiz, bonus }) => Math.max(1, Math.min(3, Math.floor(+yildiz) || 1)) * 200 + Math.round(300 * oran(hiz)) + Math.round(100 * oran(bonus));
  // sunucu { say, ort, sira }: yeterli gerçek oyuncu yoksa ya da cevap bozuksa model { ort, ss } ile tahmin; ekranda "tahmini" yazılır, sira 0 = sıra gösterilmez
  function kiyas(p, sunucu, model) {
    const s = nesne(sunucu), say = tam(s.say);
    if (say >= MO.GERCEK && Number.isFinite(s.ort) && Number.isInteger(s.sira) && s.sira >= 1 && s.sira <= say) return { tahmini: false, ort: Math.round(s.ort), say, sira: s.sira, yuzde: Math.ceil(s.sira / say * 100), ustte: p > s.ort };
    const { ort, ss } = model, z = (p - ort) / ss / Math.SQRT2, t = 1 / (1 + 0.3275911 * Math.abs(z));
    const erf = (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z)) * Math.sign(z);
    return { tahmini: true, ort, say, sira: 0, yuzde: Math.max(1, Math.min(99, Math.round((1 - erf) * 50))), ustte: p > ort };
  }
  // Bilgisayar rakip: oyuncunun bölümüne yakın, puanı modelden; her zaman bot diye işaretli
  function bot(tohum, lv, adlar, model) {
    const r = rng((tohum >>> 0) * 131 + 4409), n = adlar[Math.floor(r() * adlar.length)], l = Math.max(1, Math.round(lv + (r() - .5) * 12));
    return { n, lv: l, p: Math.max(200, Math.min(MO.MAKS, Math.round(model.ort + (r() + r() + r() - 1.5) * model.ss * 1.1))), b: MO.BOT_TAHTA + (tohum >>> 0) % 1000000, bot: true };
  }
  // Sunucunun seçtiği rakip güvensiz girdidir: yalnız beklenen alanlar ve son GUN günün tahtası (+1: yerel gün UTC'den ileride olabilir)
  function rakipSuz(v, bugun) {
    v = nesne(v); if (!Number.isInteger(v.p) || v.p < 0 || v.p > MO.MAKS) return null;
    const g = tarih(v.gun), bg = tarih(bugun); if (!g || !bg) return null; const fark = Math.round((bg - g) / 864e5); if (fark < -1 || fark > MO.GUN + 1) return null;
    return { n: String(v.n || '').replace(/<[^>]*>/g, '').replace(/[\u0000-\u001f<>&"']/g, '').trim().slice(0, 16) || 'Oyuncu', lv: Math.max(1, Math.min(10000, Math.round(+v.lv) || 1)), p: v.p, b: v.gun, bot: false };
  }
  const sonuc = (ben, rakip) => ben == null || ben < rakip ? 'kaybetti' : ben === rakip ? 'berabere' : 'kazandi'; // ben null: bölüm geçilemedi
  // Oynanan tahta bir daha rakip olarak gelmez. Bilgisayar tahtaları tekrar etmediği için tutulmaz (gerçekleri listeden iterdi)
  const OYN = 10, tahtaEkle = (oyn, b) => b >= MO.BOT_TAHTA ? oyn : oyn.filter(x => x !== b).concat(b).slice(-OYN);
  // Tahta görüldüğü anda (oyun başlarken) çağrılır: yarım bırakıp öğrenilen tahtada maç yapılamasın
  const basla = (kayit, b) => { const k = temiz(kayit); k.oyn = tahtaEkle(k.oyn, b); return k; };
  // Kayıt: g/m galibiyet-mağlubiyet, oyn son oynanan tahtalar, tek günün en iyi puanı, od günlük ödül sayacı, bot bilgisayar rakip sayacı
  function temiz(k) {
    const o = nesne(k), t = nesne(o.tek), d = nesne(o.od);
    return { g: tam(o.g), m: tam(o.m), oyn: (Array.isArray(o.oyn) ? o.oyn : []).filter(v => Number.isInteger(v) && v > 0).slice(-OYN), tek: Number.isInteger(t.gun) && Number.isInteger(t.p) ? { gun: t.gun, p: t.p } : null, od: Number.isInteger(d.gun) && Number.isInteger(d.n) && d.n >= 0 ? { gun: d.gun, n: d.n } : { gun: 0, n: 0 }, bot: tam(o.bot) };
  }
  // tur 'tek': gun = tahtanın günü (gece yarısını geçen tur eski güne yazılır), günde bir ödül, en iyi puan kalır. 'rakip': galibiyet ödülü günde RAKIP_GUN kez
  function isle(kayit, { tur, gun, b, p, sonuc }) {
    const k = temiz(kayit); let odul = 0; k.oyn = tahtaEkle(k.oyn, b);
    if (tur === 'tek') { if (!k.tek || k.tek.gun !== gun) { k.tek = { gun, p }; odul = MO.TEK; } else k.tek.p = Math.max(k.tek.p, p); }
    else if (sonuc === 'kazandi') { k.g++; if (k.od.gun !== gun) k.od = { gun, n: 0 }; if (k.od.n < MO.RAKIP_GUN) { k.od.n++; odul = MO.RAKIP; } }
    else if (sonuc === 'kaybetti') k.m++;
    return { kayit: k, odul };
  }
  // Sunucu bağı. Hesap (rastgele numara ve gizli anahtar) yalnız oyuncu meydana ilk girince açılır. Her çağrı en çok 4 sn; ağ ya da sunucu yoksa null
  const UC = 'https://dolmus-bulut.nivo-web.workers.dev/v1';
  function ag(oyun, acik) {
    const KEY = 'meydan_hesap_' + oyun, oku = () => { try { const h = JSON.parse(localStorage.getItem(KEY)); return h && h.id && h.gizli ? h : null; } catch (e) { return null; } };
    const iste = async (yol, method, body, h) => {
      const c = new AbortController(), t = setTimeout(() => c.abort(), 4000);
      try { const r = await fetch(UC + yol, { method, credentials: 'omit', referrerPolicy: 'no-referrer', signal: c.signal, headers: { 'Content-Type': 'application/json', ...(h ? { Authorization: 'Bearer ' + h.id + '.' + h.gizli } : {}) }, body: body && JSON.stringify(body) }); return { st: r.status, j: r.ok ? await r.json() : null }; }
      catch (e) { return { st: 0, j: null }; } finally { clearTimeout(t); }
    };
    let acan = null; const ac = () => acan = acan || iste('/hesap', 'POST').then(({ j }) => { acan = null; if (!j || !j.id || !j.gizli) return null; const h = { id: j.id, gizli: j.gizli }; try { localStorage.setItem(KEY, JSON.stringify(h)); } catch (e) {} return h; });
    const cagir = async (yol, method, body) => { if (!acik) return null; const h = oku() || await ac(); if (!h) return null; const r = await iste(yol, method, body, h); if (r.st === 401) try { localStorage.removeItem(KEY); } catch (e) {} return r.j; };
    return {
      yaz: (gun, p, lv, n) => gun >= MO.BOT_TAHTA ? Promise.resolve(null) : cagir('/meydan', 'PUT', { oyun, gun, p, lv, n }),
      rakip: (lv, haric) => cagir('/meydan/rakip', 'POST', { oyun, lv, haric }),
      var: () => !!oku(),
      // Puan kaydını sil: hesap ve bütün puanları sunucudan gider
      sil: async () => { const h = oku(); if (!h) return true; const r = await iste('/hesap', 'DELETE', null, h); if (!r.j && r.st !== 401) return false; try { localStorage.removeItem(KEY); } catch (e) {} return true; }
    };
  }
  const api = { MO, gunNo, tarih, puan, kiyas, bot, rakipSuz, sonuc, temiz, basla, isle, ag };
  if (typeof module !== 'undefined') module.exports = api; else root.Meydan = api;
})(this);
