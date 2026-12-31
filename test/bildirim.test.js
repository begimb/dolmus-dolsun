// Yerel bildirimle geri çağırma: saf planlayıcı (native/bildirim.js), eklenti sarmalayıcı ve oyundaki ön soru kuralı.
// Kurallar: takvim günü başına en çok 1, 21:30-09:30 arası asla, en çok 7 bekleyen, 7. günden sonra yok; girmediği her gün bir hatırlatma.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { planla, sessizKaydir, createBildirim, IDS, EN_COK, METIN } from '../native/bildirim.js';

const html = readFileSync('source/game.html', 'utf8');
const src = html.split('<script>').map(x => x.split('</script>')[0]).find(x => x.includes('module.exports = { COLORS'));
const mod = { exports: {} };
new Function('module', src)(mod);
const { SAF } = mod.exports;

// Yerel saatle kurulur: sınama saat diliminden bağımsız.
const T = (g, sa = 15, dk = 0) => new Date(2026, 11, g, sa, dk).getTime(); // Aralık 2026
const gun = d => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
const dakika = d => d.getHours() * 60 + d.getMinutes();
const sessizMi = d => dakika(d) >= 21 * 60 + 30 || dakika(d) < 9 * 60 + 30;
const emojiSay = s => (s.match(/\p{Extended_Pictographic}/gu) || []).length;
const temel = { simdi: T(10), odulBugun: true, seri: 1, hediyeAt: T(10) + 12 * 3600e3, dil: 'tr', ad: 'Dolmuş Dolsun' };

test('sıra: oyuna girmediği her gün (1-7) bir hatırlatma; 3. ve 7. gün 18:00 "özledik", diğerleri 19:00', () => {
  const p = planla(temel);
  assert.deepEqual(p.map(n => [n.tur, n.at.getDate(), n.at.getHours(), n.at.getMinutes()]), [['gunluk', 11, 19, 0], ['gun2', 12, 19, 0], ['gun3', 13, 18, 0], ['gun4', 14, 19, 0], ['gun5', 15, 19, 0], ['gun6', 16, 19, 0], ['gun7', 17, 18, 0]]);
  assert.deepEqual(p.map(n => n.id), [IDS.gunluk, IDS.gun2, IDS.gun3, IDS.gun4, IDS.gun5, IDS.gun6, IDS.gun7]);
  assert.deepEqual(p.map(n => n.body).slice(1), [METIN.tr.durak, METIN.tr.ozledik, METIN.tr.gunluk, METIN.tr.durak, METIN.tr.gunluk, METIN.tr.ozledik]);
  assert.equal(new Set(p.map(n => n.id)).size, p.length);
  assert.ok(p.every(n => n.title === 'Dolmuş Dolsun'));
  assert.equal(p[0].body, METIN.tr.gunluk);
  assert.equal(p[2].body, METIN.tr.ozledik);
});

test('her koşulda: günde en çok 1, sessiz saat yok, en çok 7, 7. günden sonrası yok, hepsi gelecekte', () => {
  for (let sa = 0; sa < 24; sa++) for (const dk of [0, 29, 31, 59]) for (const odulBugun of [true, false]) for (const seri of [0, 3, 7]) {
    const simdi = T(10, sa, dk);
    const p = planla({ ...temel, simdi, odulBugun, seri });
    assert.ok(p.length >= 1 && p.length <= EN_COK);
    assert.equal(new Set(p.map(n => gun(n.at))).size, p.length, 'günde en çok 1');
    for (const n of p) {
      assert.ok(!sessizMi(n.at), `sessiz saatte: ${n.at}`);
      assert.ok(n.at.getTime() > simdi);
      assert.ok(n.at.getTime() <= new Date(2026, 11, 17, 23, 59).getTime(), '7. günden sonra bildirim yok');
      assert.ok(emojiSay(n.title + n.body) <= 1, 'en çok bir emoji');
    }
  }
});

test('sessiz saatler: 21:30-09:30 arasına düşen ertesi sabah 10:00\'a kayar', () => {
  const k = (sa, dk) => sessizKaydir(new Date(2026, 11, 10, sa, dk));
  assert.deepEqual([k(21, 30).getDate(), k(21, 30).getHours(), k(21, 30).getMinutes()], [11, 10, 0]);
  assert.deepEqual([k(23, 59).getDate(), k(23, 59).getHours()], [11, 10]);
  assert.deepEqual([k(3, 0).getDate(), k(3, 0).getHours(), k(3, 0).getMinutes()], [10, 10, 0]);
  assert.deepEqual([k(9, 29).getDate(), k(9, 29).getHours()], [10, 10]);
  assert.equal(k(9, 30).getTime(), new Date(2026, 11, 10, 9, 30).getTime());
  assert.equal(k(21, 29).getTime(), new Date(2026, 11, 10, 21, 29).getTime());
});

