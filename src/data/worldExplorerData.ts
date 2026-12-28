import { CABINET_CATEGORIES } from './seedData';
import type { CabinetCategory } from '../types';

export type CabinetVisibility = 'publik' | 'privat';
export type CabinetPublishStatus = 'draft' | 'pratinjau' | 'terbit' | 'arsip';
export type CapabilityStatus =
  | 'AKTIF'
  | 'DALAM_PENGEMBANGAN'
  | 'BELUM_TERHUBUNG'
  | 'DINONAKTIFKAN';

export type ExplorerRole =
  | 'Super Admin'
  | 'Admin'
  | 'Editor'
  | 'Moderator'
  | 'Category Manager'
  | 'Creator'
  | 'Contributor'
  | 'User';

export const EXPLORER_ROLES: ExplorerRole[] = [
  'Super Admin',
  'Admin',
  'Editor',
  'Moderator',
  'Category Manager',
  'Creator',
  'Contributor',
  'User',
];

export interface ExplorerCabinet extends CabinetCategory {
  parentCategory: string;
  subcategories: string[];
  language: string;
  visibility: CabinetVisibility;
  manager: string;
  accessScope: string;
  keywords: string[];
  publishStatus: CabinetPublishStatus;
  coverUrl?: string;
  isCustom?: boolean;
  specialTools: { id: string; label: string; desc: string; status: CapabilityStatus }[];
  notice?: string;
}

export interface CapabilityGroupDef {
  id: number;
  slug: string;
  name: string;
  description: string;
}

export const CAPABILITY_GROUPS: CapabilityGroupDef[] = [
  { id: 1, slug: 'discover-center', name: 'Discover Center', description: 'Eksplorasi, kurasi, tren, dan navigasi utama dunia lemari.' },
  { id: 2, slug: 'content-center', name: 'Content Center', description: 'Penyajian artikel, video, audio, galeri, dan klasifikasi subkategori.' },
  { id: 3, slug: 'creator-studio', name: 'Creator Studio', description: 'Pembuatan konten, draf, editor, jadwal rilis, dan manajemen karya.' },
  { id: 4, slug: 'learning-center', name: 'Learning Center', description: 'Panduan, tutorial, kursus, latihan, dan dokumentasi terstruktur.' },
  { id: 5, slug: 'professional-tools', name: 'Professional Tools', description: 'Alat bantu khusus domain lemari untuk produktivitas kreator.' },
  { id: 6, slug: 'community-center', name: 'Community Center', description: 'Diskusi, forum, polling, grup, dan kolaborasi anggota.' },
  { id: 7, slug: 'live-events', name: 'Live & Events', description: 'Siaran langsung, jadwal acara, webinar, dan pendaftaran sesi.' },
  { id: 8, slug: 'marketplace', name: 'Marketplace', description: 'Katalog produk, layanan, lisensi, dan integrasi niaga terverifikasi.' },
  { id: 9, slug: 'collection-library', name: 'Collection & Library', description: 'Bookmark, koleksi tersimpan, daftar baca/tonton, dan arsip.' },
  { id: 10, slug: 'personalization', name: 'Personalization', description: 'Preferensi minat, bahasa, filter tampilan, dan riwayat lokal.' },
  { id: 11, slug: 'analytics', name: 'Analytics', description: 'Metrik konten, performa subkategori, dan ringkasan aktivitas.' },
  { id: 12, slug: 'safety-moderation', name: 'Safety & Moderation', description: 'Pelaporan, label verifikasi, blokir, dan perlindungan komunitas.' },
  { id: 13, slug: 'admin-management', name: 'Admin & Management', description: 'Kontrol lemari, subkategori, hak akses RBAC, dan audit log.' },
  { id: 14, slug: 'integration-center', name: 'Integration Center', description: 'Konektor API, webhook, ekspor data, dan sinkronisasi lintas modul.' },
];

export interface CabinetCapability {
  id: string;
  name: string;
  description: string;
  groupId: number;
  groupName: string;
  categoryId: string;
  accessRole: ExplorerRole;
  status: CapabilityStatus;
  targetPage: string;
  backendNeed: string;
  testCheck: string;
}

export interface CabinetContentItem {
  id: string;
  cabinetId: string;
  subcategory: string;
  type: 'artikel' | 'tutorial' | 'diskusi' | 'koleksi' | 'event' | 'portofolio';
  title: string;
  summary: string;
  authorName: string;
  authorHandle: string;
  createdAt: string;
  language: string;
  likes: number;
  viewsLabel: string;
  verificationLabel?: 'Fakta' | 'Opini' | 'Rumor' | 'Belum Terverifikasi' | 'Resmi';
  comments: { id: string; author: string; text: string; createdAt: string; replyTo?: string }[];
  isUserCreated?: boolean;
}

export interface CabinetPoll {
  id: string;
  cabinetId: string;
  question: string;
  options: { id: string; label: string; votes: number }[];
  votedOptionId?: string;
}

export interface CabinetReportItem {
  id: string;
  cabinetId: string;
  targetTitle: string;
  reason: string;
  reporter: string;
  status: 'Menunggu' | 'Ditinjau' | 'Selesai';
  createdAt: string;
}

export interface ExplorerAuditLog {
  id: string;
  action: string;
  target: string;
  actorRole: ExplorerRole;
  timestamp: string;
}

