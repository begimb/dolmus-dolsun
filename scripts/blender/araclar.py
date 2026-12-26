# Dolmuş Dolsun araçları: 3B model -> üstten PNG (SVG viewBox "-6 -8 W+12 H+14" ile birebir)
import bpy, sys, math
args = sys.argv[sys.argv.index('--') + 1:]
outdir = args[0]; kinds = [int(k) for k in args[1].split(',')]; cols = args[2].split(',')
SCALE = float(args[3]) if len(args) > 3 else 4
DIM = {3: (44, 64, 15), 4: (50, 78, 12), 6: (54, 96, 10), 8: (58, 114, 9)}
def lin(hx):
    c = [int(hx[i:i+2], 16) / 255 for i in (1, 3, 5)]
    return [((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c] + [1]
def mixh(a, b, t):
    A = [int(a[i:i+2], 16) for i in (1, 3, 5)]; B = [int(b[i:i+2], 16) for i in (1, 3, 5)]
    return '#' + ''.join('%02x' % round(x + (y - x) * t) for x, y in zip(A, B))
def build(kind, hexcol):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    W, H, R = DIM[kind]; u = .1  # 1 svg birimi = .1 blender
    w, h = W * u, H * u
    def mat(col, rough=.3, metal=0, coat=.0, emit=0):
        m = bpy.data.materials.new('m'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value = col; b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
        b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .04
        if emit: b.inputs['Emission Color'].default_value = col; b.inputs['Emission Strength'].default_value = emit
        return m
    def box(size, loc, bev, m, seg=6):
        bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o = bpy.context.object
        o.scale = size; bpy.ops.object.transform_apply(scale=True)
        md = o.modifiers.new('b', 'BEVEL'); md.width = min(bev, min(size) / 2 - .001); md.segments = seg; md.limit_method = 'NONE'
        o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
    def cyl(r, d, loc, rot, m, bev=.06):
        bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d, location=loc, rotation=rot, vertices=28); o = bpy.context.object
        md = o.modifiers.new('b', 'BEVEL'); md.width = bev; md.segments = 3; md.limit_method = 'ANGLE'
        o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
    body = mat(lin(hexcol), .38, 0, 1)
    dark = mat(lin(mixh(hexcol, '#000000', .45)), .45, 0, .3)
    roofm = mat(lin(mixh(hexcol, '#ffffff', .12)), .3, 0, .9)
    glass = mat(lin('#1e3a5c'), .03, 0, 1)
    tire = mat(lin('#1b1e24'), .8)
    rim = mat(lin('#dfe5ec'), .2, .8)
    head = mat(lin('#fff6c4'), .1, 0, 1, emit=2.2)
    tail = mat(lin('#ff3a2e'), .2, 0, 1, emit=1.0)
    chrome = mat(lin('#d6dee8'), .12, 1)
    black = mat(lin('#22262e'), .5)
    white = mat(lin('#f4f6f9'), .3, 0, .6)
    bus = kind >= 6
    # SVG ekseni -> blender: x = (sx - W/2)*u ; y = (H/2 - sy)*u  (SVG'de ön aşağıda, H tarafı)
    X = lambda sx: (sx - W / 2) * u
    Y = lambda sy: (H / 2 - sy) * u
    z0 = .38; bh = 1.0 if not bus else 1.35
    # alt etek + gövde (ayak izi SVG gövdesiyle aynı: 1..W-1, 0..H-1)
    box((w * .96, h * .97, .5), (0, Y(H / 2 - .5), z0 + .1), R * u * .9, dark, 4)
    box((w - .2, h - .1, bh), (0, Y(H / 2 - .5), z0 + bh / 2 + .05), R * u, body, 7)
    top = z0 + bh + .05
    # tekerler (SVG ile aynı yerler)
    wy = [15, H / 2 - 3, H - 29] if kind == 8 else [14, H - 27]
    for sy in wy:
        for sx in (.6, W - .6):
            cyl(.5, .62, (X(sx), Y(sy + 7), .5), (0, math.pi / 2, 0), tire, .1); cyl(.27, .66, (X(sx), Y(sy + 7), .5), (0, math.pi / 2, 0), rim, .04)
    # cam kuşağı ve tavan (SVG: cam 5.2..W-5.2, 8..g1 ; tavan 7.6..W-7.6, 9..9+rh+5.4)
    g1 = H - 8 if bus else H - 15; rh = H - 40
    gl_t, gl_b = 6.5, g1 + .5
    box(((W - 9) * u, (gl_b - gl_t) * u, .75), (0, Y((gl_t + gl_b) / 2), top + .3), (6 if kind == 3 else 5) * u, glass, 6)
    rt, rb = 9, 9 + rh + 5.4
    roof = box(((W - 15.2) * u, (rb - rt) * u, .32), (0, Y((rt + rb) / 2), top + .75), (9 if kind == 3 else 6) * u, roofm, 6)
    # ön: farlar, ızgara, tampon ; arka stoplar
    fy = Y(H - 1.2)
    for sx in ((10.8, W - 10.8) if not bus else (9, W - 9)):
        box((8.6 * u, .26, .32), (X(sx), fy, z0 + bh * .62), .1, head, 3)
    box((14 * u, .2, .22), (0, fy, z0 + bh * .45), .05, black, 2)
    box(((W - 6) * u, .3, .28), (0, Y(H - .6), z0 + .12), .13, chrome, 3)
    for sx in (6, W - 6):
        box((6 * u, .2, .24), (X(sx), Y(.6), z0 + bh * .7), .08, tail, 3)
    # aynalar
    my = H - 20 if bus else H - 31
    for sx, d in ((-.6, -1), (W + .6, 1)):
        box((.36, .22, .26), (X(sx) + d * .12, Y(my), top - .15), .08, body, 2)
    # tavan ayrıntıları
    ry = 15; ztop = top + .91
    if kind == 3:  # taksi tepe lambası
        box((22 * u, 7 * u, .34), (0, Y(ry + rh - 4.5), ztop + .17), .12, mat(lin('#ffd84a'), .25, 0, .8, emit=.5), 4)
    elif kind == 4:  # tavan rayları
        for sx in (11.5, W - 11.5):
            box((1.6 * u, (rh - 2) * u, .16), (X(sx), Y(ry + rh / 2), ztop + .1), .07, chrome, 3)
        for k in range(3):
            box(((W - 23) * u, 1.4 * u, .12), (0, Y(ry + 4 + k * (rh - 8) / 2), ztop + .2), .05, chrome, 2)
    elif kind == 6:
        for sy in (ry + 5, ry + rh - 8):
            box((20 * u, 10 * u, .2), (0, Y(sy), ztop + .08), .12, white, 4)
            box((15 * u, 6 * u, .1), (0, Y(sy), ztop + .2), .08, mat(lin('#7f8fa3'), .2, .3, .5), 3)
    else:  # klima ünitesi
        box((28 * u, 17 * u, .4), (0, Y(ry + 8.5), ztop + .18), .16, white, 5)
        for sx in (W / 2 - 6.5, W / 2 + 6.5):
            cyl(5 * u, .12, (X(sx), Y(ry + 8.5), ztop + .4), (0, 0, 0), black, .02)
    # gölge yakalayıcı
    bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 0, 0)); bpy.context.object.is_shadow_catcher = True
    # ışık: Royal Match tarzı yumuşak, sol üstten
    bpy.ops.object.light_add(type='SUN', location=(0, 0, 10)); s = bpy.context.object; s.data.energy = 2.4
    s.rotation_euler = (math.radians(-20), math.radians(-24), 0); s.data.angle = math.radians(18)
    bpy.ops.object.light_add(type='AREA', location=(-6, 6, 10)); a = bpy.context.object; a.data.energy = 900; a.data.size = 9
    a.rotation_euler = (math.radians(-30), math.radians(-30), 0)
    bpy.ops.object.light_add(type='AREA', location=(5, -8, 5)); a = bpy.context.object; a.data.energy = 300; a.data.size = 6
    a.rotation_euler = (math.radians(55), math.radians(25), 0)
    bpy.ops.object.light_add(type='AREA', location=(-1.5, 2, 8)); a = bpy.context.object; a.data.shape = 'RECTANGLE'; a.data.size = .8; a.data.size_y = 14; a.data.energy = 500
    a.rotation_euler = (0, math.radians(-10), math.radians(-35)); a.visible_diffuse = False
    wd = bpy.data.worlds.new('w'); sc.world = wd; wd.use_nodes = True
    bg = wd.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (.85, .9, 1, 1); bg.inputs['Strength'].default_value = .55
    # kamera: viewBox -6..W+6, -8..H+6 ; merkez (W/2, H/2-1); hafif öne eğik (ön yüz görünsün)
    tilt = math.radians(12)
    cx, cy = 0, Y(H / 2 - 1)
    bpy.ops.object.camera_add(location=(cx, cy - 30 * math.sin(tilt), 30 * math.cos(tilt)), rotation=(tilt, 0, 0)); cam = bpy.context.object
    cam.data.type = 'ORTHO'; VW, VH = W + 12, H + 14
    cam.data.ortho_scale = max(VW, VH) * u; sc.camera = cam
    # eğim nedeniyle zemin dikeyde cos(tilt) kadar kısalır; görüntüyü dikeyde hafif germek yerine kamerayı zemine hizala
    cam.data.shift_y = (.55 / (VH * u)) * 0  # ince ayar gerekirse
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 64; sc.cycles.use_denoising = True
    sc.render.film_transparent = True
    sc.render.resolution_x = round(VW * SCALE); sc.render.resolution_y = round(VH * SCALE)
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'; sc.view_settings.exposure = -0.15
    return sc
for k in kinds:
    for c in cols:
        sc = build(k, '#' + c)
        sc.render.filepath = f'{outdir}/v{k}_{c}.png'
        bpy.ops.render.render(write_still=True)
