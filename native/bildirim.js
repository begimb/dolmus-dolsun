// Yerel bildirimle geri çağırma (@capacitor/local-notifications). Sunucu yok: bildirim cihazda zamanlanır.
// shim.js yalnız uygulamada (Capacitor) kurar; tarayıcıda/PWA'da window.ddBildirim tanımlanmaz ve oyun özelliği hiç göstermez.
//
// window.ddBildirim = {
//   izin()    → Promise<'granted'|'denied'|'prompt'|'prompt-with-rationale'>; sistem izni, pencere açmaz.
//   iste()    → Promise<boolean>; sistem izin penceresini açar (yalnız oyuncu "Evet" deyince çağrılır).
//   bagla(fn) → oyun durum özetini veren işlevi kaydeder: fn() = { acik, odulBugun, seri, hediyeAt, dil, ad }.
// }
//
// Kurallar (test/bildirim.test.js): takvim günü başına en çok 1 bildirim; 21:30-09:30 arası asla; en çok 7 bekleyen (begim 2026-12-30: girmediği her gün bir hatırlatma);
// son oynamadan 7 gün sonrasına bildirim yok. Uygulama açılınca/öne gelince bekleyenler iptal edilir, arka plana
// geçerken yeniden planlanır: oynayan oyuncuya bildirim gitmez.
//
// Ses: iPhone'da sessizdir (sound verilmez). Android kanalı da sessizdir (importance 2); eklentinin kendi kanalı sesle çalar.
//
// Android: tam zamanlı alarm KULLANILMAZ. Eklenti varsayılanı isExactNotification=true'dur ve Android 12+'da
// "Alarmlar ve hatırlatıcılar" ayar ekranını açar; burada her bildirim isExactNotification:false ile gider ve
// eklentinin getirdiği SCHEDULE_EXACT_ALARM izni uygulama manifestinde çıkarılır.

export const EN_COK = 7;
export const SON_GUN = 7;
export const SESSIZ = { bas: 21 * 60 + 30, son: 9 * 60 + 30, sabah: 10 };
export const IDS = { gunluk: 7101, gun2: 7102, gun3: 7103, gun4: 7104, gun5: 7105, gun6: 7106, gun7: 7107 };
// [son oynama gününden sonra kaçıncı gün, saat, dakika]
export const SAAT = { gunluk: [1, 19, 0], gun2: [2, 19, 0], gun3: [3, 18, 0], gun4: [4, 19, 0], gun5: [5, 19, 0], gun6: [6, 19, 0], gun7: [7, 18, 0] };
// Metin türü: g = günlük ödül, d = durakta bekleyen yolcular, o = özledik (yalnız hediye gerçekten hazırsa)
const TUR = { gunluk: 'g', gun2: 'd', gun3: 'o', gun4: 'g', gun5: 'd', gun6: 'g', gun7: 'o' };

export const METIN = {
  tr: { ad: 'Dolmuş Dolsun', gunluk: 'Günlük ödülün hazır 🎁', seri: n => `${n} günlük serin bitmesin, ödülün hazır 🎁`, ozledik: 'Özledik! Hediyen seni bekliyor 🎁', durak: 'Yolcular durakta seni bekliyor 🚏' },
  en: { ad: 'Crazy Riders', gunluk: 'Your daily reward is ready 🎁', seri: n => `Keep your ${n}-day streak going. Your reward is ready 🎁`, ozledik: 'We miss you! Your gift is waiting 🎁', durak: 'Passengers are waiting at the stop 🚏' },
};

// Yerel saatle kurulur (yaz saati geçişinde de duvar saati doğru kalır).
const gunSaat = (d, ek, sa, dk) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + ek, sa, dk, 0, 0);
const gunAdi = d => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

// 21:30-09:30 arasına düşen an, sıradaki sabah 10:00'a kayar.
export function sessizKaydir(d) {
  const m = d.getHours() * 60 + d.getMinutes();
  if (m >= SESSIZ.bas) return gunSaat(d, 1, SESSIZ.sabah, 0);
  if (m < SESSIZ.son) return gunSaat(d, 0, SESSIZ.sabah, 0);
  return d;
}

// Saf planlayıcı. simdi/sonOyun/hediyeAt: ms. odulBugun: günlük ödül bugün alındı mı. seri: dayStreak.
// Çıktı: [{ id, tur, at: Date, title, body }], zamana göre sıralı.
export function planla({ simdi, sonOyun = simdi, odulBugun = false, seri = 0, hediyeAt = 0, dil = 'tr', ad, saat = SAAT }) {
  const M = METIN[dil] || METIN.en, g0 = new Date(sonOyun);
  const sinir = gunSaat(g0, SON_GUN, 23, 59).getTime();
  // Seri yalnız ödül bugün alındıysa yarın sürer; 7. günden sonra tablo başa döner.
  const seriVar = odulBugun && seri >= 2 && seri < 7;
  const gunler = new Set(), out = [];
  for (const tur of Object.keys(saat)) {
    const at = sessizKaydir(gunSaat(g0, ...saat[tur]));
    const t = at.getTime();
    if (t <= simdi || t > sinir) continue;
    const k = TUR[tur] || 'o';
    if (k === 'o' && hediyeAt > t) continue; // "hediyen bekliyor" yalan olmasın
    if (gunler.has(gunAdi(at))) continue;
    gunler.add(gunAdi(at));
    out.push({ id: IDS[tur], tur, at, title: ad || M.ad, body: tur === 'gunluk' ? (seriVar ? M.seri(seri) : M.gunluk) : k === 'g' ? M.gunluk : k === 'd' ? M.durak : M.ozledik });
  }
  return out.sort((a, b) => a.at - b.at).slice(0, EN_COK);
}

// İnce eklenti sarmalayıcı. LN = LocalNotifications eklentisi (testte sahtesi).
export function createBildirim({ LN, simdi = () => Date.now(), log = () => {} }) {
  let kaynak = null;
  let sira = Promise.resolve();
  const sirayla = f => (sira = sira.then(f).catch(e => { log(e && e.message); }));

  const izin = () => Promise.resolve().then(() => LN.checkPermissions()).then(r => r.display, () => 'denied');
  const iste = () => Promise.resolve().then(() => LN.requestPermissions()).then(r => r.display === 'granted', () => false);

  async function temizle() {
    const p = await LN.getPending();
    const ids = ((p && p.notifications) || []).map(n => ({ id: n.id }));
    if (ids.length) await LN.cancel({ notifications: ids });
    await LN.removeAllDeliveredNotifications();
  }

  async function kur() {
    const o = kaynak && kaynak();
    if (!o || o.acik !== true) return;
    // Eklenti schedule() içinde izni kendisi ister: izin yoksa hiç çağırmayız (pencere yalnız oyuncu isteyince açılır).
    if ((await izin()) !== 'granted') return;
    const list = planla({ ...o, simdi: simdi() });
    if (!list.length) return;
    try { await LN.createChannel({ id: 'dolmus', name: o.dil === 'tr' ? 'Hatırlatmalar' : 'Reminders', importance: 2 }); } catch (e) { /* iPhone'da kanal yok */ }
    await LN.schedule({ notifications: list.map(n => ({ id: n.id, title: n.title, body: n.body, schedule: { at: n.at, allowWhileIdle: false }, isExactNotification: false, channelId: 'dolmus' })) });
  }

  return {
    izin, iste,
    bagla(fn) { kaynak = fn; },
    basla: () => sirayla(temizle),
    olay: aktif => sirayla(aktif ? temizle : kur),
  };
}
