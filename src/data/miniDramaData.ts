import type { DramaFilterKey, DramaSeries } from '../types';

export const DRAMA_SERIES_STORAGE_KEY = 'gw_creator_drama_series_v1';

export interface DramaPortalLink {
  id: 'wattpad' | 'pinedrama' | 'webtoon';
  tabLabel: string;
  title: string;
  subtitle: string;
  categoryLabel: string;
  url: string;
  badge: string;
  gradient: [string, string, string];
  iconText: string;
  description: string;
  highlights: string[];
}

// Official integrated portal links from Blueprint_Mini_Drama_GENVAR_WORD.pdf
export const MINI_DRAMA_PORTALS: DramaPortalLink[] = [
  {
    id: 'wattpad',
    tabLabel: 'Cerita Drakor',
    title: 'Wattpad: Drakor Stories',
    subtitle: 'Kumpulan Cerita Drama Korea',
    categoryLabel: 'Tab 1 · Cerita Drakor',
    url: 'https://www.wattpad.com/stories/drakor',
    badge: 'NOVEL & CERITA',
    gradient: ['#022c22', '#047857', '#10b981'],
    iconText: 'W',
    description:
      'Jelajahi ribuan cerita bergaya drama Korea, romansa manis, hingga plot twist emosional langsung di dalam Mini Drama GENVAR WORD.',
    highlights: ['Update harian penulis', 'Romance & Slice of Life', 'Daftar baca favorit'],
  },
  {
    id: 'pinedrama',
    tabLabel: 'PineDrama',
    title: 'PineDrama: Short Drama',
    subtitle: 'Streaming Mini Drama Vertikal',
    categoryLabel: 'Tab 2 · Drama Pendek',
    url: 'https://m.pinedrama.id/',
    badge: 'VIDEO VERTIKAL',
    gradient: ['#064e3b', '#059669', '#0f766e'],
    iconText: 'P',
    description:
      'Tonton episode mini drama vertikal singkat dengan alur cepat, kualitas tajam, dan langsung terhubung ke fitur interaksi komunitas.',
    highlights: ['Episode 1–3 menit', 'Subtitle Indonesia', 'Auto-binge vertikal'],
  },
  {
    id: 'webtoon',
    tabLabel: 'Komik Drama',
    title: 'WEBTOON: The Tiger Next Door',
    subtitle: 'Serial Komik Romantis & Drama',
    categoryLabel: 'Tab 3 · Komik Drama',
    url: 'https://m.webtoons.com/id/romance/the-tiger-next-door/list?title_no=8287',
    badge: 'KOMIK ROMANSA',
    gradient: ['#022c22', '#065f46', '#34d399'],
    iconText: 'T',
    description:
      'Baca episode serial komik romantis dan drama populer "The Tiger Next Door" langsung di dalam pembaca terintegrasi GENVAR WORD.',
    highlights: ['Visual berwarna HD', 'Bahasa Indonesia', 'Episode berurutan'],
  },
];

export const DRAMA_FILTER_CONFIG: Record<
  DramaFilterKey,
  { label: string; css: string; gradient: [string, string, string]; music: string; desc: string }
> = {
  Romantis: {
    label: 'Romantis',
    css: 'sepia(0.14) saturate(1.22) brightness(1.06) contrast(1.04)',
    gradient: ['#064e3b', '#047857', '#d97706'],
    music: 'Senja di Pelabuhan Ratu (Acoustic)',
    desc: 'Hangat keemasan lembut untuk adegan manis & haru.',
  },
  Melankolis: {
    label: 'Melankolis',
    css: 'saturate(0.75) contrast(1.08) brightness(0.95) hue-rotate(-8deg)',
    gradient: ['#0f172a', '#064e3b', '#0f766e'],
    music: 'Piano Hujan Malam (Instrumental)',
    desc: 'Nuansa teduh mendalam untuk adegan perpisahan & rindu.',
  },
  Tegang: {
    label: 'Tegang',
    css: 'contrast(1.24) brightness(0.9) saturate(1.12)',
    gradient: ['#022c22', '#064e3b', '#1e293b'],
    music: 'Detak Misteri Cinema (Score)',
    desc: 'Kontras sinematik tajam untuk klimaks & rahasia besar.',
  },
  Komedi: {
    label: 'Komedi',
    css: 'brightness(1.09) saturate(1.28) contrast(1.04)',
    gradient: ['#047857', '#10b981', '#eab308'],
    music: 'Ceria Nusantara Pizzicato',
    desc: 'Cerah hidup segar untuk adegan lucu & keseharian.',
  },
};

