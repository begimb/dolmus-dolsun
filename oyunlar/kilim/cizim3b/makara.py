from ortak import *
def flans(z, m, r=.41, delik=False):
    h = .055; p = [(0, -h)] + [(r - .05 + .05 * math.sin(t), -h + .05 - .05 * math.cos(t)) for t in [i * math.pi / 2 / 6 for i in range(7)]] + [(r - .045 + .045 * math.cos(t), h - .045 + .045 * math.sin(t)) for t in [i * math.pi / 2 / 6 for i in range(7)]] + [(r * .72, h), (r * .68, h - .022), (r * .3, h - .022), (r * .26, h + .012), (r * .2, h + .012)]
    torna(p + [(r * .17, h - .02), (r * .15, h - .3)] if delik else p + [(0, h + .01)], m, (0, 0, z))
def makara(r, dolu):
    """dolu 0-1. Boy 1, en 0,84; ortası (0,0,.5)"""
    w = ahsap('#ffc874', '#e8953a', 2.2, (1.2, 1.2, 6)); flans(.06, w); flans(.94, w, delik=True); silindir(.13, .8, (0, 0, .5), w); silindir(.06, .02, (0, 0, .985), mal('d', '#4a1c08', .8, 0))
    if dolu <= 0: return
    R = .155 + .2 * dolu; tur = 7; t = .062; n = 26; z0, z1 = .17, .83; pts = []; m = yun(r, tur * 13)
    for i in range(tur * n + 1):
        k = i / (tur * n); a = TAU * k * tur + 2.2; rr = R + .035 * dolu * math.sin(math.pi * k); pts.append((rr * math.cos(a), rr * math.sin(a), z0 + (z1 - z0) * k))
    ip(pts, t, m); silindir(R, z1 - z0, (0, 0, .5), mal('i', RENK[r], .7, 0), .01)
    a = pts[0]; # sarkan uç
    if dolu > .15: ip([(R * .75, -R * .62, .27), (R * .95 + .05, -R * .62, .2), (R + .13, -R * .5, .12), (R + .1, -R * .5, .02), (R + .02, -R * .55, -.03)], .034, m)
def bezli():
    k = mal('bez', '#ffe9c4', .6, .1, 0, .6); n, l, b = dugum(k); g = n.new('ShaderNodeTexNoise'); g.inputs['Scale'].default_value = 5; g.inputs['Detail'].default_value = 1; kabart(k, g.outputs[0], .5, .08)
    p = [(0, .02), (.3, .02), (.38, .07), (.41, .2), (.42, .45), (.38, .68), (.24, .8), (.15, .84)]; o = torna(p, k); s = o.modifiers.new('s', 'SUBSURF'); s.render_levels = 2
    # Büzgülü ağız
    nok = 72; v = []; f = []
    for i, (r, z) in enumerate([(.15, .82), (.17, .88), (.25, .98), (.31, 1.03)]):
        for j in range(nok): q = r * (1 + (.16 * i / 3) * math.sin(j * TAU / 9)); v.append((q * math.cos(TAU * j / nok), q * math.sin(TAU * j / nok), z + .02 * i / 3 * math.cos(j * TAU / 9)))
    for i in range(3):
        for j in range(nok): f.append((i * nok + j, i * nok + (j + 1) % nok, (i + 1) * nok + (j + 1) % nok, (i + 1) * nok + j))
    d = bpy.data.meshes.new('a'); d.from_pydata(v, [], f); a = bpy.data.objects.new('a', d); bpy.context.scene.collection.objects.link(a); bag(a, k); a.modifiers.new('k', 'SOLIDIFY').thickness = .035; q = a.modifiers.new('s', 'SUBSURF'); q.render_levels = 2
    c = mal('kur', '#ff2a4a', .25, .7); halka(.17, .04, (0, 0, .835), c)
    for e in (-1, 1):
        ip([(0, -.19, .84), (e * .16, -.24, .97), (e * .3, -.2, .9), (e * .27, -.22, .78), (0, -.2, .83)], .042, c); ip([(0, -.2, .82), (e * .08, -.33, .72), (e * .13, -.42, .58)], .036, c)
    kure(.065, (0, -.23, .84), c)
if __name__ == '__main__':
    cik = sys.argv[1]; hangi = sys.argv[2:] or [f'{r}{d}' for r in range(1, 8) for d in range(9)] + ['kap']
    for h in hangi:
        sifirla(300, 330, 1.13, (0, 0, .495), 17, 40); isiklar(.62, 1, (0, 0, .5)); bezli() if h == 'kap' else makara(int(h[0]), int(h[1]) / 8); cek(f'{cik}/m{h}.png', koyu='#4a1c0c')
