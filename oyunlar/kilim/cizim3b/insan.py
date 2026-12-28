# Dokumacılar: göğüsten yukarı on iki karakter, dörder yüz ifadesi. Kullanım: python insan.py çıktı-klasörü [elif zeynep-telas ...]
from ortak import *
from kedi import kafa, isaretle, birles, kurk, takke, goz_
P = math.pi; IFADE = ('iyi', 'sevinc', 'telas', 'uzgun'); Z = .26 # Z: baş merkezinin yüksekliği
def yay(x, y, z, en, kalk, r, m, egik=0): return ip([(x - en, y + .03, z - egik), (x - en * .45, y - .015, z + kalk), (x + en * .45, y - .015, z + kalk), (x + en, y + .03, z + egik)], r, m)
def gozler(ifade, renk, kirpik, kas, kalin):
    ko = mal('kirpik', '#2a1208', .4, .4); ks = mal('kas', kas, .6, .1)
    for e in (-1, 1):
        x, z = e * .205, Z + .04
        if ifade == 'sevinc': yay(x, -.5, z - .05, .105, .13, .03, ko)
        else:
            k = 1.14 if ifade == 'telas' else 1; bak = (-.012 * e, -.035) if ifade == 'uzgun' else (0, .012)
            kure((.122 * k, .07, .15 * k), (x, -.448, z), mal('ak', '#ffffff', .08, 1, isima=.12)); kure((.088, .05, .108), (x + bak[0], -.482, z + bak[1]), mal('iris', renk, .06, 1)); kure((.055, .035, .072), (x + bak[0], -.51, z + bak[1]), mal('bebek', '#120a06', .05, 1))
            kure((.03, .015, .034), (x + bak[0] - .032, -.54, z + bak[1] + .045), mal('p', '#ffffff', .1, 0, isima=1)); kure(.014, (x + bak[0] + .03, -.538, z + bak[1] - .035), mal('p', '#ffffff', .1, 0, isima=1))
            if kirpik: yay(x, -.485, z + .1 * k, .12, .055, .022, ko); ip([(x + e * .11, -.46, z + .09 * k), (x + e * .18, -.42, z + .14 * k)], .018, ko, derece=1)
        h, g = {'iyi': (.25, 0), 'sevinc': (.27, 0), 'telas': (.32, -e * .035), 'uzgun': (.25, -e * .06)}[ifade]; h = min(h, .245) if kalin > .04 else h; yay(x, -.45, z + h - .04, .125, .035, kalin, ks, g)
def agiz(ifade, z=0, y=-.475):
    if ifade == 'iyi': ip([(-.15, y + .02, Z - .24 + z), (-.07, y - .02, Z - .31 + z), (.07, y - .02, Z - .31 + z), (.15, y + .02, Z - .24 + z)], .022, mal('dudak', '#b3342f', .35, .5))
    elif ifade == 'uzgun': ip([(-.12, y + .02, Z - .33 + z), (-.05, y - .01, Z - .25 + z), (.05, y - .01, Z - .25 + z), (.12, y + .02, Z - .33 + z)], .022, mal('dudak', '#b3342f', .35, .5))
    elif ifade == 'telas': kure((.075, .05, .1), (0, y + .015, Z - .29 + z), mal('ic', '#7a1020', .4, .3)); kure((.045, .03, .035), (0, y - .015, Z - .345 + z), mal('dil', '#ff6f80', .3, .6))
    else: # açık gülüş: üst dişler, dil
        o = kure((.17, .07, .15), (0, y + .02, Z - .22 + z), mal('ic', '#7a1020', .4, .3)); b = o.modifiers.new('k', 'BOOLEAN'); q = kutu((1, 1, .4), (0, y, Z - .02 + z), None, .01); q.hide_render = True; b.object = q; b.operation = 'DIFFERENCE'
        kutu((.26, .05, .055), (0, y - .035, Z - .243 + z), mal('dis', '#ffffff', .15, .8), .02); kure((.085, .035, .045), (0, y - .03, Z - .33 + z), mal('dil', '#ff6f80', .3, .6))
def bas(ten, ifade, renk='#7a3f14', kirpik=0, kas='#4a2614', kalin=.028, ag=0, burun=1):
    t = mal('ten', ten, .42, .25, 0, .12, 0, .18); al = mal('al', '#ff7a66', .6, 0, alt=.2)
    birles([kure((.5, .46, .5), (0, 0, Z + .05)), kure((.42, .4, .34), (0, -.05, Z - .18)), kure((.2, .2, .28), (0, .02, Z - .5))], t, .025, 8)
    for e in (-1, 1): kure((.09, .07, .13), (e * .5, .02, Z - .02), t); kure((.1, .03, .07), (e * .31, -.405, Z - .15), al)
    kure((.07 * burun, .075 * burun, .065 * burun), (0, -.5, Z - .09), t); gozler(ifade, renk, kirpik, kas, kalin); agiz(ifade, ag)
    if ifade == 'telas':
        d = mal('ter', '#7fdcff', .05, 1, isima=.25); kure((.07, .05, .08), (.5, -.4, Z + .28), d); bpy.ops.mesh.primitive_cone_add(radius1=.062, radius2=.005, depth=.14, location=(.5, -.4, Z + .39)); bag(bpy.context.object, d)
    if ifade == 'uzgun': kure((.04, .03, .065), (.26, -.47, Z - .13), mal('yas', '#8fe0ff', .05, 1, isima=.3))
    return t
def govde(renk, kadife=.3): m = mal('giysi', renk, .55, .12, 0, kadife); birles([kure((.72, .42, .42), (0, .08, -.86)), kure((.5, .36, .3), (0, .06, -.55))], m, .03, 10); return m
def baklava(x, y, z, b, renk, egik=0): o = kutu((b, .05, b), (x, y, z), mal('bk', renk, .3, .7), .02); o.rotation_euler = (egik, P / 4, 0)
def cicek(x, y, z, renk, k=1):
    m = mal('yp', renk, .4, .4)
    for i in range(5): kure((.055 * k, .035, .055 * k), (x + .062 * k * math.cos(i * TAU / 5 + .3), y, z + .062 * k * math.sin(i * TAU / 5 + .3)), m)
    kure(.042 * k, (x, y - .025, z), altin(.25))
