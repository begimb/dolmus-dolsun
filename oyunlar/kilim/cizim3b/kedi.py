# Atölyenin kedisi Püskül: turuncu tekir. Kullanım: python kedi.py çıktı-klasörü [uyur bak mutlu uzgun]
from ortak import *
P = math.pi
# Kedinin görünümü: KEDI ortam değişkeni. takke (asıl), bere, cicek, tac, duman (gri kürk), smokin (kara kürk, silindir şapka, papyon)
GIYSI = os.environ.get('KEDI', 'takke')
KURK = {'takke': ('#e0641a', '#e86c1c', '#ffa23a', '#ffa83f', '#d9581a'), 'duman': ('#6a7488', '#727c90', '#a4aec0', '#aab4c6', '#5c667a'), 'smokin': ('#17171c', '#1c1c22', '#33333c', '#383842', '#0c0c10')}
def kurk():
    """Kaplan çizgili turuncu kürk: çizgiler nesnenin kendi eksenine göre"""
    R = KURK.get(GIYSI, KURK['takke']); m = mal('kurk', R[3], .5, .22, 0, .25, 0, .1); n, l, b = dugum(m); t = n.new('ShaderNodeTexCoord'); w = n.new('ShaderNodeTexWave'); w.bands_direction = 'X'; w.inputs['Scale'].default_value = 1.15; w.inputs['Distortion'].default_value = 1.6; w.inputs['Detail Scale'].default_value = .8; l.new(t.outputs['Object'], w.inputs[0]); l.new(rampa(m, w.outputs[0], (.0, R[0]), (.2, R[1]), (.34, R[2]), (1, R[3])), b.inputs['Base Color']); return m
def birles(l, m, voksel=.035, yum=10):
    """Küreleri tek, yumuşak bir gövdede kaynaştırır"""
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in l]; bpy.context.view_layer.objects.active = l[0]; bpy.ops.object.convert(target='MESH'); bpy.ops.object.join(); o = bpy.context.object; bpy.ops.object.transform_apply(location=False)
    r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = voksel; r.use_smooth_shade = True; s = o.modifiers.new('s', 'SMOOTH'); s.iterations = yum; s.factor = .6; o.data.materials.clear(); o.data.materials.append(m); return o
def goz_ (x, y, z, k=1, bak=(0, 0), renk='#3fbf3a'):
    kure((.17 * k, .09 * k, .2 * k), (x, y, z), mal('g', '#ffffff', .08, 1, isima=.15)); kure((.125 * k, .06 * k, .15 * k), (x + bak[0], y - .055 * k, z + bak[1]), mal('i', renk, .06, 1)); kure((.08 * k, .045 * k, .115 * k), (x + bak[0], y - .088 * k, z + bak[1]), mal('b', '#140c08', .05, 1))
    kure((.038 * k, .02 * k, .045 * k), (x + bak[0] - .045 * k, y - .125 * k, z + bak[1] + .06 * k), mal('p', '#ffffff', .1, 0, isima=1)); kure(.02 * k, (x + bak[0] + .04 * k, y - .125 * k, z + bak[1] - .05 * k), mal('p', '#ffffff', .1, 0, isima=1))
