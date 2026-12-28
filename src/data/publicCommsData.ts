export type GovScope = 'kampung' | 'kota' | 'provinsi' | 'indonesia' | 'dunia';

export type VerificationStatus = 'resmi_terverifikasi' | 'simulasi' | 'komunitas';

export type TicketStatus =
  | 'Terkirim'
  | 'Menunggu pemeriksaan'
  | 'Diterima'
  | 'Diteruskan'
  | 'Sedang ditangani'
  | 'Membutuhkan informasi tambahan'
  | 'Selesai'
  | 'Ditolak dengan alasan'
  | 'Ditutup';

export const TICKET_STATUS_ORDER: TicketStatus[] = [
  'Terkirim',
  'Menunggu pemeriksaan',
  'Diterima',
  'Diteruskan',
  'Sedang ditangani',
  'Membutuhkan informasi tambahan',
  'Selesai',
  'Ditolak dengan alasan',
  'Ditutup',
];

export const ESCALATION_CHAIN = [
  'Warga',
  'RT',
  'RW',
  'Desa/Kelurahan',
  'Camat',
  'Bupati/Wali Kota',
  'Gubernur',
  'Instansi Nasional',
] as const;

export const PRESIDENTIAL_12_CHANNELS = [
  'Ekonomi',
  'Pendidikan',
  'Kesehatan',
  'Infrastruktur',
  'Lapangan kerja',
  'Pertanian',
  'UMKM',
  'Lingkungan',
  'Transportasi',
  'Kesejahteraan',
  'Pelayanan publik',
  'Hukum & keamanan',
] as const;

export interface GovTierMenuItem {
  id: number;
  label: string;
  shortLabel: string;
  scope: GovScope;
  accountId?: string;
  description: string;
}

export const GOV_24_TIERS: GovTierMenuItem[] = [
  { id: 1, label: 'Presiden RI', shortLabel: 'Presiden RI', scope: 'indonesia', accountId: 'acc-presiden', description: 'Kantor Presiden RI & 12 jalur aspirasi nasional.' },
  { id: 2, label: 'Wakil Presiden', shortLabel: 'Wapres RI', scope: 'indonesia', accountId: 'acc-wapres', description: 'Kantor Wakil Presiden & koordinasi pelayanan publik.' },
  { id: 3, label: 'Kementerian', shortLabel: 'Kementerian', scope: 'indonesia', accountId: 'acc-kemen-komdigi', description: 'Direktori 29+ Kementerian RI sesuai kabinet berjalan.' },
  { id: 4, label: 'Lembaga negara', shortLabel: 'Lembaga', scope: 'indonesia', accountId: 'acc-ombudsman', description: 'Ombudsman, BPK, MA, MK, KY, KPU, Bawaslu & Komisi Informasi.' },
  { id: 5, label: 'DPR dan DPD', shortLabel: 'DPR & DPD', scope: 'indonesia', accountId: 'acc-dpr', description: 'Saluran legislasi dan aspirasi daerah tingkat pusat.' },
  { id: 6, label: 'Pemerintah provinsi', shortLabel: 'Pemprov', scope: 'provinsi', accountId: 'acc-gubernur-jabar', description: 'Dinas teknis dan program pembangunan tingkat provinsi.' },
  { id: 7, label: 'Gubernur', shortLabel: 'Gubernur', scope: 'provinsi', accountId: 'acc-gubernur-jabar', description: 'Pimpinan daerah provinsi & agenda Live Aspirasi.' },
  { id: 8, label: 'Pemerintah kabupaten', shortLabel: 'Pemkab', scope: 'kota', accountId: 'acc-bupati', description: 'Layanan publik, dinas daerah & pembangunan kabupaten.' },
  { id: 9, label: 'Bupati', shortLabel: 'Bupati', scope: 'kota', accountId: 'acc-bupati', description: 'Kepala daerah kabupaten & pemantauan tiket warga.' },
  { id: 10, label: 'Pemerintah kota', shortLabel: 'Pemkot', scope: 'kota', accountId: 'acc-walikota', description: 'Layanan kota, transportasi, UMKM & tata ruang.' },
  { id: 11, label: 'Wali Kota', shortLabel: 'Wali Kota', scope: 'kota', accountId: 'acc-walikota', description: 'Pimpinan pemerintahan kota & forum warga.' },
  { id: 12, label: 'Pemerintah kecamatan', shortLabel: 'Kecamatan', scope: 'kota', accountId: 'acc-camat', description: 'Administrasi kependudukan & koordinasi desa/kelurahan.' },
  { id: 13, label: 'Camat', shortLabel: 'Camat', scope: 'kota', accountId: 'acc-camat', description: 'Eskalasi laporan dari kelurahan dan desa.' },
  { id: 14, label: 'Pemerintah kelurahan', shortLabel: 'Kelurahan', scope: 'kampung', accountId: 'acc-lurah', description: 'Layanan surat, fasilitas umum & program kota.' },
  { id: 15, label: 'Lurah', shortLabel: 'Lurah', scope: 'kampung', accountId: 'acc-lurah', description: 'Koordinator kelurahan & tindak lanjut laporan RW/RT.' },
  { id: 16, label: 'Pemerintah desa', shortLabel: 'Pemdes', scope: 'kampung', accountId: 'acc-kades', description: 'Transparansi anggaran desa, air bersih & jalan desa.' },
  { id: 17, label: 'Kepala Desa', shortLabel: 'Kepala Desa', scope: 'kampung', accountId: 'acc-kades', description: 'Pimpinan desa & musyawarah aspirasi warga.' },
  { id: 18, label: 'Sekretaris Desa', shortLabel: 'Sekdes', scope: 'kampung', accountId: 'acc-sekdes', description: 'Administrasi desa, dokumen & arsip pelayanan.' },
  { id: 19, label: 'Perangkat Desa', shortLabel: 'Perangkat', scope: 'kampung', accountId: 'acc-perangkat', description: 'Layanan teknis, bansos, kesehatan & UMKM desa.' },
  { id: 20, label: 'Ketua RW', shortLabel: 'Ketua RW', scope: 'kampung', accountId: 'acc-rw', description: 'Koordinasi keamanan, kebersihan & kerja bakti antar RT.' },
  { id: 21, label: 'Ketua RT', shortLabel: 'Ketua RT', scope: 'kampung', accountId: 'acc-rt', description: 'Aspirasi lingkungan tanpa membuka NIK/data pribadi.' },
  { id: 22, label: 'Petugas lapangan dan mandor', shortLabel: 'Mandor', scope: 'kampung', accountId: 'acc-mandor', description: 'Progres proyek, foto sebelum/sesudah & keselamatan kerja.' },
  { id: 23, label: 'Layanan publik', shortLabel: 'Layanan', scope: 'indonesia', accountId: 'acc-layanan', description: 'Pengaduan fasilitas umum, RS, sekolah & transportasi.' },
  { id: 24, label: 'Antarnegara', shortLabel: 'Antarnegara', scope: 'dunia', accountId: 'acc-dunia-jp', description: 'Jaringan multi-bahasa, zona waktu & diaspora dunia.' },
];

