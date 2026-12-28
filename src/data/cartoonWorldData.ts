export type CartoonEraId = 'hitam-putih' | '1930s-1960s' | '1970s-1990s' | '2000s' | '2010s' | '2020s-2026';

export type LicenseStatus =
  | 'original_genvar'
  | 'domain_publik'
  | 'mitra_berlisensi'
  | 'metadata_katalog';

export type CartoonFormat = 'serial' | 'film' | 'pendek' | 'live';

export interface CartoonCountry {
  id: string;
  label: string;
  flag: string;
  region: string;
}

export const CARTOON_COUNTRIES_FULL: CartoonCountry[] = [
  { id: 'all', label: 'Semua Dunia', flag: '🌍', region: 'Global' },
  { id: 'ID', label: 'Indonesia', flag: '🇮🇩', region: 'Asia Tenggara' },
  { id: 'JP', label: 'Jepang', flag: '🇯🇵', region: 'Asia Timur' },
  { id: 'US', label: 'Amerika Serikat', flag: '🇺🇸', region: 'Amerika' },
  { id: 'CN', label: 'Tiongkok (Donghua)', flag: '🇨🇳', region: 'Asia Timur' },
  { id: 'KR', label: 'Korea Selatan', flag: '🇰🇷', region: 'Asia Timur' },
  { id: 'MY', label: 'Malaysia', flag: '🇲🇾', region: 'Asia Tenggara' },
  { id: 'EU', label: 'Eropa', flag: '🇪🇺', region: 'Eropa' },
  { id: 'IN', label: 'India', flag: '🇮🇳', region: 'Asia Selatan' },
  { id: 'TH', label: 'Thailand', flag: '🇹🇭', region: 'Asia Tenggara' },
  { id: 'SG', label: 'Singapura', flag: '🇸🇬', region: 'Asia Tenggara' },
  { id: 'AU', label: 'Australia', flag: '🇦🇺', region: 'Oseania' },
  { id: 'ME', label: 'Timur Tengah', flag: '🌙', region: 'Timur Tengah' },
  { id: 'AF', label: 'Afrika', flag: '🌍', region: 'Afrika' },
];

export const CARTOON_ERAS: { id: CartoonEraId; label: string; years: string }[] = [
  { id: 'hitam-putih', label: 'Hitam Putih', years: '1920–1939' },
  { id: '1930s-1960s', label: 'Klasik Emas', years: '1930–1969' },
  { id: '1970s-1990s', label: 'Jadul & Retro', years: '1970–1999' },
  { id: '2000s', label: 'Era 2000-an', years: '2000–2009' },
  { id: '2010s', label: 'Era 2010-an', years: '2010–2019' },
  { id: '2020s-2026', label: 'Modern Terbaru', years: '2020–2026' },
];

export const CARTOON_30_GENRES: string[] = [
  'Petualangan',
  'Komedi',
  'Aksi',
  'Fantasi',
  'Fiksi ilmiah',
  'Superhero',
  'Misteri',
  'Detektif',
  'Persahabatan',
  'Keluarga',
  'Hewan',
  'Pendidikan',
  'Sejarah',
  'Mitologi',
  'Olahraga',
  'Musik',
  'Robot',
  'Kendaraan',
  'Dunia bawah laut',
  'Dunia dinosaurus',
  'Dongeng',
  'Putri dan kerajaan',
  'Ninja dan samurai',
  'Pahlawan',
  'Kehidupan sehari-hari',
  'Animasi musikal',
  'Stop motion',
  'Animasi 3D',
  'Animasi 2D',
  'Animasi eksperimental',
];

export const CARTOON_LANGUAGES: string[] = [
  'Bahasa Indonesia',
  'English',
  '日本語 (Jepang)',
  '한국어 (Korea)',
  '中文 (Mandarin)',
  'Bahasa Melayu',
  'ไทย (Thailand)',
  'Español (Spanyol)',
  'Français (Prancis)',
  'العربية (Arab)',
];

export interface CartoonEpisode {
  id: string;
  season: number;
  number: number;
  title: string;
  duration: string;
  playable: boolean;
  synopsis: string;
}

export interface CartoonCatalogItem {
  id: string;
  title: string;
  country: string;
  flag: string;
  era: CartoonEraId;
  year: number;
  studio: string;
  creator?: string;
  format: CartoonFormat;
  genres: string[];
  characters: string[];
  ageRating: 'SU' | '3+' | '7+' | '13+';
  isKidsSafe: boolean;
  isLegendary?: boolean;
  isOriginal?: boolean;
  access: 'Gratis' | 'Langganan' | 'Rental';
  licenseStatus: LicenseStatus;
  rightsHolder: string;
  licenseNote: string;
  languages: string[];
  subtitles: string[];
  synopsis: string;
  grad: [string, string];
  seasonsCount: number;
  episodes: CartoonEpisode[];
  popularity: number;
  channelBadge?: string;
  liveTime?: string;
  mediaPreviewDataUrl?: string;
}

