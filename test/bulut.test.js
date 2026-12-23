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
    assert.equal((await call('/skorlar')).j.find(x => x.id === b0.id).n, 'Oyuncu');
    await call('/skor', { method: 'PUT', auth: b0, body: { n: 'Malik Klasik', s: 10, lv: 3 } });
    const ad = async () => (await call('/skorlar')).j.find(x => x.id === b0.id).n;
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
    assert.equal((await call('/skorlar')).j.length, 1);

    // CORS (uygulama capacitor://localhost'tan çağırır)
    assert.equal((await call('/skorlar')).cors, '*');
    const pre = await mf.dispatchFetch(U + '/kayit', { method: 'OPTIONS' });
    assert.equal(pre.status, 204);
  } finally { await mf.dispose(); }
});
