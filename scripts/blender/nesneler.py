# Sandık (kapalı/açık, viewBox 0 0 100 90) ve güçlendiriciler (viewBox 0 0 64 64)
import bpy, sys, math
args = sys.argv[sys.argv.index('--') + 1:]; outdir = args[0]
def lin(hx):
    c = [int(hx[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return [((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c] + [1]
def mat(c, rough=.4, metal=0, coat=0, emit=0):
    m = bpy.data.materials.new('m'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(c); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat
    if emit: b.inputs['Emission Color'].default_value = lin(c); b.inputs['Emission Strength'].default_value = emit
    return m
def box(size, loc, bev, m, rot=(0, 0, 0), seg=5):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.scale = size; bpy.ops.object.transform_apply(scale=True)
    md = o.modifiers.new('b', 'BEVEL'); md.width = min(bev, min(size) / 2 - .001); md.segments = seg; md.limit_method = 'NONE'
    o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
def cyl(r, d, loc, m, rot=(0, 0, 0), bev=.05, verts=48):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d, location=loc, rotation=rot, vertices=verts); o = bpy.context.object
    md = o.modifiers.new('b', 'BEVEL'); md.width = bev; md.segments = 3; md.limit_method = 'ANGLE'
    o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
def sph(r, loc, m, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=32, ring_count=16); o = bpy.context.object; o.scale = scale
    o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
def poly(pts, depth, m, bev, loc=(0, 0, 0)):
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for i, (x, z) in enumerate(pts): sp.points[i].co = (x, z, 0, 1)
    sp.use_cyclic_u = True; cu.extrude = depth; cu.bevel_depth = bev; cu.bevel_resolution = 5; cu.offset = -bev
    o = bpy.data.objects.new('p', cu); bpy.context.collection.objects.link(o); o.rotation_euler = (math.radians(90), 0, 0); o.location = loc
    o.data.materials.append(m); return o
def setup(W, H, cz, name, tilt=18, scale=6):
    sc = bpy.context.scene
    bpy.ops.object.light_add(type='SUN', location=(0, 0, 10)); s = bpy.context.object; s.data.energy = 2.8; s.data.angle = math.radians(22)
    s.rotation_euler = (math.radians(50), math.radians(-25), math.radians(-25))
    bpy.ops.object.light_add(type='AREA', location=(-4, -9, 7)); a = bpy.context.object; a.data.energy = 900; a.data.size = 8
    a.rotation_euler = (math.radians(55), 0, math.radians(-25))
    bpy.ops.object.light_add(type='AREA', location=(5, 6, 6)); a = bpy.context.object; a.data.energy = 500; a.data.size = 4
    a.rotation_euler = (math.radians(-45), math.radians(35), 0)
    wd = bpy.data.worlds.new('w'); sc.world = wd; wd.use_nodes = True
    bg = wd.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (.95, .9, .85, 1); bg.inputs['Strength'].default_value = .6
    t = math.radians(tilt)
    bpy.ops.object.camera_add(location=(0, -30 * math.cos(t), cz + 30 * math.sin(t)), rotation=(math.radians(90) - t, 0, 0)); cam = bpy.context.object
    cam.data.type = 'ORTHO'; cam.data.ortho_scale = max(W, H) / 10; sc.camera = cam
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 64; sc.cycles.use_denoising = True; sc.render.film_transparent = True
    sc.render.resolution_x = W * scale // 2; sc.render.resolution_y = H * scale // 2
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.view_settings.view_transform = 'Standard'
    sc.render.filepath = f'{outdir}/{name}.png'; bpy.ops.render.render(write_still=True)
def new(): bpy.ops.wm.read_factory_settings(use_empty=True)
# ---- sandık: 100x90 birim; X = (sx-50)/10, Z = -(sy-45)/10
def chest(open_):
    new()
    wood = mat('6a2a0c', .5, 0, .4); woodd = mat('4e1f08', .6); gold = mat('ffc61a', .22, 1); dark = mat('2a1206', .8)
    bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, -4.1)); bpy.context.object.is_shadow_catcher = True
    # gövde: y 46..84 → z -0.1 .. -3.9
    box((7.6, 4.2, 3.6), (0, 0, -2.1), .3, wood)
    for z in (-1.3, -2.5): box((7.62, 4.22, .06), (0, 0, z), .02, woodd)
    for x in (-2.45, 2.45): box((.9, 4.35, 3.75), (x, 0, -2.1), .12, gold)
    box((8.0, 4.5, .55), (0, 0, -3.85), .2, gold); box((8.0, 4.5, .5), (0, 0, -.3), .2, gold)
    for x in (-2.45, 2.45):
        for z in (-1.0, -3.2): sph(.16, (x, -2.2, z), mat('fff6c8', .2, 1))
    if not open_:
        o = cyl(2.15, 7.6, (0, 0, -.1), wood, (0, math.radians(90), 0), .2); o.scale = (1, 1, 1)
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='DESELECT'); bpy.ops.object.mode_set(mode='OBJECT')
        for v in o.data.vertices: v.select = v.co.x > .05  # döndürülmüş: yerel x dünya -z
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.delete(type='VERT'); bpy.ops.object.mode_set(mode='OBJECT')
        o.modifiers.new('s', 'SOLIDIFY').thickness = .3
        for x in (-2.45, 2.45):
            g = cyl(2.25, .9, (x, 0, -.1), gold, (0, math.radians(90), 0), .1)
            bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='DESELECT'); bpy.ops.object.mode_set(mode='OBJECT')
            for v in g.data.vertices: v.select = v.co.x > .05
            bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.delete(type='VERT'); bpy.ops.object.mode_set(mode='OBJECT')
            g.modifiers.new('s', 'SOLIDIFY').thickness = .35
        # kilit
        box((1.3, .5, 1.5), (0, -2.3, -.5), .25, gold); cyl(.22, .3, (0, -2.6, -.4), dark, (math.radians(90), 0, 0))
        sph(.42, (0, -2.4, .9), mat('e5484d', .1, 0, 1), (1, .6, 1))
        setup(100, 90, -.5, 'sandik')
    else:
        box((7.2, 3.8, .2), (0, 0, -.35), .05, dark)
        # kapak arkaya açık
        o = cyl(2.15, 7.6, (0, 0, 0), wood, (0, math.radians(90), 0), .2)
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='DESELECT'); bpy.ops.object.mode_set(mode='OBJECT')
        for v in o.data.vertices: v.select = v.co.x > .05
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.delete(type='VERT'); bpy.ops.object.mode_set(mode='OBJECT')
        o.modifiers.new('s', 'SOLIDIFY').thickness = .3
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
        hy, hz, a = 2.1, -.1, math.radians(-135)
        for v in o.data.vertices:
            y, z = v.co.y - hy, v.co.z - hz
            v.co.y = hy + y * math.cos(a) - z * math.sin(a); v.co.z = hz + y * math.sin(a) + z * math.cos(a)
        o.data.materials[0] = mat('6a2a0c', .5, 0, .4)
        # altın yığını
        for i in range(26):
            x = -2.8 + (i * 1.37) % 5.6; y = -1.4 + (i * .73) % 2.6; z = -.2 + (i % 5) * .18 + (1 - abs(x) / 3) * .6
            c = cyl(.42, .1, (x, y, z), gold, (math.radians(70 + (i * 23) % 40), 0, math.radians((i * 47) % 180)), .03)
        for x, z in ((-1, .9), (.6, 1.1), (1.8, .7)): sph(.35, (x, -.6, z), mat(('e5484d', '1f6fe5', '22a447')[int(x + 1) % 3], .05, 0, 1))
        setup(100, 90, .1, 'sandik_acik')