def kafa(c, ifade, k=1, m=None):
    """c: merkez; ifade: uyur, bak, mutlu, uzgun"""
    bas = len(bpy.data.objects); m = m or kurk(); kr = mal('krem', '#fff3df', .5, .2, 0, .3, 0, .1); pe = mal('pembe', '#ff7f95', .3, .6); ko = mal('cizgi', '#5a200c', .4, .4)
    l = [kure((.62, .52, .5)), kure((.3, .3, .26), (-.36, -.08, -.14)), kure((.3, .3, .26), (.36, -.08, -.14))]
    for e in (-1, 1):
        bpy.ops.mesh.primitive_cone_add(radius1=.24, radius2=.05, depth=.44, location=(e * .38, .02, .5), rotation=(0, e * .32, 0)); l.append(bpy.context.object)
    o = birles(l, m, .03, 8)
    for e in (-1, 1): # kulak içi
        bpy.ops.mesh.primitive_cone_add(radius1=.14, radius2=.02, depth=.28, location=(e * .375, -.145, .49), rotation=(-.1, e * .32, 0)); q = bag(bpy.context.object, pe); q.scale.y = .45; q.modifiers.new('b', 'BEVEL').width = .02
    kure((.2, .15, .15), (-.13, -.44, -.17), kr); kure((.2, .15, .15), (.13, -.44, -.17), kr); kure((.15, .12, .1), (0, -.42, -.29), kr); kure((.075, .06, .05), (0, -.6, -.09), pe)
    for e in (-1, 1):
        for i in (-1, 0, 1): ip([(e * .24, -.52, -.17 + i * .045), (e * .5, -.55, -.15 + i * .09), (e * .74, -.45, -.14 + i * .15)], .011, mal('biyik', '#fffdf5', .4, .2), derece=2)
        ip([(e * .02, -.61, -.17), (e * .09, -.61, -.215), (e * .17, -.575, -.18)], .017, ko, derece=2)
        x = e * .245
        if ifade == 'uyur': ip([(x - .13, -.475, .07), (x - .06, -.52, .0), (x + .06, -.52, .0), (x + .13, -.475, .07)], .026, ko)
        elif ifade == 'mutlu': ip([(x - .14, -.48, .02), (x - .07, -.52, .15), (x + .07, -.52, .15), (x + .14, -.48, .02)], .032, ko)
        elif ifade == 'uzgun': goz_(x, -.45, .05, 1, (-.01 * e, .02)); ip([(e * .12, -.5, .33), (e * .25, -.5, .3), (e * .38, -.46, .22)], .03, ko, derece=2)
        else: goz_(x, -.45, .06, 1.08, (0, .01))
    for i in (-1, 0, 1): ip([(i * .13, -.41, .33), (i * .12, -.33, .42), (i * .1, -.2, .485)], .034, mal('cz', KURK.get(GIYSI, KURK['takke'])[4], .5, .2), incelt=[.5, 1, .7], derece=2)
    if ifade == 'mutlu': kure((.12, .06, .12), (0, -.545, -.28), mal('agiz', '#8e1230', .4, .3)); kure((.075, .04, .055), (0, -.59, -.325), pe)
    if ifade == 'uzgun': kure((.05, .03, .085), (.33, -.55, -.17), mal('yas', '#8fe0ff', .05, 1, isima=.3))
    bpy.ops.object.empty_add(location=(0, 0, 0)); u = bpy.context.object
    for o in list(bpy.data.objects)[:]:
        if o.name not in ESKI and o is not u and o.parent is None: o.parent = u
    u.location = c; u.scale = (k,) * 3; return u
ESKI = set()
def isaretle(): ESKI.clear(); ESKI.update(o.name for o in bpy.data.objects)
def minder(yer=(0, 0, 0), k=1):
    m = mal('min', '#d8142f', .4, .4, 0, .3); g = altin(.22); kutu((2.1 * k, 1.5 * k, .34), yer, m, .17, 10); ip([(yer[0] + 1.1 * k * math.copysign(abs(math.cos(t)) ** .45, math.cos(t)), yer[1] + .8 * k * math.copysign(abs(math.sin(t)) ** .45, math.sin(t)), yer[2]) for t in [i * TAU / 48 for i in range(48)]], .06, g, True)
def uyur():
    sifirla(330, 270, 2.5, (0, 0, .62), 14, 48); isiklar(.75, 1.5, (0, 0, .6)); minder((0, 0, 0)); m = kurk(); kr = mal('krem', '#fff3df', .5, .2, 0, .3)
    birles([kure((.72, .52, .46), (.22, .1, .56)), kure((.45, .44, .38), (.55, .02, .48)), kure((.4, .4, .34), (-.2, 0, .45))], m, .035, 12)
    ip([(.95, .1, .32), (1, -.35, .3), (.6, -.58, .29), (.1, -.62, .29)], .125, m, incelt=[.9, 1, 1, .9]); kure((.14, .12, .12), (.02, -.62, .29), kr); [kure((.17, .2, .11), (x, -.5, .27), kr) for x in (-.62, -.25)]
    isaretle(); u = kafa((-.42, -.24, .66), 'uyur', .82, m); u.rotation_euler = (.12, -.1, -.1)
