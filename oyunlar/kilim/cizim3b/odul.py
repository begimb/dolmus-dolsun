# Ödüller, güç simgeleri ve yazı: sandık (kapalı, açık), akçe, akçe yığını, hediye kutusu, kum saati, geri oku, raf artı, "Püskül" yazısı.
# Kullanım: python odul.py çıktı-klasörü [sandikk sandika akce kese hediye sure geri rafarti ad]
from ortak import *
from nesne import yunTopu
P = math.pi
def don(o, x=0, y=0, z=0): o.rotation_euler = (x, y, z); return o
def baklavalar(n, en, y, z, b=.13):
    for i in range(n): don(kutu((b, .06, b), ((i - (n - 1) / 2) * en, y, z), [mal('z', '#fff6e2', .1, 1), mal('z', '#17b56b', .1, 1), mal('z', '#ffbe0a', .1, 1)][i % 3], .02), 0, P / 4, 0)
def para(yer, r=.3, don_=(P / 2, 0, 0)):
    from mathutils import Euler
    e = Euler(don_); silindir(r, r * .3, yer, altin(.14), r * .1, don_); n = Vector((0, 0, 1)); n.rotate(e)
    for s in (-1, 1): h = Vector(yer) + n * r * .155 * s; halka(r * .74, r * .06, h, altin(.1, '#ffd24a'), don_)
    return n
def akce():
    sifirla(200, 200, 2.3, egim=0); isiklar(.62, 1.5); silindir(1, .34, (0, 0, 0), altin(.14), .1, (P / 2, 0, 0)); halka(.78, .07, (0, -.17, 0), altin(.1, '#ffd24a'), (P / 2, 0, 0)); don(kutu((.62, .14, .62), (0, -.2, 0), mal('t', '#e3122b', .12, 1), .07), 0, P / 4, 0)
def kese():
    sifirla(260, 220, 2.7, (0, 0, .72), 10); isiklar(.66, 1.7, (0, 0, .7)); import random; z = random.Random(4)
    for x, y, n in ((-.75, .1, 3), (0, .25, 6), (.75, .05, 4), (-.32, -.35, 2), (.36, -.4, 2)):
        for i in range(n): silindir(.4, .17, (x + z.uniform(-.04, .04), y + z.uniform(-.03, .03), .1 + i * .175), altin(.13), .05)
    don(kutu((.05, .05, .05), (9, 9, 9)), 0); o = silindir(.42, .14, (.02, -.82, .4), altin(.12), .05, (P / 2 - .25, 0, 0)); don(kutu((.27, .1, .27), (.02, -.92, .42), mal('t', '#e3122b', .12, 1), .04), -.25, P / 4, 0)
def sandik_(acik):
    sifirla(460, 460, 3.5, (0, 0, 1.12 if acik else .98), 14, 40); isiklar(.72, 2, (0, 0, .9)); k = mal('boya', '#d8142f', .22, .85); g = altin(.18); w = ahsap('#b5662f', '#8a451c', 2, (6, 1, 1), .5); ic = mal('ic', '#5a1420', .6, .1)
    kutu((2.5, 1.5, 1.05), (0, 0, .55), k, .12, 8); kutu((2.2, .1, .5), (0, -.73, .5), w, .05)
    for e in (-1, 1): kutu((.24, 1.6, 1.12), (e * 1.18, 0, .56), g, .09); [kure(.07, (e * 1.18, -.82, z), mal('t', '#ffffff', .1, 1)) for z in (.25, .82)]
    kutu((2.56, 1.56, .14), (0, 0, .1), g, .06); kutu((2.56, 1.56, .12), (0, 0, 1.05), g, .05); baklavalar(5, .38, -.8, .5, .19)
    ka = []; m = len(bpy.data.objects); eski = set(bpy.data.objects)
    o = silindir(.77, 2.46, (0, 0, 0), k, .1, (0, P / 2, 0)); b = o.modifiers.new('k', 'BOOLEAN'); q = kutu((4, 4, 2), (0, 0, -1), None, .01); q.hide_render = True; b.object = q; b.operation = 'DIFFERENCE'
    for x in (-1.18, -.4, .4, 1.18): c = [(x, -.8 * math.cos(t), .8 * math.sin(t)) for t in [P * j / 20 for j in range(21)]]; ip(c, .095 if abs(x) > 1 else .06, g)
    kutu((2.56, 1.58, .1), (0, 0, .03), g, .04); bpy.ops.object.empty_add(location=(0, 0, 0)); u = bpy.context.object
    for o in list(bpy.data.objects):
        if o not in eski and o is not u and o.parent is None: o.parent = u
    if acik:
        u.location = (0, .78, 1.12); u.rotation_euler = (-1.25, 0, 0)
        for o in bpy.data.objects:
            if o.parent is u: o.location.y -= .78
        kutu((2.2, 1.2, .1), (0, 0, 1.05), ic, .04); import random; z = random.Random(3)
        for i in range(34): a = z.random() * TAU; r = z.random() ** .5; silindir(.24, .08, (.95 * r * math.cos(a), .5 * r * math.sin(a) - .08, 1.12 + .3 * (1 - r) + z.random() * .08), altin(.12), .025, (z.uniform(-.7, .3), z.uniform(-.5, .5), 0))
        yunTopu(.3, (-.62, -.2, 1.42), 2); yunTopu(.27, (.66, -.15, 1.4), 5); yunTopu(.24, (.22, .1, 1.58), 7)
    else:
        u.location = (0, 0, 1.12); kutu((.42, .14, .46), (0, -.86, 1.05), g, .07); kure((.07, .04, .07), (0, -.95, 1.1), mal('d', '#3a1408', .4)); kutu((.05, .05, .14), (0, -.94, 1.02), mal('d', '#3a1408', .4), .02)