# ---- güçlendiriciler: 64x64; birim 1 = 10 svg
def boost(kind):
    new()
    if kind == 'yer':
        cyl(.3, 2.4, (0, .2, -1.9), mat('9aa6b8', .3, .8))
        box((5.0, .7, 3.9), (0, 0, .8), .6, mat('2f86e8', .25, 0, 1))
        box((4.4, .2, 3.3), (0, -.32, .8), .45, mat('ffffff', .4))
        box((4.0, .2, 2.9), (0, -.38, .8), .4, mat('1f6fe5', .25, 0, 1))
        bpy.ops.object.text_add(location=(-.95, -.5, -.15)); t = bpy.context.object; t.data.body = 'P'; t.data.size = 2.9
        t.data.extrude = .12; t.data.bevel_depth = .04; t.rotation_euler = (math.radians(90), 0, 0); t.data.materials.append(mat('ffffff', .3))
        sph(.85, (1.9, -.55, 1.9), mat('2fae62', .2, 0, 1), (1, .6, 1))
        box((.9, .2, .22), (1.9, -1.05, 1.9), .08, mat('ffffff', .3)); box((.22, .2, .9), (1.9, -1.05, 1.9), .08, mat('ffffff', .3))
        setup(64, 64, 0, 'boost_yer', 10, 8)
    elif kind == 'sure':
        o = cyl(2.45, .9, (0, 0, -.4), mat('ff7a1a', .25, 0, 1), (math.radians(90), 0, 0), .3)
        cyl(1.9, .9, (0, -.15, -.4), mat('fff6e6', .4), (math.radians(90), 0, 0), .1)
        box((1.0, .7, .8), (0, 0, 2.5), .2, mat('e8590c', .3, 0, .8)); cyl(.3, .7, (0, 0, 2.05), mat('9aa6b8', .3, .8))
        b = box((.8, .6, .6), (1.75, 0, 1.85), .15, mat('e8590c', .3)); b.rotation_euler = (0, math.radians(-40), 0)
        for i in range(12):
            a = i * math.pi / 6; r = 1.6
            box((.12, .1, .3 if i % 3 == 0 else .16), (r * math.sin(a), -.62, -.4 + r * math.cos(a)), .03, mat('1d2a44', .5), (0, -a, 0))
        h1 = box((.22, .1, 1.3), (0, -.68, .2), .06, mat('e8590c', .3)); 
        h2 = box((.2, .1, 1.0), (.47, -.7, -.58), .06, mat('1d2a44', .3)); h2.rotation_euler = (0, math.radians(-112), 0)
        sph(.25, (0, -.72, -.4), mat('1d2a44', .3), (1, .6, 1))
        setup(64, 64, 0, 'boost_sure', 10, 8)
    elif kind == 'kalkan':
        pts = [(0, 2.9), (2.4, 2.1), (2.4, .2), (2.0, -1.4), (0, -2.9), (-2.0, -1.4), (-2.4, .2), (-2.4, 2.1)]
        poly(pts, .45, mat('ffc61a', .2, 1), .3)
        pts2 = [(x * .76, z * .76 - .05) for x, z in pts]
        poly(pts2, .4, mat('7a3ff0', .25, 0, 1), .35, (0, -.3, 0))
        st = []
        for i in range(10):
            a = math.pi / 2 + i * math.pi / 5; r = 1.25 if i % 2 == 0 else .52
            st.append((r * math.cos(a), r * math.sin(a) + .05))
        poly(st, .25, mat('ffd84a', .2, 1, 0, .1), .2, (0, -.72, 0))
        setup(64, 64, 0, 'boost_kalkan', 10, 8)
import sys as _s
for job in (args[1].split(',') if len(args) > 1 else ['sandik', 'sandik_acik', 'yer', 'sure', 'kalkan']):
    if job == 'sandik': chest(False)
    elif job == 'sandik_acik': chest(True)
    else: boost(job)
