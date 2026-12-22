# Dokumacılar: göğüsten yukarı altı karakter, dörder yüz ifadesi. Kullanım: python insan.py çıktı-klasörü [elif zeynep-telas ...]
from ortak import *
from kedi import kafa, isaretle, birles, kurk, takke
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
KISI = {'elif': elif_, 'zeynep': zeynep, 'hasan': hasan, 'ayse': ayse, 'kemal': kemal, 'tekir': tekir}
if __name__ == '__main__':
    for ad in sys.argv[2:] or KISI:
        k, _, i = ad.partition('-')
        for i in [i] if i else IFADE: sifirla(320, 320, 2.06, (0, 0, .06), 4, 40); isiklar(.62, 1.35); KISI[k](i); cek(f'{sys.argv[1]}/k-{k}-{i}.png', koyu='#4a1c0c')
