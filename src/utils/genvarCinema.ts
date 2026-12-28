export type CinemaCategory =
  | 'Untukmu'
  | 'Film'
  | 'Kartun'
  | 'Mini Drama'
  | 'Series'
  | 'Video Panjang'
  | 'Anak & Keluarga'
  | 'Edukasi'
  | 'Musik'
  | 'Kreator GENVAR';

export const CINEMA_CATEGORIES: CinemaCategory[] = [
  'Untukmu',
  'Film',
  'Kartun',
  'Mini Drama',
  'Series',
  'Video Panjang',
  'Anak & Keluarga',
  'Edukasi',
  'Musik',
  'Kreator GENVAR',
];

export type CinemaSourceId =
  | 'internet_archive_film'
  | 'internet_archive_cartoon'
  | 'internet_archive_edu'
  | 'wikimedia_commons'
  | 'pixabay'
  | 'pexels'
  | 'genvar_creator';

export interface CinemaSourceInfo {
  id: CinemaSourceId;
  name: string;
  url: string;
  apiDocsUrl?: string;
  licenseSummary: string;
  requiresKey: boolean;
  defaultStatus: 'aktif' | 'belum_terhubung' | 'internal';
}

export const CINEMA_LEGAL_SOURCES: CinemaSourceInfo[] = [
  {
    id: 'internet_archive_film',
    name: 'Internet Archive Feature Films',
    url: 'https://archive.org/details/feature_films',
    apiDocsUrl: 'https://archive.org/services/docs/api/',
    licenseSummary: 'Public Domain / Creative Commons (diverifikasi per item)',
    requiresKey: false,
    defaultStatus: 'aktif',
  },
  {
    id: 'internet_archive_cartoon',
    name: 'Internet Archive Animation & Cartoons',
    url: 'https://archive.org/details/animationandcartoons',
    apiDocsUrl: 'https://archive.org/services/docs/api/',
    licenseSummary: 'Public Domain / Creative Commons (diverifikasi per item)',
    requiresKey: false,
    defaultStatus: 'aktif',
  },
  {
    id: 'wikimedia_commons',
    name: 'Wikimedia Commons Video',
    url: 'https://commons.wikimedia.org/wiki/Commons:Video',
    licenseSummary: 'CC BY / CC BY-SA / Public Domain dengan atribusi kreator',
    requiresKey: false,
    defaultStatus: 'aktif',
  },
  {
    id: 'pixabay',
    name: 'Pixabay Videos API',
    url: 'https://pixabay.com/api/docs/',
    licenseSummary: 'Pixabay Content License (membutuhkan PIXABAY_API_KEY di server)',
    requiresKey: true,
    defaultStatus: 'belum_terhubung',
  },
  {
    id: 'pexels',
    name: 'Pexels Videos API',
    url: 'https://www.pexels.com/api/',
    licenseSummary: 'Pexels License dengan kredit kreator (membutuhkan PEXELS_API_KEY di server)',
    requiresKey: true,
    defaultStatus: 'belum_terhubung',
  },
  {
    id: 'genvar_creator',
    name: 'Admin & Kreator GENVAR WORD',
    url: 'https://archive.org/details/feature_films',
    licenseSummary: 'Karya orisinal Mini Drama & Series upload internal GENVAR WORD',
    requiresKey: false,
    defaultStatus: 'internal',
  },
];

export interface CinemaEpisode {
  id: string;
  number: number;
  title: string;
  durationSec: number;
  streamUrl: string;
  lowQualityUrl?: string;
  subtitleUrl?: string;
  synopsis?: string;
}

export interface CinemaComment {
  id: string;
  author: string;
  handle: string;
  text: string;
  createdAt: string;
}

export interface CinemaItem {
  id: string;
  title: string;
  synopsis: string;
  posterUrl: string;
  streamUrl: string;
  lowQualityUrl?: string;
  subtitleUrl?: string;
  year: number;
  durationSec: number;
  sizeMb?: number;
  genre: string;
  ageRating: 'SU' | '7+' | '13+' | '17+';
  categories: CinemaCategory[];
  sourceId: CinemaSourceId;
  sourceName: string;
  sourcePageUrl: string;
  licenseUrl: string;
  licenseLabel: string;
  credit: string;
  isSeries?: boolean;
  episodes?: CinemaEpisode[];
  isAdminManaged?: boolean;
  likes: number;
  views: number;
}