export const DB_ENTITIES_REGISTRY: { name: string; storageMode: 'Tersimpan Lokal' | 'Belum Terhubung'; purpose: string }[] = [
  { name: 'Cabinets', storageMode: 'Tersimpan Lokal', purpose: 'Registri lemari utama & lemari kustom pengguna' },
  { name: 'Cabinet Categories', storageMode: 'Tersimpan Lokal', purpose: 'Kategori induk & daftar subkategori per lemari' },
  { name: 'Cabinet Features', storageMode: 'Tersimpan Lokal', purpose: 'Registri 700 kapabilitas unik per lemari (14 × 50)' },
  { name: 'Feature Groups', storageMode: 'Tersimpan Lokal', purpose: '14 kelompok kapabilitas standar World Explorer' },
  { name: 'Cabinet Contents', storageMode: 'Tersimpan Lokal', purpose: 'Artikel, tutorial, diskusi, koleksi, event & portofolio' },
  { name: 'Creator Profiles', storageMode: 'Tersimpan Lokal', purpose: 'Daftar kreator terkait & sinkronisasi status ikuti' },
  { name: 'Community', storageMode: 'Tersimpan Lokal', purpose: 'Forum diskusi & polling aktif di tiap lemari' },
  { name: 'Membership', storageMode: 'Belum Terhubung', purpose: 'Keanggotaan berjenjang & izin lintas server' },
  { name: 'Interactions', storageMode: 'Tersimpan Lokal', purpose: 'Like, komentar, balasan & vote polling' },
  { name: 'Saved Collections', storageMode: 'Tersimpan Lokal', purpose: 'Bookmark & koleksi tersimpan per lemari' },
  { name: 'Search History', storageMode: 'Tersimpan Lokal', purpose: 'Riwayat pencarian global & internal lemari' },
  { name: 'Notifications', storageMode: 'Belum Terhubung', purpose: 'Push notification real-time lintas perangkat' },
  { name: 'Reports', storageMode: 'Tersimpan Lokal', purpose: 'Antrean laporan konten & moderasi komunitas' },
  { name: 'Permissions', storageMode: 'Belum Terhubung', purpose: 'Penegakan RBAC 8 peran di backend server' },
  { name: 'Audit Logs', storageMode: 'Tersimpan Lokal', purpose: 'Catatan perubahan lemari, arsip, dan status fitur' },
];

export const CABINET_TEMPLATES: {
  id: string;
  label: string;
  parentCategory: string;
  doorColor: string;
  accentColor: string;
  iconKey: CabinetCategory['iconKey'];
  subcategories: string[];
  description: string;
}[] = [
  {
    id: 'tpl-regional',
    label: 'Komunitas Regional',
    parentCategory: 'Komunitas & Daerah',
    doorColor: '#065f46',
    accentColor: '#34d399',
    iconKey: 'compass',
    subcategories: ['Agenda Lokal', 'Kuliner Daerah', 'Wisata Desa', 'Forum Warga', 'UMKM Sekitar'],
    description: 'Ruang digital untuk komunitas kota, kabupaten, desa, atau daerah pilihan.',
  },
  {
    id: 'tpl-edu',
    label: 'Media & Edukasi',
    parentCategory: 'Pengetahuan & Belajar',
    doorColor: '#1d4ed8',
    accentColor: '#93c5fd',
    iconKey: 'graduation',
    subcategories: ['Artikel', 'Tutorial', 'Video Kelas', 'Latihan Soal', 'Referensi'],
    description: 'Pusat pembelajaran terstruktur untuk sekolah, pelatihan, dan komunitas belajar.',
  },
  {
    id: 'tpl-umkm',
    label: 'Bisnis & Katalog UMKM',
    parentCategory: 'Ekonomi & Niaga',
    doorColor: '#064e3b',
    accentColor: '#6ee7b7',
    iconKey: 'store',
    subcategories: ['Etalase Produk', 'Promo', 'Supplier', 'Tips Usaha', 'Ulasan'],
    description: 'Katalog produk lokal, promosi, dan ruang interaksi pelanggan.',
  },
  {
    id: 'tpl-hobby',
    label: 'Hobi & Kreativitas',
    parentCategory: 'Kreatif & Gaya Hidup',
    doorColor: '#5b21b6',
    accentColor: '#c084fc',
    iconKey: 'camera',
    subcategories: ['Karya', 'Inspirasi', 'Alat & Gear', 'Kompetisi', 'Tanya Jawab'],
    description: 'Lemari komunitas kreatif untuk berbagi karya, portofolio, dan tips.',
  },
  {
    id: 'tpl-tech',
    label: 'Teknologi & Riset',
    parentCategory: 'Sains & Inovasi',
    doorColor: '#1e3a8a',
    accentColor: '#38bdf8',
    iconKey: 'cpu',
    subcategories: ['Eksperimen', 'Dokumentasi', 'Alat Developer', 'Riset', 'Diskusi'],
    description: 'Ruang riset, dokumentasi teknis, dan inovasi kolaboratif.',
  },
];

interface CabinetEnrichment {
  parentCategory: string;
  subcategories: string[];
  keywords: string[];
  specialTools: ExplorerCabinet['specialTools'];
  notice?: string;
}

