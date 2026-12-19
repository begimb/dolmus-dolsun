"""www/ klasörünü Cloudflare Pages doğrudan yükleme paketi yapar.
Çıktı: base64(gzip( 8 haneli başlık uzunluğu + başlık JSON + ham dosyalar arka arkaya ))."""
import base64, gzip, json, os, sys, blake3, mimetypes
root = sys.argv[1]; out = sys.argv[2]
mimetypes.add_type('application/manifest+json', '.webmanifest')
meta = []; body = b''
for dp, _, fns in os.walk(root):
    for fn in sorted(fns):
        p = os.path.join(dp, fn); rel = '/' + os.path.relpath(p, root).replace(os.sep, '/')
        raw = open(p, 'rb').read(); b64 = base64.b64encode(raw).decode()
        h = blake3.blake3((b64 + os.path.splitext(fn)[1][1:]).encode()).hexdigest()[:32]
        meta.append({'p': rel, 'h': h, 'n': len(raw), 'ct': mimetypes.guess_type(fn)[0] or 'application/octet-stream'})
        body += raw
hj = json.dumps(meta).encode()
blob = base64.b64encode(gzip.compress(b'%08d' % len(hj) + hj + body, 9)).decode()
open(out, 'w').write(blob)
print(len(blob))
