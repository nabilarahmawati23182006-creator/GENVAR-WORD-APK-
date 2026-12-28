export type GenmartCapStatus = 'AKTIF' | 'DALAM_PENGEMBANGAN' | 'BELUM_TERHUBUNG';

export interface GenmartCapability {
  id: string;
  domainId: number;
  domainName: string;
  indexInDomain: number;
  name: string;
  description: string;
  targetPage: string;
  accessRole: string;
  dataSource: string;
  status: GenmartCapStatus;
  integrationNote: string;
}

export interface GenmartVoucher {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  type: 'shipping' | 'discount' | 'first_order';
  minSpend: number;
  maxDiscount: number;
  pct: number;
  claimed: boolean;
}

export interface ProductVariation {
  id: string;
  name: string;
  colorHex: string;
  priceDelta: number;
  stock: number;
  sku: string;
}

export interface ProductReviewEntry {
  id: string;
  productId: string;
  author: string;
  rating: number;
  variationName: string;
  comment: string;
  createdAt: string;
  helpfulCount: number;
  verifiedBuyer: boolean;
}

export interface GenmartOrderItem {
  productId: string;
  title: string;
  seller: string;
  variationName: string;
  unitPrice: number;
  qty: number;
  gradient: [string, string];
  imageUrl?: string;
}

export type OrderStatus26 =
  | 'Menunggu Pembayaran'
  | 'Pembayaran Dikonfirmasi'
  | 'Pesanan Baru'
  | 'Menunggu Konfirmasi Penjual'
  | 'Sedang Diproses'
  | 'Menunggu Pengemasan'
  | 'Sedang Dikemas'
  | 'Siap Dikirim'
  | 'Menunggu Penjemputan Kurir'
  | 'Kurir Ditugaskan'
  | 'Paket Dijemput'
  | 'Dalam Perjalanan'
  | 'Tiba di Hub'
  | 'Sedang Disortir'
  | 'Dikirim ke Hub Berikutnya'
  | 'Tiba di Kota Tujuan'
  | 'Dalam Pengantaran'
  | 'Sampai di Alamat Tujuan'
  | 'Diterima Pembeli'
  | 'Selesai'
  | 'Menunggu Konfirmasi Otomatis'
  | 'Dibatalkan'
  | 'Gagal Dikirim'
  | 'Pengiriman Ulang'
  | 'Pengembalian Barang/Dana'
  | 'Sengketa';

export type OrderPaymentState =
  | 'MENUNGGU_PEMBAYARAN'
  | 'COD_DIKONFIRMASI'
  | 'TERKONFIRMASI_LOKAL'
  | 'DIBATALKAN';

export type CourierVehicleType =
  | 'Motor'
  | 'Mobil'
  | 'Van'
  | 'Pickup'
  | 'Truk Kecil'
  | 'Truk Besar'
  | 'Kargo'
  | 'Sepeda';

export interface GenmartOrderRecord {
  id: string;
  resi: string;
  createdAt: string;
  items: GenmartOrderItem[];
  recipientName: string;
  recipientPhone: string;
  shippingAddress: string;
  shippingOption: string;
  shippingFee: number;
  protectionEnabled: boolean;
  protectionFee: number;
  voucherCode?: string;
  voucherDiscount: number;
  promoDiscount: number;
  subtotal: number;
  total: number;
  paymentMethod: string;
  paymentState: OrderPaymentState;
  buyerNote: string;
  isDropshipper: boolean;
  dropshipName?: string;
  dropshipPhone?: string;
  status: OrderStatus26;
  trackingStepIndex: number; // 0..14 mapping to TRACKING_15_STAGES
  courierName: string;
  courierService: string;
  vehicleType: CourierVehicleType;
  packagingCompletedSteps: number[];
  courierRating?: number;
  courierTip?: number;
  productRated?: boolean;
  statusLogs: { time: string; label: string; note: string }[];
}

export interface GenmartPayoutRequest {
  id: string;
  bankName: string;
  accountNumberMasked: string;
  accountHolder: string;
  amount: number;
  status: 'Menunggu Verifikasi (Gateway Belum Terhubung)' | 'Dibatalkan';
  createdAt: string;
}

export interface GenmartFilterPrefs {
  origin: 'semua' | 'lokal' | 'impor';
  location: string;
  maxDays: number;
  payment: 'semua' | 'cod' | 'cicilan' | 'saldo';
  minRating: number;
  shipping: string;
  promos: string[];
}

