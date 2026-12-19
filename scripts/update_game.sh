#!/usr/bin/env bash
# Kullanım: scripts/update_game.sh <yeni-oyun.html>
# Ham oyunu source/'a koyar, www/index.html'i yeniden üretir ve service worker sürümünü bir artırır.
set -euo pipefail
cd "$(dirname "$0")/.."
# Artifact bazen sayfayı ikinci bir <html> sarmalayıcısıyla verir: yalnız asıl belgeyi al
python3 - "$1" source/game.html <<'PY'
import sys
s = open(sys.argv[1], encoding='utf-8').read()
i = max(s.find('<!DOCTYPE html>'), 0)
j = s.find('</html>', i)
open(sys.argv[2], 'w', encoding='utf-8').write(s[i:j + 7] + '\n')
PY
python3 scripts/inject_pwa.py source/game.html www/index.html
n=$(grep -o "dd-v[0-9]*" www/sw.js | head -1 | tr -dc 0-9)
sed -i.bak "s/dd-v$n/dd-v$((n+1))/" www/sw.js && rm -f www/sw.js.bak
echo "sw sürümü: dd-v$((n+1))"
