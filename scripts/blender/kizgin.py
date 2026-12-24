# Sinirli yolcu büstü (viewBox 0 0 124 150): gövde+kafa ayrı, yumruk ayrı resim (yumruk SVG'de sallanır)
import bpy, sys, math
args = sys.argv[sys.argv.index('--') + 1:]
outdir = args[0]; kinds = args[1].split(','); shirts = args[2].split(',')
SK = {'m': 'e0a77c', 'w': 'f1c9a5', 'om': 'c48c62', 'ow': 'f1c9a5'}
HR = {'m': '2b1f18', 'w': '8a4a22', 'om': 'e3e6ea', 'ow': 'e3e6ea'}
def lin(hx):
    c = [int(hx[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return [((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c] + [1]
def mixh(a, b, t):
    A = [int(a[i:i+2], 16) for i in (0, 2, 4)]; B = [int(b[i:i+2], 16) for i in (0, 2, 4)]
    return ''.join('%02x' % round(x + (y - x) * t) for x, y in zip(A, B))
u = .1
X = lambda sx: (sx - 62) * u
Z = lambda sy: (150 - sy) * u
def scene(part, k, shirt):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
    def mat(c, rough=.4, coat=0, sss=0, emit=0):
        m = bpy.data.materials.new('m'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value = lin(c); b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = coat
        if sss: b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (1, .4, .25)
        if emit: b.inputs['Emission Color'].default_value = lin(c); b.inputs['Emission Strength'].default_value = emit
        return m
    def sph(r, loc, m, scale=(1, 1, 1), rot=(0, 0, 0)):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=48, ring_count=24, rotation=rot); o = bpy.context.object
        o.scale = scale; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
    def box(size, loc, bev, m, rot=(0, 0, 0)):
        bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.scale = size; bpy.ops.object.transform_apply(scale=True)
        md = o.modifiers.new('b', 'BEVEL'); md.width = min(bev, min(size) / 2 - .001); md.segments = 6; md.limit_method = 'NONE'
        o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
    old = k in ('om', 'ow'); fem = k in ('w', 'ow')
    skc = mixh(SK[k], 'ff4a3a', .22)  # öfkeden kızarmış
    skin = mat(skc, .45, 0, .12); hair = mat(HR[k], .4, .3); sh = mat(shirt, .45, .5); shl = mat(mixh(shirt, 'ffffff', .55), .4)
    dark = mat('2a160e', .2, 1); white = mat('ffffff', .25, .5); mouth = mat('5a0c10', .5); tongue = mat('ff6f76', .4)
    fy = -3.0  # yüz önü (kameraya doğru -y)
    if part == 'govde':
        # omuzlar/gövde
        o = sph(4.3, (0, .4, Z(140)), sh, (1, .6, .62))
        sph(1.05, (0, 0, Z(99)), mat(mixh(skc, '7a2d1a', .2), .5), (1, 1, 1.3))  # boyun
        # kafa
        sph(3.2, (0, 0, Z(62)), skin, (1, .92, 1.04))
        for sx in (29, 95): sph(.8, (X(sx), .1, Z(66)), skin, (.6, .8, 1))
        if fem:
            for sx in (29, 95): sph(.38, (X(sx), -.4, Z(77)), mat('ffd34d', .2, .8, 0, .2))
        # saç
        if k == 'm':
            sph(3.38, (0, .3, Z(50)), hair, (1.0, .95, .78))
        elif k == 'w':
            sph(3.42, (0, .35, Z(50)), hair, (1.02, .98, .8))
            sph(3.3, (0, 1.2, Z(78)), hair, (1.12, .6, 1.25))  # arka uzun saç
        elif k == 'om':
            for sx in (31, 93): sph(.9, (X(sx), .4, Z(52)), hair, (.8, 1, 1.3))
        else:
            sph(3.38, (0, .35, Z(49)), hair, (1.0, .95, .76)); sph(1.3, (0, .6, Z(20)), hair)
        # kaşlar (çatık)
        for sx, r in ((46, 26), (74, -26)):
            box((1.7, .45, .42), (X(sx), fy + .1, Z(56)), .18, mat(mixh(HR[k], '000000', .3) if not old else 'c9ced6', .5), (0, math.radians(r), 0))
        # gözler
        for sx in (47, 73):
            sph(.85, (X(sx), fy + .5, Z(65)), white, (1, .5, .9))
            sph(.42, (X(sx) + (.12 if sx < 60 else -.12), fy + .1, Z(66)), dark, (1, .5, 1))
            sph(.13, (X(sx) + (.25 if sx < 60 else 0), fy - .15, Z(64.6)), white)
        if old:  # gözlük
            for sx in (47, 73):
                bpy.ops.mesh.primitive_torus_add(major_radius=1.0, minor_radius=.09, location=(X(sx), fy - .1, Z(65)), rotation=(math.radians(90), 0, 0))
                bpy.context.object.data.materials.append(dark)
        # burun
        sph(.55, (0, fy + .05, Z(72)), skin, (1, .8, .9))
        # açık bağıran ağız + dişler + dil
        sph(1.15, (0, fy + .5, Z(86)), mouth, (1.0, .45, .72))
        box((1.5, .3, .28), (0, fy - .02, Z(82.4)), .12, white)
        sph(.62, (0, fy + .15, Z(88.5)), tongue, (1.1, .4, .5))
        if k == 'om':
            sph(1.3, (0, fy + .1, Z(79.5)), hair, (1.4, .4, .38))  # bıyık
        for sx in (38, 82): sph(.6, (X(sx), fy + .55, Z(78)), mat('ff5a4a', .6), (1, .3, .6))
    else:  # yumruk: kolun üst kısmı + yumruk
        bpy.ops.curve.primitive_bezier_curve_add(); cv = bpy.context.object
        pts = cv.data.splines[0].bezier_points
        pts[0].co = (X(92), .3, Z(114)); pts[0].handle_left = (X(88), .3, Z(124)); pts[0].handle_right = (X(106), .3, Z(90))
        pts[1].co = (X(108), .3, Z(38)); pts[1].handle_left = (X(110), .3, Z(64)); pts[1].handle_right = (X(108), .3, Z(28))
        cv.data.bevel_depth = .62; cv.data.bevel_resolution = 6; cv.data.materials.append(sh)
        f = box((2.3, 2.0, 2.4), (X(108.5), 0, Z(24)), .75, skin)
        for i, sx in enumerate((102.5, 108.5, 114.5)): sph(.42, (X(sx), -1.0, Z(17)), skin, (1, .7, .8))
        sph(.5, (X(98), -.6, Z(27)), skin, (.8, .7, 1.1))  # başparmak
    # ışık
    bpy.ops.object.light_add(type='SUN', location=(0, 0, 10)); s = bpy.context.object; s.data.energy = 2.6; s.data.angle = math.radians(22)
    s.rotation_euler = (math.radians(55), math.radians(-25), math.radians(-25))
    bpy.ops.object.light_add(type='AREA', location=(-6, -10, 16)); a = bpy.context.object; a.data.energy = 1400; a.data.size = 8
    a.rotation_euler = (math.radians(45), 0, math.radians(-30))
    bpy.ops.object.light_add(type='AREA', location=(8, 6, 14)); a = bpy.context.object; a.data.energy = 900; a.data.size = 5
    a.rotation_euler = (math.radians(-50), math.radians(30), 0)
    wd = bpy.data.worlds.new('w'); sc.world = wd; wd.use_nodes = True
    bg = wd.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (.9, .9, 1, 1); bg.inputs['Strength'].default_value = .55
    bpy.ops.object.camera_add(location=(0, -40, Z(75)), rotation=(math.radians(90), 0, 0)); cam = bpy.context.object
    cam.data.type = 'ORTHO'; cam.data.ortho_scale = 15.0; sc.camera = cam
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; sc.cycles.use_denoising = True; sc.render.film_transparent = True
    sc.render.resolution_x = 248; sc.render.resolution_y = 300
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.exposure = -.1
    return sc
for k in kinds:
    for i, c in enumerate(shirts):
        for part in ('govde', 'yumruk'):
            sc = scene(part, k, c); sc.render.filepath = f'{outdir}/a_{k}_{i}_{part}.png'; bpy.ops.render.render(write_still=True)
