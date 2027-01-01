// Bulut kaydı sunucusu (bulut/worker.js) testleri. Miniflare yüklüyse çalışır:
//   npm i --no-save miniflare@4 && node --test test/bulut.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

let Miniflare = null;
try { ({ Miniflare } = require('miniflare')); } catch (e) {}

test('bulut: hesap, kayıt, skor, cihaz taşıma kodu', { skip: !Miniflare && 'miniflare yüklü değil' }, async () => {
  const mf = new Miniflare({
    modules: true,
    scriptPath: path.join(__dirname, '../bulut/worker.js'),
    d1Databases: { DB: 'test-db' },
  });
  try {
    const db = await mf.getD1Database('DB');
    for (const q of fs.readFileSync(path.join(__dirname, '../bulut/schema.sql'), 'utf8').replace(/--.*$/gm, '').split(';').map(s => s.trim()).filter(Boolean)) await db.prepare(q).run();
    const U = 'http://x/v1';
    const call = async (yol, { method = 'GET', auth, body } = {}) => {
      const r = await mf.dispatchFetch(U + yol, { method, headers: { ...(auth ? { Authorization: 'Bearer ' + auth.id + '.' + auth.gizli } : {}), 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) });
      return { st: r.status, j: await r.json().catch(() => null), cors: r.headers.get('access-control-allow-origin') };
    };

    const a = (await call('/hesap', { method: 'POST' })).j;
    assert.match(a.id, /^[0-9a-f-]{36}$/); assert.equal(a.gizli.length, 40);

    // Girişsiz ve yanlış anahtar reddedilir
    assert.equal((await call('/kayit')).st, 401);
    assert.equal((await call('/kayit', { auth: { id: a.id, gizli: 'x'.repeat(40) } })).st, 401);
    const b0 = (await call('/hesap', { method: 'POST' })).j;
    assert.equal((await call('/kayit', { auth: { id: a.id, gizli: b0.gizli } })).st, 401, 'başka hesabın anahtarı geçmemeli');

    // Kayıt boş → yaz → oku
    assert.equal((await call('/kayit', { auth: a })).j, null);
    assert.equal((await call('/kayit', { method: 'PUT', auth: a, body: { t: 1000, d: { level: '7', coins: '120' } } })).st, 200);
    assert.deepEqual((await call('/kayit', { auth: a })).j, { t: 1000, d: { level: '7', coins: '120' } });
    // Eski kayıt yenisinin üstüne yazmaz
    await call('/kayit', { method: 'PUT', auth: a, body: { t: 500, d: { level: '2' } } });
    assert.equal((await call('/kayit', { auth: a })).j.d.level, '7');
    assert.equal((await call('/kayit', { method: 'PUT', auth: a, body: { t: 1, d: [1] } })).st, 400);
    assert.equal((await call('/kayit', { method: 'PUT', auth: a, body: { t: 2, d: { x: 'y'.repeat(300000) } } })).st, 400);

    // Skor: ad temizlenir, sınırlar uygulanır, sıralı gelir
    await call('/skor', { method: 'PUT', auth: a, body: { n: '<b>Begim</b> çok uzun bir isim', s: 2450, lv: 7 } });
    await call('/skor', { method: 'PUT', auth: b0, body: { n: 'Hileci', s: 1e12, lv: 3 } });
    const sk = (await call('/skorlar')).j;
    assert.equal(sk.length, 2);
    assert.equal(sk[0].s, 1000000);
    assert.equal(sk[1].n, 'bBegim/b çok uzu');
    assert.equal(sk[1].id, a.id);

    // Uygunsuz ad kabul edilmez; 3 ayrı hesap bildirince ad silinir ve geri yazılamaz
    await call('/skor', { method: 'PUT', auth: b0, body: { n: 'S1ktir', s: 10, lv: 3 } });
    assert.equal((await db.prepare('SELECT n FROM skor WHERE id = ?').bind(b0.id).first()).n, 'Oyuncu');
    // Adsız ('Oyuncu') hesap sıralamada dönmez; yüzlercesi olsa da adlı oyuncunun yerini almaz (26.12.2026: ilk 200'ün 197'si adsızdı)
    assert.equal((await call('/skorlar')).j.some(x => x.id === b0.id), false);
    await db.batch(Array.from({ length: 250 }, (_, i) => db.prepare("INSERT INTO skor (id, n, s, lv, t) VALUES (?, 'Oyuncu', ?, 1, 1)").bind('adsiz-' + i, 900000 + i)));
    const adli = (await call('/skorlar')).j;
    assert.deepEqual(adli.map(x => x.id), [a.id]); assert.equal(adli.every(x => x.n !== 'Oyuncu'), true);
    await db.prepare("DELETE FROM skor WHERE id LIKE 'adsiz-%'").run();
    await call('/skor', { method: 'PUT', auth: b0, body: { n: 'Malik Klasik', s: 10, lv: 3 } });
    const ad = async () => (await db.prepare('SELECT n FROM skor WHERE id = ?').bind(b0.id).first()).n; // adsız olunca /skorlar'da dönmez
    assert.equal(await ad(), 'Malik Klasik', 'masum adlar geçer');
    assert.equal((await call('/bildir', { method: 'POST', auth: b0, body: { id: b0.id } })).st, 400, 'kendini bildiremez');
    assert.equal((await call('/bildir', { method: 'POST', body: { id: b0.id } })).st, 401);
    const c1 = (await call('/hesap', { method: 'POST' })).j, c2 = (await call('/hesap', { method: 'POST' })).j;
    for (const x of [a, a, a, c1]) await call('/bildir', { method: 'POST', auth: x, body: { id: b0.id } });
    assert.equal(await ad(), 'Malik Klasik', 'aynı hesap bir kez sayılır');
    await call('/bildir', { method: 'POST', auth: c2, body: { id: b0.id } });
    assert.equal(await ad(), 'Oyuncu');
    await call('/skor', { method: 'PUT', auth: b0, body: { n: 'Malik Klasik', s: 20, lv: 3 } });
    assert.equal(await ad(), 'Oyuncu');

    // Taşıma kodu: yeni cihaz aynı hesaba bağlanır, kod tek kullanımlık, eski cihaz çalışmaya devam eder
    const k = (await call('/kod', { method: 'POST', auth: a })).j;
    assert.match(k.kod, /^[A-Z2-9]{8}$/);
    const b = (await call('/kod/kullan', { method: 'POST', body: { kod: k.kod.slice(0, 4) + '-' + k.kod.slice(4).toLowerCase() } })).j;
    assert.equal(b.id, a.id); assert.notEqual(b.gizli, a.gizli);
    assert.equal((await call('/kayit', { auth: b })).j.d.level, '7');
    assert.equal((await call('/kod/kullan', { method: 'POST', body: { kod: k.kod } })).st, 404);
    await call('/kayit', { method: 'PUT', auth: b, body: { t: 2000, d: { level: '9' } } });
    assert.equal((await call('/kayit', { auth: a })).j.d.level, '9');

    // Hesap silme: kayıt, skor ve anahtarlar gider
    assert.equal((await call('/hesap', { method: 'DELETE', auth: b })).st, 200);
    assert.equal((await call('/kayit', { auth: a })).st, 401);
    assert.equal((await db.prepare('SELECT COUNT(*) c FROM skor').first()).c, 1); // kalan: adı silinmiş (adsız) hesap
    assert.equal((await call('/skorlar')).j.length, 0);

    // Destek formu: hesapsız yazılır, okunamaz; bot tuzağı ve eksik mesaj kaydedilmez; eski mesaj silinir; günlük sınır
    const D = body => call('/destek', { method: 'POST', body }), say = async () => (await db.prepare('SELECT * FROM destek ORDER BY no').all()).results;
    await db.prepare("INSERT INTO destek (t, oyun, mesaj, iletisim, dil) VALUES (1, 'simit', 'çok eski', '', 'tr')").run(); await call('/hesap', { method: 'POST' });
    assert.equal((await D({ oyun: 'puskul', mesaj: 'x'.repeat(1500), iletisim: 'a@b.co', dil: 'en' })).st, 200);
    const m = await say(); assert.equal(m.length, 1); assert.equal(m[0].mesaj.length, 1000); assert.deepEqual([m[0].oyun, m[0].iletisim, m[0].dil], ['puskul', 'a@b.co', 'en']);
    assert.equal((await D({ oyun: 'puskul', mesaj: 'bot mesajı', web: 'http://x' })).st, 200);
    assert.equal((await D({ oyun: 'baska', mesaj: 'geçerli uzunluk' })).st, 400); assert.equal((await D({ oyun: 'simit', mesaj: 'a' })).st, 400);
    assert.equal((await call('/destek')).st, 401); assert.equal((await say()).length, 1);
    await db.prepare("WITH RECURSIVE k(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM k WHERE i < 199) INSERT INTO destek (t, oyun, mesaj, iletisim, dil) SELECT ?, 'simit', 'dolgu', '', 'tr' FROM k").bind(Date.now()).run();
    assert.equal((await D({ oyun: 'simit', mesaj: 'sınırı aşan' })).st, 429);

    // CORS (uygulama capacitor://localhost'tan çağırır)
    assert.equal((await call('/skorlar')).cors, '*');
    const pre = await mf.dispatchFetch(U + '/kayit', { method: 'OPTIONS' });
    assert.equal(pre.status, 204);
  } finally { await mf.dispose(); }
});

