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
# Dokunmamış göz: soluk boyalı, içi dolgun keten yastık. Kırmızı pembeye, turuncu kayısıya, sarı limona çekilir ki soluk hâlleri karışmasın
SOLUK = [None, '#f3a3b2', '#a6c4f8', '#fff5e2', '#ffea8c', '#9fdeb9', '#ffc08a', '#d4adf0']
def soluk(r):
    sifirla(144, 144, 1, egim=0, ornek=40, saydam=False); isiklar(.46, 1.2); kutu((3, .1, 3), (0, .3, 0), mal('cozgu', '#8a5a34', .8, 0)); m = mal('sol', SOLUK[r], .7, 0, 0, .3)
    for x in (-1, 0, 1):
        for z in (-1, 0, 1): kutu((.94, .34, .94), (x, .06, z), m, .15, 10)
    for e in (-1, 1): ip([(e * a * .72, y - .045, b * .62) for a, y, b in YAP], .14, m, incelt=[.35, .95, 1.1, 1, .45], derece=2)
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
ATOLYE = { # duvar, lambri, perde, [gök alt, gök üst], tepeler, güneş/ay, gün ışığı (renk, güç), kandil gücü
    'duvar': ('#2ba3c6', '#1c7ba8', '#ff7a4a', ('#dff6ff', '#6cc4ff'), ('#8fd46a', '#5cb858'), None, ('#fff0cf', 1500), 60),
    'duvar-gunbatimi': ('#cf6a74', '#a03c58', '#ffb347', ('#ffe08a', '#ff8a5a'), ('#a8568a', '#7a3a78'), '#fff3c0', ('#ffd2a0', 1400), 130),
    'duvar-zeytin': ('#8fb35a', '#5c7f36', '#fff0cf', ('#eefcff', '#8fd4ff'), ('#6fae4a', '#4a8c3c'), None, ('#fff4d0', 1450), 60),
    'duvar-gece': ('#3f479c', '#2a2f78', '#8a5ad0', ('#4a55b8', '#141a52'), ('#26306e', '#1a2152'), '#ffe9a8', ('#a9b8ff', 620), 420)}
def yumak(R, yer, r, t0=0):
    """Sarılmış yumak: her yöne dönen paralel ip demetleri"""
    import random; from mathutils import Euler; m = yun(r, 60); kure(R * .9, yer, mal('t', RENK[r], .7, 0)); z = random.Random(r * 7 + t0)
    for b in range(7):
        e = Euler((z.random() * 6, z.random() * 6, z.random() * 6)); Q = R * (.93 + .015 * b)
        for j in range(-4, 5):
            d = j * R * .115; k = math.sqrt(Q * Q - d * d); pts = []
            for i in range(20): a = TAU * i / 20; v = Vector((k * math.cos(a), k * math.sin(a), d)); v.rotate(e); pts.append(v + Vector(yer))
            ip(pts, R * .068, m, True)
def duzRenk(renk, guc=1): # ışıktan etkilenmeyen boya (camın ötesi)
    m = bpy.data.materials.new('d'); m.use_nodes = True; n = m.node_tree; e = n.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = lin(renk); e.inputs[1].default_value = guc; n.links.new(e.outputs[0], n.nodes['Material Output'].inputs[0]); return m
def asmaKilim(x, z, d, zemin, R, y=1.55):
    """Duvara asılı kilim: sopa, desen, saçak. R: desen fonksiyonu (i, j) -> renk"""
    w, h = 11, 15; mm = {}; silindir(.1, w * d + .7, (x, y - .05, z + h * d / 2 + .06), ahsap(), .03, (0, P / 2, 0)); 
    for i in range(w):
        for j in range(h): r = R(i, j); mm[r] = mm.get(r) or mal('k', RENK[r], .75, 0, 0, .4); kutu((d * 1.02, .12, d * 1.02), (x + (i - w / 2 + .5) * d, y + .05 * math.sin(i * 1.1), z + (j - h / 2 + .5) * d), mm[r], .035, 2)
    s = mal('s', '#fff0d0', .7, 0)
    for i in range(w * 2): ip([(x + (i / 2 - w / 2 + .25) * d, y, z - h * d / 2), (x + (i / 2 - w / 2 + .25) * d, y - .05, z - h * d / 2 - .4)], .035, s, derece=1)