def on(z, a, b, c, m, x=0): # bir elipsoidin ön yüzündeki y; süsler yüzeye otursun
    k = 1 - ((z - m[2]) / c) ** 2 - (x / a) ** 2; return m[1] - b * math.sqrt(max(.02, k))

def elif_(i):
    bas('#ffc79a', i, '#8a4a14', 1, '#5a2c10'); sa = mal('sac', '#8a4216', .4, .5, 0, .2); A = (.565, .55, .53); M = (0, .1, Z + .13)
    kure((.55, .5, .5), (0, .12, Z + .1), sa); [kure((.25, .1, .1), (e * .2, -.33, Z + .42), sa, (0, e * .5, 0)) for e in (-1, 1)]; [kure((.09, .1, .2), (e * .48, -.16, Z + .1), sa) for e in (-1, 1)]
    y = mal('yemeni', '#e3202f', .5, .2, 0, .3); kure(A, (0, .13, Z + .2), y); ip([(.56 * math.cos(t), .06 - .46 * math.sin(t), Z + .3 + .22 * math.sin(t)) for t in [P * j / 20 for j in range(21)]], .06, mal('ke', '#ffd05a', .3, .6))
    for x, z, r in [(-.27, .53, '#ffffff'), (0, .62, '#ffe27a'), (.27, .53, '#ffffff')]: cicek(x, on(Z + z, *A, (0, .13, Z + .2), x) - .02, Z + z, r, 1.15)
    for j in range(5): kure((.115 - j * .008, .11, .12), (.52 + .03 * math.sin(j * 1.4), -.2 - .03 * j, Z - .2 - j * .15), sa)
    kure((.06, .06, .05), (.53, -.35, Z - .87), altin()); govde('#fff0d0'); ye = mal('yelek', '#12a856', .5, .2, 0, .3)
    for e in (-1, 1): kure((.36, .4, .46), (e * .46, .03, -.86), ye); ip([(e * .2, -.27, -.55), (e * .2, -.37, -.75), (e * .15, -.4, -1.1)], .035, altin())
    for x in (-.45, .45): baklava(x, -.37, -.9, .12, '#ffbe0a', .1)
def zeynep(i):
    sa = mal('sac', '#2c1a22', .3, .7, 0, .1); bas('#f0aa74', i, '#5a2a10', 1, '#22120c', .034)
    kure((.58, .54, .56), (0, .12, Z + .12), sa)
    for e in (-1, 1):
        for j in range(5): kure((.19, .2, .18), (e * (.5 + .06 * math.sin(j * 2.1)), .08, Z + .1 - j * .2), sa)
        kure((.28, .13, .17), (e * .24, -.27, Z + .42), sa, (0, e * .5, 0)); halka(.075, .02, (e * .53, -.2, Z - .26), altin(), (P / 2, 0, 0))
    ip([(.585 * math.cos(t), -.02 - .42 * math.sin(t), Z + .24 + .27 * math.sin(t)) for t in [P * j / 24 for j in range(25)]], .075, mal('bant', '#ffbe0a', .4, .3, 0, .3))
    for j in range(7): t = P * (.2 + .1 * j); silindir(.055, .03, (.585 * math.cos(t), -.09 - .42 * math.sin(t), Z + .19 + .27 * math.sin(t)), altin(.15), .01, (P / 2, 0, 0))
    govde('#a033d6'); g = altin(); [ip([(e * .3, -.2, -.5), (e * .2, -.36, -.68), (0, -.42, -.92)], .045, g, derece=2) for e in (-1, 1)]; kure(.08, (0, -.45, -.93), mal('tas', '#12c0a8', .08, 1))
def hasan(i):
    bas('#f3b384', i, '#5a3214', 0, '#f4efe6', .055, -.06, 1.35); ak = mal('ak', '#fffaf0', .6, .1, 0, .3); z = {'sevinc': .035, 'uzgun': -.02}.get(i, 0)
    for e in (-1, 1): ip([(0, -.52, Z - .185 + z), (e * .12, -.545, Z - .2 + z), (e * .26, -.49, Z - .225 + z), (e * .37, -.42, Z - .15 + z)], .085, ak, incelt=[.8, 1.1, .8, .25]); kure((.09, .15, .19), (e * .46, -.05, Z + .1), ak)
    k = mal('kasket', '#8a5a34', .7, .05, 0, .5); kure((.6, .58, .3), (0, .06, Z + .46), k); silindir(.51, .16, (0, .03, Z + .35), mal('ku', '#5f3a1e', .7, .05, 0, .4), .05)
    s = kure((.42, .32, .06), (0, -.42, Z + .32), mal('si', '#5f3a1e', .4, .4)); s.rotation_euler = (.2, 0, 0); kure(.06, (0, .02, Z + .77), k)
    govde('#fff0d0'); ye = mal('yelek', '#a8713e', .7, .05, 0, .5)
    for e in (-1, 1): kure((.38, .4, .5), (e * .45, .03, -.84), ye); ip([(e * .16, -.25, -.52), (e * .19, -.37, -.75), (e * .14, -.4, -1.1)], .06, mal('ku', '#fff6e2', .7, 0, 0, .6))
    [kure(.035, (0, -.38, -.72 - j * .16), mal('dg', '#5f3a1e', .3, .6)) for j in range(3)]