test('saatler sessiz aralığa çekilirse kayar; aynı güne düşen ikinci bildirim düşer', () => {
  // günlük ödül 22:00 → ertesi gün (D+2) 10:00; "özledik" D+2 23:00 → D+3 10:00
  const p = planla({ ...temel, saat: { gunluk: [1, 22, 0], gun3: [2, 23, 0], gun7: [3, 8, 0] } });
  assert.deepEqual(p.map(n => [n.tur, n.at.getDate(), n.at.getHours()]), [['gunluk', 12, 10], ['gun3', 13, 10]], 'gun7 13\'ünde 10:00\'a kayardı: o gün dolu, düşer');
});

test('seri metni: ödül bugün alındı ve seri 2-6 ise anılır; yoksa düz metin', () => {
  assert.equal(planla({ ...temel, seri: 3 })[0].body, '3 günlük serin bitmesin, ödülün hazır 🎁');
  assert.equal(planla({ ...temel, seri: 3, dil: 'en', ad: 'Crazy Riders' })[0].body, 'Keep your 3-day streak going. Your reward is ready 🎁');
  assert.equal(planla({ ...temel, seri: 1 })[0].body, METIN.tr.gunluk);
  // 7. günden sonra tablo 1. güne döner: "serin bitmesin" doğru olmaz
  assert.equal(planla({ ...temel, seri: 7 })[0].body, METIN.tr.gunluk);
  // Bugün alınmadıysa yarın seri zaten sıfırlanır: seri anılmaz ama ödül yine hazırdır
  const p = planla({ ...temel, odulBugun: false, seri: 4 });
  assert.equal(p[0].tur, 'gunluk'); assert.equal(p[0].body, METIN.tr.gunluk);
});

test('dil ve oyun adı: Türkçe / İngilizce, ad verilmezse dile göre', () => {
  const en = planla({ ...temel, dil: 'en', ad: 'Crazy Riders' });
  assert.ok(en.every(n => n.title === 'Crazy Riders'));
  assert.equal(en[0].body, METIN.en.gunluk); assert.equal(en[2].body, METIN.en.ozledik);
  assert.equal(planla({ ...temel, ad: undefined })[0].title, 'Dolmuş Dolsun');
  assert.equal(planla({ ...temel, dil: 'en', ad: undefined })[0].title, 'Crazy Riders');
  assert.equal(planla({ ...temel, dil: 'de', ad: undefined })[0].body, METIN.en.gunluk, 'bilinmeyen dil İngilizce');
  for (const d of ['tr', 'en']) for (const v of Object.values(METIN[d])) {
    const m = typeof v === 'function' ? v(6) : v;
    assert.ok(m.length <= 60, m); assert.ok(emojiSay(m) <= 1, m); assert.ok(!m.includes('—'));
  }
});

test('son oynama eskiyse geçmişteki bildirimler düşer; 7 günü geçtiyse hiç bildirim yok', () => {
  const p = planla({ ...temel, simdi: T(12, 20), sonOyun: T(10) });
  assert.deepEqual(p.map(n => n.tur), ['gun3', 'gun4', 'gun5', 'gun6', 'gun7']);
  assert.deepEqual(planla({ ...temel, simdi: T(18), sonOyun: T(10) }), []);
});

test('"hediyen bekliyor" yalnız hediye o anda gerçekten hazırsa söylenir', () => {
  const p = planla({ ...temel, hediyeAt: T(14) });
  assert.deepEqual(p.map(n => n.tur), ['gunluk', 'gun2', 'gun4', 'gun5', 'gun6', 'gun7']);
});

// ---- Sarmalayıcı: sahte eklenti ----
function sahteLN({ display = 'granted', pending = [] } = {}) {
  const calls = [];
  const L = {
    calls, display, pending,
    checkPermissions: async () => { calls.push(['checkPermissions']); return { display: L.display }; },
    requestPermissions: async () => { calls.push(['requestPermissions']); if (L.display !== 'denied') L.display = L.cevap || 'granted'; return { display: L.display }; },
    getPending: async () => { calls.push(['getPending']); return { notifications: L.pending }; },
    cancel: async o => { calls.push(['cancel', o]); L.pending = []; },
    removeAllDeliveredNotifications: async () => { calls.push(['removeAllDelivered']); },
    createChannel: async o => { calls.push(['createChannel', o]); },
    schedule: async o => { calls.push(['schedule', o]); L.pending = o.notifications.map(n => ({ id: n.id })); return { notifications: L.pending }; },
  };
  return L;
}
const adlar = L => L.calls.map(c => c[0]);
const ozet = (ek = {}) => () => ({ acik: true, odulBugun: true, seri: 3, hediyeAt: 0, dil: 'tr', ad: 'Dolmuş Dolsun', ...ek });
const kurulu = (L, kaynak) => { const b = createBildirim({ LN: L, simdi: () => T(10) }); if (kaynak) b.bagla(kaynak); return b; };

