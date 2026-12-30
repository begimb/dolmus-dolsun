# Şoför katmanları (viewBox 0 0 100 100, önden). Her katman ayrı resim; SVG'de üst üste dizilir.
import bpy, sys, math
args = sys.argv[sys.argv.index('--') + 1:]; outdir = args[0]; only = args[1].split(',') if len(args) > 1 else None
u = .1
X = lambda sx: (sx - 50) * u
Z = lambda sy: -(sy - 50) * u
HA, HB, HC, HCX, HCY = 1.95, 1.7, 2.2, 50, 43   # kafa elipsoidi (x yarıçap, derinlik, yükseklik), merkez
def surf(sx, sy, off=0):
    dx = X(sx) / HA; dz = (Z(sy) - Z(HCY)) / HC; k = max(0, 1 - dx * dx - dz * dz)
    return -HB * math.sqrt(k) - off
def lin(hx):
    c = [int(hx[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return [((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c] + [1]
M = {}
def mat(c, rough=.4, metal=0, coat=0, emit=0, alpha=1, sss=0):
    key = (c, rough, metal, coat, emit, alpha, sss)
    if key in M: return M[key]
    m = bpy.data.materials.new('m'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(c); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat
    if emit: b.inputs['Emission Color'].default_value = lin(c); b.inputs['Emission Strength'].default_value = emit
    if alpha < 1: b.inputs['Alpha'].default_value = alpha
    if sss: b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (1, .4, .25)
    M[key] = m; return m
def sph(r, loc, m, scale=(1, 1, 1), rot=(0, 0, 0), seg=48):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=seg, ring_count=seg // 2, rotation=rot); o = bpy.context.object
    o.scale = scale; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
def box(size, loc, bev, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.scale = size; bpy.ops.object.transform_apply(scale=True)
    md = o.modifiers.new('b', 'BEVEL'); md.width = min(bev, min(size) / 2 - .001); md.segments = 5; md.limit_method = 'NONE'
    o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
def cyl(r, d, loc, m, rot=(0, 0, 0), bev=.04, verts=48, r2=None):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d, location=loc, rotation=rot, vertices=verts)
    else: bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r2, depth=d, location=loc, rotation=rot, vertices=verts)
    o = bpy.context.object; md = o.modifiers.new('b', 'BEVEL'); md.width = bev; md.segments = 3; md.limit_method = 'ANGLE'
    o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
def torus(R, r, loc, m, rot=(math.radians(90), 0, 0), scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc, rotation=rot, major_segments=48, minor_segments=12)
    o = bpy.context.object; o.scale = scale; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
def poly(pts, depth, y0, m, bev):
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for i, (sx, sy) in enumerate(pts): sp.points[i].co = (X(sx), Z(sy), 0, 1)
    sp.use_cyclic_u = True; cu.extrude = depth; cu.bevel_depth = bev; cu.bevel_resolution = 8; cu.offset = -bev
    o = bpy.data.objects.new('p', cu); bpy.context.collection.objects.link(o); o.rotation_euler = (math.radians(90), 0, 0); o.location = (0, y0, 0)
    o.data.materials.append(m); return o
def qpath(segs, n=10):
    pts = []; cur = None
    for s in segs:
        if s[0] in 'ML': cur = s[1]; pts.append(cur)
        else:
            c, e = s[1], s[2]
            for i in range(1, n + 1):
                t = i / n; pts.append(((1-t)**2*cur[0] + 2*(1-t)*t*c[0] + t*t*e[0], (1-t)**2*cur[1] + 2*(1-t)*t*c[1] + t*t*e[1]))
            cur = e
    return pts
SKIN, SKD = 'f1c9a5', 'd9a47c'
HAIR, LHAIR = '2b1f18', '5a3320'
# ---------------- katmanlar ----------------
def head(lady, hat, hc=HAIR, skin=(SKIN, SKD), curly=False):
    sk = mat(skin[0], .5, 0, 0, sss=.15); skd = mat(skin[1], .55)
    hair = mat(LHAIR if lady else hc, .4, 0, .4)
    if lady:  # omza inen arka saç
        sph(1, (0, 1.1, Z(49)), hair, (2.2, 1.25, 2.35))
    cyl(.7, 1.4, (0, .3, Z(64)), skd, (math.radians(90), 0, 0))  # boyun (dikey)
    bpy.context.object.rotation_euler = (0, 0, 0); bpy.context.object.scale = (1, .8, 1)
    sph(1, (0, 0, Z(HCY)), sk, (HA, HB, HC))
    for sx in (30.5, 69.5): sph(.5, (X(sx), .1, Z(45)), sk, (.85, .6, 1.2))
    # gözler
    for sx in (42, 58):
        y = surf(sx, 41.5) + .12
        sph(.47, (X(sx), y, Z(41.5)), mat('ffffff', .2, 0, .5), (1, .45, 1.06))
        sph(.32, (X(sx) + .05, y - .16, Z(42)), mat('6a4424', .15, 0, 1), (1, .35, 1))
        sph(.15, (X(sx) + .05, y - .24, Z(42)), mat('120a04', .1, 0, 1), (1, .3, 1))
        sph(.08, (X(sx) + .17, y - .3, Z(40.6)), mat('ffffff', .1, 0, 0, emit=1))
    # kaşlar
    bc = LHAIR if lady else hc
    for sx, r in ((41.5, 10), (58.5, -10)):
        box((.9, .18, .16 if lady else .26), (X(sx), surf(sx, 31.5) - .02, Z(31.5)), .07, mat(bc, .5), (0, math.radians(r), 0))
    # burun, yanaklar, ağız
    sph(.38, (0, surf(50, 48) - .12, Z(48)), sk, (.9, .8, 1))
    for sx in (36, 64): sph(.42, (X(sx), surf(sx, 50) + .2, Z(50)), mat('f39a9a', .6, alpha=.55), (1, .3, .62))
    mc = mat('d6336c', .3, 0, .6) if lady else mat('7a2222', .5)
    bpy.ops.mesh.primitive_torus_add(major_radius=.62, minor_radius=.13, location=(0, surf(50, 54.5) - .02, Z(54.5)), rotation=(math.radians(90), 0, 0), major_segments=40, minor_segments=10)
    t = bpy.context.object; t.data.materials.append(mc); bpy.ops.object.shade_smooth()
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='DESELECT'); bpy.ops.object.mode_set(mode='OBJECT')
    for v in t.data.vertices: v.select = v.co.y > -.05
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.delete(type='VERT'); bpy.ops.object.mode_set(mode='OBJECT')
    sph(.42, (0, surf(50, 55.6) + .12, Z(55.6)), mat('7a2222', .5), (1.15, .3, .5))
    box((.75, .1, .14), (0, surf(50, 55.0) - .02, Z(55.0)), .05, mat('ffffff', .2))
    if lady:
        for sx in (30.5, 69.5): sph(.22, (X(sx), -.2, Z(51.5)), mat('ffd34d', .2, 1))
        for sx, d in ((36.6, -1), (63.4, 1)):  # kirpik
            box((.36, .06, .1), (X(sx), surf(sx, 38.5) - .05, Z(38.5)), .02, mat('2b1f18', .5), (0, math.radians(-30 * d), 0))
    # saç
    if lady:
        if hat in ('yok', 'kulaklik'):
            sph(1, (0, .12, Z(37)), hair, (HA * 1.06, HB * 1.04, HC * .9))
            sph(.9, (X(44), surf(44, 24) - .02, Z(24)), hair, (1.3, .6, .5), (0, math.radians(15), 0))
        else:
            for sx in (31, 69): sph(.55, (X(sx), -.2, Z(38)), hair, (.6, .6, 1.4))
    else:
        if hat in ('yok', 'kulaklik'):
            sph(1, (0, .1, Z(36)), hair, (HA * 1.05, HB * 1.03, HC * .78))
            if curly:
                for i in range(18):
                    a = i * 2.4; r = .55 + (i % 5) * .3
                    sx = 50 + math.cos(a) * r * 9; sy = 26 + math.sin(a) * r * 5 - 2
                    sph(.72, (X(sx), surf(min(max(sx, 33), 67), max(sy, 25)) * .9 - .25, Z(sy)), hair)
            else:
                sph(.9, (X(46), surf(46, 23) - .05, Z(23)), hair, (1.4, .6, .55), (0, math.radians(10), 0))
        else:
            for sx in (31.5, 68.5): sph(.45, (X(sx), -.1, Z(35)), hair, (.55, .6, 1.1))

# begim (2026-12-27): kadın şoför daha güzel; şapka takınca da uzun saç, kâkül ve omza dökülen perçemler görünür
def lady_head(capped, hc='6b3a22', hlc='8a5030', skin=('f6d0b1', 'e0ae88'), brow='4a2614'):
    sk = mat(skin[0], .45, 0, 0, sss=.2); skd = mat(skin[1], .55)
    hair = mat(hc, .32, 0, .55); hl = mat(hlc, .3, 0, .6)
    # arka saç: omuzlara kadar düz, uçları hafif içe dönük perde
    sph(1, (0, 1.0, Z(52)), hair, (2.3, 1.15, 2.75))
    cyl(.62, 1.3, (0, .3, Z(64)), skd, (0, 0, 0)); bpy.context.object.scale = (1, .8, 1)
    sph(1, (0, 0, Z(HCY)), sk, (HA * .97, HB, HC * .97))
    for sx in (30.5, 69.5): sph(.45, (X(sx), .1, Z(45)), sk, (.8, .6, 1.1))
    # gözler: büyük, parlak, üst kirpik çizgisi + 3 kirpik
    for sx in (41.5, 58.5):
        y = surf(sx, 42) + .1
        sph(.56, (X(sx), y, Z(42)), mat('ffffff', .15, 0, .6), (1, .42, 1.12))
        sph(.4, (X(sx) + .03, y - .17, Z(42.6)), mat('5a3418', .12, 0, 1), (1, .33, 1.08))
        sph(.2, (X(sx) + .03, y - .26, Z(42.6)), mat('120a04', .1, 0, 1), (1, .3, 1))
        sph(.1, (X(sx) + .16, y - .34, Z(41.2)), mat('ffffff', .1, 0, 0, emit=2))
        sph(.05, (X(sx) - .1, y - .32, Z(43.6)), mat('ffffff', .1, 0, 0, emit=1.5))
        d = -1 if sx < 50 else 1
        bpy.ops.mesh.primitive_torus_add(major_radius=.58, minor_radius=.075, location=(X(sx), y - .1, Z(42)), rotation=(math.radians(90), 0, 0), major_segments=40, minor_segments=8)
        t = bpy.context.object; t.scale = (1, 1, 1.1); t.data.materials.append(mat('1a0f08', .4)); bpy.ops.object.shade_smooth()
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='DESELECT'); bpy.ops.object.mode_set(mode='OBJECT')
        for v in t.data.vertices: v.select = v.co.y < .1
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.delete(type='VERT'); bpy.ops.object.mode_set(mode='OBJECT')
        for k, (ax, az, r) in enumerate(((.46, .3, 35), (.58, -.02, 60), (.5, -.32, 85))):
            box((.32, .05, .07), (X(sx) + d * ax, y - .14, Z(42) + .42 + az * .5), .02, mat('1a0f08', .4), (0, math.radians(-d * r * .7), 0))
    # ince kavisli kaşlar
    for sx, r in ((41, 8), (59, -8)):
        box((1.0, .12, .1), (X(sx), surf(sx, 34) - .03, Z(34)), .045, mat(brow, .5), (0, math.radians(r), 0))
    # küçük burun, pembe yanak, gülümseyen dudak
    sph(.26, (0, surf(50, 48.5) - .1, Z(48.5)), sk, (.9, .7, .8))
    for sx in (36.5, 63.5): sph(.5, (X(sx), surf(sx, 50) + .18, Z(50)), mat('ff8fa3', .6, alpha=.6), (1, .3, .6))
    o = sph(1, (0, surf(50, 53.4) + .02, Z(53.4)), mat('c22a52', .3, 0, .8), (.62, .3, .5))
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='DESELECT'); bpy.ops.object.mode_set(mode='OBJECT')
    for v in o.data.vertices: v.select = v.co.z > .05
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.delete(type='VERT'); bpy.ops.object.mode_set(mode='OBJECT')
    sph(1, (0, surf(50, 55.6) - .14, Z(55.6)), mat('ff7a9a', .3, 0, .6), (.32, .12, .1))
    for sx in (30.5, 69.5): sph(.2, (X(sx), -.25, Z(51)), mat('ffd34d', .15, 1))
    # ön saç: yüzün iki yanından omza inen düzgün perçemler (şapkayla da görünür)
    for d in (-1, 1):
        sph(1, (X(50 + d * 20.5), -.35, Z(51)), hair, (.55, .7, 2.0), (0, math.radians(-d * 8), 0))
        sph(1, (X(50 + d * 22), -.3, Z(68)), hair, (.62, .6, .42), (0, math.radians(d * 30), 0))
        sph(1, (X(50 + d * 19.2), -.75, Z(50)), hl, (.3, .3, 1.6), (0, math.radians(-d * 6), 0))
    # kâkül: tek parça, yana taranmış (şapkanın altından görünür)
    sph(1, (X(46), surf(46, 30) + .15, Z(30)), hair, (1.85, .7, .62), (0, math.radians(14), 0))
    sph(1, (X(40), surf(40, 33) + .05, Z(33)), hl, (.9, .5, .38), (0, math.radians(32), 0))
    if not capped:
        sph(1, (0, .15, Z(36)), hair, (HA * 1.09, HB * 1.06, HC * .86))
        sph(.95, (X(42), surf(42, 22) - .05, Z(22)), hl, (1.4, .6, .55), (0, math.radians(18), 0))
def face(kind):
    h = mat(HAIR, .5, 0, .2); y = lambda sx, sy, o=.06: surf(sx, sy) - o
    if kind == 'ince':
        for sx, r in ((46, 12), (54, -12)): box((.85, .12, .17), (X(sx), y(sx, 53.2), Z(53.2)), .06, h, (0, math.radians(r), 0))
    elif kind == 'pala':
        for d in (-1, 1):
            sph(.55, (X(50 + d * 5), y(50 + d * 5, 53.6, .02), Z(53.6)), h, (1.4, .5, .55), (0, math.radians(-18 * d), 0))
            sph(.3, (X(50 + d * 10.5), y(50 + d * 10.5, 54.6, .02), Z(54.6)), h, (1.1, .5, .6), (0, math.radians(-45 * d), 0))
    elif kind == 'kirli':
        sph(1, (0, .02, Z(HCY) - .02), mat('3a2a20', .9, alpha=.24), (HA * 1.01, HB * 1.02, HC * 1.01))
    elif kind == 'keci':
        for sx, r in ((46, 12), (54, -12)): box((.95, .14, .22), (X(sx), y(sx, 53.4), Z(53.4)), .08, h, (0, math.radians(r), 0))
        sph(.34, (0, y(50, 61, .12), Z(61.5)), h, (1, .6, 1.25))
    elif kind == 'sakal':
        sph(1, (0, -.02, Z(HCY) - .05), h, (HA * 1.04, HB * 1.06, HC * 1.03))  # sonra üst kısmı kesilecek
        o = bpy.context.object
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='DESELECT'); bpy.ops.object.mode_set(mode='OBJECT')
        for v in o.data.vertices:
            wz = v.co.z * HC; wx = v.co.x * HA; wy = v.co.y * HB
            v.select = wz > -0.3 or (wy > -0.6) or (wz > -1.15 and abs(wx) < .8)  # yanaklardan aşağısı, ağız açık
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.delete(type='VERT'); bpy.ops.object.mode_set(mode='OBJECT')
        md = o.modifiers.new('s', 'SOLIDIFY'); md.thickness = .12
        for sx, r in ((45.5, 10), (54.5, -10)): box((1.0, .16, .26), (X(sx), y(sx, 53), Z(53)), .1, h, (0, math.radians(r), 0))
def eyes(kind):
    gold = mat('ffc61a', .2, 1); y = lambda sx, sy, o=.32: surf(sx, sy) - o
    if kind == 'gunes':
        for sx in (40.5, 59.5): sph(.78, (X(sx), y(sx, 41), Z(41)), mat('111111', .08, 0, 1), (1, .25, .62))
        box((.8, .1, .18), (0, y(50, 38.6), Z(38.6)), .05, mat('111111', .2))
    elif kind == 'yuvarlak':
        for sx in (42, 58): torus(.62, .09, (X(sx), y(sx, 41), Z(41)), mat('7a5a2a', .3, .3)); sph(.6, (X(sx), y(sx, 41, .3), Z(41)), mat('c8e6ff', .02, 0, 1, alpha=.2), (1, .1, 1))
        box((.5, .08, .08), (0, y(50, 39.6), Z(39.6)), .03, mat('7a5a2a', .3, .3))
    elif kind == 'pilot':
        for sx in (40.5, 59.5):
            sph(.78, (X(sx), y(sx, 41.5), Z(41.5)), mat('b07020', .05, .2, 1), (1, .22, .72))
            torus(.74, .07, (X(sx), y(sx, 41.5, .36), Z(41.5)), gold, scale=(1, 1, .9))
        box((.75, .07, .08), (0, y(50, 37), Z(37)), .03, gold)
    elif kind == 'kalp':
        pk = mat('ff4f8b', .08, 0, 1, alpha=.92)
        for sx in (42, 58):
            for d in (-1, 1): sph(.36, (X(sx) + d * .27, y(sx, 39.5), Z(39.5)), pk, (1, .3, 1))
            bpy.ops.mesh.primitive_cone_add(radius1=.6, depth=.7, location=(X(sx), y(sx, 42.6), Z(42.6)), rotation=(math.radians(180), 0, 0), vertices=4)
            c = bpy.context.object; c.scale = (1.05, .3, 1); c.rotation_euler = (math.radians(180), 0, math.radians(45)); c.data.materials.append(pk)
    elif kind == 'monokl':
        torus(.66, .1, (X(58), y(58, 41.5), Z(41.5)), gold); sph(.62, (X(58), y(58, 41.5, .3), Z(41.5)), mat('dcf0ff', .02, 0, 1, alpha=.25), (1, .1, 1))
    elif kind == 'vizor':
        box((4.3, .45, 1.1), (0, y(50, 40.5, .25), Z(40.5)), .4, mat('00e5ff', .05, 0, 1, emit=.8, alpha=.88))
def hat(kind):
    top = Z(HCY) + HC  # kafa tepesi
    if kind == 'kasket':
        c = mat('6b5847', .7)
        sph(1, (0, .05, Z(26)), c, (HA * 1.08, HB * 1.08, .85))
        o = sph(1, (X(56), -1.6, Z(31)), mat('4a3c30', .6), (1.6, 1.0, .14)); o.rotation_euler = (math.radians(-12), 0, math.radians(-6))
        box((.25, .25, .1), (0, -1.0, top - .1), .08, c)
    elif kind == 'bere':
        r = mat('e5484d', .8); sph(1, (0, .05, Z(25)), r, (HA * 1.08, HB * 1.08, 1.05))
        torus(1.92, .28, (0, 0, Z(30)), mat('b02a30', .8), rot=(0, 0, 0), scale=(1.06, .92, 1)); sph(.45, (0, -.2, Z(9)), mat('ffffff', .9))
    elif kind == 'kaptan':
        cyl(2.1, .7, (0, 0, Z(19)), mat('ffffff', .4), bev=.25); cyl(2.0, .7, (0, 0, Z(28.5)), mat('1b2f6b', .5))
        o = sph(1, (0, -1.6, Z(32)), mat('111111', .15, 0, 1), (1.7, .9, .12)); o.rotation_euler = (math.radians(-14), 0, 0)
        sph(.42, (0, surf(50, 28) - .35, Z(28)), mat('ffc61a', .2, 1), (1, .4, 1))
    elif kind == 'fotr':
        cyl(3.0, .18, (0, 0, Z(29)), mat('5a3b26', .7), bev=.08)
        o = cyl(1.75, 1.8, (0, 0, Z(20)), mat('6e4a30', .7), bev=.3, r2=1.5)
        cyl(1.78, .35, (0, 0, Z(27.5)), mat('2b1d14', .6))
    elif kind == 'fes':
        cyl(1.7, 2.2, (0, 0, Z(19)), mat('c8102e', .5, 0, .4), bev=.15, r2=1.35)
        o = box((.12, .12, 1.6), (X(57), -1.2, Z(18)), .05, mat('1d2430', .6)); sph(.25, (X(58), -1.3, Z(25.5)), mat('1d2430', .6), (1, 1, 1.6))
    elif kind == 'kovboy':
        o = sph(1, (0, 0, Z(30)), mat('8a5a2b', .7), (3.3, 2.3, .22))
        sph(1, (0, 0, Z(20)), mat('9a6a35', .7), (1.9, 1.6, 1.15)); torus(1.82, .14, (0, 0, Z(27.5)), mat('5a3a1a', .6), rot=(0, 0, 0), scale=(1, .85, 1))
        for d in (-1, 1): sph(1, (X(50 + d * 26), 0, Z(27)), mat('8a5a2b', .7), (.8, 1.6, .35), (0, math.radians(30 * d), 0))
    elif kind == 'kask':
        o = sph(1, (0, .05, Z(39)), mat('1f6fe5', .2, 0, 1), (HA * 1.16, HB * 1.18, HC * 1.12))
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='DESELECT'); bpy.ops.object.mode_set(mode='OBJECT')
        for v in o.data.vertices: v.select = v.co.z < .12
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.delete(type='VERT'); bpy.ops.object.mode_set(mode='OBJECT')
        o.modifiers.new('s', 'SOLIDIFY').thickness = .1
        b = box((.36, 4.3, 2.6), (0, .05, Z(24.5)), .15, mat('ffffff', .3))
        bl = b.modifiers.new('k', 'BOOLEAN'); bl.object = o; bl.operation = 'INTERSECT'; bl.solver = 'EXACT'
        o2 = sph(1, (0, .05, Z(39)), mat('ffffff', .3), (HA * 1.17, HB * 1.19, HC * 1.13)); b.modifiers['k'].object = o2; o2.hide_render = True
    elif kind == 'bandana':
        r = mat('d62f35', .7); sph(1, (0, .05, Z(28)), r, (HA * 1.06, HB * 1.06, .95))
        w = mat('ffffff', .6)
        for sx, sy in ((38, 20), (50, 18), (62, 21), (44, 26), (57, 27), (33, 27), (67, 28)):
            sph(.22, (X(sx), surf(sx, sy) - .2, Z(sy)), w, (1, .4, 1))
        sph(.5, (X(70), .9, Z(32)), r, (1, .5, 1.6))
    elif kind == 'kulaklik':
        bpy.ops.mesh.primitive_torus_add(major_radius=2.2, minor_radius=.22, location=(0, 0, Z(44)), rotation=(math.radians(90), 0, 0), major_segments=48)
        t = bpy.context.object; t.scale = (1, 1, 1.35); t.data.materials.append(mat('1d2430', .3, .3)); bpy.ops.object.shade_smooth()
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='DESELECT'); bpy.ops.object.mode_set(mode='OBJECT')
        for v in t.data.vertices: v.select = v.co.y < 0  # alt yarı (dönmeden önce y)
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.delete(type='VERT'); bpy.ops.object.mode_set(mode='OBJECT')
        for sx in (27, 73): box((.9, 1.0, 1.6), (X(sx), 0, Z(46)), .4, mat('ff4fae', .3, 0, .8))
    elif kind == 'beyzbol':
        c = mat('22a447', .55); sph(1, (0, .05, Z(29)), c, (HA * 1.07, HB * 1.07, .95))
        o = sph(1, (0, -1.6, Z(32.2)), mat('1c9140', .45), (1.55, 1.35, .17)); o.rotation_euler = (math.radians(-6), 0, 0)
        sph(.2, (0, -.1, top + .05), c); sph(.42, (X(50), surf(50, 25) - .25, Z(25)), mat('ffffff', .4), (1, .3, .9))
    elif kind == 'hasir':
        st = mat('e9c77b', .75); o = sph(1, (0, 0, Z(28.5)), st, (3.4, 2.6, .2))
        sph(1, (0, 0, Z(22)), mat('f2d58e', .7), (1.85, 1.6, 1.0)); cyl(1.86, .5, (0, 0, Z(26.6)), mat('ff5fa2', .5))
        for sx, c in ((64, 'ffffff'), (68, 'ffd34d')): sph(.42, (X(sx), -1.35, Z(26.4)), mat(c, .5))
    elif kind == 'cicek':
        torus(2.0, .14, (0, 0, Z(26)), mat('3e9b3a', .6), rot=(math.radians(-14), 0, 0), scale=(1.02, .9, 1))
        for i, c in enumerate(('ff5fa2', 'ffd34d', 'ffffff', 'ff8a3d', 'b07cff', 'ff5fa2', 'ffd34d')):
            a = math.radians(-70 + i * 23.3); x = 2.0 * math.sin(a); y = -1.85 * math.cos(a)
            for k in range(5):
                b = k * 2 * math.pi / 5
                sph(.24, (x + .26 * math.cos(b), y - .1, Z(26) + .26 * math.sin(b) + (y + 1.8) * .25), mat(c, .5), (1, .5, 1))
            sph(.14, (x, y - .2, Z(26) + (y + 1.8) * .25), mat('ffb000', .3))
    elif kind == 'tac':
        g = mat('ffc61a', .18, 1)
        cyl(2.1, .6, (0, 0, Z(29)), g, bev=.1)
        for i, (sx, sy) in enumerate(((31, 14), (40, 21), (50, 9), (60, 21), (69, 14))):
            ang = (sx - 50) / 21 * 1.1
            bpy.ops.mesh.primitive_cone_add(radius1=.55, depth=Z(sy) - Z(28) , location=(2.05 * math.sin(ang), -2.05 * math.cos(ang) * .9, (Z(sy) + Z(28)) / 2), vertices=4)
            o = bpy.context.object; o.data.materials.append(g); sph(.2, (o.location.x, o.location.y, Z(sy) + .1), g)
        for sx, c in ((40, 'e5484d'), (50, '1f6fe5'), (60, '22a447')): sph(.22, (X(sx), -2.1 * math.cos((sx - 50) / 21 * 1.1) * .9 - .1, Z(29)), mat(c, .05, 0, 1), (1, .5, 1))