export const MINISTRIES_RI_29: string[] = [
  'Dalam Negeri',
  'Luar Negeri',
  'Pertahanan',
  'Keuangan',
  'Pendidikan',
  'Kesehatan',
  'Sosial',
  'Agama',
  'Hukum',
  'Pertanian',
  'Perdagangan',
  'Perindustrian',
  'Perhubungan',
  'Pekerjaan Umum (PU)',
  'Perumahan',
  'Lingkungan Hidup',
  'Kehutanan',
  'ESDM',
  'Komdigi',
  'Pariwisata',
  'Ekonomi Kreatif (Ekraf)',
  'Ketenagakerjaan',
  'Transmigrasi',
  'Koperasi',
  'UMKM',
  'Kelautan & Perikanan',
  'Investasi',
  'PPPA',
  'Pemuda & Olahraga',
];

export const STATE_AGENCIES_LIST: string[] = [
  'DPR RI',
  'DPD RI',
  'MPR RI',
  'Mahkamah Agung (MA)',
  'Mahkamah Konstitusi (MK)',
  'BPK RI',
  'Komisi Yudisial (KY)',
  'KPU RI',
  'Bawaslu RI',
  'Ombudsman RI',
  'Komisi Informasi',
];

export type EmblemShape =
  | 'shield'
  | 'starburst'
  | 'pillars'
  | 'dome'
  | 'leaf'
  | 'skyline'
  | 'bridge'
  | 'compass'
  | 'scales'
  | 'hardhat'
  | 'globe'
  | 'ribbon'
  | 'pulse'
  | 'hexagon'
  | 'tower';

export interface OfficialAccount {
  id: string;
  tierId: number;
  name: string;
  shortLabel: string;
  roleTitle: string;
  institution: string;
  region: string;
  country: string;
  timezone?: string;
  flag: string;
  scope: GovScope;
  verification: VerificationStatus;
  term: string;
  bio: string;
  emblemShape: EmblemShape;
  bgColor: string;
  accentColor: string;
  monogram: string;
  isLiveStrip?: boolean;
  hasLiveBadge?: boolean;
  responseSla: string;
}

