export type GameSourceMode = 'iframe_embed' | 'sdk_embed_ready' | 'external_catalog';

export type GameLicenseStatus =
  | 'resmi_embed'
  | 'tautan_resmi'
  | 'info_resmi_non_rom'
  | 'menunggu_izin';

export type GameAvailabilityStatus = 'online' | 'terbatas' | 'offline' | 'belum_dicek';

export interface GameSourceEntry {
  id: string;
  name: string;
  url: string;
  category: string;
  mode: GameSourceMode;
  embedAllowed: boolean;
  hasApiOrRss: boolean;
  apiNote: string;
  licenseNote: string;
  accentColor: string;
  shortCode: string;
  status: GameAvailabilityStatus;
  httpStatus?: number | null;
  lastCheckedAt?: string | null;
  isDefault?: boolean;
}

export interface GameCatalogEntry {
  id: string;
  title: string;
  description: string;
  instructions: string;
  url: string;
  thumb: string;
  category: string;
  subCategory?: string;
  tags: string[];
  sourceId: string;
  publisher: string;
  licenseStatus: GameLicenseStatus;
  embedAllowed: boolean;
  availability: GameAvailabilityStatus;
  devices: ('Android' | 'Tablet' | 'Laptop' | 'Desktop')[];
  recommended?: boolean;
  enabled: boolean;
  playCount: number;
  createdAt: number;
  updatedAt: number;
  isCustom?: boolean;
}

export interface GameFavoriteEntry {
  gameId: string;
  title: string;
  thumb: string;
  category: string;
  url: string;
  sourceId: string;
  embedAllowed: boolean;
  addedAt: number;
}

export interface GameHistoryEntry {
  gameId: string;
  title: string;
  thumb: string;
  category: string;
  url: string;
  sourceId: string;
  embedAllowed: boolean;
  playCount: number;
  lastPlayedAt: number;
}

export interface GameReportEntry {
  id: string;
  gameId: string;
  gameTitle: string;
  reason: string;
  reporterHandle: string;
  createdAt: number;
  resolved: boolean;
}

export interface GameLinkCheckEntry {
  id: string;
  targetType: 'source' | 'game';
  targetId: string;
  url: string;
  status: GameAvailabilityStatus;
  httpStatus: number | null;
  checkedAt: string;
  error?: string;
}

export interface VehicleWorldGroup {
  id: string;
  title: string;
  subtitle: string;
  accent: string;
  items: { label: string; query: string }[];
}

export interface LicensedCatalogEntry {
  id: string;
  title: string;
  group: 'nostalgia' | 'kartun' | 'anime';
  yearOrEra: string;
  publisher: string;
  licenseStatus: 'info_resmi_non_rom' | 'tautan_resmi';
  description: string;
  /** Safe legal search query to show similar HTML5 games in GameMonetize */
  safeCatalogQuery: string;
  /** Official publisher or store HTTPS info link (NEVER illegal ROMs) */
  officialUrl: string;
  officialLabel: string;
}

