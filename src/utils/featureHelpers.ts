import type { AppLanguage, HomeFeedTab } from '../types';

/**
 * Deterministic 21x21 QR-like crisp matrix encoder for VIP digital identity cards.
 * Uses standard 3-corner finder patterns, timing strips, and hashed data modules
 * so every user handle produces a unique, sharp, high-contrast vector QR code.
 */
export function generateQrMatrix(payload: string, size = 21): boolean[][] {
  const matrix: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
  const reserved: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  const placeFinder = (row0: number, col0: number) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = row0 + r;
        const cc = col0 + c;
        if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
        reserved[rr][cc] = true;
        const inBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const inInner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        const inGap = r === -1 || r === 7 || c === -1 || c === 7;
        matrix[rr][cc] = !inGap && (inBorder || inInner);
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    reserved[6][i] = true;
    reserved[i][6] = true;
    matrix[6][i] = i % 2 === 0;
    matrix[i][6] = i % 2 === 0;
  }

  // Deterministic FNV-1a-style hash stream from payload
  let hash = 2166136261;
  for (let i = 0; i < payload.length; i++) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (reserved[r][c]) continue;
      hash ^= (r * 31 + c * 17 + 7) & 0xff;
      hash = Math.imul(hash, 16777619) >>> 0;
      matrix[r][c] = (hash & 3) !== 0 && ((hash >> 2) & 1) === 1;
    }
  }

  return matrix;
}

export interface ExtendedTranslations {
  feedTabs: Record<HomeFeedTab, string>;
  exploreTitle: string;
  exploreSubtitle: string;
  exploreSearch: string;
  shopTitle: string;
  shopSubtitle: string;
  shopSellBtn: string;
  shopCartBtn: string;
  studioTitle: string;
  studioSubtitle: string;
  studioPublishBtn: string;
  chatTitle: string;
  chatSubtitle: string;
  profileEditBtn: string;
  profileBadgesBtn: string;
  profileVipBtn: string;
  leaderboardTitle: string;
  copilotTitle: string;
  copilotPlaceholder: string;
  settingsTitle: string;
  soundOnLabel: string;
  soundOffLabel: string;
}