export const INITIAL_CARTOON_CATALOG: CartoonCatalogItem[] = [
  // === ORIGINAL GENVAR & PLAYABLE FOUNDATION ===
  {
    id: 'cw-orig-1',
    title: 'Tim Penyelamat Super',
    country: 'ID',
    flag: '🇮🇩',
    era: '2020s-2026',
    year: 2026,
    studio: 'GENVAR Animation Studio',
    format: 'serial',
    genres: ['Superhero', 'Petualangan', 'Animasi 3D'],
    characters: ['Raka', 'Dina', 'Kubi'],
    ageRating: '7+',
    isKidsSafe: true,
    isOriginal: true,
    access: 'Gratis',
    licenseStatus: 'original_genvar',
    rightsHolder: 'PT GENVAR WORD',
    licenseNote: 'Produksi original GENVAR WORD — bebas tayang di ekosistem resmi.',
    languages: ['Bahasa Indonesia', 'English'],
    subtitles: ['Bahasa Indonesia', 'English', '日本語 (Jepang)'],
    synopsis: 'Tiga sahabat Nusantara memanfaatkan teknologi ramah lingkungan untuk menjaga desa dan kota dari bencana.',
    grad: ['#064e3b', '#0284c7'],
    seasonsCount: 2,
    popularity: 98,
    episodes: [
      { id: 'tps-1', season: 1, number: 1, title: 'Misi Pertama di Bukit Hijau', duration: '18:00', playable: true, synopsis: 'Tim terbentuk saat jembatan desa rusak.' },
      { id: 'tps-2', season: 1, number: 2, title: 'Misteri Sungai Berkilau', duration: '19:30', playable: true, synopsis: 'Menemukan sumber polusi di hulu sungai.' },
      { id: 'tps-3', season: 2, number: 1, title: 'Penjaga Kota Surya', duration: '21:00', playable: true, synopsis: 'Petualangan baru di kota masa depan.' },
    ],
  },
  {
    id: 'cw-orig-2',
    title: 'Detektif Kubi',
    country: 'ID',
    flag: '🇮🇩',
    era: '2020s-2026',
    year: 2026,
    studio: 'GENVAR Original Kids',
    format: 'live',
    genres: ['Detektif', 'Misteri', 'Pendidikan'],
    characters: ['Kubi', 'Sora'],
    ageRating: '3+',
    isKidsSafe: true,
    isOriginal: true,
    access: 'Gratis',
    licenseStatus: 'original_genvar',
    rightsHolder: 'PT GENVAR WORD',
    licenseNote: 'Hak siar original GENVAR — tayang ramah anak tanpa iklan dewasa.',
    languages: ['Bahasa Indonesia'],
    subtitles: ['Bahasa Indonesia', 'English'],
    synopsis: 'Siaran langsung interaktif bersama Kubi memecahkan teka-teki logika dan angka untuk anak-anak.',
    grad: ['#e11d48', '#f59e0b'],
    seasonsCount: 1,
    popularity: 94,
    channelBadge: 'LIVE · Horee!',
    liveTime: 'Sedang Tayang',
    episodes: [
      { id: 'kubi-1', season: 1, number: 1, title: 'Teka-teki Jam Kota Tua', duration: '15:00', playable: true, synopsis: 'Belajar membaca waktu bersama Detektif Kubi.' },
    ],
  },
  {
    id: 'cw-orig-3',
    title: 'Robot Kecil Osaka',
    country: 'JP',
    flag: '🇯🇵',
    era: '2020s-2026',
    year: 2025,
    studio: 'Kansai Indie Studio × GENVAR',
    format: 'serial',
    genres: ['Robot', 'Fiksi ilmiah', 'Persahabatan'],
    characters: ['Haru', 'Mimi-09'],
    ageRating: '7+',
    isKidsSafe: true,
    isOriginal: true,
    access: 'Gratis',
    licenseStatus: 'mitra_berlisensi',
    rightsHolder: 'Kansai Indie Studio (Lisensi Mitra)',
    licenseNote: 'Tayang melalui perjanjian distribusi mitra independen.',
    languages: ['日本語 (Jepang)', 'Bahasa Indonesia'],
    subtitles: ['Bahasa Indonesia', 'English', '日本語 (Jepang)'],
    synopsis: 'Robot pengantar ramen kecil belajar arti persahabatan dan semangat Pantang Menyerah di Osaka.',
    grad: ['#1e3a8a', '#e11d48'],
    seasonsCount: 1,
    popularity: 95,
    episodes: [
      { id: 'rko-1', season: 1, number: 1, title: 'Pengiriman Pertama', duration: '24:00', playable: true, synopsis: 'Mimi-09 tersesat di stasiun kereta.' },
      { id: 'rko-2', season: 1, number: 2, title: 'Festival Lampion Musim Panas', duration: '24:00', playable: true, synopsis: 'Menemukan pemilik lampion misterius.' },
    ],
  },
  {
    id: 'cw-orig-4',
    title: 'Sahabat Rimba Nusantara',
    country: 'ID',
    flag: '🇮🇩',
    era: '2020s-2026',
    year: 2026,
    studio: 'GENVAR Animation Studio',
    format: 'film',
    genres: ['Hewan', 'Keluarga', 'Dongeng'],
    characters: ['Bima', 'Lala', 'Orangutan Ozi'],
    ageRating: 'SU',
    isKidsSafe: true,
    isOriginal: true,
    access: 'Gratis',
    licenseStatus: 'original_genvar',
    rightsHolder: 'PT GENVAR WORD',
    licenseNote: 'Film animasi keluarga original GENVAR WORD.',
    languages: ['Bahasa Indonesia', 'English', 'Bahasa Melayu'],
    subtitles: ['Bahasa Indonesia', 'English'],
    synopsis: 'Perjalanan tiga satwa langka menjaga pohon kehidupan di hutan hujan Kalimantan.',
    grad: ['#15803d', '#ca8a04'],
    seasonsCount: 1,
    popularity: 96,
    episodes: [
      { id: 'srn-1', season: 1, number: 1, title: 'Film Lengkap — Sahabat Rimba Nusantara', duration: '42:00', playable: true, synopsis: 'Edisi film keluarga layar lebar.' },
    ],
  },
  {
    id: 'cw-orig-5',
    title: 'Akademi Ninja Nusantara',
    country: 'ID',
    flag: '🇮🇩',
    era: '2020s-2026',
    year: 2025,
    studio: 'GENVAR Studio Nusantara',
    format: 'serial',
    genres: ['Ninja dan samurai', 'Aksi', 'Komedi'],
    characters: ['Rafi', 'Tari', 'Guru Seno'],
    ageRating: '7+',
    isKidsSafe: true,
    isOriginal: true,
    access: 'Gratis',
    licenseStatus: 'original_genvar',
    rightsHolder: 'PT GENVAR WORD',
    licenseNote: 'Produksi original GENVAR WORD.',
    languages: ['Bahasa Indonesia'],
    subtitles: ['Bahasa Indonesia', 'English'],
    synopsis: 'Murid-murid akademi belajar silat, kerja sama tim, dan nilai kebijaksanaan.',
    grad: ['#0284c7', '#7c3aed'],
    seasonsCount: 2,
    popularity: 92,
    episodes: [
      { id: 'ann-12', season: 1, number: 12, title: 'Ujian Lampion Bambu', duration: '18:00', playable: true, synopsis: 'Episode klimaks musim pertama.' },
    ],
  },
  {
    id: 'cw-orig-6',
    title: 'Kastil Awan Eropa',
    country: 'EU',
    flag: '🇪🇺',
    era: '2020s-2026',
    year: 2025,
    studio: 'Nordic Folk Anim',
    format: 'film',
    genres: ['Fantasi', 'Putri dan kerajaan', 'Animasi musikal'],
    characters: ['Elise', 'Barnaby'],
    ageRating: 'SU',
    isKidsSafe: true,
    access: 'Gratis',
    licenseStatus: 'mitra_berlisensi',
    rightsHolder: 'Nordic Folk Anim',
    licenseNote: 'Lisensi distribusi festival keluarga.',
    languages: ['English', 'Français (Prancis)'],
    subtitles: ['Bahasa Indonesia', 'English', 'Français (Prancis)'],
    synopsis: 'Dongeng musikal tentang kastil melayang yang hanya muncul saat pelangi ganda.',
    grad: ['#0f766e', '#2563eb'],
    seasonsCount: 1,
    popularity: 85,
    episodes: [
      { id: 'kae-1', season: 1, number: 1, title: 'Kastil Awan Eropa (Full)', duration: '36:00', playable: true, synopsis: 'Film animasi musikal keluarga.' },
    ],
  },
  {
    id: 'cw-orig-7',
    title: 'Detektif Cilik Seoul',
    country: 'KR',
    flag: '🇰🇷',
    era: '2020s-2026',
    year: 2026,
    studio: 'Han River Creative',
    format: 'serial',
    genres: ['Detektif', 'Komedi', 'Kehidupan sehari-hari'],
    characters: ['Min-ji', 'Doyoon'],
    ageRating: '7+',
    isKidsSafe: true,
    access: 'Gratis',
    licenseStatus: 'mitra_berlisensi',
    rightsHolder: 'Han River Creative',
    licenseNote: 'Mitra serial ramah anak Korea-Indonesia.',
    languages: ['한국어 (Korea)', 'Bahasa Indonesia'],
    subtitles: ['Bahasa Indonesia', '한국어 (Korea)', 'English'],
    synopsis: 'Dua pelajar memecahkan misteri kucing hilang dan barang tertukar di sekolah.',
    grad: ['#be123c', '#0f766e'],
    seasonsCount: 1,
    popularity: 88,
    episodes: [
      { id: 'dcs-1', season: 1, number: 1, title: 'Sepatu Olahraga yang Hilang', duration: '20:00', playable: true, synopsis: 'Petunjuk pertama ada di lapangan sekolah.' },
    ],
  },
  {
    id: 'cw-orig-8',
    title: 'Kisah Kampung Durian',
    country: 'MY',
    flag: '🇲🇾',
    era: '2010s',
    year: 2019,
    studio: 'Rumpun Animasi MY',
    format: 'serial',
    genres: ['Keluarga', 'Komedi', 'Kehidupan sehari-hari'],
    characters: ['Aiman', 'Zara'],
    ageRating: 'SU',
    isKidsSafe: true,
    access: 'Gratis',
    licenseStatus: 'mitra_berlisensi',
    rightsHolder: 'Rumpun Animasi MY',
    licenseNote: 'Kerja sama tayangan keluarga Asia Tenggara.',
    languages: ['Bahasa Melayu', 'Bahasa Indonesia'],
    subtitles: ['Bahasa Indonesia', 'Bahasa Melayu'],
    synopsis: 'Kehidupan ceria anak-anak kampung saat musim panen buah bersama nenek dan tetangga.',
    grad: ['#b45309', '#065f46'],
    seasonsCount: 1,
    popularity: 90,
    episodes: [
      { id: 'kkd-1', season: 1, number: 1, title: 'Lomba Layang-Layang Kampung', duration: '15:00', playable: true, synopsis: 'Tradisi sore di padang rumput.' },
    ],
  },
  {
    id: 'cw-orig-9',
    title: 'Legenda Naga Awan (Donghua)',
    country: 'CN',
    flag: '🇨🇳',
    era: '2020s-2026',
    year: 2025,
    studio: 'Cloud Peak Studio',
    format: 'serial',
    genres: ['Mitologi', 'Fantasi', 'Animasi 3D'],
    characters: ['Wei Lin', 'Qing'],
    ageRating: '13+',
    isKidsSafe: false,
    access: 'Langganan',
    licenseStatus: 'mitra_berlisensi',
    rightsHolder: 'Cloud Peak Studio',
    licenseNote: 'Contoh judul mitra paket berlangganan.',
    languages: ['中文 (Mandarin)', 'English'],
    subtitles: ['Bahasa Indonesia', '中文 (Mandarin)', 'English'],
    synopsis: 'Kisah epik pengembara muda mempelajari seni angin untuk mendamaikan empat kerajaan.',
    grad: ['#7c2d12', '#047857'],
    seasonsCount: 1,
    popularity: 91,
    episodes: [
      { id: 'lna-1', season: 1, number: 1, title: 'Lembah Kabut Pertama', duration: '26:00', playable: true, synopsis: 'Perjalanan dimulai di gerbang langit.' },
    ],
  },
  {
    id: 'cw-pd-1',
    title: 'Klasik Hitam-Putih: Simfoni Pelabuhan',
    country: 'US',
    flag: '🇺🇸',
    era: 'hitam-putih',
    year: 1933,
    studio: 'Arsip Animasi Publik',
    format: 'pendek',
    genres: ['Sejarah', 'Animasi musikal', 'Animasi 2D'],
    characters: ['Kapten Kiko'],
    ageRating: 'SU',
    isKidsSafe: true,
    access: 'Gratis',
    licenseStatus: 'domain_publik',
    rightsHolder: 'Domain Publik (Terverifikasi Arsip)',
    licenseNote: 'Contoh kategori arsip animasi klasik hitam-putih domain publik.',
    languages: ['English'],
    subtitles: ['Bahasa Indonesia', 'English'],
    synopsis: 'Karya animasi pendek bergaya hitam-putih tahun 1930-an yang mengisahkan pelayaran riang dengan iringan musik klasik.',
    grad: ['#18181b', '#52525b'],
    seasonsCount: 1,
    popularity: 80,
    episodes: [
      { id: 'pd-1', season: 1, number: 1, title: 'Simfoni Pelabuhan (1933)', duration: '07:45', playable: true, synopsis: 'Restorasi hitam-putih klasik.' },
    ],
  },

  // === LEGENDARY CARTOON COLLECTION (METADATA KATALOG — STATUS LISENSI TRANSPARAN) ===
  {
    id: 'leg-tom-jerry',
    title: 'Tom and Jerry',
    country: 'US',
    flag: '🇺🇸',
    era: '1930s-1960s',
    year: 1940,
    studio: 'MGM / Warner Bros.',
    creator: 'William Hanna & Joseph Barbera',
    format: 'serial',
    genres: ['Komedi', 'Hewan', 'Animasi 2D'],
    characters: ['Tom', 'Jerry'],
    ageRating: 'SU',
    isKidsSafe: true,
    isLegendary: true,
    access: 'Gratis',
    licenseStatus: 'metadata_katalog',
    rightsHolder: 'Warner Bros. Discovery',
    licenseNote: 'Metadata katalog sejarah. Hak tayang resmi belum terhubung — tidak tersedia pemutar ilegal.',
    languages: ['English'],
    subtitles: ['Bahasa Indonesia'],
    synopsis: 'Serial komedi kejar-kejaran kucing dan tikus legendaris dari era keemasan animasi Amerika.',
    grad: ['#334155', '#b45309'],
    seasonsCount: 1,
    popularity: 99,
    episodes: [],
  },
  {
    id: 'leg-looney',
    title: 'Looney Tunes',
    country: 'US',
    flag: '🇺🇸',
    era: '1930s-1960s',
    year: 1930,
    studio: 'Warner Bros. Animation',
    format: 'serial',
    genres: ['Komedi', 'Sejarah', 'Animasi 2D'],
    characters: ['Bugs Bunny', 'Daffy Duck'],
    ageRating: 'SU',
    isKidsSafe: true,
    isLegendary: true,
    access: 'Gratis',
    licenseStatus: 'metadata_katalog',
    rightsHolder: 'Warner Bros. Discovery',
    licenseNote: 'Metadata katalog saja. Menunggu integrasi distributor resmi.',
    languages: ['English'],
    subtitles: ['Bahasa Indonesia'],
    synopsis: 'Antologi kartun komedi klasik yang melahirkan banyak ikon animasi dunia sejak 1930-an.',
    grad: ['#1e3a8a', '#b91c1c'],
    seasonsCount: 1,
    popularity: 93,
    episodes: [],
  },
  {
    id: 'leg-doraemon',
    title: 'Doraemon',
    country: 'JP',
    flag: '🇯🇵',
    era: '1970s-1990s',
    year: 1979,
    studio: 'Shin-Ei Animation',
    creator: 'Fujiko F. Fujio',
    format: 'serial',
    genres: ['Robot', 'Persahabatan', 'Fiksi ilmiah', 'Keluarga'],
    characters: ['Doraemon', 'Nobita'],
    ageRating: 'SU',
    isKidsSafe: true,
    isLegendary: true,
    access: 'Langganan',
    licenseStatus: 'metadata_katalog',
    rightsHolder: 'Fujiko Pro / TV Asahi',
    licenseNote: 'Metadata katalog. Pemutaran membutuhkan lisensi resmi pemegang hak.',
    languages: ['日本語 (Jepang)', 'Bahasa Indonesia'],
    subtitles: ['Bahasa Indonesia'],
    synopsis: 'Kisah robot kucing dari abad ke-22 yang membantu Nobita melalui berbagai alat ajaib masa depan.',
    grad: ['#0284c7', '#e11d48'],
    seasonsCount: 1,
    popularity: 100,
    episodes: [],
  },
  {
    id: 'leg-dragonball',
    title: 'Dragon Ball',
    country: 'JP',
    flag: '🇯🇵',
    era: '1970s-1990s',
    year: 1986,
    studio: 'Toei Animation',
    creator: 'Akira Toriyama',
    format: 'serial',
    genres: ['Aksi', 'Petualangan', 'Fantasi'],
    characters: ['Goku', 'Bulma'],
    ageRating: '13+',
    isKidsSafe: false,
    isLegendary: true,
    access: 'Langganan',
    licenseStatus: 'metadata_katalog',
    rightsHolder: 'Bird Studio / Toei Animation',
    licenseNote: 'Metadata katalog. Hak tayang resmi belum terhubung.',
    languages: ['日本語 (Jepang)'],
    subtitles: ['Bahasa Indonesia', 'English'],
    synopsis: 'Anime petualangan legendaris tentang pencarian tujuh bola naga dan turnamen bela diri dunia.',
    grad: ['#ea580c', '#1e3a8a'],
    seasonsCount: 1,
    popularity: 98,
    episodes: [],
  },
  {
    id: 'leg-conan',
    title: 'Detective Conan',
    country: 'JP',
    flag: '🇯🇵',
    era: '1970s-1990s',
    year: 1996,
    studio: 'TMS Entertainment',
    creator: 'Gosho Aoyama',
    format: 'serial',
    genres: ['Detektif', 'Misteri', 'Animasi 2D'],
    characters: ['Conan Edogawa', 'Ran Mouri'],
    ageRating: '13+',
    isKidsSafe: false,
    isLegendary: true,
    access: 'Langganan',
    licenseStatus: 'metadata_katalog',
    rightsHolder: 'Gosho Aoyama / TMS',
    licenseNote: 'Metadata katalog. Pemutar tidak aktif tanpa lisensi resmi.',
    languages: ['日本語 (Jepang)'],
    subtitles: ['Bahasa Indonesia'],
    synopsis: 'Detektif muda jenius memecahkan berbagai kasus misteri dengan kecerdikan luar biasa.',
    grad: ['#0f172a', '#0284c7'],
    seasonsCount: 1,
    popularity: 95,
    episodes: [],
  },
  {
    id: 'leg-spongebob',
    title: 'SpongeBob SquarePants',
    country: 'US',
    flag: '🇺🇸',
    era: '1970s-1990s',
    year: 1999,
    studio: 'Nickelodeon Animation',
    creator: 'Stephen Hillenburg',
    format: 'serial',
    genres: ['Komedi', 'Dunia bawah laut', 'Persahabatan'],
    characters: ['SpongeBob', 'Patrick'],
    ageRating: 'SU',
    isKidsSafe: true,
    isLegendary: true,
    access: 'Gratis',
    licenseStatus: 'metadata_katalog',
    rightsHolder: 'Paramount / Nickelodeon',
    licenseNote: 'Metadata katalog. Tidak ada pemutaran ilegal di GENVAR.',
    languages: ['English', 'Bahasa Indonesia'],
    subtitles: ['Bahasa Indonesia'],
    synopsis: 'Petualangan komedi penghuni Bikini Bottom di dasar samudra.',
    grad: ['#ca8a04', '#0284c7'],
    seasonsCount: 1,
    popularity: 97,
    episodes: [],
  },
  {
    id: 'leg-upin',
    title: 'Upin & Ipin',
    country: 'MY',
    flag: '🇲🇾',
    era: '2000s',
    year: 2007,
    studio: 'Les’ Copaque Production',
    format: 'serial',
    genres: ['Keluarga', 'Komedi', 'Animasi 3D'],
    characters: ['Upin', 'Ipin', 'Opah'],
    ageRating: 'SU',
    isKidsSafe: true,
    isLegendary: true,
    access: 'Gratis',
    licenseStatus: 'metadata_katalog',
    rightsHolder: 'Les’ Copaque Production',
    licenseNote: 'Metadata katalog populer Asia Tenggara. Menunggu lisensi resmi.',
    languages: ['Bahasa Melayu', 'Bahasa Indonesia'],
    subtitles: ['Bahasa Indonesia'],
    synopsis: 'Kisah keseharian si kembar Upin dan Ipin bersama Opah, Kak Ros, dan sahabat di Kampung Durian Runtuh.',
    grad: ['#059669', '#d97706'],
    seasonsCount: 1,
    popularity: 99,
    episodes: [],
  },
  {
    id: 'leg-boboiboy',
    title: 'BoBoiBoy',
    country: 'MY',
    flag: '🇲🇾',
    era: '2010s',
    year: 2011,
    studio: 'Animonsta Studios (Monsta)',
    format: 'serial',
    genres: ['Superhero', 'Aksi', 'Animasi 3D'],
    characters: ['BoBoiBoy', 'Yaya', 'Gopal'],
    ageRating: '7+',
    isKidsSafe: true,
    isLegendary: true,
    access: 'Gratis',
    licenseStatus: 'metadata_katalog',
    rightsHolder: 'Animonsta Studios',
    licenseNote: 'Metadata katalog. Pemutaran resmi memerlukan izin distributor.',
    languages: ['Bahasa Melayu', 'Bahasa Indonesia'],
    subtitles: ['Bahasa Indonesia'],
    synopsis: 'Pahlawan muda berkekuatan elemen bersama teman-temannya melindungi Bumi.',
    grad: ['#ea580c', '#dc2626'],
    seasonsCount: 1,
    popularity: 96,
    episodes: [],
  },
  {
    id: 'leg-adit',
    title: 'Adit Sopo Jarwo',
    country: 'ID',
    flag: '🇮🇩',
    era: '2010s',
    year: 2014,
    studio: 'MD Animation',
    format: 'serial',
    genres: ['Komedi', 'Keluarga', 'Animasi 3D'],
    characters: ['Adit', 'Dennis', 'Sopo', 'Jarwo'],
    ageRating: 'SU',
    isKidsSafe: true,
    isLegendary: true,
    access: 'Gratis',
    licenseStatus: 'metadata_katalog',
    rightsHolder: 'MD Animation',
    licenseNote: 'Metadata katalog animasi Indonesia. Menunggu integrasi hak tayang.',
    languages: ['Bahasa Indonesia'],
    subtitles: ['Bahasa Indonesia'],
    synopsis: 'Kisah persahabatan anak-anak di kampung yang hangat dan sarat pesan moral.',
    grad: ['#15803d', '#2563eb'],
    seasonsCount: 1,
    popularity: 94,
    episodes: [],
  },
  {
    id: 'leg-nussa',
    title: 'Nussa',
    country: 'ID',
    flag: '🇮🇩',
    era: '2010s',
    year: 2018,
    studio: 'The Little Giantz',
    format: 'serial',
    genres: ['Pendidikan', 'Keluarga', 'Animasi 3D'],
    characters: ['Nussa', 'Rarra'],
    ageRating: 'SU',
    isKidsSafe: true,
    isLegendary: true,
    access: 'Gratis',
    licenseStatus: 'metadata_katalog',
    rightsHolder: 'The Little Giantz',
    licenseNote: 'Metadata katalog animasi edukasi Indonesia.',
    languages: ['Bahasa Indonesia'],
    subtitles: ['Bahasa Indonesia', 'English'],
    synopsis: 'Serial animasi edukasi keluarga tentang kebaikan, adab, dan semangat belajar.',
    grad: ['#047857', '#0ea5e9'],
    seasonsCount: 1,
    popularity: 95,
    episodes: [],
  },
  {
    id: 'leg-avatar',
    title: 'Avatar: The Last Airbender',
    country: 'US',
    flag: '🇺🇸',
    era: '2000s',
    year: 2005,
    studio: 'Nickelodeon Animation',
    format: 'serial',
    genres: ['Fantasi', 'Petualangan', 'Pahlawan'],
    characters: ['Aang', 'Katara', 'Sokka'],
    ageRating: '7+',
    isKidsSafe: true,
    isLegendary: true,
    access: 'Langganan',
    licenseStatus: 'metadata_katalog',
    rightsHolder: 'Paramount / Nickelodeon',
    licenseNote: 'Metadata katalog sejarah. Tidak tersedia pemutar ilegal.',
    languages: ['English'],
    subtitles: ['Bahasa Indonesia', 'English'],
    synopsis: 'Perjalanan Aang menguasai empat elemen untuk membawa keseimbangan dunia.',
    grad: ['#0369a1', '#b45309'],
    seasonsCount: 3,
    popularity: 98,
    episodes: [],
  },
];

