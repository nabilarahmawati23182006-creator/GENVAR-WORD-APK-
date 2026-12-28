import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const androidDir = path.resolve(ROOT, 'android');
const outDir = path.resolve(ROOT, 'dist-apk');
const targetApk = path.resolve(outDir, 'GENVAR76.apk');

const isWin = process.platform === 'win32';
const gradlew = path.resolve(androidDir, isWin ? 'gradlew.bat' : 'gradlew');

const hasJava = Boolean(process.env.JAVA_HOME) || checkCommand(isWin ? 'where' : 'which', ['java']);
const hasAndroidSdk = Boolean(process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT);

function checkCommand(cmd, args) {
  try {
    execFileSync(cmd, args, { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

console.log('=== Build Target: dist-apk/GENVAR76.apk (com.aistudio.genvarworld.vqyphb) ===');

if (!fs.existsSync(gradlew) || !hasJava || !hasAndroidSdk) {
  console.log('\nBuild APK biner belum dapat dijalankan di lingkungan ini:');
  console.log(`- Folder android/gradlew : ${fs.existsSync(gradlew) ? 'Ada' : 'Belum dibuat'}`);
  console.log(`- Java / JDK             : ${hasJava ? 'Tersedia' : 'Tidak tersedia'}`);
  console.log(`- Android SDK            : ${hasAndroidSdk ? 'Tersedia' : 'Tidak tersedia'}`);
  console.log('\nGunakan salah satu cara resmi berikut untuk menghasilkan GENVAR76.apk:');
  console.log('  A. Android Studio (Direkomendasikan untuk APK & AAB Google Play):');
  console.log('     Lihat panduan lengkap di docs/ANDROID_BUILD_GENVAR76.md');
  console.log('  B. PWABuilder (Cepat dari URL Publish):');
  console.log('     Masukkan URL Publish GENVAR WORD di https://www.pwabuilder.com dengan');
  console.log('     Package ID: com.aistudio.genvarworld.vqyphb');
  process.exit(0);
}

const mode = process.argv.includes('--release') ? 'assembleRelease' : 'assembleDebug';
console.log(`Menjalankan Gradle task: ${mode}...`);

execFileSync(gradlew, [mode], { cwd: androidDir, stdio: 'inherit' });

const candidates =
  mode === 'assembleRelease'
    ? [
        path.resolve(androidDir, 'app/build/outputs/apk/release/app-release.apk'),
        path.resolve(androidDir, 'app/build/outputs/apk/release/app-release-unsigned.apk'),
      ]
    : [path.resolve(androidDir, 'app/build/outputs/apk/debug/app-debug.apk')];

const found = candidates.find((p) => fs.existsSync(p));
if (!found) {
  console.error('File APK hasil build Gradle tidak ditemukan.');
  process.exit(1);
}

fs.mkdirSync(outDir, { recursive: true });
fs.copyFileSync(found, targetApk);
console.log(`\nBerhasil! APK disalin ke: dist-apk/GENVAR76.apk (dari ${path.relative(ROOT, found)})`);