export const EXTENDED_I18N: Record<AppLanguage, ExtendedTranslations> = {
  id: {
    feedTabs: {
      saran: 'Saran',
      mengikuti: 'Mengikuti',
      teman: 'Teman',
      lokal: 'Sukabumi',
      komunitas: 'Komunitas',
      'mini-drama': 'Mini Drama',
      'untuk-anda': 'Untuk Anda',
      live: 'LIVE',
      'video-panjang': 'Video Panjang',
      kartun: 'Kartun TV',
      berita: 'Berita',
      browser: 'Link',
    },
    exploreTitle: 'Jelajahi Lemari Jutaan Kategori',
    exploreSubtitle: 'Ketuk pintu lemari untuk membukanya dan menjelajahi jutaan topik pilihan Nusantara.',
    exploreSearch: 'Cari pintu kategori...',
    shopTitle: 'Toko GENVAR WORD',
    shopSubtitle: 'Belanja produk kreator & UMKM lokal atau mulai berjualan dalam hitungan detik.',
    shopSellBtn: 'Buka Toko / Tambah Produk',
    shopCartBtn: 'Keranjang',
    studioTitle: 'Buat & Terbitkan Konten',
    studioSubtitle: 'Rekam kamera, unggah galeri, pilih musik HP, terapkan filter sinematik, dan langsung tampil di Beranda.',
    studioPublishBtn: 'Posting Sekarang',
    chatTitle: 'GENVAR Chat',
    chatSubtitle: 'Komunikasi aman & terintegrasi WhatsApp',
    profileEditBtn: 'Edit Profil',
    profileBadgesBtn: 'Pilih Lencana Centang Gratis (400)',
    profileVipBtn: 'Kartu VIP & QR Saya',
    leaderboardTitle: 'Papan Peringkat Dunia',
    copilotTitle: 'GENVAR AI Co-Pilot',
    copilotPlaceholder: 'Tanyakan ide konten viral, caption, atau tren hari ini...',
    settingsTitle: 'Pengaturan Lengkap',
    soundOnLabel: 'Suara Aktif',
    soundOffLabel: 'Suara Bisukan',
  },
  su: {
    feedTabs: {
      saran: 'Saran',
      mengikuti: 'Nuturkeun',
      teman: 'Rerencangan',
      lokal: 'Sukabumi',
      komunitas: 'Komunitas',
      'mini-drama': 'Mini Drama',
      'untuk-anda': 'Pikeun Anjeun',
      live: 'LIVE',
      'video-panjang': 'Video Panjang',
      kartun: 'Kartun TV',
      berita: 'Warta',
      browser: 'Tautan',
    },
    exploreTitle: 'Jelajah Lomari Jutaan Kategori',
    exploreSubtitle: 'Ketok panto lomari pikeun muka jutaan topik pilihan Nusantara.',
    exploreSearch: 'Pilari panto kategori...',
    shopTitle: 'Warung GENVAR WORD',
    shopSubtitle: 'Balanja produk kreator & UMKM lokal atawa mimiti jualan gancang.',
    shopSellBtn: 'Muka Warung / Tambah Produk',
    shopCartBtn: 'Karanjang',
    studioTitle: 'Damel & Medalkeun Konten',
    studioSubtitle: 'Rekam kamera, unggah galeri, pilih musik HP, sareng pasang filter sinematik.',
    studioPublishBtn: 'Medal Ayeuna',
    chatTitle: 'GENVAR Talatah',
    chatSubtitle: 'Komunikasi aman terintegrasi WhatsApp',
    profileEditBtn: 'Edit Profil',
    profileBadgesBtn: 'Pilih Lencana Centang Gratis (400)',
    profileVipBtn: 'Kartu VIP & QR Abdi',
    leaderboardTitle: 'Papan Peringkat Dunya',
    copilotTitle: 'GENVAR AI Co-Pilot',
    copilotPlaceholder: 'Taroskeun ide konten viral, caption, atawa tren poe ieu...',
    settingsTitle: 'Setelan Lengkep',
    soundOnLabel: 'Sora Hurung',
    soundOffLabel: 'Sora Pareum',
  },
  jv: {
    feedTabs: {
      saran: 'Saran',
      mengikuti: 'Melu',
      teman: 'Kanca',
      lokal: 'Sukabumi',
      komunitas: 'Komunitas',
      'mini-drama': 'Mini Drama',
      'untuk-anda': 'Kanggo Sampeyan',
      live: 'LIVE',
      'video-panjang': 'Video Dawa',
      kartun: 'Kartun TV',
      berita: 'Pawarta',
      browser: 'Pranala',
    },
    exploreTitle: 'Jelajahi Lemari Yutan Kategori',
    exploreSubtitle: 'Tutuk lawang lemari kanggo mbukak yutan topik pilihan Nusantara.',
    exploreSearch: 'Golek lawang kategori...',
    shopTitle: 'Toko GENVAR WORD',
    shopSubtitle: 'Blanja produk kreator & UMKM lokal utawa miwiti dodolan cepet.',
    shopSellBtn: 'Buka Toko / Tambah Produk',
    shopCartBtn: 'Kranjang',
    studioTitle: 'Gawe & Terbitake Konten',
    studioSubtitle: 'Rekam kamera, unggah galeri, pilih musik HP, lan pasang filter sinematik.',
    studioPublishBtn: 'Unggah Saiki',
    chatTitle: 'GENVAR Pesen',
    chatSubtitle: 'Komunikasi aman nyambung WhatsApp',
    profileEditBtn: 'Sunting Profil',
    profileBadgesBtn: 'Pilih Lencana Centang Gratis (400)',
    profileVipBtn: 'Kartu VIP & QR Kula',
    leaderboardTitle: 'Papan Peringkat Donya',
    copilotTitle: 'GENVAR AI Co-Pilot',
    copilotPlaceholder: 'Takokake ide konten viral, caption, utawa tren dina iki...',
    settingsTitle: 'Setelan Jangkep',
    soundOnLabel: 'Swara Urip',
    soundOffLabel: 'Swara Mati',
  },
  en: {
    feedTabs: {
      saran: 'For You',
      mengikuti: 'Following',
      teman: 'Friends',
      lokal: 'Sukabumi',
      komunitas: 'Community',
      'mini-drama': 'Mini Drama',
      'untuk-anda': 'For You',
      live: 'LIVE',
      'video-panjang': 'Long Videos',
      kartun: 'TV Cartoons',
      berita: 'News',
      browser: 'Links',
    },
    exploreTitle: 'Explore Million-Topic Cabinets',
    exploreSubtitle: 'Tap any cabinet door to swing it open and browse curated Nusantara topics.',
    exploreSearch: 'Search category doors...',
    shopTitle: 'GENVAR WORD Shop',
    shopSubtitle: 'Shop from creators and local makers or launch your store in seconds.',
    shopSellBtn: 'Open Store / Add Product',
    shopCartBtn: 'Cart',
    studioTitle: 'Create & Publish Content',
    studioSubtitle: 'Use camera, gallery, device music, and cinematic filters to publish straight to Home.',
    studioPublishBtn: 'Publish Now',
    chatTitle: 'GENVAR Chat',
    chatSubtitle: 'Secure messaging integrated with WhatsApp',
    profileEditBtn: 'Edit Profile',
    profileBadgesBtn: 'Choose Free Verified Badge (400)',
    profileVipBtn: 'My VIP Card & QR',
    leaderboardTitle: 'Global Leaderboard',
    copilotTitle: 'GENVAR AI Co-Pilot',
    copilotPlaceholder: 'Ask for viral video ideas, captions, or today’s trends...',
    settingsTitle: 'Full Settings',
    soundOnLabel: 'Sound On',
    soundOffLabel: 'Muted',
  },
};

export interface LeaderboardEntry {
  id: string;
  name: string;
  handle: string;
  badgeId: string;
  metricValue: number;
  metricLabel: string;
  isCurrentUser?: boolean;
  subtitle: string;
}

export function sortLeaderboard(entries: LeaderboardEntry[]): LeaderboardEntry[] {
  return [...entries].sort((a, b) => b.metricValue - a.metricValue);
}
