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

// Ölçüm: kimliksiz toplam sayaçlar. Kişi başına satır yok; kimlik benzeri alan hiçbir tabloya girmez.
test('bulut: ölçüm yalnız toplam sayaç tutar, özet oran verir', { skip: !Miniflare && 'miniflare yüklü değil' }, async () => {
  const mf = new Miniflare({ modules: true, scriptPath: path.join(__dirname, '../bulut/worker.js'), d1Databases: { DB: 'olcum-db' }, bindings: { OLCUM_ANAHTAR: 'deneme-anahtari' } });
  try {
    const db = await mf.getD1Database('DB');
    for (const q of fs.readFileSync(path.join(__dirname, '../bulut/schema.sql'), 'utf8').replace(/--.*$/gm, '').split(';').map(s => s.trim()).filter(Boolean)) await db.prepare(q).run();
    const gun = k => new Date(Date.now() - k * 864e5).toISOString().slice(0, 10), bugun = gun(0);
    // İstemci gövdeyi düz metin yollar (CORS ön isteği olmasın diye)
    const yolla = async (b, ip = '203.0.113.7') => (await mf.dispatchFetch('http://x/v1/olcum', { method: 'POST', headers: { 'CF-Connecting-IP': ip, 'User-Agent': 'GizliTarayici/9' }, body: typeof b === 'string' ? b : JSON.stringify(b) })).status;
    const tablo = async t => (await db.prepare(`SELECT * FROM ${t}`).all()).results;
    const G = { v: 1, p: 'ios', ilk: gun(7), gun: 7, max: 12, aktif: 1, kazan: { 5: 2, 6: 1 }, kayip: { 6: 3 }, odul: 2 };

    // Geçerli gövde sayaçları artırır
    assert.equal(await yolla(G), 200);
    assert.deepEqual(await tablo('olcum_gun'), [{ ilk: gun(7), gun: 7, p: 'ios', n: 1 }]);
    assert.deepEqual(await tablo('olcum_bolum'), [{ bolum: 5, p: 'ios', kazan: 2, kayip: 0 }, { bolum: 6, p: 'ios', kazan: 1, kayip: 3 }]);
    assert.deepEqual(await tablo('olcum_takvim'), [{ gun: bugun, p: 'ios', aktif: 1, odul: 2 }]);
    assert.deepEqual((await tablo('olcum_max')).map(r => [r.bolum, r.p, r.n]), [[12, 'ios', 1]]);
    assert.equal(new Date((await tablo('olcum_max'))[0].hafta + 'T00:00:00Z').getUTCDay(), 1, 'hafta pazartesiyle anılır');

    // İki gönderim toplanır: satır sayısı artmaz, sayaç artar. aktif: 0 oyuncu sayısını artırmaz
    assert.equal(await yolla(G, '203.0.113.8'), 200);
    assert.equal(await yolla({ ...G, aktif: 0, kazan: { 5: 1 }, kayip: {}, odul: 1 }), 200);
    assert.deepEqual(await tablo('olcum_gun'), [{ ilk: gun(7), gun: 7, p: 'ios', n: 2 }]);
    assert.deepEqual(await tablo('olcum_bolum'), [{ bolum: 5, p: 'ios', kazan: 5, kayip: 0 }, { bolum: 6, p: 'ios', kazan: 2, kayip: 6 }]);
    assert.deepEqual(await tablo('olcum_takvim'), [{ gun: bugun, p: 'ios', aktif: 2, odul: 5 }]);
    assert.equal((await tablo('olcum_max'))[0].n, 2);
    // Platform ayrı satır; adetler 0..200'e, en yüksek bölüm 100'e sıkıştırılır
    assert.equal(await yolla({ ...G, p: 'android', max: 5000, kazan: { 100: 99999 }, kayip: { 100: -5 }, odul: 1e9 }), 200);
    assert.deepEqual((await tablo('olcum_bolum')).find(r => r.p === 'android'), { bolum: 100, p: 'android', kazan: 200, kayip: 0 });
    assert.equal((await tablo('olcum_takvim')).find(r => r.p === 'android').odul, 200);
    assert.equal((await tablo('olcum_max')).find(r => r.p === 'android').bolum, 100);

    // Bozuk ve aşırı gövde 400; hiçbir şey yazılmaz
    const once = JSON.stringify([await tablo('olcum_gun'), await tablo('olcum_bolum'), await tablo('olcum_takvim'), await tablo('olcum_max')]);
    for (const [ad, b] of Object.entries({
      'json değil': '{bozuk', 'boş': '', 'dizi': [G], 'sürüm': { ...G, v: 2 }, 'platform': { ...G, p: 'windows' }, 'platform tipi': { ...G, p: ['ios'] },
      'tarih biçimi': { ...G, ilk: '27.12.2026' }, 'olmayan gün': { ...G, ilk: '2026-02-31' }, 'ileri tarih': { ...G, ilk: gun(-3), gun: 0 }, 'çok eski': { ...G, ilk: gun(500), gun: 60 },
      'gün tutmuyor': { ...G, gun: 3 }, 'gün aralığı': { ...G, ilk: gun(90), gun: 90 }, 'gün tipi': { ...G, gun: '7' }, 'kesirli gün': { ...G, gun: 7.5 },
      'bölüm 0': { ...G, kazan: { 0: 1 } }, 'bölüm 101': { ...G, kayip: { 101: 1 } }, 'bölüm adı': { ...G, kazan: { 'DROP TABLE': 1 } }, 'adet tipi': { ...G, kazan: { 5: '2' } },
      'kazan dizi': { ...G, kazan: [1] }, 'max tipi': { ...G, max: 'on' }, 'max 0': { ...G, max: 0 }, 'ödül tipi': { ...G, odul: {} },
      'aşırı gövde': { ...G, dolgu: 'x'.repeat(5000) },
    })) assert.equal(await yolla(b), 400, ad);
    assert.equal(JSON.stringify([await tablo('olcum_gun'), await tablo('olcum_bolum'), await tablo('olcum_takvim'), await tablo('olcum_max')]), once, 'reddedilen istek sayaç yazmaz');
    assert.equal(await yolla({ ...G, ilk: gun(-1), gun: 0 }), 200, 'saat dilimi payı: istemcinin yerel günü sunucudan 1 gün ileride olabilir');

    // Kimlik benzeri fazladan alan, hesap anahtarı, adres, tarayıcı bilgisi hiçbir tabloya girmez
    const r = await mf.dispatchFetch('http://x/v1/olcum', { method: 'POST', headers: { 'CF-Connecting-IP': '198.51.100.77', 'User-Agent': 'GizliTarayici/9', Authorization: 'Bearer 11111111-2222-3333-4444-555555555555.' + 'k'.repeat(40) },
      body: JSON.stringify({ ...G, id: '11111111-2222-3333-4444-555555555555', hesap: 'gizlihesap', nick: 'BegimGizli', cihaz: 'iPhoneGizli', kazan: { 5: 1 } }) });
    assert.equal(r.status, 200);
    const hepsi = JSON.stringify(await Promise.all(['olcum_gun', 'olcum_bolum', 'olcum_takvim', 'olcum_max', 'hesap_sinir', 'anahtar', 'kayit', 'skor'].map(tablo)));
    assert.doesNotMatch(hepsi, /1111|gizli|Gizli|198\.51|203\.0|Tarayici/);
    for (const t of ['olcum_gun', 'olcum_bolum', 'olcum_max', 'olcum_takvim']) {
      const sutun = (await db.prepare(`SELECT name FROM pragma_table_info('${t}')`).all()).results.map(x => x.name);
      assert.doesNotMatch(sutun.join(','), /\b(id|hesap|ip|ua|cihaz|ad|n?ick)\b/, t + ': kimlik sütunu yok');
    }
    assert.equal((await db.prepare('SELECT COUNT(*) c FROM anahtar').first()).c, 0, 'ölçüm hesap açmaz');

    // Özet: kohort başına geri dönüş, bölüm başına kayıp oranı, günlük ödüllü reklam; yalnız toplamlar, önbellek başlığıyla
    await db.batch([
      db.prepare("INSERT INTO olcum_gun (ilk, gun, p, n) VALUES (?1, 0, 'ios', 30), (?1, 0, 'android', 10), (?1, 1, 'ios', 12), (?1, 1, 'android', 4), (?1, 3, 'ios', 8), (?1, 7, 'web', 2)").bind(gun(10)),
      db.prepare("INSERT INTO olcum_gun (ilk, gun, p, n) VALUES (?1, 0, 'ios', 20), (?1, 1, 'ios', 5), (?1, 3, 'ios', 1)").bind(gun(2)),
    ]);
    // Özet yalnız stüdyo anahtarıyla okunur (oyuncu sayısı ve reklam adedi herkese açık olmasın)
    assert.equal((await mf.dispatchFetch('http://x/v1/olcum/ozet')).status, 404);
    assert.equal((await mf.dispatchFetch('http://x/v1/olcum/ozet', { headers: { Authorization: 'Bearer yanlis' } })).status, 404);
    const oz = await mf.dispatchFetch('http://x/v1/olcum/ozet', { headers: { Authorization: 'Bearer deneme-anahtari' } }), j = await oz.json();
    assert.equal(oz.status, 200); assert.equal(oz.headers.get('cache-control'), 'no-store');
    const k10 = j.donus.find(x => x.ilk === gun(10)), k2 = j.donus.find(x => x.ilk === gun(2));
    assert.deepEqual([k10.yeni, k10.g1, k10.oran1, k10.oran3, k10.oran7, k10.oran30], [40, 16, 0.4, 0.2, 0.05, null]);
    assert.deepEqual([k2.yeni, k2.oran1, k2.oran3, k2.oran7], [20, 0.25, null, null], 'henüz gelmemiş gün oran vermez');
    assert.equal(j.donus.find(x => x.ilk === gun(7)).oran1, null, 'ilk günü ölçülmemiş kohort oran vermez');
    assert.deepEqual(j.bolum.find(x => x.bolum === 6), { bolum: 6, kazan: 3, kayip: 12, kayipOran: 0.8 });
    assert.deepEqual(j.bolum.find(x => x.bolum === 5), { bolum: 5, kazan: 8, kayip: 0, kayipOran: 0 });
    const t0 = j.gunluk.find(x => x.gun === bugun);
    assert.deepEqual([t0.aktif, t0.odul, t0.kisiBasiOdul], [5, 209, 41.8]); // oyuncu: 2 ios + android + saat dilimi payı + kimlik denemesi
    assert.deepEqual(j.max.map(x => [x.bolum, x.n]), [[12, 4], [100, 1]]);
    assert.doesNotMatch(JSON.stringify(j), /1111|gizli|198\.51|203\.0/i);

    // Hız sınırı: aynı ağdan günlük gönderim sınırlı; sayaç ölçüm tablolarına değil günlük kısa özet parçasına yazılır
    const SINIR = +fs.readFileSync(path.join(__dirname, '../bulut/worker.js'), 'utf8').match(/OLCUM_GUN = (\d+)/)[1];
    await db.prepare("UPDATE hesap_sinir SET n = ?").bind(SINIR).run();
    assert.equal(await yolla(G), 429);
    assert.equal(await yolla(G, '192.0.2.200'), 200, 'başka ağ etkilenmez');
    for (const s of await tablo('hesap_sinir')) assert.match(s.k, /^[0-9a-f]{6}$/);
    // Ölçüm sayacı hesap açma sınırını yemez (ayrı anahtar)
    await db.prepare('DELETE FROM hesap_sinir').run();
    await yolla(G); assert.equal((await tablo('hesap_sinir')).length, 1);
    assert.equal((await mf.dispatchFetch('http://x/v1/hesap', { method: 'POST', headers: { 'CF-Connecting-IP': '203.0.113.7' } })).status, 200);
    assert.deepEqual((await tablo('hesap_sinir')).map(x => x.n).sort(), [1, 1]);

    // Tablolar henüz yoksa (şema Worker'dan sonra uygulanırsa) uç hata döner, başka uçlar bozulmaz
    await db.prepare('DROP TABLE olcum_gun').run();
    assert.equal(await yolla(G), 400);
    assert.equal((await mf.dispatchFetch('http://x/v1/skorlar')).status, 200);
  } finally { await mf.dispose(); }
});
