// Dolmuş Dolsun bulut kaydı – Cloudflare Worker + D1 (ücretsiz katman)
// Hesap: cihaz ilk açılışta {id, gizli} alır; gizli yalnız cihazda durur, sunucuda SHA-256 özeti saklanır.
// Başka cihaza taşıma: 24 saat geçerli 8 karakterlik kod.
const KOD_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const KOD_SURE = 24 * 3600 * 1000;
const MAKS_KAYIT = 256 * 1024;
const MAKS_SKOR = 1000000;

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Authorization, Content-Type',
  'Access-Control-Max-Age': '86400',
};
const json = (v, status = 200) => new Response(JSON.stringify(v), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS } });
const hata = (status, mesaj) => json({ hata: mesaj }, status);

function rastgele(n, abc) {
  const b = crypto.getRandomValues(new Uint8Array(n));
  let s = '';
  for (const x of b) s += abc[x % abc.length];
  return s;
}
async function ozet(s) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(h)].map(x => x.toString(16).padStart(2, '0')).join('');
}
async function anahtarVer(db, id) {
  const gizli = rastgele(40, 'abcdefghijklmnopqrstuvwxyz0123456789');
  await db.prepare('INSERT INTO anahtar (ozet, id, olusturma) VALUES (?, ?, ?)').bind(await ozet(gizli), id, Date.now()).run();
  return { id, gizli };
}
async function kimlik(req, db) {
  const m = /^Bearer ([0-9a-f-]{36})\.([a-z0-9]{40})$/.exec(req.headers.get('Authorization') || '');
  if (!m) return null;
  const r = await db.prepare('SELECT id FROM anahtar WHERE ozet = ?').bind(await ozet(m[2])).first();
  return r && r.id === m[1] ? m[1] : null;
}
async function govde(req) {
  const txt = await req.text();
  if (txt.length > MAKS_KAYIT) throw new Error('büyük');
  return JSON.parse(txt || '{}');
}

