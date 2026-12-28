export type GjtvPortalTab =
  | 'Home'
  | 'Sports'
  | 'Originals'
  | 'Movies'
  | 'Kids'
  | 'Series'
  | 'Lainnya';

export type GjtvBottomNavKey = 'beranda' | 'live' | 'short-drama' | 'rental' | 'watchlist';

export interface GjtvChannel {
  id: string;
  name: string;
  show: string;
  country: string;
  region: 'Nasional' | 'Daerah' | 'Asia' | 'Eropa' | 'Amerika' | 'Timur Tengah' | 'Afrika' | 'Oseania';
  flag: string;
  category: ('indonesia' | 'dunia' | 'komedi' | 'sinetron' | 'podcast' | 'syuting' | 'sports' | 'kids' | 'berita')[];
  accent: string;
  bg: string;
  textColor?: string;
  viewers: string;
  hdLabel: 'LIVE' | 'LIVE HD' | '4K';
}

// Complete Indonesian National TV Stations (Refs 2 & 3) + Regional + 6-Continent World TV
export const GJTV_CHANNELS: GjtvChannel[] = [
  // Referensi 2 (TV Nasional 1)
  { id: 'sctv', name: 'SCTV', show: 'Wajah Cinta Yang Lain', country: 'Indonesia', region: 'Nasional', flag: '🇮🇩', category: ['indonesia', 'sinetron'], accent: '#0284c7', bg: '#0c4a6e', viewers: '142 rb', hdLabel: 'LIVE' },
  { id: 'indosiar', name: 'Indosiar', show: 'BRI Super League & Mega Series', country: 'Indonesia', region: 'Nasional', flag: '🇮🇩', category: ['indonesia', 'sinetron', 'sports'], accent: '#059669', bg: '#ecfdf5', textColor: '#047857', viewers: '218 rb', hdLabel: 'LIVE HD' },
  { id: 'rcti', name: 'RCTI', show: 'Layar Drama Indonesia', country: 'Indonesia', region: 'Nasional', flag: '🇮🇩', category: ['indonesia', 'sinetron'], accent: '#2563eb', bg: '#eff6ff', textColor: '#1d4ed8', viewers: '196 rb', hdLabel: 'LIVE' },
  { id: 'transtv', name: 'TRANS TV', show: 'Bioskop TRANS TV & Komedi', country: 'Indonesia', region: 'Nasional', flag: '🇮🇩', category: ['indonesia', 'komedi'], accent: '#0ea5e9', bg: '#f8fafc', textColor: '#0369a1', viewers: '115 rb', hdLabel: 'LIVE' },
  { id: 'trans7', name: 'Trans7', show: 'Lapor Pak & Arisan Komedi', country: 'Indonesia', region: 'Nasional', flag: '🇮🇩', category: ['indonesia', 'komedi'], accent: '#0f172a', bg: '#0f172a', viewers: '134 rb', hdLabel: 'LIVE' },
  { id: 'antv', name: 'ANTV', show: 'Sinema & Sinetron Malam', country: 'Indonesia', region: 'Nasional', flag: '🇮🇩', category: ['indonesia', 'sinetron'], accent: '#059669', bg: '#065f46', viewers: '94 rb', hdLabel: 'LIVE' },
  { id: 'tvone', name: 'tvOne', show: 'Kabar Utama Live', country: 'Indonesia', region: 'Nasional', flag: '🇮🇩', category: ['indonesia', 'berita'], accent: '#b91c1c', bg: '#7f1d1d', viewers: '88 rb', hdLabel: 'LIVE' },
  { id: 'moji', name: 'Moji', show: 'Proliga & Voli Dunia HD', country: 'Indonesia', region: 'Nasional', flag: '🇮🇩', category: ['indonesia', 'sports'], accent: '#0d9488', bg: '#0f766e', viewers: '76 rb', hdLabel: 'LIVE HD' },
  { id: 'tvri', name: 'TVRI', show: 'Inspirasi Indonesia & Olahraga', country: 'Indonesia', region: 'Nasional', flag: '🇮🇩', category: ['indonesia', 'berita', 'sports'], accent: '#1e3a8a', bg: '#f1f5f9', textColor: '#0f172a', viewers: '104 rb', hdLabel: 'LIVE' },
  { id: 'jaktv', name: 'Jaktv', show: 'Berita Jakarta & Hiburan', country: 'Indonesia', region: 'Daerah', flag: '🇮🇩', category: ['indonesia', 'berita'], accent: '#059669', bg: '#f8fafc', textColor: '#064e3b', viewers: '31 rb', hdLabel: 'LIVE' },
  { id: 'mnctv', name: 'MNCTV', show: 'Upin Ipin & Keluarga Nusantara', country: 'Indonesia', region: 'Nasional', flag: '🇮🇩', category: ['indonesia', 'kids', 'komedi'], accent: '#1d4ed8', bg: '#f8fafc', textColor: '#1e3a8a', viewers: '129 rb', hdLabel: 'LIVE' },
  { id: 'kompastv', name: 'KOMPAS TV', show: 'Satu Meja The Forum', country: 'Indonesia', region: 'Nasional', flag: '🇮🇩', category: ['indonesia', 'berita', 'podcast'], accent: '#0284c7', bg: '#f1f5f9', textColor: '#0c4a6e', viewers: '92 rb', hdLabel: 'LIVE HD' },
  { id: 'gtv', name: 'GTV', show: 'Big Movies & Animasi', country: 'Indonesia', region: 'Nasional', flag: '🇮🇩', category: ['indonesia', 'kids', 'komedi'], accent: '#059669', bg: '#ecfdf5', textColor: '#065f46', viewers: '83 rb', hdLabel: 'LIVE' },
  { id: 'metrotv', name: 'Metro TV', show: 'Prime Time News HD', country: 'Indonesia', region: 'Nasional', flag: '🇮🇩', category: ['indonesia', 'berita', 'podcast'], accent: '#0284c7', bg: '#f8fafc', textColor: '#0c4a6e', viewers: '74 rb', hdLabel: 'LIVE' },
  { id: 'inews', name: 'iNews', show: 'Breaking News & Sports Live', country: 'Indonesia', region: 'Nasional', flag: '🇮🇩', category: ['indonesia', 'berita', 'sports'], accent: '#047857', bg: '#064e3b', viewers: '67 rb', hdLabel: 'LIVE' },

  // Referensi 3 (TV Nasional 2 & Daerah)
  { id: 'rtv', name: 'RTV', show: 'Kartun & Keluarga HD', country: 'Indonesia', region: 'Nasional', flag: '🇮🇩', category: ['indonesia', 'kids'], accent: '#2563eb', bg: '#0c4a6e', viewers: '79 rb', hdLabel: 'LIVE' },
  { id: 'mdtv', name: 'MDTV', show: 'MD Sinetron Eksklusif', country: 'Indonesia', region: 'Nasional', flag: '🇮🇩', category: ['indonesia', 'sinetron'], accent: '#059669', bg: '#022c22', viewers: '64 rb', hdLabel: 'LIVE HD' },
  { id: 'beritasatu', name: 'Berita Satu', show: 'B1 News & Ekonomi', country: 'Indonesia', region: 'Nasional', flag: '🇮🇩', category: ['indonesia', 'berita'], accent: '#047857', bg: '#f8fafc', textColor: '#047857', viewers: '45 rb', hdLabel: 'LIVE' },
  { id: 'btv', name: 'BTV', show: 'Bersatu Berita & Talkshow', country: 'Indonesia', region: 'Nasional', flag: '🇮🇩', category: ['indonesia', 'berita'], accent: '#0284c7', bg: '#0f172a', viewers: '38 rb', hdLabel: 'LIVE' },
  { id: 'garudatv', name: 'Garuda TV', show: 'Warta Nusantara & Budaya', country: 'Indonesia', region: 'Nasional', flag: '🇮🇩', category: ['indonesia', 'berita'], accent: '#059669', bg: '#065f46', viewers: '34 rb', hdLabel: 'LIVE' },
  { id: 'jtv', name: 'JTV', show: 'Pojok Kampung & Jawa Timur', country: 'Indonesia', region: 'Daerah', flag: '🇮🇩', category: ['indonesia', 'komedi'], accent: '#047857', bg: '#ecfdf5', textColor: '#064e3b', viewers: '41 rb', hdLabel: 'LIVE' },
  { id: 'ajwatv', name: 'AJWA TV', show: 'Cahaya Hati & Religi', country: 'Indonesia', region: 'Nasional', flag: '🇮🇩', category: ['indonesia', 'podcast'], accent: '#10b981', bg: '#022c22', viewers: '52 rb', hdLabel: 'LIVE' },
  { id: 'nusantaratv', name: 'Nusantara TV', show: 'Indonesia Hari Ini HD', country: 'Indonesia', region: 'Nasional', flag: '🇮🇩', category: ['indonesia', 'berita'], accent: '#059669', bg: '#f8fafc', textColor: '#047857', viewers: '29 rb', hdLabel: 'LIVE' },
  { id: 'daaitv', name: 'DAAI TV', show: 'Inspirasi Cinta Kasih', country: 'Indonesia', region: 'Nasional', flag: '🇮🇩', category: ['indonesia', 'kids'], accent: '#059669', bg: '#ecfdf5', textColor: '#047857', viewers: '33 rb', hdLabel: 'LIVE' },
  { id: 'jawapostv', name: 'JawaposTV', show: 'Kabar Daerah & Nasional', country: 'Indonesia', region: 'Daerah', flag: '🇮🇩', category: ['indonesia', 'berita'], accent: '#047857', bg: '#0f172a', viewers: '26 rb', hdLabel: 'LIVE' },

  // GJTV HD Studio Originals Live
  { id: 'gj-komedi', name: 'GJTV Komedi', show: 'Stand-Up & Sketsa Kocak 24H', country: 'Indonesia', region: 'Nasional', flag: '🇮🇩', category: ['indonesia', 'komedi', 'syuting'], accent: '#10b981', bg: '#064e3b', viewers: '58 rb', hdLabel: '4K' },
  { id: 'gj-sinetron', name: 'GJTV Sinetron', show: 'Cinta & Harapan Eps Terbaru', country: 'Indonesia', region: 'Nasional', flag: '🇮🇩', category: ['indonesia', 'sinetron', 'syuting'], accent: '#059669', bg: '#022c22', viewers: '71 rb', hdLabel: '4K' },
  { id: 'gj-podcast', name: 'GJTV Podcast', show: 'Obrolan Tokoh & Pejabat Dunia', country: 'Indonesia', region: 'Nasional', flag: '🇮🇩', category: ['indonesia', 'podcast', 'syuting'], accent: '#047857', bg: '#065f46', viewers: '49 rb', hdLabel: 'LIVE HD' },
  { id: 'gj-syuting', name: 'GJTV Syuting', show: 'Behind The Scenes & Casting Live', country: 'Indonesia', region: 'Nasional', flag: '🇮🇩', category: ['indonesia', 'syuting'], accent: '#10b981', bg: '#0f172a', viewers: '37 rb', hdLabel: 'LIVE HD' },

  // TV Dunia 6 Benua
  { id: 'w-jp', name: 'NHK World HD', show: 'Tokyo Live & Culture', country: 'Jepang', region: 'Asia', flag: '🇯🇵', category: ['dunia', 'berita'], accent: '#059669', bg: '#0f172a', viewers: '62 rb', hdLabel: 'LIVE HD' },
  { id: 'w-kr', name: 'KBS World HD', show: 'K-Drama & Music Live', country: 'Korea Selatan', region: 'Asia', flag: '🇰🇷', category: ['dunia', 'sinetron'], accent: '#0284c7', bg: '#0c4a6e', viewers: '95 rb', hdLabel: 'LIVE HD' },
  { id: 'w-my', name: 'TV3 Malaysia', show: 'Drama & Komedi Serumpun', country: 'Malaysia', region: 'Asia', flag: '🇲🇾', category: ['dunia', 'sinetron', 'komedi'], accent: '#047857', bg: '#064e3b', viewers: '48 rb', hdLabel: 'LIVE' },
  { id: 'w-gb', name: 'BBC World HD', show: 'International Live Desk', country: 'Inggris', region: 'Eropa', flag: '🇬🇧', category: ['dunia', 'berita'], accent: '#0f172a', bg: '#1e293b', viewers: '112 rb', hdLabel: 'LIVE HD' },
  { id: 'w-fr', name: 'France 24', show: 'Paris Culture & Global News', country: 'Prancis', region: 'Eropa', flag: '🇫🇷', category: ['dunia', 'berita'], accent: '#0284c7', bg: '#0f172a', viewers: '54 rb', hdLabel: 'LIVE' },
  { id: 'w-de', name: 'DW Global', show: 'Europe Documentary HD', country: 'Jerman', region: 'Eropa', flag: '🇩🇪', category: ['dunia', 'podcast'], accent: '#047857', bg: '#172554', viewers: '43 rb', hdLabel: 'LIVE' },
  { id: 'w-us', name: 'Global TV US', show: 'Late Night Comedy & News', country: 'Amerika Serikat', region: 'Amerika', flag: '🇺🇸', category: ['dunia', 'komedi', 'sports'], accent: '#1d4ed8', bg: '#1e3a8a', viewers: '138 rb', hdLabel: '4K' },
  { id: 'w-br', name: 'Globo Mundo', show: 'Telenovela & Futebol', country: 'Brasil', region: 'Amerika', flag: '🇧🇷', category: ['dunia', 'sinetron', 'sports'], accent: '#10b981', bg: '#065f46', viewers: '77 rb', hdLabel: 'LIVE' },
  { id: 'w-sa', name: 'Al-Ekhbariya', show: 'Live Makkah & Timur Tengah', country: 'Arab Saudi', region: 'Timur Tengah', flag: '🇸🇦', category: ['dunia', 'berita'], accent: '#16a34a', bg: '#14532d', viewers: '84 rb', hdLabel: 'LIVE HD' },
  { id: 'w-tr', name: 'TRT World', show: 'Eurasia Live Report', country: 'Turki', region: 'Timur Tengah', flag: '🇹🇷', category: ['dunia', 'berita'], accent: '#059669', bg: '#1e293b', viewers: '59 rb', hdLabel: 'LIVE' },
  { id: 'w-za', name: 'SABC Africa', show: 'Safari & Live Sports Africa', country: 'Afrika Selatan', region: 'Afrika', flag: '🇿🇦', category: ['dunia', 'sports'], accent: '#047857', bg: '#064e3b', viewers: '28 rb', hdLabel: 'LIVE' },
  { id: 'w-au', name: 'ABC Australia', show: 'Asia-Pacific Live & Kids', country: 'Australia', region: 'Oseania', flag: '🇦🇺', category: ['dunia', 'kids', 'berita'], accent: '#059669', bg: '#0f172a', viewers: '36 rb', hdLabel: 'LIVE HD' },
];