export interface GenmartAuditLog {
  id: string;
  time: string;
  role: string;
  action: string;
  detail: string;
}

export const GM_STORAGE_KEYS = {
  orders: 'gw_gm_orders_v1',
  reviews: 'gw_gm_reviews_v1',
  vouchers: 'gw_gm_vouchers_v1',
  favorites: 'gw_gm_favorites_v1',
  capFavs: 'gw_gm_cap_favs_v1',
  payouts: 'gw_gm_payouts_v1',
  audit: 'gw_gm_audit_v1',
  sellerProfile: 'gw_gm_seller_profile_v1',
  draftProduct: 'gw_gm_product_draft_v1',
  address: 'gw_gm_address_v1',
} as const;

export const DEFAULT_FILTER_PREFS: GenmartFilterPrefs = {
  origin: 'semua',
  location: 'Semua Wilayah',
  maxDays: 0,
  payment: 'semua',
  minRating: 0,
  shipping: 'Semua',
  promos: [],
};

export const FILTER_LOCATIONS = [
  'Semua Wilayah',
  'Jabodetabek',
  'DKI Jakarta',
  'Jawa Barat',
  'Banten',
  'Jawa Tengah',
  'Jawa Timur',
  'Bali',
  'Sumatera',
  'Sulawesi',
  'Kalimantan',
];

export const FILTER_SHIPPING_OPTIONS = [
  'Semua',
  'Instan',
  'Same Day',
  'Reguler',
  'Hemat Kargo',
  'Ambil di Tempat',
];

export const FILTER_PROMO_TAGS = [
  'Promo XTRA+',
  'Bebas Pengembalian',
  '100% Ori',
  'Ready Stock',
  'Dengan Video',
  'Grosir',
];

export const GENMART_44_SECTORS = [
  'Fashion Wanita', 'Fashion Pria', 'Baju Muslim', 'Elektronik', 'Komputer & Laptop',
  'Ponsel & Tablet', 'Peralatan Rumah', 'Furnitur', 'Perlengkapan Dapur', 'Kertas & Alat Tulis',
  'Buku & Literasi', 'Pendidikan', 'Otomotif Motor', 'Otomotif Mobil', 'Aksesori Otomotif',
  'Olahraga', 'Kesehatan', 'Kecantikan', 'Makanan', 'Minuman',
  'Pertanian', 'Perkebunan', 'Peternakan', 'Perikanan', 'Industri',
  'Mesin & Teknik', 'Peralatan Konstruksi', 'Perkakas', 'Perlengkapan Kantor', 'Mainan & Hobi',
  'Bayi & Anak', 'Hewan Peliharaan', 'Kerajinan', 'Seni & Dekorasi', 'Musik',
  'Gaming', 'Fotografi', 'Perjalanan', 'Perlengkapan Outdoor', 'Produk Digital',
  'Jasa Profesional', 'UMKM Daerah', 'Grosir', 'Produk Internasional',
];

export const ORDER_26_STATUSES: OrderStatus26[] = [
  'Menunggu Pembayaran', 'Pembayaran Dikonfirmasi', 'Pesanan Baru', 'Menunggu Konfirmasi Penjual',
  'Sedang Diproses', 'Menunggu Pengemasan', 'Sedang Dikemas', 'Siap Dikirim',
  'Menunggu Penjemputan Kurir', 'Kurir Ditugaskan', 'Paket Dijemput', 'Dalam Perjalanan',
  'Tiba di Hub', 'Sedang Disortir', 'Dikirim ke Hub Berikutnya', 'Tiba di Kota Tujuan',
  'Dalam Pengantaran', 'Sampai di Alamat Tujuan', 'Diterima Pembeli', 'Selesai',
  'Menunggu Konfirmasi Otomatis', 'Dibatalkan', 'Gagal Dikirim', 'Pengiriman Ulang',
  'Pengembalian Barang/Dana', 'Sengketa',
];

export const PACKAGING_16_STEPS: string[] = [
  'Terima & verifikasi rincian pesanan',
  'Ambil barang dari rak gudang',
  'Scan barcode / verifikasi SKU',
  'Periksa kondisi fisik & jumlah barang',
  'Foto barang sebelum dikemas',
  'Pilih material kemasan (kardus/bubble wrap)',
  'Timbang paket dengan timbangan digital',
  'Ukur dimensi (P × L × T cm)',
  'Hitung berat volumetrik otomatis',
  'Cetak invoice rincian transaksi',
  'Cetak label pengiriman & barcode resi',
  'Tempel label & segel paket aman',
  'Foto paket akhir siap kirim',
  'Tandai status Siap Dikirim',
  'Serahkan paket ke kurir resmi',
  'Simpan bukti serah terima pengiriman',
];