def ayse(i):
    bas('#ffc6a0', i, '#6a4a34', 0, '#d8cfc6', .03); gr = mal('sac', '#efe8e0', .5, .3, 0, .3); A = (.6, .57, .58); M = (0, .13, Z + .1)
    [kure((.25, .1, .1), (e * .2, -.29, Z + .47), gr, (0, e * .5, 0)) for e in (-1, 1)]
    o = mal('ortu', '#ffffff', .55, .15, 0, .3); kure(A, M, o); ip([(.535 * math.cos(t), -.12 - .1 * math.sin(t), Z + .0 + .53 * math.sin(t) * (1 if math.sin(t) > 0 else 1.0)) for t in [TAU * j / 40 for j in range(40)]], .1, o, True)
    ip([(.5 * math.cos(t), -.22 - .1 * math.sin(t), Z + .5 * math.sin(t)) for t in [TAU * j / 40 for j in range(40)]], .022, mal('oya', '#a033d6', .4, .4), True)
    for x, z in [(-.36, .5), (0, .64), (.36, .5)]: cicek(x, on(Z + z, *A, M, x) - .1, Z + z, '#ff5a7a', .9)
    g = altin(.15); [halka(.15, .02, (e * .205, -.55, Z + .035), g, (P / 2, 0, 0)) for e in (-1, 1)]; ip([(-.06, -.55, Z + .05), (0, -.57, Z + .08), (.06, -.55, Z + .05)], .02, g, derece=2)
    govde('#1f62e6'); s = mal('sal', '#ffffff', .6, .1, 0, .4); [kure((.33, .13, .15), (e * .2, -.28, -.56), s, (0, -e * .6, 0)) for e in (-1, 1)]; kure((.1, .1, .1), (0, -.4, -.6), s); [baklava(x, -.36, -.86, .1, r, .15) for x, r in ((-.4, '#ffbe0a'), (0, '#ff5a7a'), (.4, '#ffbe0a'))]
def kemal(i):
    bas('#d8905a', i, '#3a1c0a', 0, '#22130c', .046, .02); sk = mal('sakal', '#2c1a12', .6, .15, 0, .3)
    birles([kure((.4, .3, .26), (0, -.13, Z - .38)), kure((.13, .22, .28), (-.44, -.05, Z - .16)), kure((.13, .22, .28), (.44, -.05, Z - .16))], sk, .025, 6)
    for e in (-1, 1): ip([(0, -.515, Z - .175), (e * .1, -.53, Z - .185), (e * .2, -.47, Z - .24)], .042, sk, incelt=[.9, 1, .4], derece=2)
    k = mal('takke', '#d8142f', .5, .2, 0, .4); kure((.55, .53, .46), (0, .06, Z + .27), k); silindir(.535, .2, (0, .04, Z + .32), mal('bant', '#8e0a22', .5, .2, 0, .3), .06)
    for j in range(-3, 4): t = j * .33; o = kutu((.1, .05, .1), (.545 * math.sin(t), .04 - .545 * math.cos(t), Z + .32), altin(), .015); o.rotation_euler = (0, P / 4, 0); o.rotation_mode = 'ZXY'; o.rotation_euler = (0, P / 4, t)
    kure(.07, (0, .04, Z + .72), altin()); govde('#fff0d0'); on_ = mal('onluk', '#1c7fae', .55, .15, 0, .3); kutu((.62, .3, .7), (0, -.24, -1.02), on_, .1); [ip([(e * .25, -.36, -.72), (e * .3, -.22, -.5), (e * .3, .05, -.42)], .05, on_, derece=2) for e in (-1, 1)]; [kure(.045, (e * .24, -.4, -.76), altin()) for e in (-1, 1)]
def tekir(i):
    m = kurk(); kr = mal('krem', '#fff3df', .5, .2, 0, .3); birles([kure((.6, .42, .5), (0, .08, -.8)), kure((.46, .4, .34), (0, .04, -.5))], m, .03, 10); kure((.34, .16, .4), (0, -.3, -.86), kr)
    isaretle(); kafa((0, -.02, Z + .02), {'iyi': 'bak', 'sevinc': 'mutlu', 'telas': 'bak', 'uzgun': 'uzgun'}[i], .94); takke((0, -.02, Z), .94)
    if i == 'telas': kure((.075, .05, .09), (0, -.57, Z - .28), mal('ic', '#7a1020', .4, .3)); d = mal('ter', '#7fdcff', .05, 1, isima=.25); kure((.075, .05, .085), (.62, -.4, Z + .3), d); bpy.ops.mesh.primitive_cone_add(radius1=.066, radius2=.005, depth=.15, location=(.62, -.4, Z + .42)); bag(bpy.context.object, d)
    ip([(.42 * math.cos(t), -.04 + .4 * math.sin(t), -.38 + .02 * math.sin(t)) for t in [j * TAU / 24 for j in range(24)]], .06, mal('tasma', '#1f7bff', .2, .8), True); kure(.1, (0, -.5, -.45), altin(.2))
# --- İkinci altı dokumacı ---
def defne(i): # iki örgülü minik çırak, kurdeleli
    sa = mal('sac', '#5a2e14', .4, .5, 0, .2); bas('#ffcfa6', i, '#2f7a3a', 1, '#4a2410', .026)
    kure((.57, .54, .55), (0, .13, Z + .13), sa); [kure((.2, .11, .12), (x, -.33, Z + .42), sa, (0, x * 1.6, 0)) for x in (-.28, 0, .28)]
    k = mal('kurdele', '#ff4f8b', .35, .6)
    for e in (-1, 1):
        kure(.17, (e * .6, .05, Z + .26), sa); [kure((.13 - j * .012, .13, .13), (e * (.72 + .02 * j), 0, Z + .08 - j * .16), sa) for j in range(4)]
        for d in (-1, 1): kure((.13, .06, .085), (e * .57 + d * .11, -.16, Z + .4), k, (0, d * .5, 0))
        kure(.055, (e * .57, -.2, Z + .4), k)
        for q in range(3): kure(.017, (e * (.23 + .06 * q), -.462 + .02 * q, Z - .09 - .03 * (q % 2)), mal('cil', '#d98a56', .6))
    govde('#ffd23f'); [kure((.24, .12, .13), (e * .17, -.3, -.55), mal('yaka', '#ffffff', .5, .2, 0, .3), (0, -e * .5, 0)) for e in (-1, 1)]; cicek(0, -.44, -.62, '#ff4f8b', 1); [baklava(x, -.37, -.92, .1, '#12a856', .1) for x in (-.4, .4)]