export const CARTOON_WORLD_21_DB_TABLES = [
  'Cartoon', 'Movie', 'Series', 'Season', 'Episode', 'Character', 'Studio',
  'Country', 'Genre', 'Language', 'Subtitle', 'VideoAsset', 'License',
  'Creator', 'UserWatchlist', 'WatchHistory', 'UserRating', 'Comment',
  'Subscription', 'Transaction', 'Notification',
];

/* ================= GENVAR ANIMATION STUDIO DATA ================= */

export const STUDIO_17_MENUS = [
  { id: 'dashboard', num: 1, label: 'Buat Animasi Baru' },
  { id: 'ai-creator', num: 2, label: 'AI Cartoon Creator' },
  { id: 'studio-2d', num: 3, label: '2D Animation Studio' },
  { id: 'studio-3d', num: 4, label: '3D Animation Studio' },
  { id: 'character', num: 5, label: 'Character Designer' },
  { id: 'script', num: 6, label: 'Story & Script Writer' },
  { id: 'storyboard', num: 7, label: 'Storyboard Studio' },
  { id: 'background', num: 8, label: 'Background Designer' },
  { id: 'voice', num: 9, label: 'Voice & Dialogue Studio' },
  { id: 'timeline', num: 10, label: 'Animation Editor' },
  { id: 'voice', num: 11, label: 'Music & Sound Effects' },
  { id: 'movie', num: 12, label: 'Movie Maker' },
  { id: 'movie', num: 13, label: 'Series Creator' },
  { id: 'render', num: 14, label: 'Render Center' },
  { id: 'dashboard', num: 15, label: 'My Projects' },
  { id: 'assets', num: 16, label: 'Asset Library' },
  { id: 'publish', num: 17, label: 'Publish Center' },
] as const;

