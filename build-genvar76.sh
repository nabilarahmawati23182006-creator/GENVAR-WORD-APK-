#!/usr/bin/env bash
set -euo pipefail

echo "=== Build Otomatis GENVAR76.apk (com.aistudio.genvarworld.vqyphb) ==="

if ! command -v java >/dev/null 2>&1; then
  echo "[GAGAL] Java/JDK 17 belum terpasang. Pasang Android Studio / JDK 17 terlebih dahulu."
  exit 1
fi

npm install --no-audit --no-fund
npm run android:prepare
npm install --no-save --legacy-peer-deps @capacitor/core@6 @capacitor/cli@6 @capacitor/android@6

if [ ! -d "android" ]; then
  npx cap add android
fi

cp android-template/AndroidManifest.xml android/app/src/main/AndroidManifest.xml
sed -i.bak 's/versionCode [0-9]\+/versionCode 1/' android/app/build.gradle 2>/dev/null || true
sed -i.bak 's/versionName "[^"]*"/versionName "1.0.0"/' android/app/build.gradle 2>/dev/null || true
rm -f android/app/build.gradle.bak
for d in android/app/src/main/res/mipmap-*; do
  if [ -d "$d" ]; then
    cp public/pwa-192x192.png "$d/ic_launcher.png" 2>/dev/null || true
    cp public/pwa-192x192.png "$d/ic_launcher_round.png" 2>/dev/null || true
    cp public/pwa-maskable-512x512.png "$d/ic_launcher_foreground.png" 2>/dev/null || true
  fi
done
rm -f android/app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml android/app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml
npx cap sync android

chmod +x android/gradlew
(cd android && ./gradlew assembleDebug --no-daemon)

mkdir -p dist-apk
cp android/app/build/outputs/apk/debug/app-debug.apk dist-apk/GENVAR76.apk

echo ""
echo "[BERHASIL] File APK siap dipasang di Android: dist-apk/GENVAR76.apk"
