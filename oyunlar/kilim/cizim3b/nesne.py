# İlmek, boncuk, mekik, tezgâh, raf, sandık ve arayüz parçaları. Kullanım: python nesne.py çıktı-klasörü [ad...]
from ortak import *
P = math.pi
def don(o, x=0, y=0, z=0): o.rotation_euler = (x, y, z); return o

# ---- Dokuma ----
YAP = [(.03, .04, -.52), (.13, -.03, -.24), (.25, -.05, .04), (.35, -.02, .3), (.43, .06, .56)] # V'nin bir yaprağı
def ilmek(r):
    """Tek bir dolgun V; komşularıyla birlikte modellenir ki yan yana dizilince ek yeri görünmesin"""
    s = sifirla(96, 96, 1, egim=0, saydam=False); isiklar(.5, 1.2); kutu((6, .1, 6), (0, .16, 0), mal('dip', RENK[r], .8, 0)); m = yun(r, 5)
    n, l, b = dugum(m); b.inputs['Coat Weight'].default_value = .25
    for i in range(-2, 3):
        for j in range(-2, 3):
            for e in (-1, 1): ip([(i + e * x, y, j + z) for x, y, z in YAP], .27, m, incelt=[.35, .95, 1.1, 1, .4], derece=2)
def acik(r):
    sifirla(150, 150, 1.3, egim=0); isiklar(.55, 1.2); kutu((1.04, .3, 1.04), (0, .12, 0), mal('cer', '#ffffff', .25, .6, isima=.25), .28, 12); m = mal('ren', RENK[r], .2, 1); kutu((.86, .5, .86), (0, 0, 0), m, .24, 12)
    k = yun(r, 3); [ip([(e * x * .62, y - .2, z * .5) for x, y, z in YAP], .15, k, incelt=[.35, .95, 1.1, 1, .45], derece=2) for e in (-1, 1)]
def boncuk():
    sifirla(200, 200, 1.12, egim=0); isiklar(.5, 1.2); g = altin(); halka(.44, .07, (0, 0, 0), g, (P / 2, 0, 0)); kure((.43, .2, .43), (0, 0, 0), mal('cam', '#0d3fd1', .06, 1)); kure((.27, .1, .27), (0, -.13, 0), mal('b', '#ffffff', .1, 1)); kure((.185, .08, .185), (0, -.17, 0), mal('a', '#37b8ff', .08, 1)); kure((.095, .06, .095), (0, -.215, 0), mal('s', '#0a1030', .05, 1)); kure((.05, .02, .03), (-.05, -.275, .07), mal('p', '#ffffff', .1, 0, isima=.8))
def mekik(r):
    """r 0: Altın mekik"""
    sifirla(240, 140, 2.2, (0, 0, .16), egim=28); isiklar(.8, 1.3); m = altin(.16, '#ffc02a') if not r else ahsap('#ffce82', '#d9822b', 2, (6, 1, 1))
    v = 40; nok = [(-1.02 + 2.04 * i / v) for i in range(v + 1)]; h = lambda x: max(.004, (1 - abs(x / 1.03) ** 2.3)) ** .8
    o = torna([(.44 * h(x), x) for x in nok], m); o.rotation_euler = (0, P / 2, 0); o.scale = (.72, 1, 1); kutu((1.08, .52, .4), (0, 0, .17), mal('ic', '#6b2c0c' if r else '#a35a00', .5, .2), .14)
    k = yun(r or 4, 40, None if r else '#fff3c4'); pts = [(-.4 + .8 * i / 180, .2 * math.cos(i / 180 * TAU * 7), .3 + .19 * math.sin(i / 180 * TAU * 7)) for i in range(181)]; ip(pts, .066, k); kutu((.8, .3, .3), (0, 0, .3), k, .1)
