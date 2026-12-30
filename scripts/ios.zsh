#!/bin/zsh
# MacBook'ta iOS işleri (Nivo/Tokala ile aynı makine kilidi; aynı anda tek derleme, -jobs 4).
#   scripts/ios.zsh sim [level=4&city=istanbul]  → simülatörde derle, kur, aç, ekran görüntüsü (shots/)
#   scripts/ios.zsh testflight                   → yalnız GitHub'daki main'den: arşiv + TestFlight'a yükleme
#   scripts/ios.zsh kilim-sim                    → Kilim: simülatörde derle, ilk iki bölümü kendisi oynasın (shots/kilim/)
#   scripts/ios.zsh kilim-testflight             → Kilim: yalnız GitHub'daki main'den arşiv + TestFlight'a yükleme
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
# npm ci: node_modules yoksa ya da package-lock.json son kurulumdan beri değiştiyse (yeni eklenti sessizce düşmesin).
deps() {
  local ozet=$(shasum -a 256 package-lock.json | cut -d' ' -f1)
  [[ -d node_modules && $(cat node_modules/.kilit-ozet 2>/dev/null) == $ozet ]] && return 0
  npm ci
  print -r -- $ozet > node_modules/.kilit-ozet
}
prepare() {
  deps
  npm test
  npm run build
  # Yalnız ekran görüntüsü için: oyunun kendi URL parametreleriyle (ör. level=4&city=istanbul) o bölümden aç.
  # www/ git'te; iş bitince 'npm run build' temiz hâline döndürür.
  [[ -n ${1:-} ]] && python3 scripts/start_at.py "$1"
  cap sync ios
}

only_main() {
  git fetch -q origin main
  if [[ $(git rev-parse HEAD) != $(git rev-parse origin/main) ]]; then
    echo "SONUÇ: durdu, yalnız GitHub'daki main'in son commit'i yüklenir"; exit 1
  fi
}
# upload <xcodeproj> <DerivedData> <günlük>: arşivle, TestFlight'a yükle, SONUÇ yaz.
upload() {
  rm -rf build/App.xcarchive build/export
  build_lock
  xcodebuild $XCB_JOBS -project "$1" -scheme App -configuration Release -destination 'generic/platform=iOS' \
    -allowProvisioningUpdates $ASC_AUTH -derivedDataPath "$2" -archivePath build/App.xcarchive \
    CURRENT_PROJECT_VERSION=$(TZ=Europe/Istanbul date +%Y%m%d%H%M) archive 2>&1 \
    | grep -E "error:|warning: .*(provision|sign|entitlement)|ARCHIVE (SUCCEEDED|FAILED)"
  build_unlock
  xcodebuild -exportArchive -archivePath build/App.xcarchive -exportOptionsPlist scripts/ExportOptions.plist \
    -exportPath build/export -allowProvisioningUpdates $ASC_AUTH 2>&1 | tee "$3" \
    | grep -E "error|Upload succeeded|EXPORT (SUCCEEDED|FAILED)"
  rm -rf build/App.xcarchive build/export
}
# result <günlük> [not]: not, başarı satırının sonuna eklenir
result() {
  grep -q "EXPORT SUCCEEDED\|Upload succeeded" "$1" && echo "SONUÇ: TestFlight'a yüklendi${2:-}" || { echo "SONUÇ: yükleme başarısız ($1)"; exit 1; }
}
KILIM=oyunlar/kilim/uygulama
KILIM_DD=${KILIM_DD:-$HOME/Library/Developer/Xcode/DerivedData/kilim}
# Kilim kabuğunun web dosyalarını ve eklentilerini hazırlar; "oto" verilirse ilk iki bölümü kendisi oynar (yalnız simülatör).
prepare_kilim() {
  deps
  npm test
  ( cd $KILIM
    deps
    npm run www
    [[ ${1:-} == oto ]] && node deneme/oto.mjs
    cap sync ios )
}

case ${1:-} in
  kilim-sim)
    prepare_kilim oto
    build_lock
    xcodebuild $XCB_JOBS -project $KILIM/ios/App/App.xcodeproj -scheme App -configuration Debug -sdk iphonesimulator \
      -destination 'generic/platform=iOS Simulator' -derivedDataPath "$KILIM_DD" CODE_SIGNING_ALLOWED=NO build 2>&1 \
      | grep -E "error:|BUILD (SUCCEEDED|FAILED)"
    build_unlock
    if $KILIM/deneme/iphone.sh "$KILIM_DD/Build/Products/Debug-iphonesimulator/App.app" shots/kilim; then
      echo "SONUÇ: Kilim simülatörde oynadı → shots/kilim"
    else echo "SONUÇ: Kilim simülatör denemesi başarısız"; exit 1; fi
    ;;
  kilim-testflight)
    only_main
    prepare_kilim
    [[ ! -e $KILIM/ios/App/App/public/oto.js ]] || { echo "SONUÇ: durdu, deneme betiği (oto.js) pakette"; exit 1; }
    upload $KILIM/ios/App/App.xcodeproj "$KILIM_DD" /tmp/kilim-export.log
    # Pakete giren dosyaya bakılır (değişkene değil): canlı bayrak yoksa sonuç bunu açıkça söyler
    REKLAM_NOT=" (TEST REKLAMI, mağazaya gönderme)"; grep -q "DERLEME_CANLI = true" $KILIM/ios/App/App/public/reklam.js && REKLAM_NOT=" (canlı reklam)"
    result /tmp/kilim-export.log "$REKLAM_NOT"
    ;;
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
    only_main
    prepare ""
    upload ios/App/App.xcodeproj "$DD" /tmp/dolmus-export.log
    # DD_ADS_LIVE=1 ile canlı derlendiyse www/native-shim.js'i test hâline döndür (canlı shim depoya girmesin)
    DD_ADS_LIVE=0 npm run shim >/dev/null
    result /tmp/dolmus-export.log
    ;;
  *) echo "kullanım: scripts/ios.zsh sim [level=4&city=istanbul] | testflight | kilim-sim | kilim-testflight"; exit 2 ;;
esac