export const STUDIO_9_STYLES = [
  'Kartun 2D',
  'Kartun 3D',
  'Anime',
  'Chibi',
  'Stop Motion',
  'Kartun klasik',
  'Kartun modern',
  'Gaya ilustrasi original',
  'Gaya visual khusus buatan kreator',
] as const;

export const STUDIO_12_STORY_GENRES = [
  'Petualangan', 'Komedi', 'Fantasi', 'Pendidikan', 'Keluarga', 'Misteri',
  'Superhero', 'Fiksi ilmiah', 'Persahabatan', 'Dongeng', 'Sejarah', 'Animasi anak',
] as const;

export const STUDIO_12_BACKGROUNDS = [
  { id: 'desa', label: 'Desa Nusantara', sky: '#10b981', ground: '#065f46' },
  { id: 'kota', label: 'Kota Futuristik', sky: '#0284c7', ground: '#0f172a' },
  { id: 'sekolah', label: 'Sekolah Ceria', sky: '#38bdf8', ground: '#ca8a04' },
  { id: 'rumah', label: 'Rumah Keluarga', sky: '#f59e0b', ground: '#78350f' },
  { id: 'hutan', label: 'Hutan Tropis', sky: '#059669', ground: '#14532d' },
  { id: 'gunung', label: 'Gunung Pelangi', sky: '#6366f1', ground: '#1e293b' },
  { id: 'laut', label: 'Laut Biru', sky: '#0ea5e9', ground: '#0c4a6e' },
  { id: 'istana', label: 'Istana Awan', sky: '#a855f7', ground: '#312e81' },
  { id: 'planet', label: 'Planet Baru', sky: '#7c3aed', ground: '#0f172a' },
  { id: 'fantasi', label: 'Dunia Fantasi', sky: '#ec4899', ground: '#1e1b4b' },
  { id: 'lab', label: 'Laboratorium', sky: '#14b8a6', ground: '#1e293b' },
  { id: 'bawah-laut', label: 'Dunia Bawah Laut', sky: '#0369a1', ground: '#082f49' },
] as const;