export const OFFICIAL_ACCOUNTS: OfficialAccount[] = [
  {
    id: 'acc-presiden',
    tierId: 1,
    name: 'Kantor Presiden Republik Indonesia',
    shortLabel: 'Presiden RI',
    roleTitle: 'Kanal Aspirasi Nasional',
    institution: 'Kantor Presiden RI',
    region: 'DKI Jakarta · Nasional',
    country: 'Indonesia',
    flag: '🇮🇩',
    scope: 'indonesia',
    verification: 'simulasi',
    term: 'Periode berjalan (Data Simulasi)',
    bio: 'Contoh antarmuka kanal aspirasi tingkat nasional dengan 12 jalur tematik. Membutuhkan dokumen otorisasi resmi sebelum status Terverifikasi diaktifkan.',
    emblemShape: 'starburst',
    bgColor: '#7f1d1d',
    accentColor: '#eab308',
    monogram: 'PR',
    isLiveStrip: true,
    hasLiveBadge: true,
    responseSla: 'Maks. 3×24 jam kerja',
  },
  {
    id: 'acc-wapres',
    tierId: 2,
    name: 'Kantor Wakil Presiden RI',
    shortLabel: 'Wapres RI',
    roleTitle: 'Koordinasi Layanan Publik',
    institution: 'Sekretariat Wapres RI',
    region: 'Nasional',
    country: 'Indonesia',
    flag: '🇮🇩',
    scope: 'indonesia',
    verification: 'simulasi',
    term: 'Periode berjalan (Data Simulasi)',
    bio: 'Ruang pemantauan percepatan pelayanan publik, pengentasan kemiskinan, dan reformasi birokrasi (tampilan simulasi).',
    emblemShape: 'shield',
    bgColor: '#9a3412',
    accentColor: '#f59e0b',
    monogram: 'WP',
    responseSla: 'Maks. 4×24 jam kerja',
  },
  {
    id: 'acc-kemen-komdigi',
    tierId: 3,
    name: 'Kantor Komunikasi Publik & Komdigi',
    shortLabel: 'Kementerian',
    roleTitle: 'Koordinator 29+ Kementerian RI',
    institution: 'Direktori Kementerian',
    region: 'Nasional',
    country: 'Indonesia',
    flag: '🇮🇩',
    scope: 'indonesia',
    verification: 'simulasi',
    term: 'Struktur dinamis kabinet terbaru',
    bio: 'Pintu terpadu menuju 29+ Kementerian RI mulai dari Dalam Negeri, Kesehatan, Pendidikan, PU, UMKM, hingga Komdigi dan Pemuda & Olahraga.',
    emblemShape: 'dome',
    bgColor: '#065f46',
    accentColor: '#10b981',
    monogram: 'KM',
    isLiveStrip: true,
    responseSla: 'Maks. 2×24 jam kerja',
  },
  {
    id: 'acc-ombudsman',
    tierId: 4,
    name: 'Ombudsman & Lembaga Negara',
    shortLabel: 'Lembaga',
    roleTitle: 'Pengawasan Layanan Publik',
    institution: 'Direktori Lembaga Negara',
    region: 'Nasional',
    country: 'Indonesia',
    flag: '🇮🇩',
    scope: 'indonesia',
    verification: 'simulasi',
    term: 'Independen (Data Simulasi)',
    bio: 'Menampung laporan dugaan maladministrasi serta terhubung dengan katalog DPR, DPD, MPR, MA, MK, BPK, KY, KPU, Bawaslu, dan Komisi Informasi.',
    emblemShape: 'scales',
    bgColor: '#1e3a8a',
    accentColor: '#60a5fa',
    monogram: 'LN',
    responseSla: 'Maks. 5×24 jam kerja',
  },
  {
    id: 'acc-dpr',
    tierId: 5,
    name: 'DPR RI & DPD RI',
    shortLabel: 'DPR/DPD',
    roleTitle: 'Aspirasi Legislasi & Daerah',
    institution: 'Parlemen Nasional',
    region: 'Senayan · Nasional',
    country: 'Indonesia',
    flag: '🇮🇩',
    scope: 'indonesia',
    verification: 'simulasi',
    term: 'Masa sidang berjalan',
    bio: 'Saluran penyampaian usulan kebijakan dan aspirasi daerah pemilihan kepada wakil rakyat (tampilan simulasi).',
    emblemShape: 'pillars',
    bgColor: '#0f766e',
    accentColor: '#2dd4bf',
    monogram: 'DP',
    responseSla: 'Maks. 5×24 jam kerja',
  },
  {
    id: 'acc-gubernur-jabar',
    tierId: 7,
    name: 'Gubernur & Pemprov Jawa Barat',
    shortLabel: 'Gubernur',
    roleTitle: 'Pemerintah Provinsi',
    institution: 'Pemprov Jawa Barat',
    region: '27 Kota/Kab · Jawa Barat',
    country: 'Indonesia',
    flag: '🇮🇩',
    scope: 'provinsi',
    verification: 'simulasi',
    term: 'Masa jabatan berjalan',
    bio: 'Koordinasi program transportasi ramah disabilitas, infrastruktur lintas kabupaten, dan digitalisasi pasar rakyat daerah.',
    emblemShape: 'compass',
    bgColor: '#0369a1',
    accentColor: '#38bdf8',
    monogram: 'JB',
    isLiveStrip: true,
    hasLiveBadge: true,
    responseSla: 'Maks. 2×24 jam kerja',
  },
  {
    id: 'acc-bupati',
    tierId: 9,
    name: 'Bupati & Pemkab Sukabumi',
    shortLabel: 'Bupati',
    roleTitle: 'Pemerintah Kabupaten',
    institution: 'Pemkab Sukabumi',
    region: 'Kabupaten Sukabumi',
    country: 'Indonesia',
    flag: '🇮🇩',
    scope: 'kota',
    verification: 'simulasi',
    term: 'Masa jabatan berjalan',
    bio: 'Monitoring pembangunan jalan kabupaten, irigasi pertanian, pariwisata geopark, dan puskesmas wilayah.',
    emblemShape: 'bridge',
    bgColor: '#155e75',
    accentColor: '#22d3ee',
    monogram: 'BK',
    responseSla: 'Maks. 2×24 jam kerja',
  },
  {
    id: 'acc-walikota',
    tierId: 11,
    name: 'Wali Kota & Pemkot Sukabumi',
    shortLabel: 'Wali Kota',
    roleTitle: 'Pemerintah Kota',
    institution: 'Pemkot Sukabumi',
    region: 'Kota Sukabumi',
    country: 'Indonesia',
    flag: '🇮🇩',
    scope: 'kota',
    verification: 'simulasi',
    term: 'Masa jabatan berjalan',
    bio: 'Kanal aspirasi perkotaan: tata ruang, lampu jalan, penunjuk arah wisata UMKM, kebersihan, dan layanan kependudukan.',
    emblemShape: 'skyline',
    bgColor: '#047857',
    accentColor: '#34d399',
    monogram: 'WK',
    isLiveStrip: true,
    responseSla: 'Maks. 1×24 jam kerja',
  },
  {
    id: 'acc-camat',
    tierId: 13,
    name: 'Camat & Kecamatan Cikole',
    shortLabel: 'Camat',
    roleTitle: 'Pemerintah Kecamatan',
    institution: 'Kecamatan Cikole',
    region: 'Kec. Cikole · Sukabumi',
    country: 'Indonesia',
    flag: '🇮🇩',
    scope: 'kota',
    verification: 'simulasi',
    term: 'Aktif bertugas',
    bio: 'Menjembatani eskalasi laporan warga dari tingkat desa/kelurahan menuju dinas kota maupun kabupaten.',
    emblemShape: 'hexagon',
    bgColor: '#334155',
    accentColor: '#10b981',
    monogram: 'CM',
    responseSla: 'Maks. 24 jam',
  },
  {
    id: 'acc-lurah',
    tierId: 15,
    name: 'Lurah & Kelurahan Selabatu',
    shortLabel: 'Lurah',
    roleTitle: 'Pemerintah Kelurahan',
    institution: 'Kelurahan Selabatu',
    region: 'Kel. Selabatu · Cikole',
    country: 'Indonesia',
    flag: '🇮🇩',
    scope: 'kampung',
    verification: 'komunitas',
    term: 'Aktif bertugas',
    bio: 'Layanan surat pengantar, drainase lingkungan, serta koordinasi langsung dengan pengurus RW dan RT setempat.',
    emblemShape: 'ribbon',
    bgColor: '#0d9488',
    accentColor: '#99f6e4',
    monogram: 'LR',
    responseSla: 'Maks. 24 jam',
  },
  {
    id: 'acc-kades',
    tierId: 17,
    name: 'Kepala Desa & Warga Kampung Maju',
    shortLabel: 'Kepala Desa',
    roleTitle: 'Pusat Komunikasi Desa',
    institution: 'Pemerintah Desa',
    region: 'Desa Kampung Maju',
    country: 'Indonesia',
    flag: '🇮🇩',
    scope: 'kampung',
    verification: 'simulasi',
    term: 'Periode desa berjalan',
    bio: 'Transparansi anggaran desa resmi, usulan jalan desa, penerangan, air bersih, bansos, kesehatan, dan pemberdayaan UMKM.',
    emblemShape: 'leaf',
    bgColor: '#15803d',
    accentColor: '#4ade80',
    monogram: 'KD',
    isLiveStrip: true,
    responseSla: 'Maks. 24 jam',
  },
  {
    id: 'acc-sekdes',
    tierId: 18,
    name: 'Sekretaris Desa (Sekdes)',
    shortLabel: 'Sekdes',
    roleTitle: 'Administrasi & Arsip Desa',
    institution: 'Sekretariat Desa',
    region: 'Desa Kampung Maju',
    country: 'Indonesia',
    flag: '🇮🇩',
    scope: 'kampung',
    verification: 'komunitas',
    term: 'Aktif bertugas',
    bio: 'Mengelola surat-menyurat, arsip musyawarah desa, serta penerusan dokumen aspirasi warga.',
    emblemShape: 'shield',
    bgColor: '#166534',
    accentColor: '#86efac',
    monogram: 'SD',
    responseSla: 'Maks. 24 jam',
  },
  {
    id: 'acc-perangkat',
    tierId: 19,
    name: 'Perangkat Desa & Pelayanan',
    shortLabel: 'Perangkat',
    roleTitle: 'Kasi Pelayanan & Kesra',
    institution: 'Pemerintah Desa',
    region: 'Desa Kampung Maju',
    country: 'Indonesia',
    flag: '🇮🇩',
    scope: 'kampung',
    verification: 'komunitas',
    term: 'Aktif bertugas',
    bio: 'Mendampingi warga terkait pendataan bantuan sosial, posyandu, pertanian, dan ketahanan pangan desa.',
    emblemShape: 'pulse',
    bgColor: '#14532d',
    accentColor: '#6ee7b7',
    monogram: 'PD',
    responseSla: 'Maks. 24 jam',
  },
  {
    id: 'acc-rw',
    tierId: 20,
    name: 'Ketua RW 04 Lingkungan Asri',
    shortLabel: 'Ketua RW',
    roleTitle: 'Koordinator Lingkungan RW',
    institution: 'Pengurus RW 04',
    region: 'RW 04 · Desa/Kelurahan',
    country: 'Indonesia',
    flag: '🇮🇩',
    scope: 'kampung',
    verification: 'komunitas',
    term: 'Masa bakti 2024–2027',
    bio: 'Informasi kerja bakti, keamanan siskamling, kebersihan drainase, dan eskalasi aspirasi RT tanpa membuka NIK warga.',
    emblemShape: 'tower',
    bgColor: '#047857',
    accentColor: '#a7f3d0',
    monogram: 'RW',
    responseSla: 'Same day',
  },
  {
    id: 'acc-rt',
    tierId: 21,
    name: 'Ketua RT 02 / RW 04',
    shortLabel: 'Ketua RT',
    roleTitle: 'Pengurus Lingkungan RT',
    institution: 'Pengurus RT 02',
    region: 'RT 02 / RW 04',
    country: 'Indonesia',
    flag: '🇮🇩',
    scope: 'kampung',
    verification: 'komunitas',
    term: 'Masa bakti berjalan',
    bio: 'Garda terdepan aduan warga soal lampu gang, sampah, saluran air, dan kegiatan sosial. Data pribadi warga otomatis dilindungi.',
    emblemShape: 'leaf',
    bgColor: '#0f766e',
    accentColor: '#5eead4',
    monogram: 'RT',
    responseSla: 'Same day',
  },
  {
    id: 'acc-mandor',
    tierId: 22,
    name: 'Mandor & Petugas Lapangan PU',
    shortLabel: 'Mandor',
    roleTitle: 'Pelaksana Proyek Lapangan',
    institution: 'Unit Konstruksi Wilayah',
    region: 'Ruas Jalan Utama & Jembatan',
    country: 'Indonesia',
    flag: '🇮🇩',
    scope: 'kampung',
    verification: 'komunitas',
    term: 'Proyek Q4 2026',
    bio: 'Melaporkan jadwal kerja, foto progres sebelum/sesudah, kebutuhan material, dan keselamatan kerja. Tanpa kewenangan pemerintahan.',
    emblemShape: 'hardhat',
    bgColor: '#b45309',
    accentColor: '#fde047',
    monogram: 'MP',
    responseSla: 'Laporan harian',
  },
  {
    id: 'acc-layanan',
    tierId: 23,
    name: 'Pusat Layanan Publik Terpadu',
    shortLabel: 'Layanan',
    roleTitle: 'Pengaduan Fasilitas Umum',
    institution: 'Layanan Publik Nasional',
    region: 'Seluruh Indonesia',
    country: 'Indonesia',
    flag: '🇮🇩',
    scope: 'indonesia',
    verification: 'simulasi',
    term: '24 Jam / 7 Hari',
    bio: 'Aduan cepat fasilitas kesehatan, pendidikan, lampu lalu lintas, transportasi umum, dan kebersihan fasilitas publik.',
    emblemShape: 'pulse',
    bgColor: '#059669',
    accentColor: '#ffffff',
    monogram: 'LP',
    responseSla: 'Maks. 24 jam',
  },
  {
    id: 'acc-dunia-jp',
    tierId: 24,
    name: 'Forum Antarnegara & Diaspora Dunia',
    shortLabel: 'Antar Negara',
    roleTitle: 'Jaringan Global Multi-Bahasa',
    institution: 'Diplomasi Publik & Diaspora',
    region: 'Asia · Amerika · Eropa · Timur Tengah',
    country: 'Multi-Negara',
    timezone: 'UTC / JST / WIB',
    flag: '🌍',
    scope: 'dunia',
    verification: 'komunitas',
    term: 'Kolaborasi internasional',
    bio: 'Menghubungkan perwakilan komunitas dan informasi layanan lintas negara dengan dukungan terjemahan ringkas dan penyesuaian zona waktu.',
    emblemShape: 'globe',
    bgColor: '#0f766e',
    accentColor: '#0ea5e9',
    monogram: 'AN',
    isLiveStrip: true,
    responseSla: 'Mengikuti zona waktu',
  },
];