def mert(i): # balıkçı: denizci kasketi, çizgili tişört
    bas('#e9a670', i, '#1c6fae', 0, '#2c1608', .036, 0, 1.1); sa = mal('sac', '#2c1608', .4, .5, 0, .2)
    kure((.54, .5, .46), (0, .13, Z + .12), sa); [kure((.17, .1, .1), (x, -.35, Z + .36), sa, (0, .5, 0)) for x in (-.26, -.02, .22)]
    b = mal('bere', '#ffffff', .5, .25, 0, .3); kure((.6, .57, .22), (0, .06, Z + .56), b); silindir(.525, .17, (0, .03, Z + .42), mal('kusak', '#143a86', .45, .3), .05)
    s = kure((.4, .3, .05), (0, -.45, Z + .36), mal('siper', '#0c2350', .2, .8)); s.rotation_euler = (.22, 0, 0)
    a = altin(); y = -.53; halka(.045, .014, (0, y, Z + .5), a, (P / 2, 0, 0)); ip([(0, y, Z + .46), (0, y, Z + .36)], .016, a, derece=1); ip([(-.07, y, Z + .41), (-.04, y, Z + .36), (.04, y, Z + .36), (.07, y, Z + .41)], .016, a)
    govde('#ffffff'); la = mal('serit', '#1f62e6', .5, .2)
    for z in (-.62, -.78, -.94, -1.08): r = .72 * math.sqrt(max(.05, 1 - ((z + .86) / .42) ** 2)) if z < -.7 else .56; ip([(r * 1.01 * math.cos(q), .08 - (.43 if z < -.7 else .4) * r / .7 * math.sin(q), z) for q in [P * j / 16 for j in range(17)]], .04, la)
    f = mal('fular', '#e3122b', .45, .3, 0, .3); ip([(.34 * math.cos(q), .02 - .36 * math.sin(q), -.46 - .04 * math.sin(q)) for q in [TAU * j / 24 for j in range(24)]], .075, f, True); [kure((.07, .05, .15), (e * .09, -.4, -.65), f, (0, -e * .4, 0)) for e in (-1, 1)]
def nazli(i): # gelin: kırmızı duvak, altın dizisi
    bas('#ffd0ae', i, '#3a7a5a', 1, '#3a1c0c', .026); sa = mal('sac', '#3a1c0c', .35, .6); A = (.61, .5, .6); M = (0, .2, Z + .12)
    [kure((.26, .1, .12), (e * .2, -.32, Z + .42), sa, (0, e * .5, 0)) for e in (-1, 1)]; d = mal('duvak', '#d8142f', .45, .3, 0, .5); kure(A, M, d)
    for e in (-1, 1): birles([kure((.17, .32, .42), (e * .57, .1, Z - .2)), kure((.2, .3, .42), (e * .62, .1, Z - .6))], d, .03, 8)
    ip([(.54 * math.cos(t), -.11 - .1 * math.sin(t), Z + .52 * math.sin(t)) for t in [P * j / 24 for j in range(25)]], .065, altin(.2))
    for j in range(9): t = P * (.12 + .095 * j); silindir(.06, .025, (.45 * math.cos(t), -.36 - .06 * math.sin(t), Z + .44 * math.sin(t) - .02), altin(.12), .01, (P / 2, 0, 0))
    for x, z, r in [(-.24, .6, '#ffffff'), (0, .68, '#ffffff'), (.24, .6, '#ffffff')]: cicek(x, on(Z + z, *A, M, x) - .06, Z + z, r, 1.1)
    govde('#ffffff'); g = altin(.14); [silindir(.075, .03, (.36 * math.cos(q), -.12 - .33 * math.sin(q), -.5 - .2 * math.sin(q)), g, .01, (P / 2, 0, 0)) for q in [P * (.1 + .1 * j) for j in range(9)]]; [baklava(x, -.38, -.92, .11, '#e3122b', .1) for x in (-.38, 0, .38)]
def efe(i): # zeybek: oyalı yemenili fes, burma bıyık
    bas('#d99a63', i, '#3a1c0a', 0, '#1c0f08', .05, -.05, 1.15); bi = mal('biyik', '#1c0f08', .4, .4); z = {'sevinc': .03}.get(i, 0)
    for e in (-1, 1): ip([(0, -.53, Z - .18 + z), (e * .13, -.55, Z - .215 + z), (e * .29, -.5, Z - .19 + z), (e * .4, -.43, Z - .06 + z)], .062, bi, incelt=[.8, 1.15, .8, .2]); kure((.07, .13, .2), (e * .47, -.06, Z + .08), bi)
    silindir(.44, .4, (0, .06, Z + .52), mal('fes', '#b80f28', .5, .2, 0, .5), .12); A = (.575, .55, .2); y = mal('yemeni', '#1a8f6a', .5, .2, 0, .4); kure(A, (0, .06, Z + .37), y)
    for j in range(-4, 5): q = j * .3; X = .585 * math.sin(q); cicek(X, .05 - .57 * math.cos(q), Z + .4, ['#ffbe0a', '#ff5a7a', '#ffffff'][j % 3], .85)
    for j in range(-6, 7): q = j * .2; kure(.028, (.57 * math.sin(q), .04 - .55 * math.cos(q), Z + .28), altin())
    govde('#fff6e2'); ce = mal('cepken', '#143a86', .5, .2, 0, .4); g = altin()
    for e in (-1, 1): kure((.39, .4, .5), (e * .45, .03, -.84), ce); [ip([(e * (.16 + .1 * q), -.27 - .02 * q, -.52), (e * (.2 + .1 * q), -.4 + .02 * q, -.76), (e * (.16 + .1 * q), -.42 + .02 * q, -1.1)], .024, g) for q in range(3)]
    kutu((.6, .2, .2), (0, -.33, -1.06), mal('kusak', '#e3122b', .5, .2, 0, .3), .06)
