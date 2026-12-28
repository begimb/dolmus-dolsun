import sys, glob, os
from PIL import Image, ImageFilter, ImageChops
src, dst = sys.argv[1], sys.argv[2]; os.makedirs(dst, exist_ok=True)
for f in sorted(glob.glob(src + '/*.png')):
    im = Image.open(f).convert('RGBA'); a = im.getchannel('A')
    solid = a.point(lambda v: 255 if v > 150 else 0)
    px = max(3, round(im.width / 45))  # ~1 svg birimi kalınlık
    ring = solid.filter(ImageFilter.MaxFilter(2 * (px // 2) + 1)).filter(ImageFilter.GaussianBlur(.7))
    ol = Image.new('RGBA', im.size, (20, 24, 33, 0)); ol.putalpha(ring)
    out = Image.alpha_composite(Image.new('RGBA', im.size, (0, 0, 0, 0)), im)
    # konturu gölgenin üstüne, aracın altına koy
    base = Image.alpha_composite(im.copy(), ol) if False else None
    shadow_only = im.copy(); sa = ImageChops.subtract(a, solid).point(lambda v: 0 if v < 26 else min(255, int((v - 26) * 1.15))); shadow_only.putalpha(sa)
    comp = Image.alpha_composite(shadow_only, ol)
    car = im.copy(); car.putalpha(ImageChops.multiply(a, solid.filter(ImageFilter.GaussianBlur(.6)).point(lambda v: min(255, v * 2))))
    comp = Image.alpha_composite(comp, im)
    comp.save(dst + '/' + os.path.basename(f))