export const TRACKING_15_STAGES: string[] = [
  'Pesanan dibuat',
  'Penjual memproses pesanan',
  'Paket sedang dikemas (SOP 16 langkah)',
  'Kurir ditugaskan',
  'Kurir menuju toko penjual',
  'Paket dijemput dari toko',
  'Tiba di hub sortir asal',
  'Sedang disortir',
  'Dikirim ke hub berikutnya',
  'Tiba di kota tujuan',
  'Kurir pengantaran ditugaskan',
  'Kurir menuju alamat pembeli',
  'Tiba di alamat tujuan',
  'Bukti penerimaan tercatat',
  'Pesanan selesai',
];

export const COURIER_VEHICLES: CourierVehicleType[] = [
  'Motor', 'Mobil', 'Van', 'Pickup', 'Truk Kecil', 'Truk Besar', 'Kargo', 'Sepeda',
];

export const GENMART_11_RBAC_ROLES = [
  'Super Admin',
  'Admin Marketplace',
  'Admin Penjual',
  'Admin Produk',
  'Admin Pesanan',
  'Admin Keuangan',
  'Admin Pengiriman',
  'Admin Customer Service',
  'Moderator',
  'Auditor',
  'Petugas Dukungan',
] as const;

export type GenmartAdminRole = (typeof GENMART_11_RBAC_ROLES)[number];

export const GENMART_DB_ENTITIES: { name: string; group: string; status: 'Tersimpan Lokal' | 'Belum Terhubung' }[] = [
  { name: 'users', group: 'Akun', status: 'Tersimpan Lokal' },
  { name: 'seller_profiles', group: 'Toko', status: 'Tersimpan Lokal' },
  { name: 'stores', group: 'Toko', status: 'Tersimpan Lokal' },
  { name: 'store_settings', group: 'Toko', status: 'Tersimpan Lokal' },
  { name: 'store_verifications', group: 'Toko', status: 'Belum Terhubung' },
  { name: 'products', group: 'Katalog', status: 'Tersimpan Lokal' },
  { name: 'product_categories', group: 'Katalog', status: 'Tersimpan Lokal' },
  { name: 'product_variations', group: 'Katalog', status: 'Tersimpan Lokal' },
  { name: 'product_media', group: 'Katalog', status: 'Tersimpan Lokal' },
  { name: 'inventory_stocks', group: 'Gudang', status: 'Tersimpan Lokal' },
  { name: 'warehouses', group: 'Gudang', status: 'Tersimpan Lokal' },
  { name: 'store_supplies', group: 'Operasional', status: 'Tersimpan Lokal' },
  { name: 'packaging_logs', group: 'Operasional', status: 'Tersimpan Lokal' },
  { name: 'carts', group: 'Transaksi', status: 'Tersimpan Lokal' },
  { name: 'cart_items', group: 'Transaksi', status: 'Tersimpan Lokal' },
  { name: 'orders', group: 'Transaksi', status: 'Tersimpan Lokal' },
  { name: 'order_items', group: 'Transaksi', status: 'Tersimpan Lokal' },
  { name: 'order_status_logs', group: 'Transaksi', status: 'Tersimpan Lokal' },
  { name: 'returns_refunds', group: 'Transaksi', status: 'Tersimpan Lokal' },
  { name: 'disputes', group: 'Transaksi', status: 'Belum Terhubung' },
  { name: 'shipments', group: 'Logistik', status: 'Tersimpan Lokal' },
  { name: 'couriers', group: 'Logistik', status: 'Belum Terhubung' },
  { name: 'fleet_vehicles', group: 'Logistik', status: 'Tersimpan Lokal' },
  { name: 'delivery_tracking_logs', group: 'Logistik', status: 'Tersimpan Lokal' },
  { name: 'delivery_proofs', group: 'Logistik', status: 'Belum Terhubung' },
  { name: 'vouchers', group: 'Promo', status: 'Tersimpan Lokal' },
  { name: 'promotions', group: 'Promo', status: 'Tersimpan Lokal' },
  { name: 'affiliate_links', group: 'Promo', status: 'Tersimpan Lokal' },
  { name: 'wallets', group: 'Keuangan', status: 'Tersimpan Lokal' },
  { name: 'seller_balances', group: 'Keuangan', status: 'Tersimpan Lokal' },
  { name: 'payout_requests', group: 'Keuangan', status: 'Belum Terhubung' },
  { name: 'payment_transactions', group: 'Keuangan', status: 'Belum Terhubung' },
  { name: 'invoices', group: 'Keuangan', status: 'Tersimpan Lokal' },
  { name: 'seller_chats', group: 'Komunikasi', status: 'Tersimpan Lokal' },
  { name: 'chat_messages', group: 'Komunikasi', status: 'Tersimpan Lokal' },
  { name: 'product_reviews', group: 'Komunikasi', status: 'Tersimpan Lokal' },
  { name: 'customer_profiles', group: 'CRM', status: 'Tersimpan Lokal' },
  { name: 'capability_registry', group: 'Sistem', status: 'Tersimpan Lokal' },
  { name: 'notifications', group: 'Sistem', status: 'Tersimpan Lokal' },
  { name: 'support_tickets', group: 'Sistem', status: 'Tersimpan Lokal' },
  { name: 'audit_logs', group: 'Sistem', status: 'Tersimpan Lokal' },
];

