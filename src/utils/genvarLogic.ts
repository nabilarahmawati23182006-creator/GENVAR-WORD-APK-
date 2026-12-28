import type {
  AppLanguage,
  BadgeItem,
  BadgeShape,
  BadgeStyle,
  CartItem,
} from '../types';

export interface BadgeColorFamily {
  group: string;
  primary: string;
  secondary: string;
  check: string;
}

export const BADGE_COLOR_FAMILIES: BadgeColorFamily[] = [
  { group: 'Biru', primary: '#2563eb', secondary: '#38bdf8', check: '#ffffff' },
  { group: 'Hijau', primary: '#059669', secondary: '#34d399', check: '#ffffff' },
  { group: 'Emas', primary: '#d97706', secondary: '#fde047', check: '#0f172a' },
  { group: 'Merah', primary: '#dc2626', secondary: '#fb7185', check: '#ffffff' },
  { group: 'Ungu', primary: '#7c3aed', secondary: '#c084fc', check: '#ffffff' },
  { group: 'Pelangi', primary: '#059669', secondary: '#2563eb', check: '#fde047' },
  { group: 'Neon', primary: '#00d97e', secondary: '#00b8ff', check: '#062019' },
  { group: 'Berlian', primary: '#0ea5e9', secondary: '#e0f2fe', check: '#0f172a' },
  { group: 'Cyan', primary: '#0891b2', secondary: '#67e8f9', check: '#082f49' },
  { group: 'Rose', primary: '#e11d48', secondary: '#fda4af', check: '#ffffff' },
  { group: 'Amber', primary: '#ea580c', secondary: '#fbbf24', check: '#ffffff' },
  { group: 'Teal', primary: '#0d9488', secondary: '#5eead4', check: '#042f2e' },
  { group: 'Perak', primary: '#64748b', secondary: '#e2e8f0', check: '#0f172a' },
  { group: 'Perunggu', primary: '#92400e', secondary: '#d97706', check: '#fef3c7' },
  { group: 'Indigo', primary: '#4338ca', secondary: '#818cf8', check: '#ffffff' },
  { group: 'Lime', primary: '#65a30d', secondary: '#bef264', check: '#1a2e05' },
  { group: 'Magenta', primary: '#c026d3', secondary: '#f472b6', check: '#ffffff' },
  { group: 'Obsidian', primary: '#1e293b', secondary: '#10b981', check: '#34d399' },
  { group: 'Koral', primary: '#f43f5e', secondary: '#fb923c', check: '#ffffff' },
  { group: 'Aurora', primary: '#047857', secondary: '#e11d48', check: '#ffffff' },
];

export const BADGE_SHAPES: BadgeShape[] = [
  'seal',
  'rosette',
  'shield',
  'hexagon',
  'diamond',
];

export const BADGE_STYLES: BadgeStyle[] = [
  'glossy',
  'metallic',
  'neon',
  'halo',
];

const SHAPE_LABELS: Record<BadgeShape, string> = {
  seal: 'Segel',
  rosette: 'Rozet',
  shield: 'Perisai',
  hexagon: 'Heksagon',
  diamond: 'Berlian',
};

const STYLE_LABELS: Record<BadgeStyle, string> = {
  glossy: 'Kilap',
  metallic: 'Metalik',
  neon: 'Neon',
  halo: 'Halo',
};

export function generate400Badges(): BadgeItem[] {
  const badges: BadgeItem[] = [];
  let index = 1;
  for (const family of BADGE_COLOR_FAMILIES) {
    for (const shape of BADGE_SHAPES) {
      for (const style of BADGE_STYLES) {
        badges.push({
          id: `badge-${String(index).padStart(3, '0')}`,
          index,
          name: `${family.group} ${SHAPE_LABELS[shape]} ${STYLE_LABELS[style]}`,
          colorGroup: family.group,
          primaryColor: family.primary,
          secondaryColor: family.secondary,
          checkColor: family.check,
          shape,
          style,
        });
        index += 1;
      }
    }
  }
  return badges;
}

