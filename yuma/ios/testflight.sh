#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
die() { printf '%s\n' "$1" >&2; exit 1; }
# Default to the Apple record for Yuma. Keep the original explicit form for CI.
case "$#" in
  1) team="HZYW292BTJ"; bundle="com.buyukkol.yuma"; build="$1" ;;
  3) team="$1"; bundle="$2"; build="$3" ;;
  *) die "Kullanım: bash testflight.sh BUILD_NUMBER" ;;
esac
[[ "$team" =~ ^[A-Z0-9]{10}$ ]] || die "Apple Team ID geçersiz."
[[ "$bundle" =~ ^[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+$ ]] || die "Bundle ID geçersiz."
[[ "$build" =~ ^[1-9][0-9]*$ ]] || die "Derleme numarası pozitif bir tam sayı olmalı."
command -v xcodebuild >/dev/null || die "Xcode bulunan bir Mac gerekli."
xcodebuild -version
printf 'Yuma · %s · Derleme %s\n' "$bundle" "$build"
plutil -lint Yuma/Info.plist Yuma/PrivacyInfo.xcprivacy
mkdir -p build
dir="$(mktemp -d "$PWD/build/Yuma-$build.XXXXXX")"
cat > "$dir/ExportOptions.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>method</key><string>app-store-connect</string>
  <key>destination</key><string>upload</string>
  <key>signingStyle</key><string>automatic</string>
  <key>teamID</key><string>$team</string>
  <key>manageAppVersionAndBuildNumber</key><false/>
  <key>uploadSymbols</key><true/>
</dict></plist>
PLIST
plutil -lint "$dir/ExportOptions.plist"
xcodebuild -project Yuma.xcodeproj -scheme Yuma -configuration Release \
  -derivedDataPath "$dir/DerivedData" \
  -destination 'generic/platform=iOS' -archivePath "$dir/Yuma.xcarchive" \
  -allowProvisioningUpdates DEVELOPMENT_TEAM="$team" PRODUCT_BUNDLE_IDENTIFIER="$bundle" \
  CURRENT_PROJECT_VERSION="$build" archive
app="$dir/Yuma.xcarchive/Products/Applications/Yuma.app"
[[ -s "$app/Web/index.html" && -s "$app/Web/bundle.js" && -s "$app/Assets.car" ]] || die "Atölye veya simge paketi eksik."
[[ "$(plutil -extract CFBundleIdentifier raw "$app/Info.plist")" == "$bundle" ]] || die "Uygulama kimliği eşleşmedi."
[[ "$(plutil -extract CFBundleVersion raw "$app/Info.plist")" == "$build" ]] || die "Derleme numarası eşleşmedi."
[[ "$(codesign -dv --verbose=4 "$app" 2>&1 | sed -n 's/^TeamIdentifier=//p')" == "$team" ]] || die "İmzalama ekibi eşleşmedi."
codesign --verify --strict "$app"
xcodebuild -exportArchive -archivePath "$dir/Yuma.xcarchive" -exportPath "$dir/Export" \
  -exportOptionsPlist "$dir/ExportOptions.plist" -allowProvisioningUpdates
echo "Yükleme komutu tamamlandı. İşlenme durumunu App Store Connect > TestFlight bölümünde kontrol et."
