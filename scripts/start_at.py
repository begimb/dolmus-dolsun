"""Yalnız ekran görüntüsü derlemesi: www/index.html oyunun kendi URL parametreleriyle açılsın (ör. level=4&city=istanbul).
Kullanım: python3 scripts/start_at.py 'level=4&city=istanbul'. 'npm run build' temiz hâline döndürür."""
import re, sys
q = sys.argv[1]
if not re.fullmatch(r'[A-Za-z0-9=&_-]+', q):
    sys.exit('geçersiz parametre')
p = 'www/index.html'
h = open(p, encoding='utf-8').read()
i = h.index('<script>')
tag = "<script>history.replaceState(null,'',location.pathname+'?" + q + "');</script>\n"
open(p, 'w', encoding='utf-8').write(h[:i] + tag + h[i:])