def tarak():
    sifirla(900, 90, 14, egim=0); isiklar(1, 6); w = ahsap('#ffce82', '#d9822b', 1, (6, 1, 1)); kutu((13.7, .5, .55), (0, 0, .3), w, .24); g = altin()
    for i in range(27): kutu((.22, .25, .75), (-6.5 + i * .5, .05, -.2), w, .1)
    for e in (-1, 1): kure(.26, (e * 6.6, -.2, .3), g)

# ---- Sahne ----
def tezgah():
    """Birim = bir ilmek. Açıklık 13 x 15, kenar payı 1,5"""
    s = sifirla(1024, 1152, 16, egim=0, ornek=32); isiklar(.8, 8); w = ahsap('#ffcb70', '#e8953a', .5, (4, 1, .35)); y = ahsap('#ffcb70', '#e8953a', .5, (.35, 1, 4)); g = altin(.2)
    for e in (-1, 1):
        kutu((1.05, 1, 17), (e * 7.05, 0, 0), w, .42, 8); kutu((.13, .3, 14.6), (e * 6.6, -.35, 0), g, .06); kutu((15.4, 1.2, 1.12), (0, -.15, e * 8.08), y, .46, 8)
        for i in (-1, 1): # köşe gülleri
            silindir(.86, .5, (e * 7.05, -.7, i * 8.05), w, .16, (P / 2, 0, 0)); halka(.66, .12, (e * 7.05, -.95, i * 8.05), g, (P / 2, 0, 0)); kure((.42, .3, .42), (e * 7.05, -.95, i * 8.05), mal('tas', '#e3122b', .08, 1))
        kutu((12.4, .3, .1), (0, -.72, e * 8.08 + .33), g, .05); kutu((12.4, .3, .1), (0, -.72, e * 8.08 - .33), g, .05)
def raf():
    sifirla(1024, 224, 16, (0, 0, -.85), egim=17, ornek=32); isiklar(.5, 8); w = ahsap('#ffcf7a', '#e8953a', .5, (.35, 2, 4)); g = altin(.2); kutu((15.6, 3.3, .62), (0, 0, 0), w, .26, 8); kutu((15.3, .12, .16), (0, -1.66, 0), g, .06)
    for e in (-1, 1): ip([(e * 6.4, -.9, -.3), (e * 6.4, -1, -1.1), (e * 6.1, -.8, -1.5), (e * 5.8, -.7, -1.9)], .3, w, incelt=[1.3, 1.2, .9, .8]); kure(.24, (e * 5.76, -.85, -1.95), g); kure(.2, (e * 7.3, -1.7, 0), g)
def yuva():
    sifirla(220, 90, 2.2, egim=17); isiklar(.7, 1.3); halka(.88, .1, (0, 0, 0), altin(.22)); silindir(.86, .05, (0, 0, -.03), mal('k', '#7a3510', .5, .2), .01)
def sandik():
    """Kenarları esnetilerek kullanılır: üstte 90, yanlarda 60 birim sabit"""
    sifirla(1024, 760, 16, egim=0, ornek=32); isiklar(.5, 8); k = mal('boya', '#c8102a', .22, .8); g = altin(.2); H = 11.6; ic = ahsap('#a8592a', '#7d3a17', .5, (3, 1, .3), .15)
    kutu((15, .3, H), (0, 1.6, 0), ic, .05)
    for i in range(7): kutu((.07, .1, H), (-6 + i * 2, 1.44, 0), mal('y', '#4f200b', .8, 0), .02)
    for e in (-1, 1): kutu((.8, 3.4, H + .2), (e * 7.5, 0, 0), k, .3, 8); kutu((.12, .2, H), (e * 7.12, -1.65, 0), g, .05)
    kutu((15.8, 3.6, 1.1), (0, -.1, H / 2 - .4), k, .42, 8); kutu((15.2, .2, .1), (0, -1.88, H / 2 - .06), g, .04); kutu((15.2, .2, .1), (0, -1.88, H / 2 - .74), g, .04)
    for i in range(15):
        o = kutu((.36, .3, .36), (-7 + i, -1.88, H / 2 - .4), [g, mal('z', '#fff6e2', .1, 1), mal('z', '#17b56b', .1, 1)][i % 3], .06); don(o, 0, P / 4, 0)