export interface PublicFeedPost {
  id: string;
  accountId: string;
  author: string;
  role: string;
  flag: string;
  scope: GovScope;
  verification: VerificationStatus;
  time: string;
  category: string;
  text: string;
  translatedEn?: string;
  likes: number;
  liked?: boolean;
  ticketCode?: string;
  ticketStatus?: TicketStatus;
  officialReply?: {
    by: string;
    text: string;
    time: string;
  };
  comments: { id: string; by: string; text: string; time?: string }[];
  projectMeta?: {
    location: string;
    contractor: string;
    schedule: string;
    progressPct: number;
    beforeNote: string;
    afterNote: string;
    safetyStatus: string;
  };
}

export const INITIAL_PUBLIC_POSTS: PublicFeedPost[] = [
  {
    id: 'pub-0',
    accountId: 'acc-presiden',
    author: 'Kantor Presiden Republik Indonesia',
    role: 'Presiden RI · Materi Simulasi',
    flag: '🇮🇩',
    scope: 'indonesia',
    verification: 'simulasi',
    time: 'Aktif sekarang',
    category: 'Pelayanan publik',
    text: 'Selamat datang di kanal contoh Presiden & Pemerintah Indonesia di GENVAR WORD. Seluruh aspirasi rakyat dari RT/RW, desa, kota, daerah hingga diaspora dapat dikelompokkan melalui 12 jalur tematik nasional.',
    likes: 42500,
    ticketCode: 'GW-PKP-2026-0001',
    ticketStatus: 'Sedang ditangani',
    officialReply: {
      by: 'Staf Khusus (Simulasi)',
      text: 'Aspirasi prioritas masyarakat akan dirangkum secara terstruktur untuk rapat koordinasi nasional.',
      time: 'Baru saja',
    },
    comments: [
      { id: 'c0', by: 'Warga Nusantara', text: 'Rapi sekali, alur tiket 9 status sangat jelas dan transparan.', time: '5 mnt' },
    ],
  },
  {
    id: 'pub-1',
    accountId: 'acc-kemen-komdigi',
    author: 'Kantor Komunikasi Publik & Komdigi',
    role: 'Kementerian · 29+ Bidang',
    flag: '🇮🇩',
    scope: 'indonesia',
    verification: 'simulasi',
    time: '8 mnt',
    category: 'Pendidikan',
    text: 'Sampaikan usulan layanan kesehatan, pendidikan, dan digitalisasi desa Anda secara terbuka. Setiap laporan mendapat nomor tiket unik dan perlindungan data pribadi otomatis (NIK disamarkan).',
    likes: 18400,
    comments: [
      { id: 'c1', by: 'Raka Pratama', text: 'Sangat membantu pelaku UMKM daerah untuk terhubung ke kementerian terkait!', time: '4 mnt' },
    ],
  },
  {
    id: 'pub-2',
    accountId: 'acc-gubernur-jabar',
    author: 'Gubernur & Pemprov Jawa Barat',
    role: 'Gubernur / Daerah',
    flag: '🇮🇩',
    scope: 'provinsi',
    verification: 'simulasi',
    time: '12 mnt',
    category: 'Transportasi',
    text: 'Sesi Live Aspirasi sore ini membahas perbaikan transportasi ramah disabilitas dan pasar digital di 27 kota/kabupaten. Silakan daftarkan pertanyaan di tab Live Aspirasi.',
    likes: 6420,
    ticketCode: 'GW-PKP-2026-0042',
    ticketStatus: 'Diterima',
    comments: [
      { id: 'c2', by: 'Nabila Rahmawati', text: 'Mohon ditambah fasilitas jalur landai dan pemandu tuna netra di terminal kota.', time: '9 mnt' },
    ],
  },
  {
    id: 'pub-3',
    accountId: 'acc-walikota',
    author: 'Dina (Warga Sukabumi)',
    role: 'Masyarakat Kota · Eskalasi ke Pemkot',
    flag: '🇮🇩',
    scope: 'kota',
    verification: 'komunitas',
    time: '28 mnt',
    category: 'UMKM',
    text: 'Usulan untuk dinas pariwisata kota: penunjuk arah digital terhubung peta agar wisatawan mudah menemukan sentra kuliner UMKM di sekitar pusat kota.',
    likes: 2150,
    ticketCode: 'GW-PKP-2026-0108',
    ticketStatus: 'Diteruskan',
    officialReply: {
      by: 'Dinas Pariwisata Kota (Simulasi)',
      text: 'Terima kasih! Usulan telah diteruskan ke bidang ekonomi kreatif untuk pembahasan triwulan depan.',
      time: '15 mnt',
    },
    comments: [],
  },
  {
    id: 'pub-5',
    accountId: 'acc-kades',
    author: 'Kepala Desa & Warga Kampung Maju',
    role: 'Kampung / Desa',
    flag: '🇮🇩',
    scope: 'kampung',
    verification: 'simulasi',
    time: '45 mnt',
    category: 'Infrastruktur',
    text: 'Laporan panen raya padi organik & usulan perbaikan penerangan jalan kampung bersama warga. Ringkasan anggaran desa tersedia terbuka di profil Pemerintah Desa.',
    likes: 3890,
    comments: [],
  },
  {
    id: 'pub-mandor',
    accountId: 'acc-mandor',
    author: 'Mandor & Petugas Lapangan PU',
    role: 'Petugas Lapangan · Tanpa Kewenangan Pemerintah',
    flag: '🇮🇩',
    scope: 'kampung',
    verification: 'komunitas',
    time: '1 jam',
    category: 'Infrastruktur',
    text: 'Laporan progres perbaikan saluran air dan pengaspalan ruas jalan lingkungan. Seluruh pekerja menggunakan APD lengkap sesuai standar keselamatan kerja.',
    likes: 1240,
    projectMeta: {
      location: 'Jl. Melati RT 02 / RW 04 (Segment 120m)',
      contractor: 'CV Karya Mandiri (Penunjukan Resmi)',
      schedule: '20 Des – 30 Des 2026',
      progressPct: 75,
      beforeNote: 'Sebelum: Drainase tersumbat & aspal berlubang 18 titik.',
      afterNote: 'Sesudah (75%): Saluran dikeruk, pondasi cor selesai, siap pelapisan akhir.',
      safetyStatus: 'APD Lengkap · Rambu Terpasang',
    },
    comments: [],
  },
  {
    id: 'pub-4',
    accountId: 'acc-dunia-jp',
    author: 'Forum Antarnegara & Diaspora Dunia',
    role: 'Antar Negara / Multi-Bahasa',
    flag: '🌍',
    scope: 'dunia',
    verification: 'komunitas',
    time: '2 jam',
    category: 'Ekonomi',
    text: 'Salam dari komunitas lintas negara di Jepang (JST), Amerika (EST), Eropa (CET), dan Timur Tengah (AST). Siap berkolaborasi memajukan ekonomi kreatif dan informasi layanan warga global!',
    translatedEn: 'Greetings from cross-border communities in Japan (JST), the US (EST), Europe (CET), and the Middle East (AST). Ready to collaborate on creative economy and global public service info!',
    likes: 9380,
    comments: [],
  },
];