def sandikk(): sandik_(0)
def sandika(): sandik_(1)
def hediye():
    sifirla(260, 260, 2.7, (0, 0, 1.0), 14); isiklar(.68, 1.7, (0, 0, .9)); k = mal('k', '#1f7bf0', .25, .8); s = altin(.2); r = mal('kur', '#ff3b55', .3, .7); kutu((1.6, 1.4, 1.1), (0, 0, .55), k, .1); kutu((1.8, 1.6, .36), (0, 0, 1.2), mal('kp', '#3f9bff', .22, .9), .1)
    kutu((.34, 1.66, 1.42), (0, 0, .7), r, .05); kutu((1.66, .3, .4), (0, 0, 1.2), r, .05); kutu((.34, 1.68, .4), (0, 0, 1.21), r, .05); [don(kutu((.2, .06, .2), (x, -.72, .5), s, .03), 0, P / 4, 0) for x in (-.5, .5)]
    for e in (-1, 1): ip([(0, -.1, 1.42), (e * .35, -.2, 1.95), (e * .85, -.2, 1.85), (e * .6, -.15, 1.48), (0, -.1, 1.42)], .12, r); ip([(0, -.2, 1.45), (e * .3, -.6, 1.4), (e * .42, -.86, 1.15)], .1, r, derece=2)
    kure((.19, .17, .17), (0, -.2, 1.5), r)
def sure():
    sifirla(200, 200, 2.5, (0, 0, 0), 6); isiklar(.66, 1.5); w = ahsap('#ffb45a', '#d9822b', 2, (1, 1, 5), .7); [silindir(.72, .2, (0, 0, z), w, .08) for z in (-1, 1)]; [silindir(.06, 1.9, (.6 * math.cos(a), .6 * math.sin(a), 0), altin(), .02) for a in (P * 1.15, P * 1.85, P * .5)]
    c = mal('cam', '#d6f3ff', .05, 1, isima=.12); torna([(.02, -.9), (.5, -.88), (.52, -.6), (.36, -.25), (.1, 0), (.36, .25), (.52, .6), (.5, .88), (.02, .9)], c); ku = mal('kum', '#ff8a1c', .5, .2, isima=.15); [kure(b, y, ku) for b, y in (((.4, .3, .22), (0, -.3, -.66)), ((.36, .3, .17), (0, -.3, .42)), ((.05, .05, .4), (0, -.2, -.05)))]
def geri():
    sifirla(200, 200, 2.6, egim=0); isiklar(.66, 1.5); m = mal('o', '#1f7bf0', .18, 1); ip([(.15 + .72 * math.cos(a), 0, -.12 + .72 * math.sin(a)) for a in [-P * .62 + i * P * 1.12 / 20 for i in range(21)]] + [(-.3, 0, .6)], .21, m)
    bpy.ops.mesh.primitive_cone_add(radius1=.52, radius2=.06, depth=.68, location=(-.58, 0, .6), rotation=(0, -P / 2, 0), vertices=64); o = bag(bpy.context.object, m); b = o.modifiers.new('b', 'BEVEL'); b.width = .08; b.segments = 5; o.scale = (1, .5, 1)
def rafarti():
    sifirla(200, 200, 2.6, egim=8); isiklar(.66, 1.5); w = ahsap('#ffb45a', '#d9822b', 2, (5, 1, 1), .7); kutu((2.2, .8, .26), (0, 0, -.8), w, .09); [silindir(.46, .14, (-.42, 0, z), w, .05) for z in (-.58, .5)]; silindir(.3, 1, (-.42, 0, 0), w, .02)
    m = yun(1, 1); [halka(.37, .1, (-.42, 0, -.42 + j * .165), mal('i', '#e3122b', .4, .5)) for j in range(6)]; y = mal('ar', '#18b04e', .16, 1); [kutu(b, (.62, -.2, .25), y, .09) for b in ((.8, .28, .27), (.27, .28, .8))]
