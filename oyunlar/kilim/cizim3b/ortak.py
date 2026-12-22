# Kilim'in 3B çizim atölyesi: ortak ışık, malzeme, kamera. Blender'ın ücretsiz Python paketi (pip install bpy) ile çalışır.
import bpy, math, os, sys
from mathutils import Vector
TAU = math.tau
# [taban, koyu, açık] sRGB. Sıra oyundakiyle aynı: 1 kırmızı, 2 mavi, 3 krem, 4 sarı, 5 yeşil, 6 turuncu, 7 mor
RENK = [None, '#e3122b', '#1f62e6', '#fff0d0', '#ffbe0a', '#12a856', '#ff7a1c', '#a033d6']
def lin(h, a=1):
    h = h.lstrip('#'); f = lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4
    return tuple(f(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)) + (a,)

def sifirla(w, h, genis, bak=(0, 0, 0), egim=16, ornek=48, saydam=True):
    """Boş sahne, ortografik kamera. genis: karede görünen genişlik; egim: yukarıdan bakış açısı"""
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene
    s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = ornek; s.cycles.use_denoising = True; s.cycles.max_bounces = 6
    s.render.resolution_x, s.render.resolution_y = w, h; s.render.film_transparent = saydam; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'
    c = bpy.data.cameras.new('k'); o = bpy.data.objects.new('k', c); s.collection.objects.link(o); s.camera = o; c.type = 'ORTHO'; c.ortho_scale = genis if w >= h else genis * h / w; c.clip_end = 200
    e = math.radians(egim); b = Vector(bak); o.location = b + Vector((0, -math.cos(e), math.sin(e))) * 40; o.rotation_euler = (math.pi / 2 - e, 0, 0)
    d = bpy.data.worlds.new('d'); s.world = d; d.use_nodes = True; n = d.node_tree; bg = n.nodes.get('Background') or n.nodes.new('ShaderNodeBackground')
    # Çevre: üstü sıcak beyaz, altı kızıl kahve; parlak yüzeylerde yumuşak yansıma verir
    t = n.nodes.new('ShaderNodeTexCoord'); a = n.nodes.new('ShaderNodeSeparateXYZ'); r = n.nodes.new('ShaderNodeValToRGB'); n.links.new(t.outputs['Generated'], a.inputs[0]); mp = n.nodes.new('ShaderNodeMapRange'); mp.inputs[1].default_value = -1; n.links.new(a.outputs[2], mp.inputs[0]); n.links.new(mp.outputs[0], r.inputs[0]); n.links.new(r.outputs[0], bg.inputs[0])
    r.color_ramp.elements[0].color = lin('#c08a66'); r.color_ramp.elements[1].color = lin('#fff4e0'); bg.inputs[1].default_value = .75
    return s
def isik(yer, guc, boy, renk='#ffffff', hedef=(0, 0, 0)):
    l = bpy.data.lights.new('i', 'AREA'); l.energy = guc; l.size = boy; l.color = lin(renk)[:3]; o = bpy.data.objects.new('i', l); bpy.context.scene.collection.objects.link(o); o.location = yer; o.rotation_euler = (Vector(hedef) - Vector(yer)).to_track_quat('-Z', 'Y').to_euler(); return o
def isiklar(k=1, olcek=1, m=(0, 0, 0)):
    """Oyun ışığı: sol üstten sıcak ana ışık, sağdan serin dolgu, arkadan parlak kontur"""
    v = lambda *p: tuple(p[i] * olcek + m[i] for i in range(3)); g = k * olcek * olcek
    isik(v(-2.6, -3.6, 4.2), 330 * g, 2.2 * olcek, '#fff2dc', m); isik(v(3.6, -3, .8), 95 * g, 3 * olcek, '#cfe2ff', m); isik(v(2.4, 3.4, 3), 190 * g, 1.6 * olcek, '#fff0c8', m); isik(v(-3.2, 2.6, 1.2), 90 * g, 1.6 * olcek, '#ffd9b0', m)