export interface AspirationTicket {
  id: string;
  code: string;
  title: string;
  description: string;
  category: string;
  scope: GovScope;
  targetTierId: number;
  targetLabel: string;
  escalationPath: string;
  status: TicketStatus;
  createdAt: string;
  updatedAt: string;
  privacyRedacted: boolean;
  noteFromOfficer?: string;
  extraCitizenNote?: string;
}

export const INITIAL_TICKETS: AspirationTicket[] = [
  {
    id: 'tkt-1',
    code: 'GW-PKP-2026-0108',
    title: 'Penunjuk arah digital sentra kuliner UMKM kota',
    description: 'Penambahan papan penunjuk arah & QR peta digital menuju sentra UMKM agar wisatawan mudah berkunjung.',
    category: 'UMKM',
    scope: 'kota',
    targetTierId: 11,
    targetLabel: 'Wali Kota & Pemkot Sukabumi',
    escalationPath: 'Warga → RT → RW → Kelurahan → Camat → Wali Kota',
    status: 'Diteruskan',
    createdAt: '24 Des 2026, 09:15',
    updatedAt: '25 Des 2026, 08:20',
    privacyRedacted: true,
    noteFromOfficer: 'Tiket telah diverifikasi dan diteruskan ke Dinas Pariwisata & Ekraf.',
  },
  {
    id: 'tkt-2',
    code: 'GW-PKP-2026-0042',
    title: 'Jalur landai disabilitas di terminal antar kota',
    description: 'Usulan penambahan ramp landai serta guiding block bagi penyandang disabilitas di akses masuk terminal.',
    category: 'Transportasi',
    scope: 'provinsi',
    targetTierId: 7,
    targetLabel: 'Gubernur & Pemprov Jawa Barat',
    escalationPath: 'Warga → Wali Kota → Gubernur',
    status: 'Sedang ditangani',
    createdAt: '22 Des 2026, 14:40',
    updatedAt: '25 Des 2026, 06:10',
    privacyRedacted: true,
    noteFromOfficer: 'Tim teknis Dinas Perhubungan sedang melakukan survei dimensi akses.',
  },
  {
    id: 'tkt-3',
    code: 'GW-PKP-2026-0019',
    title: 'Perbaikan 3 lampu jalan gang RT 02 / RW 04',
    description: 'Lampu penerangan di ujung gang mati sejak hujan lebat minggu lalu. Mohon penggantian bohlam LED.',
    category: 'Infrastruktur',
    scope: 'kampung',
    targetTierId: 21,
    targetLabel: 'Ketua RT 02 / RW 04',
    escalationPath: 'Warga → RT → RW → Kelurahan',
    status: 'Membutuhkan informasi tambahan',
    createdAt: '23 Des 2026, 19:05',
    updatedAt: '24 Des 2026, 20:30',
    privacyRedacted: true,
    noteFromOfficer: 'Mohon sebutkan nomor tiang listrik terdekat atau patokan rumah di ujung gang.',
  },
];