// Hesap açma sınırı: aynı adresten günde en çok HESAP_GUN hesap; adres düz saklanmaz
test('bulut: aynı adresten sınırsız hesap açılamaz', { skip: !Miniflare && 'miniflare yüklü değil' }, async () => {
  const mf = new Miniflare({ modules: true, scriptPath: path.join(__dirname, '../bulut/worker.js'), d1Databases: { DB: 'sinir-db' } });
  try {
    const db = await mf.getD1Database('DB');
    for (const q of fs.readFileSync(path.join(__dirname, '../bulut/schema.sql'), 'utf8').replace(/--.*$/gm, '').split(';').map(s => s.trim()).filter(Boolean)) await db.prepare(q).run();
    const ac = async ip => (await mf.dispatchFetch('http://x/v1/hesap', { method: 'POST', headers: { 'CF-Connecting-IP': ip } })).status;
    const say = async () => (await db.prepare('SELECT COUNT(*) c FROM anahtar').first()).c;
    const SINIR = +fs.readFileSync(path.join(__dirname, '../bulut/worker.js'), 'utf8').match(/HESAP_GUN = (\d+)/)[1];
    assert(SINIR >= 30 && SINIR <= 200, 'sınır cömert ama sonlu olmalı');
    for (let i = 0; i < SINIR; i++) assert.equal(await ac('203.0.113.7'), 200, i + '. hesap açılmalı');
    assert.equal(await ac('203.0.113.7'), 429, 'sınırdan sonra reddedilir');
    assert.equal(await say(), SINIR, 'reddedilen istek hesap yazmaz');
    assert.equal(await ac('203.0.113.8'), 200, 'başka adres etkilenmez');
    // IPv6'da ilk 64 bit sayılır: aynı ağdan adres değiştirerek sınır aşılmaz
    for (let i = 0; i < SINIR; i++) await ac('2001:db8:1:2::' + (i + 1).toString(16));
    assert.equal(await ac('2001:db8:1:2:aaaa:bbbb:cccc:dddd'), 429);
    assert.equal(await ac('2001:db8:1:3::1'), 200);
    // Sıfır gruplu önek: sıkıştırılmış, açık ve büyük harfli yazım aynı ağ sayılır
    for (let i = 0; i < SINIR; i++) await ac(['2001:db8::' + (i + 1).toString(16), '2001:db8:0:0:0:0:0:' + (i + 1).toString(16), '2001:0DB8:0000:0000:1::' + (i + 1).toString(16)][i % 3]);
    assert.equal(await ac('2001:DB8:0:0:ffff::1'), 429, 'yazım değiştirerek sınır aşılmaz');
    assert.equal(await ac('2001:db8:0:1::1'), 200, 'komşu ağ etkilenmez');
    // Yarış: aynı anda gelen istekler sınırı aşamaz, yer hesap açılmadan önce ayrılır
    const once = await say(), sonuc = await Promise.all(Array.from({ length: SINIR + 15 }, () => ac('198.51.100.9')));
    assert.equal(sonuc.filter(x => x === 200).length, SINIR); assert.equal(sonuc.filter(x => x === 429).length, 15);
    assert.equal(await say() - once, SINIR);
    assert.match(fs.readFileSync(path.join(__dirname, '../bulut/worker.js'), 'utf8'), /WHERE n < \?\d? ?RETURNING n/, 'yer tek sorguda ayrılır');
    // Sayaç bozulursa (tablo yok dışında bir hata) hesap açılmaz, hata yutulmaz
    await db.prepare('ALTER TABLE hesap_sinir RENAME COLUMN n TO m').run();
    const o2 = await say(); assert.notEqual(await ac('192.0.2.1'), 200); assert.equal(await say(), o2);
    await db.prepare('ALTER TABLE hesap_sinir RENAME COLUMN m TO n').run();
    // Adres ve tam özeti saklanmaz; satır yalnız kısa bir özet parçası ve gün taşır
    const satir = (await db.prepare('SELECT * FROM hesap_sinir').all()).results;
    assert(satir.length >= 5); for (const r of satir) { assert.match(r.k, /^[0-9a-f]{6}$/); assert.doesNotMatch(JSON.stringify(r), /203\.0|2001:/); }
    // Ertesi gün sayaç sıfırlanır, eski satırlar silinir
    await db.prepare('UPDATE hesap_sinir SET gun = gun - 1').run();
    assert.equal(await ac('203.0.113.7'), 200);
    assert.equal((await db.prepare('SELECT COUNT(*) c FROM hesap_sinir').first()).c, 1);
    // Tablo henüz yoksa (şema Worker'dan sonra uygulanırsa) hesap açma bozulmaz
    await db.prepare('DROP TABLE hesap_sinir').run();
    assert.equal(await ac('203.0.113.7'), 200);
  } finally { await mf.dispose(); }
});