def saksi(x, y, z, k=1, dal=9):
    torna([(0, 0), (.42 * k, 0), (.55 * k, .62 * k), (.64 * k, .62 * k), (.64 * k, .82 * k), (.52 * k, .82 * k), (.5 * k, .7 * k), (0, .7 * k)], mal('kil', '#d2673a', .6, .1), (x, y, z)); ye = [mal('y', c, .35, .5) for c in ('#2fae4c', '#58c95a', '#1f8f45')]
    for i in range(dal):
        a = i * 2.4; u = .35 + .5 * (i % 3) / 2; ex, ez = x + math.sin(a) * u * k * 1.1, z + (1.15 + .75 * ((i * 5) % dal) / dal) * k; o = kure((.2 * k, .07 * k, .42 * k), (ex, y - .15 - .2 * math.cos(a) * k, ez), ye[i % 3]); o.rotation_euler = (.2 * math.cos(a), math.sin(a) * .9, 0); ip([(x, y, z + .7 * k), (x + (ex - x) * .5, y - .1, z + 1 * k), (ex, y - .12, ez)], .035 * k, ye[2], derece=2)
def bakir(x, y, z, k=1):
    b = mal('bakir', '#e07a3c', .2, .6, .65); torna([(0, 0), (.4 * k, 0), (.58 * k, .3 * k), (.55 * k, .6 * k), (.26 * k, .95 * k), (.22 * k, 1.2 * k), (.32 * k, 1.38 * k), (.24 * k, 1.36 * k), (0, 1.3 * k)], b, (x, y, z)); ip([(x + .24 * k, y, z + 1.2 * k), (x + .75 * k, y, z + 1.1 * k), (x + .72 * k, y, z + .6 * k), (x + .52 * k, y, z + .45 * k)], .06 * k, b)