export interface LiveAspirationSession {
  id: string;
  title: string;
  hostName: string;
  hostAccountId: string;
  scope: GovScope;
  schedule: string;
  status: 'terjadwal' | 'berlangsung' | 'arsip';
  registeredCount: number;
  summary: string;
  questions: { id: string; by: string; text: string; status: 'moderasi' | 'disetujui' }[];
}

export const INITIAL_LIVE_SESSIONS: LiveAspirationSession[] = [
  {
    id: 'live-1',
    title: 'Live Aspirasi Nasional: 12 Jalur Layanan Publik',
    hostName: 'Kantor Presiden RI (Simulasi)',
    hostAccountId: 'acc-presiden',
    scope: 'indonesia',
    schedule: 'Hari ini · 19:30 WIB',
    status: 'terjadwal',
    registeredCount: 1284,
    summary: 'Sesi tanya jawab terbuka merangkum usulan prioritas di bidang pendidikan, kesehatan, dan UMKM.',
    questions: [
      { id: 'q1', by: 'Rani · Bandung', text: 'Bagaimana alur percepatan sertifikasi halal gratis bagi UMKM mikro desa?', status: 'disetujui' },
      { id: 'q2', by: 'Bima · Makassar', text: 'Kapan perluasan internet desa tahap berikutnya dimulai?', status: 'moderasi' },
    ],
  },
  {
    id: 'live-2',
    title: 'Forum Gubernur: Transportasi Ramah Disabilitas',
    hostName: 'Pemprov Jawa Barat (Simulasi)',
    hostAccountId: 'acc-gubernur-jabar',
    scope: 'provinsi',
    schedule: 'Besok · 16:00 WIB',
    status: 'terjadwal',
    registeredCount: 642,
    summary: 'Diskusi langsung bersama Dinas Perhubungan provinsi membahas akses terminal dan halte inklusif.',
    questions: [
      { id: 'q3', by: 'Nabila · Sukabumi', text: 'Apakah terminal kota masuk prioritas jalur landai 2027?', status: 'disetujui' },
    ],
  },
  {
    id: 'live-3',
    title: 'Arsip: Musyawarah Desa Transparansi Anggaran 2026',
    hostName: 'Kepala Desa Kampung Maju (Simulasi)',
    hostAccountId: 'acc-kades',
    scope: 'kampung',
    schedule: '18 Des 2026 · Selesai',
    status: 'arsip',
    registeredCount: 186,
    summary: 'Ringkasan: disepakati prioritas saluran air bersih dusun 2, perbaikan 120m jalan lingkungan, dan pelatihan koperasi desa.',
    questions: [],
  },
];