export interface CinemaWatchProgress {
  itemId: string;
  episodeId?: string;
  positionSec: number;
  durationSec: number;
  updatedAt: string;
}

/**
 * Verifies an external license URL allows legal free streaming/redistribution
 * (Public Domain or Creative Commons non-empty URL).
 */
export function isAllowedOpenLicense(licenseUrl: unknown): boolean {
  if (typeof licenseUrl !== 'string') return false;
  const lower = licenseUrl.trim().toLowerCase();
  if (!lower) return false;
  // Block explicit all-rights-reserved or empty non-open notices
  if (lower.includes('all-rights-reserved') || lower.includes('copyright-only')) {
    return false;
  }
  return (
    lower.includes('publicdomain') ||
    lower.includes('public-domain') ||
    lower.includes('creativecommons.org') ||
    lower.includes('cc0') ||
    lower.includes('cc-by') ||
    lower.includes('cc by')
  );
}

/**
 * Human-friendly Indonesian license badge label.
 */
export function formatLicenseLabel(licenseUrl: string): string {
  const lower = (licenseUrl || '').toLowerCase();
  if (lower.includes('publicdomain') || lower.includes('cc0') || lower.includes('public-domain')) {
    return 'Domain Publik (Bebas Tayang)';
  }
  if (lower.includes('/by-sa/')) return 'Creative Commons BY-SA';
  if (lower.includes('/by-nc/')) return 'Creative Commons BY-NC';
  if (lower.includes('/by/')) return 'Creative Commons BY';
  if (lower.includes('creativecommons.org')) return 'Creative Commons';
  return 'Lisensi Terverifikasi';
}

const ALLOWED_MEDIA_PROTOCOLS = new Set(['https:']);