export const INITIAL_VOUCHERS: GenmartVoucher[] = [
  {
    id: 'v-first-100',
    code: 'GENMART100',
    title: 'Voucher Belanja Pertama 100%',
    subtitle: 'Diskon hingga Rp25.000 · Min. belanja Rp10.000',
    type: 'first_order',
    minSpend: 10000,
    maxDiscount: 25000,
    pct: 100,
    claimed: false,
  },
  {
    id: 'v-ongkir-0',
    code: 'ONGKIR0',
    title: 'Gratis Ongkir Se-Indonesia',
    subtitle: 'Potongan ongkir hingga Rp20.000 · Min. Rp50.000',
    type: 'shipping',
    minSpend: 50000,
    maxDiscount: 20000,
    pct: 100,
    claimed: false,
  },
  {
    id: 'v-food-60',
    code: 'GENFOOD60',
    title: 'Promo GENVAR Food s.d. 60%',
    subtitle: 'Berlaku produk Kuliner · Maks. Rp30.000',
    type: 'discount',
    minSpend: 25000,
    maxDiscount: 30000,
    pct: 60,
    claimed: false,
  },
  {
    id: 'v-mall-15',
    code: 'MALL15',
    title: 'Diskon Toko Resmi 15%',
    subtitle: 'Semua kategori · Maks. Rp50.000',
    type: 'discount',
    minSpend: 75000,
    maxDiscount: 50000,
    pct: 15,
    claimed: false,
  },
];

// 100 Primary Domains for the 5,000-Capability GENMART Seller Registry (100 x 50 = 5,000)
export const GENMART_100_DOMAINS: string[] = [
  'Dashboard Penjual', 'Profil Penjual', 'Manajemen Identitas Toko', 'Verifikasi Penjual', 'Manajemen Produk',
  'Kategori Produk', 'Variasi Produk', 'Foto Produk', 'Video Produk', 'Deskripsi Produk',
  'Harga Produk', 'Diskon Produk', 'Stok Produk', 'Gudang', 'Inventaris',
  'Barcode dan SKU', 'Impor Produk', 'Ekspor Produk', 'Pesanan Baru', 'Pemrosesan Pesanan',
  'Detail Pesanan', 'Pembatalan Pesanan', 'Pengembalian Barang', 'Pengembalian Dana', 'Komplain Transaksi',
  'Pengemasan', 'Label Pengiriman', 'Resi Pengiriman', 'Kurir', 'Pengiriman Reguler',
  'Pengiriman Ekspres', 'Pengiriman Instan', 'Pengiriman Kargo', 'Pengambilan Sendiri', 'Pelacakan GPS',
  'Peta Pengiriman 3D', 'Manajemen Armada', 'Manajemen Driver', 'Alamat Pengiriman', 'Manajemen Pelanggan',
  'CRM', 'Chat Penjual', 'Chat Otomatis', 'Notifikasi', 'Ulasan Pelanggan',
  'Moderasi Ulasan', 'Voucher', 'Promosi', 'Kampanye Diskon', 'Flash Sale',
  'Paket Bundling', 'Program Loyalitas', 'Affiliate', 'Live Shopping', 'Iklan Produk',
  'Analitik Penjualan', 'Analitik Pengunjung', 'Analitik Pelanggan', 'Laporan Keuangan', 'Saldo Penjual',
  'Penarikan Dana', 'Rekening Bank', 'Pembayaran Digital', 'Pajak dan Faktur', 'Rekonsiliasi',
  'Langganan Layanan', 'Pusat Edukasi Penjual', 'Pusat Bantuan', 'Tiket Dukungan', 'Keamanan Akun',
  'Autentikasi', 'Hak Akses', 'Manajemen Karyawan', 'Cabang Toko', 'Multi-Gudang',
  'Multi-Toko', 'Toko Internasional', 'Multi-Bahasa', 'Multi-Mata Uang', 'Pengaturan Toko',
  'Pengaturan Pesanan', 'Pengaturan Chat', 'Pengaturan Privasi', 'Pengaturan Notifikasi', 'Pengaturan Pengiriman',
  'Pengaturan Pembayaran', 'Pengaturan Pajak', 'Pengaturan Tampilan', 'Otomatisasi Bisnis', 'AI Seller Assistant',
  'AI Rekomendasi Harga', 'AI Analisis Produk', 'AI Prediksi Stok', 'AI Layanan Pelanggan', 'Pencegahan Penipuan',
  'Audit Aktivitas', 'Admin Control Center', 'Integrasi API', 'Database dan Backup', 'Sistem Kualitas dan Pengujian',
];

