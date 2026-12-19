"""Artifact'tan gelen index.html'e PWA etiketlerini ekler. Kullanım: python3 inject_pwa.py girdi.html cikti.html [--autotest]
--autotest: yalnız test derlemesi için; oyunu kendi kendine oynayan test/e2e/autotest.js'i ekler (mağaza sürümüne girmez)."""
import os, re, shutil, sys
args = [a for a in sys.argv[1:] if not a.startswith('--')]
src, dst = args[0], args[1]
autotest = '--autotest' in sys.argv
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
if autotest:
    shutil.copy(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'test', 'e2e', 'autotest.js'),
                os.path.join(os.path.dirname(os.path.abspath(dst)), 'autotest.js'))
    i = h.rfind('</body>')
    h = h[:i] + '<script src="autotest.js"></script>\n' + h[i:]
    # Test Türkçe yazıları ve Türkiye şehirlerini denetler: cihaz dili ne olursa olsun oyun Türkçe ve Türkiye ayarıyla açılsın
    h = h.replace('<head>', '<head>\n<script>try{var L=localStorage;L.getItem(\'dd_lang\')||L.setItem(\'dd_lang\',\'"tr"\');L.getItem(\'dd_country\')||L.setItem(\'dd_country\',\'"tr"\')}catch(e){}</script>', 1)
open(dst, 'w', encoding='utf-8').write(h)
print('ok', len(h))
