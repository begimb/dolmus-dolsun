# Bekleyen yolcu: önden, hafif yukarıdan; SVG viewBox "0 0 24 38" ile birebir
import bpy, sys, math
args = sys.argv[sys.argv.index('--') + 1:]
outdir = args[0]; cols = args[1].split(','); darks = args[2].split(','); styles = [int(x) for x in args[3].split(',')]
packs = args[4].split(',') if len(args) > 4 else ['klasik']
SKIN = ['f3c9a3', 'e0a77c', 'b97a52', '8d5a3b']; HAIR = ['2b1d14', '5a3622', 'c98d3a', '1a1a1a']
def lin(hx):
    c = [int(hx[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return [((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c] + [1]
u = .1
X = lambda sx: (sx - 12) * u
Z = lambda sy: (38 - sy) * u
def build(col, dark, st, pack='klasik'):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
    def mat(c, rough=.4, coat=0, sss=0):
        m = bpy.data.materials.new('m'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value = lin(c); b.inputs['Roughness'].default_value = rough
        b.inputs['Coat Weight'].default_value = coat
        if sss: b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (1, .4, .25)
        return m
    def sph(r, loc, m, scale=(1, 1, 1)):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=40, ring_count=20); o = bpy.context.object
        o.scale = scale; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
    def box(size, loc, bev, m):
        bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o = bpy.context.object; o.scale = size; bpy.ops.object.transform_apply(scale=True)
        md = o.modifiers.new('b', 'BEVEL'); md.width = min(bev, min(size) / 2 - .001); md.segments = 6; md.limit_method = 'NONE'
        o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
    skin = mat(SKIN[st], .5, 0, .15); hair = mat(HAIR[st], .45, .3); shirt = mat(col, .45, .4); shd = mat(dark, .5, .2)
    pant = mat({'isinsani': '1f2a44', 'turist': 'c9a46a', 'sef': 'e9edf2'}.get(pack, '2d3748'), .6); shoe = mat('1a1d22', .35, .5); eye = mat('2b1d14', .1, 1); white = mat('ffffff', .2)
    blush = mat('f39a9a', .6)
    # bacaklar, ayakkabı
    for sx in (9.6, 14.4):
        box((3.8 * u, 3.6 * u, 8.6 * u), (X(sx), 0, Z(31.2)), .16, pant)
        box((5.2 * u, 5.6 * u, 2.6 * u), (X(sx) + (-.04 if sx < 12 else .04), -.12, Z(35.3)), .12, shoe)
    # gövde (tişört) ve kollar
    box((11 * u, 7.4 * u, 12.4 * u), (0, 0, Z(23.2)), .3, shirt)
    for sx, r in ((4.3, .12), (19.7, -.12)):
        o = box((3.4 * u, 3.6 * u, 10 * u), (X(sx), 0, Z(23.3)), .16, shd); o.rotation_euler = (0, r, 0)
        sph(1.75 * u, (X(sx) + (.12 if sx < 12 else -.12), 0, Z(28.4)), skin)
    # boyun, kafa, kulaklar
    sph(1.8 * u, (0, 0, Z(16.4)), skin)
    sph(6.9 * u, (0, 0, Z(10)), skin, (1, .95, 1))
    for sx in (5.4, 18.6): sph(1.3 * u, (X(sx), .05, Z(10.8)), skin)
    # gözler (iri, parlak), yanaklar, gülümseme
    fy = -6.5 * u
    for sx in (9.5, 14.5):
        sph(1.15 * u, (X(sx), fy, Z(10.9)), eye, (1, .5, 1.2)); sph(.38 * u, (X(sx) + .04, fy - .08, Z(10.4)), white)
        sph(1.2 * u, (X(sx - 1.8 if sx < 12 else sx + 1.8), fy + .14, Z(13)), blush, (1, .4, .6))
    bpy.ops.curve.primitive_bezier_circle_add(radius=1.6 * u, location=(0, fy - .02, Z(12.6)))
    # gülümseme: yarım halka (torus parçası yerine basık küre)
    bpy.data.objects.remove(bpy.context.object)
    bpy.ops.mesh.primitive_torus_add(major_radius=1.5 * u, minor_radius=.32 * u, location=(0, fy - .02, Z(12.5)), rotation=(math.radians(90), 0, 0))
    t = bpy.context.object; t.data.materials.append(mat('5a1e1e', .4)); bpy.ops.object.shade_smooth()
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='DESELECT'); bpy.ops.object.mode_set(mode='OBJECT')
    for v in t.data.vertices: v.select = v.co.y > -.02  # yerel: üst yarı (döndürmeden önce y)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.delete(type='VERT'); bpy.ops.object.mode_set(mode='OBJECT')
    # saç
    if st == 0:  # kısa saç
        o = sph(7.4 * u, (0, .1, Z(9.2)), hair, (1.0, .98, .8))
        sph(7.0 * u, (0, -.05, Z(5.2)), hair, (.95, .9, .35))
    elif st == 1:  # uzun saç (kadın)
        sph(7.3 * u, (0, .12, Z(9.2)), hair, (1.02, 1, .9))
        for sx in (5.6, 18.4): box((3.2 * u, 4 * u, 10 * u), (X(sx), .2, Z(14.5)), .14, hair)
        sph(6.6 * u, (0, -.1, Z(5.6)), hair, (1, .9, .4))
    elif st == 2:  # topuz
        sph(7.4 * u, (0, .1, Z(9.2)), hair, (1.0, .98, .8)); sph(2.7 * u, (0, .15, Z(2.6)), hair)
        sph(7.0 * u, (0, -.05, Z(5.4)), hair, (.96, .9, .38))
    elif pack == 'klasik':  # şapka (güzergâh rengi)
        sph(7.25 * u, (0, .04, Z(8.4)), shd, (1, 1, .78))
        o = sph(5.5 * u, (0, -.55, Z(7.4)), shd, (1, .75, .12)); o.rotation_euler = (math.radians(-12), 0, 0)
        sph(1.0 * u, (0, -.02, Z(2.9)), mat('ffffff', .3))

    # paket aksesuarları
    gold = mat('ffd34d', .25, .8); red = mat('d62f35', .4, .4); brown = mat('7a4a2a', .5, .3); orange = mat('ff8a1a', .4, .5)
    if pack == 'ogrenci':
        box((4.6 * u, 3 * u, 9 * u), (X(12), 2.6 * u + .1, Z(23)), .14, orange)  # sırt çantası
        for sx in (8.2, 15.8): box((1.2 * u, .5 * u, 10 * u), (X(sx), -3.9 * u, Z(22.6)), .04, mat('d96b00', .5))
        sph(7.6 * u, (0, .05, Z(7.6)), orange, (1, 1, .72)); o = sph(5.6 * u, (0, -.6, Z(8.0)), mat('d96b00', .4), (1, .85, .14)); o.rotation_euler = (math.radians(-10), 0, 0)
    elif pack == 'isinsani':
        box((2.2 * u, .6 * u, 7.4 * u), (0, -3.95 * u, Z(22)), .06, mat('e5484d', .4, .3))
        box((5 * u, 2 * u, 4 * u), (X(21.5), -.1, Z(29.5)), .1, brown)
        for sx in (9.5, 14.5):
            bpy.ops.mesh.primitive_torus_add(major_radius=1.7 * u, minor_radius=.34 * u, location=(X(sx), -7.4 * u, Z(10.9)), rotation=(math.radians(90), 0, 0))
            bpy.context.object.data.materials.append(mat('1d2430', .3))
    elif pack == 'taraftar':
        bpy.ops.mesh.primitive_torus_add(major_radius=4.2 * u, minor_radius=1.3 * u, location=(0, 0, Z(17.6)))
        bpy.context.object.scale = (1, .85, .8); bpy.context.object.data.materials.append(mat('ffffff', .5)); bpy.ops.object.shade_smooth()
        box((2.6 * u, 1.2 * u, 7 * u), (X(15.4), -4.2 * u, Z(22.4)), .08, mat('ffffff', .5))
        for z in (21.2, 24.2): box((2.7 * u, 1.3 * u, 1.3 * u), (X(15.4), -4.25 * u, Z(z)), .05, shd)
        for sx in (8.4, 15.6): box((1.6 * u, .3 * u, .9 * u), (X(sx), -6.4 * u, Z(12.6)), .03, shirt)
    elif pack == 'sporcu':
        bpy.ops.mesh.primitive_torus_add(major_radius=7.0 * u, minor_radius=1.2 * u, location=(0, 0, Z(6.9)))
        bpy.context.object.scale = (1, .95, .5); bpy.context.object.data.materials.append(mat('ffffff', .5)); bpy.ops.object.shade_smooth()
        box((5 * u, .6 * u, 5.4 * u), (0, -3.9 * u, Z(22.6)), .1, mat('ffffff', .4))
        box((5.1 * u, .7 * u, 1.2 * u), (0, -3.95 * u, Z(21.4)), .05, shd)
    elif pack == 'turist':
        bpy.ops.mesh.primitive_cylinder_add(radius=9.8 * u, depth=.08, location=(0, 0, Z(5.6)), vertices=48); o = bpy.context.object
        o.data.materials.append(mat('e9c77b', .6)); bpy.ops.object.shade_smooth()
        sph(5.2 * u, (0, 0, Z(5.2)), mat('f2d58e', .6), (1, 1, .8))
        bpy.ops.mesh.primitive_cylinder_add(radius=5.25 * u, depth=1.3 * u, location=(0, 0, Z(5.0)), vertices=48); bpy.context.object.data.materials.append(red)
        box((6.8 * u, 2.6 * u, 4.6 * u), (0, -4.8 * u, Z(23.3)), .1, mat('1d2430', .3, .5))
        bpy.ops.mesh.primitive_cylinder_add(radius=1.6 * u, depth=1.4 * u, location=(0, -6.6 * u, Z(23.3)), rotation=(math.radians(90), 0, 0)); bpy.context.object.data.materials.append(mat('7fb6ff', .05, 1))
    elif pack == 'sef':
        box((10.4 * u, .8 * u, 10.6 * u), (0, -3.85 * u, Z(24.2)), .2, mat('ffffff', .5))
        bpy.ops.mesh.primitive_cylinder_add(radius=5.4 * u, depth=2.6 * u, location=(0, 0, Z(5.6)), vertices=40); bpy.context.object.data.materials.append(mat('ffffff', .5)); bpy.ops.object.shade_smooth()
        for sx, sz in ((8.4, 3.4), (12, 2.9), (15.6, 3.4)): sph(2.7 * u, (X(sx), 0, Z(sz)), mat('ffffff', .5))
    elif pack == 'doktor':  # beyaz önlük gövdeyi sarar, ortadan güzergâh renginde gömlek görünür; boyunda steteskop
        coat = mat('eef2f6', .55, .2)
        box((11.8 * u, 8.0 * u, 13.6 * u), (0, .05, Z(23.8)), .32, coat)
        box((4.2 * u, .6 * u, 9.5 * u), (0, -4.0 * u, Z(21.6)), .12, shirt)
        for sx, r in ((10.2, .35), (13.8, -.35)):
            o = box((1.6 * u, .5 * u, 4 * u), (X(sx), -4.25 * u, Z(19.4)), .08, coat); o.rotation_euler = (0, r, 0)
        box((2.4 * u, .5 * u, 1.8 * u), (X(16.8), -4.15 * u, Z(24.8)), .08, mat('8fc1ff', .4))
        bpy.ops.mesh.primitive_torus_add(major_radius=2.6 * u, minor_radius=.32 * u, location=(0, -2.6 * u, Z(19.6)), rotation=(math.radians(62), 0, 0))
        bpy.context.object.data.materials.append(mat('2d3748', .3)); bpy.ops.object.shade_smooth()
        bpy.ops.mesh.primitive_cylinder_add(radius=.9 * u, depth=.5 * u, location=(X(13.2), -4.5 * u, Z(24.2)), rotation=(math.radians(90), 0, 0)); bpy.context.object.data.materials.append(mat('c9ccd1', .2, .8))
    elif pack == 'itfaiye':  # güzergâh renginde kask, yansıtıcı şeritli ceket
        sph(7.6 * u, (0, .05, Z(7.4)), shirt, (1, 1, .78))
        bpy.ops.mesh.primitive_cylinder_add(radius=9.0 * u, depth=.5 * u, location=(0, .5 * u, Z(8.6)), vertices=48); o = bpy.context.object
        o.scale = (1, 1.15, 1); o.rotation_euler = (math.radians(-4), 0, 0); o.data.materials.append(shirt); bpy.ops.object.shade_smooth()
        box((3.2 * u, .8 * u, 2.6 * u), (0, -7.2 * u, Z(5.6)), .12, gold)
        for z in (21.6, 27.2): box((11.2 * u, 7.6 * u, 1.3 * u), (0, 0, Z(z)), .1, mat('ffe14a', .3, .3))
    elif pack == 'kahraman':
        o = box((12.6 * u, .8 * u, 17 * u), (0, 3.6 * u, Z(26)), .2, red); o.rotation_euler = (math.radians(-6), 0, 0)
        sph(3.0 * u, (0, -3.9 * u, Z(23.5)), gold, (1, .3, 1))
        box((12.6 * u, .5 * u, 2.8 * u), (0, -6.7 * u, Z(10.8)), .12, mat('111111', .3))
        for sx in (9.5, 14.5):
            sph(1.15 * u, (X(sx), -7.1 * u, Z(10.9)), mat('ffffff', .2), (1, .4, .8))
    # ışıklar
    bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, 0)); bpy.context.object.is_shadow_catcher = True
    bpy.ops.object.light_add(type='SUN', location=(0, 0, 10)); s = bpy.context.object; s.data.energy = 2.6; s.data.angle = math.radians(20)
    s.rotation_euler = (math.radians(50), math.radians(-25), math.radians(-20))
    bpy.ops.object.light_add(type='AREA', location=(-3, -6, 6)); a = bpy.context.object; a.data.energy = 300; a.data.size = 5
    a.rotation_euler = (math.radians(55), 0, math.radians(-30))
    bpy.ops.object.light_add(type='AREA', location=(4, 3, 5)); a = bpy.context.object; a.data.energy = 250; a.data.size = 3
    a.rotation_euler = (math.radians(-50), math.radians(30), 0)
    wd = bpy.data.worlds.new('w'); sc.world = wd; wd.use_nodes = True
    bg = wd.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (.85, .9, 1, 1); bg.inputs['Strength'].default_value = .6
    tilt = math.radians(8)
    cz = Z(19)
    bpy.ops.object.camera_add(location=(0, -30 * math.cos(tilt), cz + 30 * math.sin(tilt)), rotation=(math.radians(90) - tilt, 0, 0)); cam = bpy.context.object
    cam.data.type = 'ORTHO'; cam.data.ortho_scale = 38 * u; sc.camera = cam
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; sc.cycles.use_denoising = True; sc.render.film_transparent = True
    sc.render.resolution_x = 24 * 5; sc.render.resolution_y = 38 * 5
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.exposure = -.1
    return sc
for pk in packs:
    for i, (c, d) in enumerate(zip(cols, darks)):
        for st in styles:
            sc = build(c, d, st, pk); sc.render.filepath = f'{outdir}/{pk}_{i}_{st}.png'; bpy.ops.render.render(write_still=True)