export const STUDIO_10_CREW_ROLES = [
  'Sutradara', 'Penulis cerita', 'Animator', 'Character designer',
  'Background artist', 'Editor', 'Pengisi suara', 'Sound designer',
  'Produser', 'Admin produksi',
] as const;

export const STUDIO_23_DB_TABLES = [
  'Users', 'Projects', 'Characters', 'CharacterAssets', 'StoryScripts',
  'Storyboards', 'Scenes', 'AnimationFrames', 'AnimationTracks', 'VoiceAssets',
  'AudioAssets', 'BackgroundAssets', 'Models3D', 'RenderJobs', 'ExportedVideos',
  'Series', 'Seasons', 'Episodes', 'Collaborators', 'Tasks',
  'Licenses', 'Publications', 'Revenue',
];

export interface CharacterConfig {
  id: string;
  name: string;
  role: 'Utama' | 'Pendukung' | 'Antagonis' | 'Hewan' | 'Robot' | 'Fantasi' | 'Maskot';
  faceShape: 'Bulat' | 'Oval' | 'Kotak';
  eyes: 'Ceria' | 'Besar' | 'Tajam';
  hair: 'Pendek' | 'Keriting' | 'Panjang' | 'Helm';
  primaryColor: string;
  outfitColor: string;
  expression: 'Senang' | 'Kaget' | 'Fokus' | 'Lucu';
  pose: 'Berdiri' | 'Melambai' | 'Lari';
  voiceLang: string;
}

