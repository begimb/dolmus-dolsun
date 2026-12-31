#!/bin/bash
# iPhone simülatöründe uygulamayı açar; www/oto.js ilk iki bölümü kendisi oynar (dokunuş simüle edilemediği için), sonra kapatıp açar.
# Kullanım: deneme/iphone.sh App.app çıktı-klasörü
set -euo pipefail
ID=com.begimb.kilim; mkdir -p "$2"
UDID=$(xcrun simctl list devices available -j | python3 -c "
import json,sys
d=json.load(sys.stdin)['devices']
ios=sorted((k for k in d if 'iOS' in k and any(x['name'].startswith('iPhone') for x in d[k])), key=lambda k:[int(x) for x in k.split('iOS-')[1].split('-')])
print(next(x['udid'] for x in d[ios[-1]] if x['name'].startswith('iPhone')))")
xcrun simctl boot "$UDID" || true; xcrun simctl bootstatus "$UDID" -b
xcrun simctl uninstall "$UDID" $ID || true # eski kayıt kalırsa deneme hiç oynamadan geçer
xcrun simctl install "$UDID" "$1"
cek() { xcrun simctl io "$UDID" screenshot "$2/$1.png"; }
# Açılışın ilk saniyeleri (açılış resmi görünüyor mu): launch ile aynı anda art arda kareler
kareler() { for i in 0 1 2 3 4 5 6 7 8 9; do xcrun simctl io "$UDID" screenshot --type=jpeg "$2/$1-$i.jpg" >/dev/null 2>&1; done; }
durum() { python3 - "$(xcrun simctl get_app_container "$UDID" $ID data)" <<'P'
import plistlib,sys,json
p=plistlib.load(open(sys.argv[1]+'/Library/Preferences/com.begimb.kilim.plist','rb')); v=[v for k,v in p.items() if k.endswith('kilim1')]
print(json.loads(v[0])['b'] if v else 0)
P
}
kareler 0-ilk "$2" & xcrun simctl launch "$UDID" $ID; wait $!; sleep 5; cek 1-acilis "$2"; sleep 8; cek 2-oyun "$2"
for i in $(seq 1 60); do [ "$(durum 2>/dev/null || echo 0)" = 2 ] && break; sleep 2; done; sleep 1; cek 3-bitti "$2"
for i in $(seq 1 60); do [ "$(durum 2>/dev/null || echo 0)" = 3 ] && break; sleep 2; done; sleep 5
xcrun simctl terminate "$UDID" $ID; sleep 1; kareler 4-yeniden "$2" & xcrun simctl launch "$UDID" $ID; wait $!; sleep 5; cek 4-yeniden "$2"
test "$(durum)" = 3 && xcrun simctl spawn "$UDID" launchctl list | grep $ID && echo "iPhone denemesi tamam"