const ENRICHMENTS: Record<string, CabinetEnrichment> = {
  hiburan: {
    parentCategory: 'Hiburan & Media',
    subcategories: ['Film', 'Serial', 'Drama', 'Komedi', 'Acara TV', 'Reality Show', 'Dokumenter', 'Stand-up', 'Podcast', 'Selebritas', 'Festival', 'Jadwal', 'Ulasan', 'Komunitas Penggemar', 'Watchlist', 'Konten Orisinal', 'Studio Kreator'],
    keywords: ['film', 'drama', 'hiburan', 'komedi', 'podcast', 'festival'],
    specialTools: [
      { id: 'hib-watch', label: 'Daftar Tonton (Watchlist)', desc: 'Simpan film, serial, & acara pilihan ke koleksi lokal.', status: 'AKTIF' },
      { id: 'hib-sched', label: 'Kalender Festival & Rilis', desc: 'Penjadwalan otomatis dari mitra resmi.', status: 'BELUM_TERHUBUNG' },
    ],
    notice: 'Hormati hak distribusi: katalog menampilkan metadata & karya orisinal tanpa tautan ilegal.',
  },
  'berita-viral': {
    parentCategory: 'Informasi & Jurnalistik',
    subcategories: ['Berita Terkini', 'Lokal', 'Nasional', 'Internasional', 'Politik', 'Ekonomi', 'Teknologi', 'Olahraga', 'Hiburan', 'Investigasi', 'Opini Berlabel', 'Pemeriksaan Fakta', 'Sumber', 'Kronologi', 'Video', 'Foto Jurnalistik', 'Breaking News', 'Arsip', 'Diskusi'],
    keywords: ['berita', 'fakta', 'viral', 'kronologi', 'investigasi', 'opini'],
    specialTools: [
      { id: 'ber-label', label: 'Filter Label Fakta vs Opini', desc: 'Pisahkan tegas Fakta, Opini, Rumor, & Belum Terverifikasi.', status: 'AKTIF' },
      { id: 'ber-wire', label: 'Feed API Kantor Berita', desc: 'Sinkronisasi RSS & API mitra resmi.', status: 'BELUM_TERHUBUNG' },
    ],
    notice: 'Transparansi informasi: setiap konten menandai status Fakta, Opini, Rumor, atau Belum Terverifikasi.',
  },
  teknologi: {
    parentCategory: 'Sains & Inovasi',
    subcategories: ['AI', 'Robotika', 'Komputer', 'Smartphone', 'Internet', 'Software', 'Hardware', 'Cloud', 'Keamanan Siber', 'Pemrograman', 'Developer Tools', 'Gadget', 'Review', 'Tutorial', 'Inovasi', 'Startup', 'Laboratorium Digital', 'Dokumentasi', 'Komunitas Developer'],
    keywords: ['ai', 'teknologi', 'coding', 'gadget', 'robotika', 'cloud'],
    specialTools: [
      { id: 'tek-doc', label: 'Indeks Dokumentasi & Tutorial', desc: 'Saring tutorial & catatan teknis per topik.', status: 'AKTIF' },
      { id: 'tek-bench', label: 'Benchmark Perangkat Otomatis', desc: 'Data uji laboratorium perangkat keras eksternal.', status: 'BELUM_TERHUBUNG' },
    ],
  },
  kuliner: {
    parentCategory: 'Gaya Hidup & Budaya',
    subcategories: ['Resep', 'Makanan Tradisional', 'Makanan Internasional', 'Minuman', 'Restoran', 'Street Food', 'Bakery', 'Dessert', 'Kuliner Daerah', 'Teknik Memasak', 'Kelas', 'Chef', 'Review', 'Bahan', 'Meal Planning', 'Manajemen Dapur', 'UMKM Kuliner', 'Komunitas'],
    keywords: ['resep', 'kuliner', 'makanan', 'street food', 'kopi', 'dapur'],
    specialTools: [
      { id: 'kul-plan', label: 'Simpan Resep & Meal Plan', desc: 'Kumpulkan resep favorit ke rak tersimpan lokal.', status: 'AKTIF' },
      { id: 'kul-pos', label: 'Integrasi Kasir & Stok Dapur', desc: 'Koneksi POS restoran eksternal.', status: 'BELUM_TERHUBUNG' },
    ],
  },
  olahraga: {
    parentCategory: 'Gaya Hidup & Kompetisi',
    subcategories: ['Sepak Bola', 'Basket', 'Bulu Tangkis', 'Voli', 'Tenis', 'Atletik', 'Renang', 'Balap', 'Bela Diri', 'E-Sports', 'Jadwal', 'Hasil', 'Profil Atlet', 'Tim', 'Statistik', 'Turnamen', 'Pelatihan', 'Komunitas', 'Video Teknik', 'Berita'],
    keywords: ['olahraga', 'bola', 'badminton', 'turnamen', 'atlet', 'esports'],
    specialTools: [
      { id: 'ola-filter', label: 'Indeks Cabang & Video Teknik', desc: 'Telusuri materi pelatihan & komunitas per cabang.', status: 'AKTIF' },
      { id: 'ola-score', label: 'Skor Langsung Resmi (Live Feed)', desc: 'API federasi olahraga belum terhubung.', status: 'BELUM_TERHUBUNG' },
    ],
    notice: 'Data pertandingan resmi membutuhkan integrasi penyedia skor terpercaya; tidak menampilkan skor fiktif.',
  },
  musik: {
    parentCategory: 'Hiburan & Media',
    subcategories: ['Musik Indonesia', 'Musik Dunia', 'Pop', 'Rock', 'Jazz', 'Klasik', 'Dangdut', 'Tradisional', 'Elektronik', 'Hip-Hop', 'Album', 'Single', 'Artis', 'Band', 'Playlist', 'Radio', 'Podcast', 'Konser', 'Studio', 'Produksi Audio', 'Komunitas'],
    keywords: ['musik', 'lagu', 'band', 'konser', 'playlist', 'dangdut'],
    specialTools: [
      { id: 'mus-play', label: 'Koleksi Playlist Pribadi', desc: 'Simpan daftar lagu & catatan aransemen lokal.', status: 'AKTIF' },
      { id: 'mus-lic', label: 'Katalog Lisensi Audio Eksternal', desc: 'Verifikasi hak siar label musik.', status: 'BELUM_TERHUBUNG' },
    ],
    notice: 'Hormati lisensi musik & hak cipta pencipta; tidak menyediakan pemutar audio bajakan.',
  },
  kartun: {
    parentCategory: 'Hiburan & Media',
    subcategories: ['Kartun Klasik', 'Animasi Modern', 'Anime', 'Animasi Anak', 'Animasi Edukasi', 'Animasi Pendek', 'Film', 'Serial', 'Karakter', 'Studio', 'Kreator', 'Koleksi', 'Subtitle', 'Dubbing', 'Playlist', 'Kids Mode', 'Watchlist', 'Riwayat', 'Komunitas', 'Konten Orisinal'],
    keywords: ['kartun', 'animasi', 'anime', 'kids mode', 'dongeng', 'karakter'],
    specialTools: [
      { id: 'kar-kids', label: 'Filter Ramah Anak (Metadata)', desc: 'Saring koleksi edukasi & animasi keluarga.', status: 'AKTIF' },
      { id: 'kar-dub', label: 'Sinkronisasi Studio Dubbing', desc: 'Integrasi server transkoding multi-audio.', status: 'BELUM_TERHUBUNG' },
    ],
    notice: 'Pisahkan tegas konten berlisensi, milik kreator orisinal, dan metadata katalog.',
  },
  edukasi: {
    parentCategory: 'Pengetahuan & Belajar',
    subcategories: ['Pendidikan Anak', 'Sekolah', 'SMP', 'SMA', 'Perguruan Tinggi', 'Bahasa', 'Matematika', 'Sains', 'Sejarah', 'Geografi', 'Teknologi', 'Bisnis', 'Tutorial', 'Kursus', 'Kelas Online', 'Kuis', 'Ujian', 'Sertifikat', 'Materi', 'Perpustakaan', 'Tutor', 'Komunitas Belajar'],
    keywords: ['edukasi', 'belajar', 'kursus', 'sekolah', 'kuis', 'tutor'],
    specialTools: [
      { id: 'edu-lib', label: 'Perpustakaan & Rangkuman Materi', desc: 'Simpan catatan & materi belajar ke koleksi.', status: 'AKTIF' },
      { id: 'edu-cert', label: 'Verifikasi Sertifikat Eksternal', desc: 'Penerbitan sertifikat resmi terverifikasi.', status: 'BELUM_TERHUBUNG' },
    ],
  },
  otomotif: {
    parentCategory: 'Gaya Hidup & Teknologi',
    subcategories: ['Mobil', 'Motor', 'Kendaraan Listrik', 'Truk', 'Bus', 'Kendaraan Klasik', 'Review', 'Spesifikasi', 'Perawatan', 'Bengkel', 'Suku Cadang', 'Modifikasi', 'Aksesori', 'Keselamatan', 'Komunitas', 'Marketplace', 'Panduan Servis'],
    keywords: ['otomotif', 'mobil', 'motor', 'listrik', 'bengkel', 'modifikasi'],
    specialTools: [
      { id: 'oto-guide', label: 'Panduan Perawatan & Servis', desc: 'Checklist servis berkala tersimpan lokal.', status: 'AKTIF' },
      { id: 'oto-parts', label: 'Cek Stok Suku Cadang Mitra', desc: 'API distributor resmi belum terhubung.', status: 'BELUM_TERHUBUNG' },
    ],
  },
  wisata: {
    parentCategory: 'Gaya Hidup & Budaya',
    subcategories: ['Wisata Indonesia', 'Wisata Internasional', 'Alam', 'Pantai', 'Gunung', 'Budaya', 'Sejarah', 'Kuliner Wisata', 'Hotel', 'Penginapan', 'Destinasi', 'Peta', 'Panduan', 'Itinerary', 'Transportasi', 'Festival', 'Tips', 'Foto/Video Perjalanan', 'Komunitas Traveler'],
    keywords: ['wisata', 'pantai', 'gunung', 'itinerary', 'hotel', 'budaya'],
    specialTools: [
      { id: 'wis-itin', label: 'Catatan Itinerary Perjalanan', desc: 'Susun & simpan daftar destinasi favorit.', status: 'AKTIF' },
      { id: 'wis-book', label: 'Pemesanan Tiket & Hotel', desc: 'Integrasi OTA & reservasi eksternal.', status: 'BELUM_TERHUBUNG' },
    ],
  },
  umkm: {
    parentCategory: 'Ekonomi & Niaga',
    subcategories: ['Toko Online', 'Produk Lokal', 'Etalase', 'Katalog', 'Profil Usaha', 'Promosi', 'Branding', 'Kemasan', 'Pemasaran', 'Pembukuan', 'Stok', 'Pesanan', 'Pelanggan', 'Supplier', 'Pelatihan', 'Informasi Pembiayaan', 'Komunitas', 'Analitik'],
    keywords: ['umkm', 'usaha', 'toko', 'produk lokal', 'branding', 'supplier'],
    specialTools: [
      { id: 'umk-cat', label: 'Katalog Etalase & Profil Usaha', desc: 'Tampilkan & simpan produk UMKM lokal.', status: 'AKTIF' },
      { id: 'umk-pay', label: 'Gateway Pembayaran & Resi', desc: 'Transaksi nyata aktif setelah payment gateway terhubung.', status: 'BELUM_TERHUBUNG' },
    ],
    notice: 'Transaksi nyata hanya aktif bila payment gateway dan pemenuhan pesanan resmi telah terhubung.',
  },
  gaming: {
    parentCategory: 'Hiburan & Kompetisi',
    subcategories: ['Game PC', 'Mobile', 'Konsol', 'Klasik', 'Indie', 'E-Sports', 'Turnamen', 'Profil Gamer', 'Tim', 'Streaming', 'Gameplay', 'Review', 'Walkthrough', 'Panduan', 'Komunitas', 'Berita', 'Kalender Event', 'Achievement', 'Koleksi Game'],
    keywords: ['gaming', 'esports', 'game', 'walkthrough', 'indie', 'turnamen'],
    specialTools: [
      { id: 'gam-col', label: 'Koleksi Game & Panduan', desc: 'Catat game favorit & link panduan komunitas.', status: 'AKTIF' },
      { id: 'gam-api', label: 'Sinkronisasi Achievement API', desc: 'Koneksi akun platform eksternal.', status: 'BELUM_TERHUBUNG' },
    ],
  },
  pertanian: {
    parentCategory: 'Sains & Ekonomi Daerah',
    subcategories: ['Tanaman Pangan', 'Hortikultura', 'Perkebunan', 'Peternakan', 'Perikanan', 'Hidroponik', 'Organik', 'Alat', 'Pupuk', 'Benih', 'Pengendalian Hama', 'Kalender Tanam', 'Cuaca', 'Harga Komoditas', 'Edukasi Petani', 'Marketplace Hasil Tani', 'Komunitas', 'Teknologi Pertanian'],
    keywords: ['pertanian', 'hidroponik', 'tanaman', 'organik', 'pupuk', 'petani'],
    specialTools: [
      { id: 'per-cal', label: 'Panduan Kalender Tanam Lokal', desc: 'Rencanakan jadwal tanam & perawatan manual.', status: 'AKTIF' },
      { id: 'per-wx', label: 'Cuaca & Harga Komoditas Live', desc: 'API BMKG & pasar komoditas belum terhubung.', status: 'BELUM_TERHUBUNG' },
    ],
    notice: 'Data cuaca dan harga komoditas langsung hanya ditampilkan jika API resmi terhubung.',
  },
  fashion: {
    parentCategory: 'Gaya Hidup & Budaya',
    subcategories: ['Pakaian Pria', 'Pakaian Wanita', 'Pakaian Anak', 'Busana Muslim', 'Sepatu', 'Tas', 'Aksesori', 'Desain', 'Tren', 'Fashion Show', 'Desainer', 'Brand Lokal', 'Styling', 'Tutorial', 'Katalog', 'Marketplace', 'Komunitas'],
    keywords: ['fashion', 'busana', 'batik', 'tenun', 'desainer', 'styling'],
    specialTools: [
      { id: 'fas-look', label: 'Rak Inspirasi & Lookbook', desc: 'Simpan referensi gaya & desainer lokal.', status: 'AKTIF' },
      { id: 'fas-shop', label: 'Checkout Mitra Brand Lokal', desc: 'Integrasi inventory & ongkir eksternal.', status: 'BELUM_TERHUBUNG' },
    ],
  },
  kesehatan: {
    parentCategory: 'Pengetahuan & Kesejahteraan',
    subcategories: ['Edukasi Kesehatan', 'Keluarga', 'Gizi', 'Kebugaran', 'Kesehatan Masyarakat', 'Kesehatan Mental', 'Pencegahan Penyakit', 'Informasi Obat', 'Tanya Jawab Edukatif', 'Artikel', 'Video', 'Direktori Layanan', 'Fasilitas Kesehatan', 'Kebiasaan Sehat', 'Keselamatan', 'Referensi Ilmiah'],
    keywords: ['kesehatan', 'gizi', 'kebugaran', 'mental', 'pencegahan', 'faskes'],
    specialTools: [
      { id: 'kes-hab', label: 'Catatan Kebiasaan Sehat', desc: 'Simpan artikel & checklist gaya hidup sehat.', status: 'AKTIF' },
      { id: 'kes-dir', label: 'Direktori Faskes Real-Time', desc: 'Integrasi API layanan kesehatan resmi.', status: 'BELUM_TERHUBUNG' },
    ],
    notice: 'Disclaimer Medis: konten bersifat edukatif, TIDAK menggantikan tenaga medis atau membuat diagnosis otomatis.',
  },
  sains: {
    parentCategory: 'Sains & Inovasi',
    subcategories: ['Fisika', 'Kimia', 'Biologi', 'Astronomi', 'Geologi', 'Matematika', 'Lingkungan', 'Teknologi Penelitian', 'Eksperimen Aman', 'Laboratorium Edukasi', 'Penemuan', 'Peneliti', 'Publikasi', 'Jurnal', 'Dokumentasi', 'Simulasi', 'Komunitas Ilmiah'],
    keywords: ['sains', 'fisika', 'biologi', 'astronomi', 'eksperimen', 'jurnal'],
    specialTools: [
      { id: 'sai-ref', label: 'Arsip Eksperimen & Referensi', desc: 'Kumpulkan panduan eksperimen aman & catatan riset.', status: 'AKTIF' },
      { id: 'sai-doi', label: 'API Jurnal & Publikasi Ilmiah', desc: 'Konektor indeks publikasi eksternal.', status: 'BELUM_TERHUBUNG' },
    ],
  },
  fotografi: {
    parentCategory: 'Kreatif & Gaya Hidup',
    subcategories: ['Fotografi Alam', 'Potret', 'Jalanan', 'Produk', 'Arsitektur', 'Makro', 'Jurnalistik', 'Pernikahan', 'Kamera', 'Lensa', 'Editing', 'Preset', 'Galeri', 'Portofolio', 'Kompetisi', 'Tutorial', 'Komunitas', 'Marketplace Karya'],
    keywords: ['fotografi', 'kamera', 'lensa', 'preset', 'potret', 'portofolio'],
    specialTools: [
      { id: 'fot-port', label: 'Koleksi Portofolio & Preset', desc: 'Simpan inspirasi pencahayaan & komposisi.', status: 'AKTIF' },
      { id: 'fot-lic', label: 'Lisensi & Unduhan Karya Pro', desc: 'Pembayaran & watermark otomatis server.', status: 'BELUM_TERHUBUNG' },
    ],
  },
  bisnis: {
    parentCategory: 'Ekonomi & Niaga',
    subcategories: ['Startup', 'Keuangan Bisnis', 'Manajemen', 'Pemasaran', 'Penjualan', 'Kepemimpinan', 'SDM', 'Investasi Edukatif', 'Ekonomi', 'Kewirausahaan', 'Waralaba', 'Networking', 'Seminar', 'Webinar', 'Dokumen', 'Analitik', 'Komunitas Profesional', 'Direktori Perusahaan'],
    keywords: ['bisnis', 'startup', 'keuangan', 'pemasaran', 'manajemen', 'umkm'],
    specialTools: [
      { id: 'bis-doc', label: 'Rak Strategi & Template Bisnis', desc: 'Simpan dokumen studi kasus & catatan diskusi.', status: 'AKTIF' },
      { id: 'bis-crm', label: 'Sinkronisasi CRM & Webinar', desc: 'Integrasi platform rapat & CRM eksternal.', status: 'BELUM_TERHUBUNG' },
    ],
  },
};