export interface GjtvOriginalItem {
  id: string;
  title: string;
  genre: string;
  year: string;
  episodes: string;
  rating: string;
  rentalPrice?: number;
  synopsis: string;
  gradient: [string, string, string];
  tag: 'ORIGINALS' | 'SERIES' | 'MOVIES' | 'KIDS' | 'RENTAL';
}

// Referensi 4: GJTV Originals Vertical 2:3 Posters
export const GJTV_ORIGINALS: GjtvOriginalItem[] = [
  { id: 'orig-badguys2', title: 'Bad Guys 2', genre: 'Aksi · Kriminal', year: '2026', episodes: '10 Ep', rating: '9.3', synopsis: 'Tim detektif khusus kembali beraksi membongkar sindikat kriminal lintas kota dengan strategi berbahaya.', gradient: ['#022c22', '#064e3b', '#0f172a'], tag: 'ORIGINALS' },
  { id: 'orig-rohhalu', title: 'Roh Halu', genre: 'Horor Komedi', year: '2026', episodes: '8 Ep', rating: '8.9', synopsis: 'Dua konten kreator nekat syuting di rumah tua dan justru berteman dengan penghuni kocak di dalamnya.', gradient: ['#064e3b', '#047857', '#1e293b'], tag: 'ORIGINALS' },
  { id: 'orig-mainbelakang', title: 'Main Belakang', genre: 'Drama · Thriller', year: '2026', episodes: '12 Ep', rating: '9.1', synopsis: 'Persaingan sengit di balik layar ruang redaksi televisi berubah menjadi permainan rahasia yang mengejutkan.', gradient: ['#022c22', '#059669', '#0f766e'], tag: 'ORIGINALS' },
  { id: 'orig-kapanpunyaanak', title: 'Kapan Punya Anak?', genre: 'Komedi Keluarga', year: '2026', episodes: 'Film', rating: '8.7', rentalPrice: 19000, synopsis: 'Pasangan muda menghadapi seribu pertanyaan kocak dari keluarga besar saat lebaran tiba.', gradient: ['#047857', '#10b981', '#d97706'], tag: 'RENTAL' },
  { id: 'orig-jakartaundercover', title: 'Jakarta Undercover', genre: 'Drama · Misteri', year: '2026', episodes: '10 Ep', rating: '9.0', synopsis: 'Jurnalis muda menyamar ke kehidupan malam ibu kota untuk mengungkap kisah kemanusiaan yang tersembunyi.', gradient: ['#022c22', '#065f46', '#1e293b'], tag: 'SERIES' },
  { id: 'orig-liganusantara', title: 'Garuda di Langit Dunia', genre: 'Film · Olahraga', year: '2026', episodes: 'Film', rating: '9.4', rentalPrice: 25000, synopsis: 'Kisah nyata perjuangan atlet muda Indonesia menembus panggung kejuaraan dunia.', gradient: ['#064e3b', '#059669', '#047857'], tag: 'MOVIES' },
  { id: 'orig-rimbakids', title: 'Petualangan Kancil 3D', genre: 'Animasi Anak', year: '2026', episodes: '20 Ep', rating: '9.2', synopsis: 'Serial edukasi animasi 3D tentang persahabatan satwa Nusantara dan menjaga kelestarian alam.', gradient: ['#047857', '#10b981', '#38bdf8'], tag: 'KIDS' },
];