export const INITIAL_GAME_SOURCES: GameSourceEntry[] = [
  {
    id: 'gamemonetize',
    name: 'GameMonetize',
    url: 'https://rss.gamemonetize.com/rssfeed.php?format=json&category=All&type=html5&popularity=newest&company=All&amount=100&page=1',
    category: 'HTML5 Embed Aktif (5.000+)',
    mode: 'iframe_embed',
    embedAllowed: true,
    hasApiOrRss: true,
    apiNote: 'RSS JSON resmi aktif — dimuat bertahap lewat cache server /api/games.',
    licenseNote: 'Distribusi HTML5 resmi untuk publisher terdaftar.',
    accentColor: '#10b981',
    shortCode: 'GM',
    status: 'online',
    isDefault: true,
  },
  {
    id: 'poki',
    name: 'Poki',
    url: 'https://poki.com/',
    category: 'Katalog Web & Mobile',
    mode: 'external_catalog',
    embedAllowed: false,
    hasApiOrRss: false,
    apiNote: 'Tidak menyediakan iframe bebas — dibuka ke situs resmi HTTPS.',
    licenseNote: 'Hak cipta & distribusi milik Poki dan pengembang resmi.',
    accentColor: '#06b6d4',
    shortCode: 'PK',
    status: 'belum_dicek',
    isDefault: true,
  },
  {
    id: 'crazygames',
    name: 'CrazyGames',
    url: 'https://www.crazygames.com/',
    category: 'Katalog Action, 3D & IO',
    mode: 'external_catalog',
    embedAllowed: false,
    hasApiOrRss: false,
    apiNote: 'Tidak mengizinkan iframe bebas — gunakan tautan katalog resmi.',
    licenseNote: 'Seluruh game terikat lisensi resmi CrazyGames.',
    accentColor: '#8b5cf6',
    shortCode: 'CG',
    status: 'belum_dicek',
    isDefault: true,
  },
  {
    id: 'y8',
    name: 'Y8',
    url: 'https://www.y8.com/',
    category: 'Katalog Klasik & HTML5',
    mode: 'external_catalog',
    embedAllowed: false,
    hasApiOrRss: false,
    apiNote: 'Tautan katalog eksternal HTTPS resmi.',
    licenseNote: 'Distribusi mengikuti ketentuan resmi Y8 Network.',
    accentColor: '#ef4444',
    shortCode: 'Y8',
    status: 'belum_dicek',
    isDefault: true,
  },
  {
    id: 'gamedistribution',
    name: 'GameDistribution',
    url: 'https://gamedistribution.com/',
    category: 'Portal Partner HTML5 SDK',
    mode: 'sdk_embed_ready',
    embedAllowed: false,
    hasApiOrRss: true,
    apiNote: 'Menyediakan SDK/API khusus partner terdaftar (butuh registrasi akun publisher).',
    licenseNote: 'Embed aktif hanya setelah persetujuan partner GameDistribution.',
    accentColor: '#f59e0b',
    shortCode: 'GD',
    status: 'belum_dicek',
    isDefault: true,
  },
  {
    id: 'itchio',
    name: 'itch.io',
    url: 'https://itch.io/games',
    category: 'Game Indie & Kreatif',
    mode: 'external_catalog',
    embedAllowed: false,
    hasApiOrRss: true,
    apiNote: 'Katalog terbuka kreator indie — masing-masing game punya aturan embed sendiri.',
    licenseNote: 'Lisensi dimiliki masing-masing kreator indie di itch.io.',
    accentColor: '#fa5c5c',
    shortCode: 'IT',
    status: 'belum_dicek',
    isDefault: true,
  },
  {
    id: 'wasmarcade',
    name: 'WASM Arcade',
    url: 'https://wasmarcade.org/',
    category: 'Arcade WebAssembly',
    mode: 'external_catalog',
    embedAllowed: false,
    hasApiOrRss: false,
    apiNote: 'Tautan katalog eksternal HTTPS ke situs resmi.',
    licenseNote: 'Pastikan hanya memainkan judul berlisensi legal di situs tujuan.',
    accentColor: '#14b8a6',
    shortCode: 'WA',
    status: 'belum_dicek',
    isDefault: true,
  },
  {
    id: 'gamesmv',
    name: 'GamesMV',
    url: 'https://www.gamesmv.com/best-games.htm',
    category: 'Direktori Game Terbaik',
    mode: 'external_catalog',
    embedAllowed: false,
    hasApiOrRss: false,
    apiNote: 'Direktori eksternal HTTPS (bukan iframe langsung).',
    licenseNote: 'Menghormati ketentuan situs sumber asli.',
    accentColor: '#22c55e',
    shortCode: 'MV',
    status: 'belum_dicek',
    isDefault: true,
  },
];

