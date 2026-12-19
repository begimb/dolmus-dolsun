// navigator.vibrate deseni → iOS dokunsal vuruşları.
// Desen: sayı ya da [titreşim, ara, titreşim, ...] (ms). Her titreşim bir vuruş olur;
// süresine göre hafif/orta/güçlü, başlangıcı önceki titreşim + aralar toplamı.
export function pulses(p) {
  const arr = Array.isArray(p) ? p : [p];
  const out = [];
  let t = 0;
  arr.forEach((ms, i) => {
    const d = Math.max(0, Number(ms) || 0);
    if (i % 2 === 0 && d > 0) out.push({ at: t, style: d <= 15 ? 'LIGHT' : d <= 40 ? 'MEDIUM' : 'HEAVY' });
    t += d;
  });
  return out;
}