export interface PublicCommsEntity {
  name: string;
  group: string;
  recordsLabel: string;
}

export const DB_25_ENTITIES: PublicCommsEntity[] = [
  { name: 'citizens', group: 'Pengguna', recordsLabel: 'Terenkripsi (NIK disembunyikan)' },
  { name: 'official_accounts', group: 'Pemerintahan', recordsLabel: '18 akun unik contoh' },
  { name: 'ministries', group: 'Pemerintahan', recordsLabel: '29 bidang aktif' },
  { name: 'state_agencies', group: 'Pemerintahan', recordsLabel: '11 lembaga negara' },
  { name: 'provinces', group: 'Wilayah', recordsLabel: 'Struktur 38 provinsi' },
  { name: 'cities_regencies', group: 'Wilayah', recordsLabel: '514 kota/kabupaten' },
  { name: 'districts', group: 'Wilayah', recordsLabel: 'Direktori kecamatan' },
  { name: 'villages', group: 'Wilayah', recordsLabel: 'Desa & kelurahan' },
  { name: 'rt_rw_units', group: 'Wilayah', recordsLabel: 'Privasi warga terjaga' },
  { name: 'field_projects', group: 'Lapangan', recordsLabel: 'Foto sebelum/sesudah' },
  { name: 'foreign_missions', group: 'Global', recordsLabel: 'Multi-bahasa & zona waktu' },
  { name: 'aspirations', group: 'Komunikasi', recordsLabel: 'Feed terbuka' },
  { name: 'tickets', group: 'Komunikasi', recordsLabel: '9 status pelacakan' },
  { name: 'ticket_events', group: 'Komunikasi', recordsLabel: 'Riwayat eskalasi' },
  { name: 'official_replies', group: 'Komunikasi', recordsLabel: 'Tanggapan berlabel' },
  { name: 'comments', group: 'Interaksi', recordsLabel: 'Termoderasi' },
  { name: 'likes', group: 'Interaksi', recordsLabel: 'Dukungan warga' },
  { name: 'bookmarks', group: 'Interaksi', recordsLabel: 'Tersimpan lokal' },
  { name: 'live_sessions', group: 'Live', recordsLabel: 'Jadwal & arsip' },
  { name: 'live_questions', group: 'Live', recordsLabel: 'Antrean moderasi' },
  { name: 'announcements', group: 'Publikasi', recordsLabel: 'Pengumuman resmi' },
  { name: 'verification_docs', group: 'Keamanan', recordsLabel: 'Pemeriksaan kewenangan' },
  { name: 'audit_logs', group: 'Keamanan', recordsLabel: 'Catatan perubahan' },
  { name: 'privacy_redactions', group: 'Keamanan', recordsLabel: 'Masking NIK/HP otomatis' },
  { name: 'ai_summaries', group: 'AI Asisten', recordsLabel: 'Klasifikasi lokal aman' },
];