export const INITIAL_EXPLORER_CABINETS: ExplorerCabinet[] = CABINET_CATEGORIES.map((c) => {
  const e = ENRICHMENTS[c.id];
  return {
    ...c,
    parentCategory: e?.parentCategory || 'Umum',
    subcategories: e?.subcategories || [...c.trendingTopics, 'Umum', 'Komunitas', 'Panduan'],
    language: 'Indonesia',
    visibility: 'publik',
    manager: c.featuredCreators[0]?.name || 'Tim Kurasi GENVAR',
    accessScope: 'Semua Pengguna',
    keywords: e?.keywords || [c.id, c.name.toLowerCase()],
    publishStatus: 'terbit',
    isCustom: false,
    specialTools: e?.specialTools || [],
    notice: e?.notice,
  };
});

// 50 unique domain capability blueprints per group × 14 groups = 700 capabilities per cabinet
const GROUP_CAPABILITY_TEMPLATES: Record<number, { prefix: string; verbs: string[]; nouns: string[]; defaultStatus: CapabilityStatus; backend: string }[]> = {
  1: [
    { prefix: 'Jelajahi', verbs: ['Sorotan', 'Rekomendasi', 'Pilihan Editor', 'Tren Harian', 'Indeks'], nouns: ['Utama', 'Populer', 'Terbaru', 'Regional', 'Nasional', 'Global', 'Mingguan', 'Favorit', 'Tematik', 'Cepat'], defaultStatus: 'DALAM_PENGEMBANGAN', backend: 'Cabinet Registry & Index' },
  ],
  2: [
    { prefix: 'Konten', verbs: ['Katalog', 'Daftar', 'Arsip', 'Pratinjau', 'Kurasi'], nouns: ['Artikel', 'Video', 'Audio', 'Galeri Foto', 'Infografis', 'Dokumen', 'Ulasan', 'Ringkasan', 'Seri', 'Topik'], defaultStatus: 'DALAM_PENGEMBANGAN', backend: 'Cabinet Contents' },
  ],
  3: [
    { prefix: 'Studio', verbs: ['Tulis', 'Edit', 'Simpan Draf', 'Pratinjau', 'Kelola'], nouns: ['Artikel Baru', 'Tutorial', 'Portofolio', 'Koleksi', 'Jadwal Rilis', 'Template', 'Tagar', 'Sampul', 'Catatan Kreator', 'Versi'], defaultStatus: 'DALAM_PENGEMBANGAN', backend: 'Media Storage & Creator Studio' },
  ],
  4: [
    { prefix: 'Belajar', verbs: ['Modul', 'Panduan', 'Latihan', 'Ringkasan', 'Checklist'], nouns: ['Pemula', 'Menengah', 'Lanjutan', 'Studi Kasus', 'Istilah', 'Tanya Jawab', 'Praktik', 'Referensi', 'Kuis', 'Kurikulum'], defaultStatus: 'DALAM_PENGEMBANGAN', backend: 'Learning Progress DB' },
  ],
  5: [
    { prefix: 'Alat', verbs: ['Planner', 'Kalkulator', 'Generator', 'Perbandingan', 'Checklist'], nouns: ['Proyek', 'Kualitas', 'Metadata', 'Jadwal', 'Anggaran', 'Referensi', 'Aset', 'Workflow', 'Standar', 'Format'], defaultStatus: 'DALAM_PENGEMBANGAN', backend: 'Domain Tools Service' },
  ],
  6: [
    { prefix: 'Komunitas', verbs: ['Forum', 'Diskusi', 'Polling', 'Kolaborasi', 'Sesi'], nouns: ['Terbuka', 'Tanya Jawab', 'Kreator', 'Lokal', 'Tematik', 'Feedback', 'Review', 'Tantangan', 'Mentor', 'Event'], defaultStatus: 'DALAM_PENGEMBANGAN', backend: 'Community & Interactions' },
  ],
  7: [
    { prefix: 'Acara', verbs: ['Jadwal', 'Pendaftaran', 'Pengingat', 'Arsip', 'Sesi'], nouns: ['Live', 'Webinar', 'Workshop', 'Talkshow', 'Peluncuran', 'Kompetisi', 'Meetup', 'Festival', 'Bedah Karya', 'Q&A'], defaultStatus: 'BELUM_TERHUBUNG', backend: 'Live Streaming & Calendar API' },
  ],
  8: [
    { prefix: 'Niaga', verbs: ['Etalase', 'Katalog', 'Daftar', 'Ulasan', 'Integrasi'], nouns: ['Produk', 'Jasa', 'Lisensi', 'Voucher', 'Supplier', 'Mitra', 'Keranjang', 'Pesanan', 'Pembayaran', 'Pengiriman'], defaultStatus: 'BELUM_TERHUBUNG', backend: 'Payment Gateway & Logistics API' },
  ],
  9: [
    { prefix: 'Pustaka', verbs: ['Bookmark', 'Simpan', 'Kelompokkan', 'Ekspor', 'Kelola'], nouns: ['Favorit', 'Baca Nanti', 'Tonton Nanti', 'Playlist', 'Rak Pribadi', 'Arsip', 'Riwayat', 'Catatan', 'Label', 'Koleksi Bersama'], defaultStatus: 'DALAM_PENGEMBANGAN', backend: 'Saved Collections' },
  ],
  10: [
    { prefix: 'Preferensi', verbs: ['Atur', 'Saring', 'Sesuaikan', 'Prioritaskan', 'Reset'], nouns: ['Minat', 'Bahasa', 'Subkategori', 'Urutan', 'Tampilan Grid', 'Ukuran Teks', 'Notifikasi', 'Aksesibilitas', 'Wilayah', 'Privasi'], defaultStatus: 'DALAM_PENGEMBANGAN', backend: 'User Preferences' },
  ],
  11: [
    { prefix: 'Analitik', verbs: ['Laporan', 'Grafik', 'Tren', 'Perbandingan', 'Ringkasan'], nouns: ['Kunjungan', 'Interaksi', 'Bookmark', 'Subkategori', 'Konten', 'Kreator', 'Pertumbuhan', 'Retensi', 'Pencarian', 'Konversi'], defaultStatus: 'BELUM_TERHUBUNG', backend: 'Analytics Pipeline & Warehouse' },
  ],
  12: [
    { prefix: 'Keamanan', verbs: ['Filter', 'Laporkan', 'Tinjau', 'Blokir', 'Verifikasi'], nouns: ['Spam', 'Hoaks', 'Hak Cipta', 'Privasi', 'Komentar', 'Akun', 'Usia', 'Sumber', 'Kualitas', 'Pedoman'], defaultStatus: 'DALAM_PENGEMBANGAN', backend: 'Moderation Queue & Policy Engine' },
  ],
  13: [
    { prefix: 'Admin', verbs: ['Kelola', 'Audit', 'Ubah Status', 'Atur Izin', 'Arsipkan'], nouns: ['Lemari', 'Subkategori', 'Kapabilitas', 'Konten', 'Kreator', 'Moderator', 'Laporan', 'Pengaturan', 'Template', 'Backup'], defaultStatus: 'DALAM_PENGEMBANGAN', backend: 'Backend RBAC & Audit Logs' },
  ],
  14: [
    { prefix: 'Integrasi', verbs: ['Konektor', 'Sinkronisasi', 'Webhook', 'Impor', 'Ekspor'], nouns: ['API Resmi', 'RSS Feed', 'Cloud Backup', 'SSO Auth', 'Search Engine', 'CDN Media', 'Notifikasi Push', 'Pembayaran', 'Peta GPS', 'Mitra Eksternal'], defaultStatus: 'BELUM_TERHUBUNG', backend: 'External API Gateway' },
  ],
};