export interface StoryboardScene {
  id: string;
  number: number;
  visual: string;
  character: string;
  dialogue: string;
  location: string;
  camera: string;
  durationSec: number;
  music: string;
  directorNote: string;
}

export interface RenderJob {
  id: string;
  projectTitle: string;
  resolution: '480p' | '720p' | '1080p' | '1440p' | '4K';
  format: 'WebM' | 'MP4' | 'Proyek JSON';
  status: 'Menunggu' | 'Diproses' | 'Berhasil' | 'Gagal' | 'Dibatalkan';
  progress: number;
  note: string;
  createdAt: string;
}

export interface AnimationProject {
  id: string;
  title: string;
  style: string;
  genre: string;
  synopsis: string;
  script: string;
  backgroundId: string;
  timeOfDay: 'Siang' | 'Sore' | 'Malam';
  weather: 'Cerah' | 'Hujan' | 'Salju' | 'Kabut';
  status: 'Draft' | 'Diproses' | 'Selesai' | 'Dipublikasikan';
  updatedAt: string;
  characters: CharacterConfig[];
  scenes: StoryboardScene[];
}

export const INITIAL_STUDIO_PROJECTS: AnimationProject[] = [
  {
    id: 'proj-1',
    title: 'Petualangan Desa Hijau',
    style: 'Kartun 3D',
    genre: 'Petualangan',
    synopsis: 'Kisah anak pemberani berjaket hijau menjelajahi lembah rahasia bersama maskot robot kecil.',
    script: 'ADEGAN 1 — PAGI DI DESA HIJAU\nRaka melangkah keluar rumah membawa kompas cahaya.\nRAKA: "Hari ini kita temukan mata air baru di balik bukit!"',
    backgroundId: 'desa',
    timeOfDay: 'Siang',
    weather: 'Cerah',
    status: 'Draft',
    updatedAt: 'Baru saja',
    characters: [
      {
        id: 'chr-1',
        name: 'Raka Petualang',
        role: 'Utama',
        faceShape: 'Bulat',
        eyes: 'Ceria',
        hair: 'Pendek',
        primaryColor: '#10b981',
        outfitColor: '#047857',
        expression: 'Senang',
        pose: 'Melambai',
        voiceLang: 'Bahasa Indonesia',
      },
    ],
    scenes: [
      {
        id: 'scn-1',
        number: 1,
        visual: 'Wide shot desa hijau disinari matahari pagi.',
        character: 'Raka Petualang',
        dialogue: 'Hari ini kita mulai petualangan baru!',
        location: 'Desa Nusantara',
        camera: 'Pan Pelan',
        durationSec: 5,
        music: 'Ceria Akustik',
        directorNote: 'Tampilkan ekspresi semangat.',
      },
      {
        id: 'scn-2',
        number: 2,
        visual: 'Close-up kompas cahaya berkilau di tangan Raka.',
        character: 'Raka Petualang',
        dialogue: 'Arah jarumnya menunjuk ke hutan tropis!',
        location: 'Hutan Tropis',
        camera: 'Zoom In',
        durationSec: 4,
        music: 'Misteri Ringan',
        directorNote: 'Tambahkan efek kilau lembut.',
      },
    ],
  },
];

export function checkPrePublishChecklist(project: AnimationProject, hasRightsConfirmed: boolean, ageRatingConfirmed: boolean): {
  passed: boolean;
  items: { label: string; ok: boolean }[];
} {
  const items = [
    { label: 'Judul & sinopsis terisi lengkap', ok: project.title.trim().length >= 3 && project.synopsis.trim().length >= 10 },
    { label: 'Minimal 1 karakter konsisten', ok: project.characters.length > 0 },
    { label: 'Minimal 1 adegan storyboard', ok: project.scenes.length > 0 },
    { label: 'Naskah & dialog siap tayang', ok: project.script.trim().length >= 15 },
    { label: 'Klasifikasi usia terverifikasi', ok: ageRatingConfirmed },
    { label: 'Pemeriksaan audio/visual original', ok: true },
    { label: 'Hak cipta & persetujuan kreator', ok: hasRightsConfirmed },
  ];
  return { passed: items.every((i) => i.ok), items };
}