test('bulut: kimliksiz ölçüm yalnız toplam tutar, tanımadığını reddeder, günlük sınırı var', { skip: !Miniflare && 'miniflare yüklü değil' }, async () => {
  const mf = new Miniflare({ modules: true, scriptPath: path.join(__dirname, '../bulut/worker.js'), d1Databases: { DB: 'olcum-db' } });
  try {
    const db = await mf.getD1Database('DB');
    for (const q of fs.readFileSync(path.join(__dirname, '../bulut/schema.sql'), 'utf8').replace(/--.*$/gm, '').split(';').map(s => s.trim()).filter(Boolean)) await db.prepare(q).run();
    const yolla = async body => (await mf.dispatchFetch('http://x/v1/olcum', { method: 'POST', body: JSON.stringify(body) })).status;
    for (let i = 0; i < 4; i++) assert.equal(await yolla({ oyun: 'simit', k: 20261227, o: { a0: 1, k3: 2 } }), 200);
    assert.equal(await yolla({ oyun: 'simit', k: 20261227, o: { a1: 1, x3: 2 } }), 200);
    for (const b of [{}, { oyun: 'yok', k: 20261227, o: { a0: 1 } }, { oyun: 'simit', k: 20261227, o: {} }, { oyun: 'simit', k: 20261227, o: { ad: 1 } }, { oyun: 'simit', k: 20261227, o: { a0: 999 } }, { oyun: 'simit', k: 'x', o: { a0: 1 } }, { oyun: 'simit', k: 99999999, o: { a0: 1 } }, { oyun: 'simit', k: 20261227, o: Object.fromEntries(Array.from({ length: 13 }, (_, i) => ['k' + (i + 1), 1])) }]) assert.equal(await yolla(b), 400, JSON.stringify(b));
    const { results } = await db.prepare("SELECT olay, kohort, n FROM olcum WHERE oyun = 'simit' ORDER BY olay").all();
    assert.deepEqual(results, [{ olay: 'a0', kohort: 20261227, n: 4 }, { olay: 'a1', kohort: 20261227, n: 1 }, { olay: 'k3', kohort: 0, n: 8 }, { olay: 'x3', kohort: 0, n: 2 }]);
    // bulut/olcum.sql sorguları çalışır ve doğru yüzde verir
    const [donus, huni] = await Promise.all(fs.readFileSync(path.join(__dirname, '../bulut/olcum.sql'), 'utf8').replace(/--.*$/gm, '').split(';').map(s => s.trim()).filter(Boolean).map(async q => (await db.prepare(q).bind('simit').all()).results));
    assert.deepEqual([donus[0].yeni, donus[0].d1], [4, 25]); assert.deepEqual(huni[0], { bolum: 3, kazanma: 8, kayip: 2, kayip_yuzde: 20 });
    // Hata sayacı (Dolmuş Dolsun): yalnız sayı, öbür sayaçlarla aynı istekte kabul edilir
    assert.equal(await yolla({ oyun: 'dolmus', k: 20261227, o: { xs: 2, k101: 1 } }), 200);
    assert.deepEqual((await db.prepare("SELECT olay, n FROM olcum WHERE oyun = 'dolmus' ORDER BY olay").all()).results, [{ olay: 'k101', n: 1 }, { olay: 'xs', n: 2 }]);
    // Aynı ağın günlük payı ayrıdır: dolunca yalnız o ağ durur, başka ağ ve hesap açma etkilenmez; satırda adres yoktur, yazılmayan istek toplamı artırmaz
    const ag = async (ip, yol = 'olcum', body = { oyun: 'puskul', k: 20261227, o: { a0: 1, k1: 1 } }) => (await mf.dispatchFetch('http://x/v1/' + yol, { method: 'POST', headers: { 'CF-Connecting-IP': ip }, body: JSON.stringify(body) })).status;
    assert.equal(await ag('203.0.113.7'), 200); const say = async () => (await db.prepare("SELECT n FROM olcum WHERE oyun = 'puskul' AND olay = 'k1'").first()).n;
    const satir = (await db.prepare('SELECT k, n FROM hesap_sinir').all()).results; for (const r of satir) assert.match(r.k, /^o[0-9a-f]{6}$/); assert(satir.some(r => r.n === 2));
    await db.prepare('UPDATE hesap_sinir SET n = 4000').run(); const once = await say(); assert.equal(await ag('203.0.113.7'), 429); assert.equal(await say(), once);
    assert.equal(await ag('203.0.113.8'), 200); assert.equal(await ag('203.0.113.7', 'hesap', {}), 200);
    await db.prepare("UPDATE olcum SET n = 40000 WHERE olay = 'yazma'").run(); assert.equal(await yolla({ oyun: 'simit', k: 20261227, o: { a0: 1 } }), 429);
  } finally { await mf.dispose(); }
});

