# Atölye görünümleri: g/sandik.webp'nin kırmızısını üç temaya çevirir; ahşap ve altın aynı kalır. Duvarlar nesne.py'de ayrı ayrı çizilir (ATOLYE).
import os
import numpy as np
from PIL import Image, ImageFilter
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'g')
TEMA = {'gunbatimi': 128, 'zeytin': 155, 'gece': 205} # ton (0-255)
def don(i, sec, ton, doy=1, par=1):
    h, s, v = [np.asarray(k, float) for k in i.convert('RGB').convert('HSV').split()]; m = np.asarray(Image.fromarray((sec(h, s, v) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.5)), float)[..., None] / 255
    y = np.stack([np.full_like(h, ton) + ((h - np.median(((h + 128) % 256)[m[..., 0] > .5]) + 256) % 256 - 128) * .35, s * doy, v * par], -1); y[..., 0] %= 256
    y = np.asarray(Image.fromarray(y.clip(0, 255).astype('uint8'), 'HSV').convert('RGB'), float); return Image.fromarray((np.asarray(i.convert('RGB'), float) * (1 - m) + y * m).astype('uint8'))
sandik = Image.open(f'{G}/sandik.webp').convert('RGBA')
for ad, s in TEMA.items(): k = don(sandik, lambda h, a, v: ((h > 244) | (h < 7)) & (a > 175) & (v > 120), s, .9, .95); k.putalpha(sandik.getchannel('A')); k.save(f'{G}/sandik-{ad}.webp', quality=88, method=6, alpha_quality=90)