def bak():
    sifirla(260, 260, 1.75, (0, 0, .1), 4, 48); isiklar(.62, 1.2); isaretle(); kafa((0, 0, .02), 'bak', 1); kr = mal('krem', '#fff3df', .5, .2, 0, .3); [kure((.17, .2, .14), (x, -.45, -.6), kr) for x in (-.36, .36)]
def govde(m, kr, z=0):
    birles([kure((.56, .46, .6), (0, .05, .55 + z)), kure((.62, .52, .42), (0, .02, .36 + z))], m, .035, 10); kure((.38, .2, .46), (0, -.33, .5 + z), kr); [kure((.26, .34, .15), (e * .36, -.4, .14 + z), kr) for e in (-1, 1)]
def topu(R, yer, r):
    import nesne; nesne.yunTopu(R, yer, r)
def mutlu():
    sifirla(460, 520, 2.6, (0, 0, 1.06), 6, 56); isiklar(.72, 1.7, (0, 0, 1)); m = kurk(); kr = mal('krem', '#fff3df', .5, .2, 0, .3); govde(m, kr)
    for e in (-1, 1): ip([(e * .4, -.05, .85), (e * .75, -.15, 1.1), (e * .92, -.2, 1.5)], .17, m, incelt=[1, 1, .95], derece=2); kure((.2, .18, .2), (e * .93, -.21, 1.56), kr)
    ip([(.45, .3, .3), (1, .35, .3), (1.12, .3, .8), (.95, .3, 1.05)], .13, m, incelt=[1, 1, .95, .7]); isaretle(); kafa((0, -.05, 1.45), 'mutlu', 1, m); takke((0, -.05, 1.45))
    g = altin(.2); ip([(.44 * math.cos(t), -.02 + .42 * math.sin(t), 1 + .02 * math.sin(t)) for t in [i * TAU / 24 for i in range(24)]], .055, mal('tas', '#1f7bff', .2, .8), True); kure(.1, (0, -.5, .95), g)
def uzgun():
    sifirla(460, 460, 2.7, (0, 0, .95), 6, 56); isiklar(.72, 1.7, (0, 0, 1)); m = kurk(); kr = mal('krem', '#fff3df', .5, .2, 0, .3); govde(m, kr); isaretle(); kafa((0, -.08, 1.36), 'uzgun', 1, m).rotation_euler = (0, -.12, 0)
    for e in (-1, 1): ip([(e * .45, -.1, .8), (e * .52, -.42, .6), (e * .3, -.6, .42)], .15, m, derece=2); kure((.17, .16, .16), (e * .27, -.62, .4), kr)
    for r, z, R, a in [(1, .55, .68, .22), (4, .78, .62, -.25), (2, .38, .74, .1), (5, .68, .66, .35)]: ip([(R * math.cos(t), R * .95 * math.sin(t) - .08, z + a * math.cos(t + r)) for t in [i * TAU / 30 for i in range(30)]], .052, yun(r, 70), True)
    topu(.32, (1, -.35, .3), 1); topu(.25, (-1.02, -.3, .24), 4)
def cicek_(yer, renk, k):
    m = mal('yp', renk, .4, .4)
    for i in range(5): kure((.06 * k, .04 * k, .06 * k), (yer[0] + .068 * k * math.cos(i * TAU / 5 + .3), yer[1], yer[2] + .068 * k * math.sin(i * TAU / 5 + .3)), m)
    kure(.045 * k, (yer[0], yer[1] - .028 * k, yer[2]), altin(.25))
