// Püskül'ün ödüllü reklamları (AdMob, @capacitor-community/admob). Ekrandan bağımsızdır; test/puskul-reklam.test.js sahte köprüyle dener.
// - Yalnız uygulamada çalışır: tarayıcıda/PWA'da yerel() null döner, oyun hiçbir reklam düğmesi çizmez. Sahte reklam yoktur.
// - Yalnız ödüllü reklam vardır; geçiş (araya giren) reklamı yoktur.
// - odullu() ancak eklentinin "ödül kazanıldı" olayı geldikten SONRA ve reklam KAPANINCA 'ok' döner. Öbür sonuçlar ödül vermez:
//   'iptal' (yarıda kapatıldı), 'yok' (yüklenemedi, gösterilemedi, izin yok), 'mesgul' (bir reklam zaten açık).
// - İzin kapalı başlar: Google'ın izin bilgisi alınamazsa ya da "reklam istenebilir" demezse o oturumda SDK başlatılmaz,
//   izleme izni sorulmaz, reklam istenmez; düğmeler "Reklam şu an yok" der.
// - GERÇEK REKLAM YALNIZ MAĞAZA DERLEMESİNDE (README "Reklamlar"): depodaki kod hep Google'ın örnek birimlerini ister.
(function (root) {
  // Mağaza derlemesinde uygulama/kopyala.mjs (PUSKUL_ADS_LIVE=1) bu satırı www kopyasında true yazar. Burada elle değiştirilmez.
  const DERLEME_CANLI = false;
  const ORNEK = 'ca-app-pub-3940256099942544';
  // Tek yapılandırma. Uygulama kimlikleri (~ işaretli) yerel projededir: android strings.xml admob_app_id, ios Info.plist GADApplicationIdentifier.
  const AYAR = {
    // Püskül'ün gerçek ödüllü reklam birimleri. Yalnız canlı bayraklı mağaza derlemesinde ve debug olmayan uygulamada istenir
    canli: { android: { odullu: 'ca-app-pub-2412456517134353/9087232388' }, ios: { odullu: 'ca-app-pub-2412456517134353/9646148931' } },
    // Google'ın herkese açık örnek birimleri: her cihazda test reklamı döner
    test: { android: { odullu: ORNEK + '/5224354917' }, ios: { odullu: ORNEK + '/1712485313' } }
  };
  // Eklentinin olay adları (RewardAdPluginEvents ile aynı)
  const EV = { odul: 'onRewardedVideoAdReward', kapandi: 'onRewardedVideoAdDismissed', gosterilemedi: 'onRewardedVideoAdFailedToShow' };
  const gercek = id => /^ca-app-pub-\d{16}\/\d{10}$/.test(id || '') && !id.startsWith(ORNEK);
  // Canlı reklam bozuk ya da örnek kimlikle açılamaz
  function koru(canli = DERLEME_CANLI, ayar = AYAR) {
    if (canli === true) for (const p of ['android', 'ios']) if (!gercek(ayar.canli[p].odullu)) throw new Error(`Püskül reklam: ${p} ödüllü birim kimliği yok ya da örnek (reklam.js AYAR.canli)`);
    return true;
  }
  // Gerçek birim yalnız: derleme canlı istendiyse VE uygulama debug derlemesi değilse (emülatör, simülatör, test APK'sı hep test reklamı)
  const canliMi = ({ derleme = DERLEME_CANLI, debug = false } = {}) => derleme === true && debug !== true;

  // cagir(is, veri) eklenti metodunu çağırır (söz döner), dinle(olay, f) eklenti olayına kaydolur
  function kur({ cagir, dinle, platform, canli = false, ayar = AYAR, bekleMs = 8000, takiliMs = 600000, attMs = 500, omurMs = 3000000, simdi = Date.now, log = () => {}, pencere = () => {} }) {
    koru(canli, ayar);
    const ios = platform === 'ios', adId = (canli ? ayar.canli : ayar.test)[ios ? 'ios' : 'android'].odullu;
    let gizlilik = false, hazir = Promise.resolve(false), aciliyor = false, hata = false, dinlendi = false, yuklu = false, yukZaman = 0, yukleniyor = null, otr = null;
    const bekle = ms => new Promise(r => setTimeout(() => r(false), ms));
    function yukle() {
      // Yüklü reklam 1 saatte eskir (Google); 50 dakikadan eskiyse yenisi istenir
      if (yuklu && simdi() - yukZaman > omurMs) yuklu = false;
      if (yuklu) return Promise.resolve(true);
      if (!yukleniyor) yukleniyor = cagir('prepareRewardVideoAd', { adId, isTesting: !canli }).then(() => { yukZaman = simdi(); return (yuklu = true); }, e => { log('reklam yüklenemedi', e && e.message); return false; }).finally(() => { yukleniyor = null; });
      return yukleniyor;
    }
    // Gösterilen ya da gösterilemeyen reklam bir daha kullanılmaz: yenisi yüklenir
    let hazirMi = false; const dustu = () => { yuklu = false; if (hazirMi) yukle(); };
    // Ekranı kaplayan izin penceresi (form, ATT) açıkken oyuna haber verir: süre ve giriş durur
    const sor = async (is, bitene) => { pencere(true); try { const v = await cagir(is, {}); if (bitene) await bitene(); return v; } finally { pencere(false); } };
    // iOS izleme isteği pencere açıkken de dönebiliyor (cevap beklemeden): karar durumdan okunur. Sayfaya dokunuş ulaşıyorsa üstte pencere yok demektir: beklenmez
    const attSoruluyor = async () => (await cagir('trackingAuthorizationStatus', {})).status === 'notDetermined';
    const attKarari = async () => {
      const bas = simdi(); let dok = false; const d = () => { dok = simdi() - bas > attMs * 6; }; globalThis.addEventListener?.('pointerdown', d, true);
      try { while (!dok && simdi() - bas < takiliMs && await attSoruluyor()) await bekle(attMs); } finally { globalThis.removeEventListener?.('pointerdown', d, true); }
    };
    async function ac() {
      // 1) Google'ın izin akışı (UMP; AEA ve İngiltere'de form çıkar). Bilgi alınamazsa ya da izin yoksa burada biter
      let izin = await cagir('requestConsentInfo', {});
      if (izin && izin.isConsentFormAvailable && izin.status === 'REQUIRED') izin = await sor('showConsentForm');
      gizlilik = !!izin && izin.privacyOptionsRequirementStatus === 'REQUIRED';
      if (!izin || izin.canRequestAds !== true) return false;
      // 2) iPhone'da izleme izni (ATT): daha önce sorulmadıysa
      if (ios) try { if (await attSoruluyor()) await sor('requestTrackingAuthorization', attKarari); } catch (e) { log('izleme izni', e && e.message); }
      // 3) SDK, olaylar, ilk reklamı önceden yükle
      await cagir('initialize', { maxAdContentRating: 'General' });
      if (!dinlendi) {
        dinlendi = true;
        await Promise.all([
          dinle(EV.odul, () => { if (otr) otr.odul = true; }),
          dinle(EV.kapandi, () => { const o = otr; dustu(); if (o) o.bitir(o.odul ? 'ok' : 'iptal'); }),
          dinle(EV.gosterilemedi, () => { const o = otr; dustu(); if (o) o.bitir('yok'); })
        ]);
      }
      hazirMi = true; yukle(); return true;
    }
    const baslat = () => { aciliyor = true; hata = false; return (hazir = ac().catch(e => { hata = true; log('reklam başlatılamadı', e && e.message); return false; }).finally(() => { aciliyor = false; })); };
    // Açılış sürüyorsa ya da (ör. internetsiz açılışta) başarısız olduysa düğme süresiz beklemez: başarısızsa bir kez yeniden dener,
    // bekleMs içinde hazır olmazsa 'yok'
    async function hazirla() {
      if (await Promise.race([hazir, bekle(bekleMs)])) return true;
      if (aciliyor || !hata) return false; // izin verilmediyse yeniden sorulmaz; yalnız hata (ağ) yeniden denenir
      return Promise.race([baslat(), bekle(bekleMs)]);
    }
    function odullu() {
      if (otr) return Promise.resolve('mesgul');
      return new Promise(coz => {
        const o = otr = { odul: false, bitti: false, z: 0 };
        o.bitir = son => { if (o.bitti) return; o.bitti = true; clearTimeout(o.z); if (otr === o) otr = null; coz(son); };
        (async () => {
          if (!(await hazirla()) || !(await Promise.race([yukle(), bekle(bekleMs)]))) return o.bitir('yok');
          // Ödül olayla gelir, yalnız reklam kapanınca verilir; reklam açıkken hiçbir şey verilmez. Kapanma olayı çok uzun süre
          // (10 dk) gelmezse oturum temizlenir: ödül olayı gelmişse ödül verilir, gelmemişse verilmez. Zamanlayıcı gösterimden ÖNCE
          // kurulur: eklentide gösterim sözü ancak ödül kazanılınca çözülür
          if (!o.bitti) o.z = setTimeout(() => o.bitir(o.odul ? 'ok' : 'yok'), takiliMs);
          try { await cagir('showRewardVideoAd', {}); } catch (e) { const iptal = !!e && e.code === 'REWARDED_AD_CANCELLED'; if (!iptal) dustu(); o.bitir(iptal ? 'iptal' : 'yok'); }
        })();
      });
    }
    const gizlilikGerek = () => gizlilik;
    const gizlilikAc = () => cagir('showPrivacyOptionsForm', {}).then(() => true, e => { log('gizlilik formu açılamadı', e && e.message); return false; });
    return { baslat, odullu, gizlilikGerek, gizlilikAc };
  }

  // Uygulamada reklam nesnesini kurar. Tarayıcıda/PWA'da (Capacitor yerel değilse) null: reklam düğmesi hiç çizilmez
  function yerel(win, pencere) {
    const P = win && win.Capacitor; if (!P || !P.isNativePlatform || !P.isNativePlatform() || !P.nativePromise || !P.addListener) return null;
    const log = (...a) => { try { win.console.warn('[reklam]', ...a); } catch (e) {} };
    try { return kur({ cagir: (is, veri) => P.nativePromise('AdMob', is, veri || {}), dinle: (olay, f) => P.addListener('AdMob', olay, f), platform: P.getPlatform && P.getPlatform(), canli: canliMi({ debug: P.DEBUG === true }), log, pencere }); } catch (e) { log(e && e.message); return null; }
  }

  const api = { AYAR, EV, DERLEME_CANLI, canliMi, koru, kur, yerel };
  if (typeof module !== 'undefined') module.exports = api; else root.Reklam = api;
})(this);
