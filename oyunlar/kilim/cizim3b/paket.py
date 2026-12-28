# Çizilen resimleri oyunun kullandığı g/ klasörüne koyar: benzerler tek şeritte, hepsi WebP. Kullanım: python paket.py resim-klasörü
import sys, os
from PIL import Image, ImageFilter
K, C = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'g'); os.makedirs(C, exist_ok=True)
ac = lambda ad: Image.open(f'{K}/{ad}.png').convert('RGBA')
def yaz(i, ad, q=88): i.save(f'{C}/{ad}.webp', quality=q, method=6, alpha_quality=90)
def serit(adlar, w, h, ad, sut=None):
    sut = sut or len(adlar); o = Image.new('RGBA', (w * sut, h * -(-len(adlar) // sut)))
    for i, a in enumerate(adlar): o.paste(ac(a).resize((w, h), Image.LANCZOS), (i % sut * w, i // sut * h))
    yaz(o, ad)
# Dokunmamış gözler: çizimin kabartması kalır, yüzün ortalama rengi tam nesne.py'deki soluk renge çekilir
SOLUK = ['#f6a9b8', '#a9c6fa', '#fff7e6', '#ffee9c', '#a4e2be', '#ffc48e', '#d9b4f3']
def soluk():
    o = Image.new('RGB', (96 * 7, 96))
    for i, h in enumerate(SOLUK):
        k = ac(f's{i + 1}').convert('RGB').resize((96, 96), Image.LANCZOS); b = [sorted(c.crop((8, 8, 88, 88)).getdata())[3200] for c in k.split()]; r = [int(h[j:j + 2], 16) for j in (1, 3, 5)]
        o.paste(Image.merge('RGB', [c.point(lambda v, m=m, q=q: min(255, round(q * (v / m) ** .8))) for c, m, q in zip(k.split(), b, r)]), (i * 96, 0))
    yaz(o, 'soluk', 90)
# Düğmenin iki ucu aynı parlasın: sol yarı sağa yansıtılır
def esle(i): y = i.crop((0, 0, i.width // 2, i.height)); i.paste(y.transpose(Image.FLIP_LEFT_RIGHT), (i.width - i.width // 2, 0)); return i
for r in range(1, 8): serit([f'm{r}{d}' for d in range(9)], 240, 264, f'makara-{r}', 9)  # renk başına bir şerit: oyun yalnız gereken rengi açar
serit([f'i{r}' for r in range(1, 8)], 96, 96, 'ilmek'); serit([f'a{r}' for r in range(1, 8)], 130, 130, 'acik'); soluk(); serit([f'k{r}' for r in range(8)], 192, 112, 'mekik')
for ad, w in [('mkap', 240), ('boncuk', 128), ('tarak', 900), ('tezgah', 1024), ('raf', 1024), ('yuva', 200), ('sandik', 1024), ('kedi-uyur', 330), ('kedi-bak', 260), ('kedi-mutlu', 460), ('kedi-uzgun', 460), ('y1', 200), ('y0', 200), ('kart', 600), ('serit', 900), ('d-yesil', 360), ('d-krem', 360), ('d-mavi', 120)]:
    i = ac(ad)
    if ad in ('d-yesil', 'd-krem'): i = esle(i)
    yaz(i.resize((w, round(i.height * w / i.width)), Image.LANCZOS) if w != i.width else i, ad)
# Dokumacılar: 240 px
for k in ('elif', 'zeynep', 'hasan', 'ayse', 'kemal', 'tekir', 'defne', 'mert', 'nazli', 'efe', 'karabas', 'pamuk', 'bade', 'damla', 'sude', 'tugce', 'hulya', 'ibrahim', 'huseyin', 'can', 'tevfik', 'erden'):
    for i in ('iyi', 'sevinc', 'telas', 'uzgun'): yaz(ac(f'k-{k}-{i}').resize((240, 240), Image.LANCZOS), f'k-{k}-{i}', 86)
# Kedinin hareketleri: kareler yan yana. Ödüller ve güç simgeleri
for k, n, w, h in (('otur', 12, 300, 345), ('pati', 12, 300, 345), ('kos', 8, 280, 231), ('dans', 12, 300, 345)): serit([f'ked-{k}-{i}' for i in range(n)], w, h, f'ked-{k}')
# Kedinin öteki görünümleri: KEDI=<ad> python kedi.py <klasör>/<ad> ile çizilir, g/<ad>-ked-*.webp olur
for g in ('bere', 'cicek', 'tac', 'duman', 'smokin'):
    if not os.path.exists(f'{K}/{g}/ked-dans-11.png'): continue
    for k, n, w, h in (('otur', 12, 300, 345), ('pati', 12, 300, 345), ('kos', 8, 280, 231), ('dans', 12, 300, 345)): serit([f'{g}/ked-{k}-{i}' for i in range(n)], w, h, f'{g}-ked-{k}')
    for ad, w in (('kedi-uyur', 330), ('kedi-bak', 260), ('kedi-mutlu', 460), ('kedi-uzgun', 460)): i = ac(f'{g}/{ad}'); yaz(i.resize((w, round(i.height * w / i.width)), Image.LANCZOS), f'{g}-{ad}')
for a, w in (('sandikk', 380), ('sandika', 380), ('kese', 240), ('hediye', 200), ('akce', 120), ('sure', 120), ('geri', 120), ('rafarti', 120), ('yumak', 120), ('gorev', 200), ('yol', 200), ('ad', 760)):
    i = ac('o-' + a); i = i.crop(i.getbbox()) if a in ('ad', 'sandikk', 'sandika', 'kese', 'hediye') else i; yaz(i.resize((w, round(i.height * w / i.width)), Image.LANCZOS), 'ad' if a == 'ad' else 'o-' + a)
i = ac('k0').resize((192, 112), Image.LANCZOS); yaz(i.crop(i.getbbox()), 'o-mekik')
# Uygulama simgesinin kedisi (uygulama/ikon.mjs kullanır)
if os.path.exists(f'{K}/kedi-simge.png'): ac('kedi-simge').save(f'{C}/../uygulama/simge.webp', quality=92, method=6)
# Atölye duvarları: oyunun gerisinde kalsın diye hafif yumuşatılır
for a in ('duvar', 'duvar-gunbatimi', 'duvar-zeytin', 'duvar-gece'): yaz(ac(a).convert('RGB').filter(ImageFilter.GaussianBlur(1.1)).resize((900, 1200)), a, 80)
print({a: os.path.getsize(f'{C}/{a}') // 1024 for a in sorted(os.listdir(C))}, sum(os.path.getsize(f'{C}/{a}') for a in os.listdir(C)) // 1024, 'KB')
# Atölye eşyaları
for a in ('hali', 'saksi', 'raf', 'lamba', 'pencere', 'semaver', 'sedir', 'cikrik'):
    if os.path.exists(f'{K}/e-{a}.png'): yaz(ac(f'e-{a}').resize((240, 240), Image.LANCZOS), f'e-{a}', 86)