// Specific honest AKTIF overrides for capabilities actually implemented inside ExploreTab / WorldExplorerCabinetView
const ACTIVE_FEATURE_INDEXES_BY_GROUP: Record<number, number[]> = {
  1: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  2: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  3: [0, 1, 2, 3, 4],
  4: [0, 1],
  5: [0],
  6: [0, 1, 2, 3, 4, 5, 6],
  9: [0, 1, 2, 3, 4, 5],
  10: [0, 1, 2, 3, 4],
  12: [0, 1, 2],
  13: [0, 1, 2, 3, 4],
};

export function buildCapabilitiesForCabinet(
  cabinet: Pick<ExplorerCabinet, 'id' | 'name' | 'subcategories'>,
  overrides: Record<string, CapabilityStatus> = {}
): CabinetCapability[] {
  const list: CabinetCapability[] = [];
  const subs = cabinet.subcategories.length > 0 ? cabinet.subcategories : [cabinet.name];

  for (const group of CAPABILITY_GROUPS) {
    const tpl = GROUP_CAPABILITY_TEMPLATES[group.id][0];
    const activeIndexes = new Set(ACTIVE_FEATURE_INDEXES_BY_GROUP[group.id] || []);
    let seq = 0;
    for (const verb of tpl.verbs) {
      for (const noun of tpl.nouns) {
        const subRef = subs[seq % subs.length];
        const id = `${cabinet.id}-g${group.id}-c${String(seq + 1).padStart(2, '0')}`;
        const computedStatus: CapabilityStatus =
          overrides[id] ?? (activeIndexes.has(seq) ? 'AKTIF' : tpl.defaultStatus);

        const role: ExplorerRole =
          group.id === 13
            ? 'Admin'
            : group.id === 12
            ? 'Moderator'
            : group.id === 3 || group.id === 5
            ? 'Creator'
            : group.id === 14
            ? 'Super Admin'
            : 'User';

        list.push({
          id,
          name: `${tpl.prefix} ${verb} ${noun}`,
          description: `${verb} ${noun.toLowerCase()} untuk subkategori ${subRef} di dalam lemari ${cabinet.name}.`,
          groupId: group.id,
          groupName: group.name,
          categoryId: cabinet.id,
          accessRole: role,
          status: computedStatus,
          targetPage: `/jelajahi/${cabinet.id}/${group.slug}`,
          backendNeed: tpl.backend,
          testCheck: `Uji alur ${group.name} (${subRef})`,
        });
        seq += 1;
      }
    }
  }
  return list;
}