def takke(c, k=1):
    """Kedinin başlığı. takke: püsküllü, kilim bordürlü. c: kafanın merkezi, k: kafanın ölçeği"""
    y = lambda x, a, z: (c[0] + x * k, c[1] + a * k, c[2] + z * k); g = mal('puskul', '#ffbe0a', .45, .3, 0, .2)
    if GIYSI == 'bere': # örgü bere, ponponlu
        b = mal('bere', '#1f62e6', .7, .05, 0, .5); kure((.3 * k, .29 * k, .25 * k), y(0, -.05, .56), b); silindir(.305 * k, .1 * k, y(0, -.05, .5), mal('kat', '#fff0d0', .7, .05, 0, .5), .04 * k); kure(.11 * k, y(0, -.05, .84), mal('ponpon', '#ffffff', .8, 0, 0, .6))
        for j in range(-3, 4): t = j * .36; kure((.03 * k, .03 * k, .12 * k), y(.3 * math.sin(t), -.05 - .29 * math.cos(t), .62), mal('ser', '#ffbe0a', .6, .1))
        return
    if GIYSI == 'cicek': # çiçek tacı
        ip([y(.43 * math.cos(t), -.03 + .4 * math.sin(t), .44 + .03 * math.cos(t)) for t in [i * TAU / 24 for i in range(24)]], .035 * k, mal('dal', '#12a856', .4, .4), True)
        for j in range(-3, 4): t = j * .42; cicek_(y(.45 * math.sin(t), -.03 - .43 * math.cos(t), .46 + .02 * math.cos(t)), ['#ff5a7a', '#ffffff', '#ffbe0a', '#a033d6'][j % 4], 1.25 * k)
        return
    if GIYSI == 'tac': # altın taç, yakut ve zümrüt
        a_ = altin(.14); silindir(.25 * k, .1 * k, y(0, -.05, .56), a_, .03 * k)
        for j in range(8):
            t = j * TAU / 8; bpy.ops.mesh.primitive_cone_add(radius1=.07 * k, radius2=.012 * k, depth=.2 * k, location=y(.22 * math.sin(t), -.05 - .22 * math.cos(t), .69)); bag(bpy.context.object, a_); kure(.035 * k, y(.22 * math.sin(t), -.05 - .22 * math.cos(t), .8), a_)
        for j in range(-2, 3): t = j * .6; kure((.04 * k, .03 * k, .04 * k), y(.255 * math.sin(t), -.05 - .255 * math.cos(t), .56), mal('tas', ['#e3122b', '#12a856'][j % 2], .08, 1, isima=.2))
        kure((.2 * k, .2 * k, .1 * k), y(0, -.05, .6), mal('kadife', '#a01030', .6, .1, 0, .6)); return
    if GIYSI == 'smokin': # silindir şapka ve papyon
        s_ = mal('sapka', '#1c1c22', .35, .6); silindir(.33 * k, .035 * k, y(0, -.05, .5), s_, .012 * k); silindir(.22 * k, .34 * k, y(0, -.05, .67), s_, .03 * k); silindir(.225 * k, .07 * k, y(0, -.05, .55), mal('bant', '#e3122b', .4, .4), .01 * k)
        p_ = mal('papyon', '#e3122b', .4, .5, 0, .3); [kure((.17 * k, .07 * k, .12 * k), y(e * .15, -.47, -.53), p_, (0, e * .35, 0)) for e in (-1, 1)]; kure(.065 * k, y(0, -.52, -.53), p_); return
    kure((.277 * k, .268 * k, .241 * k), y(0, -.054, .554), mal('takke', '#d8142f', .5, .2, 0, .4)); silindir(.286 * k, .116 * k, y(0, -.054, .527), mal('bant', '#ffbe0a', .4, .3), .045 * k)
    for j in range(-3, 4):
        t = j * .36; o = kutu((.067 * k, .036 * k, .067 * k), y(.29 * math.sin(t), -.054 - .29 * math.cos(t), .527), mal('bk', ['#1f62e6', '#e3122b'][j % 2], .3, .6), .011 * k); o.rotation_mode = 'ZXY'; o.rotation_euler = (0, P / 4, t)
    kure(.054 * k, y(0, -.054, .812), altin()); ip([y(0, -.09, .812), y(.268, -.268, .929), y(.554, -.375, .661), y(.589, -.393, .375)], .031 * k, g); kure((.08 * k, .08 * k, .071 * k), y(.589, -.393, .339), altin())
    for i in range(13): a = i * TAU / 13; u, v = math.cos(a), math.sin(a); ip([y(.589 + .045 * u, -.393 + .045 * v, .304), y(.589 + .08 * u, -.393 + .08 * v, .152), y(.589 + .107 * u, -.393 + .107 * v, -.018)], .023 * k, g, derece=2)