export const VEHICLE_WORLD_GROUPS: VehicleWorldGroup[] = [
  {
    id: 'bus-world',
    title: '1. Bus World',
    subtitle: 'Bus kota, pariwisata, malam, sekolah, antarkota, Indonesia, simulator, double decker & listrik',
    accent: '#10b981',
    items: [
      { label: 'Bus Kota', query: 'city bus' },
      { label: 'Bus Pariwisata', query: 'coach bus' },
      { label: 'Bus Malam', query: 'night bus' },
      { label: 'Bus Sekolah', query: 'school bus' },
      { label: 'Bus Antarkota', query: 'bus driving' },
      { label: 'Bus Indonesia', query: 'bus simulator' },
      { label: 'Bus Simulator', query: 'bus simulator' },
      { label: 'Double Decker', query: 'bus' },
      { label: 'Bus Listrik', query: 'bus parking' },
    ],
  },
  {
    id: 'beko-world',
    title: '2. Beko & Heavy Equipment World',
    subtitle: 'Excavator/beko, backhoe, bulldozer, wheel loader, crane, forklift, dump truck, tambang & konstruksi',
    accent: '#f59e0b',
    items: [
      { label: 'Beko / Excavator', query: 'excavator' },
      { label: 'Backhoe Loader', query: 'loader' },
      { label: 'Bulldozer', query: 'bulldozer' },
      { label: 'Wheel Loader', query: 'construction' },
      { label: 'Crane', query: 'crane' },
      { label: 'Forklift', query: 'forklift' },
      { label: 'Dump Truck', query: 'dump truck' },
      { label: 'Kendaraan Tambang', query: 'mining truck' },
      { label: 'Alat Berat Konstruksi', query: 'construction' },
    ],
  },
  {
    id: 'motorcycle-world',
    title: '3. Motorcycle World',
    subtitle: 'Motor sport, trail, motocross, balap, klasik, polisi, touring & simulator',
    accent: '#06b6d4',
    items: [
      { label: 'Motor Sport', query: 'motorcycle' },
      { label: 'Motor Trail', query: 'dirt bike' },
      { label: 'Motocross', query: 'motocross' },
      { label: 'Motor Balap', query: 'bike race' },
      { label: 'Motor Klasik', query: 'moto' },
      { label: 'Motor Polisi', query: 'police bike' },
      { label: 'Motor Touring', query: 'bike' },
      { label: 'Motor Simulator', query: 'moto simulator' },
    ],
  },
  {
    id: 'car-world',
    title: '4. Car World',
    subtitle: 'Sport, balap, klasik, drift, off-road, polisi, Indonesia, SUV, sedan, supercar & open-world',
    accent: '#3b82f6',
    items: [
      { label: 'Mobil Sport', query: 'sports car' },
      { label: 'Mobil Balap', query: 'car racing' },
      { label: 'Mobil Klasik', query: 'classic car' },
      { label: 'Mobil Drift', query: 'drift' },
      { label: 'Mobil Off-Road', query: 'offroad' },
      { label: 'Mobil Polisi', query: 'police car' },
      { label: 'Mobil Indonesia', query: 'city car' },
      { label: 'SUV', query: 'suv' },
      { label: 'Sedan', query: 'car driving' },
      { label: 'Supercar', query: 'supercar' },
      { label: 'Open-World Driving', query: 'open world' },
    ],
  },
  {
    id: 'truck-world',
    title: '5. Truck World',
    subtitle: 'Kontainer, trailer, logistik, dump truck, tambang, kayu, pemadam, derek & simulator',
    accent: '#22c55e',
    items: [
      { label: 'Truk Kontainer', query: 'cargo truck' },
      { label: 'Truk Trailer', query: 'trailer truck' },
      { label: 'Truk Logistik', query: 'delivery truck' },
      { label: 'Dump Truck', query: 'dump truck' },
      { label: 'Truk Tambang', query: 'heavy truck' },
      { label: 'Truk Kayu', query: 'truck driving' },
      { label: 'Truk Pemadam', query: 'fire truck' },
      { label: 'Truk Derek', query: 'tow truck' },
      { label: 'Truk Simulator', query: 'truck simulator' },
    ],
  },
  {
    id: 'other-vehicles',
    title: '6. Transportasi Lainnya',
    subtitle: 'Kereta api, pesawat, helikopter, kapal, traktor, sepeda & kendaraan militer non-kekerasan',
    accent: '#14b8a6',
    items: [
      { label: 'Kereta Api', query: 'train' },
      { label: 'Pesawat', query: 'airplane' },
      { label: 'Helikopter', query: 'helicopter' },
      { label: 'Kapal', query: 'ship boat' },
      { label: 'Traktor', query: 'tractor' },
      { label: 'Sepeda', query: 'bicycle' },
      { label: 'Militer Non-Kekerasan', query: 'army truck' },
    ],
  },
];

