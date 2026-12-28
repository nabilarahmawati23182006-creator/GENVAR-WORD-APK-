# Panduan Build GENVAR76.apk & Google Play AAB

Dokumen ini menjelaskan langkah resmi untuk membungkus **GENVAR WORD** menjadi **GENVAR76.apk** (uji/instalasi langsung Android, termasuk **Redmi A5**) dan **.aab** (rilis Google Play Store).

- **Nama Aplikasi**: `GENVAR WORD`
- **Nama Pendek**: `GENVAR76`
- **Target APK**: `GENVAR76.apk`
- **Package ID Wajib**: `com.aistudio.genvarworld.vqyphb`
- **Tema Utama**: Hijau Emerald (`#059669`) & Putih (`#FFFFFF`)

> **Catatan Penting**: Server build cloud ini tidak memiliki Java/JDK, Android SDK, atau Gradle, sehingga file biner `GENVAR76.apk` dan `.aab` tidak dibuat otomatis di server cloud. Seluruh file web, PWA manifest, Service Worker, ikon PNG (192/512/maskable/Apple Touch), halaman offline, kebijakan privasi, syarat ketentuan, dan template Capacitor Android sudah siap 100%.

---

## Opsi A — Android Studio + Capacitor (Direkomendasikan untuk APK & AAB)

### Prasyarat Lokal
- Node.js 20+
- Android Studio terbaru (termasuk JDK 17+ & Android SDK API 34/35)

### Langkah
1. Ekspor/unduh proyek ini ke komputer lokal Anda.
2. Pasang dependensi web & siapkan folder `dist/`:
   ```bash
   npm install
   npm run android:prepare
   ```
3. Pasang paket Capacitor Android (hanya perlu sekali):
   ```bash
   npm install @capacitor/core @capacitor/cli @capacitor/android
   npx cap add android
   ```
4. Salin izin & pengaturan manifest aman:
   - Salin `android-template/AndroidManifest.xml` ke `android/app/src/main/AndroidManifest.xml`.
   - Atur `versionCode 1` dan `versionName "1.0.0"` di `android/app/build.gradle`.
   - Pastikan `applicationId "com.aistudio.genvarworld.vqyphb"` tetap tidak berubah.
5. Sinkronkan hasil build web ke proyek Android:
   ```bash
   npx cap sync android
   ```
6. Bangun APK target `GENVAR76.apk`:
   - Debug / uji cepat:
     ```bash
     npm run android:build-apk
     ```
   - Release bertanda tangan (wajib untuk distribusi publik):
     1. Buka folder `android/` di Android Studio (`npx cap open android`).
     2. Pilih **Build → Generate Signed Bundle / APK...**
     3. Buat atau pilih **Keystore** resmi milik PT GENVAR WORD (simpan password di tempat aman, jangan dimasukkan ke Git!).
     4. Pilih **APK** (ganti nama output menjadi `GENVAR76.apk`) atau **Android App Bundle (`.aab`)** untuk unggah ke Google Play Console.

### Catatan Backend API untuk APK Standalone
Karena APK Capacitor memuat aset web dari `dist/` secara lokal (`https://localhost`), arahkan panggilan `/api/*` dan `/ws/chat` ke server backend HTTPS resmi milik PT GENVAR WORD (misalnya URL server Cloud Run produksi yang sudah aktif) atau gunakan **Opsi B (TWA / PWABuilder)** di bawah agar `/api/*` otomatis satu origin.

---

## Opsi B — PWABuilder / TWA (Paling Cepat & Ringan untuk Redmi A5)

1. Publikasikan (**Publish**) aplikasi GENVAR WORD agar memiliki URL HTTPS produksi aktif.
2. Pastikan URL tersebut bisa mengakses `/manifest.json`, `/sw.js`, `/offline.html`, `/privacy.html`, dan `/terms.html`.
3. Buka [https://www.pwabuilder.com](https://www.pwabuilder.com) dan masukkan URL Publish GENVAR WORD.
4. Pilih **Package for stores → Android → Generate Package** dengan pengaturan:
   - **Package ID**: `com.aistudio.genvarworld.vqyphb`
   - **App Name**: `GENVAR WORD`
   - **Short Name**: `GENVAR76`
   - **Theme Color**: `#059669`
   - **Background Color**: `#FFFFFF`
   - **Signing Key**: Buat keystore baru atau pakai keystore PT GENVAR WORD.
5. Unduh paket `.apk` (ganti nama menjadi `GENVAR76.apk` untuk pengujian lokal) dan `.aab` untuk Google Play Console.

---

## Checklist Sebelum Meluncurkan dengan Uang Sungguhan
1. Konfigurasikan autentikasi pengguna berbasis sesi server (misalnya Firebase Authentication) agar setiap mutasi profil/dompet terverifikasi secara kriptografis.
2. Isi variabel environment **di server** (bukan di kode klien/APK):
   - `GEMINI_API_KEY` (AI Co-Pilot & Vision)
   - `LIVEKIT_*` / `AGORA_*` / `MUX_*` (Live Streaming)
   - `MIDTRANS_SERVER_KEY`, `MIDTRANS_CLIENT_KEY`, `MIDTRANS_IS_PRODUCTION="true"` atau `XENDIT_SECRET_KEY`, `XENDIT_WEBHOOK_TOKEN` (Pembayaran resmi dengan verifikasi tanda tangan webhook)
   - `PIXABAY_API_KEY` / `PEXELS_API_KEY` (Opsional untuk sumber video tambahan di GENVAR Cinema)
3. Jalankan pencadangan rutin database dengan:
   ```bash
   npm run backup:data
   ```
4. Pantau kesehatan server melalui endpoint `/api/health`.
5. Cantumkan URL halaman legal publik di Google Play Console:
   - Kebijakan Privasi: `<URL_PUBLISH>/privacy.html`
   - Syarat & Ketentuan: `<URL_PUBLISH>/terms.html`
