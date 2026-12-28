@echo off
setlocal
echo === Build Otomatis GENVAR76.apk (com.aistudio.genvarworld.vqyphb) ===

where java >nul 2>nul
if errorlevel 1 (
  echo [GAGAL] Java/JDK 17 belum terpasang. Pasang Android Studio terlebih dahulu.
  pause
  exit /b 1
)

call npm install --no-audit --no-fund || exit /b 1
call npm run android:prepare || exit /b 1
call npm install --no-save --legacy-peer-deps @capacitor/core@6 @capacitor/cli@6 @capacitor/android@6 || exit /b 1

if not exist "android" (
  call npx cap add android || exit /b 1
)

copy /Y "android-template\AndroidManifest.xml" "android\app\src\main\AndroidManifest.xml" >nul
for /d %%D in (android\app\src\main\res\mipmap-*) do (
  copy /Y "public\pwa-192x192.png" "%%D\ic_launcher.png" >nul 2>nul
  copy /Y "public\pwa-192x192.png" "%%D\ic_launcher_round.png" >nul 2>nul
  copy /Y "public\pwa-maskable-512x512.png" "%%D\ic_launcher_foreground.png" >nul 2>nul
)
if exist "android\app\src\main\res\mipmap-anydpi-v26\ic_launcher.xml" del /Q "android\app\src\main\res\mipmap-anydpi-v26\ic_launcher.xml"
if exist "android\app\src\main\res\mipmap-anydpi-v26\ic_launcher_round.xml" del /Q "android\app\src\main\res\mipmap-anydpi-v26\ic_launcher_round.xml"
call npx cap sync android || exit /b 1

pushd android
call gradlew.bat assembleDebug --no-daemon || (popd & exit /b 1)
popd

if not exist "dist-apk" mkdir "dist-apk"
copy /Y "android\app\build\outputs\apk\debug\app-debug.apk" "dist-apk\GENVAR76.apk" >nul

echo.
echo [BERHASIL] File APK siap dipasang di Android: dist-apk\GENVAR76.apk
pause