export const HERO_MATCH = {
  league: 'BRI SUPER LEAGUE 2026',
  title: 'PERSIB VS BHAYANGKARA LAMPUNG FC',
  schedule: 'LIVE SEKARANG · Stadion Gelora Bandung Lautan Api',
  scoreLeft: 2,
  scoreRight: 1,
  minute: "68'",
  viewers: '218.420 menonton',
};

export const CREW_17_DEPARTMENTS = [
  'Sutradara', 'Produser', 'Asisten Sutradara', 'Kameramen', 'Editor',
  'Penulis', 'Audio', 'Lighting', 'Makeup', 'Kostum', 'Art',
  'Floor Director', 'Presenter', 'Reporter', 'Teknisi', 'Operator', 'PA',
];

export const DATABASE_29_TABLES = [
  'Stations', 'Channels', 'Programs', 'Productions', 'Projects',
  'Scripts', 'Storyboards', 'Scenes', 'Shooting_schedules', 'Studios',
  'Locations', 'Cameras', 'Equipment', 'Crew', 'Talents', 'Staff',
  'Media_assets', 'Editing_jobs', 'Quality_control', 'Broadcast_schedules',
  'Playlists', 'Transmission_logs', 'Distribution_rights', 'Archives',
  'Advertisements', 'Budgets', 'Expenses', 'Notifications', 'Audit_logs',
];