def mal(ad, renk, puruz=.35, parlak=.5, metal=0, kadife=0, isima=0, alt=0):
    m = bpy.data.materials.new(ad); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = lin(renk); b.inputs['Roughness'].default_value = puruz; b.inputs['Metallic'].default_value = metal; b.inputs['Coat Weight'].default_value = parlak; b.inputs['Coat Roughness'].default_value = .12
    if kadife: b.inputs['Sheen Weight'].default_value = kadife; b.inputs['Sheen Roughness'].default_value = .4
    if alt: b.inputs['Subsurface Weight'].default_value = alt; b.inputs['Subsurface Radius'].default_value = (.12, .06, .04)
    if isima: b.inputs['Emission Color'].default_value = lin(renk); b.inputs['Emission Strength'].default_value = isima
    return m
def dugum(m): return m.node_tree.nodes, m.node_tree.links, m.node_tree.nodes['Principled BSDF']
def kabart(m, yukseklik, guc=.5, mesafe=.02):
    n, l, b = dugum(m); k = n.new('ShaderNodeBump'); k.inputs['Strength'].default_value = guc; k.inputs['Distance'].default_value = mesafe; l.new(yukseklik, k.inputs['Height']); l.new(k.outputs[0], b.inputs['Normal'])
def rampa(m, giris, *r):
    n, l, _ = dugum(m); q = n.new('ShaderNodeValToRGB'); e = q.color_ramp.elements
    while len(e) < len(r): e.new(.5)
    for i, (p, c) in enumerate(r): e[i].position = p; e[i].color = lin(c)
    l.new(giris, q.inputs[0]); return q.outputs[0]
def yun(r, bukum=26, hex_=None):
    """Parlak yün: bükümlü iplik. Eğri nesnelerde UV'nin U'su boy, V'si çevre"""
    m = mal('yun', hex_ or RENK[r], .38, .4, 0, .12, 0, .1); n, l, b = dugum(m); uv = n.new('ShaderNodeTexCoord'); a = n.new('ShaderNodeSeparateXYZ'); l.new(uv.outputs['UV'], a.inputs[0])
    x = n.new('ShaderNodeMath'); x.operation = 'MULTIPLY'; x.inputs[1].default_value = bukum; l.new(a.outputs[0], x.inputs[0]); y = n.new('ShaderNodeMath'); y.operation = 'MULTIPLY_ADD'; y.inputs[1].default_value = 2; l.new(a.outputs[1], y.inputs[0]); l.new(x.outputs[0], y.inputs[2])
    s = n.new('ShaderNodeMath'); s.operation = 'PINGPONG'; s.inputs[1].default_value = .5; l.new(y.outputs[0], s.inputs[0]); kabart(m, s.outputs[0], .55, .022)
    c = Vector(lin(hex_ or RENK[r])[:3]); k = n.new('ShaderNodeValToRGB'); k.color_ramp.elements[0].color = (*[q ** 1.35 * .62 for q in c], 1); k.color_ramp.elements[1].color = (*c, 1); k.color_ramp.elements[1].position = .5; mu = n.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = 2; l.new(s.outputs[0], mu.inputs[0]); l.new(mu.outputs[0], k.inputs[0]); l.new(k.outputs[0], b.inputs['Base Color']); return m
def ahsap(acik='#ffc46b', koyu='#d9822b', olcek=3, eksen=(1, 1, 8), parlak=.55):
    m = mal('ahsap', acik, .32, parlak); n, l, b = dugum(m); t = n.new('ShaderNodeTexCoord'); p = n.new('ShaderNodeMapping'); p.inputs['Scale'].default_value = eksen; l.new(t.outputs['Object'], p.inputs[0]); z = n.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value = olcek; z.inputs['Detail'].default_value = 4; z.inputs['Distortion'].default_value = .6; l.new(p.outputs[0], z.inputs[0]); l.new(rampa(m, z.outputs[0], (.35, koyu), (.62, acik)), b.inputs['Base Color']); kabart(m, z.outputs[0], .12, .02); return m
def altin(puruz=.18, renk='#ffc02e'): m = mal('altin', renk, puruz + .06, .6, .72); b = m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = lin('#ff9a00'); b.inputs['Emission Strength'].default_value = .12; return m