export function getCapabilityCounts(caps: CabinetCapability[]) {
  const counts = {
    total: caps.length,
    AKTIF: 0,
    DALAM_PENGEMBANGAN: 0,
    BELUM_TERHUBUNG: 0,
    DINONAKTIFKAN: 0,
  };
  for (const c of caps) {
    counts[c.status] += 1;
  }
  return counts;
}

export function paginateItems<T>(items: T[], page: number, pageSize: number) {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  return {
    page: safePage,
    totalPages,
    totalItems: items.length,
    items: items.slice(start, start + pageSize),
  };
}

export function slugifyCabinetId(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `lemari-${Date.now()}`;
}

export function validateNewCabinet(
  input: {
    name: string;
    description: string;
    parentCategory: string;
    subcategories: string[];
  },
  existing: Pick<ExplorerCabinet, 'id' | 'name'>[],
  editingId?: string
): { valid: boolean; error?: string } {
  const cleanName = input.name.trim();
  if (cleanName.length < 2) {
    return { valid: false, error: 'Nama lemari minimal 2 karakter.' };
  }
  if (input.description.trim().length < 8) {
    return { valid: false, error: 'Deskripsi lemari minimal 8 karakter.' };
  }
  if (!input.parentCategory.trim()) {
    return { valid: false, error: 'Kategori induk wajib diisi.' };
  }
  const targetSlug = slugifyCabinetId(cleanName);
  const duplicate = existing.find((c) => {
    if (editingId && c.id === editingId) return false;
    return c.name.trim().toLowerCase() === cleanName.toLowerCase() || c.id === targetSlug;
  });
  if (duplicate) {
    return { valid: false, error: `Lemari "${cleanName}" sudah ada. Gunakan nama berbeda agar tidak duplikat.` };
  }
  return { valid: true };
}

