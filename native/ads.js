// Uygulama içi reklamlar (AdMob, @capacitor-community/admob). shim.js yalnız uygulamada (Capacitor) çağırır;
// tarayıcıda/PWA'da window.ddAds tanımlanmaz ve oyun eski sahte reklam akışını kullanır.
//
// window.ddAds = {
//   rewarded(onReward, onFail)  → ödül YALNIZ eklentinin "Rewarded" olayından sonra (reklam kapanınca) verilir.
//                                 onFail(neden): 'unavailable' (yüklenemedi/gösterilemedi), 'cancel' (yarıda kapatıldı), 'busy'.
//   interstitialAfterLevel(n)   → Promise<boolean>; sıklık kuralı (adcap.js) izin verirse geçiş reklamı gösterir,
//                                 reklam kapanınca (ya da gösterilmezse hemen) çözülür.
//   privacyRequired()           → UMP "gizlilik seçenekleri" girişi istiyorsa (AEA/İngiltere) true: Ayarlar'da düğme gösterilir.
//   showPrivacyOptions()        → Promise<boolean>; oyuncunun reklam iznini değiştirebileceği Google formunu açar.
// }
//
// GERÇEK REKLAMLAR YALNIZ MAĞAZA DERLEMESİNDE (README "Reklamlar"). Kodda elle true yapılmaz:
//  - ADS_LIVE derleme anında belirlenir: scripts/build_shim.mjs, DD_ADS_LIVE=1 görürse esbuild ile
//    __DD_ADS_LIVE__=true gömer; başka her durumda (yerel, CI, test.yml, Node testleri) false → Google test reklamları.
//  - Çalışma anında ikinci kilit (resolveLive): debug derlemede (Android debuggable APK, iOS Debug/simülatör)
//    Capacitor.DEBUG=true olur ve ADS_LIVE true olsa bile test birimleri istenir.
import * as cap from './adcap.js';

/* global __DD_ADS_LIVE__ */
export const ADS_LIVE = typeof __DD_ADS_LIVE__ !== 'undefined' && __DD_ADS_LIVE__ === true;

// Gerçek birim yalnız: derleme canlı istendiyse VE uygulama debug derlemesi değilse.
export function resolveLive({ buildLive = ADS_LIVE, debug = false } = {}) {
  return buildLive === true && debug !== true;
}

export const IDS = {
  android: { rewarded: 'ca-app-pub-2412456517134353/1587114958', interstitial: 'ca-app-pub-2412456517134353/2853607939' },
  ios: { rewarded: 'ca-app-pub-2412456517134353/7298093286', interstitial: 'ca-app-pub-2412456517134353/8955981851' },
};

// Google'ın herkese açık örnek birimleri. ADS_LIVE=false iken bunlar istenir: eklenti, cihaz "test cihazı"
// sayıldığında (her emülatör/simülatör) isTesting'e bakmadan bizim adId'yi gönderir; onaylanmamış gerçek
// birimler de HttpError 400 verir. Örnek birimler her cihazda test reklamı döndürür.
export const TEST_IDS = {
  android: { rewarded: 'ca-app-pub-3940256099942544/5224354917', interstitial: 'ca-app-pub-3940256099942544/1033173712' },
  ios: { rewarded: 'ca-app-pub-3940256099942544/1712485313', interstitial: 'ca-app-pub-3940256099942544/4411468910' },
};

// Eklentinin olay adları (RewardAdPluginEvents / InterstitialAdPluginEvents ile aynı).
export const EV = {
  rewLoaded: 'onRewardedVideoAdLoaded', rewFailedToLoad: 'onRewardedVideoAdFailedToLoad', rewReward: 'onRewardedVideoAdReward',
  rewDismissed: 'onRewardedVideoAdDismissed', rewFailedToShow: 'onRewardedVideoAdFailedToShow',
  intShowed: 'interstitialAdShowed', intDismissed: 'interstitialAdDismissed', intFailedToShow: 'interstitialAdFailedToShow',
};

