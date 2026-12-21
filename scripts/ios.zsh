#!/bin/zsh
# MacBook'ta iOS işleri (Nivo/Tokala ile aynı makine kilidi; aynı anda tek derleme, -jobs 4).
#   scripts/ios.zsh sim [level=4&city=istanbul]  → simülatörde derle, kur, aç, ekran görüntüsü (shots/)
#   scripts/ios.zsh testflight                   → yalnız GitHub'daki main'den: arşiv + TestFlight'a yükleme
# Her zaman Bash run_in_background ile çalıştır; yalnız SONUÇ: satırını oku.
set -e
set -o pipefail
cd "$(dirname "$0")/.."
ROOT=$PWD
DD=${DOLMUS_DD:-$HOME/Library/Developer/Xcode/DerivedData/dolmus}
if [[ -r $HOME/Diabetes/scripts/build-lock.zsh ]]; then source $HOME/Diabetes/scripts/build-lock.zsh
elif [[ -r $HOME/Documents/glucoai/scripts/build-lock.zsh ]]; then source $HOME/Documents/glucoai/scripts/build-lock.zsh
else
  zmodload zsh/system; XCB_JOBS=(-jobs 4); ASC_AUTH=()
  build_lock() { : >> /tmp/mac-build.lock; zsystem flock -f BUILD_LOCK_FD /tmp/mac-build.lock }
  build_unlock() { zsystem flock -u $BUILD_LOCK_FD }
  pick_sim() { xcrun simctl list devices available | grep -E '^\s+iPhone' | head -1 | grep -oE '[0-9A-F]{8}-[0-9A-F-]{27}' }
fi

# Capacitor CLI Node 24+ ister.
cap() {
  local major=$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)
  if (( major >= 24 )); then npx cap "$@"; else npx -y node@24 node_modules/@capacitor/cli/bin/capacitor "$@"; fi
}
prepare() {
  [[ -d node_modules ]] || npm ci
  npm test
  npm run build
  # Yalnız ekran görüntüsü için: oyunun kendi URL parametreleriyle (ör. level=4&city=istanbul) o bölümden aç.
  # www/ git'te; iş bitince 'npm run build' temiz hâline döndürür.
  [[ -n ${1:-} ]] && python3 scripts/start_at.py "$1"
  cap sync ios
}

case ${1:-} in
  sim)
    export DD_ADS_LIVE=0   # simülatör her zaman test reklamı
    prepare "${2:-}"
    SIMID=$(pick_sim); [[ -n $SIMID ]] || { echo "SONUÇ: simülatör yok"; exit 1; }
    xcrun simctl boot $SIMID 2>/dev/null || true
    build_lock
    xcodebuild $XCB_JOBS -project ios/App/App.xcodeproj -scheme App -configuration Debug \
      -destination "id=$SIMID" -derivedDataPath "$DD" build 2>&1 | grep -E "error:|BUILD (SUCCEEDED|FAILED)"
    build_unlock
    APP=$DD/Build/Products/Debug-iphonesimulator/App.app
    xcrun simctl install $SIMID $APP
    xcrun simctl launch --terminate-running-process $SIMID com.begimb.dolmusdolsun >/dev/null
    sleep ${WAIT:-6}
    mkdir -p shots
    OUT=shots/$(date +%Y%m%d-%H%M%S)${2:+-${2//[&=]/_}}.png
    xcrun simctl io $SIMID screenshot $OUT >/dev/null
    if [[ -n ${2:-} ]]; then npm run build >/dev/null; cap copy ios >/dev/null; fi
    echo "SONUÇ: simülatör tamam ($SIMID) → $OUT"
    ;;
  testflight)
    git fetch -q origin main
    if [[ $(git rev-parse HEAD) != $(git rev-parse origin/main) ]]; then
      echo "SONUÇ: durdu, yalnız GitHub'daki main'in son commit'i yüklenir"; exit 1
    fi
    prepare ""
    rm -rf build/App.xcarchive build/export
    build_lock
    xcodebuild $XCB_JOBS -project ios/App/App.xcodeproj -scheme App -configuration Release -destination 'generic/platform=iOS' \
      -allowProvisioningUpdates $ASC_AUTH -derivedDataPath "$DD" -archivePath build/App.xcarchive \
      CURRENT_PROJECT_VERSION=$(TZ=Europe/Istanbul date +%Y%m%d%H%M) archive 2>&1 \
      | grep -E "error:|warning: .*(provision|sign|entitlement)|ARCHIVE (SUCCEEDED|FAILED)"
    build_unlock
    xcodebuild -exportArchive -archivePath build/App.xcarchive -exportOptionsPlist scripts/ExportOptions.plist \
      -exportPath build/export -allowProvisioningUpdates $ASC_AUTH 2>&1 | tee /tmp/dolmus-export.log \
      | grep -E "error|Upload succeeded|EXPORT (SUCCEEDED|FAILED)"
    rm -rf build/App.xcarchive build/export
    # DD_ADS_LIVE=1 ile canlı derlendiyse www/native-shim.js'i test hâline döndür (canlı shim depoya girmesin)
    DD_ADS_LIVE=0 npm run shim >/dev/null
    grep -q "EXPORT SUCCEEDED\|Upload succeeded" /tmp/dolmus-export.log && echo "SONUÇ: TestFlight'a yüklendi" || { echo "SONUÇ: yükleme başarısız (/tmp/dolmus-export.log)"; exit 1; }
    ;;
  *) echo "kullanım: scripts/ios.zsh sim [level=4&city=istanbul] | testflight"; exit 2 ;;
esac