export function buildSeedContentsForCabinet(cab: ExplorerCabinet): CabinetContentItem[] {
  const primarySub = cab.subcategories[0] || cab.name;
  const secondSub = cab.subcategories[1] || primarySub;
  const creator = cab.featuredCreators[0] || { name: cab.manager, handle: '@genvar.world', followers: '1rb' };
  const isNews = cab.id === 'berita-viral';

  return [
    {
      id: `cnt-${cab.id}-1`,
      cabinetId: cab.id,
      subcategory: primarySub,
      type: 'artikel',
      title: cab.trendingTopics[0] || `Panduan Utama ${cab.name}`,
      summary: `${cab.description} Contoh konten katalog lokal terstruktur untuk subkategori ${primarySub}.`,
      authorName: creator.name,
      authorHandle: creator.handle,
      createdAt: 'Baru saja',
      language: cab.language,
      likes: 124,
      viewsLabel: 'Data katalog',
      verificationLabel: isNews ? 'Belum Terverifikasi' : 'Resmi',
      comments: [
        {
          id: `cm-${cab.id}-1`,
          author: 'Kurator GENVAR',
          text: `Selamat datang di dunia ${cab.name}. Gunakan filter subkategori atau buat konten baru.`,
          createdAt: 'Hari ini',
        },
      ],
    },
    {
      id: `cnt-${cab.id}-2`,
      cabinetId: cab.id,
      subcategory: secondSub,
      type: 'tutorial',
      title: cab.trendingTopics[1] || `Mulai Jelajahi ${secondSub}`,
      summary: `Daftar awal & referensi terarah bagi kreator dan penjelajah yang baru membuka lemari ${cab.name}.`,
      authorName: cab.featuredCreators[1]?.name || 'Tim Komunitas',
      authorHandle: cab.featuredCreators[1]?.handle || '@komunitas.gn',
      createdAt: '2 jam lalu',
      language: cab.language,
      likes: 76,
      viewsLabel: 'Data katalog',
      verificationLabel: isNews ? 'Opini' : undefined,
      comments: [],
    },
    {
      id: `cnt-${cab.id}-3`,
      cabinetId: cab.id,
      subcategory: cab.subcategories[2] || primarySub,
      type: 'diskusi',
      title: cab.trendingTopics[2] || `Diskusi Komunitas ${cab.name}`,
      summary: `Ruang tukar pikiran seputar topik unggulan, ide kolaborasi, dan masukan untuk pengembangan lemari ${cab.name}.`,
      authorName: creator.name,
      authorHandle: creator.handle,
      createdAt: '1 hari lalu',
      language: cab.language,
      likes: 51,
      viewsLabel: 'Data katalog',
      verificationLabel: isNews ? 'Fakta' : undefined,
      comments: [],
    },
  ];
}

