export const VIDEO_29_CATEGORIES: string[] = [
  'Semua',
  'Untuk Anda',
  'Diviralkan',
  'Terbaru',
  'Musik',
  'Game',
  'Pendidikan',
  'Teknologi',
  'Berita',
  'Dokumenter',
  'Film',
  'Hiburan',
  'Olahraga',
  'Pertanian',
  'Bisnis',
  'Kuliner',
  'Otomotif',
  'Perjalanan',
  'Kesehatan dan kebugaran',
  'Sains',
  'Sejarah',
  'Agama dan budaya',
  'Kartun',
  'Animasi',
  'Podcast',
  'Tutorial',
  'Kreativitas',
  'Komunitas',
  'Lainnya',
];

export const CREATOR_16_MENUS: string[] = [
  '1. Dashboard',
  '2. Konten',
  '3. Upload Video',
  '4. Live Control',
  '5. Analytics',
  '6. Komentar',
  '7. Playlist',
  '8. Subtitle',
  '9. Monetisasi',
  '10. Hak Cipta',
  '11. Pengaturan Channel',
  '12. Branding Channel',
  '13. Pengelolaan Audiens',
  '14. Kolaborasi',
  '15. Pengaturan Privasi',
  '16. Pusat Bantuan',
];

export const ADMIN_25_MENUS: string[] = [
  '1. Dashboard',
  '2. Pengguna',
  '3. Kreator',
  '4. Channel',
  '5. Video',
  '6. Kategori',
  '7. Komentar',
  '8. Playlist',
  '9. Laporan pengguna',
  '10. Moderasi',
  '11. Hak cipta',
  '12. Monetisasi',
  '13. Transaksi',
  '14. Iklan',
  '15. Statistik',
  '16. Sistem rekomendasi',
  '17. Konfigurasi pemutar',
  '18. Pengaturan upload',
  '19. Encoding',
  '20. Penyimpanan',
  '21. Integrasi API',
  '22. Audit log',
  '23. Keamanan',
  '24. Pengaturan bahasa',
  '25. Backup dan pemulihan',
];

export const ADMIN_8_ROLES: string[] = [
  'Super Admin',
  'Admin',
  'Moderator',
  'Tim Hak Cipta',
  'Tim Monetisasi',
  'Tim Dukungan',
  'Editor Konten',
  'Analis',
];

export const VIDEO_31_DB_TABLES: string[] = [
  'users', 'creator_channels', 'videos', 'video_files', 'video_assets',
  'video_thumbnails', 'video_categories', 'video_tags', 'video_languages',
  'video_subtitles', 'video_chapters', 'video_views', 'watch_history',
  'playlists', 'playlist_items', 'subscriptions', 'video_likes', 'comments',
  'comment_replies', 'notifications', 'reports', 'copyright_claims',
  'monetization_accounts', 'revenue_records', 'transactions', 'video_analytics',
  'upload_sessions', 'encoding_jobs', 'moderation_actions', 'user_preferences',
  'creator_collaborations',
];

export const IMPLEMENTATION_12_STAGES: { stage: number; title: string; status: string }[] = [
  { stage: 1, title: 'Audit modul GENVAR VIDEO yang ada', status: 'Selesai' },
  { stage: 2, title: 'Skema 31 tabel & penyimpanan lokal aman', status: 'Selesai (Backend eksternal: Belum Terhubung)' },
  { stage: 3, title: 'Beranda & 29 kategori navigasi', status: 'Selesai' },
  { stage: 4, title: 'Pemutar video profesional & Immersive Fullscreen', status: 'Selesai' },
  { stage: 5, title: 'Halaman detail tonton & channel kreator', status: 'Selesai' },
  { stage: 6, title: 'Upload video perangkat & status encoding jujur', status: 'Selesai (Transcoding server: Belum Terhubung)' },
  { stage: 7, title: 'Creator Studio 16 menu', status: 'Selesai' },
  { stage: 8, title: 'Komentar bertingkat, Playlist & pencarian', status: 'Selesai' },
  { stage: 9, title: 'Analytics lokal & Monetisasi transparan', status: 'Selesai (Gateway bayar: Belum Terhubung)' },
  { stage: 10, title: 'Moderasi, Hak Cipta & Keamanan', status: 'Selesai' },
  { stage: 11, title: 'Integrasi Shorts / Video Kilat & Kids Mode', status: 'Selesai' },
  { stage: 12, title: 'Pengujian build, lint & fungsi akhir', status: 'Selesai' },
];