export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return 'Rp ' + safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function formatCompactNumber(num: number): string {
  if (num >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(1).replace(/\.0$/, '')}jt`;
  }
  if (num >= 1_000) {
    return `${(num / 1_000).toFixed(1).replace(/\.0$/, '')}rb`;
  }
  return String(num);
}

export interface WithdrawalValidationResult {
  valid: boolean;
  error?: string;
}

export function validateWithdrawal(input: {
  methodId: string;
  accountNumber: string;
  accountName: string;
  amount: number;
  balance: number;
}): WithdrawalValidationResult {
  if (!input.methodId.trim()) {
    return { valid: false, error: 'Pilih bank atau e-wallet tujuan pencairan.' };
  }
  const cleanAccount = input.accountNumber.replace(/\D/g, '');
  if (cleanAccount.length < 6) {
    return { valid: false, error: 'Nomor rekening atau nomor HP minimal 6 digit.' };
  }
  if (input.accountName.trim().length < 2) {
    return { valid: false, error: 'Masukkan nama pemilik rekening yang valid.' };
  }
  if (!Number.isFinite(input.amount) || input.amount < 10_000) {
    return { valid: false, error: 'Nominal pencairan minimal Rp 10.000.' };
  }
  if (input.amount > input.balance) {
    return { valid: false, error: 'Saldo koin GENVAR WORD tidak mencukupi.' };
  }
  return { valid: true };
}

export interface ProductValidationResult {
  valid: boolean;
  error?: string;
}

export function validateProductInput(input: {
  title: string;
  price: number;
  stock: number;
  category: string;
}): ProductValidationResult {
  if (input.title.trim().length < 3) {
    return { valid: false, error: 'Nama produk minimal 3 karakter.' };
  }
  if (!Number.isFinite(input.price) || input.price < 1_000) {
    return { valid: false, error: 'Harga produk minimal Rp 1.000.' };
  }
  if (!Number.isFinite(input.stock) || input.stock < 1) {
    return { valid: false, error: 'Stok produk minimal 1 unit.' };
  }
  if (!input.category.trim()) {
    return { valid: false, error: 'Pilih kategori produk terlebih dahulu.' };
  }
  return { valid: true };
}

export function computeCartTotals(items: CartItem[]): {
  subtotal: number;
  originalTotal: number;
  savings: number;
  shippingFee: number;
  shippingDiscount: number;
  itemCount: number;
} {
  let subtotal = 0;
  let originalTotal = 0;
  let itemCount = 0;
  for (const item of items) {
    subtotal += item.product.price * item.qty;
    originalTotal += Math.max(item.product.originalPrice, item.product.price) * item.qty;
    itemCount += item.qty;
  }
  const baseShipping = itemCount > 0 ? 15000 : 0;
  const shippingDiscount = subtotal >= 50000 ? baseShipping : Math.min(baseShipping, Math.round(subtotal * 0.25));
  return {
    subtotal,
    originalTotal,
    savings: Math.max(0, originalTotal - subtotal),
    shippingFee: Math.max(0, baseShipping - shippingDiscount),
    shippingDiscount,
    itemCount,
  };
}

export function computePatternMatch(entered: number[], saved: number[]): boolean {
  if (entered.length < 4) return false;
  if (saved.length === 0) return true;
  if (entered.length !== saved.length) return false;
  return entered.every((dot, idx) => dot === saved[idx]);
}

export function getSmartChatReply(userMessage: string, contactName: string): string {
  const lower = userMessage.toLowerCase();
  if (lower.includes('halo') || lower.includes('hai') || lower.includes('assalam')) {
    return `Halo juga! Salam hangat dari ${contactName} di GENVAR Chat. Ada proyek atau cerita menarik hari ini?`;
  }
  if (lower.includes('harga') || lower.includes('toko') || lower.includes('beli') || lower.includes('diskon')) {
    return 'Produk resmi kami tersedia langsung di tab Toko GENVAR WORD dengan promo flash sale dan checkout saldo koin.';
  }
  if (lower.includes('koin') || lower.includes('saldo') || lower.includes('tarik')) {
    return 'Klik ikon koin emas berputar di pojok Beranda untuk melihat hujan koin dan menu pencairan BCA, BRI, BNI, Mandiri, DANA, OVO, atau GoPay.';
  }
  if (lower.includes('ulang tahun') || lower.includes('23 desember') || lower.includes('natal')) {
    return 'Selamat Ulang Tahun 23 Desember 2026: Maju Halus! Semoga GENVAR WORD makin jaya dan bermanfaat untuk semua.';
  }
  if (lower.includes('lencana') || lower.includes('centang') || lower.includes('profil')) {
    return 'Di tab Profil tersedia 400 variasi lencana centang verifikasi warna-warni gratis yang bisa dipasang sekali klik.';
  }
  return `Pesan diterima oleh ${contactName}. Terima kasih sudah terhubung di ekosistem GENVAR WORD dari PT GENVAR WORD!`;
}

export interface UILabels {
  nav: Record<'beranda' | 'jelajahi' | 'toko' | 'studio' | 'pesan' | 'profil', string>;
  welcomeGreeting: string;
  celebrationHeadline: string;
  loginCta: string;
  searchPlaceholder: string;
}

export const UI_LABELS_BY_LANG: Record<AppLanguage, UILabels> = {
  id: {
    nav: {
      beranda: 'Beranda',
      jelajahi: 'Jelajahi',
      toko: 'Toko',
      studio: 'Buat',
      pesan: 'Pesan',
      profil: 'Profil',
    },
    welcomeGreeting: 'Selamat datang di ekosistem sosial masa depan dari PT GENVAR WORD.',
    celebrationHeadline: 'Selamat Ulang Tahun 23 Desember 2026: Maju Halus!',
    loginCta: 'MASUK DULU SINI',
    searchPlaceholder: 'Cari video, berita, toko, atau kreator...',
  },
  su: {
    nav: {
      beranda: 'Tepas',
      jelajahi: 'Jelajah',
      toko: 'Warung',
      studio: 'Damel',
      pesan: 'Talatah',
      profil: 'Profil',
    },
    welcomeGreeting: 'Wilujeng sumping di ekosistem sosial masa depan ti PT GENVAR WORD.',
    celebrationHeadline: 'Wilujeng Tepang Taun 23 Desember 2026: Maju Halus!',
    loginCta: 'LEBET HEULA KADIEU',
    searchPlaceholder: 'Pilari video, warta, warung, atawa kreator...',
  },
  jv: {
    nav: {
      beranda: 'Beranda',
      jelajahi: 'Jelajahi',
      toko: 'Toko',
      studio: 'Gawe',
      pesan: 'Pesen',
      profil: 'Profil',
    },
    welcomeGreeting: 'Sugeng rawuh wonten ekosistem sosial masa depan saking PT GENVAR WORD.',
    celebrationHeadline: 'Sugeng Tanggap Warsa 23 Desember 2026: Maju Halus!',
    loginCta: 'MLEBU DHISIK RENE',
    searchPlaceholder: 'Golek video, pawarta, toko, utawa kreator...',
  },
  en: {
    nav: {
      beranda: 'Home',
      jelajahi: 'Explore',
      toko: 'Shop',
      studio: 'Create',
      pesan: 'Chat',
      profil: 'Profile',
    },
    welcomeGreeting: 'Welcome to the future social super-app ecosystem from PT GENVAR WORD.',
    celebrationHeadline: 'Happy Anniversary December 23, 2026: Maju Halus!',
    loginCta: 'SIGN IN HERE',
    searchPlaceholder: 'Search videos, news, products, or creators...',
  },
};

export function safeUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}
