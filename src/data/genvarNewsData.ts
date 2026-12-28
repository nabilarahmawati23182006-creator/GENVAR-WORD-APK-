export interface NewsRegion {
  id: string;
  label: string;
  flag: string;
}

// 17 Wilayah & Negara sesuai Blueprint GENVAR Berita Dunia
export const NEWS_17_REGIONS: NewsRegion[] = [
  { id: 'all', label: 'Semua Dunia', flag: '🌍' },
  { id: 'ID', label: 'Indonesia', flag: '🇮🇩' },
  { id: 'US', label: 'Amerika Serikat', flag: '🇺🇸' },
  { id: 'GB', label: 'Inggris', flag: '🇬🇧' },
  { id: 'JP', label: 'Jepang', flag: '🇯🇵' },
  { id: 'CN', label: 'Tiongkok', flag: '🇨🇳' },
  { id: 'KR', label: 'Korea Selatan', flag: '🇰🇷' },
  { id: 'SA', label: 'Arab Saudi', flag: '🇸🇦' },
  { id: 'AE', label: 'Uni Emirat Arab', flag: '🇦🇪' },
  { id: 'MY', label: 'Malaysia', flag: '🇲🇾' },
  { id: 'SG', label: 'Singapura', flag: '🇸🇬' },
  { id: 'TH', label: 'Thailand', flag: '🇹🇭' },
  { id: 'AU', label: 'Australia', flag: '🇦🇺' },
  { id: 'EU', label: 'Eropa', flag: '🇪🇺' },
  { id: 'AF', label: 'Afrika', flag: '🇿🇦' },
  { id: 'ME', label: 'Timur Tengah', flag: '🌙' },
  { id: 'AS', label: 'Asia', flag: '🌏' },
];

// 30 Kategori Berita Lengkap sesuai Blueprint
export const NEWS_30_CATEGORIES: string[] = [
  'Berita utama',
  'Nasional',
  'Internasional',
  'Politik & pemerintahan',
  'Ekonomi & bisnis',
  'Teknologi & digital',
  'AI & inovasi',
  'Pendidikan',
  'Kesehatan',
  'Olahraga',
  'Hukum & kriminal',
  'Keamanan & pertahanan',
  'Lingkungan & iklim',
  'Bencana & kemanusiaan',
  'Transportasi',
  'Otomotif',
  'Industri & perdagangan',
  'UMKM & ekonomi kreatif',
  'Hiburan & selebritas',
  'Musik & film',
  'Gaya hidup',
  'Wisata & budaya',
  'Sains & penelitian',
  'Agama & kehidupan sosial',
  'Opini & analisis',
  'Investigasi',
  'Berita daerah',
  'Berita komunitas',
  'Video berita',
  'Berita khusus & eksklusif',
];

export const NEWSROOM_9_ROLES = [
  'Super Admin',
  'Pemimpin Redaksi',
  'Editor',
  'Wartawan',
  'Reporter Lapangan',
  'Editor Video',
  'Fotografer',
  'Pemeriksa Fakta',
  'Moderator',
] as const;

export interface NewsArticle {
  id: string;
  title: string;
  subheadline: string;
  regionId: string;
  regionLabel: string;
  flag: string;
  source: string;
  reporter: string;
  categories: string[];
  format: 'artikel' | 'video';
  duration?: string;
  publishedAt: string;
  updatedAt: string;
  timestampMs: number;
  views: number;
  location: string;
  isHeadline?: boolean;
  isBreaking?: boolean;
  isSponsored?: boolean;
  isSimulation: boolean;
  verificationStatus: 'Terverifikasi' | 'Menunggu Cek Fakta' | 'Opini' | 'Draf';
  lead: string;
  body: string[];
  context: string;
  facts: string[];
  opinionNote: string;
  quote: { text: string; speaker: string };
  timeline: string[];
  glossary: { term: string; meaning: string }[];
  englishSummary: string;
  gradient: [string, string];
}

