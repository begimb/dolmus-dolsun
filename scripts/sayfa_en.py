"""Tanıtım sayfasının İngilizcesini üretir: python3 scripts/sayfa_en.py www/indir.html www/download.html
Arama motoru iki dili ayrı adreste görsün diye. Kaynak tek: indir.html'deki data-en (içerik), data-en-<özellik> (src, alt, content,
href) ve data-baslik-en (başlık). Üretilen sayfada bu özellikler kalmaz; dil adrese bağlıdır (www/sayfa.js, data-es)."""
import json, re, sys
h = open(sys.argv[1], encoding='utf-8').read()
ETIKET = r'<(\w+)((?:[^>"]|"[^"]*")*)>'

def ozellikler(m):
    ad, oz = m.group(1), m.group(2)
    for k, v in re.findall(r'\sdata-en-([\w:-]+)="([^"]*)"', oz):
        oz, n = re.subn(r'(\s)%s="[^"]*"' % re.escape(k), lambda x: '%s%s="%s"' % (x.group(1), k, v), oz, count=1)
        assert n == 1, (ad, k)
    return '<%s%s>' % (ad, re.sub(r'\sdata-en-[\w:-]+="[^"]*"', '', oz))

def icerik(m):
    ad, oz, ic = m.group(1), m.group(2), m.group(4)
    assert not re.search(r'<%s[\s>]' % ad, ic), 'iç içe aynı etiket: ' + m.group(0)[:80]
    return '<%s%s>%s</%s>' % (ad, oz.replace(m.group(3), '', 1), re.search(r'data-en="([^"]*)"', m.group(3)).group(1), ad)

baslik = re.search(r'\sdata-baslik-en="([^"]*)"', h)
h = h.replace(baslik.group(0), '', 1)
h = re.sub(r'<title>[^<]*</title>', '<title>%s</title>' % baslik.group(1), h, count=1)
for eski, yeni in (('<html lang="tr"', '<html lang="en"'), ('data-es="download.html"', 'data-es="indir.html"')):
    assert h.count(eski) == 1, eski
    h = h.replace(eski, yeni)
h = re.sub(r'<(\w+)((?:[^>"]|"[^"]*")*?(\sdata-en="[^"]*")(?:[^>"]|"[^"]*")*)>(.*?)</\1>', icerik, h, flags=re.S)
h = re.sub(ETIKET, ozellikler, h)

def veri(m):
    j = json.loads(m.group(1))
    for x in j['@graph']:
        if x['@type'] == 'VideoGame':
            x.update(name=x['alternateName'], alternateName=x['name'], genre='Puzzle',
                     description=re.search(r'<meta name="description" content="([^"]*)"', h).group(1))
    return '<script type="application/ld+json">%s</script>' % json.dumps(j, ensure_ascii=False)
h = re.sub(r'<script type="application/ld\+json">(.*?)</script>', veri, h, count=1, flags=re.S)
assert 'data-en' not in h and 'data-baslik' not in h
open(sys.argv[2], 'w', encoding='utf-8').write(h)
print('ok', len(h))