export const NOSTALGIA_WORLD_ITEMS: LicensedCatalogEntry[] = [
  {
    id: 'nos-downhill',
    title: 'Downhill Domination',
    group: 'nostalgia',
    yearOrEra: 'Era PlayStation 2',
    publisher: 'Incog Inc. / Sony Interactive Entertainment',
    licenseStatus: 'info_resmi_non_rom',
    description: 'Game sepeda gunung legendaris. Tidak tersedia versi ROM browser legal — gunakan tombol di bawah untuk mencari game sepeda downhill HTML5 legal yang sejenis.',
    safeCatalogQuery: 'downhill bike',
    officialUrl: 'https://www.playstation.com/',
    officialLabel: 'Info Resmi PlayStation',
  },
  {
    id: 'nos-gta-vc',
    title: 'GTA Vice City',
    group: 'nostalgia',
    yearOrEra: 'Era Klasik 2002',
    publisher: 'Rockstar Games',
    licenseStatus: 'info_resmi_non_rom',
    description: 'Judul berlisensi penuh Rockstar Games (tidak menyediakan file bajakan/ROM). Lihat info resmi atau mainkan game mengemudi kota HTML5 legal.',
    safeCatalogQuery: 'city driver',
    officialUrl: 'https://www.rockstargames.com/games/vicecity',
    officialLabel: 'Halaman Resmi Rockstar',
  },
  {
    id: 'nos-gta-sa',
    title: 'GTA San Andreas',
    group: 'nostalgia',
    yearOrEra: 'Era Klasik 2004',
    publisher: 'Rockstar Games',
    licenseStatus: 'info_resmi_non_rom',
    description: 'Game open-world berlisensi resmi. Tidak tersedia embed browser gratis ilegal — tersedia alternatif driving kota HTML5 resmi.',
    safeCatalogQuery: 'gangster city',
    officialUrl: 'https://www.rockstargames.com/games/sanandreas',
    officialLabel: 'Halaman Resmi Rockstar',
  },
  {
    id: 'nos-gta-3',
    title: 'GTA III',
    group: 'nostalgia',
    yearOrEra: 'Era Klasik 2001',
    publisher: 'Rockstar Games',
    licenseStatus: 'info_resmi_non_rom',
    description: 'Game klasik berlisensi Rockstar Games. Gunakan link resmi untuk pembelian legal atau coba game kota HTML5 legal di katalog.',
    safeCatalogQuery: 'city car',
    officialUrl: 'https://www.rockstargames.com/games/grandtheftauto3',
    officialLabel: 'Halaman Resmi Rockstar',
  },
  {
    id: 'nos-tekken',
    title: 'Tekken',
    group: 'nostalgia',
    yearOrEra: 'Arcade / PlayStation',
    publisher: 'Bandai Namco Entertainment',
    licenseStatus: 'info_resmi_non_rom',
    description: 'Seri tarung ikonik milik Bandai Namco. Tanpa ROM ilegal — Anda dapat memainkan game fighting HTML5 sejenis yang resmi.',
    safeCatalogQuery: 'fighting',
    officialUrl: 'https://www.bandainamcoent.com/',
    officialLabel: 'Info Resmi Bandai Namco',
  },
  {
    id: 'nos-metal-slug',
    title: 'Metal Slug',
    group: 'nostalgia',
    yearOrEra: 'Arcade Klasik',
    publisher: 'SNK Corporation',
    licenseStatus: 'info_resmi_non_rom',
    description: 'Arcade run-and-gun berlisensi resmi SNK. Kunjungi portal resmi atau mainkan aksi retro HTML5 legal di GENVARGAME.',
    safeCatalogQuery: 'retro shooter',
    officialUrl: 'https://www.snk-corp.co.jp/',
    officialLabel: 'Info Resmi SNK',
  },
  {
    id: 'nos-pacman',
    title: 'Pac-Man',
    group: 'nostalgia',
    yearOrEra: 'Arcade 1980',
    publisher: 'Bandai Namco Entertainment',
    licenseStatus: 'tautan_resmi',
    description: 'Klasik labirin legendaris. Tersedia pula game labirin/maze arcade HTML5 legal di katalog GENVARGAME.',
    safeCatalogQuery: 'maze',
    officialUrl: 'https://www.pacman.com/',
    officialLabel: 'Situs Resmi Pac-Man',
  },
  {
    id: 'nos-sonic',
    title: 'Sonic',
    group: 'nostalgia',
    yearOrEra: 'SEGA Klasik',
    publisher: 'SEGA',
    licenseStatus: 'info_resmi_non_rom',
    description: 'Landak cepat ikonik SEGA. Lihat situs resmi SEGA atau mainkan runner/platformer HTML5 legal.',
    safeCatalogQuery: 'runner',
    officialUrl: 'https://www.sonicthehedgehog.com/',
    officialLabel: 'Situs Resmi Sonic',
  },
  {
    id: 'nos-mario',
    title: 'Mario',
    group: 'nostalgia',
    yearOrEra: 'Platformer Klasik',
    publisher: 'Nintendo',
    licenseStatus: 'info_resmi_non_rom',
    description: 'Waralaba resmi Nintendo. Tidak menyediakan ROM ilegal — tersedia koleksi platformer lompat HTML5 legal yang ramah HP.',
    safeCatalogQuery: 'platformer',
    officialUrl: 'https://mario.nintendo.com/',
    officialLabel: 'Situs Resmi Mario',
  },
  {
    id: 'nos-arcade',
    title: 'Game Arcade Klasik',
    group: 'nostalgia',
    yearOrEra: '80an–90an',
    publisher: 'Katalog HTML5 Legal',
    licenseStatus: 'tautan_resmi',
    description: 'Kumpulan game arcade ringan bergaya retro yang langsung dapat dimainkan di browser.',
    safeCatalogQuery: 'arcade',
    officialUrl: 'https://wasmarcade.org/',
    officialLabel: 'Buka WASM Arcade',
  },
  {
    id: 'nos-pc',
    title: 'Game Komputer Jadul',
    group: 'nostalgia',
    yearOrEra: 'Era PC Klasik',
    publisher: 'Katalog HTML5 Legal',
    licenseStatus: 'tautan_resmi',
    description: 'Catur, solitaire, minesweeper, pinball, dan puzzle klasik ringan untuk Redmi A5.',
    safeCatalogQuery: 'classic',
    officialUrl: 'https://itch.io/games/tag-retro',
    officialLabel: 'Katalog Retro itch.io',
  },
  {
    id: 'nos-racing',
    title: 'Game Balapan Klasik',
    group: 'nostalgia',
    yearOrEra: 'Era 90an–2000an',
    publisher: 'Katalog HTML5 Legal',
    licenseStatus: 'tautan_resmi',
    description: 'Balapan drift, rally, dan arkade bergaya klasik siap main di dalam aplikasi.',
    safeCatalogQuery: 'racing',
    officialUrl: 'https://poki.com/en/car',
    officialLabel: 'Koleksi Balap Poki',
  },
  {
    id: 'nos-ps',
    title: 'Game PlayStation Nostalgia',
    group: 'nostalgia',
    yearOrEra: 'PS1 / PS2',
    publisher: 'Sony & Partner Resmi',
    licenseStatus: 'info_resmi_non_rom',
    description: 'Hanya informasi resmi dan katalog legal tanpa file ROM ilegal.',
    safeCatalogQuery: 'retro',
    officialUrl: 'https://www.playstation.com/en-us/ps-plus/',
    officialLabel: 'Katalog Resmi PlayStation',
  },
];

