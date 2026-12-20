#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
die() { printf '%s\n' "$1" >&2; exit 1; }
[[ $# == 3 ]] || die "Kullanım: bash testflight.sh TEAM_ID BUNDLE_ID BUILD_NUMBER"
team="$1"
bundle="$2"
build="$3"
[[ "$team" =~ ^[A-Z0-9]{10}$ ]] || die "Apple Team ID geçersiz."
[[ "$bundle" =~ ^[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+$ ]] || die "Bundle ID geçersiz."
[[ "$build" =~ ^[1-9][0-9]*$ ]] || die "Derleme numarası pozitif bir tam sayı olmalı."
command -v xcodebuild >/dev/null || die "Xcode bulunan bir Mac gerekli."
xcodebuild -version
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
  -destination 'generic/platform=iOS' -archivePath "$dir/Yuma.xcarchive" \
  -allowProvisioningUpdates DEVELOPMENT_TEAM="$team" PRODUCT_BUNDLE_IDENTIFIER="$bundle" \
  CURRENT_PROJECT_VERSION="$build" archive
app="$dir/Yuma.xcarchive/Products/Applications/Yuma.app"
[[ -s "$app/Web/index.html" && -s "$app/Web/bundle.js" && -s "$app/Assets.car" ]] || die "Atölye veya simge paketi eksik."
[[ "$(plutil -extract CFBundleIdentifier raw "$app/Info.plist")" == "$bundle" ]] || die "Uygulama kimliği eşleşmedi."
xcodebuild -exportArchive -archivePath "$dir/Yuma.xcarchive" -exportPath "$dir/Export" \
  -exportOptionsPlist "$dir/ExportOptions.plist" -allowProvisioningUpdates
echo "Yükleme komutu tamamlandı. İşlenme durumunu App Store Connect > TestFlight bölümünde kontrol et."