test('arka plana geçerken planlanır: tam zamanlı alarm istemeden (isExactNotification: false)', async () => {
  const L = sahteLN(), b = kurulu(L, ozet());
  await b.olay(false);
  const s = L.calls.find(c => c[0] === 'schedule')[1].notifications;
  assert.equal(s.length, 7);
  for (const n of s) {
    assert.equal(n.isExactNotification, false, 'Android: "Alarmlar ve hatırlatıcılar" ayarı açılmasın');
    assert.equal(n.schedule.allowWhileIdle, false);
    assert.equal(n.channelId, 'dolmus'); assert.equal(n.sound, undefined, 'iPhone sessiz kalır');
    assert.ok(n.schedule.at instanceof Date && n.schedule.at.getTime() > T(10));
    assert.ok(Number.isInteger(n.id) && n.title && n.body);
  }
  assert.equal(s[0].body, '3 günlük serin bitmesin, ödülün hazır 🎁');
  assert.ok(!adlar(L).includes('requestPermissions'), 'planlarken izin penceresi açılmaz');
});

test('Android kanalı sessiz ve planlamadan önce kurulur; iPhone\'da kanal yok, hatası planlamayı düşürmez', async () => {
  const L = sahteLN(); await kurulu(L, ozet()).olay(false);
  assert.deepEqual(L.calls.find(c => c[0] === 'createChannel')[1], { id: 'dolmus', name: 'Hatırlatmalar', importance: 2 });
  assert.ok(adlar(L).indexOf('createChannel') < adlar(L).indexOf('schedule'));
  const I = sahteLN(); I.createChannel = async () => { throw new Error('UNIMPLEMENTED'); };
  await kurulu(I, ozet()).olay(false); assert.equal(I.pending.length, 7);
});

test('izin yokken schedule çağrılmaz (eklenti schedule içinde kendisi izin isterdi)', async () => {
  for (const display of ['prompt', 'prompt-with-rationale', 'denied']) {
    const L = sahteLN({ display }), b = kurulu(L, ozet());
    await b.olay(false);
    assert.ok(!adlar(L).includes('schedule'), display);
    assert.ok(!adlar(L).includes('requestPermissions'), display);
  }
});

test('kapalı anahtar ya da bağlanmamış oyun planlamaz', async () => {
  const L = sahteLN(), b = kurulu(L, ozet({ acik: false }));
  await b.olay(false);
  assert.deepEqual(adlar(L), [], 'kapalıyken eklentiye hiç gidilmez');
  const L2 = sahteLN(), b2 = kurulu(L2, null);
  await b2.olay(false);
  assert.deepEqual(adlar(L2), []);
  const L3 = sahteLN(), b3 = kurulu(L3, () => { throw new Error('bozuk'); });
  await b3.olay(false);
  assert.ok(!adlar(L3).includes('schedule'));
});

test('açılışta ve öne gelince bekleyenler iptal edilir, gösterilmiş olanlar temizlenir', async () => {
  const L = sahteLN({ pending: [{ id: 7101 }, { id: 7103 }] }), b = kurulu(L, ozet());
  await b.basla();
  assert.deepEqual(L.calls.find(c => c[0] === 'cancel')[1], { notifications: [{ id: 7101 }, { id: 7103 }] });
  assert.ok(adlar(L).includes('removeAllDelivered'));
  L.calls.length = 0;
  await b.basla(); // bekleyen yok: boş listeyle cancel çağrılmaz (eklenti boş listeyi reddeder)
  assert.ok(!adlar(L).includes('cancel'));
  await b.olay(false); assert.equal(L.pending.length, 7);
  await b.olay(true); assert.equal(L.pending.length, 0);
});

test('hızlı arka plan → ön plan: işler sırayla, sonunda bekleyen kalmaz', async () => {
  const L = sahteLN(), b = kurulu(L, ozet());
  const a = b.olay(false), c = b.olay(true);
  await Promise.all([a, c]);
  assert.equal(L.pending.length, 0);
  assert.ok(adlar(L).indexOf('schedule') < adlar(L).lastIndexOf('getPending'));
});