// Takma ad süzgeci: source/game.html'deki badName ile aynı liste
const KOTU = ['orospu', 'siktir', 'sikerim', 'yarrak', 'amcik', 'pezevenk', 'gavat', 'kahpe', 'ibne', 'fuck', 'bitch', 'nigger', 'nigga', 'faggot', 'pussy', 'whore', 'hitler', 'porn'], KISA = ['sik', 'amk', 'aq', 'pic', 'got', 'mal', 'cunt', 'dick', 'cock', 'shit', 'rape', 'nazi', 'slut'];
const HARF = { ı: 'i', ç: 'c', ş: 's', ğ: 'g', ö: 'o', ü: 'u', 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', '@': 'a', $: 's' };
function kotuAd(v) {
  const t = v.toLocaleLowerCase('tr').replace(/[ıçşğöü0134578@$]/g, c => HARF[c]).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return KOTU.some(k => t.replace(/[^a-z]/g, '').includes(k)) || t.split(/[^a-z]+/).some(k => KISA.includes(k));
}
const OYUNLAR = ['dolmus', 'puskul', 'simit'], DESTEK_GUN = 200, DESTEK_SAKLA = 180 * 24 * 3600 * 1000; // günde en çok 200 mesaj, 180 gün saklanır
const BILDIRIM_SINIR = 3; // bu kadar ayrı hesap bildirince ad silinir
const HESAP_GUN = 200; // aynı ağdan günde en çok bu kadar yeni hesap (operatörün ortak adresindeki oyuncular için cömert)

// Hesap açma sınırı. Adres saklanmaz: gün + adresin SHA-256 özetinin yalnız ilk 3 baytı durur (tek bir adrese geri
// götürülemez, ertesi gün başka değer alır), satır bir gün sonra silinir. IPv6'da ağın ilk 64 biti sayılır.
// IPv6 yazımı tek biçime getirilir (:: açılır, baştaki sıfırlar atılır, küçük harf): aynı ağ hep aynı anahtarı verir.
function agOneki(ip) {
  const v4 = /^(?:::ffff:)?(\d+\.\d+\.\d+\.\d+)$/i.exec(ip);
  if (v4 || !ip.includes(':')) return v4 ? v4[1] : ip;
  const [bas, son] = ip.toLowerCase().split('%')[0].split('::'), a = bas ? bas.split(':') : [], b = son ? son.split(':') : [];
  const g = son === undefined ? a : [...a, ...Array(Math.max(0, 8 - a.length - b.length)).fill('0'), ...b];
  return g.slice(0, 4).map(x => x.replace(/^0+(?=.)/, '')).join(':');
}
// Yer, hesap açılmadan önce tek sorguda ayrılır (aynı anda gelen istekler sınırı aşamaz). true: yer var, false: sınır doldu.
// Tablo yoksa (şema henüz uygulanmadıysa) sınır uygulanmaz ki hesap açma bozulmasın; başka her hata yukarı çıkar.
// tur: sayacın adı ('' hesap açma, 'olcum', 'ozet'); her tür aynı ağ için ayrı anahtar alır, sinir: o türün günlük üst sınırı.
async function hesapYeriAyir(req, db, tur = '', sinir = HESAP_GUN) {
  const gun = Math.floor(Date.now() / 86400000), k = (await ozet(gun + '|' + tur + agOneki(req.headers.get('CF-Connecting-IP') || ''))).slice(0, 6);
  try {
    const [, yer] = await db.batch([
      db.prepare('DELETE FROM hesap_sinir WHERE gun < ?').bind(gun),
      db.prepare('INSERT INTO hesap_sinir (k, gun, n) VALUES (?1, ?2, 1) ON CONFLICT(k) DO UPDATE SET n = n + 1 WHERE n < ?3 RETURNING n').bind(k, gun, sinir),
    ]);
    return yer.results.length > 0;
  } catch (e) {
    if (!/no such table/i.test(String(e && e.message))) throw e;
    console.warn(JSON.stringify({ olay: 'hesap_sinir_tablosu_yok' }));
    return true;
  }
}

// ---- Ölçüm: kimliksiz toplam sayaçlar ----
// Kişi, cihaz ya da hesap başına satır yoktur; her istek var olan toplam satırını artırır. İstekten adres, tarayıcı bilgisi,
// hesap anahtarı okunmaz (hız sınırı dışında; o da yukarıdaki günlük kısa özet parçasıdır ve bu tablolara yazılmaz).
const OLCUM_GOVDE = 4096, OLCUM_GUN = 3000; // gövde baytı; aynı ağdan günlük gönderim sınırı
const PLATFORM = ['ios', 'android', 'web'];
const gunStr = t => new Date(t).toISOString().slice(0, 10);
const gunFark = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);
const sikistir = (v, alt, ust) => Math.max(alt, Math.min(ust, Math.round(v)));
function tamSayi(v) { if (typeof v !== 'number' || !Number.isFinite(v)) throw new Error('sayı değil'); return v; }
// { bölüm: adet }: bölüm 1..100 olmalı (değilse istek reddedilir), adet 0..200'e sıkıştırılır
function bolumSayac(v) {
  if (v === undefined) return {};
  if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error('nesne değil');
  const s = {};
  for (const [k, n] of Object.entries(v)) {
    if (!/^[1-9]\d{0,2}$/.test(k) || +k > 100) throw new Error('bölüm aralık dışı');
    s[+k] = sikistir(tamSayi(n), 0, 200);
  }
  return s;
}
// Doğrulanmış gövde ya da hata (çağıran 400 döner). Bilinmeyen alanlar hiç okunmaz, hiçbir yere yazılmaz.
function olcumOku(txt, simdi) {
  if (new TextEncoder().encode(txt).length > OLCUM_GOVDE) throw new Error('büyük');
  const b = JSON.parse(txt);
  if (!b || typeof b !== 'object' || b.v !== 1 || !PLATFORM.includes(b.p)) throw new Error('biçim');
  const bugun = gunStr(simdi);
  if (typeof b.ilk !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(b.ilk) || gunStr(Date.parse(b.ilk + 'T00:00:00Z')) !== b.ilk) throw new Error('tarih');
  // İstemci yerel günü yollar: saat dilimi için 1 gün pay. İleri tarih ve 400 günden eskisi kabul edilmez.
  const fark = gunFark(b.ilk, bugun);
  if (fark < -1 || fark > 401) throw new Error('tarih aralık dışı');
  const gun = tamSayi(b.gun);
  if (!Number.isInteger(gun) || gun < 0 || gun > 60 || Math.abs(gun - sikistir(fark, 0, 60)) > 1) throw new Error('gün tutmuyor');
  const max = tamSayi(b.max);
  if (max < 1) throw new Error('bölüm');
  return { p: b.p, ilk: b.ilk, gun, max: sikistir(max, 1, 100), aktif: b.aktif === 1 || b.aktif === true, kazan: bolumSayac(b.kazan), kayip: bolumSayac(b.kayip), odul: sikistir(tamSayi(b.odul === undefined ? 0 : b.odul), 0, 200) };
}
async function olcumYaz(db, o, simdi) {
  const bugun = gunStr(simdi), pzt = new Date(simdi); pzt.setUTCDate(pzt.getUTCDate() - (pzt.getUTCDay() + 6) % 7);
  const is = [];
  if (o.aktif) is.push(
    db.prepare('INSERT INTO olcum_gun (ilk, gun, p, n) VALUES (?1, ?2, ?3, 1) ON CONFLICT(ilk, gun, p) DO UPDATE SET n = n + 1').bind(o.ilk, o.gun, o.p),
    db.prepare('INSERT INTO olcum_max (hafta, bolum, p, n) VALUES (?1, ?2, ?3, 1) ON CONFLICT(hafta, bolum, p) DO UPDATE SET n = n + 1').bind(gunStr(pzt), o.max, o.p));
  if (o.aktif || o.odul) is.push(db.prepare('INSERT INTO olcum_takvim (gun, p, aktif, odul) VALUES (?1, ?2, ?3, ?4) ON CONFLICT(gun, p) DO UPDATE SET aktif = aktif + ?3, odul = odul + ?4').bind(bugun, o.p, o.aktif ? 1 : 0, o.odul));
  for (const b of new Set([...Object.keys(o.kazan), ...Object.keys(o.kayip)])) {
    const k = o.kazan[b] || 0, y = o.kayip[b] || 0;
    if (k || y) is.push(db.prepare('INSERT INTO olcum_bolum (bolum, p, kazan, kayip) VALUES (?1, ?2, ?3, ?4) ON CONFLICT(bolum, p) DO UPDATE SET kazan = kazan + ?3, kayip = kayip + ?4').bind(+b, o.p, k, y));
  }
  if (is.length) await db.batch(is);
}
// Yalnız toplamlar: kohort başına geri dönüş, bölüm başına kayıp oranı, günlük ödüllü reklam, en yüksek bölüm dağılımı
async function olcumOzet(db, simdi) {
  const bugun = gunStr(simdi), oran = (a, b) => b > 0 ? Math.round(a / b * 1000) / 1000 : null;
  const G = [1, 3, 7, 30];
  const [g, b, t, m] = await db.batch([
    db.prepare(`SELECT ilk, SUM(CASE WHEN gun = 0 THEN n ELSE 0 END) yeni, ${G.map(k => `SUM(CASE WHEN gun = ${k} THEN n ELSE 0 END) g${k}`).join(', ')} FROM olcum_gun GROUP BY ilk ORDER BY ilk DESC LIMIT 60`),
    db.prepare('SELECT bolum, SUM(kazan) kazan, SUM(kayip) kayip FROM olcum_bolum GROUP BY bolum ORDER BY bolum'),
    db.prepare('SELECT gun, SUM(aktif) aktif, SUM(odul) odul FROM olcum_takvim GROUP BY gun ORDER BY gun DESC LIMIT 60'),
    db.prepare('SELECT hafta, bolum, SUM(n) n FROM olcum_max WHERE hafta >= ?1 GROUP BY hafta, bolum ORDER BY hafta DESC, bolum').bind(gunStr(simdi - 21 * 864e5)),
  ]);
  return {
    // oranN: ilk günü `ilk` olanların kaçta kaçı N. günde yine oynadı; o gün henüz bitmediyse ya da kohort boşsa null
    donus: g.results.map(r => ({ ilk: r.ilk, yeni: r.yeni, ...Object.fromEntries(G.flatMap(k => [['g' + k, r['g' + k]], ['oran' + k, gunFark(r.ilk, bugun) > k ? oran(r['g' + k], r.yeni) : null]])) })),
    bolum: b.results.map(r => ({ ...r, kayipOran: oran(r.kayip, r.kazan + r.kayip) })),
    gunluk: t.results.map(r => ({ ...r, kisiBasiOdul: oran(r.odul, r.aktif) })),
    max: m.results,
  };
}

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    const db = env.DB, yol = new URL(req.url).pathname.replace(/\/+$/, '');
    try {
      if (yol === '' || yol === '/v1') return json({ ad: 'dolmus-bulut', surum: 1 });

      if (yol === '/v1/hesap' && req.method === 'POST') {
        await db.prepare('DELETE FROM destek WHERE t < ?').bind(Date.now() - DESTEK_SAKLA).run(); // form boş kalsa da süresi dolan mesaj silinsin
        if (!await hesapYeriAyir(req, db)) return hata(429, 'bugün bu ağdan çok hesap açıldı');
        return json(await anahtarVer(db, crypto.randomUUID()));
      }

      if (yol === '/v1/skorlar' && req.method === 'GET') {
        // Adını yazmamış hesaplar ('Oyuncu'; çoğu otomatik deneme) oyunda zaten gösterilmez: 200'lük yeri adlı oyunculardan almasınlar
        const { results } = await db.prepare("SELECT id, n, s, lv FROM skor WHERE n <> 'Oyuncu' ORDER BY s DESC LIMIT 200").all();
        return json(results);
      }

      if (yol === '/v1/kod/kullan' && req.method === 'POST') {
        const b = await govde(req);
        const kod = String(b.kod || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
        if (kod.length !== 8) return hata(400, 'kod 8 karakter olmalı');
        const r = await db.prepare('SELECT id, bitis FROM kod WHERE kod = ?').bind(kod).first();
        if (!r || r.bitis < Date.now()) return hata(404, 'kod bulunamadı ya da süresi doldu');
        // Kod tek kullanımlık; yeni cihaz aynı hesaba kendi anahtarıyla bağlanır, eski cihaz çalışmaya devam eder
        await db.prepare('DELETE FROM kod WHERE kod = ?').bind(kod).run();
        return json(await anahtarVer(db, r.id));
      }

      // Destek formu: hesap istemez, yalnız yazılır (okuma ucu yok). `web` gizli tuzak alandır, bot doldurur.
      if (yol === '/v1/destek' && req.method === 'POST') {
        const b = await govde(req), al = (v, n) => String(v || '').replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').trim().slice(0, n);
        if (b.web) return json({ tamam: true });
        const mesaj = al(b.mesaj, 1000), t = Date.now();
        if (!OYUNLAR.includes(b.oyun) || mesaj.length < 5) return hata(400, 'mesaj eksik');
        if ((await db.prepare('SELECT COUNT(*) c FROM destek WHERE t > ?').bind(t - 24 * 3600 * 1000).first()).c >= DESTEK_GUN) return hata(429, 'bugün çok mesaj geldi');
        await db.prepare('INSERT INTO destek (t, oyun, mesaj, iletisim, dil) VALUES (?, ?, ?, ?, ?)').bind(t, b.oyun, mesaj, al(b.iletisim, 100), b.dil === 'en' ? 'en' : 'tr').run();
        return json({ tamam: true });
      }

      // Ölçüm: hesapsız; Authorization başlığı okunmaz, gövdedeki bilinmeyen alanlar saklanmaz
      if (yol === '/v1/olcum' && req.method === 'POST') {
        if (+req.headers.get('Content-Length') > OLCUM_GOVDE) return hata(400, 'gövde büyük');
        if (!await hesapYeriAyir(req, db, 'olcum', OLCUM_GUN)) return hata(429, 'bugün bu ağdan çok gönderim geldi');
        const simdi = Date.now(), o = olcumOku(await req.text(), simdi);
        await olcumYaz(db, o, simdi);
        return json({ tamam: true });
      }
      // Özet yalnız stüdyo içindir (oyuncu sayısı, reklam adedi): OLCUM_ANAHTAR secret'ı yoksa ya da tutmuyorsa uç yok sayılır
      if (yol === '/v1/olcum/ozet' && req.method === 'GET') {
        if (!env.OLCUM_ANAHTAR || req.headers.get('Authorization') !== 'Bearer ' + env.OLCUM_ANAHTAR) return hata(404, 'yok');
        const r = json(await olcumOzet(db, Date.now()));
        r.headers.set('Cache-Control', 'no-store');
        return r;
      }

      const id = await kimlik(req, db);
      if (!id) return hata(401, 'giriş gerekli');

      if (yol === '/v1/kayit') {
        if (req.method === 'GET') {
          const r = await db.prepare('SELECT t, d FROM kayit WHERE id = ?').bind(id).first();
          return json(r ? { t: r.t, d: JSON.parse(r.d) } : null);
        }
        if (req.method === 'PUT') {
          const b = await govde(req);
          const t = Math.round(+b.t || 0);
          if (!t || !b.d || typeof b.d !== 'object' || Array.isArray(b.d)) return hata(400, 'geçersiz kayıt');
          for (const [k, v] of Object.entries(b.d)) if (typeof k !== 'string' || typeof v !== 'string') return hata(400, 'geçersiz kayıt');
          // Yalnız daha yeni kayıt eskisinin üstüne yazar
          await db.prepare('INSERT INTO kayit (id, t, d, guncelleme) VALUES (?1, ?2, ?3, ?4) ON CONFLICT(id) DO UPDATE SET t = ?2, d = ?3, guncelleme = ?4 WHERE excluded.t >= kayit.t')
            .bind(id, t, JSON.stringify(b.d), Date.now()).run();
          return json({ tamam: true });
        }
      }

      if (yol === '/v1/skor' && req.method === 'PUT') {
        const b = await govde(req);
        let n = String(b.n || 'Oyuncu').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 16) || 'Oyuncu';
        if (n !== 'Oyuncu' && (kotuAd(n) || (await db.prepare('SELECT COUNT(*) c FROM bildirim WHERE id = ?').bind(id).first()).c >= BILDIRIM_SINIR)) n = 'Oyuncu';
        const s = Math.max(0, Math.min(MAKS_SKOR, Math.round(+b.s || 0)));
        const lv = Math.max(1, Math.min(10000, Math.round(+b.lv || 1)));
        await db.prepare('INSERT INTO skor (id, n, s, lv, t) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT(id) DO UPDATE SET n = ?2, s = ?3, lv = ?4, t = ?5')
          .bind(id, n, s, lv, Date.now()).run();
        return json({ tamam: true });
      }

      // Uygunsuz adı bildir: aynı hesap bir kez sayılır
      if (yol === '/v1/bildir' && req.method === 'POST') {
        const hedef = String((await govde(req)).id || '');
        if (!/^[0-9a-f-]{36}$/.test(hedef) || hedef === id) return hata(400, 'geçersiz oyuncu');
        if (!await db.prepare('SELECT 1 FROM skor WHERE id = ?').bind(hedef).first()) return hata(404, 'oyuncu yok');
        await db.prepare('INSERT OR IGNORE INTO bildirim (id, kim, t) VALUES (?, ?, ?)').bind(hedef, id, Date.now()).run();
        const { c } = await db.prepare('SELECT COUNT(*) c FROM bildirim WHERE id = ?').bind(hedef).first();
        if (c >= BILDIRIM_SINIR) await db.prepare("UPDATE skor SET n = 'Oyuncu' WHERE id = ?").bind(hedef).run();
        return json({ tamam: true });
      }

      // Hesabı ve tüm verisini sil (bu hesaba bağlı tüm cihazlar için)
      if (yol === '/v1/hesap' && req.method === 'DELETE') {
        await db.batch([...['kayit', 'skor', 'kod', 'anahtar', 'bildirim'].map(t => db.prepare(`DELETE FROM ${t} WHERE id = ?`).bind(id)), db.prepare('DELETE FROM bildirim WHERE kim = ?').bind(id)]);
        return json({ tamam: true });
      }

      if (yol === '/v1/kod' && req.method === 'POST') {
        await db.prepare('DELETE FROM kod WHERE id = ? OR bitis < ?').bind(id, Date.now()).run();
        const kod = rastgele(8, KOD_ABC), bitis = Date.now() + KOD_SURE;
        await db.prepare('INSERT INTO kod (kod, id, bitis) VALUES (?, ?, ?)').bind(kod, id, bitis).run();
        return json({ kod, bitis });
      }

      return hata(404, 'yok');
    } catch (e) {
      return hata(400, 'istek okunamadı');
    }
  },
};
