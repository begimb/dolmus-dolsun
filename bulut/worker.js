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
// Meydan okuma: gün tahtası başına hesap başına en iyi puan (meydan) + 20 puanlık dilim özeti (meydan_ozet: ortalama ve sıra tüm satırlar okunmadan çıkar)
const MEYDAN_MAKS = 1000, MEYDAN_KOVA = 20, MEYDAN_RAKIP_GUN = 7, MEYDAN_SAKLA = 30, GUN_MS = 24 * 3600 * 1000;
const gunNo = t => { const d = new Date(t); return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); };
// Oyuncunun yerel günü UTC'den bir gün ileride ya da geride olabilir; rakibin tahtası en çok 7 gün eski
const meydanGun = g => Number.isInteger(g) && g >= gunNo(Date.now() - (MEYDAN_RAKIP_GUN + 1) * GUN_MS) && g <= gunNo(Date.now() + GUN_MS) && gunNo(Date.UTC(Math.floor(g / 10000), Math.floor(g / 100) % 100 - 1, g % 100)) === g;
async function meydanOzet(db, oyun, gun, id) {
  const [{ results }, ben] = await Promise.all([db.prepare('SELECT kova, n, toplam FROM meydan_ozet WHERE oyun = ? AND gun = ? AND n > 0').bind(oyun, gun).all(), db.prepare('SELECT p FROM meydan WHERE oyun = ? AND gun = ? AND id = ?').bind(oyun, gun, id).first()]);
  const say = results.reduce((a, r) => a + r.n, 0), ort = say ? Math.round(results.reduce((a, r) => a + r.toplam, 0) / say) : 0;
  if (!ben) return { say, ort, sira: 0, p: null };
  const kova = Math.floor(ben.p / MEYDAN_KOVA);
  const { c } = await db.prepare('SELECT COUNT(*) c FROM meydan WHERE oyun = ? AND gun = ? AND p > ? AND p < ?').bind(oyun, gun, ben.p, (kova + 1) * MEYDAN_KOVA).first();
  return { say, ort, sira: 1 + c + results.reduce((a, r) => a + (r.kova > kova ? r.n : 0), 0), p: ben.p };
}
async function adTemiz(db, id, ham) {
  const n = String(ham || 'Oyuncu').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 16) || 'Oyuncu';
  return n !== 'Oyuncu' && (kotuAd(n) || (await db.prepare('SELECT COUNT(*) c FROM bildirim WHERE id = ?').bind(id).first()).c >= BILDIRIM_SINIR) ? 'Oyuncu' : n;
}
const OYUNLAR = ['dolmus', 'puskul', 'simit'], DESTEK_GUN = 200, DESTEK_SAKLA = 180 * 24 * 3600 * 1000; // günde en çok 200 mesaj, 180 gün saklanır
const BILDIRIM_SINIR = 3; // bu kadar ayrı hesap bildirince ad silinir
// Ölçüm anahtarları: a0-a90 ilk günden beri geçen gün, k/x + bölüm kazanma/kayıp (g: günün tepsisi, s: sonsuz; Dolmuş Dolsun'da xs = hata sayacı: betik hatası sayısı, içerik yok), d0-d4 oturum süresi aralığı, pay paylaşma, od ödüllü reklam
const OLCUM_ANAHTAR = /^(a([0-9]|[1-8][0-9]|90)|[kx]([1-9][0-9]{0,2}|g|s)|d[0-4]|pay|od)$/, OLCUM_ISTEK = 12, OLCUM_GUN = 40000; // günlük yazma sınırı: ölçüm, bulut kaydının ücretsiz payını tüketmesin
const HESAP_GUN = 200; // aynı ağdan günde en çok bu kadar yeni hesap (operatörün ortak adresindeki oyuncular için cömert)

const OLCUM_AG = 4000; // aynı ağdan günde en çok bu kadar ölçüm yazması: tek bir istemci üç oyunun ortak günlük payını (OLCUM_GUN) dolduramaz

