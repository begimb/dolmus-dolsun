# Araçta oturan yolcu: yukarıdan, öne eğik bakış (yüz aracın önüne = aşağı). 16x16 birim, merkez kafa
import bpy, sys, math
args = sys.argv[sys.argv.index('--') + 1:]
outdir = args[0]; cols = args[1].split(',')
SKIN = ['f3c9a3', 'e0a77c', 'b97a52', '8d5a3b']; HAIR = ['2b1d14', '5a3622', 'c98d3a', '1a1a1a']
def lin(hx):
    c = [int(hx[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return [((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c] + [1]
def build(col, v):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
    def mat(c, rough=.4, coat=0):
        m = bpy.data.materials.new('m'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value = lin(c); b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = coat; return m
    def sph(r, loc, m, scale=(1, 1, 1)):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=40, ring_count=20); o = bpy.context.object
        o.scale = scale; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
    skin = mat(SKIN[v], .5); hair = mat(HAIR[v], .45, .3); sh = mat(col, .45, .5)
    sph(.62, (0, .15, 0), sh, (1.15, .7, .45))  # omuzlar
    sph(.48, (0, -.05, .5), skin)
    # saç: üstten görünen kısım; v=1,2 uzun/topuz
    sph(.5, (0, .06, .6), hair, (1.02, 1.0, .85))
    if v == 2: sph(.2, (0, .32, .98), hair)
    if v == 1:
        for x in (-.4, .4): sph(.2, (x, .12, .3), hair, (.8, 1, 1.4))
    for x in (-.17, .17):
        sph(.075, (x, -.44, .62), mat('2b1d14', .1, 1), (1, .5, 1.2))
    sph(.07, (0, -.47, .44), mat('8a2b2b', .4), (1.6, .5, .5))
    bpy.ops.object.light_add(type='SUN', location=(0, 0, 10)); s = bpy.context.object; s.data.energy = 3; s.data.angle = math.radians(20)
    s.rotation_euler = (math.radians(25), math.radians(-25), 0)
    wd = bpy.data.worlds.new('w'); sc.world = wd; wd.use_nodes = True
    bg = wd.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (.9, .92, 1, 1); bg.inputs['Strength'].default_value = .7
    tilt = math.radians(38)
    bpy.ops.object.camera_add(location=(0, -20 * math.sin(tilt), .3 + 20 * math.cos(tilt)), rotation=(tilt, 0, 0)); cam = bpy.context.object
    cam.data.type = 'ORTHO'; cam.data.ortho_scale = 1.6; sc.camera = cam
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 32; sc.cycles.use_denoising = True; sc.render.film_transparent = True
    sc.render.resolution_x = 64; sc.render.resolution_y = 64
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.view_settings.view_transform = 'Standard'
    return sc
for i, c in enumerate(cols):
    for v in range(4):
        sc = build(c, v); sc.render.filepath = f'{outdir}/s{i}_{v}.png'; bpy.ops.render.render(write_still=True)
