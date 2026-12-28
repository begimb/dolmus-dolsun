// Geçiş reklamı sıklık sınırlayıcısı (saf mantık; reklam SDK'sına dokunmaz).
// Kurallar (studio/plan/reklam.md): ilk 8 bölümde yok; en az 3 bölümde bir; son gösterimden en az 120 sn;
// günde en fazla 6; son 60 sn içinde ödüllü reklam izlendiyse yok; kayıp ekranında asla.
// Bu sayılar yerleşik değerlerdir; uzaktan ayar onları yalnız dar bir aralıkta oynatabilir (aşağıda kuralKur).
const YERLESIK = Object.freeze({ freeLevels: 8, everyLevels: 3, gapMs: 120000, dailyMax: 6, rewardQuietMs: 60000 });
export const RULES = { ...YERLESIK };
// Uzaktan ayar (www/ayar.json): kurallar yalnız oyundaki tek doğrulayıcıdan (SAF.ayarDogrula; sınırlar orada) geçmiş
// değerlerle değişir: shim.js açılışta window.ddAyar.reklam'ı verir. Eksik ya da bozuk bir şey gelirse tümü yerleşik kalır.
export function kuralKur(r) {
  const tam = !!r && typeof r === 'object' && Object.keys(YERLESIK).every(k => Number.isSafeInteger(r[k]) && r[k] >= 0);
  for (const k of Object.keys(YERLESIK)) RULES[k] = tam ? r[k] : YERLESIK[k];
  return RULES;
}
export const KEY = 'dd_adcap';

// Yerel tarih (YYYY-AA-GG): "gün" oyuncunun saatine göre döner.
export function dayOf(now) {
  const d = new Date(now);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function fresh() {
  // sinceShown: son geçiş reklamından beri biten bölüm sayısı (hiç gösterilmediyse kural engellemesin diye büyük başlar)
  return { day: '', today: 0, lastShown: 0, lastRewarded: 0, sinceShown: RULES.everyLevels };
}

export function load(storage) {
  try {
    const s = JSON.parse(storage.getItem(KEY) || 'null');
    if (s && typeof s === 'object') return { ...fresh(), ...s };
  } catch (e) { /* bozuk kayıt: sıfırdan başla */ }
  return fresh();
}

export function save(storage, st) {
  try { storage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* depolama dolu/kapalı */ }
}

// Bir bölüm bitti ("Sonraki bölüm"e basıldı): sayaç artar.
export function noteLevelDone(st) {
  return { ...st, sinceShown: st.sinceShown + 1 };
}

// Gösterilmeli mi? ctx: { levelNo, now, lost }
export function canShow(st, { levelNo, now, lost = false }) {
  if (lost) return false;
  if (!(levelNo > RULES.freeLevels)) return false;
  if (st.sinceShown < RULES.everyLevels) return false;
  if (st.lastShown && now - st.lastShown < RULES.gapMs) return false;
  if (st.lastRewarded && now - st.lastRewarded < RULES.rewardQuietMs) return false;
  const today = st.day === dayOf(now) ? st.today : 0;
  if (today >= RULES.dailyMax) return false;
  return true;
}

export function noteShown(st, now) {
  const day = dayOf(now);
  return { ...st, day, today: (st.day === day ? st.today : 0) + 1, lastShown: now, sinceShown: 0 };
}

export function noteRewarded(st, now) {
  return { ...st, lastRewarded: now };
}