// Hesap açma ve ölçüm sınırı. Adres saklanmaz: gün + adresin SHA-256 özetinin yalnız ilk 3 baytı durur (tek bir adrese geri
// götürülemez, ertesi gün başka değer alır), satır bir gün sonra silinir. IPv6'da ağın ilk 64 biti sayılır.
// IPv6 yazımı tek biçime getirilir (:: açılır, baştaki sıfırlar atılır, küçük harf): aynı ağ hep aynı anahtarı verir.
function agOneki(ip) {
  const v4 = /^(?:::ffff:)?(\d+\.\d+\.\d+\.\d+)$/i.exec(ip);
  if (v4 || !ip.includes(':')) return v4 ? v4[1] : ip;
  const [bas, son] = ip.toLowerCase().split('%')[0].split('::'), a = bas ? bas.split(':') : [], b = son ? son.split(':') : [];
  const g = son === undefined ? a : [...a, ...Array(Math.max(0, 8 - a.length - b.length)).fill('0'), ...b];
  return g.slice(0, 4).map(x => x.replace(/^0+(?=.)/, '')).join(':');
}
// tur: sayacın ön eki (hesap: '', ölçüm: 'o'); adet: bu isteğin harcadığı yer. Yer, iş yapılmadan önce tek sorguda ayrılır (aynı anda gelen istekler sınırı aşamaz). true: yer var, false: sınır doldu.
// Tablo yoksa (şema henüz uygulanmadıysa) sınır uygulanmaz ki hesap açma bozulmasın; başka her hata yukarı çıkar.
async function yerAyir(req, db, tur, adet, sinir) {
  const gun = Math.floor(Date.now() / 86400000), k = tur + (await ozet(gun + '|' + agOneki(req.headers.get('CF-Connecting-IP') || ''))).slice(0, 6);
  try {
    const [, yer] = await db.batch([
      db.prepare('DELETE FROM hesap_sinir WHERE gun < ?').bind(gun),
      db.prepare('INSERT INTO hesap_sinir (k, gun, n) VALUES (?1, ?2, ?4) ON CONFLICT(k) DO UPDATE SET n = n + ?4 WHERE n < ?3 RETURNING n').bind(k, gun, sinir, adet),
    ]);
    return yer.results.length > 0;
  } catch (e) {
    if (!/no such table/i.test(String(e && e.message))) throw e;
    console.warn(JSON.stringify({ olay: 'hesap_sinir_tablosu_yok' }));
    return true;
  }
}

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    const db = env.DB, yol = new URL(req.url).pathname.replace(/\/+$/, '');
    try {
      if (yol === '' || yol === '/v1') return json({ ad: 'dolmus-bulut', surum: 1 });

      if (yol === '/v1/hesap' && req.method === 'POST') {
        await db.prepare('DELETE FROM destek WHERE t < ?').bind(Date.now() - DESTEK_SAKLA).run(); // form boş kalsa da süresi dolan mesaj silinsin
        if (!await yerAyir(req, db, '', 1, HESAP_GUN)) return hata(429, 'bugün bu ağdan çok hesap açıldı');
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

      // Kimliksiz ölçüm: hesap ya da cihaz bilgisi okunmaz, adres saklanmaz (yerAyir); yalnız günlük toplam artar
      if (yol === '/v1/olcum' && req.method === 'POST') {
        const b = await govde(req), k = +b.k, o = b.o && typeof b.o === 'object' && !Array.isArray(b.o) ? Object.entries(b.o) : [], d = new Date(), gun = d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
        if (!OYUNLAR.includes(b.oyun) || !o.length || o.length > OLCUM_ISTEK || !o.every(([a, n]) => OLCUM_ANAHTAR.test(a) && Number.isInteger(n) && n > 0 && n <= 50) || !(Number.isInteger(k) && k >= 20261201 && k <= gun + 8900)) return hata(400, 'geçersiz ölçüm');
        if (!await yerAyir(req, db, 'o', o.length, OLCUM_AG)) return hata(429, 'bugün bu ağdan çok ölçüm geldi');
        const yer = await db.prepare("INSERT INTO olcum (gun, oyun, olay, kohort, n) VALUES (?1, '', 'yazma', 0, ?2) ON CONFLICT DO UPDATE SET n = n + ?2 WHERE n < ?3 RETURNING n").bind(gun, o.length, OLCUM_GUN).first();
        if (!yer) return hata(429, 'bugünlük doldu');
        await db.batch(o.map(([a, n]) => db.prepare('INSERT INTO olcum (gun, oyun, olay, kohort, n) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT DO UPDATE SET n = n + ?5').bind(gun, b.oyun, a, a[0] === 'a' ? k : 0, n)));
        return json({ tamam: true });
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
        const n = await adTemiz(db, id, b.n);
        const s = Math.max(0, Math.min(MAKS_SKOR, Math.round(+b.s || 0)));
        const lv = Math.max(1, Math.min(10000, Math.round(+b.lv || 1)));
        await db.prepare('INSERT INTO skor (id, n, s, lv, t) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT(id) DO UPDATE SET n = ?2, s = ?3, lv = ?4, t = ?5')
          .bind(id, n, s, lv, Date.now()).run();
        return json({ tamam: true });
      }

      // Meydan okuma puanı: yalnız daha yüksek puan yazılır; özet aynı işlemde güncellenir (eski dilimden düş, yeni dilime ekle).
      // D1 sayıyı ondalıklı bağlar: dilim hesabında CAST olmadan 610 / 20 = 30,5 çıkar
      if (yol === '/v1/meydan' && req.method === 'PUT') {
        const b = await govde(req), p = b.p, gun = b.gun;
        if (!OYUNLAR.includes(b.oyun) || !meydanGun(gun) || !Number.isInteger(p) || p < 0 || p > MEYDAN_MAKS) return hata(400, 'geçersiz puan');
        const n = await adTemiz(db, id, b.n), lv = Math.max(1, Math.min(10000, Math.round(+b.lv || 1))), eski = gunNo(Date.now() - MEYDAN_SAKLA * GUN_MS);
        const benim = 'FROM meydan WHERE oyun = ?1 AND gun = ?2 AND id = ?3';
        await db.batch([
          db.prepare(`UPDATE meydan_ozet SET n = n - 1, toplam = toplam - (SELECT p ${benim}) WHERE oyun = ?1 AND gun = ?2 AND kova = (SELECT p / ${MEYDAN_KOVA} ${benim}) AND EXISTS (SELECT 1 ${benim} AND p < ?4)`).bind(b.oyun, gun, id, p),
          db.prepare(`INSERT INTO meydan_ozet (oyun, gun, kova, n, toplam) SELECT ?1, ?2, CAST(?4 AS INTEGER) / ${MEYDAN_KOVA}, 1, ?4 WHERE NOT EXISTS (SELECT 1 ${benim} AND p >= ?4) ON CONFLICT DO UPDATE SET n = n + 1, toplam = toplam + ?4`).bind(b.oyun, gun, id, p),
          db.prepare('INSERT INTO meydan (oyun, gun, id, p, lv, n, t) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7) ON CONFLICT DO UPDATE SET p = MAX(p, ?4), lv = ?5, n = ?6, t = ?7').bind(b.oyun, gun, id, p, lv, n, Date.now()),
          db.prepare('DELETE FROM meydan WHERE oyun = ? AND gun < ?').bind(b.oyun, eski),
          db.prepare('DELETE FROM meydan_ozet WHERE oyun = ? AND gun < ?').bind(b.oyun, eski),
        ]);
        return json(await meydanOzet(db, b.oyun, gun, id));
      }
      if (yol === '/v1/meydan' && req.method === 'GET') {
        const q = new URL(req.url).searchParams, gun = +q.get('gun');
        if (!OYUNLAR.includes(q.get('oyun')) || !meydanGun(gun)) return hata(400, 'geçersiz tahta');
        return json(await meydanOzet(db, q.get('oyun'), gun, id));
      }
      // Rakip seç: son 7 günün tahtalarından, bölümü oyuncuya en yakın başka bir oyuncunun puanı; eşit yakınlar arasından rastgele.
      // Hesap no dönmez. haric: oyuncunun zaten oynadığı tahtalar. Gün başına iki yandan en yakın 6 satır okunur (meydan_lv dizini): istek en çok ~110 satır
      if (yol === '/v1/meydan/rakip' && req.method === 'POST') {
        const b = await govde(req);
        if (!OYUNLAR.includes(b.oyun)) return hata(400, 'geçersiz oyun');
        const lv = Math.max(1, Math.min(10000, Math.round(+b.lv || 1))), haric = (Array.isArray(b.haric) ? b.haric : []).slice(0, 12), gunler = [];
        for (let i = -1; i <= MEYDAN_RAKIP_GUN; i++) { const g = gunNo(Date.now() - i * GUN_MS); if (!haric.includes(g)) gunler.push(g); }
        if (!gunler.length) return json(null);
        const aday = (await db.batch(gunler.flatMap(g => [['>=', ''], ['<', ' DESC']].map(([k, y]) => db.prepare(`SELECT id, n, lv, p, gun FROM meydan WHERE oyun = ? AND gun = ? AND lv ${k} ? ORDER BY lv${y} LIMIT 6`).bind(b.oyun, g, lv))))).flatMap(r => r.results).filter(r => r.id !== id);
        if (!aday.length) return json(null);
        const en = Math.min(...aday.map(r => Math.abs(r.lv - lv))), yakin = aday.filter(r => Math.abs(r.lv - lv) <= en + 2), { id: _, ...sec } = yakin[crypto.getRandomValues(new Uint32Array(1))[0] % yakin.length];
        return json(sec);
      }

      // Uygunsuz adı bildir: aynı hesap bir kez sayılır
      if (yol === '/v1/bildir' && req.method === 'POST') {
        const hedef = String((await govde(req)).id || '');
        if (!/^[0-9a-f-]{36}$/.test(hedef) || hedef === id) return hata(400, 'geçersiz oyuncu');
        if (!await db.prepare('SELECT 1 FROM skor WHERE id = ?').bind(hedef).first()) return hata(404, 'oyuncu yok');
        await db.prepare('INSERT OR IGNORE INTO bildirim (id, kim, t) VALUES (?, ?, ?)').bind(hedef, id, Date.now()).run();
        const { c } = await db.prepare('SELECT COUNT(*) c FROM bildirim WHERE id = ?').bind(hedef).first();
        if (c >= BILDIRIM_SINIR) await db.batch(['skor', 'meydan'].map(t => db.prepare(`UPDATE ${t} SET n = 'Oyuncu' WHERE id = ?`).bind(hedef)));
        return json({ tamam: true });
      }

      // Hesabı ve tüm verisini sil (bu hesaba bağlı tüm cihazlar için)
      if (yol === '/v1/hesap' && req.method === 'DELETE') {
        await db.batch([db.prepare(`UPDATE meydan_ozet SET n = n - 1, toplam = toplam - m.p FROM (SELECT oyun, gun, p FROM meydan WHERE id = ?) m WHERE meydan_ozet.oyun = m.oyun AND meydan_ozet.gun = m.gun AND meydan_ozet.kova = m.p / ${MEYDAN_KOVA}`).bind(id),
          ...['kayit', 'skor', 'kod', 'anahtar', 'bildirim', 'meydan'].map(t => db.prepare(`DELETE FROM ${t} WHERE id = ?`).bind(id)), db.prepare('DELETE FROM bildirim WHERE kim = ?').bind(id)]);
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