def karabas(i): # Kangal köpeği: kara maske, düşük kulak
    t = mal('tuy', '#e8c08a', .6, .1, 0, .35); ka = mal('kara', '#33231c', .55, .25, 0, .3); kr = mal('krem', '#fff3df', .5, .2, 0, .3)
    birles([kure((.62, .44, .5), (0, .08, -.82)), kure((.48, .42, .36), (0, .04, -.5))], t, .03, 10); kure((.34, .16, .4), (0, -.31, -.88), kr)
    birles([kure((.58, .52, .5), (0, 0, Z + .06)), kure((.36, .3, .28), (-.24, -.08, Z - .16)), kure((.36, .3, .28), (.24, -.08, Z - .16))], t, .03, 8)
    birles([kure((.3, .27, .23), (0, -.42, Z - .2)), kure((.2, .22, .17), (-.13, -.5, Z - .24)), kure((.2, .22, .17), (.13, -.5, Z - .24))], ka, .025, 8); kure((.115, .08, .08), (0, -.71, Z - .1), mal('burun', '#120c0a', .1, 1)); kure((.03, .02, .02), (-.035, -.785, Z - .07), mal('p', '#ffffff', .1, 0, isima=.8))
    for e in (-1, 1):
        kure((.17, .12, .33), (e * .58, -.02, Z + .06), ka, (0, -e * .3, 0)); x = e * .225
        if i == 'sevinc': ip([(x - .11, -.47, Z + .08), (x - .05, -.51, Z + .19), (x + .05, -.51, Z + .19), (x + .11, -.47, Z + .08)], .03, ka)
        else: kure((.15, .07, .15), (x, -.43, Z + .13), ka); goz_(x, -.46, Z + .13, .72 if i != 'telas' else .82, (0, -.02) if i == 'uzgun' else (0, .01), '#b06a1c')
        g = {'uzgun': -.06, 'telas': -.03}.get(i, .015); ip([(x - .08, -.44, Z + .35 - g * e), (x, -.47, Z + .38), (x + .08, -.44, Z + .35 + g * e)], .03, ka, derece=2)
        if i != 'uzgun': ip([(0, -.7, Z - .24), (e * .08, -.69, Z - .31), (e * .19, -.62, Z - .27)], .016, mal('cz', '#0c0806', .4), derece=2)
    if i in ('iyi', 'sevinc'): kure((.09, .05, .13), (0, -.64, Z - .39), mal('dil', '#ff6f80', .25, .7))
    if i == 'uzgun': kure((.045, .03, .07), (.3, -.48, Z - .06), mal('yas', '#8fe0ff', .05, 1, isima=.3))
    if i == 'telas': d = mal('ter', '#7fdcff', .05, 1, isima=.25); kure((.07, .05, .09), (.62, -.4, Z + .4), d)
    ip([(.46 * math.cos(q), -.02 + .43 * math.sin(q), -.4) for q in [j * TAU / 24 for j in range(24)]], .08, mal('tasma', '#e3122b', .3, .6), True); [bpy.ops.mesh.primitive_cone_add(radius1=.05, radius2=.004, depth=.12, location=(.52 * math.sin(q), -.02 - .5 * math.cos(q), -.4), rotation=(P / 2, 0, q)) or bag(bpy.context.object, altin(.15)) for q in (-.9, -.5, .5, .9)]; kure(.09, (0, -.52, -.46), altin(.2))
def pamuk(i): # kuzu: yün bulutu, siyah yüz
    y = mal('yun', '#fffaf0', .75, 0, 0, .6, 0, .15); te = mal('ten', '#ffd9c4', .5, .2, 0, .2); ko = mal('kulak', '#ffc2ae', .5, .2)
    l = [kure((.56, .4, .4), (0, .1, -.86))]
    for q in range(12): a = q * TAU / 12; l.append(kure(.2, (.52 * math.cos(a), .02, -.82 + .36 * math.sin(a))))
    l += [kure(.2, (x, -.27, z)) for x, z in ((-.3, -.62), (0, -.58), (.3, -.62), (-.17, -.86), (.17, -.86), (-.42, -.95), (.42, -.95), (0, -1.05))]; birles(l, y, .025, 3)
    birles([kure((.45, .44, .47), (0, -.02, Z)), kure((.3, .3, .24), (0, -.18, Z - .24))], te, .025, 8); l = [kure((.5, .46, .36), (0, .1, Z + .3))]
    for a, b, r in ((-.36, .26, .2), (-.22, .44, .22), (0, .52, .24), (.22, .44, .22), (.36, .26, .2), (-.13, .3, .18), (.13, .3, .18)): l.append(kure(r, (a, -.24, Z + b)))
    l += [kure(.22, (e * .46, .08, Z + z)) for e in (-1, 1) for z in (.1, .36)]; birles(l, y, .025, 3)
    for e in (-1, 1):
        kure((.26, .1, .13), (e * .62, -.05, Z + .04), y, (0, e * .45, 0)); kure((.19, .06, .08), (e * .63, -.14, Z + .03), ko, (0, e * .45, 0)); kure((.1, .03, .07), (e * .29, -.37, Z - .13), mal('al', '#ff8a8a', .6)); x = e * .19
        if i == 'sevinc': ip([(x - .1, -.44, Z - .01), (x - .05, -.48, Z + .1), (x + .05, -.48, Z + .1), (x + .1, -.44, Z - .01)], .028, mal('kr', '#3a1c14', .4))
        else: goz_(x, -.42, Z + .04, .72 if i != 'telas' else .82, (0, -.02) if i == 'uzgun' else (0, .01), '#6a4bd0')
        ip([(0, -.52, Z - .24), (e * .05, -.51, Z - .29 if i != 'uzgun' else Z - .25), (e * .12, -.48, Z - .26 if i != 'uzgun' else Z - .31)], .016, mal('ag', '#8a3a30', .4), derece=2)
    kure((.07, .05, .045), (0, -.52, Z - .18), mal('burun', '#ff7f95', .3, .6))
    if i == 'sevinc': kure((.07, .04, .07), (0, -.49, Z - .31), mal('ic', '#8e1230', .4, .3))
    if i == 'uzgun': kure((.045, .03, .07), (.27, -.45, Z - .11), mal('yas', '#8fe0ff', .05, 1, isima=.3))
    if i == 'telas': kure((.07, .05, .09), (.6, -.4, Z + .42), mal('ter', '#7fdcff', .05, 1, isima=.25))
    ip([(.38 * math.cos(q), -.06 + .36 * math.sin(q), -.4) for q in [j * TAU / 24 for j in range(24)]], .055, mal('tasma', '#1f62e6', .3, .6), True); g = altin(.15); kure((.12, .12, .13), (0, -.47, -.5), g); kutu((.03, .02, .1), (0, -.59, -.54), mal('yarik', '#5a3208', .5), .008); cicek(-.3, -.42, Z + .52, '#ff5a7a', 1.1)