def bag(o, m, yumusak=True):
    if m: o.data.materials.clear(); o.data.materials.append(m)
    if yumusak and o.type == 'MESH':
        for f in o.data.polygons: f.use_smooth = True
    return o
def kutu(boy, yer=(0, 0, 0), m=None, yuv=.1, dilim=6):
    bpy.ops.mesh.primitive_cube_add(location=yer); o = bpy.context.object; o.scale = [b / 2 for b in boy]; bpy.ops.object.transform_apply(location=False, rotation=False); d = o.modifiers.new('b', 'BEVEL'); d.width = min(yuv, min(boy) * .499); d.segments = dilim; d.limit_method = 'NONE'; return bag(o, m)
def silindir(r, h, yer=(0, 0, 0), m=None, yuv=.03, don=(0, 0, 0), kose=72):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=yer, rotation=don, vertices=kose); o = bpy.context.object; d = o.modifiers.new('b', 'BEVEL'); d.width = yuv; d.segments = 5; d.angle_limit = .6; return bag(o, m)
def kure(boy, yer=(0, 0, 0), m=None, don=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=28, location=yer, rotation=don); o = bpy.context.object; o.scale = boy if hasattr(boy, '__len__') else (boy,) * 3; return bag(o, m)
def halka(R, r, yer=(0, 0, 0), m=None, don=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=72, minor_segments=20, location=yer, rotation=don); return bag(bpy.context.object, m)
def ip(nok, r, m=None, kapali=False, incelt=None, derece=3):
    """Noktalardan geçen yuvarlak kesitli ip"""
    c = bpy.data.curves.new('ip', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 6; c.use_fill_caps = True; c.resolution_u = 6; s = c.splines.new('NURBS'); s.points.add(len(nok) - 1)
    for i, p in enumerate(nok): s.points[i].co = (*p, 1); s.points[i].radius = incelt[i] if incelt else 1
    s.order_u = min(derece + 1, len(nok)); s.use_endpoint_u = not kapali; s.use_cyclic_u = kapali; o = bpy.data.objects.new('ip', c); bpy.context.scene.collection.objects.link(o)
    if m: c.materials.append(m)
    return o
def torna(profil, m=None, yer=(0, 0, 0), don=(0, 0, 0), kose=96):
    """(yarıçap, yükseklik) profilini döndürür"""
    v = [(r * math.cos(TAU * k / kose), r * math.sin(TAU * k / kose), z) for r, z in profil for k in range(kose)]; f = [(i * kose + k, i * kose + (k + 1) % kose, (i + 1) * kose + (k + 1) % kose, (i + 1) * kose + k) for i in range(len(profil) - 1) for k in range(kose)]
    d = bpy.data.meshes.new('t'); d.from_pydata(v, [], f); o = bpy.data.objects.new('t', d); bpy.context.scene.collection.objects.link(o); o.location = yer; o.rotation_euler = don; return bag(o, m)
def canlandir(yol, doy=1.22, kon=1.1, koyu=None):
    """Oyun renkleri: doygunluk ve kontrast; koyu verilirse dış kenara ince koyu kontur"""
    from PIL import Image, ImageEnhance, ImageFilter
    i = Image.open(yol).convert('RGBA'); a = i.getchannel('A'); q = ImageEnhance.Contrast(ImageEnhance.Color(i.convert('RGB')).enhance(doy)).enhance(kon); q.putalpha(a)
    if koyu:
        g = max(3, round(i.width * .012) | 1); b = a.filter(ImageFilter.MaxFilter(g)).filter(ImageFilter.GaussianBlur(.8)); z = Image.new('RGBA', i.size, koyu); z.putalpha(b); z.alpha_composite(q); q = z
    q.save(yol)
def cek(yol, doy=1.22, kon=1.1, koyu=None):
    os.makedirs(os.path.dirname(yol), exist_ok=True); bpy.context.scene.render.filepath = yol; bpy.ops.render.render(write_still=True); canlandir(yol, doy, kon, koyu)