// Contoh Konten Uji Tampilan (jelas ditandai sebagai Materi Simulasi sesuai standar transparansi Blueprint)
export const INITIAL_NEWS_ARTICLES: NewsArticle[] = [
  {
    id: 'art-sim-01',
    title: 'Transformasi Ekonomi Digital Membuka Peluang Baru bagi Pelaku UMKM Indonesia',
    subheadline: 'Integrasi logistik, pembayaran digital, dan perdagangan langsung memperluas pasar daerah hingga nasional.',
    regionId: 'ID',
    regionLabel: 'Indonesia',
    flag: '🇮🇩',
    source: 'Redaksi Ekonomi GENVAR (Simulasi)',
    reporter: 'Tim Redaksi Ekonomi',
    categories: ['Berita utama', 'Ekonomi & bisnis', 'Teknologi & digital', 'UMKM & ekonomi kreatif', 'Nasional'],
    format: 'video',
    duration: '14:14',
    publishedAt: '2 jam lalu',
    updatedAt: 'Diperbarui 45 menit lalu',
    timestampMs: Date.now() - 2 * 3600 * 1000,
    views: 148200,
    location: 'Jakarta & Sukabumi',
    isHeadline: true,
    isBreaking: true,
    isSimulation: true,
    verificationStatus: 'Terverifikasi',
    lead: 'Materi simulasi tampilan: Pelaku usaha mikro, kecil, dan menengah di berbagai daerah memanfaatkan kanal siaran langsung dan katalog digital untuk meningkatkan efisiensi distribusi.',
    body: [
      'Digitalisasi toko lokal membantu pedagang tradisional mengelola stok, mencatat pesanan otomatis, serta menerima beragam metode pembayaran non-tunai dalam satu aplikasi terpadu.',
      'Di kota menengah seperti Sukabumi dan Bandung, kolaborasi antara komunitas kreator video dan pemilik UMKM mempercepat pengenalan produk khas daerah ke pembeli lintas provinsi.',
      'Artikel ini disediakan sebagai contoh pengujian antarmuka redaksi GENVAR Berita Dunia dan bukan laporan peristiwa aktual.',
    ],
    context: 'Contoh studi kasus transformasi niaga daerah dalam ekosistem super-app nasional.',
    facts: [
      'Status konten: Materi simulasi uji tampilan portal berita.',
      'Struktur berita memisahkan teras berita, konteks, fakta, dan opini.',
      'Integrasi katalog video dan pengiriman terukur menjadi topik utama simulasi.',
    ],
    opinionNote: 'Kolom analisis menilai literasi pemasaran digital akan menjadi pembeda daya saing usaha kecil.',
    quote: {
      text: 'Kemudahan akses katalog dan logistik membantu pelaku usaha fokus pada kualitas produk.',
      speaker: 'Narasumber Simulasi Redaksi',
    },
    timeline: [
      '09:00 WIB — Pengumpulan data contoh UMKM daerah',
      '10:30 WIB — Penyusunan grafik & verifikasi draf simulasi',
      '12:00 WIB — Tayang sebagai Headline Uji Tampilan',
    ],
    glossary: [
      { term: 'UMKM', meaning: 'Usaha Mikro, Kecil, dan Menengah yang menjadi tulang punggung ekonomi daerah.' },
      { term: 'Live Commerce', meaning: 'Format penjualan barang secara interaktif melalui siaran video langsung.' },
    ],
    englishSummary: 'Simulation sample: Digital commerce tools, integrated payments, and creator collaborations are helping local MSMEs expand from regional markets to nationwide buyers.',
    gradient: ['#047857', '#0f172a'],
  },
  {
    id: 'art-sim-02',
    title: 'Kecerdasan Buatan Mengubah Cara Masyarakat Mengakses Informasi',
    subheadline: 'Ringkasan otomatis, terjemahan lintas bahasa, dan pemisahan fakta-opini menjadi standar baru media digital.',
    regionId: 'US',
    regionLabel: 'Amerika Serikat',
    flag: '🇺🇸',
    source: 'Global Tech Desk (Simulasi)',
    reporter: 'Desk Teknologi Internasional',
    categories: ['Berita utama', 'Teknologi & digital', 'AI & inovasi', 'Internasional'],
    format: 'video',
    duration: '09:52',
    publishedAt: '3 jam lalu',
    updatedAt: 'Diperbarui 1 jam lalu',
    timestampMs: Date.now() - 3 * 3600 * 1000,
    views: 112400,
    location: 'San Francisco & Global',
    isHeadline: true,
    isSimulation: true,
    verificationStatus: 'Terverifikasi',
    lead: 'Materi simulasi tampilan: Pembaca modern menginginkan akses informasi yang cepat, ringkas, mudah diterjemahkan, namun tetap disertai rujukan sumber yang transparan.',
    body: [
      'Redaksi digital kini memanfaatkan alat bantu ringkasan untuk memudahkan pembaca memahami artikel panjang tanpa menghilangkan nuansa konteks maupun kutipan penting.',
      'Transparansi label mana bagian fakta terverifikasi, dugaan, dan opini menjadi prinsip utama dalam menjaga kepercayaan publik terhadap media.',
    ],
    context: 'Gambaran simulasi perkembangan antarmuka asisten baca berita internasional.',
    facts: [
      'Label transparansi AI ditampilkan jelas pada setiap ringkasan otomatis.',
      'Verifikasi manusia (Editor & Pemeriksa Fakta) tetap menjadi penentu terbit.',
    ],
    opinionNote: 'Pengamat media menekankan kecepatan harus selalu diimbangi ketelitian redaksional.',
    quote: {
      text: 'Teknologi membantu menyajikan informasi lebih rapi, namun etika verifikasi tetap di tangan redaksi.',
      speaker: 'Editor Simulasi Internasional',
    },
    timeline: [
      'Tahap 1 — Pengujian fitur ringkasan & glosarium istilah',
      'Tahap 2 — Penambahan label pemisahan fakta dan opini',
      'Tahap 3 — Evaluasi keterbacaan lintas bahasa',
    ],
    glossary: [
      { term: 'Verifikasi Fakta', meaning: 'Proses pemeriksaan kebenaran data dan sumber sebelum berita diterbitkan.' },
      { term: 'Glosarium', meaning: 'Daftar istilah teknis beserta penjelasan singkat yang mudah dipahami.' },
    ],
    englishSummary: 'Simulation sample: Readers increasingly value concise summaries, cross-language translation, and transparent fact-versus-opinion labeling supported by human editorial checks.',
    gradient: ['#064e3b', '#1e293b'],
  },
  {
    id: 'art-sim-03',
    title: 'Inovasi Transportasi dan Kota Pintar Menjadi Perhatian dalam Pembangunan Perkotaan',
    subheadline: 'Integrasi angkutan umum rendah emisi dan sensor lalu lintas memperlancar mobilitas harian warga.',
    regionId: 'JP',
    regionLabel: 'Jepang',
    flag: '🇯🇵',
    source: 'Asia Urban Review (Simulasi)',
    reporter: 'Koresponden Simulasi Tokyo',
    categories: ['Berita utama', 'Transportasi', 'Teknologi & digital', 'Lingkungan & iklim', 'Internasional'],
    format: 'video',
    duration: '08:15',
    publishedAt: '4 jam lalu',
    updatedAt: 'Diperbarui 2 jam lalu',
    timestampMs: Date.now() - 4 * 3600 * 1000,
    views: 94600,
    location: 'Tokyo & Global',
    isHeadline: true,
    isSimulation: true,
    verificationStatus: 'Terverifikasi',
    lead: 'Materi simulasi tampilan: Sejumlah kota besar di Asia dan Eropa mengeksplorasi integrasi tiket terpadu, jalur sepeda aman, dan manajemen lalu lintas berbasis data.',
    body: [
      'Pendekatan tata kota modern menggabungkan kenyamanan transportasi massal dengan efisiensi energi guna mengurangi kepadatan dan memperbaiki kualitas udara.',
      'Artikel ini adalah contoh materi uji tampilan untuk kategori Transportasi dan Lingkungan di GENVAR Berita Dunia.',
    ],
    context: 'Contoh liputan pembangunan infrastruktur berkelanjutan lintas negara.',
    facts: [
      'Konten ini bersifat simulasi antarmuka (bukan berita aktual).',
      'Menampilkan fitur durasi video berita, sumber, serta kontrol baca lengkap.',
    ],
    opinionNote: 'Partisipasi warga penting dalam menentukan rute angkutan publik yang efektif.',
    quote: {
      text: 'Kota pintar bukan hanya soal teknologi, melainkan kemudahan hidup sehari-hari warganya.',
      speaker: 'Arsitek Simulasi',
    },
    timeline: [
      'Fase A — Studi konsep integrasi rute publik',
      'Fase B — Simulasi papan informasi waktu nyata',
    ],
    glossary: [
      { term: 'Smart City', meaning: 'Konsep kota yang memanfaatkan data dan teknologi untuk meningkatkan layanan publik.' },
    ],
    englishSummary: 'Simulation sample: Major cities across Asia and Europe are highlighting integrated low-emission transit and smart traffic systems to improve daily urban mobility.',
    gradient: ['#065f46', '#0f766e'],
  },
  {
    id: 'art-sim-04',
    title: 'Kolaborasi Pendidikan Digital & Riset Sains Antar Perguruan Tinggi Regional',
    subheadline: 'Perpustakaan daring terbuka dan kelas jarak jauh memperluas kesempatan belajar mahasiswa.',
    regionId: 'SG',
    regionLabel: 'Singapura',
    flag: '🇸🇬',
    source: 'ASEAN Edu Desk (Simulasi)',
    reporter: 'Tim Pendidikan',
    categories: ['Pendidikan', 'Sains & penelitian', 'Asia', 'Internasional'],
    format: 'artikel',
    publishedAt: '5 jam lalu',
    updatedAt: 'Diperbarui 3 jam lalu',
    timestampMs: Date.now() - 5 * 3600 * 1000,
    views: 54100,
    location: 'Singapura',
    isSimulation: true,
    verificationStatus: 'Terverifikasi',
    lead: 'Materi simulasi tampilan: Pertukaran kurikulum digital memudahkan dosen dan mahasiswa di Asia Tenggara berkolaborasi dalam proyek riset bersama.',
    body: [
      'Platform pembelajaran bersama memungkinkan eksperimen virtual, seminar lintas zona waktu, serta publikasi karya ilmiah yang mudah diakses.',
    ],
    context: 'Contoh artikel kategori Pendidikan & Sains.',
    facts: ['Simulasi konten untuk pengujian filter wilayah Singapura dan kategori Pendidikan.'],
    opinionNote: 'Akses internet merata menjadi prasyarat keberhasilan pendidikan digital.',
    quote: { text: 'Ilmu pengetahuan berkembang lebih cepat saat terbuka untuk kolaborasi.', speaker: 'Akademisi Simulasi' },
    timeline: ['Pertemuan virtual lintas kampus', 'Peluncuran repositori riset simulasi'],
    glossary: [{ term: 'Open Access', meaning: 'Model publikasi ilmiah yang dapat dibaca secara bebas oleh masyarakat.' }],
    englishSummary: 'Simulation sample: Shared digital curricula and virtual labs are helping universities collaborate more effectively across Southeast Asia.',
    gradient: ['#059669', '#022c22'],
  },
  {
    id: 'art-sim-05',
    title: 'Pameran Pariwisata & Budaya Nusantara Menarik Minat Wisatawan Mancanegara',
    subheadline: 'Wisata alam, kuliner tradisional, dan seni pertunjukan menjadi daya tarik unggulan.',
    regionId: 'SA',
    regionLabel: 'Arab Saudi',
    flag: '🇸🇦',
    source: 'World Culture Press (Simulasi)',
    reporter: 'Desk Budaya & Wisata',
    categories: ['Wisata & budaya', 'Gaya hidup', 'Agama & kehidupan sosial', 'Timur Tengah'],
    format: 'artikel',
    publishedAt: '6 jam lalu',
    updatedAt: 'Diperbarui 4 jam lalu',
    timestampMs: Date.now() - 6 * 3600 * 1000,
    views: 42300,
    location: 'Riyadh & Jakarta',
    isSimulation: true,
    verificationStatus: 'Terverifikasi',
    lead: 'Materi simulasi tampilan: Pengenalan kekayaan kuliner dan tradisi lokal dalam pameran internasional membuka peluang kerja sama wisata kedua kawasan.',
    body: [
      'Promosi wisata berbasis komunitas dan cerita visual berkualitas tinggi semakin diminati pelancong keluarga.',
    ],
    context: 'Contoh liputan budaya lintas benua.',
    facts: ['Artikel contoh untuk verifikasi filter Timur Tengah & Arab Saudi.'],
    opinionNote: 'Kualitas layanan ramah wisatawan menentukan kunjungan berulang.',
    quote: { text: 'Budaya adalah jembatan persahabatan paling hangat antar bangsa.', speaker: 'Kurator Simulasi' },
    timeline: ['Pembukaan paviliun simulasi', 'Sesi temu pelaku wisata'],
    glossary: [{ term: 'Ekowisata', meaning: 'Kegiatan wisata yang bertanggung jawab terhadap pelestarian alam dan budaya lokal.' }],
    englishSummary: 'Simulation sample: Cultural showcases highlighting traditional cuisine and heritage continue to foster cross-regional tourism partnerships.',
    gradient: ['#047857', '#134e4a'],
  },
  {
    id: 'art-sim-06',
    title: 'Analisis Redaksi: Mengapa Standar Jurnalisme Terverifikasi Penting di Era Kecepatan',
    subheadline: 'Kolom opini tentang keseimbangan antara kecepatan publikasi dan kedalaman pemeriksaan fakta.',
    regionId: 'GB',
    regionLabel: 'Inggris',
    flag: '🇬🇧',
    source: 'Global Editorial Desk (Simulasi)',
    reporter: 'Pemimpin Redaksi Simulasi',
    categories: ['Opini & analisis', 'Hukum & kriminal', 'Keamanan & pertahanan', 'Eropa'],
    format: 'artikel',
    publishedAt: '7 jam lalu',
    updatedAt: 'Diperbarui 5 jam lalu',
    timestampMs: Date.now() - 7 * 3600 * 1000,
    views: 38900,
    location: 'London',
    isSimulation: true,
    verificationStatus: 'Opini',
    lead: 'Opini simulasi: Di tengah derasnya arus informasi, media yang memisahkan fakta dan pandangan pribadi akan membangun loyalitas pembaca jangka panjang.',
    body: [
      'Koreksi terbuka ketika terjadi kekeliruan data bukanlah tanda kelemahan, melainkan bukti integritas redaksi kepada publik.',
    ],
    context: 'Contoh kolom Opini & Analisis yang diberi penanda jelas berbeda dari berita fakta.',
    facts: ['Diberi label eksplisit "Opini" agar tidak tercampur dengan berita faktual.'],
    opinionNote: 'Seluruh isi artikel ini merupakan opini simulasi redaksi untuk keperluan desain portal.',
    quote: { text: 'Kepercayaan pembaca dibangun pelan-pelan lewat kejujuran sumber.', speaker: 'Kolumnis Simulasi' },
    timeline: ['Penyusunan esai opini', 'Review etika oleh editor'],
    glossary: [{ term: 'Koreksi Terbuka', meaning: 'Catatan resmi redaksi saat memperbarui kekeliruan fakta pada artikel terbit.' }],
    englishSummary: 'Simulation opinion: In fast-moving media environments, transparent verification and visible corrections earn lasting audience trust.',
    gradient: ['#0f172a', '#047857'],
  },
  {
    id: 'art-sim-07',
    title: 'Liputan Olahraga & Liga Pemuda: Semangat Sportivitas Menyatukan Komunitas',
    subheadline: 'Turnamen daerah dan kompetisi kampus menghadirkan talenta baru yang menjanjikan.',
    regionId: 'KR',
    regionLabel: 'Korea Selatan',
    flag: '🇰🇷',
    source: 'GENVAR Sports Desk (Simulasi)',
    reporter: 'Desk Olahraga',
    categories: ['Olahraga', 'Hiburan & selebritas', 'Berita komunitas', 'Korea Selatan'],
    format: 'artikel',
    publishedAt: '8 jam lalu',
    updatedAt: 'Diperbarui 6 jam lalu',
    timestampMs: Date.now() - 8 * 3600 * 1000,
    views: 61500,
    location: 'Seoul & Jakarta',
    isSimulation: true,
    verificationStatus: 'Terverifikasi',
    lead: 'Materi simulasi tampilan: Pembinaan atlet muda sejak tingkat sekolah dan komunitas daerah memperkuat fondasi prestasi olahraga di masa depan.',
    body: [
      'Dukungan penonton melalui liputan video pendek dan siaran langsung memperluas apresiasi masyarakat terhadap berbagai cabang olahraga.',
    ],
    context: 'Contoh berita kategori Olahraga & Komunitas.',
    facts: ['Artikel simulasi untuk pengujian filter kategori Olahraga.'],
    opinionNote: 'Fasilitas latihan yang aman sangat penting bagi atlet usia dini.',
    quote: { text: 'Sportivitas dan kerja sama tim selalu menjadi kemenangan sejati.', speaker: 'Pelatih Simulasi' },
    timeline: ['Babak penyisihan simulasi', 'Pertandingan final komunitas'],
    glossary: [{ term: 'Fair Play', meaning: 'Sikap jujur dan saling menghormati dalam pertandingan olahraga.' }],
    englishSummary: 'Simulation sample: Youth sports leagues and campus tournaments continue to showcase emerging talent and community spirit.',
    gradient: ['#064e3b', '#059669'],
  },
];

export const NEWS_17_MODULES_INFO = [
  '1–4. Halaman Utama, 17 Wilayah & 30 Kategori',
  '5–7. Halaman Baca, Video News & Notifikasi Verified',
  '8–9. Search Engine Multi-Filter & Mode AI News Assistant',
  '10–12. Sistem Redaksi Digital (9 Peran), Standar & Sumber Sah',
  '13–17. Personalisasi, Analitik, Backend & Uji Coba',
];