export interface VideoChapter {
  time: string;
  seconds: number;
  title: string;
}

export interface VideoComment {
  id: string;
  by: string;
  text: string;
  time: string;
  likes: number;
  pinned?: boolean;
  replies: { id: string; by: string; text: string; time: string }[];
}

export interface LongVideoItem {
  id: string;
  title: string;
  cat: string;
  country: string;
  flag: string;
  language: string;
  channel: string;
  channelHandle: string;
  subscribers: string;
  viewsLabel: string;
  publishedAt: string;
  durationSec: number;
  durationLabel: string;
  qualities: string[];
  subtitles: string[];
  hashtags: string[];
  description: string;
  grad: [string, string];
  isKidsSafe: boolean;
  isPremiere?: boolean;
  premiereTime?: string;
  mediaUrl?: string;
  mediaType?: 'video' | 'image';
  chapters: VideoChapter[];
  comments: VideoComment[];
  likes: number;
  visibility?: 'Publik' | 'Tidak publik' | 'Privat' | 'Terjadwal';
  sourceNote?: string;
}

export const INITIAL_LONG_VIDEOS: LongVideoItem[] = [
  {
    id: 'lv-sawer',
    title: 'Surga Tersembunyi di Curug Sawer Kaki Gunung Gede Pangrango',
    cat: 'Perjalanan',
    country: 'ID',
    flag: '🇮🇩',
    language: 'Bahasa Indonesia',
    channel: 'Jelajah Nusantara HD',
    channelHandle: '@jelajahnusantara',
    subscribers: '128 rb subscriber',
    viewsLabel: '482 rb x ditonton',
    publishedAt: '2 hari lalu',
    durationSec: 277,
    durationLabel: '4:37',
    qualities: ['Auto', '360p', '480p', '720p HD', '1080p Full HD'],
    subtitles: ['Bahasa Indonesia', 'English'],
    hashtags: ['#CurugSawer', '#Sukabumi', '#GedePangrango', '#WisataAlam'],
    description:
      'Menyusuri keindahan alam Curug Sawer di kawasan Situ Gunung Sukabumi lengkap dengan panduan jalur aman, tips keluarga, serta sudut pengambilan video sinematik.\n0:00 Pembukaan & Jembatan Gantung\n0:55 Perjalanan Menuju Hutan Pinus\n2:10 Panorama Air Terjun Curug Sawer\n3:45 Tips Wisata Ramah Lingkungan',
    grad: ['#065f46', '#0284c7'],
    isKidsSafe: true,
    likes: 18400,
    sourceNote: 'Konten contoh ekosistem GENVAR VIDEO — resolusi sumber demo lokal.',
    chapters: [
      { time: '0:00', seconds: 0, title: 'Pembukaan & Jembatan Gantung' },
      { time: '0:55', seconds: 55, title: 'Perjalanan Menuju Hutan Pinus' },
      { time: '2:10', seconds: 130, title: 'Panorama Air Terjun Curug Sawer' },
      { time: '3:45', seconds: 225, title: 'Tips Wisata Ramah Lingkungan' },
    ],
    comments: [
      {
        id: 'vc-1',
        by: 'Raka Pratama',
        text: 'Gambar dan warnanya jernih sekali! Penjelasan rutenya sangat membantu.',
        time: '1 hari lalu',
        likes: 42,
        pinned: true,
        replies: [
          { id: 'vr-1', by: 'Jelajah Nusantara HD', text: 'Terima kasih banyak sudah menonton!', time: '20 jam lalu' },
        ],
      },
      {
        id: 'vc-2',
        by: 'Nabila R',
        text: 'Cocok banget buat liburan akhir pekan bareng keluarga.',
        time: '8 jam lalu',
        likes: 15,
        replies: [],
      },
    ],
  },
  {
    id: 'lv-rc',
    title: 'Petualangan Truk Mini RC di Sungai Pegunungan Nusantara',
    cat: 'Game',
    country: 'ID',
    flag: '🇮🇩',
    language: 'Bahasa Indonesia',
    channel: 'RC Hobi ID',
    channelHandle: '@rchobiid',
    subscribers: '94 rb subscriber',
    viewsLabel: '5,6 jt x ditonton',
    publishedAt: '1 thn lalu',
    durationSec: 681,
    durationLabel: '11:21',
    qualities: ['Auto', '360p', '720p HD', '1080p Full HD'],
    subtitles: ['Bahasa Indonesia', 'English', '日本語 (Jepang)'],
    hashtags: ['#TrukMiniRC', '#HobiRC', '#Nusantara'],
    description:
      'Uji ketangguhan truk mini RC skala 1/10 melintasi jalur bebatuan sungai dan jembatan kayu buatan sendiri.\n0:00 Persiapan Baterai & Ban\n3:15 Tantangan Arus Sungai\n7:40 Finish di Puncak Batu',
    grad: ['#065f46', '#1e3a8a'],
    isKidsSafe: true,
    likes: 42100,
    chapters: [
      { time: '0:00', seconds: 0, title: 'Persiapan Baterai & Ban' },
      { time: '3:15', seconds: 195, title: 'Tantangan Arus Sungai' },
      { time: '7:40', seconds: 460, title: 'Finish di Puncak Batu' },
    ],
    comments: [],
  },
  {
    id: 'lv-konser',
    title: 'Konser Puncak Ulang Tahun GENVAR WORD 23 Desember 2026',
    cat: 'Musik',
    country: 'ID',
    flag: '🇮🇩',
    language: 'Bahasa Indonesia',
    channel: 'GENVAR Official',
    channelHandle: '@genvarofficial',
    subscribers: '1,2 jt subscriber',
    viewsLabel: '3,1 jt x ditonton',
    publishedAt: 'Baru saja',
    durationSec: 2895,
    durationLabel: '48:15',
    qualities: ['Auto', '480p', '720p HD', '1080p Full HD'],
    subtitles: ['Bahasa Indonesia', 'English'],
    hashtags: ['#GENVARWORD', '#Konser2026', '#MusikNusantara'],
    description:
      'Tayangan perayaan ulang tahun PT GENVAR WORD bersama musisi dan kreator dari seluruh Indonesia & dunia.\n0:00 Pembukaan Panggung Emerald\n12:00 Kolaborasi Akustik\n35:00 Finale Bersama',
    grad: ['#0f172a', '#be123c'],
    isKidsSafe: true,
    isPremiere: true,
    premiereTime: 'Premiere · Tayang Perdana',
    likes: 88200,
    chapters: [
      { time: '0:00', seconds: 0, title: 'Pembukaan Panggung Emerald' },
      { time: '12:00', seconds: 720, title: 'Kolaborasi Akustik' },
      { time: '35:00', seconds: 2100, title: 'Finale Bersama' },
    ],
    comments: [],
  },
  {
    id: 'lv-tani',
    title: 'Teknik Modern Pertanian Hidroponik Sukabumi & Bandung',
    cat: 'Pertanian',
    country: 'ID',
    flag: '🇮🇩',
    language: 'Bahasa Indonesia',
    channel: 'Tani Cerdas ID',
    channelHandle: '@tanicerdasid',
    subscribers: '67 rb subscriber',
    viewsLabel: '890 rb x ditonton',
    publishedAt: '3 hari lalu',
    durationSec: 1120,
    durationLabel: '18:40',
    qualities: ['Auto', '480p', '720p HD'],
    subtitles: ['Bahasa Indonesia'],
    hashtags: ['#Hidroponik', '#PertanianModern', '#Sukabumi'],
    description:
      'Panduan praktis memulai instalasi hidroponik hemat lahan untuk ketahanan pangan keluarga dan UMKM desa.\n0:00 Mengenal Sistem NFT\n6:20 Nutrisi AB Mix\n14:00 Panen Perdana',
    grad: ['#15803d', '#0f766e'],
    isKidsSafe: true,
    likes: 12900,
    chapters: [
      { time: '0:00', seconds: 0, title: 'Mengenal Sistem NFT' },
      { time: '6:20', seconds: 380, title: 'Nutrisi AB Mix' },
      { time: '14:00', seconds: 840, title: 'Panen Perdana' },
    ],
    comments: [],
  },
  {
    id: 'lv-kartun',
    title: 'Kompilasi Serial Animasi Dunia Pilihan Keluarga',
    cat: 'Kartun',
    country: 'JP',
    flag: '🇯🇵',
    language: 'Bahasa Indonesia',
    channel: 'GENVAR Kartun',
    channelHandle: '@genvarkartun',
    subscribers: '450 rb subscriber',
    viewsLabel: '2,4 jt x ditonton',
    publishedAt: '2 hari lalu',
    durationSec: 1625,
    durationLabel: '27:05',
    qualities: ['Auto', '360p', '720p HD'],
    subtitles: ['Bahasa Indonesia', 'English'],
    hashtags: ['#Animasi', '#Keluarga', '#GENVARKartun'],
    description: 'Pilihan cerita animasi edukasi dan persahabatan ramah anak dari berbagai negara.',
    grad: ['#7c3aed', '#0284c7'],
    isKidsSafe: true,
    likes: 31500,
    chapters: [{ time: '0:00', seconds: 0, title: 'Episode Pembuka' }],
    comments: [],
  },
  {
    id: 'lv-train',
    title: 'Wooden Trains Railway Crossing: Long Boxcar Cargo Train',
    cat: 'Diviralkan',
    country: 'US',
    flag: '🇺🇸',
    language: 'English',
    channel: 'Kids Track World',
    channelHandle: '@kidstrackworld',
    subscribers: '215 rb subscriber',
    viewsLabel: '1,9 jt x ditonton',
    publishedAt: '1 hari lalu',
    durationSec: 754,
    durationLabel: '12:34',
    qualities: ['Auto', '480p', '720p HD', '1080p Full HD'],
    subtitles: ['English', 'Bahasa Indonesia'],
    hashtags: ['#Trains', '#Railway', '#Family'],
    description: 'Full wooden train cargo loading and highway rail crossing showcase for train enthusiasts of all ages.',
    grad: ['#0369a1', '#b45309'],
    isKidsSafe: true,
    likes: 15800,
    chapters: [
      { time: '0:00', seconds: 0, title: 'Station Departure' },
      { time: '4:10', seconds: 250, title: 'Cargo Loading' },
      { time: '9:00', seconds: 540, title: 'Highway Crossing' },
    ],
    comments: [],
  },
];

