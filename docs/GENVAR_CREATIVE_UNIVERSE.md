# GENVAR CREATIVE UNIVERSE — Dokumentasi Arsitektur & Tautan Resmi

> **Package Android Resmi (Dipertahankan):** `com.aistudio.genvarworld.vqyphb`  
> **Identitas Brand:** GENVAR WORD / GENVAR WORLD — *ONE WORLD. ONE VISION. UNLIMITED CREATIVITY.*  
> **Status Audit Workspace Saat Ini:** Workspace ini berjalan sebagai aplikasi web **React 19 + TypeScript + Vite 8 + Tailwind CSS 4 + Express** (bukan proyek Gradle/Kotlin Native di dalam container ini). Semua fitur **GENVAR CREATIVE STUDIO** dan **Animasi Feed** dibangun secara nyata menggunakan API Web standar (HTML5 Canvas, MediaRecorder, Web Audio API, `getUserMedia`, Photo/File Picker, `navigator.share`, `navigator.storage.estimate`, dan CSS GPU-accelerated).

---

## 1. Referensi Resmi Android Native (Untuk Build APK/AAB Kotlin + Jetpack Compose)

| Teknologi | Lisensi | Fungsi | Tautan Resmi |
|---|---|---|---|
| **Media3 Transformer** | Apache 2.0 | Transcode, trim, concat, speed & export MP4 hardware-accelerated | https://developer.android.com/media/implement/editing-app |
| **Media3 Effects** | Apache 2.0 | Filter shader GL, overlay teks/stiker, transisi video real-time | https://developer.android.com/media/media3/transformer/transformations |
| **GPUImage (Android)** | Apache 2.0 | Filter foto & beauty GPU real-time | https://github.com/wasabeef/android-gpuimage |
| **ML Kit Selfie Segmentation** | Google ML Kit Terms | Pemisahan latar belakang / blur / ganti background on-device | https://developers.google.com/ml-kit/vision/selfie-segmentation/android |
| **CameraX & Photo Picker** | Apache 2.0 | Kamera depan/belakang, flash, fokus, zoom & pemilih galeri tanpa izin penyimpanan luas | https://developer.android.com/training/data-storage/shared/photo-picker |
| **Coil** | Apache 2.0 | Caching gambar ringan untuk HP spek rendah (Redmi A5) | https://coil-kt.github.io/coil/ |
| **FFmpeg** *(Opsional)* | LGPL v2.1 / GPL v2+ | **Tidak dipasang default** karena risiko ukuran APK (+25–40 MB) dan kewajiban lisensi GPL bila codec x264/x265 diaktifkan | https://ffmpeg.org/ |

---

## 2. Pemetaan Kemampuan Web Aktif vs Membutuhkan Build Native Android

| Modul | Berfungsi Nyata di Web Saat Ini | Membutuhkan Build Native Android / Model Tambahan |
|---|---|---|
| **Video Studio** | Import galeri video, multi-track timeline, split, trim, hapus, duplikasi, kecepatan `0.25x–4x`, crop/rotate/scale, color grading, teks/subtitle, stiker/watermark, volume/fade, undo/redo, autosave draf `localStorage`, export Canvas + `MediaRecorder` (WebM/MP4 sesuai codec browser) | Hardware HEVC/4K 60FPS `Media3 Transformer` & reverse frame-accurate |
| **Photo Studio** | Import foto, crop rasio, rotate/flip, 11 slider penyesuaian (brightness, contrast, saturation, exposure, highlights/shadows, temperature, tint, blur, vignette, opacity), frame/border, teks, stiker, **kuas gambar bebas**, **kolase 2–4 foto**, undo/redo, **export asli JPEG/PNG** | RAW/DNG editing 16-bit |
| **Effects Studio** | Filter warna, efek visual (glow, neon, sparkle, glitch, RGB split, light leak, lens flare, motion blur), kontrol intensitas, **Music Visualizer live Web Audio API** | Face tracking AR 3D, makeup overlay otomatis, & penghapusan background akurat (`ML Kit Selfie Segmentation` / `MediaPipe`) |
| **Music Center** | Import audio lokal dari perangkat, daftar audio bebas hak cipta berlabel lisensi jelas, potong rentang mulai/selesai, volume & fade-in/out, **rekam Voice-Over mikrofon asli**, mixer audio asli vs musik | Deteksi hak cipta otomatis audio fingerprint server-side |
| **Camera Studio** | Kamera depan/belakang asli (`getUserMedia`), timer `0/3/10d`, grid, filter langsung, ambil foto PNG asli & rekam video asli, zoom (bila hardware mendukung), penanganan izin kamera/mikrofon | Lampu flash/torch & kontrol fokus manual di perangkat browser yang tidak mendukung `ImageCapture` |
| **Export & Kualitas** | 480p / 720p / 1080p, cek dukungan codec asli, cek ruang penyimpanan (`navigator.storage.estimate`), progress bar & tombol batal, simpan file ke perangkat, lanjutkan ke alur Publikasi GENVAR WORD (tanpa auto-publish) | Jaminan 4K/60FPS hardware di semua perangkat |
| **Animasi Feed** | Khusus tab **Saran** & **Mengikuti**: transisi tab halus, ripple/bounce avatar, bottom sheet komentar fade+slide, scale+sparkle bookmark simpan & toast, share micro-animation + Web Share Sheet, piringan musik berputar hanya saat play, patuh **Reduce Motion** | Haptic native Android (`VibrationEffect`) |

---

## 3. Audit Lisensi & Keamanan
- Tidak ada dependency GPL/copyleft (FFmpeg GPL tidak dimasukkan).
- Tidak ada API key rahasia tertanam di kode klien atau chat.
- Semua file media yang diimpor pengguna diproses secara lokal di memori perangkat dan dibersihkan dengan `URL.revokeObjectURL` bila tidak dipakai.
- Tidak ada musik berhak cipta tanpa izin yang disertakan secara default.
- Publikasi ke Beranda **tidak pernah** berjalan otomatis tanpa konfirmasi klik pengguna.