export interface ControlModuleDef {
  id: number;
  name: string;
  division: string;
  status: 'Aktif' | 'Siaga' | 'Terjadwal' | 'Belum Terhubung';
  summary: string;
}

// All Exact 32 Operational Modules of GJTV HD Global Broadcast & Production Control Center
export const GJTV_32_MODULES: ControlModuleDef[] = [
  { id: 1, name: 'Global Control Center', division: 'Pusat Kendali Siaran', status: 'Aktif', summary: 'Status seluruh stasiun, saluran, server, jaringan & peringatan teknis real-time.' },
  { id: 2, name: 'Master Control Room (MCR)', division: 'Pusat Kendali Siaran', status: 'Aktif', summary: 'Multi-channel monitor, PGM/PVW switcher, running text, emergency slate & commercial break.' },
  { id: 3, name: 'Production Control Room (PCR)', division: 'Pusat Kendali Siaran', status: 'Aktif', summary: 'Multi-camera preview, switch 4 kamera, recording, countdown, shot list & rundown.' },
  { id: 4, name: 'Director Control Center', division: 'Pusat Kendali Siaran', status: 'Aktif', summary: 'Naskah, storyboard, urutan adegan, posisi kamera, retakes & persetujuan adegan.' },
  { id: 5, name: 'Camera Department', division: 'Produksi & Syuting', status: 'Aktif', summary: 'Roster kamera, operator, resolusi 4K/FPS, baterai, storage & penugasan.' },
  { id: 6, name: 'Lighting & Audio Department', division: 'Produksi & Syuting', status: 'Aktif', summary: 'Lighting scenes, audio mixer, VO, SFX, music tracks & sinkronisasi audio.' },
  { id: 7, name: 'Filming & Shooting Management', division: 'Produksi & Syuting', status: 'Siaga', summary: 'Jadwal syuting, daftar adegan, call sheet, properti, kostum & status real-time.' },
  { id: 8, name: 'Scriptwriting & Storyboard Center', division: 'Produksi & Syuting', status: 'Aktif', summary: 'Template naskah Sinetron, Film, Komedi, Podcast, Dokumenter, Berita & Musik.' },
  { id: 9, name: 'Producer Management Center', division: 'Pascaproduksi & Redaksi', status: 'Aktif', summary: 'Anggaran proyek, kru, pemain, target, progress report & persetujuan akhir.' },
  { id: 10, name: 'Editing & Post-Production Center', division: 'Pascaproduksi & Redaksi', status: 'Aktif', summary: 'Ingest footage, timeline multitrack, color grading, VFX, subtitle & render.' },
  { id: 11, name: 'Graphics & Broadcast Design', division: 'Pascaproduksi & Redaksi', status: 'Aktif', summary: 'Logo channel, lower thirds, breaking news, scoreboard, sponsor & watermark.' },
  { id: 12, name: 'Newsroom & News Control', division: 'Pascaproduksi & Redaksi', status: 'Aktif', summary: 'Penugasan reporter/editor, verifikasi berita, rundown & arsip redaksi.' },
  { id: 13, name: 'Talent & Artist Management', division: 'SDM, Artis, Studio & Aset', status: 'Aktif', summary: 'Database artis, aktor, komedian, penyanyi, jadwal casting & kontrak.' },
  { id: 14, name: 'Crew Management (17 Dept)', division: 'SDM, Artis, Studio & Aset', status: 'Aktif', summary: 'Manajemen 17 departemen kru, jadwal shift, kehadiran & evaluasi.' },
  { id: 15, name: 'Studio & Location Management', division: 'SDM, Artis, Studio & Aset', status: 'Terjadwal', summary: 'Kalender anti-bentrok untuk 8 tipe studio & lokasi syuting outdoor.' },
  { id: 16, name: 'Equipment & Asset Management', division: 'SDM, Artis, Studio & Aset', status: 'Aktif', summary: 'Inventaris kamera, lensa, tripod, lighting, mic, switcher & kendaraan.' },
  { id: 17, name: 'Broadcast Scheduling & Playout', division: 'Jadwal, Distribusi, QC & Arsip', status: 'Aktif', summary: 'Rundown harian/mingguan, playlist otomatis, zona waktu & promo.' },
  { id: 18, name: 'International Distribution Center', division: 'Jadwal, Distribusi, QC & Arsip', status: 'Aktif', summary: 'Distribusi lintas negara, CDN/ABR, multi-audio/subtitle & hak lisensi.' },
  { id: 19, name: 'Broadcast Quality Control (QC)', division: 'Jadwal, Distribusi, QC & Arsip', status: 'Aktif', summary: 'Pemeriksaan resolusi, FPS, level audio, subtitle, black frame & hak tayang.' },
  { id: 20, name: 'Media Library & Archive Center', division: 'Jadwal, Distribusi, QC & Arsip', status: 'Aktif', summary: 'Master video, footage, foto, audio, naskah, BTS & backup arsip.' },
  { id: 21, name: 'Communication & Intercom Center', division: 'Komunikasi, Keuangan & Keamanan', status: 'Aktif', summary: 'Intercom internal antar kru, grup departemen & instruksi siaran langsung.' },
  { id: 22, name: 'Finance & Production Budget', division: 'Komunikasi, Keuangan & Keamanan', status: 'Aktif', summary: 'Anggaran, pengeluaran, biaya kru/talent/studio, sponsor & audit.' },
  { id: 23, name: 'Advertising & Sponsorship Center', division: 'Komunikasi, Keuangan & Keamanan', status: 'Aktif', summary: 'Kampanye iklan, jadwal slot komersial, sponsor & invoice.' },
  { id: 24, name: 'Human Resources & Administration', division: 'Komunikasi, Keuangan & Keamanan', status: 'Aktif', summary: 'Karyawan, jabatan, absensi, cuti & pelatihan kru.' },
  { id: 25, name: 'Security & Access Control', division: 'Komunikasi, Keuangan & Keamanan', status: 'Aktif', summary: 'RBAC per jabatan, MFA, enkripsi, audit log & manajemen sesi.' },
  { id: 26, name: 'Disaster Recovery & Continuity', division: 'Komunikasi, Keuangan & Keamanan', status: 'Siaga', summary: 'Monitoring server, backup otomatis, failover terkendali & emergency slate.' },
  { id: 27, name: 'AI Assistant for GJTV HD', division: 'AI, Eksekutif & Backend', status: 'Aktif', summary: 'Generator lokal ide naskah, rundown acara, sinopsis & ringkasan.' },
  { id: 28, name: 'Executive Management Dashboard', division: 'AI, Eksekutif & Backend', status: 'Aktif', summary: 'Ringkasan kinerja saluran, pendapatan, penonton & ekspor laporan.' },
  { id: 29, name: 'Global Operations Center', division: 'AI, Eksekutif & Backend', status: 'Aktif', summary: 'Pemantauan 6 benua, zona waktu siaran & status jaringan internasional.' },
  { id: 30, name: 'Responsive Professional Workspace', division: 'AI, Eksekutif & Backend', status: 'Aktif', summary: 'Otomatis optimal untuk HP, Tablet, Laptop, Desktop & Smart TV.' },
  { id: 31, name: 'Database & Backend Integration', division: 'AI, Eksekutif & Backend', status: 'Aktif', summary: '29 tabel terstruktur penyiaran dari Stations hingga Audit_logs.' },
  { id: 32, name: 'Final Testing & Hardware Probe', division: 'AI, Eksekutif & Backend', status: 'Belum Terhubung', summary: 'Uji alur aplikasi nyata & status perangkat keras eksternal (SDI/HDMI/ATEM).' },
];