# --- Üçüncü on dokumacı (27.12.2026): her birinin tipi ayrı ---
def gozluk(m, r=.15): [halka(r, .02, (e * .205, -.55, Z + .035), m, (P / 2, 0, 0)) for e in (-1, 1)]; ip([(-.06, -.55, Z + .05), (0, -.57, Z + .08), (.06, -.55, Z + .05)], .02, m, derece=2)
def yaka(renk='#ffffff'): [kure((.24, .12, .13), (e * .17, -.3, -.55), mal('yaka', renk, .5, .2, 0, .3), (0, -e * .5, 0)) for e in (-1, 1)]
def bade(i): # desenci: bal sarısı yüksek at kuyruğu, mor kurdele
    sa = mal('sac', '#e8a83a', .4, .5, 0, .2); bas('#ffd2ae', i, '#3a8ad6', 1, '#a86a1c', .026)
    kure((.56, .52, .52), (0, .13, Z + .12), sa); kure((.3, .1, .12), (-.12, -.33, Z + .43), sa, (0, -.35, 0)); kure((.2, .1, .1), (.3, -.31, Z + .38), sa, (0, .7, 0))
    [kure((.19 - j * .02, .17, .18), (.52 + .08 * j, .2, Z + .5 - j * .19), sa) for j in range(5)]
    k = mal('kurdele', '#a033d6', .35, .6); [kure((.14, .06, .1), (.4 + d * .11, .1, Z + .6), k, (0, d * .5, 0)) for d in (-1, 1)]; kure(.06, (.4, .05, Z + .6), k)
    govde('#12c0a8'); yaka(); cicek(0, -.44, -.62, '#ffbe0a', 1); [baklava(x, -.37, -.92, .1, '#a033d6', .1) for x in (-.4, .4)]
def damla(i): # boyacı: kızıl küt saç, yuvarlak gözlük, boya lekeli önlük
    sa = mal('sac', '#d8521c', .4, .5, 0, .2); bas('#ffd9bc', i, '#2f8f63', 1, '#a8401a', .026)
    kure((.57, .53, .53), (0, .13, Z + .12), sa); kure((.47, .12, .13), (0, -.35, Z + .42), sa); [kure((.2, .3, .36), (e * .47, .06, Z - .12), sa) for e in (-1, 1)]
    for e in (-1, 1):
        for q in range(3): kure(.017, (e * (.25 + .06 * q), -.462 + .02 * q, Z - .1 - .03 * (q % 2)), mal('cil', '#d98a56', .6))
    gozluk(mal('cerceve', '#143a86', .3, .7), .16)
    govde('#fff0d0'); on_ = mal('onluk', '#12a856', .55, .15, 0, .3); kutu((.62, .3, .7), (0, -.24, -1.02), on_, .1); [ip([(e * .25, -.36, -.72), (e * .3, -.22, -.5), (e * .3, .05, -.42)], .05, on_, derece=2) for e in (-1, 1)]
    for x, z, r, b in ((-.16, -.86, '#e3122b', .06), (.12, -.8, '#ffbe0a', .05), (.02, -.98, '#1f62e6', .055), (.2, -.96, '#a033d6', .04)): kure((b, .03, b), (x, -.4, z), mal('boya', r, .2, .8))
def sude(i): # çiçekçi: uzun düz siyah saç, çiçek tacı
    sa = mal('sac', '#1c1418', .25, .8, 0, .1); bas('#f4b88a', i, '#5a2a10', 1, '#1c120c', .028)
    kure((.57, .53, .54), (0, .13, Z + .12), sa); [kure((.27, .1, .12), (e * .2, -.32, Z + .43), sa, (0, e * .55, 0)) for e in (-1, 1)]
    for e in (-1, 1): birles([kure((.2, .26, .5), (e * .5, .12, Z - .2)), kure((.19, .24, .4), (e * .52, .1, Z - .75))], sa, .03, 8)
    for j in range(-3, 4): q = j * .3; cicek(.56 * math.sin(q), .1 - .53 * math.cos(q), Z + .43, ['#ff5a7a', '#ffffff', '#ffbe0a'][j % 3], 1)
    govde('#ff7fa8'); g = mal('yaprak', '#12a856', .4, .4); [silindir(.06, .03, (.36 * math.cos(q), -.12 - .33 * math.sin(q), -.5 - .2 * math.sin(q)), g, .01, (P / 2, 0, 0)) for q in [P * (.1 + .1 * j) for j in range(9)]]; cicek(0, -.46, -.72, '#ffffff', 1.2)