export function redactPrivateData(text: string): { redacted: string; foundPrivate: boolean } {
  let foundPrivate = false;
  // Mask 16-digit NIK or long ID numbers
  const afterNik = text.replace(/\b\d{16}\b/g, () => {
    foundPrivate = true;
    return '[NIK-TERLINDUNGI]';
  });
  // Mask Indonesian phone numbers (08xx / +628xx)
  const afterPhone = afterNik.replace(/(?:\+62|62|0)8\d{7,12}\b/g, () => {
    foundPrivate = true;
    return '[NO-HP-TERLINDUNGI]';
  });
  return { redacted: afterPhone, foundPrivate };
}

export function suggestRoutingForAspiration(
  text: string,
  existingTickets: AspirationTicket[]
): {
  category: string;
  targetAccount: OfficialAccount;
  escalationPath: string;
  duplicateMatch?: AspirationTicket;
  summary: string;
} {
  const lower = text.toLowerCase();
  let category = 'Pelayanan publik';
  let accountId = 'acc-layanan';
  let escalationPath = 'Warga → RT → RW → Desa/Kelurahan → Camat → Bupati/Wali Kota → Instansi Nasional';

  if (/(jalan|lampu|drainase|jembatan|lubang|saluran|air bersih|trotoar)/.test(lower)) {
    category = 'Infrastruktur';
    accountId = /(gang|rt|rw|kampung|desa)/.test(lower) ? 'acc-rt' : 'acc-mandor';
    escalationPath = 'Warga → RT → RW → Desa/Kelurahan → Camat → Dinas PU';
  } else if (/(umkm|kuliner|dagang|modal|koperasi|pasar)/.test(lower)) {
    category = 'UMKM';
    accountId = 'acc-walikota';
    escalationPath = 'Warga → Kelurahan → Dinas Koperasi & UMKM → Kementerian UMKM';
  } else if (/(sekolah|guru|beasiswa|pendidikan|kampus|buku)/.test(lower)) {
    category = 'Pendidikan';
    accountId = 'acc-kemen-komdigi';
    escalationPath = 'Warga → Dinas Pendidikan → Kementerian Pendidikan';
  } else if (/(sakit|rumah sakit|puskesmas|bpjs|kesehatan|vaksin|obat)/.test(lower)) {
    category = 'Kesehatan';
    accountId = 'acc-kemen-komdigi';
    escalationPath = 'Warga → Puskesmas → Dinas Kesehatan → Kementerian Kesehatan';
  } else if (/(bus|terminal|kereta|transport|disabilitas|halte|parkir)/.test(lower)) {
    category = 'Transportasi';
    accountId = 'acc-gubernur-jabar';
    escalationPath = 'Warga → Wali Kota → Gubernur → Kementerian Perhubungan';
  } else if (/(padi|petani|pupuk|irigasi|panen|tani)/.test(lower)) {
    category = 'Pertanian';
    accountId = 'acc-kades';
    escalationPath = 'Warga → Kepala Desa → Dinas Pertanian → Kementerian Pertanian';
  } else if (/(luar negeri|diaspora|jepang|korea|amerika|eropa|arab|paspor|kbri)/.test(lower)) {
    category = 'Ekonomi';
    accountId = 'acc-dunia-jp';
    escalationPath = 'Warga → Forum Antarnegara → Kementerian Luar Negeri';
  } else if (/(sampah|banjir|sungai|hutan|polusi|lingkungan)/.test(lower)) {
    category = 'Lingkungan';
    accountId = 'acc-rw';
    escalationPath = 'Warga → RT → RW → Kelurahan → Dinas Lingkungan Hidup';
  } else if (/(bansos|bantuan|kesejahteraan|pkh|lansia)/.test(lower)) {
    category = 'Kesejahteraan';
    accountId = 'acc-perangkat';
    escalationPath = 'Warga → RT → Perangkat Desa → Dinas Sosial → Kementerian Sosial';
  } else if (/(kerja|lowongan|phk|upah|buruh)/.test(lower)) {
    category = 'Lapangan kerja';
    accountId = 'acc-bupati';
    escalationPath = 'Warga → Disnaker Daerah → Kementerian Ketenagakerjaan';
  } else if (/(hukum|maladministrasi|pungli|polisi|keamanan|ronda)/.test(lower)) {
    category = 'Hukum & keamanan';
    accountId = 'acc-ombudsman';
    escalationPath = 'Warga → Ombudsman RI / Instansi Pengawas Resmi';
  } else if (/(presiden|nasional|negara|kabinet)/.test(lower)) {
    category = 'Pelayanan publik';
    accountId = 'acc-presiden';
    escalationPath = 'Warga → Instansi Nasional → Kantor Presiden RI';
  }

  const targetAccount =
    OFFICIAL_ACCOUNTS.find((a) => a.id === accountId) || OFFICIAL_ACCOUNTS[0];

  const words = lower
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4);

  let duplicateMatch: AspirationTicket | undefined;
  let bestScore = 0;
  for (const tkt of existingTickets) {
    const tWords = `${tkt.title} ${tkt.description}`.toLowerCase();
    const score = words.filter((w) => tWords.includes(w)).length;
    if (score >= 2 && score > bestScore) {
      bestScore = score;
      duplicateMatch = tkt;
    }
  }

  const trimmed = text.trim();
  const summary =
    trimmed.length > 90 ? `${trimmed.slice(0, 90).trim()}...` : trimmed || 'Belum ada teks aspirasi.';

  return { category, targetAccount, escalationPath, duplicateMatch, summary };
}