export function buildSeedPollForCabinet(cab: ExplorerCabinet): CabinetPoll {
  const s1 = cab.subcategories[0] || 'Umum';
  const s2 = cab.subcategories[1] || 'Panduan';
  const s3 = cab.subcategories[2] || 'Komunitas';
  return {
    id: `poll-${cab.id}`,
    cabinetId: cab.id,
    question: `Topik prioritas apa yang paling ingin Anda kembangkan di lemari ${cab.name}?`,
    options: [
      { id: 'opt-1', label: s1, votes: 14 },
      { id: 'opt-2', label: s2, votes: 9 },
      { id: 'opt-3', label: s3, votes: 11 },
    ],
  };
}

// LocalStorage persistence keys strictly isolated to World Explorer
export const WX_STORAGE_KEYS = {
  customCabinets: 'gw_wx_custom_cabinets_v1',
  overrides: 'gw_wx_overrides_v1',
  contents: 'gw_wx_contents_v1',
  saved: 'gw_wx_saved_v1',
  searchHistory: 'gw_wx_search_history_v1',
  polls: 'gw_wx_polls_v1',
  reports: 'gw_wx_reports_v1',
  audit: 'gw_wx_audit_v1',
  capOverrides: 'gw_wx_cap_overrides_v1',
};

export function readJsonStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJsonStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}
