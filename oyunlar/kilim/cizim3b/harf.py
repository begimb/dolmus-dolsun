# Fredoka'da İ, Ş, ş, Ğ, ğ yok: telefon bu harfleri başka yazı tipiyle basıyordu. Burada Fredoka'nın kendi parçalarından üretilir (OFL).
# Kullanım: pip install fonttools brotli; python harf.py
import math, os
from fontTools.ttLib import TTFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools import subset
K = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'fonts')
for w, kal in (('500', 105), ('700', 135)):
    f = TTFont(f'{K}/fredoka-latin-{w}-normal.woff2'); c = f.getBestCmap(); gs = f.getGlyphSet(); kal = kal * f['head'].unitsPerEm / 1000
    sinir = lambda a: (lambda p: (gs[a].draw(p), p.bounds)[1])(BoundsPen(gs)); yeni = {}
    def ekle(harf, taban, isaret):
        p = TTGlyphPen(gs); gs[taban].draw(TransformPen(p, (1, 0, 0, 1, 0, 0))); isaret(p, sinir(taban)); ad = 'uni%04X' % ord(harf); yeni[ord(harf)] = (ad, p.glyph(), f['hmtx'][taban])
    def nokta(p, b): # i harfinin noktası kadar daire
        a = c[ord('.')]; n = sinir(a); gs[a].draw(TransformPen(p, (1, 0, 0, 1, (b[0] + b[2]) / 2 - (n[0] + n[2]) / 2, b[3] + kal * .55 - n[1])))
    def cengel(p, b): # ç'nin altındaki
        a = c[0xB8]; n = sinir(a); gs[a].draw(TransformPen(p, (1, 0, 0, 1, (b[0] + b[2]) / 2 - (n[0] + n[2]) / 2, 0)))
    def yay(p, b): # yumuşak g'nin yayı: yuvarlak uçlu kalın kavis
        X, r, h = (b[0] + b[2]) / 2, kal * 1.35, kal * .4; Y = b[3] + kal * .5 + h + r * .8; al, ay = math.radians(212), math.radians(328); n = 14; d = lambda R, t: (X + R * math.cos(t), Y + R * .85 * math.sin(t))
        t = [al + (ay - al) * i / n for i in range(n + 1)]; dis = [d(r + h, k) for k in t]; ic = [d(r - h, k) for k in reversed(t)]
        uc = lambda k, a: [(d(r, k)[0] + h * math.cos(a + math.pi * j / 6), d(r, k)[1] + h * .9 * math.sin(a + math.pi * j / 6)) for j in range(1, 6)]
        q = [(round(x), round(y)) for x, y in dis + uc(ay, ay) + ic + uc(al, al + math.pi)][::-1]; p.moveTo(q[0]); [p.lineTo(k) for k in q[1:]]; p.closePath()
    ekle('İ', c[ord('I')], nokta); ekle('Ş', c[ord('S')], cengel); ekle('ş', c[ord('s')], cengel); ekle('Ğ', c[ord('G')], yay); ekle('ğ', c[ord('g')], yay)
    sira = f.getGlyphOrder()
    for u, (ad, g, m) in yeni.items():
        f['glyf'][ad] = g; f['hmtx'][ad] = m
        for t in f['cmap'].tables:
            if t.isUnicode(): t.cmap[u] = ad
    o = subset.Options(); o.layout_features = []; o.notdef_outline = True; s = subset.Subsetter(o); s.populate(unicodes=list(yeni)); s.subset(f)
    for n in f['name'].names:
        if n.nameID in (1, 3, 4, 6, 16): n.string = 'KilimTR'
    f.flavor = 'woff2'; f.save(f'{K}/kilim-tr-{w}.woff2')