def tugce(i): # terzi: kumral topuz, inci küpe, boynunda mezura
    sa = mal('sac', '#7a4a26', .35, .6, 0, .15); bas('#ffcba4', i, '#6a4a1c', 1, '#4a2a14', .026)
    kure((.56, .52, .52), (0, .13, Z + .12), sa); kure((.34, .1, .13), (.1, -.33, Z + .43), sa, (0, .3, 0)); kure((.18, .1, .1), (-.32, -.3, Z + .37), sa, (0, -.8, 0)); kure((.25, .24, .19), (0, .16, Z + .63), sa); halka(.2, .03, (0, .16, Z + .52), mal('toka', '#e3122b', .3, .6))
    inci = mal('inci', '#fff8ee', .15, 1); [kure(.065, (e * .51, -.1, Z - .22), inci) for e in (-1, 1)]
    govde('#143a86'); yaka(); me = mal('mezura', '#ffbe0a', .4, .3); [ip([(e * .3, -.18, -.48), (e * .24, -.38, -.7), (e * .2, -.42, -1.1)], .04, me, derece=2) for e in (-1, 1)]
    for e in (-1, 1):
        for j in range(4): kutu((.012, .02, .05), (e * .225 - e * j * .012, -.43, -.76 - j * .09), mal('cz', '#143a86', .4), .003)
def hulya(i): # öğretmen: kısa dalgalı kır saç, kırmızı gözlük, mor şal
    sa = mal('sac', '#b8a89a', .45, .4, 0, .2); bas('#ffc9a6', i, '#4a6a8a', 1, '#8a7a6e', .028)
    l = [kure((.55, .52, .5), (0, .13, Z + .14))]
    for j in range(9): q = P * (j / 8); l.append(kure(.17, (.5 * math.cos(q), -.02 - .05 * math.sin(q), Z + .12 + .42 * math.sin(q))))
    l += [kure(.16, (e * .5, .08, Z - .12)) for e in (-1, 1)]; birles(l, sa, .03, 5); [kure((.2, .1, .11), (x, -.34, Z + .44), sa, (0, x * 1.4, 0)) for x in (-.25, 0, .25)]
    gozluk(mal('cerceve', '#e3122b', .25, .8), .155); inci = mal('inci', '#fff8ee', .15, 1); [kure(.03, (.34 * math.cos(q), -.1 - .32 * math.sin(q), -.47 - .12 * math.sin(q)), inci) for q in [P * (.08 + .07 * j) for j in range(13)]]
    govde('#fff0d0'); s = mal('sal', '#8a2fc0', .6, .1, 0, .4); [kure((.38, .4, .48), (e * .46, .04, -.86), s) for e in (-1, 1)]; [baklava(e * .45, -.36, -.9, .11, '#ffbe0a', .1) for e in (-1, 1)]
def ibrahim(i): # bakırcı: kel, gür kara sakal, deri önlük
    bas('#c98452', i, '#3a1c0a', 0, '#1c100a', .05, .02, 1.2); sk = mal('sakal', '#1c120e', .6, .15, 0, .3)
    birles([kure((.43, .33, .32), (0, -.12, Z - .42)), kure((.14, .24, .34), (-.45, -.04, Z - .14)), kure((.14, .24, .34), (.45, -.04, Z - .14)), kure((.3, .2, .2), (0, -.2, Z - .66))], sk, .025, 6)
    for e in (-1, 1): ip([(0, -.515, Z - .175), (e * .11, -.535, Z - .185), (e * .22, -.47, Z - .25)], .05, sk, incelt=[.9, 1, .4], derece=2)
    govde('#fff0d0'); on_ = mal('onluk', '#8a4a22', .6, .1, 0, .3); kutu((.66, .3, .7), (0, -.24, -1.02), on_, .1); [ip([(e * .27, -.36, -.72), (e * .32, -.22, -.5), (e * .3, .05, -.42)], .055, on_, derece=2) for e in (-1, 1)]
    b = altin(.2, '#e07a34'); [kure(.05, (e * .26, -.4, -.76), b) for e in (-1, 1)]; silindir(.13, .04, (0, -.41, -.98), b, .015, (P / 2, 0, 0)); halka(.09, .018, (0, -.43, -.98), b, (P / 2, 0, 0))
def huseyin(i): # saatçi: taralı kır saç, kısa kır sakal, altın gözlük, köstekli yelek
    bas('#eeb086', i, '#4a5a6a', 0, '#9a948c', .04, 0, 1.15); sa = mal('sac', '#c4beb4', .5, .3, 0, .2)
    kure((.54, .5, .44), (0, .15, Z + .16), sa); kure((.36, .12, .12), (-.08, -.3, Z + .47), sa, (0, -.3, 0)); [kure((.1, .16, .2), (e * .47, -.02, Z + .06), sa) for e in (-1, 1)]
    birles([kure((.4, .3, .25), (0, -.12, Z - .38)), kure((.12, .2, .26), (-.44, -.04, Z - .18)), kure((.12, .2, .26), (.44, -.04, Z - .18))], sa, .025, 6)
    for e in (-1, 1): ip([(0, -.515, Z - .175), (e * .1, -.53, Z - .185), (e * .2, -.47, Z - .235)], .04, sa, incelt=[.9, 1, .4], derece=2)
    gozluk(altin(.15), .145); govde('#fff6e2'); ye = mal('yelek', '#1f6a4a', .6, .1, 0, .5)
    for e in (-1, 1): kure((.38, .4, .5), (e * .45, .03, -.84), ye)
    g = altin(); ip([(-.3, -.4, -.8), (-.1, -.44, -.95), (.12, -.44, -.9), (.28, -.4, -.78)], .02, g); silindir(.085, .035, (.28, -.42, -.88), g, .012, (P / 2, 0, 0)); [kure(.035, (0, -.38, -.7 - j * .16), mal('dg', '#3a2a14', .3, .6)) for j in range(3)]