def duvar(ad='duvar'):
    """Arka plan: dokuma atölyesi. Telefonda ortadaki 555 piksel, tablette hepsi görünür; üst orta ve orta sakin kalır"""
    du, la, pe, (g0, g1), te, ay, (ir, ig), kan = ATOLYE[ad]; sifirla(900, 1200, 15, egim=0, ornek=48, saydam=False); isik((-7, -8, 11), ig, 3.5, ir, (0, 0, 1)); isik((8, -9, -2), ig * .33, 6, '#bfe0ff'); bpy.context.scene.world.node_tree.nodes['Background'].inputs[1].default_value = .75 if ig > 1000 else .42
    m = mal('duvar', du, .75, 0); n, l, b = dugum(m); g = n.new('ShaderNodeTexNoise'); g.inputs['Scale'].default_value = 1.6; g.inputs['Detail'].default_value = 5; kabart(m, g.outputs[0], .35, .2)
    W, A = (-3.5, 6.1), (3.9, 5) # pencerenin ortası ve cam boyu
    kutu((40, .4, 40), (0, 2, 0), m, .02); w = ahsap('#ffbf66', '#cf7420', .6, (.4, 1, 3)); al = altin(.25); be = mal('be', '#fff6e2', .4, .4)
    # Camın ötesi: gök, güneş ya da ay, bulut, tepeler
    gm = duzRenk(g0); nn = gm.node_tree; tc = nn.nodes.new('ShaderNodeTexCoord'); sp = nn.nodes.new('ShaderNodeSeparateXYZ'); rp = nn.nodes.new('ShaderNodeValToRGB'); nn.links.new(tc.outputs['Generated'], sp.inputs[0]); nn.links.new(sp.outputs[2], rp.inputs[0]); rp.color_ramp.elements[0].color = lin(g0); rp.color_ramp.elements[0].position = .2; rp.color_ramp.elements[1].color = lin(g1); nn.links.new(rp.outputs[0], next(q for q in nn.nodes if q.type == 'EMISSION').inputs[0]); kutu((A[0], .1, A[1]), (W[0], 1.75, W[1]), gm, .01)
    if ay: kure((.55, .02, .55), (W[0] + .8, 1.65, W[1] + (1.3 if ig < 1000 else -.4)), duzRenk(ay))
    if ig < 1000:
        import random; z = random.Random(4); [kure((r, .01, r), (W[0] + z.uniform(-1.8, 1.8), 1.66, W[1] + z.uniform(-.8, 2.3)), duzRenk('#fff6d0')) for r in [.03, .045, .06] * 8]
    else:
        for x, zz, k in ((-.9, 1.4, 1), (1, .5, .75)): [kure((r * k, .02, r * k * .8), (W[0] + x + o * k, 1.64, W[1] + zz + h), duzRenk('#ffffff' if not ay else '#ffe9d0')) for o, h, r in ((-.42, -.04, .25), (0, .06, .38), (.42, -.04, .27))]
    for x, zz, a, h, c, y in ((-1.2, -2.6, 2, 1.7, te[0], 1.6), (1.3, -2.8, 2, 1.5, te[1], 1.56)): 
        o = kure((a, .02, h), (W[0] + x, y, W[1] + zz), duzRenk(c)); q = o.modifiers.new('c', 'BOOLEAN'); c2 = kutu((A[0], 3, A[1]), (W[0], 1.6, W[1]), None, .01); q.object = c2; q.operation = 'INTERSECT'; c2.hide_render = True
    for x in (-1, 1): kutu((.42, .6, A[1] + .8), (W[0] + x * (A[0] / 2 + .15), 1.5, W[1]), be, .12)
    kutu((A[0] + .7, .6, .42), (W[0], 1.5, W[1] + A[1] / 2 + .15), be, .12); kutu((A[0] + 1.2, 1.5, .36), (W[0], 1.1, W[1] - A[1] / 2 - .1), be, .12); kutu((.18, .2, A[1]), (W[0], 1.45, W[1]), be, .06); kutu((A[0], .2, .18), (W[0], 1.45, W[1] + .6), be, .06)
    # Perde: korniş, iki yana toplanmış kumaş, bağ
    silindir(.09, A[0] + 2.2, (W[0], .75, W[1] + A[1] / 2 + .75), al, .02, (0, P / 2, 0)); [kure(.2, (W[0] + e * (A[0] / 2 + 1.15), .75, W[1] + A[1] / 2 + .75), al) for e in (-1, 1)]; pm = mal('perde', pe, .7, 0, 0, .5)
    for e in (-1, 1):
        for i in range(6): x0 = W[0] + e * (A[0] / 2 + .85 - i * .27); x1 = W[0] + e * (A[0] / 2 + .72 - i * .1); ip([(x0, .75, W[1] + 3.2), (x0, .72, W[1] + 1.4), (x1, .7, W[1] - .7), (x1 + e * .02, .72, W[1] - 1.3), (x0 + e * .1, .75, W[1] - 2.9)], .19, pm, incelt=[1, 1.05, .8, .8, 1.15])
        ip([(W[0] + e * (A[0] / 2 + .9), .7, W[1] - .85), (W[0] + e * (A[0] / 2 + .5), .4, W[1] - 1.02), (W[0] + e * (A[0] / 2 + .1), .7, W[1] - .85)], .11, al, derece=2)
    saksi(W[0] - .75, .75, W[1] - A[1] / 2 + .06, .8); bakir(W[0] + .85, .7, W[1] - A[1] / 2 + .06, .72)
    # Kandil: bakır başlık, sıcak ampul
    X, Z = 1.9, 6.3; ip([(X, .2, 10.5), (X, .2, Z + .7)], .035, mal('kablo', '#4a2411', .5, .2), derece=1); torna([(.1, .75), (.2, .7), (.32, .42), (.85, 0), (.8, 0), (.25, .4)], mal('baslik', '#f08a3c', .22, .7, .5), (X, .2, Z)); kure(.27, (X, .2, Z), duzRenk('#fff2c0', 3)); isik((X, -.6, Z - .3), kan, .8, '#ffc36a', (X, 2, Z - 3))
    # Raflar
    for z, ne in ((4.4, ((3.3, 1), (4.75, 4), (6.3, 5))), (.7, ((3.2, 7), (6.4, 6)))):
        kutu((5.6, 1.6, .34), (4.9, 1, z), w, .14); [ip([(x, .9, z - .1), (x, .9, z - .7), (x, 1.7, z - .9)], .09, w, derece=2) for x in (2.9, 6.9)]; [yumak(.72, (x, .7, z + .88), r) for x, r in ne]
    bakir(4.75, .7, .87, .95)
    # Asılı kilimler, lambri, süpürgelik üstü
    asmaKilim(-5.6, .3, .29, 1, lambda i, j: 4 if (k := abs(i - 5) + abs(j - 7)) % 7 == 0 else 2 if k % 7 == 3 else 3 if i in (0, 10) or j in (0, 14) else 1)
    asmaKilim(-1.6, .1, .27, 5, lambda i, j: 3 if j % 5 == 0 else 6 if (i + j) % 4 == 0 else 5 if j < 5 or j > 10 else 2)
    ll = mal('l', la, .5, .3); [kutu((2.1, .3, 5.4), (i * 2.4, 1.7, -8), ll, .2) for i in range(-3, 4)]; kutu((40, .4, 6), (0, 1.9, -8), mal('l2', la, .7, 0), .02); kutu((40, 1, .45), (0, 1.3, -5), be, .15)
    saksi(-6.3, .6, -4.8, 1.15, 12); [yumak(R, (x, .4, -4.78 + R), r, 3) for x, r, R in ((-4.3, 3, .9), (3.9, 2, .95), (5.7, 1, .8))]; bakir(6.9, .7, -4.8, .9)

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
IS = {**{f'i{r}': (lambda r=r: ilmek(r)) for r in range(1, 8)}, **{f'a{r}': (lambda r=r: acik(r)) for r in range(1, 8)}, **{f'k{r}': (lambda r=r: mekik(r)) for r in range(8)}, **{f's{r}': (lambda r=r: soluk(r)) for r in range(1, 8)}, 'boncuk': boncuk, 'tarak': tarak, 'tezgah': tezgah, 'raf': raf, 'yuva': yuva, 'sandik': sandik, **{a: (lambda a=a: duvar(a)) for a in ATOLYE},
      'd-yesil': lambda: dugme('#27c23a', 3.6, 1.2, 'ana'), 'd-krem': lambda: dugme('#fff0cf', 3.6, 1.2, 'yan'), 'd-mavi': lambda: dugme('#2486f0', 1.2, 1.2, 'mavi'), 'serit': serit, 'y1': lambda: yildizS(1), 'y0': lambda: yildizS(0), 'kart': kart}
KONTUR = {'boncuk', 'tarak', 'serit', 'y1', 'y0', 'd-mavi', 'd-yesil', 'd-krem'} | {f'k{r}' for r in range(8)}
if __name__ == '__main__':
    for ad in sys.argv[2:] or IS: IS[ad](); cek(f'{sys.argv[1]}/{ad}.png', koyu='#4a1c0c' if ad in KONTUR else None, **({'doy': 1.05, 'kon': 1} if ad[0] == 's' and ad[1:].isdigit() else {}))