export function isSafeMediaUrl(url: unknown): boolean {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (!ALLOWED_MEDIA_PROTOCOLS.has(parsed.protocol)) return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function formatCinemaDuration(sec: number): string {
  const s = Math.max(0, Math.floor(Number.isFinite(sec) ? sec : 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (h > 0) {
    return `${h}j ${String(m).padStart(2, '0')}m`;
  }
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function filterCinemaItems(
  items: CinemaItem[],
  opts: { category?: CinemaCategory | string; query?: string }
): CinemaItem[] {
  const cat = (opts.category || 'Untukmu').trim();
  const q = (opts.query || '').trim().toLowerCase();

  return items.filter((item) => {
    if (cat && cat !== 'Untukmu') {
      if (!item.categories.some((c) => c === cat)) return false;
    }
    if (!q) return true;
    const haystack = [
      item.title,
      item.genre,
      item.credit,
      item.sourceName,
      item.synopsis,
      ...item.categories,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function buildCinemaRecommendations(
  items: CinemaItem[],
  currentId: string,
  limit = 6
): CinemaItem[] {
  const current = items.find((i) => i.id === currentId);
  const others = items.filter((i) => i.id !== currentId);
  if (!current) return others.slice(0, limit);

  return others
    .map((item) => {
      const sharedCats = item.categories.filter((c) => current.categories.includes(c)).length;
      const sameSource = item.sourceId === current.sourceId ? 1 : 0;
      return { item, score: sharedCats * 3 + sameSource };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.item);
}

/**
 * 16 verified, live, legally open-licensed Internet Archive MP4 titles
 * (checked via archive.org/metadata + HEAD video/mp4 Accept-Ranges: bytes).
 * Ensures GENVAR CINEMA immediately has playable films, cartoons, and kids education
 * on first open even before any background refresh completes.
 */
export const VERIFIED_IA_SEED_CATALOG: CinemaItem[] = [
  {
    id: 'ia-Popeye_forPresident',
    title: 'Popeye for President',
    synopsis: 'Petualangan kartun klasik Popeye dan Bluto yang berlomba dalam kampanye kocak untuk menjadi presiden. Ringan, lucu, dan aman untuk keluarga.',
    posterUrl: 'https://archive.org/services/img/Popeye_forPresident',
    streamUrl: 'https://archive.org/download/Popeye_forPresident/Popeye_forPresident_512kb.mp4',
    lowQualityUrl: 'https://archive.org/download/Popeye_forPresident/Popeye_forPresident_512kb.mp4',
    year: 1956,
    durationSec: 370,
    sizeMb: 25.7,
    genre: 'Kartun Komedi',
    ageRating: 'SU',
    categories: ['Untukmu', 'Kartun', 'Anak & Keluarga'],
    sourceId: 'internet_archive_cartoon',
    sourceName: 'Internet Archive Animation & Cartoons',
    sourcePageUrl: 'https://archive.org/details/Popeye_forPresident',
    licenseUrl: 'http://creativecommons.org/licenses/publicdomain/',
    licenseLabel: 'Domain Publik (Bebas Tayang)',
    credit: 'Famous Studios / Paramount (1956) via Internet Archive',
    likes: 1840,
    views: 12400,
  },
  {
    id: 'ia-superman_1941',
    title: 'Superman (1941 Classic)',
    synopsis: 'Episode animasi legendaris pertama Superman karya Fleischer Studios saat menyelamatkan Metropolis dari ilmuwan gila. Visual klasik bersejarah.',
    posterUrl: 'https://archive.org/services/img/superman_1941',
    streamUrl: 'https://archive.org/download/superman_1941/superman_1941_512kb.mp4',
    lowQualityUrl: 'https://archive.org/download/superman_1941/superman_1941_512kb.mp4',
    year: 1941,
    durationSec: 621,
    sizeMb: 43.1,
    genre: 'Kartun Aksi',
    ageRating: 'SU',
    categories: ['Untukmu', 'Kartun', 'Anak & Keluarga', 'Film'],
    sourceId: 'internet_archive_cartoon',
    sourceName: 'Internet Archive Animation & Cartoons',
    sourcePageUrl: 'https://archive.org/details/superman_1941',
    licenseUrl: 'http://creativecommons.org/licenses/publicdomain/',
    licenseLabel: 'Domain Publik (Bebas Tayang)',
    credit: 'Fleischer Studios (1941) via Internet Archive',
    likes: 3120,
    views: 28900,
  },
  {
    id: 'ia-ElephantsDream',
    title: 'Elephants Dream',
    synopsis: 'Film pendek animasi 3D terbuka pertama dari Blender Foundation tentang Proog dan Emo yang menjelajahi mesin misterius raksasa.',
    posterUrl: 'https://archive.org/services/img/ElephantsDream',
    streamUrl: 'https://archive.org/download/ElephantsDream/ed_1024.mp4',
    year: 2006,
    durationSec: 654,
    sizeMb: 64.7,
    genre: 'Animasi 3D Sci-Fi',
    ageRating: '7+',
    categories: ['Untukmu', 'Kartun', 'Film', 'Edukasi'],
    sourceId: 'internet_archive_cartoon',
    sourceName: 'Internet Archive Animation & Cartoons',
    sourcePageUrl: 'https://archive.org/details/ElephantsDream',
    licenseUrl: 'http://creativecommons.org/licenses/by/3.0/us/',
    licenseLabel: 'Creative Commons BY',
    credit: 'Blender Foundation / Orange Open Movie Project (CC BY 3.0)',
    likes: 2650,
    views: 19400,
  },
  {
    id: 'ia-Sintel',
    title: 'Sintel (Open Movie)',
    synopsis: 'Kisah animasi 3D epik dan menyentuh karya Blender Foundation tentang perjalanan Sintel mencari sahabat naganya melewati negeri jauh.',
    posterUrl: 'https://archive.org/services/img/Sintel',
    streamUrl: 'https://archive.org/download/Sintel/sintel-2048-stereo.mp4',
    year: 2010,
    durationSec: 888,
    sizeMb: 269.6,
    genre: 'Animasi Fantasi',
    ageRating: '7+',
    categories: ['Untukmu', 'Kartun', 'Film', 'Video Panjang'],
    sourceId: 'internet_archive_cartoon',
    sourceName: 'Internet Archive Animation & Cartoons',
    sourcePageUrl: 'https://archive.org/details/Sintel',
    licenseUrl: 'http://creativecommons.org/licenses/by/3.0/',
    licenseLabel: 'Creative Commons BY',
    credit: 'Blender Foundation / Durian Open Movie Project (CC BY 3.0)',
    likes: 4210,
    views: 36800,
  },
  {
    id: 'ia-Popeye_Nearlyweds',
    title: 'Popeye the Sailor: Nearlyweds',
    synopsis: 'Popeye dan Olive Oyl berusaha melangsungkan pernikahan penuh kejutan lucu akibat ulah jahil Bluto.',
    posterUrl: 'https://archive.org/services/img/Popeye_Nearlyweds',
    streamUrl: 'https://archive.org/download/Popeye_Nearlyweds/Popeye_Nearlyweds_512kb.mp4',
    lowQualityUrl: 'https://archive.org/download/Popeye_Nearlyweds/Popeye_Nearlyweds_512kb.mp4',
    year: 1956,
    durationSec: 374,
    sizeMb: 26.0,
    genre: 'Kartun Komedi',
    ageRating: 'SU',
    categories: ['Untukmu', 'Kartun', 'Anak & Keluarga'],
    sourceId: 'internet_archive_cartoon',
    sourceName: 'Internet Archive Animation & Cartoons',
    sourcePageUrl: 'https://archive.org/details/Popeye_Nearlyweds',
    licenseUrl: 'http://creativecommons.org/licenses/publicdomain/',
    licenseLabel: 'Domain Publik (Bebas Tayang)',
    credit: 'Famous Studios (1956) via Internet Archive',
    likes: 1290,
    views: 8700,
  },
  {
    id: 'ia-spree_lunch',
    title: 'Spree Lunch',
    synopsis: 'Kartun pendek penuh warna tahun 1957 tentang persaingan dua pemilik kedai makan klasik yang berujung kekacauan kocak.',
    posterUrl: 'https://archive.org/services/img/spree_lunch',
    streamUrl: 'https://archive.org/download/spree_lunch/spree_lunch_512kb.mp4',
    lowQualityUrl: 'https://archive.org/download/spree_lunch/spree_lunch_512kb.mp4',
    year: 1957,
    durationSec: 363,
    sizeMb: 25.3,
    genre: 'Kartun Klasik',
    ageRating: 'SU',
    categories: ['Untukmu', 'Kartun', 'Anak & Keluarga'],
    sourceId: 'internet_archive_cartoon',
    sourceName: 'Internet Archive Animation & Cartoons',
    sourcePageUrl: 'https://archive.org/details/spree_lunch',
    licenseUrl: 'http://creativecommons.org/licenses/publicdomain/',
    licenseLabel: 'Domain Publik (Bebas Tayang)',
    credit: 'Famous Studios (1957) via Internet Archive',
    likes: 940,
    views: 6200,
  },
  {
    id: 'ia-charlie_chaplin_film_fest',
    title: 'Charlie Chaplin Festival',
    synopsis: 'Kumpulan film pendek komedi bisu legendaris Charlie Chaplin dengan humor fisik abadi yang menghibur lintas generasi.',
    posterUrl: 'https://archive.org/services/img/charlie_chaplin_film_fest',
    streamUrl: 'https://archive.org/download/charlie_chaplin_film_fest/charlie_chaplin_film_fest.mp4',
    year: 1938,
    durationSec: 4646,
    sizeMb: 461.1,
    genre: 'Komedi Klasik',
    ageRating: 'SU',
    categories: ['Untukmu', 'Film', 'Video Panjang', 'Anak & Keluarga'],
    sourceId: 'internet_archive_film',
    sourceName: 'Internet Archive Feature Films',
    sourcePageUrl: 'https://archive.org/details/charlie_chaplin_film_fest',
    licenseUrl: 'http://creativecommons.org/licenses/publicdomain/',
    licenseLabel: 'Domain Publik (Bebas Tayang)',
    credit: 'Charlie Chaplin Archive via Internet Archive',
    likes: 5400,
    views: 49200,
  },
  {
    id: 'ia-his_girl_friday',
    title: 'His Girl Friday',
    synopsis: 'Film komedi romantis ruang redaksi terbaik tahun 1940 dengan dialog cepat dan alur cerita cerdas penuh kejutan.',
    posterUrl: 'https://archive.org/services/img/his_girl_friday',
    streamUrl: 'https://archive.org/download/his_girl_friday/his_girl_friday.mp4',
    year: 1940,
    durationSec: 5505,
    sizeMb: 548.6,
    genre: 'Komedi Romantis',
    ageRating: '13+',
    categories: ['Untukmu', 'Film', 'Video Panjang'],
    sourceId: 'internet_archive_film',
    sourceName: 'Internet Archive Feature Films',
    sourcePageUrl: 'https://archive.org/details/his_girl_friday',
    licenseUrl: 'http://creativecommons.org/licenses/publicdomain/',
    licenseLabel: 'Domain Publik (Bebas Tayang)',
    credit: 'Howard Hawks / Columbia Pictures (1940) via Internet Archive',
    likes: 3890,
    views: 31400,
  },
  {
    id: 'ia-JungleBook',
    title: 'Jungle Book (1942)',
    synopsis: 'Adaptasi live-action klasik petualangan Mowgli yang tumbuh di rimba raya bersama satwa liar dan mempelajari arti persahabatan.',
    posterUrl: 'https://archive.org/services/img/JungleBook',
    streamUrl: 'https://archive.org/download/JungleBook/Jungle_Book.mp4',
    year: 1942,
    durationSec: 6295,
    sizeMb: 625.2,
    genre: 'Petualangan Keluarga',
    ageRating: 'SU',
    categories: ['Untukmu', 'Film', 'Video Panjang', 'Anak & Keluarga'],
    sourceId: 'internet_archive_film',
    sourceName: 'Internet Archive Feature Films',
    sourcePageUrl: 'https://archive.org/details/JungleBook',
    licenseUrl: 'http://creativecommons.org/licenses/publicdomain/',
    licenseLabel: 'Domain Publik (Bebas Tayang)',
    credit: 'Alexander Korda / Zoltan Korda (1942) via Internet Archive',
    likes: 4120,
    views: 39100,
  },
  {
    id: 'ia-house_on_haunted_hill_ipod',
    title: 'House on Haunted Hill',
    synopsis: 'Film misteri klasik dibintangi Vincent Price: lima tamu ditantang bermalam di rumah tua misterius demi hadiah besar.',
    posterUrl: 'https://archive.org/services/img/house_on_haunted_hill_ipod',
    streamUrl: 'https://archive.org/download/house_on_haunted_hill_ipod/house_on_haunted_hill.mp4',
    year: 1959,
    durationSec: 4483,
    sizeMb: 804.6,
    genre: 'Misteri Klasik',
    ageRating: '13+',
    categories: ['Untukmu', 'Film', 'Video Panjang'],
    sourceId: 'internet_archive_film',
    sourceName: 'Internet Archive Feature Films',
    sourcePageUrl: 'https://archive.org/details/house_on_haunted_hill_ipod',
    licenseUrl: 'http://creativecommons.org/licenses/publicdomain/',
    licenseLabel: 'Domain Publik (Bebas Tayang)',
    credit: 'William Castle Productions (1959) via Internet Archive',
    likes: 2980,
    views: 25600,
  },
  {
    id: 'ia-VoyagetothePlanetofPrehistoricWomen',
    title: 'Voyage to the Planet of Prehistoric Women',
    synopsis: 'Film fiksi ilmiah retro tahun 1967 tentang misi penjelajahan astronot di planet Venus penuh lanskap imajinatif.',
    posterUrl: 'https://archive.org/services/img/VoyagetothePlanetofPrehistoricWomen',
    streamUrl: 'https://archive.org/download/VoyagetothePlanetofPrehistoricWomen/VoyagetothePlanetofPrehistoricWomen.mp4',
    year: 1967,
    durationSec: 4775,
    sizeMb: 473.6,
    genre: 'Sci-Fi Retro',
    ageRating: '13+',
    categories: ['Untukmu', 'Film', 'Video Panjang'],
    sourceId: 'internet_archive_film',
    sourceName: 'Internet Archive Feature Films',
    sourcePageUrl: 'https://archive.org/details/VoyagetothePlanetofPrehistoricWomen',
    licenseUrl: 'http://creativecommons.org/licenses/publicdomain/',
    licenseLabel: 'Domain Publik (Bebas Tayang)',
    credit: 'Filmgroup / Internet Archive Public Domain Collection',
    likes: 1520,
    views: 11800,
  },
  {
    id: 'ia-HealthYo1953',
    title: 'Health: Your Posture',
    synopsis: 'Video edukasi klasik untuk anak dan keluarga tentang pentingnya menjaga postur tubuh sehat saat duduk, berdiri, dan belajar.',
    posterUrl: 'https://archive.org/services/img/HealthYo1953',
    streamUrl: 'https://archive.org/download/HealthYo1953/HealthYo1953.mp4',
    year: 1953,
    durationSec: 640,
    sizeMb: 63.4,
    genre: 'Edukasi Anak',
    ageRating: 'SU',
    categories: ['Untukmu', 'Edukasi', 'Anak & Keluarga'],
    sourceId: 'internet_archive_edu',
    sourceName: 'Internet Archive Prelinger Educational',
    sourcePageUrl: 'https://archive.org/details/HealthYo1953',
    licenseUrl: 'http://creativecommons.org/licenses/publicdomain/',
    licenseLabel: 'Domain Publik (Bebas Tayang)',
    credit: 'Young America Films (1953) via Internet Archive',
    likes: 860,
    views: 5400,
  },
  {
    id: 'ia-Sleepfor1950',
    title: 'Sleep for Health',
    synopsis: 'Pelajaran ringan dan ramah anak mengenai manfaat tidur cukup agar tubuh bugar, fokus belajar, dan ceria sepanjang hari.',
    posterUrl: 'https://archive.org/services/img/Sleepfor1950',
    streamUrl: 'https://archive.org/download/Sleepfor1950/Sleepfor1950.mp4',
    year: 1950,
    durationSec: 644,
    sizeMb: 63.9,
    genre: 'Edukasi Kesehatan',
    ageRating: 'SU',
    categories: ['Untukmu', 'Edukasi', 'Anak & Keluarga'],
    sourceId: 'internet_archive_edu',
    sourceName: 'Internet Archive Prelinger Educational',
    sourcePageUrl: 'https://archive.org/details/Sleepfor1950',
    licenseUrl: 'http://creativecommons.org/licenses/publicdomain/',
    licenseLabel: 'Domain Publik (Bebas Tayang)',
    credit: 'Encyclopaedia Britannica Films (1950) via Internet Archive',
    likes: 790,
    views: 4900,
  },
  {
    id: 'ia-JoanAvoi1947',
    title: 'Joan Avoids a Cold',
    synopsis: 'Edukasi keluarga sederhana tentang kebiasaan hidup bersih dan cara mencegah flu sejak dini bagi anak sekolah.',
    posterUrl: 'https://archive.org/services/img/JoanAvoi1947',
    streamUrl: 'https://archive.org/download/JoanAvoi1947/JoanAvoi1947.mp4',
    year: 1947,
    durationSec: 625,
    sizeMb: 62.1,
    genre: 'Edukasi Anak',
    ageRating: 'SU',
    categories: ['Untukmu', 'Edukasi', 'Anak & Keluarga'],
    sourceId: 'internet_archive_edu',
    sourceName: 'Internet Archive Prelinger Educational',
    sourcePageUrl: 'https://archive.org/details/JoanAvoi1947',
    licenseUrl: 'http://creativecommons.org/licenses/publicdomain/',
    licenseLabel: 'Domain Publik (Bebas Tayang)',
    credit: 'Coronet Instructional Films (1947) via Internet Archive',
    likes: 720,
    views: 4300,
  },
  {
    id: 'ia-EatforHe1954',
    title: 'Eat for Health',
    synopsis: 'Panduan edukasi gizi seimbang yang menjelaskan lima kelompok makanan penting dengan cara visual yang mudah dipahami anak.',
    posterUrl: 'https://archive.org/services/img/EatforHe1954',
    streamUrl: 'https://archive.org/download/EatforHe1954/EatforHe1954.mp4',
    year: 1954,
    durationSec: 625,
    sizeMb: 62.0,
    genre: 'Edukasi Gizi',
    ageRating: 'SU',
    categories: ['Untukmu', 'Edukasi', 'Anak & Keluarga'],
    sourceId: 'internet_archive_edu',
    sourceName: 'Internet Archive Prelinger Educational',
    sourcePageUrl: 'https://archive.org/details/EatforHe1954',
    licenseUrl: 'http://creativecommons.org/licenses/publicdomain/',
    licenseLabel: 'Domain Publik (Bebas Tayang)',
    credit: 'Encyclopaedia Britannica Films (1954) via Internet Archive',
    likes: 810,
    views: 5100,
  },
  {
    id: 'ia-Doctorin1946',
    title: 'Doctor in Industry (Part I)',
    synopsis: 'Dokumenter edukasi sejarah perkembangan kesehatan kerja dan keselamatan industri di pertengahan abad ke-20.',
    posterUrl: 'https://archive.org/services/img/Doctorin1946',
    streamUrl: 'https://archive.org/download/Doctorin1946/Doctorin1946.mp4',
    year: 1946,
    durationSec: 1128,
    sizeMb: 111.8,
    genre: 'Dokumenter Edukasi',
    ageRating: 'SU',
    categories: ['Untukmu', 'Edukasi', 'Video Panjang'],
    sourceId: 'internet_archive_edu',
    sourceName: 'Internet Archive Prelinger Educational',
    sourcePageUrl: 'https://archive.org/details/Doctorin1946',
    licenseUrl: 'http://creativecommons.org/licenses/publicdomain/',
    licenseLabel: 'Domain Publik (Bebas Tayang)',
    credit: 'Jam Handy Organization (1946) via Internet Archive',
    likes: 640,
    views: 3800,
  },
  // Internal GENVAR Creator Series / Mini Drama showcasing multi-episode player with legal open MP4 clips
  {
    id: 'gv-series-01',
    title: 'Antologi Animasi Klasik (Series 3 Ep)',
    synopsis: 'Kumpulan episode animasi legendaris Domain Publik dalam satu playlist berseri agar pengguna langsung bisa mencoba fitur Daftar Episode, Lanjut Nonton, dan Tandai Sudah Ditonton.',
    posterUrl: 'https://archive.org/services/img/Popeye_forPresident',
    streamUrl: 'https://archive.org/download/Popeye_forPresident/Popeye_forPresident_512kb.mp4',
    lowQualityUrl: 'https://archive.org/download/Popeye_forPresident/Popeye_forPresident_512kb.mp4',
    year: 2026,
    durationSec: 1107,
    genre: 'Series Animasi',
    ageRating: 'SU',
    categories: ['Untukmu', 'Series', 'Mini Drama', 'Kartun', 'Kreator GENVAR'],
    sourceId: 'genvar_creator',
    sourceName: 'Kurasi Series GENVAR WORD',
    sourcePageUrl: 'https://archive.org/details/animationandcartoons',
    licenseUrl: 'http://creativecommons.org/licenses/publicdomain/',
    licenseLabel: 'Domain Publik (Kurasi Resmi)',
    credit: 'Kurasi GENVAR WORD dari Arsip Domain Publik Internet Archive',
    isSeries: true,
    likes: 2150,
    views: 15800,
    episodes: [
      {
        id: 'ep-1',
        number: 1,
        title: 'Episode 1: Popeye for President',
        durationSec: 370,
        streamUrl: 'https://archive.org/download/Popeye_forPresident/Popeye_forPresident_512kb.mp4',
        lowQualityUrl: 'https://archive.org/download/Popeye_forPresident/Popeye_forPresident_512kb.mp4',
        synopsis: 'Kampanye paling kocak di kota pelabuhan.',
      },
      {
        id: 'ep-2',
        number: 2,
        title: 'Episode 2: Nearlyweds',
        durationSec: 374,
        streamUrl: 'https://archive.org/download/Popeye_Nearlyweds/Popeye_Nearlyweds_512kb.mp4',
        lowQualityUrl: 'https://archive.org/download/Popeye_Nearlyweds/Popeye_Nearlyweds_512kb.mp4',
        synopsis: 'Rencana pernikahan yang diganggu kejutan tak terduga.',
      },
      {
        id: 'ep-3',
        number: 3,
        title: 'Episode 3: Spree Lunch',
        durationSec: 363,
        streamUrl: 'https://archive.org/download/spree_lunch/spree_lunch_512kb.mp4',
        lowQualityUrl: 'https://archive.org/download/spree_lunch/spree_lunch_512kb.mp4',
        synopsis: 'Persaingan seru dua kedai makan klasik.',
      },
    ],
  },
];