const FEATURE_VERBS = [
  'Ringkasan', 'Konfigurasi', 'Filter Cepat', 'Pencarian', 'Template',
  'Validasi', 'Otomasi', 'Sinkronisasi', 'Pratinjau', 'Riwayat',
];

const FEATURE_ASPECTS = [
  'Operasional Utama', 'Standar Data', 'Kontrol Akses', 'Notifikasi Status', 'Ekspor & Audit',
];

// Honest local-status mapping: only domains with real local UI/logic get AKTIF on a few core items.
const ACTIVE_DOMAINS_CORE = new Set<number>([1, 5, 6, 7, 11, 13, 19, 20, 21, 26, 27, 28, 36, 45, 47, 56, 60, 80, 90, 97]);
const EXTERNAL_DOMAINS = new Set<number>([4, 29, 30, 31, 32, 33, 35, 38, 61, 62, 63, 64, 65, 77, 86, 87, 98, 99]);

export function buildAll5000Capabilities(): GenmartCapability[] {
  const result: GenmartCapability[] = [];
  for (let d = 0; d < GENMART_100_DOMAINS.length; d++) {
    const domainId = d + 1;
    const domainName = GENMART_100_DOMAINS[d];
    const isExternal = EXTERNAL_DOMAINS.has(domainId);
    const isCoreActive = ACTIVE_DOMAINS_CORE.has(domainId);

    for (let f = 1; f <= 50; f++) {
      const verb = FEATURE_VERBS[(f - 1) % FEATURE_VERBS.length];
      const aspect = FEATURE_ASPECTS[Math.floor((f - 1) / FEATURE_VERBS.length) % FEATURE_ASPECTS.length];
      const id = `gm-d${String(domainId).padStart(3, '0')}-f${String(f).padStart(2, '0')}`;

      let status: GenmartCapStatus = 'DALAM_PENGEMBANGAN';
      let integrationNote = 'Siap diaktifkan pada modul internal GENMART.';
      if (isExternal) {
        status = 'BELUM_TERHUBUNG';
        integrationNote = 'Memerlukan integrasi API/gateway eksternal terverifikasi.';
      } else if (isCoreActive && f <= 3) {
        status = 'AKTIF';
        integrationNote = 'Aktif secara lokal di perangkat ini (tersimpan di browser).';
      }

      result.push({
        id,
        domainId,
        domainName,
        indexInDomain: f,
        name: `${verb} ${domainName} #${f}`,
        description: `Modul ${aspect.toLowerCase()} untuk ${domainName.toLowerCase()} (${id}). Mendukung standar operasional marketplace GENMART.`,
        targetPage: isExternal ? 'Integrasi Eksternal & Pengaturan' : 'GENMART Pusat Penjual / Toko',
        accessRole: domainId >= 96 ? 'Super Admin / Auditor' : 'Penjual / Admin Toko',
        dataSource: isExternal ? 'API Eksternal (Belum Terhubung)' : 'Registri Lokal GENMART (gw_gm_*)',
        status,
        integrationNote,
      });
    }
  }
  return result;
}

