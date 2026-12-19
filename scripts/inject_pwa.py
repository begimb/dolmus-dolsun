"""Artifact'tan gelen index.html'e PWA etiketlerini ekler. Kullanım: python3 inject_pwa.py girdi.html cikti.html"""
import re, sys
src, dst = sys.argv[1], sys.argv[2]
h = open(src, encoding='utf-8').read()
if 'manifest.webmanifest' not in h:
    h = re.sub(r'<title>.*?</title>', '<title>Dolmuş Dolsun</title>', h, count=1, flags=re.S)
    head = ('<link rel="manifest" href="manifest.webmanifest">\n'
            '<link rel="icon" type="image/png" sizes="32x32" href="icons/favicon-32.png">\n'
            '<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">\n'
            '<meta name="apple-mobile-web-app-capable" content="yes">\n'
            '<meta name="mobile-web-app-capable" content="yes">\n'
            '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n'
            '<meta name="apple-mobile-web-app-title" content="Dolmuş Dolsun">\n'
            '<meta name="description" content="Yolcuları doğru dolmuşa bindir, araçları doldur, şehri gez! 100 bölümlük yolcu bindirme bulmacası.">\n')
    h = h.replace('</head>', head + '</head>', 1)
    body = ("<script>if('serviceWorker' in navigator && !window.Capacitor && (location.protocol==='https:'||location.hostname==='localhost')){"
            "window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));}</script>\n")
    # Uygulama içinde (Capacitor) titreşimi yerel Haptics eklentisine bağla: iOS'ta navigator.vibrate yok.
    body += ("<script>(function(){var C=window.Capacitor;if(!C||!C.isNativePlatform||!C.isNativePlatform())return;"
             "var H=C.Plugins&&C.Plugins.Haptics;if(!H)return;"
             "navigator.vibrate=function(p){try{var d=Array.isArray(p)?p[0]:p;if(!d)return true;"
             "H.impact({style:d>=40?'HEAVY':d>=20?'MEDIUM':'LIGHT'});}catch(e){}return true;};})();</script>\n")
    i = h.rfind('</body>')
    h = h[:i] + body + h[i:] if i >= 0 else h + body
open(dst, 'w', encoding='utf-8').write(h)
print('ok', len(h))