def yunTopu(R, yer, r):
    m = yun(r, 60); kure(R * .97, yer, mal('t', RENK[r], .7, 0)); import random; z = random.Random(r * 7 + int(R * 100))
    for b in range(5):
        a, e = z.random() * 6, z.random() * 3
        for j in range(7):
            q = -.75 + j * .25; rr = math.sqrt(max(.05, 1 - q * q * .8)); pts = []
            for i in range(24): t = TAU * i / 24; v = Vector((rr * math.cos(t), rr * math.sin(t), q * .75)).normalized() * R; v.rotate(__import__('mathutils').Euler((a, e, a * 2))); pts.append(v + Vector(yer))
            ip(pts, R * .085, m, True)
def duvar():
    """Arka plan: güneşli dokuma atölyesi. Oyunun gerisinde kalsın diye sonradan yumuşatılır"""
    s = sifirla(1200, 1600, 15, egim=0, ornek=40, saydam=False); isik((-6, -9, 12), 1500, 5, '#fff0cf', (0, 0, 2)); isik((8, -8, -2), 500, 6, '#bfe0ff'); m = mal('duvar', '#2c9fc4', .7, 0); n, l, b = dugum(m); g = n.new('ShaderNodeTexNoise'); g.inputs['Scale'].default_value = 1.2; kabart(m, g.outputs[0], .25, .2); kutu((40, .4, 40), (0, 2, 0), m, .02)
    w = ahsap('#ffbf66', '#cf7420', .6, (.4, 1, 3)); g = altin(.25); be = mal('be', '#fff6e2', .4, .4)
    for i in range(-3, 4): kutu((2.1, .3, 5.4), (i * 2.4, 1.7, -8), mal('l', '#1d7fae', .5, .3), .2)
    kutu((40, .7, .5), (0, 1.5, -5), be, .15)
    kutu((4.6, .5, 5.6), (-4.6, 1.6, 6.2), be, .3); kutu((3.8, .3, 4.8), (-4.6, 1.3, 6.2), mal('gok', '#bfeaff', .5, 0, isima=.55), .2); kutu((.22, .3, 4.8), (-4.6, 1.05, 6.2), be, .08); kutu((3.8, .3, .22), (-4.6, 1.05, 6.4), be, .08)
    for z, l2 in [(5.2, [(2, 1), (3.9, 6), (5.6, 5)]), (1.4, [(3, 7), (5, 4)])]:
        kutu((6, 1.6, .4), (4.4, 1, z), w, .15)
        for x, r in l2: yunTopu(.82, (x, .6, z + 1), r)
    ip([(-8, 1, 3.6), (-4.6, .8, 3), (-1, 1, 3.7)], .06, be)
    for i, r in enumerate([4, 1, 5, 2]):
        x = -6.8 + i * 1.5
        for j in range(-2, 3): ip([(x + j * .08, .8, 3.2), (x + j * .3, .6, 2.2), (x + j * .3, .6, .8), (x + j * .09, .7, 0)], .15, yun(r, 30))
        halka(.2, .1, (x, .5, 2.75), be)
    for x, r in [(-5.8, 3), (-3.6, 1), (5.8, 2), (3.6, 4)]: yunTopu(1, (x, .3, -4), r)

# ---- Arayüz ----
def dugme(renk, w, h, ad):
    s = sifirla(int(w * 100), int(h * 100), w, egim=0); isiklar(.6, 1.6); r = min(w, h) * .3; kutu((w - .06, .5, h - .1), (0, .2, 0), altin(.2, '#ffc84a') if ad != 'yan' else mal('a', '#d99a45', .3, .5), r, 12); kutu((w - .24, .62, h - .28), (0, .05, .01), mal('b', renk, .16, 1), r * .86, 12)