def torso(mode):
    pts = qpath([('M', (10, 112)), ('L', (10, 100)), ('Q', (10, 73), (50, 70)), ('Q', (90, 73), (90, 100)), ('L', (90, 112))]) + [(10, 112)]
    pts = pts[:-1]
    m = mat('ffffff', .8) if mode == 'golge' else mat('000000', .35, 0, 1)
    poly(pts, 1.2, .9, m, .9)
# ---------------- sahne ----------------
def render(name, build):
    if only and name not in only: return
    bpy.ops.wm.read_factory_settings(use_empty=True); M.clear(); sc = bpy.context.scene
    build()
    bpy.ops.object.light_add(type='SUN', location=(0, 0, 10)); s = bpy.context.object; s.data.energy = 2.4; s.data.angle = math.radians(25)
    s.rotation_euler = (math.radians(55), math.radians(-25), math.radians(-25))
    bpy.ops.object.light_add(type='AREA', location=(-4, -9, 7)); a = bpy.context.object; a.data.energy = 900; a.data.size = 8
    a.rotation_euler = (math.radians(55), 0, math.radians(-25))
    bpy.ops.object.light_add(type='AREA', location=(6, 5, 7)); a = bpy.context.object; a.data.energy = 600; a.data.size = 4
    a.rotation_euler = (math.radians(-45), math.radians(35), 0)
    wd = bpy.data.worlds.new('w'); sc.world = wd; wd.use_nodes = True
    bg = wd.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (.9, .92, 1, 1); bg.inputs['Strength'].default_value = .55
    bpy.ops.object.camera_add(location=(0, -30, 0), rotation=(math.radians(90), 0, 0)); cam = bpy.context.object
    cam.data.type = 'ORTHO'; cam.data.ortho_scale = 10; sc.camera = cam
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; sc.cycles.use_denoising = True; sc.render.film_transparent = True
    sc.render.resolution_x = 300; sc.render.resolution_y = 300
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.view_settings.view_transform = 'Standard'
    if name == 'govde_golge': sc.view_settings.exposure = -.45
    sc.render.filepath = f'{outdir}/{name}.png'; bpy.ops.render.render(write_still=True)