export const CARTOON_ANIME_ITEMS: LicensedCatalogEntry[] = [
  // Kartun (10)
  { id: 'car-doraemon', title: 'Doraemon', group: 'kartun', yearOrEra: 'Kartun', publisher: 'Fujiko Pro / Shogakukan', licenseStatus: 'info_resmi_non_rom', description: 'Karakter berlisensi resmi. Gunakan portal resmi atau cari game petualangan kartun HTML5 legal.', safeCatalogQuery: 'cute adventure', officialUrl: 'https://dora-world.com/', officialLabel: 'Situs Resmi Doraemon' },
  { id: 'car-spongebob', title: 'SpongeBob', group: 'kartun', yearOrEra: 'Kartun', publisher: 'Nickelodeon / Paramount', licenseStatus: 'info_resmi_non_rom', description: 'Karakter berlisensi Nickelodeon. Lihat kanal resmi atau mainkan game masak/laut HTML5 legal.', safeCatalogQuery: 'burger cooking', officialUrl: 'https://www.nick.com/', officialLabel: 'Portal Resmi Nickelodeon' },
  { id: 'car-ben10', title: 'Ben 10', group: 'kartun', yearOrEra: 'Kartun', publisher: 'Cartoon Network / Warner Bros.', licenseStatus: 'info_resmi_non_rom', description: 'Seri aksi alien Cartoon Network resmi. Cari game aksi sci-fi HTML5 legal di katalog.', safeCatalogQuery: 'alien action', officialUrl: 'https://www.cartoonnetwork.com/', officialLabel: 'Portal Cartoon Network' },
  { id: 'car-tomjerry', title: 'Tom & Jerry', group: 'kartun', yearOrEra: 'Kartun', publisher: 'Warner Bros.', licenseStatus: 'info_resmi_non_rom', description: 'Kartun klasik berlisensi Warner Bros. Tersedia game kucing/kejar-kejaran HTML5 legal.', safeCatalogQuery: 'cat chase', officialUrl: 'https://www.warnerbros.com/', officialLabel: 'Info Resmi Warner Bros.' },
  { id: 'car-mickey', title: 'Mickey Mouse', group: 'kartun', yearOrEra: 'Kartun', publisher: 'The Walt Disney Company', licenseStatus: 'info_resmi_non_rom', description: 'Karakter berlisensi resmi Disney. Kunjungi situs resmi atau mainkan game anak ramah keluarga.', safeCatalogQuery: 'kids cartoon', officialUrl: 'https://www.disney.com/', officialLabel: 'Portal Resmi Disney' },
  { id: 'car-disney', title: 'Disney', group: 'kartun', yearOrEra: 'Kartun', publisher: 'The Walt Disney Company', licenseStatus: 'info_resmi_non_rom', description: 'Koleksi resmi Disney. Gunakan tautan resmi untuk pengalaman berlisensi.', safeCatalogQuery: 'princess', officialUrl: 'https://lol.disney.com/games', officialLabel: 'Game Resmi Disney' },
  { id: 'car-cn', title: 'Cartoon Network', group: 'kartun', yearOrEra: 'Kartun', publisher: 'Cartoon Network', licenseStatus: 'tautan_resmi', description: 'Portal hiburan resmi Cartoon Network dengan hak cipta penuh pemiliknya.', safeCatalogQuery: 'cartoon', officialUrl: 'https://www.cartoonnetwork.com/', officialLabel: 'Buka Cartoon Network' },
  { id: 'car-nick', title: 'Nickelodeon', group: 'kartun', yearOrEra: 'Kartun', publisher: 'Paramount / Nickelodeon', licenseStatus: 'tautan_resmi', description: 'Portal resmi Nickelodeon untuk konten anak dan keluarga.', safeCatalogQuery: 'kids', officialUrl: 'https://www.nick.com/', officialLabel: 'Buka Nickelodeon' },
  { id: 'car-gumball', title: 'Gumball', group: 'kartun', yearOrEra: 'Kartun', publisher: 'Cartoon Network', licenseStatus: 'info_resmi_non_rom', description: 'Seri komedi kartun resmi Cartoon Network.', safeCatalogQuery: 'funny', officialUrl: 'https://www.cartoonnetwork.com/', officialLabel: 'Info Resmi CN' },
  { id: 'car-scooby', title: 'Scooby-Doo', group: 'kartun', yearOrEra: 'Kartun', publisher: 'Warner Bros.', licenseStatus: 'info_resmi_non_rom', description: 'Kartun misteri klasik berlisensi resmi Warner Bros.', safeCatalogQuery: 'mystery puzzle', officialUrl: 'https://www.warnerbros.com/', officialLabel: 'Info Resmi Warner Bros.' },
  // Anime (8)
  { id: 'ani-naruto', title: 'Naruto', group: 'anime', yearOrEra: 'Anime', publisher: 'Shueisha / Bandai Namco', licenseStatus: 'info_resmi_non_rom', description: 'Waralaba ninja berlisensi resmi. Tersedia game ninja HTML5 legal di katalog.', safeCatalogQuery: 'ninja', officialUrl: 'https://naruto-official.com/', officialLabel: 'Situs Resmi Naruto' },
  { id: 'ani-db', title: 'Dragon Ball', group: 'anime', yearOrEra: 'Anime', publisher: 'Bird Studio / Toei / Bandai Namco', licenseStatus: 'info_resmi_non_rom', description: 'Anime aksi berlisensi resmi. Kunjungi situs resmi atau coba game fighting HTML5 legal.', safeCatalogQuery: 'stickman fighting', officialUrl: 'https://en.dragon-ball-official.com/', officialLabel: 'Situs Resmi Dragon Ball' },
  { id: 'ani-onepiece', title: 'One Piece', group: 'anime', yearOrEra: 'Anime', publisher: 'Eiichiro Oda / Shueisha / Toei', licenseStatus: 'info_resmi_non_rom', description: 'Anime petualangan bajak laut resmi. Mainkan game bajak laut HTML5 legal di katalog.', safeCatalogQuery: 'pirate adventure', officialUrl: 'https://one-piece.com/', officialLabel: 'Situs Resmi One Piece' },
  { id: 'ani-pokemon', title: 'Pokémon', group: 'anime', yearOrEra: 'Anime', publisher: 'The Pokémon Company / Nintendo', licenseStatus: 'info_resmi_non_rom', description: 'Merek dagang resmi The Pokémon Company. Lihat portal resmi atau game monster puzzle HTML5 legal.', safeCatalogQuery: 'monster merge', officialUrl: 'https://www.pokemon.com/', officialLabel: 'Situs Resmi Pokémon' },
  { id: 'ani-sonic', title: 'Sonic', group: 'anime', yearOrEra: 'Anime', publisher: 'SEGA', licenseStatus: 'info_resmi_non_rom', description: 'Adaptasi animasi & game resmi SEGA.', safeCatalogQuery: 'speed runner', officialUrl: 'https://www.sonicthehedgehog.com/', officialLabel: 'Situs Resmi Sonic' },
  { id: 'ani-rpg', title: 'Anime RPG', group: 'anime', yearOrEra: 'Genre Anime', publisher: 'Katalog HTML5 Legal', licenseStatus: 'tautan_resmi', description: 'Jelajahi game RPG bergaya anime yang legal dan ringan di browser.', safeCatalogQuery: 'rpg', officialUrl: 'https://itch.io/games/tag-anime', officialLabel: 'Anime RPG itch.io' },
  { id: 'ani-adv', title: 'Anime Adventure', group: 'anime', yearOrEra: 'Genre Anime', publisher: 'Katalog HTML5 Legal', licenseStatus: 'tautan_resmi', description: 'Petualangan fantasi & cerita bergaya anime HTML5 legal.', safeCatalogQuery: 'adventure', officialUrl: 'https://www.crazygames.com/t/anime', officialLabel: 'Anime CrazyGames' },
  { id: 'ani-fight', title: 'Anime Fighting', group: 'anime', yearOrEra: 'Genre Anime', publisher: 'Katalog HTML5 Legal', licenseStatus: 'tautan_resmi', description: 'Arena pertarungan cepat bergaya anime tanpa melanggar hak cipta.', safeCatalogQuery: 'fighting', officialUrl: 'https://www.y8.com/tags/anime', officialLabel: 'Anime Y8' },
];

