#!/usr/bin/env bash
# Kullanım: scripts/update_game.sh <yeni-oyun.html>
# Ham oyunu source/'a koyar, www/index.html'i yeniden üretir ve service worker sürümünü bir artırır.
set -euo pipefail
cd "$(dirname "$0")/.."
cp "$1" source/game.html
python3 scripts/inject_pwa.py source/game.html www/index.html
n=$(grep -o "dd-v[0-9]*" www/sw.js | head -1 | tr -dc 0-9)
sed -i.bak "s/dd-v$n/dd-v$((n+1))/" www/sw.js && rm -f www/sw.js.bak
echo "sw sürümü: dd-v$((n+1))"
