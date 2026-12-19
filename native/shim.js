// Dolmuş Dolsun yerel kabuk eklentisi. Oyunun HTML'i değiştirilmez; bu dosya yalnız uygulama içinde
// tarayıcıda olmayan iki şeyi tamamlar:
//  1) iOS WKWebView'de navigator.vibrate yok → Capacitor Haptics ile aynı deseni çalar.
//  2) Uygulama arka plandan dönünce AudioContext "interrupted"/"suspended" kalır → yeniden başlatılır.
import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { App } from '@capacitor/app';
import { pulses } from './pattern.js';

if (Capacitor.isNativePlatform()) {
  if (typeof navigator.vibrate !== 'function') {
    navigator.vibrate = function (p) {
      pulses(p).forEach(({ at, style }) => setTimeout(() => { Haptics.impact({ style: ImpactStyle[style === 'LIGHT' ? 'Light' : style === 'MEDIUM' ? 'Medium' : 'Heavy'] }).catch(() => {}); }, at));
      return true;
    };
  }

  const contexts = new Set();
  const wrap = (Orig) => Orig && class extends Orig { constructor(...a) { super(...a); contexts.add(this); } };
  if (window.AudioContext) window.AudioContext = wrap(window.AudioContext);
  if (window.webkitAudioContext) window.webkitAudioContext = wrap(window.webkitAudioContext);
  const resumeAll = () => contexts.forEach((c) => { if (c.state !== 'running' && c.state !== 'closed') c.resume().catch(() => {}); });

  App.addListener('appStateChange', ({ isActive }) => { if (isActive) resumeAll(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) resumeAll(); });
  // iOS bazen kullanıcı dokunuşu olmadan devam ettirmez: dönüşten sonraki ilk dokunuşta da dene.
  window.addEventListener('pointerdown', resumeAll, { capture: true, passive: true });
}
