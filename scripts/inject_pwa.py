"""Artifact'tan gelen index.html'e PWA etiketlerini ekler. Kullanım: python3 inject_pwa.py girdi.html cikti.html"""
import re, sys
src, dst = sys.argv[1], sys.argv[2]
h = open(src, encoding='utf-8').read()
if 'manifest.webmanifest' not in h:
    h = re.sub(r'<title>.*?</title>', '<title>Crazy Riders</title>', h, count=1, flags=re.S)
    head = ('<link rel="manifest" href="manifest.webmanifest">\n'
            '<link rel="icon" type="image/png" sizes="32x32" href="icons/favicon-32.png">\n'
            '<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">\n'
            '<meta name="apple-mobile-web-app-capable" content="yes">\n'
            '<meta name="mobile-web-app-capable" content="yes">\n'
            '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n'
            '<meta name="apple-mobile-web-app-title" content="Crazy Riders">\n'
            '<meta name="description" content="Yolcuları doğru dolmuşa bindir, araçları doldur, şehri gez! 100 bölümlük yolcu bindirme bulmacası.">\n'
            # Uygulama adı dile göre: Türkçe cihazda "Dolmuş Dolsun", diğerlerinde "Crazy Riders"
            "<script>(function(){var tr=/^tr\\b/i.test(navigator.language||'');if(!tr)return;"
            "document.title='Dolmuş Dolsun';var m=document.querySelector('link[rel=manifest]');if(m)m.href='manifest-tr.webmanifest';"
            "var a=document.querySelector('meta[name=apple-mobile-web-app-title]');if(a)a.content='Dolmuş Dolsun';})();</script>\n")
    h = h.replace('</head>', head + '</head>', 1)
    body = ("<script>if('serviceWorker' in navigator && !window.Capacitor && (location.protocol==='https:'||location.hostname==='localhost')){"
            "window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));}</script>\n")
    # Uygulama içinde (Capacitor): titreşim → Haptics (iOS'ta navigator.vibrate yok), arka plandan dönünce ses.
    # Kaynağı native/shim.js; www/native-shim.js'i 'npm run shim' üretir. Tarayıcıda hiçbir şey yapmaz.
    body += '<script src="native-shim.js"></script>\n'
    i = h.rfind('</body>')
    h = h[:i] + body + h[i:] if i >= 0 else h + body
open(dst, 'w', encoding='utf-8').write(h)
print('ok', len(h))