test('izin(): durum; iste(): yalnız çağrılınca sistem izni; eklenti hatası oyunu düşürmez', async () => {
  const L = sahteLN({ display: 'prompt' }), b = kurulu(L, ozet());
  assert.equal(await b.izin(), 'prompt');
  assert.equal(await b.iste(), true);
  assert.equal(await b.izin(), 'granted');
  const R = sahteLN({ display: 'denied' });
  assert.equal(await kurulu(R).iste(), false);
  const bozuk = { checkPermissions: () => Promise.reject(new Error('x')), requestPermissions: () => Promise.reject(new Error('x')), getPending: () => Promise.reject(new Error('x')) };
  const k = createBildirim({ LN: bozuk }); k.bagla(ozet());
  assert.equal(await k.izin(), 'denied'); assert.equal(await k.iste(), false);
  await k.basla(); await k.olay(false);
});

// ---- Oyundaki ön soru kuralı (SAF.bildirimSor) ----
test('ön soru: ilk açılışta sorulmaz; 1. bölüm bitince ya da ilk günlük ödülde sorulur', () => {
  const s = SAF.bildirimSor, G = 864e5, t0 = T(10);
  assert.equal(s({ acik: null, sor: null, odulAlindi: false, enYuksek: 1, simdi: t0 }), false);
  assert.equal(s({ acik: null, sor: null, odulAlindi: false, enYuksek: 2, simdi: t0 }), true);
  assert.equal(s({ acik: null, sor: null, odulAlindi: true, enYuksek: 1, simdi: t0 }), true);
  // "Şimdi değil": 3 günde bir, en çok 3 kez
  assert.equal(s({ acik: null, sor: { n: 1, t: t0 }, odulAlindi: true, enYuksek: 9, simdi: t0 + 2 * G }), false);
  assert.equal(s({ acik: null, sor: { n: 1, t: t0 }, odulAlindi: true, enYuksek: 9, simdi: t0 + 3 * G }), true);
  assert.equal(s({ acik: null, sor: { n: 2, t: t0 }, odulAlindi: true, enYuksek: 9, simdi: t0 + 3 * G }), true);
  assert.equal(s({ acik: null, sor: { n: 3, t: t0 }, odulAlindi: true, enYuksek: 9, simdi: t0 + 99 * G }), false);
  // Oyuncu karar verdiyse (Evet dedi ya da Ayarlar'dan açıp kapadı) bir daha sorulmaz
  assert.equal(s({ acik: true, sor: null, odulAlindi: true, enYuksek: 9, simdi: t0 }), false);
  assert.equal(s({ acik: false, sor: null, odulAlindi: true, enYuksek: 9, simdi: t0 }), false);
});

// ---- Yerel projeler ----
test('Android: tam zamanlı alarm izni uygulamaya girmez; bildirim izni eklentiden gelir', () => {
  const app = readFileSync('android/app/src/main/AndroidManifest.xml', 'utf8');
  const plugin = readFileSync('node_modules/@capacitor/local-notifications/android/src/main/AndroidManifest.xml', 'utf8');
  assert.match(plugin, /android\.permission\.POST_NOTIFICATIONS/, 'eklenti POST_NOTIFICATIONS bildirmiyorsa uygulama manifestine ekleyin');
  const exact = [...app.matchAll(/<uses-permission[^>]*(SCHEDULE_EXACT_ALARM|USE_EXACT_ALARM)[^>]*>/g)];
  assert.ok(exact.length >= 1 || !/EXACT_ALARM/.test(plugin), 'eklenti SCHEDULE_EXACT_ALARM getiriyor: uygulama manifestinde tools:node="remove" ile çıkarılmalı');
  for (const m of exact) assert.match(m[0], /tools:node="remove"/, m[0]);
  assert.match(app, /xmlns:tools=/);
});

test('eklenti iki yerel projede de kayıtlı; kabuk window.ddBildirim tanımlar', () => {
  assert.match(readFileSync('android/capacitor.settings.gradle', 'utf8'), /capacitor-local-notifications/);
  assert.match(readFileSync('android/app/capacitor.build.gradle', 'utf8'), /capacitor-local-notifications/);
  assert.match(readFileSync('ios/App/CapApp-SPM/Package.swift', 'utf8'), /CapacitorLocalNotifications/);
  assert.match(readFileSync('native/shim.js', 'utf8'), /window\.ddBildirim\s*=/);
  assert.match(readFileSync('www/native-shim.js', 'utf8'), /ddBildirim/, 'npm run shim');
});