def ad():
    """Renkli, kabarık harfler; l harfinden püskül sarkar"""
    from fontTools.ttLib import TTFont
    K = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'fonts'); f = TTFont(f'{K}/fredoka-latin-700-normal.woff2'); f.flavor = None; f.save('/tmp/fredoka.ttf'); yazi = bpy.data.fonts
    sifirla(900, 400, 4.9, (0, 0, .42), 5, 48); isiklar(.8, 3); ft = bpy.data.fonts.load('/tmp/fredoka.ttf'); dis = mal('dis', '#7a1420', .3, .6); al = altin(.2); x = 0; h = []
    for i, k in enumerate('Püskül'):
        r = ['#ff2f45', '#ff9a1c', '#ffd21c', '#22bf5a', '#2f8bff', '#b14cf0'][i]
        for kat, (of, de, y) in enumerate(((.105, .16, .16), (.055, .2, .06), (0, .24, -.12))):
            c = bpy.data.curves.new('h', 'FONT'); c.body = k; c.font = ft; c.size = 1.75; c.extrude = de / 2; c.offset = of - .035; c.bevel_depth = .06 if kat == 2 else .035; c.bevel_resolution = 5; o = bpy.data.objects.new('h', c); bpy.context.scene.collection.objects.link(o); c.materials.append([dis, al, mal('h', r, .16, 1, isima=.06)][kat])
            bpy.context.view_layer.update(); g = o.dimensions.x; o.location = (x, y, 0); o.rotation_euler = (P / 2, 0, 0)
            if kat == 2: gen = c.body and o.dimensions.x
            h.append((o, i))
        x += gen + (.07 if i else .03)
    for o, i in h: q = i - 2.5; o.location.x -= x / 2; o.location.z += .1 * (1 - (q / 2.5) ** 2) + (.05 if i % 2 else 0)
def yumak(): sifirla(160, 160, 1.12); isiklar(.7, .8); yunTopu(.48, (0, 0, 0), 1)
def gorev(): # görev defteri: kâğıt, üç satır, yeşil onay
    sifirla(240, 240, 2.6, (0, 0, 0), 6); isiklar(.66, 1.5); k = mal('kagit', '#fff6e2', .6, .1); kutu((1.6, .16, 2), (0, 0, 0), k, .07); kutu((1.74, .2, .34), (0, -.02, .95), ahsap('#ffb45a', '#d9822b', 2, (5, 1, 1), .7), .08); silindir(.2, .12, (0, -.14, .98), altin(), .03, (P / 2, 0, 0))
    for j, z in enumerate((.42, -.08, -.58)): kutu((.26, .06, .26), (-.5, -.1, z), mal('kutu', '#f0ae24', .3, .6), .05); kutu((.8, .05, .14), (.2, -.1, z), mal('satir', ['#e3122b', '#1f62e6', '#12a856'][j], .35, .5), .05)
    ip([(-.62, -.2, .44), (-.5, -.22, .32), (-.28, -.2, .62)], .055, mal('onay', '#12a856', .2, .9), derece=1); ip([(-.62, -.2, -.06), (-.5, -.22, -.18), (-.28, -.2, .12)], .055, mal('onay', '#12a856', .2, .9), derece=1)
def yol(): # usta yolu: yıldızlı altın madalya, kırmızı kurdele
    sifirla(240, 240, 2.6, (0, 0, 0), 6); isiklar(.66, 1.5); r = mal('kur', '#e3122b', .4, .5, 0, .3); [don(kutu((.42, .1, 1.2), (e * .3, .08, .62), r, .04), 0, -e * .3, 0) for e in (-1, 1)]; [don(kutu((.14, .11, 1.2), (e * .3, .06, .62), mal('cz', '#fff0d0', .4, .4), .03), 0, -e * .3, 0) for e in (-1, 1)]
    g = altin(.16); silindir(.78, .2, (0, 0, -.38), g, .08, (P / 2, 0, 0)); silindir(.6, .22, (0, -.02, -.38), altin(.3, '#ffd65a'), .04, (P / 2, 0, 0))
    v = [(.44 * (1 if i % 2 == 0 else .44) * math.cos(P / 2 + i * P / 5), .44 * (1 if i % 2 == 0 else .44) * math.sin(P / 2 + i * P / 5)) for i in range(10)]; d = bpy.data.meshes.new('y'); d.from_pydata([(x, -.14, z - .38) for x, z in v] + [(x, -.24, z - .38) for x, z in v], [], [tuple(range(10, 20))] + [(i, (i + 1) % 10, 10 + (i + 1) % 10, 10 + i) for i in range(10)]); o = bpy.data.objects.new('y', d); bpy.context.scene.collection.objects.link(o); bag(o, mal('yildiz', '#fff3b0', .2, .9, isima=.25), False)
IS = dict(gorev=gorev, yol=yol, sandikk=sandikk, sandika=sandika, akce=akce, kese=kese, hediye=hediye, sure=sure, geri=geri, rafarti=rafarti, ad=ad, yumak=yumak)
if __name__ == '__main__':
    for a in sys.argv[2:] or IS: IS[a](); cek(f'{sys.argv[1]}/o-{a}.png', koyu='#4a1c0c' if a != 'ad' else '#3a0a14')