# Uygulama simgesi: püsküllü takkesiyle gülen Püskül. Büyük çizilir (1024)
def simge(): sifirla(1024, 1024, 2.1, (0, 0, .08), 4, 40); isiklar(.62, 1.4); isaretle(); kafa((0, 0, -.12), 'mutlu', 1.12); takke((0, 0, -.12), 1.12)
# ---- Canlandırma kareleri: tek şeritte yan yana dizilir (paket.py), sayfada CSS steps() ile oynar ----
def govde2(m, kr, kuy, on=(0, 0)): # oturan gövde. kuy: kuyruk açısı, on: iki ön patinin (yan, yukarı) kayması
    govde(m, kr); ip([(.42, .3, .25), (.95, .32, .2), (1.12 + .1 * kuy, .3, .62), (1.02 + .3 * kuy, .3, 1.02 + .05 * abs(kuy))], .125, m, incelt=[1, 1, .95, .7]); kure((.1, .1, .11), (1.02 + .3 * kuy, .3, 1.05 + .05 * abs(kuy)), kr)
    g = altin(.2); ip([(.44 * math.cos(q), -.02 + .42 * math.sin(q), 1 + .02 * math.sin(q)) for q in [i * TAU / 24 for i in range(24)]], .055, mal('tas', '#1f7bff', .2, .8), True); kure(.1, (0, -.5, .95), g)
def bacak(m, kr, e, x, y, z): ip([(e * .34, -.12, .8), (e * .4 + x * .5, -.36 + y * .5, .5 + z * .5), (e * .27 + x, -.5 + y, .2 + z)], .15, m, derece=2); kure((.17, .18, .14), (e * .27 + x, -.55 + y, .17 + z), kr)
KARE = {'otur': 12, 'pati': 12, 'kos': 8, 'dans': 12}
def otur(i): # kuyruk sallar, başını hafif yatırır, bir kez göz kırpar
    sifirla(330, 380, 2.72, (.12, 0, 1.13), 6, 28); isiklar(.72, 1.7, (0, 0, 1)); t = i / 12 * TAU; m = kurk(); kr = mal('krem', '#fff3df', .5, .2, 0, .3); govde2(m, kr, math.sin(t)); [bacak(m, kr, e, 0, 0, 0) for e in (-1, 1)]
    isaretle(); u = kafa((0, -.05, 1.45 + .012 * math.cos(2 * t)), 'mutlu' if i in (8, 9) else 'bak', 1, m); isaretle(); takke((0, -.05, 1.45 + .012 * math.cos(2 * t))); u.rotation_euler = (0, 0, .1 * math.sin(t))
def pati(i): # yumağı iki patisi arasında yuvarlar
    sifirla(330, 380, 2.72, (.12, 0, 1.13), 6, 28); isiklar(.72, 1.7, (0, 0, 1)); t = i / 12 * TAU; b = math.sin(t); m = kurk(); kr = mal('krem', '#fff3df', .5, .2, 0, .3); govde2(m, kr, -b)
    for e in (-1, 1): k = max(0, math.cos(t) * e); bacak(m, kr, e, e * .12 - e * .16 * k, -.12, .1 + .42 * k)
    n = len(bpy.data.objects); eski = set(bpy.data.objects); topu(.27, (0, 0, 0), 1); bpy.ops.object.empty_add(location=(0, 0, 0)); u = bpy.context.object
    for o in list(bpy.data.objects):
        if o not in eski and o is not u: o.parent = u
    u.location = (.34 * b, -.86, .26); u.rotation_euler = (0, 1.25 * b, 0); isaretle(); kafa((.06 * b, -.1, 1.38), 'mutlu' if i in (0, 1, 6, 7) else 'bak', 1, m).rotation_euler = (.08, .1 * b, .22 * b); takke((.06 * b, -.1, 1.38))
