// navigator.vibrate deseni → telefonun dokunsal vuruşları (Capacitor Haptics).
// Desen: sayı ya da [titreşim, ara, titreşim, ...] (ms). Her titreşim bir vuruş olur;
// süresine göre hafif/orta/güçlü, 120 ms ve üstü gerçek titreşim (LONG). Başlangıç = önceki titreşim + aralar toplamı.
// Eşikler 2026-12-19'da yükseltildi: hafif vuruşlar iPhone'da hissedilmiyordu (Tuğçe: "titreşim açık ama titremiyor").
// 2026-12-21 (Tuğçe yine hissetmedi, Begim: "daha fazla titresin"): hafif vuruş yok; 10 ms'ye kadar orta, üstü güçlü.
export function pulses(p) {
  const arr = Array.isArray(p) ? p : [p];
  const out = [];
  let t = 0;
  arr.forEach((ms, i) => {
    const d = Math.max(0, Number(ms) || 0);
    if (i % 2 === 0 && d > 0) out.push({ at: t, style: d <= 10 ? 'MEDIUM' : d < 120 ? 'HEAVY' : 'LONG' });
    t += d;
  });
  return out;
}