render('govde_golge', lambda: torso('golge')); render('govde_parilti', lambda: torso('parilti'))
# şoförler: kod -> kafa çizimi (k/e eski anahtarlar; ks sarışın, kk kızıl, ee esmer kıvırcık, d dede)
WHO = {
    'e': lambda capped: head(0, 'kasket' if capped else 'yok'),
    'k': lambda capped: lady_head(capped),
    'ks': lambda capped: lady_head(capped, 'e8b24a', 'ffd987', ('fbdcc4', 'e8b596'), '9a6a2a'),
    'kk': lambda capped: lady_head(capped, 'b5481f', 'e07a3e', ('f7d3b8', 'e2aa86'), '7a3218'),
    'ee': lambda capped: head(0, 'kasket' if capped else 'yok', '17110d', ('b97a4e', '9a5f38'), True),
    'd': lambda capped: head(0, 'kasket' if capped else 'yok', '9ea3ab', ('f0c8a8', 'd6a27e')),
}
for w, f in WHO.items():
    for capped in (0, 1):
        render(f"kafa_{w}_{'sapka' if capped else 'sac'}", lambda: f(capped))
for k in ('ince', 'pala', 'kirli', 'keci', 'sakal'): render('yuz_' + k, lambda: face(k))
for k in ('gunes', 'yuvarlak', 'pilot', 'kalp', 'monokl', 'vizor'): render('goz_' + k, lambda: eyes(k))
for k in ('kasket', 'bere', 'kaptan', 'fotr', 'fes', 'kovboy', 'kask', 'bandana', 'kulaklik', 'tac', 'beyzbol', 'hasir', 'cicek'): render('sapka_' + k, lambda: hat(k))