export const DRAMA_MUSIC_LIST = [
  'Senja di Pelabuhan Ratu (Acoustic)',
  'Piano Hujan Malam (Instrumental)',
  'Detak Misteri Cinema (Score)',
  'Ceria Nusantara Pizzicato',
  'Cahaya Hijau Emerald OST',
  'Biola Rindu di Kota Hujan',
];

export const INITIAL_DRAMA_SERIES: DramaSeries[] = [
  {
    id: 'ser-sukabumi-love',
    title: 'Janji di Tepi Cicatih',
    creator: 'Raka Pratama',
    handle: '@raka.sinema',
    genre: 'Romantis',
    synopsis:
      'Dua sahabat masa kecil dari Sukabumi bertemu kembali setelah 7 tahun saat proyek revitalisasi sungai mempertemukan mimpi dan rahasia lama.',
    posterGradient: ['#022c22', '#047857', '#d97706'],
    followersCount: 14820,
    linkedLive: true,
    episodes: [
      {
        id: 'ep-sk-1',
        number: 1,
        title: 'Pertemuan Tak Terduga',
        duration: '01:45',
        script:
          'Raka: "Tidak menyangka hujan di tepi Sungai Cicatih membawa kita kembali ke tempat yang sama."\nDira: "Aku pikir kamu sudah lupa jalan pulang ke Sukabumi, Raka..."',
        scenes: ['Adegan 1: Jembatan Senja', 'Adegan 2: Tatapan Pertama', 'Adegan 3: Surat Lama'],
        filterKey: 'Romantis',
        musicTitle: 'Senja di Pelabuhan Ratu (Acoustic)',
        gradient: ['#022c22', '#047857', '#d97706'],
        views: '2,4 jt',
        likes: 98400,
        postedAt: '2 hari lalu',
      },
      {
        id: 'ep-sk-2',
        number: 2,
        title: 'Rahasia di Balik Undangan',
        duration: '02:05',
        script:
          'Dira: "Kalau benar kamu kembali untuk menetap, kenapa tiket pulang ke Jakarta masih ada di tasmu?"\nRaka: "Karena ada satu janji yang belum sempat aku lunasi."',
        scenes: ['Adegan 1: Kedai Kopi', 'Adegan 2: Pertengkaran Kecil', 'Adegan 3: Cliffhanger'],
        filterKey: 'Melankolis',
        musicTitle: 'Piano Hujan Malam (Instrumental)',
        gradient: ['#0f172a', '#064e3b', '#0f766e'],
        views: '1,9 jt',
        likes: 81200,
        postedAt: '1 hari lalu',
      },
      {
        id: 'ep-sk-3',
        number: 3,
        title: 'Pilihan Terakhir Sebelum Fajar',
        duration: '01:58',
        script:
          'Raka: "Beri aku satu malam lagi untuk membuktikan bahwa masa depan kita dimulai di sini."\nDira: "Lalu tunjukkan padaku, bukan hanya dengan kata-kata."',
        scenes: ['Adegan 1: Kabut Pagi', 'Adegan 2: Pengakuan Jujur'],
        filterKey: 'Romantis',
        musicTitle: 'Cahaya Hijau Emerald OST',
        gradient: ['#064e3b', '#059669', '#10b981'],
        views: '1,3 jt',
        likes: 64500,
        postedAt: '8 jam lalu',
      },
    ],
  },
  {
    id: 'ser-ceo-genvar',
    title: 'Pewaris Menara Emerald',
    creator: 'Nabila Rahmawati',
    handle: '@nabila.drama',
    genre: 'Tegang',
    synopsis:
      'Seorang desainer muda yang diremehkan di ruang rapat ternyata menyimpan cetak biru asli penyelamat perusahaan raksasa PT Nusantara Digital.',
    posterGradient: ['#022c22', '#064e3b', '#1e293b'],
    followersCount: 28400,
    linkedLive: true,
    episodes: [
      {
        id: 'ep-ce-1',
        number: 1,
        title: 'Kertas yang Dibuang di Lantai 40',
        duration: '02:12',
        script:
          'Direktur: "Idemu terlalu sederhana untuk proyek nasional."\nNadia: "Sederhana bukan berarti lemah. Tunggu laporan server malam ini, Pak."',
        scenes: ['Adegan 1: Ruang Rapat', 'Adegan 2: Pengkhianatan Rekan'],
        filterKey: 'Tegang',
        musicTitle: 'Detak Misteri Cinema (Score)',
        gradient: ['#022c22', '#064e3b', '#1e293b'],
        views: '5,1 jt',
        likes: 214000,
        postedAt: '3 hari lalu',
      },
      {
        id: 'ep-ce-2',
        number: 2,
        title: 'Identitas Asli Terungkap',
        duration: '02:20',
        script:
          'Nadia: "Selamat pagi semuanya. Nama saya Nadia, dan pagi ini saham mayoritas resmi berpindah tangan."\nSemua terdiam di ruang dewan.',
        scenes: ['Adegan 1: Pintu Lift Terbuka', 'Adegan 2: Pengumuman Dewan'],
        filterKey: 'Tegang',
        musicTitle: 'Detak Misteri Cinema (Score)',
        gradient: ['#064e3b', '#047857', '#0f172a'],
        views: '4,6 jt',
        likes: 189000,
        postedAt: '1 hari lalu',
      },
    ],
  },
  {
    id: 'ser-tetangga-lucu',
    title: 'Kontrakan Nomor 7',
    creator: 'Budi Santoso',
    handle: '@budi.komedi',
    genre: 'Komedi',
    synopsis:
      'Kisah heboh tiga penghuni kontrakan yang kompak menghadapi tagihan listrik, kucing oren pencuri gorengan, dan ibu kos super teliti.',
    posterGradient: ['#047857', '#10b981', '#eab308'],
    followersCount: 9240,
    episodes: [
      {
        id: 'ep-kt-1',
        number: 1,
        title: 'Misteri Bakwan Hilang',
        duration: '01:30',
        script:
          'Budi: "Siapa yang makan bakwan terakhir di meja dapur?!"\nRian: "Demi Allah bukan saya, itu pasti kucing oren sebelah!"',
        scenes: ['Adegan 1: Dapur Pagi', 'Adegan 2: Sidang Darurat'],
        filterKey: 'Komedi',
        musicTitle: 'Ceria Nusantara Pizzicato',
        gradient: ['#047857', '#10b981', '#eab308'],
        views: '1,6 jt',
        likes: 76300,
        postedAt: '4 hari lalu',
      },
      {
        id: 'ep-kt-2',
        number: 2,
        title: 'Razia Ibu Kos',
        duration: '01:40',
        script:
          'Ibu Kos: "Assalamualaikum, anak-anak! Bulan sudah pindah tanggal lho!"\nSemua langsung pura-pura tidur serempak.',
        scenes: ['Adegan 1: Ketukan Pintu', 'Adegan 2: Aksi Ngumpet'],
        filterKey: 'Komedi',
        musicTitle: 'Ceria Nusantara Pizzicato',
        gradient: ['#059669', '#047857', '#d97706'],
        views: '1,1 jt',
        likes: 53400,
        postedAt: '2 hari lalu',
      },
    ],
  },
];

export function loadCreatorDramaSeries(): DramaSeries[] {
  try {
    const raw = localStorage.getItem(DRAMA_SERIES_STORAGE_KEY);
    if (!raw) return INITIAL_DRAMA_SERIES;
    const parsed = JSON.parse(raw) as DramaSeries[];
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_DRAMA_SERIES;
    // Merge user-created series safely with defaults so defaults always remain available
    const existingIds = new Set(parsed.map((s) => s.id));
    const missingDefaults = INITIAL_DRAMA_SERIES.filter((s) => !existingIds.has(s.id));
    return [...parsed, ...missingDefaults];
  } catch {
    return INITIAL_DRAMA_SERIES;
  }
}

export function saveCreatorDramaSeries(seriesList: DramaSeries[]): void {
  try {
    localStorage.setItem(DRAMA_SERIES_STORAGE_KEY, JSON.stringify(seriesList));
  } catch {
    // ignore quota errors
  }
}