export const EXTRA_GAME_CATEGORIES: { id: string; label: string; query: string }[] = [
  { id: 'cat-arcade', label: 'Arcade', query: 'arcade' },
  { id: 'cat-action', label: 'Action', query: 'action' },
  { id: 'cat-adventure', label: 'Adventure', query: 'adventure' },
  { id: 'cat-racing', label: 'Racing', query: 'racing' },
  { id: 'cat-sports', label: 'Sports', query: 'sports' },
  { id: 'cat-football', label: 'Football', query: 'football' },
  { id: 'cat-multiplayer', label: 'Multiplayer', query: 'multiplayer' },
  { id: 'cat-horror', label: 'Horror', query: 'horror' },
  { id: 'cat-survival', label: 'Survival', query: 'survival' },
  { id: 'cat-simulation', label: 'Simulation', query: 'simulator' },
  { id: 'cat-puzzle', label: 'Puzzle', query: 'puzzle' },
  { id: 'cat-strategy', label: 'Strategy', query: 'strategy' },
  { id: 'cat-educational', label: 'Educational', query: 'educational' },
  { id: 'cat-kids', label: 'Kids', query: 'kids' },
  { id: 'cat-shooting', label: 'Shooting', query: 'shooting' },
  { id: 'cat-indie', label: 'Indie', query: 'indie' },
  { id: 'cat-openworld', label: 'Open World', query: 'open world' },
  { id: 'cat-building', label: 'Building', query: 'craft build' },
  { id: 'cat-farming', label: 'Farming', query: 'farm' },
];

