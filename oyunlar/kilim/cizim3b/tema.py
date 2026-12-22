# Atölye görünümleri: g/duvar.webp ve g/sandik.webp'yi üç temaya boyar. Yalnız duvarın mavisi ve sandığın kırmızısı döner; yünler ve ahşap aynı kalır.
import os, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'g')
# duvar: [ton (0-255), doygunluk çarpanı, parlaklık çarpanı]; sandik: ton; gok: camdaki gökyüzü üst ve alt renk
TEMA = {'gunbatimi': ((8, .72, 1.12), 128, ('#ff9a5a', '#ffe08a')), 'zeytin': ((62, .62, .98), 155, ('#8fd4ff', '#eafbff')), 'gece': ((168, .8, .74), 205, ('#141a52', '#3c3f9a'))}
CAM, CERCEVE = (55, 74, 292, 373), (42, 62, 308, 392) # camın ve çerçevenin yeri, 900x1200 duvarda
cita = {'gunbatimi': '#fff1d2', 'zeytin': '#fbf6e2', 'gece': '#cfcbd8'}
rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
def don(i, sec, ton, doy=1, par=1):
    h, s, v = [np.asarray(k, float) for k in i.convert('RGB').convert('HSV').split()]; m = np.asarray(Image.fromarray((sec(h, s, v) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.5)), float)[..., None] / 255
    y = np.stack([np.full_like(h, ton) + ((h - np.median(((h + 128) % 256)[m[..., 0] > .5]) + 256) % 256 - 128) * .35, s * doy, v * par], -1); y[..., 0] %= 256
    y = np.asarray(Image.fromarray(y.clip(0, 255).astype('uint8'), 'HSV').convert('RGB'), float); return Image.fromarray((np.asarray(i.convert('RGB'), float) * (1 - m) + y * m).astype('uint8'))
duvar, sandik = Image.open(f'{G}/duvar.webp').convert('RGB'), Image.open(f'{G}/sandik.webp').convert('RGBA')
Y, X = np.mgrid[:1200, :900]; ic = lambda k: (X > k[0]) & (X < k[2]) & (Y > k[1]) & (Y < k[3])
for ad, ((t, d, p), s, (g0, g1)) in TEMA.items():
    # Yün mavileri duvardan daha mor (ton > 150), duvar 120-150
    w = don(duvar, lambda h, a, v: (h > 112) & (h < 152) & (a > 60) & ~ic(CERCEVE), t, d, p); a = np.asarray(w, float).copy(); 
    cam = Image.new('L', (900, 1200)); ImageDraw.Draw(cam).rounded_rectangle(CAM, 10, fill=255); cam = cam.filter(ImageFilter.GaussianBlur(1)); m = np.asarray(cam, float)[..., None] / 255; f = ((Y - CAM[1]) / (CAM[3] - CAM[1])).clip(0, 1)[..., None]; gok = Image.fromarray((rgb(g0) * (1 - f) + rgb(g1) * f).astype('uint8')); c = ImageDraw.Draw(gok)
    if ad == 'gece':
        z = random.Random(4); [c.ellipse((x, y, x + r, y + r), fill='#fff6d0') for x, y, r in [(z.randint(50, 300), z.randint(60, 380), z.choice((3, 4, 6))) for _ in range(26)]]; ay = Image.new('L', gok.size); k = ImageDraw.Draw(ay); k.ellipse((205, 95, 265, 155), fill=255); k.ellipse((188, 85, 245, 142), fill=0); gok.paste('#ffe9a8', mask=ay.filter(ImageFilter.GaussianBlur(1)))
        a *= np.array([.8, .8, .95]); o = np.exp(-(((X - 700) / 420) ** 2 + ((Y - 330) / 420) ** 2))[..., None]; a += o * np.array([70, 42, 8]) # kandil ışığı
    if ad == 'gunbatimi': c.ellipse((130, 250, 230, 350), fill='#fff3c0')
    c.rectangle((CAM[0], 219, CAM[2], 227), fill=cita[ad]); c.rectangle((169, CAM[1], 177, CAM[3]), fill=cita[ad]) # pencere çıtaları
    a = a * (1 - m) + np.asarray(gok, float) * m; Image.fromarray(a.clip(0, 255).astype('uint8')).save(f'{G}/duvar-{ad}.webp', quality=80, method=6)
    k = don(sandik, lambda h, a, v: ((h > 244) | (h < 7)) & (a > 175) & (v > 120), s, .9, .95); k.putalpha(sandik.getchannel('A')); k.save(f'{G}/sandik-{ad}.webp', quality=88, method=6, alpha_quality=90)