def kos(i): # sola doğru koşar, başı bize dönük
    sifirla(400, 330, 3.3, (.1, 0, .92), 6, 28); isiklar(.72, 1.7, (0, 0, 1)); t = i / 8 * TAU; h = .1 * abs(math.sin(t)); m = kurk(); kr = mal('krem', '#fff3df', .5, .2, 0, .3)
    birles([kure((.62, .42, .4), (.15, 0, .78 + h)), kure((.44, .4, .4), (.62, .02, .76 + h)), kure((.4, .38, .4), (-.32, 0, .82 + h))], m, .035, 10)
    for x, y, f in [(-.42, -.22, 0), (-.34, .22, .9), (.66, -.22, math.pi), (.74, .22, math.pi + .9)]:
        s = math.sin(t + f) * .42; k = max(0, math.cos(t + f)) * .2; ip([(x, y, .7 + h), (x + s * .5, y, .42 + h * .5), (x + s, y - .02, .16 + k)], .14, m, derece=2); kure((.18, .15, .12), (x + s - .05, y - .03, .13 + k), kr)
    ip([(.95, .05, .85 + h), (1.3, .05, 1.0 + h), (1.45, .05, 1.3 + .1 * math.sin(t)), (1.35 + .08 * math.cos(t), .05, 1.62 + .08 * math.sin(t))], .12, m, incelt=[1, 1, .95, .7])
    isaretle(); kafa((-.62, -.18, 1.22 + h * .7), 'mutlu', .82, m).rotation_euler = (0, .06 * math.sin(t), -.25); takke((-.62, -.18, 1.22 + h * .7), .82)
def dans(i): # sevinçten zıplar: iki yana sallanır, patileri havada, tur başına iki sıçrayış
    sifirla(330, 380, 2.72, (.12, 0, 1.13), 6, 28); isiklar(.72, 1.7, (0, 0, 1)); t = i / 12 * TAU; b = math.sin(t); h = .2 * abs(math.sin(t)) ** 1.4; ez = 1 - .1 * max(0, 1 - h * 9); m = kurk(); kr = mal('krem', '#fff3df', .5, .2, 0, .3); once = set(bpy.data.objects); k = .84
    govde(m, kr); ip([(.42, .3, .25), (.9, .32, .25), (1.05, .3, .65), (.98 - .22 * b, .3, 1.05)], .125, m, incelt=[1, 1, .95, .7]); kure((.1, .1, .11), (.98 - .22 * b, .3, 1.08), kr)
    for e in (-1, 1): s = .16 * math.sin(2 * t + e); ip([(e * .4, -.05, .85), (e * .74, -.15, 1.02), (e * .86, -.24, 1.38 + s)], .16, m, incelt=[1, 1, .95], derece=2); kure((.19, .17, .19), (e * .87, -.25, 1.44 + s), kr)
    g = altin(.2); ip([(.44 * math.cos(q), -.02 + .42 * math.sin(q), 1 + .02 * math.sin(q)) for q in [j * TAU / 24 for j in range(24)]], .055, mal('tas', '#1f7bff', .2, .8), True); kure(.1, (0, -.5, .95), g)
    isaretle(); kafa((0, -.05, 1.45), 'mutlu', 1, m).rotation_euler = (0, .1 * b, 0); takke((.05 * b, -.05, 1.45)); bpy.ops.object.empty_add(location=(0, 0, 0)); u = bpy.context.object
    for o in list(bpy.data.objects):
        if o not in once and o is not u and o.parent is None: o.parent = u
    u.location = (.1 * b, 0, h); u.rotation_euler = (0, .12 * b, 0); u.scale = (k * (2 - ez), k, k * ez)
if __name__ == '__main__' and len(sys.argv) > 2 and sys.argv[2].partition('-')[0] in KARE:
    for ad in sys.argv[2:]:
        k, _, i = ad.partition('-')
        for i in [int(i)] if i else range(KARE[k]): globals()[k](i); cek(f'{sys.argv[1]}/ked-{k}-{i}.png', koyu='#4a1c0c')
elif __name__ == '__main__':
    for ad in sys.argv[2:] or ['uyur', 'bak', 'mutlu', 'uzgun']: globals()[ad](); cek(f'{sys.argv[1]}/kedi-{ad}.png', koyu='#4a1c0c')