def can(i): # kurye: kıvırcık saç, turuncu kapüşonlu
    sa = mal('sac', '#4a2812', .5, .3, 0, .3); bas('#e8a878', i, '#5a3214', 0, '#3a1c0a', .034, 0, 1.05)
    l = [kure((.53, .5, .46), (0, .13, Z + .14))]
    for a in range(3):
        for j in range(8 - a * 2): q = P * ((j + .5) / (8 - a * 2)); l.append(kure(.15, (.5 * (1 - a * .22) * math.cos(q), -.12 + a * .16 - .05 * math.sin(q), Z + .16 + (.37 + a * .05) * math.sin(q))))
    birles(l, sa, .028, 3)
    m = govde('#ff7a1c'); birles([kure((.52, .34, .3), (0, .3, -.36))], m, .03, 6); halka(.36, .09, (0, .02, -.42), m, (.25, 0, 0)); ku = mal('ip', '#fff6e2', .6); [ip([(e * .12, -.33, -.48), (e * .13, -.42, -.7), (e * .11, -.44, -.9)], .022, ku, derece=2) for e in (-1, 1)]; [kure(.035, (e * .11, -.45, -.92), ku) for e in (-1, 1)]
    kutu((.34, .06, .2), (0, -.44, -1.08), mal('cep', '#e0641a', .55, .12), .04)
def tevfik(i): # aşçı: kabarık kep, pos kara bıyık, yeşil fular
    bas('#f0b890', i, '#3a2a14', 0, '#1c1008', .05, -.06, 1.3); bi = mal('biyik', '#221208', .5, .3, 0, .2); z = {'sevinc': .035, 'uzgun': -.02}.get(i, 0)
    for e in (-1, 1): ip([(0, -.52, Z - .185 + z), (e * .12, -.545, Z - .2 + z), (e * .26, -.5, Z - .22 + z), (e * .36, -.44, Z - .17 + z)], .08, bi, incelt=[.8, 1.1, .8, .25]); kure((.08, .13, .17), (e * .47, -.05, Z + .1), bi)
    b = mal('kep', '#ffffff', .55, .15, 0, .3); silindir(.46, .2, (0, .06, Z + .45), b, .05); l = [kure((.4, .38, .2), (0, .06, Z + .62))]
    for j in range(7): q = j * TAU / 7; l.append(kure(.21, (.38 * math.cos(q), .06 + .36 * math.sin(q), Z + .6)))
    birles(l, b, .03, 6)
    govde('#ffffff'); d = mal('dg', '#143a86', .3, .6); [kure(.04, (e * .14, -.4, -.72 - j * .15), d) for e in (-1, 1) for j in range(3)]
    f = mal('fular', '#12a856', .45, .3, 0, .3); ip([(.34 * math.cos(q), .02 - .36 * math.sin(q), -.46 - .04 * math.sin(q)) for q in [TAU * j / 24 for j in range(24)]], .075, f, True); [kure((.07, .05, .14), (e * .09, -.4, -.62), f, (0, -e * .4, 0)) for e in (-1, 1)]
def erden(i): # bahçıvan: hasır şapka, sarı saç, keçi sakalı, askılı tulum
    sa = mal('sac', '#e0b04a', .45, .4, 0, .2); bas('#f6c096', i, '#2f7a3a', 0, '#b8862a', .036, 0, 1.1)
    kure((.53, .5, .44), (0, .14, Z + .12), sa); [kure((.18, .1, .1), (x, -.34, Z + .34), sa, (0, x * 1.2, 0)) for x in (-.24, 0, .24)]; [kure((.08, .13, .22), (e * .47, -.05, Z + .02), sa) for e in (-1, 1)]; kure((.1, .07, .11), (0, -.4, Z - .43), sa)
    h = mal('hasir', '#f2cc6a', .7, .05, 0, .3); o = kure((.82, .78, .07), (0, .08, Z + .43), h); o.rotation_euler = (.12, 0, 0); kure((.47, .45, .34), (0, .1, Z + .56), h); silindir(.475, .1, (0, .1, Z + .52), mal('bant', '#12a856', .5, .2, 0, .3), .03)
    govde('#fff0d0'); t = mal('tulum', '#2f8f63', .55, .15, 0, .3); kutu((.62, .3, .66), (0, -.24, -1.04), t, .1); [ip([(e * .25, -.36, -.74), (e * .3, -.22, -.5), (e * .3, .05, -.42)], .055, t, derece=2) for e in (-1, 1)]; [kure(.045, (e * .25, -.4, -.78), altin()) for e in (-1, 1)]; cicek(0, -.42, -.98, '#ff5a7a', 1.1)
KISI = {'elif': elif_, 'zeynep': zeynep, 'hasan': hasan, 'ayse': ayse, 'kemal': kemal, 'tekir': tekir, 'defne': defne, 'mert': mert, 'nazli': nazli, 'efe': efe, 'karabas': karabas, 'pamuk': pamuk, 'bade': bade, 'damla': damla, 'sude': sude, 'tugce': tugce, 'hulya': hulya, 'ibrahim': ibrahim, 'huseyin': huseyin, 'can': can, 'tevfik': tevfik, 'erden': erden}
if __name__ == '__main__':
    for ad in sys.argv[2:] or KISI:
        k, _, i = ad.partition('-')
        for i in [i] if i else IFADE: sifirla(320, 320, 2.06, (0, 0, .06), 4, 40); isiklar(.62, 1.35); KISI[k](i); cek(f'{sys.argv[1]}/k-{k}-{i}.png', koyu='#4a1c0c')