def serit():
    sifirla(900, 220, 9, egim=0); isiklar(.5, 4); k = mal('k', '#dd1230', .25, .8); d = mal('d', '#a30b22', .4, .4); g = altin(.2)
    for e in (-1, 1):
        o = kutu((1.7, .1, 1.35), (e * 3.6, .5, -.22), d, .05); c = kutu((.8, 1, .8), (e * 4.55, .5, -.22), None, .01); don(c, 0, P / 4, 0); q = o.modifiers.new('c', 'BOOLEAN'); q.object = c; q.operation = 'DIFFERENCE'; c.hide_render = True
    kutu((6.7, .5, 1.5), (0, 0, .05), k, .22, 8); [kutu((6.4, .1, .07), (0, -.27, .05 + e * .56), g, .03) for e in (-1, 1)]
def yildizS(dolu):
    sifirla(260, 260, 2.5, egim=0); isiklar(.62, 1.6); v = []; f = []
    for i in range(10): r = 1.1 if i % 2 == 0 else .64; a = P / 2 + i * P / 5; v.append((r * math.cos(a), 0, r * math.sin(a) - .04))
    d = bpy.data.meshes.new('y'); d.from_pydata([(x, -.02, z) for x, y, z in v] + [(x, .3, z) for x, y, z in v] + [(0, -.36, -.04), (0, .3, -.04)], [], [(i, (i + 1) % 10, 20) for i in range(10)] + [((i + 1) % 10, i, i + 10, (i + 1) % 10 + 10)[::1] for i in range(10)] + [((i + 1) % 10 + 10, i + 10, 21) for i in range(10)])
    o = bpy.data.objects.new('y', d); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active = o; o.select_set(True); r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = .035; u = o.modifiers.new('u', 'SMOOTH'); u.iterations = 38; u.factor = .7; bag(o, mal('yil', '#ffc70f', .16, 1, isima=.12) if dolu else mal('bos', '#c79a5e', .5, .2)); r.use_smooth_shade = True
def kart():
    """Pencere çerçevesi, dokuz parçaya bölünür: köşe 110"""
    sifirla(600, 600, 6, egim=0, ornek=40); isiklar(.8, 3); w = ahsap('#ffcf7a', '#eda044', .5, (1, 1, 3)); g = altin(.2); kutu((5.92, .6, 5.92), (0, .3, 0), w, .62 / 2.1, 10); kutu((5.3, .3, 5.3), (0, 0, 0), g, .14, 8); kutu((5.12, .32, 5.12), (0, -.04, 0), mal('k', '#fff3da', .6, .1), .14, 8)
    for x in (-1, 1):
        for z in (-1, 1): kure((.2, .14, .2), (x * 2.66, -.12, z * 2.66), mal('t', '#e3122b', .08, 1)); halka(.21, .055, (x * 2.66, -.1, z * 2.66), g, (P / 2, 0, 0))
IS = {**{f'i{r}': (lambda r=r: ilmek(r)) for r in range(1, 8)}, **{f'a{r}': (lambda r=r: acik(r)) for r in range(1, 8)}, **{f'k{r}': (lambda r=r: mekik(r)) for r in range(8)}, 'boncuk': boncuk, 'tarak': tarak, 'tezgah': tezgah, 'raf': raf, 'yuva': yuva, 'sandik': sandik, 'duvar': duvar,
      'd-yesil': lambda: dugme('#27c23a', 3.6, 1.2, 'ana'), 'd-krem': lambda: dugme('#fff0cf', 3.6, 1.2, 'yan'), 'd-mavi': lambda: dugme('#2486f0', 1.2, 1.2, 'mavi'), 'serit': serit, 'y1': lambda: yildizS(1), 'y0': lambda: yildizS(0), 'kart': kart}
KONTUR = {'boncuk', 'tarak', 'serit', 'y1', 'y0', 'd-mavi', 'd-yesil', 'd-krem'} | {f'k{r}' for r in range(8)}
if __name__ == '__main__':
    for ad in sys.argv[2:] or IS: IS[ad](); cek(f'{sys.argv[1]}/{ad}.png', koyu='#4a1c0c' if ad in KONTUR else None)