export function createAds({ AdMob, platform, storage, live = ADS_LIVE, now = () => Date.now(), loadWaitMs = 8000, stuckMs = 90000, attMs = 500, attMaxMs = 600000, log = () => {} }) {
  const ids = (live ? IDS : TEST_IDS)[platform === 'ios' ? 'ios' : 'android'];
  const isTesting = !live;
  let npa = false;
  let privacyReq = false;
  let ready = Promise.resolve(false);
  let ok = false; // izin akışı bitti ve reklam istenebilir: bu olmadan hiçbir reklam isteği gitmez, yüklenmiş reklam gösterilmez
  const loaded = { rew: false, int: false };
  const loading = { rew: null, int: null };
  let rew = null; // ekrandaki/yüklenen ödüllü reklam oturumu
  let intFinish = null; // ekrandaki geçiş reklamı bitince

  const wait = ms => new Promise(r => setTimeout(() => r(false), ms));

  function prep(k) {
    if (!ok) return Promise.resolve(false);
    if (loaded[k]) return Promise.resolve(true);
    if (!loading[k]) {
      const opts = { adId: k === 'rew' ? ids.rewarded : ids.interstitial, isTesting, npa };
      loading[k] = (k === 'rew' ? AdMob.prepareRewardVideoAd(opts) : AdMob.prepareInterstitial(opts))
        .then(() => { loaded[k] = true; return true; }, e => { log('reklam yüklenemedi', k, e && e.message); return false; })
        .finally(() => { loading[k] = null; });
    }
    return loading[k];
  }

  function bumpCap(fn) { cap.save(storage, fn(cap.load(storage))); }

  async function init() {
    // 1) UMP izin akışı (her açılışta)
    let consent = null;
    try {
      consent = await AdMob.requestConsentInfo();
      if (consent.isConsentFormAvailable && consent.status === 'REQUIRED') consent = await AdMob.showConsentForm();
    } catch (e) { log('izin bilgisi alınamadı', e && e.message); }
    privacyReq = !!consent && consent.privacyOptionsRequirementStatus === 'REQUIRED';
    if (consent && !consent.canRequestAds) return false;
    if (!consent) npa = true; // izin durumu bilinmiyor: kişiselleştirilmemiş reklam iste
    // 2) iOS ATT: UMP'nin IDFA mesajı göstermediyse biz soralım
    if (platform === 'ios') {
      try {
        // İstek, pencere açıkken de dönebiliyor (iOS): karar durumdan okunur. Sayfaya dokunuş ulaşıyorsa üstte pencere yok demektir: beklenmez
        const asked = async () => (await AdMob.trackingAuthorizationStatus()).status === 'notDetermined';
        if (await asked()) {
          await AdMob.requestTrackingAuthorization();
          const t0 = now(); let touched = false; const d = () => { touched = now() - t0 > attMs * 6; };
          globalThis.addEventListener?.('pointerdown', d, true);
          try { while (!touched && now() - t0 < attMaxMs && await asked()) await new Promise(r => setTimeout(r, attMs)); } finally { globalThis.removeEventListener?.('pointerdown', d, true); }
        }
      } catch (e) { log('ATT', e && e.message); }
    }
    // 3) SDK + olaylar + önceden yükleme
    await AdMob.initialize({ maxAdContentRating: 'General' });
    await Promise.all([
      AdMob.addListener(EV.rewReward, () => { if (rew) { rew.got = true; bumpCap(s => cap.noteRewarded(s, now())); } }),
      AdMob.addListener(EV.rewDismissed, () => { loaded.rew = false; if (rew) rew.finish(rew.got ? 'ok' : 'cancel'); prep('rew'); }),
      AdMob.addListener(EV.rewFailedToShow, () => { loaded.rew = false; if (rew) rew.finish(rew.got ? 'ok' : 'unavailable'); prep('rew'); }),
      AdMob.addListener(EV.intShowed, () => bumpCap(s => cap.noteShown(s, now()))),
      AdMob.addListener(EV.intDismissed, () => { loaded.int = false; if (intFinish) intFinish(true); prep('int'); }),
      AdMob.addListener(EV.intFailedToShow, () => { loaded.int = false; if (intFinish) intFinish(false); prep('int'); }),
    ]);
    ok = true;
    prep('rew'); prep('int');
    return true;
  }

  let started = false;
  function start() { if (!started) { started = true; ready = init().catch(e => { log('reklam başlatılamadı', e && e.message); return false; }); } return ready; }

  // Açılışta çağrılır: izin formu ya da ATT penceresi çıkmayacaksa hemen başlatır. Çıkacaksa oyunu örtmesin diye
  // ilk reklam fırsatına bırakır: ödüllü reklam düğmesine ilk basış ya da geçiş reklamı serbest kalmadan önceki bölüm sonu.
  async function startQuiet() {
    try {
      const c = await AdMob.requestConsentInfo();
      if (c.status === 'REQUIRED' && c.isConsentFormAvailable) return false;
      if (platform === 'ios' && (await AdMob.trackingAuthorizationStatus()).status === 'notDetermined') return false;
    } catch (e) { log('izin bilgisi alınamadı', e && e.message); return false; }
    return start();
  }

  function rewarded(onReward, onFail) {
    const fail = why => { if (onFail) try { onFail(why); } catch (e) { log(e); } };
    if (rew || intFinish) { fail('busy'); return; }
    const s = rew = { got: false, done: false, timer: 0 };
    s.finish = res => {
      if (s.done) return;
      s.done = true; clearTimeout(s.timer); if (rew === s) rew = null;
      if (res === 'ok' && s.got) onReward(); else fail(res === 'ok' ? 'cancel' : res);
    };
    (async () => {
      if (!(await start())) return s.finish('unavailable');
      if (!(await Promise.race([prep('rew'), wait(loadWaitMs)]))) return s.finish('unavailable');
      if (s.done) return;
      try {
        await AdMob.showRewardVideoAd();
        // Ödül olayla geldi; reklam kapanınca (Dismissed) verilir. Kapanma olayı kaybolursa takılı kalmasın:
        s.timer = setTimeout(() => s.finish('ok'), stuckMs);
      } catch (e) {
        const cancelled = e && e.code === 'REWARDED_AD_CANCELLED';
        s.finish(cancelled ? 'cancel' : 'unavailable');
        if (!cancelled) { loaded.rew = false; prep('rew'); }
      }
    })();
  }

  function interstitialAfterLevel(levelNo, { lost = false } = {}) {
    const st = cap.noteLevelDone(cap.load(storage));
    cap.save(storage, st);
    // İzin penceresi bölüm sonunda, ilk geçiş reklamından önce. Söz, pencere kapanınca çözülür: oyun sonraki bölümü (ve saati) o zaman başlatır.
    if (!started && levelNo >= cap.RULES.freeLevels - 1) return new Promise(r => { const t = setTimeout(r, stuckMs); start().then(() => { clearTimeout(t); r(); }, () => { clearTimeout(t); r(); }); }).then(() => false);
    if (!ok) return Promise.resolve(false);
    if (!loaded.int) { prep('int'); return Promise.resolve(false); }
    if (rew || intFinish || !cap.canShow(st, { levelNo, now: now(), lost })) return Promise.resolve(false);
    return new Promise(resolve => {
      let timer = 0;
      const fin = shown => { if (intFinish !== fin) return; intFinish = null; clearTimeout(timer); resolve(shown); };
      intFinish = fin;
      timer = setTimeout(() => fin(true), stuckMs);
      AdMob.showInterstitial().catch(() => { loaded.int = false; fin(false); prep('int'); });
    });
  }

  function privacyRequired() { return privacyReq; }

  function showPrivacyOptions() {
    return AdMob.showPrivacyOptionsForm().then(() => true, e => { log('gizlilik formu açılamadı', e && e.message); return false; });
  }

  return { start, startQuiet, rewarded, interstitialAfterLevel, privacyRequired, showPrivacyOptions };
}
