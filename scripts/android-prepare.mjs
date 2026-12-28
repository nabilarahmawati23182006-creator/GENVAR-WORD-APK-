import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const distDir = path.resolve(ROOT, 'dist');
const manifestPath = path.resolve(ROOT, 'public', 'manifest.json');
const swPath = path.resolve(ROOT, 'public', 'sw.js');
const androidDir = path.resolve(ROOT, 'android');
const templateManifest = path.resolve(ROOT, 'android-template', 'AndroidManifest.xml');

console.log('=== GENVAR WORD — Persiapan Wrapper Android (GENVAR76.apk) ===');
console.log('Package ID : com.aistudio.genvarworld.vqyphb');
console.log('Nama App   : GENVAR WORD (Short: GENVAR76)');
console.log('Tema       : Emerald (#059669) & Putih (#FFFFFF)');

const checks = [
  ['Build Web (dist/index.html)', fs.existsSync(path.join(distDir, 'index.html'))],
  ['PWA Manifest (public/manifest.json)', fs.existsSync(manifestPath)],
  ['Service Worker (public/sw.js)', fs.existsSync(swPath)],
  ['Offline Page (dist/offline.html)', fs.existsSync(path.join(distDir, 'offline.html'))],
  ['Icon 192 (dist/pwa-192x192.png)', fs.existsSync(path.join(distDir, 'pwa-192x192.png'))],
  ['Icon 512 (dist/pwa-512x512.png)', fs.existsSync(path.join(distDir, 'pwa-512x512.png'))],
  ['Icon Maskable (dist/pwa-maskable-512x512.png)', fs.existsSync(path.join(distDir, 'pwa-maskable-512x512.png'))],
  ['Template AndroidManifest.xml', fs.existsSync(templateManifest)],
  ['Kebijakan Privasi (dist/privacy.html)', fs.existsSync(path.join(distDir, 'privacy.html'))],
  ['Syarat & Ketentuan (dist/terms.html)', fs.existsSync(path.join(distDir, 'terms.html'))],
];

let missing = 0;
for (const [label, ok] of checks) {
  console.log(`${ok ? '[OK]' : '[BELUM]'} ${label}`);
  if (!ok) missing += 1;
}

if (missing > 0) {
  console.error(`\nMasih ada ${missing} komponen yang belum siap. Jalankan "npm run build" terlebih dahulu.`);
  process.exit(1);
}

if (fs.existsSync(androidDir)) {
  console.log('\nFolder android/ terdeteksi. Jalankan "npx cap sync android" di mesin lokal untuk menyalin dist/ terbaru.');
} else {
  console.log('\nFolder android/ belum dibuat di mesin ini (wajar pada lingkungan cloud tanpa Android SDK).');
  console.log('Langkah berikutnya di komputer lokal dengan Node.js + Android Studio:');
  console.log('  1. npm install @capacitor/core @capacitor/cli @capacitor/android');
  console.log('  2. npx cap add android');
  console.log('  3. Salin android-template/AndroidManifest.xml ke android/app/src/main/AndroidManifest.xml');
  console.log('  4. npx cap sync android');
  console.log('  5. npm run android:build-apk   (atau Build APK di Android Studio -> GENVAR76.apk)');
}

console.log('\nPersiapan selesai: paket web & konfigurasi wrapper GENVAR76 siap digunakan.');