test('bulut: meydan okuma — puan yazılır, ortalama ve sıra döner, denk rakip seçilir', { skip: !Miniflare && 'miniflare yüklü değil' }, async () => {
  const mf = new Miniflare({ modules: true, scriptPath: path.join(__dirname, '../bulut/worker.js'), d1Databases: { DB: 'test-db-meydan' } });
  try {
    const db = await mf.getD1Database('DB');
    for (const q of fs.readFileSync(path.join(__dirname, '../bulut/schema.sql'), 'utf8').replace(/--.*$/gm, '').split(';').map(s => s.trim()).filter(Boolean)) await db.prepare(q).run();
    const call = async (yol, { method = 'GET', auth, body } = {}) => {
      const r = await mf.dispatchFetch('http://x/v1' + yol, { method, headers: { ...(auth ? { Authorization: 'Bearer ' + auth.id + '.' + auth.gizli } : {}), 'Content-Type': 'application/json', 'CF-Connecting-IP': '10.0.0.' + Math.floor(Math.random() * 250) }, body: body === undefined ? undefined : JSON.stringify(body) });
      return { st: r.status, j: await r.json().catch(() => null) };
    };
    const gunNo = t => { const d = new Date(t); return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); };
    const bugun = gunNo(Date.now()), dun = gunNo(Date.now() - 864e5);
    const hesap = async () => (await call('/hesap', { method: 'POST' })).j;
    const yaz = (auth, body) => call('/meydan', { method: 'PUT', auth, body: { oyun: 'dolmus', gun: bugun, lv: 30, n: 'Ali', ...body } });
    const [a, b, c, d] = [await hesap(), await hesap(), await hesap(), await hesap()];

    // Giriş ister; bozuk istek reddedilir
    assert.equal((await call('/meydan', { method: 'PUT', body: { oyun: 'dolmus', gun: bugun, p: 500 } })).st, 401);
    for (const kotu of [{ oyun: 'yok' }, { gun: 20200101 }, { gun: bugun + 40 }, { gun: 20261340 }, { gun: 'x' }, { p: 'x' }, { p: -5 }, { p: 5000 }, { p: 500.5 }])
      assert.equal((await yaz(a, { p: 500, ...kotu })).st, 400, JSON.stringify(kotu));

    // İlk puan: tek oyuncu
    assert.deepEqual((await yaz(a, { p: 500 })).j, { say: 1, ort: 500, sira: 1, p: 500 });
    // Düşük puan en iyiyi ezmez, sayı artmaz; yüksek puan ezer
    assert.deepEqual((await yaz(a, { p: 300 })).j, { say: 1, ort: 500, sira: 1, p: 500 });
    assert.deepEqual((await yaz(a, { p: 600 })).j, { say: 1, ort: 600, sira: 1, p: 600 });
    // Öbür oyuncular: ortalama ve sıra (aynı 20'lik dilimdeki daha yüksek puan da sayılır)
    assert.deepEqual((await yaz(b, { p: 800, n: 'Bora', lv: 33 })).j, { say: 2, ort: 700, sira: 1, p: 800 });
    assert.deepEqual((await yaz(c, { p: 610, n: '<b>S1ktir</b>', lv: 90 })).j, { say: 3, ort: 670, sira: 2, p: 610 });
    assert.equal((await db.prepare('SELECT n FROM meydan WHERE id = ?').bind(c.id).first()).n, 'Oyuncu', 'uygunsuz ad saklanmaz');
    assert.deepEqual((await call(`/meydan?oyun=dolmus&gun=${bugun}`, { auth: a })).j, { say: 3, ort: 670, sira: 3, p: 600 });
    // Oynamamış oyuncu: ortalamayı görür, sırası yok
    assert.deepEqual((await call(`/meydan?oyun=dolmus&gun=${bugun}`, { auth: d })).j, { say: 3, ort: 670, sira: 0, p: null });
    assert.equal((await call('/meydan?oyun=dolmus&gun=1', { auth: d })).st, 400);
    // Başka oyun ve başka gün ayrı tutulur
    assert.deepEqual((await yaz(a, { oyun: 'simit', p: 100 })).j, { say: 1, ort: 100, sira: 1, p: 100 });
    assert.deepEqual((await yaz(a, { gun: dun, p: 900 })).j, { say: 1, ort: 900, sira: 1, p: 900 });

    // Rakip: kendisi gelmez; bölümü en yakın olan seçilir; yalnız ad, bölüm, puan, tahta döner
    const rakip = (auth, body) => call('/meydan/rakip', { method: 'POST', auth, body: { oyun: 'dolmus', ...body } });
    assert.equal((await rakip(null, { lv: 30 })).st, 401);
    assert.equal((await rakip(a, { oyun: 'yok', lv: 30 })).st, 400);
    const r1 = (await rakip(a, { lv: 31 })).j;
    assert.deepEqual(r1, { n: 'Bora', lv: 33, p: 800, gun: bugun });
    assert.deepEqual((await rakip(a, { lv: 88 })).j, { n: 'Oyuncu', lv: 90, p: 610, gun: bugun }, 'yakın bölümde biri yoksa aralık genişler');
    for (let i = 0; i < 10; i++) assert.notEqual((await rakip(b, { lv: 33 })).j.n, 'Bora', 'kendi kaydı rakip olmaz');
    // Oynadığım tahtalar hariç tutulur; kimse kalmazsa null (istemci bilgisayar rakibe döner)
    assert.deepEqual((await rakip(b, { lv: 30, haric: [bugun] })).j, { n: 'Ali', lv: 30, p: 900, gun: dun });
    assert.equal((await rakip(b, { lv: 30, haric: [bugun, dun] })).j, null);
    assert.equal((await rakip(b, { lv: 30, haric: ['x); DROP TABLE meydan;--', bugun, dun] })).j, null, 'hariç listesi yalnız sayı kabul eder');
    assert.equal((await rakip(d, { oyun: 'puskul', lv: 30 })).j, null);

    // Kalabalıkta gerçekten en yakın bölüm seçilir (kayıt sırasına göre değil) ve az satır okunur
    for (let i = 0; i < 60; i++) for (const lv of [95, 100]) await db.prepare('INSERT INTO meydan (oyun, gun, id, p, lv, n, t) VALUES (?, ?, ?, 500, ?, ?, 0)').bind('simit', bugun, `${lv}-${i}`, lv, 'L' + lv).run();
    for (let i = 0; i < 8; i++) assert.equal((await rakip(b, { oyun: 'simit', lv: 100 })).j.n, 'L100');
    const plan = (await db.prepare("EXPLAIN QUERY PLAN SELECT id FROM meydan WHERE oyun = 'simit' AND gun = 1 AND lv >= 5 ORDER BY lv LIMIT 6").all()).results.map(r => r.detail).join(); assert.match(plan, /meydan_lv/); assert.doesNotMatch(plan, /TEMP B-TREE/);
    // Adı yeterince bildirilen oyuncunun adı rakip havuzundan da silinir
    await call('/skor', { method: 'PUT', auth: b, body: { oyun: 'dolmus', p: 10, lv: 33, n: 'Bora' } });
    for (const x of [a, c, d]) await call('/bildir', { method: 'POST', auth: x, body: { id: b.id } });
    assert.equal((await db.prepare('SELECT n FROM meydan WHERE id = ? AND gun = ?').bind(b.id, bugun).first()).n, 'Oyuncu');

    // 7 günden eski tahta rakip olarak verilmez; 30 günden eskisi yazarken silinir
    await db.prepare("INSERT INTO meydan (oyun, gun, id, p, lv, n, t) VALUES ('dolmus', 20200101, 'eski', 700, 30, 'Eski', 1)").run();
    await db.prepare("INSERT INTO meydan_ozet (oyun, gun, kova, n, toplam) VALUES ('dolmus', 20200101, 35, 1, 700)").run();
    assert.equal((await rakip(b, { lv: 30, haric: [bugun, dun] })).j, null);
    await yaz(d, { p: 400 });
    assert.equal((await db.prepare("SELECT COUNT(*) c FROM meydan WHERE gun = 20200101").first()).c + (await db.prepare("SELECT COUNT(*) c FROM meydan_ozet WHERE gun = 20200101").first()).c, 0);

    // Hesap silinince puanları ve özetteki payı da gider
    assert.equal((await call(`/meydan?oyun=dolmus&gun=${bugun}`, { auth: a })).j.say, 4);
    assert.equal((await call('/hesap', { method: 'DELETE', auth: b })).st, 200);
    assert.deepEqual((await call(`/meydan?oyun=dolmus&gun=${bugun}`, { auth: a })).j, { say: 3, ort: Math.round((600 + 610 + 400) / 3), sira: 2, p: 600 });
    assert.equal((await db.prepare('SELECT COUNT(*) c FROM meydan WHERE id = ?').bind(b.id).first()).c, 0);
    // Özet tablosu satırlarla tutarlı
    const oz = await db.prepare("SELECT SUM(n) n, SUM(toplam) t FROM meydan_ozet WHERE oyun = 'dolmus' AND gun = ?").bind(bugun).first();
    const st = await db.prepare("SELECT COUNT(*) n, SUM(p) t FROM meydan WHERE oyun = 'dolmus' AND gun = ?").bind(bugun).first();
    assert.deepEqual(oz, st);
  } finally { await mf.dispose(); }
});