/**
 * Validates game/source URLs strictly:
 * - Requires HTTPS (blocks http-only for new admin entries, javascript:, data:, file:, ftp:)
 * - Blocks localhost / private IP ranges to protect server-side link checker (SSRF guard)
 */
export function validateSafeHttpsUrl(raw: unknown): {
  valid: boolean;
  normalized?: string;
  hostname?: string;
  error?: string;
} {
  if (typeof raw !== 'string' || !raw.trim()) {
    return { valid: false, error: 'URL wajib diisi.' };
  }
  const trimmed = raw.trim();
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, error: 'Format URL tidak valid.' };
  }
  if (parsed.protocol !== 'https:') {
    return { valid: false, error: 'Hanya tautan HTTPS yang diizinkan demi keamanan.' };
  }
  const host = parsed.hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host.endsWith('.local') ||
    host.startsWith('10.') ||
    host.startsWith('192.168.') ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
    host === '169.254.169.254'
  ) {
    return { valid: false, error: 'Alamat lokal atau jaringan privat diblokir.' };
  }
  return { valid: true, normalized: parsed.toString(), hostname: host };
}

export function getLicenseBadgeLabel(status: GameLicenseStatus): string {
  switch (status) {
    case 'resmi_embed':
      return 'Embed Resmi';
    case 'tautan_resmi':
      return 'Tautan Resmi';
    case 'info_resmi_non_rom':
      return 'Info Resmi (Non-ROM)';
    case 'menunggu_izin':
      return 'Menunggu Izin';
  }
}

export function getAvailabilityLabel(status: GameAvailabilityStatus): string {
  switch (status) {
    case 'online':
      return 'Online';
    case 'terbatas':
      return 'Terbatas';
    case 'offline':
      return 'Offline';
    default:
      return 'Belum Dicek';
  }
}

export function isDuplicateGame(
  existing: { id: string; title: string; url: string }[],
  candidate: { id?: string; title: string; url: string },
  ignoreId?: string
): boolean {
  const normTitle = candidate.title.trim().toLowerCase();
  const normUrl = candidate.url.trim().toLowerCase().replace(/\/+$/, '');
  return existing.some((g) => {
    if (ignoreId && g.id === ignoreId) return false;
    const sameUrl = g.url.trim().toLowerCase().replace(/\/+$/, '') === normUrl;
    const sameTitle = g.title.trim().toLowerCase() === normTitle;
    return sameUrl || sameTitle;
  });
}
