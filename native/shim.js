// Dolmuş Dolsun yerel kabuk eklentisi. Oyunun HTML'i değiştirilmez; bu dosya yalnız uygulama içinde
// tarayıcıda olmayan iki şeyi tamamlar:
//  1) Titreşim: navigator.vibrate her zaman Capacitor Haptics'e yönlenir (iOS'ta yok, Android'de güvenilmez).
//  2) Uygulama arka plandan dönünce AudioContext "interrupted"/"suspended" kalır → yeniden başlatılır.
//  4) Paylaşma: window.ddShare → telefonun paylaşma menüsü (Android WebView'de navigator.share yok).
//  3) Gerçek reklamlar (AdMob): window.ddAds (native/ads.js). Tarayıcıda tanımlanmaz, oyun sahte akışı kullanır.
//  4) Yerel bildirimle geri çağırma: window.ddBildirim (native/bildirim.js). Tarayıcıda tanımlanmaz, oyun özelliği gizler.
//  5) Mağaza puanı isteme: window.ddPuan (sistem penceresi; ne zaman sorulacağına oyun karar verir).
//  6) Kalıcı yedek: window.ddYedek (Preferences). Oyun yalnız bulut hesabının anahtarını yazar: WebView deposu silinirse ilerleme kaybolmasın.
import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { App } from '@capacitor/app';
import { Share } from '@capacitor/share';
import { AdMob } from '@capacitor-community/admob';
import { LocalNotifications } from '@capacitor/local-notifications';
import { InAppReview } from '@capacitor-community/in-app-review';
import { Preferences } from '@capacitor/preferences';
import { pulses } from './pattern.js';
import { createAds, resolveLive, ADS_LIVE } from './ads.js';
import { createBildirim } from './bildirim.js';
import { kuralKur } from './adcap.js';
import { geri } from './geri.js';

if (Capacitor.isNativePlatform()) {
  // Uygulamada titreşim her zaman Haptics ile: iOS'ta navigator.vibrate yok, Android WebView'deki ise
  // dokunuş etkinliği kuralları yüzünden sessizce düşebiliyor. Uzun titreşim (≥120 ms) gerçek motoru çalıştırır.
  // Uzun vuruşta motorun yanında güçlü dokunuş da çalar: Core Haptics motoru açılamazsa bile his kaybolmaz.
  navigator.vibrate = function (p) {
    pulses(p).forEach(({ at, style }) => setTimeout(() => {
      if (style === 'LONG') Haptics.vibrate({ duration: 250 }).catch(() => {});
      Haptics.impact({ style: style === 'MEDIUM' ? ImpactStyle.Medium : ImpactStyle.Heavy }).catch(() => {});
    }, at));
    return true;
  };

  window.ddShare = ({ text, url }) => Share.share({ text, url });
  // Yalnız bulut kaydının hesap anahtarı (ddb_hesap) yazılabilir: başka hiçbir şey bu depoya (ve onunla cihaz yedeğine) girmez.
  const yedekAd = key => key === 'ddb_hesap' ? Promise.resolve(key) : Promise.reject(new Error('yedek: bilinmeyen anahtar'));
  window.ddYedek = { al: k => yedekAd(k).then(key => Preferences.get({ key })).then(r => r.value), koy: (k, value) => yedekAd(k).then(key => Preferences.set({ key, value })), sil: k => yedekAd(k).then(key => Preferences.remove({ key })) };

  // Android'de Capacitor sayfa açılırken dinleyicileri bir kez sıfırlar (Bridge.reset): erken kaydolan silinir, o yüzden yüklendikten sonra.
  const yuklu = f => document.readyState === 'complete' ? f() : window.addEventListener('load', f, { once: true });
  const dinle = (ad, f) => yuklu(() => setTimeout(() => App.addListener(ad, f), 600));
  if (Capacitor.getPlatform() === 'android') dinle('backButton', () => geri(document, () => App.minimizeApp()));

  const contexts = new Set();
  const wrap = (Orig) => Orig && class extends Orig { constructor(...a) { super(...a); contexts.add(this); } };
  if (window.AudioContext) window.AudioContext = wrap(window.AudioContext);
  if (window.webkitAudioContext) window.webkitAudioContext = wrap(window.webkitAudioContext);
  const resumeAll = () => contexts.forEach((c) => { if (c.state !== 'running' && c.state !== 'closed') c.resume().catch(() => {}); });

  dinle('appStateChange', ({ isActive }) => { if (isActive) resumeAll(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) resumeAll(); });
  // iOS bazen kullanıcı dokunuşu olmadan devam ettirmez: dönüşten sonraki ilk dokunuşta da dene.
  window.addEventListener('pointerdown', resumeAll, { capture: true, passive: true });

  try {
    // Capacitor.DEBUG: Android'de APK debuggable ise, iOS'ta Debug yapılandırmasında (simülatör dahil) true.
    const debug = Capacitor.DEBUG === true;
    const live = resolveLive({ buildLive: ADS_LIVE, debug });
    if (ADS_LIVE && !live) console.warn('[ddAds] debug derlemesi: canlı derleme olsa da test reklamı isteniyor');
    kuralKur(window.ddAyar && window.ddAyar.reklam); // uzaktan ayar: oyunun doğruladığı reklam sıklığı (yoksa yerleşik)
    const ads = createAds({ AdMob, platform: Capacitor.getPlatform(), storage: window.localStorage, live, log: (...a) => console.warn('[ddAds]', ...a) });
    window.ddAds = { rewarded: ads.rewarded, interstitialAfterLevel: ads.interstitialAfterLevel, privacyRequired: ads.privacyRequired, showPrivacyOptions: ads.showPrivacyOptions };
    // İzin formu/ATT penceresi açılışta çıkmaz: gerekmiyorsa sessizce başlar, gerekiyorsa ilk reklam fırsatında sorulur
    yuklu(() => setTimeout(() => ads.startQuiet(), 1200));
  } catch (e) { console.warn('[ddAds] kurulamadı', e); }

  try {
    // Açılışta ve öne gelince bekleyen bildirimler iptal edilir; arka plana geçerken oyunun verdiği özetle yeniden planlanır.
    const bld = createBildirim({ LN: LocalNotifications, log: (...a) => console.warn('[ddBildirim]', ...a) });
    window.ddBildirim = { izin: bld.izin, iste: bld.iste, bagla: bld.bagla };
    bld.basla();
    dinle('appStateChange', ({ isActive }) => { bld.olay(isActive); });
  } catch (e) { console.warn('[ddBildirim] kurulamadı', e); }

  // Mağaza puanı: oyun iyi bir anda çağırır (kural oyunda, SAF.puanSor); pencereyi sistem gösterir ya da göstermez.
  window.ddPuan = () => { InAppReview.requestReview().catch(() => {}); };
}