export const SHORTS_SHELF_ITEMS = [
  { id: 'sh1', title: 'Eksperimen Kreatif 60 Detik', cat: 'Diviralkan', views: '5.3 jt x ditonton', grad: ['#059669', '#0f172a'] as [string, string] },
  { id: 'sh2', title: 'Aksi Truk Mini RC Nusantara', cat: 'Game', views: '2.4 jt x ditonton', grad: ['#1e3a8a', '#be123c'] as [string, string] },
  { id: 'sh3', title: 'Tutorial Edit Warna Sinematik', cat: 'Musik', views: '1.7 jt x ditonton', grad: ['#b45309', '#0f172a'] as [string, string] },
  { id: 'sh4', title: 'Panen Raya Padi Organik', cat: 'Pertanian', views: '1.2 jt x ditonton', grad: ['#7c3aed', '#064e3b'] as [string, string] },
];

export function formatSeconds(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function parseTimestampToSeconds(ts: string): number {
  const parts = ts.split(':').map((n) => Number(n));
  if (parts.some((n) => Number.isNaN(n) || n < 0)) return 0;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 0;
}

export function filterLongVideos(
  videos: LongVideoItem[],
  opts: { category: string; query: string; kidsOnly: boolean }
): LongVideoItem[] {
  const q = opts.query.trim().toLowerCase();
  return videos.filter((v) => {
    if (opts.kidsOnly && !v.isKidsSafe) return false;
    if (
      opts.category !== 'Semua' &&
      opts.category !== 'Untuk Anda' &&
      opts.category !== 'Terbaru' &&
      v.cat !== opts.category
    ) {
      return false;
    }
    if (q) {
      const hay = `${v.title} ${v.channel} ${v.cat} ${v.description} ${v.hashtags.join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}
