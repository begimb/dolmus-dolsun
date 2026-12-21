#!/usr/bin/env python3
"""Test ekran görüntülerinden galeri yapar (README.md + küçük JPEG'ler).
Kullanım: python3 scripts/test_gallery.py <indirilen-artifact-klasörü> <çıktı> <commit> <çalışma-bağlantısı>"""
import glob, json, os, sys
from PIL import Image

src, out, sha, run_url = sys.argv[1:5]
os.makedirs(out, exist_ok=True)
groups = [  # (başlık, klasör, sonuç ortam değişkeni)
    ('📱 iPhone simülatörü (gerçek uygulama)', 'ekran-iphone', 'SONUC_IPHONE'),
    ('🤖 Android 14 emülatörü (bilgi amaçlı, 720p)', 'ekran-android-34', 'SONUC_ANDROID'),
    ('🤖 Android 11 emülatörü (gerçek uygulama)', 'ekran-android-30', 'SONUC_ANDROID'),
    ('🧭 Tarayıcı · iPhone Safari (WebKit)', 'ekran-web/iphone', 'SONUC_WEB'),
    ('🧭 Tarayıcı · Android Chrome', 'ekran-web/android', 'SONUC_WEB'),
]
icon = {'success': '✅ geçti', 'failure': '❌ hata', 'cancelled': '⏹ iptal', 'skipped': '⏭ atlandı'}
md = [f'# Dolmuş Dolsun test ekranları\n\nSürüm `{sha[:7]}` · [GitHub Actions çalışması]({run_url})\n',
      '| Ortam | Sonuç | Cihaz | Süre |', '|---|---|---|---|']
body = []
for title, folder, env in groups:
    d = os.path.join(src, folder)
    info = {}
    if os.path.exists(os.path.join(d, 'sonuc.json')):
        info = json.load(open(os.path.join(d, 'sonuc.json')))
    res = icon.get(os.environ.get(env, ''), os.environ.get(env, '?'))
    if info.get('result'):  # cihaz testinin kendi sonucu daha kesin
        res = '✅ geçti' if info['result'] == 'PASS' else '❌ hata'
    md.append(f"| {title} | {res} | {info.get('device', '')} | {str(info.get('seconds', '')) + ' sn' if info else ''} |")
    shots = sorted(glob.glob(os.path.join(d, '*.png')))
    if not shots:
        continue
    slug = folder.replace('/', '-')
    os.makedirs(os.path.join(out, slug), exist_ok=True)
    body.append(f'\n## {title}\n')
    if info.get('result') and info['result'] != 'PASS':
        body.append(f"> **{info['result']}**\n")
    for w in info.get('warnings', []):
        body.append(f"> ⚠️ {w} (altyapı uyarısı, testi düşürmez)\n")
    cells = []
    for p in shots:
        name = os.path.splitext(os.path.basename(p))[0]
        try:
            im = Image.open(p).convert('RGB')
        except Exception:
            cells.append(f'<td align="center">(görüntü bozuk)<br><sub>{name}</sub></td>')
            continue
        im.thumbnail((360, 800))
        rel = f'{slug}/{name}.jpg'
        im.save(os.path.join(out, rel), quality=78)
        cells.append(f'<td align="center"><img src="{rel}" width="180"><br><sub>{name}</sub></td>')
    for i in range(0, len(cells), 4):
        body.append('<table><tr>' + ''.join(cells[i:i + 4]) + '</tr></table>')
open(os.path.join(out, 'README.md'), 'w').write('\n'.join(md + body) + '\n')
print('galeri hazır:', out)
