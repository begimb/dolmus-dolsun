# Garaj/açılış yandan minibüs: viewBox "-6 -8 142 84". Boya rengi SVG'de verilir:
#  golge.png (beyaz gövde, multiply), parilti.png (siyah cilalı gövde, screen), detay_<jant>_<tampon>.png (cam, yolcu, teker, far)
import bpy, sys, math
args = sys.argv[sys.argv.index('--') + 1:]; outdir = args[0]
u = .1
X = lambda sx: (sx - 65) * u
Z = lambda sy: -(sy - 34) * u
def lin(hx):
    c = [int(hx[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return [((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c] + [1]
def outline():
    segs = [('M', (5, 47)), ('L', (5, 17)), ('Q', (5, 7), (15, 7)), ('L', (90, 7)), ('Q', (99, 7), (104, 13)), ('L', (118, 31)), ('Q', (127, 35), (128, 42)),
            ('L', (128, 48)), ('Q', (128, 52), (124, 52)), ('L', (8, 52)), ('Q', (5, 52), (5, 47))]
    pts = []; cur = None
    for s in segs:
        if s[0] in 'ML': cur = s[1]; pts.append(cur)
        else:
            c, e = s[1], s[2]
            for i in range(1, 9):
                t = i / 8; pts.append(((1-t)**2*cur[0] + 2*(1-t)*t*c[0] + t*t*e[0], (1-t)**2*cur[1] + 2*(1-t)*t*c[1] + t*t*e[1]))
            cur = e
    return pts[:-1]
def scene(mode, rim='g', bump='c'):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
    def mat(c, rough=.4, metal=0, coat=0, emit=0, alpha=1):
        m = bpy.data.materials.new('m'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value = lin(c); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
        b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .03
        if emit: b.inputs['Emission Color'].default_value = lin(c); b.inputs['Emission Strength'].default_value = emit
        if alpha < 1: b.inputs['Alpha'].default_value = alpha
        return m
    def holdout():
        m = bpy.data.materials.new('h'); m.use_nodes = True; nt = m.node_tree
        for n in list(nt.nodes): nt.nodes.remove(n)
        h = nt.nodes.new('ShaderNodeHoldout'); o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(h.outputs[0], o.inputs['Surface']); return m
    def box(size, loc, bev, m, rot=(0, 0, 0)):
        bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.scale = size; bpy.ops.object.transform_apply(scale=True)
        md = o.modifiers.new('b', 'BEVEL'); md.width = min(bev, min(size) / 2 - .001); md.segments = 5; md.limit_method = 'NONE'
        o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
    def cyl(r, d, loc, m, bev=.05, verts=40):
        bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d, location=loc, rotation=(math.radians(90), 0, 0), vertices=verts); o = bpy.context.object
        md = o.modifiers.new('b', 'BEVEL'); md.width = bev; md.segments = 3; md.limit_method = 'ANGLE'
        o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
    def sph(r, loc, m, scale=(1, 1, 1)):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=32, ring_count=16); o = bpy.context.object; o.scale = scale
        o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
    def poly(pts, depth, y0, m, bev):
        cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'
        sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
        for i, (sx, sy) in enumerate(pts): sp.points[i].co = (X(sx), Z(sy), 0, 1)
        sp.use_cyclic_u = True; cu.extrude = depth; cu.bevel_depth = bev; cu.bevel_resolution = 6; cu.offset = -bev
        o = bpy.data.objects.new('p', cu); bpy.context.collection.objects.link(o); o.rotation_euler = (math.radians(90), 0, 0); o.location = (0, y0, 0)
        o.data.materials.append(m); return o
    if mode == 'golge': bm = mat('ffffff', .75)
    elif mode == 'parilti': bm = mat('000000', .3, 0, 1)
    else: bm = holdout()
    body = poly(outline(), 1.6, .4, bm, .45)
    # bel kıvrımı
    box((11.6, .12, .08), (X(63), -1.6 - .02, Z(28.8)), .03, bm)
    if mode in ('golge', 'parilti'):
        pass
    else:
        glass = mat('0c1b2c', .08, 0, .5); dark = mat('0d1116', .6); tire = mat('1b1f25', .8)
        rimm = mat('ffd34d', .2, 1) if rim == 'g' else mat('dfe5ec', .2, .9)
        bumpm = mat('d9e1ea', .12, 1) if bump == 'c' else mat('2a2f37', .5)
        fy = -2.08
        wins = [(12, 14, 30, 28), (33, 14, 52, 28), (58, 14, 76, 28), (80, 14, 92, 33)]
        for x0, y0, x1, y1 in wins:
            box(((x1 - x0) * u, .1, (y1 - y0) * u), (X((x0 + x1) / 2), fy, Z((y0 + y1) / 2)), .2, glass)
        poly([(97, 14), (113, 30), (97, 31)], .05, fy + .05, glass, .08).location.y = fy + .02
        # camdan görünen yolcular
        SK = ['f3c9a3', 'b97a52', 'e0a77c', 'f1c9a5']; SH = ['e5484d', '22a447', '8b3ff0', '3e8bff']
        for i, x in enumerate((21, 42.5, 67, 102)):
            sph(.36, (X(x), fy - .08, Z(20)), mat(SK[i], .5), (1, .4, 1)); sph(.39, (X(x), fy - .12, Z(18.4)), mat('2b1f18', .4), (1, .4, .55))
            sph(.6, (X(x), fy - .07, Z(26.6)), mat(SH[i], .5), (1, .35, .55))
        # cam parlaması (yarı saydam)
        for x0, y0, x1, y1 in wins:
            box(((x1 - x0) * u, .02, (y1 - y0) * u), (X((x0 + x1) / 2), fy - .18, Z((y0 + y1) / 2)), .2, mat('bfe6ff', .02, 0, 1, alpha=.08))
        # teker kemeri, lastik, jant
        for x in (28, 101):
            cyl(1.35, .2, (X(x), fy + .06, Z(52)), dark, .05)
            cyl(1.05, .9, (X(x), fy - .25, Z(52)), tire, .18)
            cyl(.64, .95, (X(x), fy - .28, Z(52)), rimm, .08, 10)
            cyl(.2, 1.0, (X(x), fy - .3, Z(52)), mat('2a2f37', .4))
        # far, stop, ızgara, tamponlar, ayna
        box((.8, .3, .55), (X(124.5), fy + .3, Z(37.6)), .2, mat('fffbe0', .1, 0, 1, emit=2))
        box((.4, .2, .7), (X(6.8), fy + .1, Z(37.5)), .12, mat('ff3a2e', .2, 0, 1, emit=1))
        box((1.0, .2, .3), (X(123), fy + .1, Z(43.5)), .08, mat('1d2430', .5))
        box((1.7, 1.8, .45), (X(122.5), -.2, Z(49.3)), .2, bumpm); box((1.1, 1.8, .45), (X(6.5), -.2, Z(49.3)), .2, bumpm)
        box((.5, .3, .55), (X(114.5), fy - .1, Z(24.5)), .12, mat('22313f', .3, 0, .8))
    # ışık
    bpy.ops.object.light_add(type='SUN', location=(0, 0, 10)); s = bpy.context.object; s.data.energy = 2.4; s.data.angle = math.radians(25)
    s.rotation_euler = (math.radians(60), math.radians(-30), math.radians(-25))
    bpy.ops.object.light_add(type='AREA', location=(-4, -8, 6)); a = bpy.context.object; a.data.energy = 900; a.data.size = 10
    a.rotation_euler = (math.radians(55), 0, math.radians(-25))
    bpy.ops.object.light_add(type='AREA', location=(0, -6, 8)); a = bpy.context.object; a.data.shape = 'RECTANGLE'; a.data.size = 16; a.data.size_y = .6; a.data.energy = 700
    a.rotation_euler = (math.radians(40), 0, 0)
    wd = bpy.data.worlds.new('w'); sc.world = wd; wd.use_nodes = True
    bg = wd.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (.85, .9, 1, 1); bg.inputs['Strength'].default_value = .5
    bpy.ops.object.camera_add(location=(X(65), -30, Z(34)), rotation=(math.radians(90), 0, 0)); cam = bpy.context.object
    cam.data.type = 'ORTHO'; cam.data.ortho_scale = 14.2; sc.camera = cam
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 64; sc.cycles.use_denoising = True; sc.render.film_transparent = True
    sc.render.resolution_x = 710; sc.render.resolution_y = 420
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.view_settings.view_transform = 'Standard'
    if mode == 'golge': sc.view_settings.exposure = -.45
    return sc
jobs = [('golge',), ('parilti',), ('detay', 's', 'd'), ('detay', 's', 'c'), ('detay', 'g', 'd'), ('detay', 'g', 'c')]
for j in jobs:
    sc = scene(*j); sc.render.filepath = f"{outdir}/{'_'.join(j)}.png"; bpy.ops.render.render(write_still=True)
