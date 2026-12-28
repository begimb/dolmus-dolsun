"""Artifact'tan gelen index.html'e PWA etiketlerini ekler. Kullanım: python3 inject_pwa.py girdi.html cikti.html [--autotest]
--autotest: yalnız test derlemesi için; oyunu kendi kendine oynayan test/e2e/autotest.js'i ekler (mağaza sürümüne girmez)."""
import json, os, re, shutil, sys
KOK = 'https://begimb.github.io/dolmus-dolsun/'
# Sekme ve arama sonucu başlığı; oyundaki sayfaAdi ile aynıdır (test/seo.test.js)
AD_EN = 'Crazy Riders: free bus stop puzzle game, play online'
AD_TR = 'Dolmuş Dolsun: yolcu bindirme bulmacası, hemen oyna'
ACIKLAMA = ('Crazy Riders (Dolmuş Dolsun in Türkiye) is a bus stop puzzle game: seat every rider in the vehicle of their color '
            'and clear the stop. 100 levels, 10 countries.')
# Yapısal veri: yalnız doğrulanabilen bilgiler. Mağaza bağlantısı, puan, fiyat, indirme sayısı yok.
LD = {'@context': 'https://schema.org', '@graph': [
    {'@type': 'Organization', '@id': KOK + '#studyo', 'name': 'Atlas Stüdyo'},
    {'@type': 'VideoGame', '@id': KOK + '#oyun', 'name': 'Crazy Riders', 'alternateName': 'Dolmuş Dolsun', 'description': ACIKLAMA,
     'url': KOK, 'image': KOK + 'tanitim/og.jpg', 'genre': 'Puzzle', 'gamePlatform': 'Web browser', 'playMode': 'SinglePlayer',
     'inLanguage': ['en', 'tr'], 'publisher': {'@id': KOK + '#studyo'}}]}
SEO = ''.join(x + '\n' for x in [
    '<meta name="description" content="%s">' % ACIKLAMA,
    '<link rel="canonical" href="%s">' % KOK,
    '<meta property="og:type" content="website"><meta property="og:site_name" content="Crazy Riders">',
    '<meta property="og:title" content="%s">' % AD_EN,
    '<meta property="og:description" content="%s">' % ACIKLAMA,
    '<meta property="og:url" content="%s">' % KOK,
    '<meta property="og:image" content="%stanitim/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">' % KOK,
    '<meta property="og:image:alt" content="Three screens from the game: start, a level and the garage">',
    '<meta property="og:locale" content="en_US"><meta property="og:locale:alternate" content="tr_TR">',
    '<meta name="twitter:card" content="summary_large_image">',
    '<script type="application/ld+json">%s</script>' % json.dumps(LD, ensure_ascii=False)])
args = [a for a in sys.argv[1:] if not a.startswith('--')]
src, dst = args[0], args[1]
autotest = '--autotest' in sys.argv
h = open(src, encoding='utf-8').read()
if 'manifest.webmanifest' not in h:
    # Arama motoru oyunu İngilizce görür (dil cihaza göre seçilir, tarayıcısı İngilizcedir): ham HTML'in dili, başlığı ve
    # açıklaması İngilizce. Türkçe arama için sayfa indir.html; iki dilin eşleştirmesi (hreflang) oradadır.
    h = h.replace('<html lang="tr">', '<html lang="en">', 1)
    h = re.sub(r'<title>.*?</title>', '<title>%s</title>' % AD_EN, h, count=1, flags=re.S)
    head = ('<link rel="manifest" href="manifest.webmanifest">\n'
            '<link rel="icon" type="image/png" sizes="32x32" href="icons/favicon-32.png">\n'
            '<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">\n'
            '<meta name="apple-mobile-web-app-capable" content="yes">\n'
            '<meta name="mobile-web-app-capable" content="yes">\n'
            '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n'
            '<meta name="apple-mobile-web-app-title" content="Crazy Riders">\n'
            + SEO +
            # Uygulama adı dile göre: Türkçe cihazda "Dolmuş Dolsun", diğerlerinde "Crazy Riders"
            "<script>(function(){var tr=/^tr\\b/i.test(navigator.language||'');if(!tr)return;"
            "document.title='%s';var m=" % AD_TR +
            "document.querySelector('link[rel=manifest]');if(m)m.href='manifest-tr.webmanifest';"
            "var a=document.querySelector('meta[name=apple-mobile-web-app-title]');if(a)a.content='Dolmuş Dolsun';})();</script>\n")
    h = h.replace('</head>', head + '</head>', 1)
    body = ("<script>if('serviceWorker' in navigator && !window.Capacitor && (location.protocol==='https:'||location.hostname==='localhost')){"
            "window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));}</script>\n")
    # Uygulama içinde (Capacitor): titreşim → Haptics (iOS'ta navigator.vibrate yok), arka plandan dönünce ses.
    # Kaynağı native/shim.js; www/native-shim.js'i 'npm run shim' üretir. Tarayıcıda hiçbir şey yapmaz.
    body += '<script src="native-shim.js"></script>\n'
    i = h.rfind('</body>')
    h = h[:i] + body + h[i:] if i >= 0 else h + body
if autotest:
    shutil.copy(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'test', 'e2e', 'autotest.js'),
                os.path.join(os.path.dirname(os.path.abspath(dst)), 'autotest.js'))
    i = h.rfind('</body>')
    h = h[:i] + '<script src="autotest.js"></script>\n' + h[i:]
    # Test Türkçe yazıları ve Türkiye şehirlerini denetler: cihaz dili ne olursa olsun oyun Türkçe ve Türkiye ayarıyla açılsın
    h = h.replace('<head>', '<head>\n<script>try{var L=localStorage;L.getItem(\'dd_lang\')||L.setItem(\'dd_lang\',\'"tr"\');L.getItem(\'dd_country\')||L.setItem(\'dd_country\',\'"tr"\')}catch(e){}</script>', 1)
open(dst, 'w', encoding='utf-8').write(h)
print('ok', len(h))