export function getGenmartCapCounts(caps: GenmartCapability[]) {
  let AKTIF = 0;
  let DALAM_PENGEMBANGAN = 0;
  let BELUM_TERHUBUNG = 0;
  for (const c of caps) {
    if (c.status === 'AKTIF') AKTIF++;
    else if (c.status === 'BELUM_TERHUBUNG') BELUM_TERHUBUNG++;
    else DALAM_PENGEMBANGAN++;
  }
  return { total: caps.length, AKTIF, DALAM_PENGEMBANGAN, BELUM_TERHUBUNG };
}

export function paginateGenmart<T>(items: T[], page: number, pageSize: number) {
  const safeSize = Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(items.length / safeSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * safeSize;
  return {
    items: items.slice(start, start + safeSize),
    page: safePage,
    totalPages,
    totalItems: items.length,
  };
}

export function buildProductVariations(productId: string, basePrice: number, baseStock: number): ProductVariation[] {
  const swatches = [
    { label: 'Emerald Asli', hex: '#047857', delta: 0 },
    { label: 'Putih Mutiara', hex: '#e2e8f0', delta: 0 },
    { label: 'Hitam Elegan', hex: '#1e293b', delta: 5000 },
    { label: 'Biru Laut', hex: '#0284c7', delta: 5000 },
    { label: 'Emas Hangat', hex: '#d97706', delta: 10000 },
    { label: 'Hijau Mint', hex: '#34d399', delta: 0 },
    { label: 'Abu Titanium', hex: '#64748b', delta: 8000 },
    { label: 'Edisi Terbatas', hex: '#0f766e', delta: 15000 },
  ];
  return swatches.map((s, idx) => ({
    id: `${productId}-var-${idx + 1}`,
    name: s.label,
    colorHex: s.hex,
    priceDelta: s.delta,
    stock: idx === 7 ? 0 : Math.max(3, Math.round(baseStock / (idx + 1))),
    sku: `GM-${productId.slice(0, 6).toUpperCase()}-0${idx + 1}`,
  }));
}

export interface CheckoutInput {
  subtotal: number;
  protectionEnabled: boolean;
  shippingFee: number;
  voucher: GenmartVoucher | null;
  promoDiscount: number;
}

export function computeGenmartCheckout(input: CheckoutInput) {
  const protectionFee = input.protectionEnabled ? Math.min(15000, Math.round(input.subtotal * 0.02)) : 0;
  let shippingDiscount = 0;
  let voucherDiscount = 0;

  if (input.voucher && input.subtotal >= input.voucher.minSpend) {
    if (input.voucher.type === 'shipping') {
      shippingDiscount = Math.min(input.shippingFee, input.voucher.maxDiscount);
    } else {
      voucherDiscount = Math.min(
        Math.round((input.subtotal * input.voucher.pct) / 100),
        input.voucher.maxDiscount
      );
    }
  }

  const safePromo = Math.min(input.promoDiscount, Math.max(0, input.subtotal - voucherDiscount));
  const total = Math.max(
    0,
    input.subtotal + protectionFee + input.shippingFee - shippingDiscount - voucherDiscount - safePromo
  );
  const totalSavings = shippingDiscount + voucherDiscount + safePromo;

  return {
    subtotal: input.subtotal,
    protectionFee,
    shippingFee: input.shippingFee,
    shippingDiscount,
    voucherDiscount,
    promoDiscount: safePromo,
    totalSavings,
    total,
  };
}

export function resolvePaymentState(paymentMethod: string): OrderPaymentState {
  if (paymentMethod === 'COD') return 'COD_DIKONFIRMASI';
  if (paymentMethod === 'Saldo Koin GN') return 'TERKONFIRMASI_LOKAL';
  return 'MENUNGGU_PEMBAYARAN';
}

export function calcVolumetricWeightKg(lengthCm: number, widthCm: number, heightCm: number): number {
  const vol = Math.max(0, lengthCm) * Math.max(0, widthCm) * Math.max(0, heightCm);
  return Math.round((vol / 6000) * 100) / 100;
}

export function calcProductMargin(costPrice: number, sellPrice: number) {
  const profit = sellPrice - costPrice;
  const marginPct = sellPrice > 0 ? Math.round((profit / sellPrice) * 1000) / 10 : 0;
  return { profit, marginPct };
}

export function formatRp(value: number): string {
  return `Rp${Math.max(0, Math.round(value)).toLocaleString('id-ID')}`;
}

export function readGmStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeGmStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors silently
  }
}
