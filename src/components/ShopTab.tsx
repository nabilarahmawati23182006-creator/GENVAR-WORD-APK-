import React, { useMemo, useState } from 'react';
import {
  BadgeCheck,
  BookOpen,
  Bot,
  Camera,
  Clock,
  Coffee,
  Coins,
  CreditCard,
  Crown,
  Filter,
  Gift,
  Globe,
  Headphones,
  HelpCircle,
  Lamp,
  LayoutGrid,
  Link2,
  MapPin,
  Menu,
  MessageCircle,
  Mic,
  Package,
  Plane,
  Plus,
  Radio,
  Settings,
  Share2,
  ShieldCheck,
  Shirt,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Star,
  Store,
  Ticket,
  UserRound,
  Utensils,
  Wallet,
  X,
} from 'lucide-react';
import { BadgeIcon } from './BadgeIcon';
import {
  AllServicesDirectoryModal,
  ChatMartLinkModal,
  MartAccountModal,
  MartCartModal,
  MartSettingsModal,
  VoucherClaimModal,
} from './GenvarmartModals';
import {
  CURRENCIES,
  GENMART_24_SECTORS,
  GenmartMapsModal,
  GenmartSellerWizardModal,
  GenmartTicketsModal,
  formatConvertedPrice,
  type CurrencyCode,
} from './GenmartIntlModals';
import {
  GenmartAdminCsModal,
  GenmartAffiliateDigitalModal,
  GenmartLiveShoppingModal,
} from './GenmartHubModals';
import { GenmartProductDetailModal } from './GenmartProductDetailModal';
import {
  GenmartCheckoutFullModal,
  GenmartFilterSheetModal,
  GenmartMyOrdersModal,
} from './GenmartOrdersTrackingModal';
import { GenmartSellerUltimateModal } from './GenmartSellerUltimateModal';
import {
  DEFAULT_FILTER_PREFS,
  GM_STORAGE_KEYS,
  INITIAL_VOUCHERS,
  readGmStorage,
  writeGmStorage,
  type GenmartAuditLog,
  type GenmartFilterPrefs,
  type GenmartOrderItem,
  type GenmartOrderRecord,
  type GenmartPayoutRequest,
  type GenmartVoucher,
  type ProductReviewEntry,
  type ProductVariation,
} from '../data/genmartUltimateData';
import { ShopSearchOverlay } from './ShopSearchOverlay';
import { LiveDeviceCameraModal } from './LiveDeviceCameraModal';
import { EXTENDED_I18N } from '../utils/featureHelpers';
import {
  computeCartTotals,
  formatCompactNumber,
} from '../utils/genvarLogic';
import { soundEngine } from '../utils/soundEngine';
import type {
  AppLanguage,
  BadgeItem,
  CartItem,
  ProductItem,
  UserProfile,
} from '../types';

interface ShopTabProps {
  products: ProductItem[];
  cart: CartItem[];
  balance: number;
  badges: BadgeItem[];
  user: UserProfile;
  language: AppLanguage;
  onAddProduct: (product: ProductItem) => void;
  onAddToCart: (product: ProductItem) => void;
  onUpdateCartQty: (productId: string, delta: number) => void;
  onCheckout: (method: 'saldo' | string, total: number) => boolean;
  onOpenToast: (msg: string) => void;
}

const SHOP_CATEGORIES = [
  'Semua',
  'Kecantikan',
  'Pakaian Wanita',
  'Elektronik',
  'Baju Muslim',
  'Aksesoris',
  'Kuliner',
];

const QUICK_MENU_ITEMS = [
  { id: 'bonus', label: 'Bonus', icon: Gift, toast: 'Bonus harian Toko aktif: klaim poin belanja Anda!' },
  { id: 'pesanan', label: 'Pesanan', icon: Package, toast: 'Belum ada pesanan menunggu pengiriman.' },
  { id: 'voucher', label: 'Voucher', icon: Ticket, toast: 'Voucher Diskon Rp10,92jt siap dipakai saat checkout.' },
  { id: 'pesan', label: 'Pesan', icon: MessageCircle, toast: 'Kotak pesan penjual siap dihubungi 24/7.' },
  { id: 'lokal', label: 'Beli Lokal', icon: MapPin, toast: 'Menampilkan produk UMKM unggulan dekat kota Anda.' },
  { id: 'pulsa', label: 'Pulsa', icon: Smartphone, toast: 'Layanan isi pulsa & paket data segera aktif.' },
  { id: 'jual', label: 'Mulai berjualan', icon: Store, toast: '' },
  { id: 'riwayat', label: 'Riwayat', icon: Clock, toast: 'Riwayat belanja Anda tersimpan rapi.' },
  { id: 'alamat', label: 'Alamat', icon: MapPin, toast: 'Alamat pengiriman utama: Bandung, Jawa Barat.' },
  { id: 'bayar', label: 'Pembayaran', icon: CreditCard, toast: 'Terhubung dengan Saldo Koin, BCA, BRI, BNI, Mandiri, DANA, OVO, GoPay.' },
  { id: 'bantuan', label: 'Bantuan', icon: HelpCircle, toast: 'Tim bantuan Toko PT GENVAR WORD siap membantu.' },
];

const ProductVectorIcon: React.FC<{ iconKey: string }> = ({ iconKey }) => {
  const props = { className: 'h-12 w-12 text-white drop-shadow-md' };
  switch (iconKey) {
    case 'headphones': return <Headphones {...props} />;
    case 'shirt': return <Shirt {...props} />;
    case 'coffee': return <Coffee {...props} />;
    case 'lamp': return <Lamp {...props} />;
    case 'bot': return <Bot {...props} />;
    default: return <ShoppingBag {...props} />;
  }
};

export const ShopTab: React.FC<ShopTabProps> = ({
  products,
  cart,
  balance,
  badges,
  user,
  language,
  onAddProduct,
  onAddToCart,
  onUpdateCartQty,
  onCheckout,
  onOpenToast,
}) => {
  const t = EXTENDED_I18N[language];
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Semua');
  const [claimed, setClaimed] = useState(false);
  const [quickMenuOpen, setQuickMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [sellOpen, setSellOpen] = useState(false);
  const [searchOverlayOpen, setSearchOverlayOpen] = useState(false);
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const [voucherModalOpen, setVoucherModalOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [martSettingsOpen, setMartSettingsOpen] = useState(false);
  const [chatLinkOpen, setChatLinkOpen] = useState(false);

  // GENMART International Marketplace states
  const [currency, setCurrency] = useState<CurrencyCode>('IDR');
  const [mapsOpen, setMapsOpen] = useState(false);
  const [ticketsOpen, setTicketsOpen] = useState(false);
  const [liveOpen, setLiveOpen] = useState(false);
  const [affOpen, setAffOpen] = useState(false);
  const [affInitialTab, setAffInitialTab] = useState<'affiliate' | 'digital'>('affiliate');
  const [adminCsOpen, setAdminCsOpen] = useState(false);
  const [sectorsOpen, setSectorsOpen] = useState(false);
  const [shopCameraOpen, setShopCameraOpen] = useState(false);

  // GENMART Ultimate states (persisted under isolated gw_gm_* keys)
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterPrefs, setFilterPrefs] = useState<GenmartFilterPrefs>(DEFAULT_FILTER_PREFS);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutItems, setCheckoutItems] = useState<GenmartOrderItem[]>([]);
  const [sellerUltimateOpen, setSellerUltimateOpen] = useState(false);

  const [gmOrders, setGmOrders] = useState<GenmartOrderRecord[]>(() =>
    readGmStorage<GenmartOrderRecord[]>(GM_STORAGE_KEYS.orders, [])
  );
  const [gmReviews, setGmReviews] = useState<ProductReviewEntry[]>(() =>
    readGmStorage<ProductReviewEntry[]>(GM_STORAGE_KEYS.reviews, [])
  );
  const [gmVouchers, setGmVouchers] = useState<GenmartVoucher[]>(() =>
    readGmStorage<GenmartVoucher[]>(GM_STORAGE_KEYS.vouchers, INITIAL_VOUCHERS)
  );
  const [gmFavorites, setGmFavorites] = useState<string[]>(() =>
    readGmStorage<string[]>(GM_STORAGE_KEYS.favorites, [])
  );
  const [capFavIds, setCapFavIds] = useState<string[]>(() =>
    readGmStorage<string[]>(GM_STORAGE_KEYS.capFavs, [])
  );
  const [gmPayouts, setGmPayouts] = useState<GenmartPayoutRequest[]>(() =>
    readGmStorage<GenmartPayoutRequest[]>(GM_STORAGE_KEYS.payouts, [])
  );
  const [gmAuditLogs, setGmAuditLogs] = useState<GenmartAuditLog[]>(() =>
    readGmStorage<GenmartAuditLog[]>(GM_STORAGE_KEYS.audit, [])
  );
  const [savedAddress, setSavedAddress] = useState<string>(() =>
    readGmStorage<string>(GM_STORAGE_KEYS.address, 'Bandung, Jawa Barat (Alamat Lokal)')
  );

  const logGmAudit = (role: string, action: string, detail: string) => {
    const entry: GenmartAuditLog = {
      id: `aud-${Date.now()}`,
      time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      role,
      action,
      detail,
    };
    setGmAuditLogs((prev) => {
      const next = [entry, ...prev].slice(0, 50);
      writeGmStorage(GM_STORAGE_KEYS.audit, next);
      return next;
    });
  };

  const handleToggleFavorite = (productId: string) => {
    setGmFavorites((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [productId, ...prev];
      writeGmStorage(GM_STORAGE_KEYS.favorites, next);
      onOpenToast(exists ? 'Dihapus dari favorit.' : 'Ditambahkan ke favorit produk!');
      return next;
    });
  };

  const handleClaimVoucher = (id: string) => {
    setGmVouchers((prev) => {
      const next = prev.map((v) => (v.id === id ? { ...v, claimed: true } : v));
      writeGmStorage(GM_STORAGE_KEYS.vouchers, next);
      return next;
    });
    soundEngine.playCoinChime();
    onOpenToast('Voucher berhasil diklaim & siap dipakai di Checkout!');
  };

  const handleCreateOrder = (order: GenmartOrderRecord) => {
    if (order.paymentMethod === 'Saldo Koin GN') {
      onCheckout('saldo', order.total);
    }
    setGmOrders((prev) => {
      const next = [order, ...prev];
      writeGmStorage(GM_STORAGE_KEYS.orders, next);
      return next;
    });
    logGmAudit('Pembeli', 'Buat Pesanan', `${order.id} (${order.paymentMethod})`);
  };

  const handleUpdateOrder = (orderId: string, updater: (o: GenmartOrderRecord) => GenmartOrderRecord) => {
    setGmOrders((prev) => {
      const next = prev.map((o) => (o.id === orderId ? updater(o) : o));
      writeGmStorage(GM_STORAGE_KEYS.orders, next);
      return next;
    });
  };

  const handleAddReview = (review: ProductReviewEntry) => {
    setGmReviews((prev) => {
      const next = [review, ...prev];
      writeGmStorage(GM_STORAGE_KEYS.reviews, next);
      return next;
    });
  };

  const handleMarkReviewHelpful = (reviewId: string) => {
    setGmReviews((prev) => {
      const next = prev.map((r) => (r.id === reviewId ? { ...r, helpfulCount: r.helpfulCount + 1 } : r));
      writeGmStorage(GM_STORAGE_KEYS.reviews, next);
      return next;
    });
  };

  const handleBuyFromDetail = (product: ProductItem, variation: ProductVariation, qty: number) => {
    setCheckoutItems([
      {
        productId: product.id,
        title: product.title,
        seller: product.seller,
        variationName: variation.name,
        unitPrice: product.price + variation.priceDelta,
        qty,
        gradient: product.gradient,
        imageUrl: product.imageUrl,
      },
    ]);
    setSelectedProduct(null);
    setCheckoutOpen(true);
  };

  const badgeMap = useMemo(() => new Map(badges.map((b) => [b.id, b])), [badges]);
  const totals = useMemo(() => computeCartTotals(cart), [cart]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const catOk = category === 'Semua' || p.category.toLowerCase() === category.toLowerCase();
      const qOk =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.seller.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      const ratingOk = filterPrefs.minRating === 0 || p.rating >= filterPrefs.minRating;
      const codOk = filterPrefs.payment !== 'cod' || Boolean(p.cod);
      return catOk && qOk && ratingOk && codOk;
    });
  }, [products, search, category, filterPrefs]);

  const handleVoiceSearch = () => {
    soundEngine.playClick();
    const w = window as unknown as {
      SpeechRecognition?: new () => { lang: string; onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onerror: () => void; start: () => void };
      webkitSpeechRecognition?: new () => { lang: string; onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onerror: () => void; start: () => void };
    };
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) {
      onOpenToast('Pencarian suara siap digunakan di perangkat yang mendukung mikrofon.');
      return;
    }
    try {
      const rec = new SR();
      rec.lang = 'id-ID';
      rec.onresult = (ev) => {
        const spoken = ev.results?.[0]?.[0]?.transcript || '';
        if (spoken) {
          setSearch(spoken);
          onOpenToast(`Mencari: "${spoken}"`);
        }
      };
      rec.onerror = () => onOpenToast('Tidak dapat menangkap suara. Coba ketik di kolom pencarian.');
      rec.start();
      onOpenToast('Silakan ucapkan nama produk yang dicari...');
    } catch {
      onOpenToast('Pencarian suara tidak tersedia saat ini.');
    }
  };

  return (
    <div className="min-h-[100dvh] bg-slate-50 text-slate-900 pb-28 lg:pb-10">
      {/* Emerald Green & White GENMART Header */}
      <header className="sticky top-0 z-20 bg-gradient-to-r from-[#047857] via-[#059669] to-[#10B981] text-white shadow-md">
        <div className="mx-auto max-w-[1680px] px-3 sm:px-6 pt-2.5 pb-1.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-display text-sm sm:text-base font-extrabold tracking-tight text-white">
              GENVARMART
            </span>
            <span className="hidden sm:inline-block rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold text-emerald-100">
              ONE WORLD, ONE MARKET
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <div className="relative flex items-center">
              <Globe className="pointer-events-none absolute left-2 h-3 w-3 text-emerald-100" />
              <select
                value={currency}
                onChange={(e) => {
                  const next = e.target.value as CurrencyCode;
                  setCurrency(next);
                  soundEngine.playClick();
                  onOpenToast(`Mata uang diubah ke ${next}.`);
                }}
                aria-label="Pilih mata uang"
                className="h-7 rounded-full bg-white/15 pl-6 pr-2 text-[10px] font-bold text-white hover:bg-white/25 focus:outline-none cursor-pointer"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code} className="text-slate-900">
                    {c.code}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setAdminCsOpen(true);
              }}
              aria-label="Admin dan Customer Service"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setAccountOpen(true);
              }}
              aria-label="Akun Saya GENVARMART"
              className="flex h-7 items-center gap-1 rounded-full bg-white/15 px-2.5 text-[10px] font-bold text-white hover:bg-white/25"
            >
              <UserRound className="h-3 w-3" />
              <span>Akun</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setMartSettingsOpen(true);
              }}
              aria-label="Pengaturan Akun GENVARMART"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            >
              <Settings className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="mx-auto max-w-[1680px] px-3 sm:px-6 pb-2.5 flex items-center gap-2">
          <div className="flex flex-1 items-center rounded-full bg-white pl-3.5 pr-1 py-1 shadow-xs">
            <input
              type="text"
              value={search}
              onFocus={() => setSearchOverlayOpen(true)}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari produk & voucher..."
              aria-label="Cari produk toko"
              className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm text-slate-900 placeholder:text-emerald-700/75 font-medium focus:outline-none"
            />
            <button
              type="button"
              onClick={handleVoiceSearch}
              aria-label="Cari dengan suara"
              className="p-1.5 text-slate-500 hover:text-emerald-700"
            >
              <Mic className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setShopCameraOpen(true);
              }}
              aria-label="Cari dengan kamera"
              className="p-1.5 text-slate-500 hover:text-emerald-700"
            >
              <Camera className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setCartOpen(true);
            }}
            aria-label={`Keranjang belanja (${totals.itemCount} barang)`}
            className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white hover:bg-white/15"
          >
            <ShoppingCart className="h-5 w-5" />
            {totals.itemCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-400 px-1 text-[9px] font-extrabold text-slate-950">
                {totals.itemCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setChatLinkOpen(true);
            }}
            aria-label="Hubungkan GENVAR Chat"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white hover:bg-white/15"
          >
            <MessageCircle className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setQuickMenuOpen(true);
            }}
            aria-label="Menu cepat toko"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white hover:bg-white/15"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>

        {/* Category Tabs */}
        <div className="bg-white text-slate-900 border-b border-slate-100">
          <div className="mx-auto max-w-[1680px] px-3 sm:px-6 flex items-center gap-4 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setSectorsOpen(true);
              }}
              className="shrink-0 inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 my-1.5 text-[10px] font-extrabold text-emerald-800 hover:bg-emerald-100"
            >
              <LayoutGrid className="h-3 w-3" />
              <span>24 Sektor</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setFilterOpen(true);
              }}
              className="shrink-0 inline-flex items-center gap-1 rounded-full bg-white border border-emerald-300 px-2.5 py-1 my-1.5 text-[10px] font-extrabold text-emerald-800 hover:bg-emerald-50"
            >
              <Filter className="h-3 w-3" />
              <span>Filter</span>
            </button>
            {SHOP_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setCategory(cat);
                  }}
                  className={`relative shrink-0 py-2.5 text-xs sm:text-sm font-bold transition ${
                    active ? 'text-emerald-800' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {cat}
                  {active && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-emerald-700" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1680px] px-3 sm:px-6 pt-3 space-y-3.5">
        {/* Shipping Discount & Quick Sell Convenience Bar */}
        <section className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-amber-50 px-3 py-2.5 shadow-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <Gift className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-extrabold text-emerald-950">
                Gratis &amp; Diskon Ongkir Seluruh Indonesia &amp; Dunia
              </p>
              <p className="truncate text-[10px] font-semibold text-emerald-700">
                Otomatis gratis ongkir belanja min. Rp50.000 · Checkout mudah &amp; aman
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setVoucherModalOpen(true);
              }}
              className="rounded-full bg-rose-600 px-3 py-1.5 text-[10px] font-extrabold text-white hover:bg-rose-500 transition"
            >
              Klaim Ongkir
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setSellerUltimateOpen(true);
              }}
              className="rounded-full bg-emerald-700 px-3 py-1.5 text-[10px] font-extrabold text-white hover:bg-emerald-600 transition"
            >
              Pusat Penjual
            </button>
          </div>
        </section>

        {/* PDF 1 Ref 1: Quick Wallet Bar (GENVAR Pay | Klaim Koin | PayLater) */}
        <section className="grid grid-cols-3 divide-x divide-slate-100 rounded-2xl bg-white border border-slate-100 p-2 shadow-xs">
          <button
            type="button"
            onClick={() => setAccountOpen(true)}
            className="flex items-center gap-1.5 px-1.5 text-left hover:bg-slate-50 rounded-xl py-1"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
              <Wallet className="h-3.5 w-3.5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[10px] font-extrabold text-slate-900">GENVAR Pay</p>
              <p className="truncate text-[10px] font-bold text-emerald-700">
                {formatCompactNumber(balance)}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playCoinChime();
              onOpenToast('Koin emas harian berhasil diklaim! Cek saldo Anda.');
            }}
            className="flex items-center gap-1.5 px-1.5 text-left hover:bg-slate-50 rounded-xl py-1"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
              <Coins className="h-3.5 w-3.5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[10px] font-extrabold text-slate-900">Klaim Koin</p>
              <p className="truncate text-[10px] text-slate-500">Hingga 1RB</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setAccountOpen(true)}
            className="flex items-center gap-1.5 px-1.5 text-left hover:bg-slate-50 rounded-xl py-1"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky-100 text-sky-700">
              <CreditCard className="h-3.5 w-3.5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[10px] font-extrabold text-slate-900">PayLater</p>
              <p className="truncate text-[10px] text-rose-600 font-bold">Diskon 50RB!</p>
            </div>
          </button>
        </section>

        {/* PDF 1 Ref 1: Horizontal Service Icon Strip */}
        <section className="flex items-start gap-3 overflow-x-auto no-scrollbar rounded-2xl bg-white border border-slate-100 px-3 py-3 shadow-xs">
          {[
            { id: 'spesial', label: 'Spesial Belanja Pertama', icon: Gift, tone: 'bg-rose-100 text-rose-600', action: () => setVoucherModalOpen(true) },
            { id: 'miles', label: 'GENVAR Miles', icon: Plane, tone: 'bg-sky-100 text-sky-700', action: () => onOpenToast('Bonus 14.500 Miles aktif untuk transaksi hari ini!') },
            { id: 'pulsa', label: 'Pulsa & Tagihan', icon: Smartphone, tone: 'bg-emerald-100 text-emerald-700', action: () => setDirectoryOpen(true) },
            { id: 'food', label: 'GENVAR Food', icon: Utensils, tone: 'bg-amber-100 text-amber-700', action: () => setDirectoryOpen(true) },
            { id: 'vip', label: 'GENVARMART VIP', icon: Crown, tone: 'bg-yellow-100 text-yellow-700', action: () => setAccountOpen(true) },
            { id: 'ekskul', label: 'Ekskul', icon: Store, tone: 'bg-teal-100 text-teal-700', action: () => setDirectoryOpen(true) },
            { id: 'semua', label: 'Semua', icon: LayoutGrid, tone: 'bg-slate-100 text-slate-800', action: () => setDirectoryOpen(true) },
          ].map((svc) => {
            const Icon = svc.icon;
            return (
              <button
                key={svc.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  svc.action();
                }}
                className="flex w-[64px] shrink-0 flex-col items-center gap-1.5 text-center"
              >
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${svc.tone}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <span className="text-[10px] font-semibold leading-tight text-slate-700">
                  {svc.label}
                </span>
              </button>
            );
          })}
        </section>

        {/* GENMART International Hub Strip — 1-Tap Access to Blueprint Modules */}
        <section className="rounded-2xl bg-gradient-to-r from-[#064e3b] via-emerald-800 to-[#0f172a] p-2.5 text-white shadow-sm">
          <div className="flex items-center justify-between px-1.5 pb-2">
            <span className="text-[10px] font-black tracking-wide text-emerald-200 uppercase">
              GENMART International Hub
            </span>
            <span className="text-[9px] font-bold text-emerald-300/90">
              {currency} · Smart Escrow
            </span>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {[
              { id: 'orders', label: `Pesanan (${gmOrders.length})`, icon: Package, color: 'bg-white text-emerald-900', action: () => setOrdersOpen(true) },
              { id: 'live', label: 'Live Shop', icon: Radio, color: 'bg-emerald-400 text-slate-950', action: () => setLiveOpen(true) },
              { id: 'maps', label: '3D Maps', icon: MapPin, color: 'bg-teal-300 text-slate-950', action: () => setMapsOpen(true) },
              { id: 'tickets', label: 'Tiket QR', icon: Ticket, color: 'bg-amber-400 text-slate-950', action: () => setTicketsOpen(true) },
              { id: 'digital', label: 'Digital', icon: BookOpen, color: 'bg-sky-400 text-slate-950', action: () => { setAffInitialTab('digital'); setAffOpen(true); } },
              { id: 'affiliate', label: 'Affiliate', icon: Share2, color: 'bg-emerald-200 text-emerald-950', action: () => { setAffInitialTab('affiliate'); setAffOpen(true); } },
              { id: 'seller', label: 'Seller 5.000', icon: Store, color: 'bg-amber-300 text-slate-950', action: () => setSellerUltimateOpen(true) },
              { id: 'cs', label: 'CS & Admin', icon: ShieldCheck, color: 'bg-emerald-100 text-emerald-950', action: () => setAdminCsOpen(true) },
            ].map((hub) => {
              const Icon = hub.icon;
              return (
                <button
                  key={hub.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    hub.action();
                  }}
                  className="flex shrink-0 items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 pl-1 pr-3 py-1 transition"
                >
                  <span className={`flex h-6 w-6 items-center justify-center rounded-full ${hub.color}`}>
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-[10px] font-extrabold whitespace-nowrap">{hub.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Voucher Claim Shelf (synced to Checkout) */}
        <section className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {gmVouchers.map((v) => (
            <div key={v.id} className="shrink-0 w-60 rounded-2xl border border-emerald-200 bg-white p-3 flex items-center justify-between gap-2 shadow-xs">
              <div className="min-w-0">
                <p className="truncate text-[11px] font-extrabold text-emerald-900">{v.title}</p>
                <p className="truncate text-[10px] text-slate-500">{v.subtitle}</p>
              </div>
              <button
                type="button"
                disabled={v.claimed}
                onClick={() => handleClaimVoucher(v.id)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-[10px] font-extrabold transition ${
                  v.claimed ? 'bg-emerald-100 text-emerald-800' : 'bg-emerald-700 text-white hover:bg-emerald-600'
                }`}
              >
                {v.claimed ? 'Tersimpan' : 'Klaim'}
              </button>
            </div>
          ))}
        </section>

        {/* PDF 1 Ref 1: Hero Promo Banner — Emerald & Gold */}
        <section className="overflow-hidden rounded-2xl bg-gradient-to-r from-[#064e3b] via-[#047857] to-[#0f766e] p-3.5 text-white shadow-md">
          <div className="flex items-center justify-between gap-2 pb-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-200">
              <Gift className="h-3 w-3" />
              <span>Spesial Belanja Pertama</span>
            </span>
            <button
              type="button"
              onClick={() => setChatLinkOpen(true)}
              className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold text-white hover:bg-white/25"
            >
              <Link2 className="h-3 w-3" />
              <span>Hubungkan Chat</span>
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center items-center py-1">
            <div>
              <p className="text-[10px] font-bold text-sky-200 uppercase">Bonus</p>
              <p className="font-display text-lg sm:text-xl font-extrabold text-white leading-none">
                14.500
              </p>
              <p className="text-[10px] text-emerald-200 font-semibold mt-0.5">Poin</p>
            </div>
            <div className="border-x border-white/20 px-1">
              <p className="text-[10px] font-extrabold text-amber-300 uppercase">Diskon Dahsyat</p>
              <p className="font-display text-2xl sm:text-3xl font-black text-amber-300 leading-none">
                100%
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-sky-200 uppercase">Ongkir</p>
              <p className="font-display text-lg sm:text-xl font-extrabold text-white leading-none">
                Rp0
              </p>
              <p className="text-[10px] text-emerald-200 font-semibold mt-0.5">Se-Indonesia</p>
            </div>
          </div>
          <div className="mt-2.5 flex justify-center">
            <button
              type="button"
              onClick={() => {
                soundEngine.playCoinChime();
                setVoucherModalOpen(true);
              }}
              className="rounded-full bg-white px-6 py-1.5 text-xs font-black text-emerald-900 shadow hover:bg-amber-200 transition"
            >
              PAKAI SEKARANG
            </button>
          </div>
        </section>

        {/* Dual Compact Discount Strip (kept 100% from prior version) */}
        <section className="grid grid-cols-12 gap-2.5">
          <div className="col-span-6 sm:col-span-7 grid grid-cols-2 gap-2 rounded-2xl bg-white p-2.5 border border-slate-100 shadow-xs">
            <button
              type="button"
              onClick={() => setCategory('Kecantikan')}
              className="flex flex-col items-center justify-center rounded-xl bg-gradient-to-br from-emerald-50 to-teal-100 p-2.5 text-center border border-emerald-100 hover:border-emerald-300"
            >
              <span className="rounded bg-rose-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                -87%
              </span>
              <span className="mt-1.5 font-mono text-xs sm:text-sm font-extrabold text-rose-600">
                Rp12.900
              </span>
              <span className="text-[10px] text-slate-600">Flash Beauty</span>
            </button>
            <button
              type="button"
              onClick={() => setCategory('Pakaian Wanita')}
              className="flex flex-col items-center justify-center rounded-xl bg-gradient-to-br from-blue-50 to-sky-100 p-2.5 text-center border border-blue-100 hover:border-blue-300"
            >
              <span className="rounded bg-rose-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                -75%
              </span>
              <span className="mt-1.5 font-mono text-xs sm:text-sm font-extrabold text-rose-600">
                Rp25.000
              </span>
              <span className="text-[10px] text-slate-600">Gaya Harian</span>
            </button>
          </div>

          <div className="col-span-6 sm:col-span-5 flex flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-rose-50 via-pink-50 to-rose-100 border border-rose-200 p-3 text-center shadow-xs">
            <p className="text-xs sm:text-sm font-extrabold text-rose-700 leading-tight">
              Diskon Rp10,92jt
            </p>
            <p className="text-[10px] text-rose-500 mt-0.5">Total diskon</p>
            <button
              type="button"
              onClick={() => {
                soundEngine.playCoinChime();
                setClaimed(true);
                onOpenToast('Selamat! Paket voucher Diskon Rp10,92jt berhasil diklaim.');
              }}
              className={`mt-2 min-h-[30px] rounded-full px-5 text-xs font-extrabold text-white transition ${
                claimed
                  ? 'bg-emerald-700 hover:bg-emerald-600'
                  : 'bg-rose-600 hover:bg-rose-500'
              }`}
            >
              {claimed ? 'Diklaim' : 'Klaim'}
            </button>
          </div>
        </section>

        {/* Ref 2: 2-Column Product Catalog Grid */}
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-2.5 sm:gap-3.5">
          {filtered.map((product) => {
            const discountPct =
              product.originalPrice > product.price
                ? Math.round((1 - product.price / product.originalPrice) * 100)
                : 0;
            const sellerBadge = badgeMap.get(product.sellerBadgeId) || badges[0];
            return (
              <article
                key={product.id}
                onClick={() => {
                  soundEngine.playClick();
                  setSelectedProduct(product);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedProduct(product);
                  }
                }}
                className="flex flex-col overflow-hidden rounded-2xl bg-white border border-slate-100 shadow-xs hover:shadow-md hover:border-emerald-300 transition cursor-pointer"
              >
                <div
                  className="relative aspect-square flex items-center justify-center overflow-hidden"
                  style={{
                    background: `linear-gradient(135deg, ${product.gradient[0]}, ${product.gradient[1]})`,
                  }}
                >
                  <div className="pointer-events-none h-24 w-24 rounded-full bg-white/10 ring-1 ring-white/15 flex items-center justify-center">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ProductVectorIcon iconKey={product.iconKey} />
                    )}
                  </div>
                  {discountPct > 0 && (
                    <span className="absolute right-1.5 top-1.5 rounded-md bg-rose-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white shadow">
                      -{discountPct}%
                    </span>
                  )}
                  <span className="absolute left-1.5 top-1.5 rounded bg-amber-400 px-1.5 py-0.5 text-[9px] font-black text-slate-950 shadow">
                    PROMO XTRA
                  </span>
                  <span className="absolute left-1.5 bottom-1.5 rounded bg-black/55 px-1.5 py-0.5 text-[10px] font-bold text-white backdrop-blur-xs">
                    {formatCompactNumber(product.sold)}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-2.5 gap-1.5">
                  <h3 className="line-clamp-2 text-xs font-semibold text-slate-900 leading-snug">
                    {product.title}
                  </h3>

                  <div className="flex items-baseline gap-1.5 flex-wrap">
                    <span className="font-mono text-sm font-extrabold text-rose-600 tabular-nums">
                      {formatConvertedPrice(product.price, currency)}
                    </span>
                    {product.originalPrice > product.price && (
                      <span className="font-mono text-[10px] text-slate-400 line-through tabular-nums">
                        {formatConvertedPrice(product.originalPrice, currency)}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1">
                    <span className="inline-flex items-center gap-0.5 rounded bg-emerald-700 px-1.5 py-0.5 text-[9px] font-bold text-white">
                      <BadgeCheck className="h-2.5 w-2.5 text-emerald-200" />
                      {product.rating >= 4.9 ? 'Official Mall' : product.rating >= 4.7 ? 'Verified' : 'Top UMKM'}
                    </span>
                    {product.fastShipLabel && (
                      <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[9px] font-bold text-emerald-700 border border-emerald-200/70">
                        {product.fastShipLabel}
                      </span>
                    )}
                    {product.cod && (
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold text-slate-600">
                        COD
                      </span>
                    )}
                    {product.freeReturn && (
                      <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[9px] font-bold text-rose-600">
                        Refund aman
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1 text-[10px] text-slate-500 pt-0.5">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    <span className="font-bold text-slate-700">{product.rating.toFixed(1)}</span>
                    <span>· {formatCompactNumber(product.sold)} terjual</span>
                  </div>

                  <div className="flex items-center justify-between gap-1 pt-1 mt-auto border-t border-slate-100">
                    <span className="flex items-center gap-1 min-w-0">
                      <span className="truncate text-[10px] text-slate-500">{product.seller}</span>
                      {sellerBadge && <BadgeIcon badge={sellerBadge} size={11} />}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        soundEngine.playClick();
                        onAddToCart(product);
                      }}
                      aria-label={`Tambah ${product.title} ke keranjang`}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-white hover:bg-emerald-600"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>

        {/* Seller CTA strip */}
        <div className="flex items-center justify-between rounded-2xl bg-gradient-to-r from-emerald-800 to-emerald-700 px-4 py-3.5 text-white shadow-sm">
          <div>
            <p className="text-xs font-extrabold">{t.shopSellBtn}</p>
            <p className="text-[11px] text-emerald-100">
              Pajang produk UMKM atau karya digital Anda langsung di Toko GENVAR WORD.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setSellOpen(true);
            }}
            className="shrink-0 rounded-full bg-white px-4 py-2 text-xs font-extrabold text-emerald-900 hover:bg-emerald-50"
          >
            + Jual
          </button>
        </div>
      </main>

      {/* Ref 3: Lembar Menu Cepat (Bottom Sheet — 11 vector SVG icons in 4-column grid) */}
      {quickMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-end bg-black/55 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-label="Menu Cepat Toko"
        >
          <button
            type="button"
            aria-label="Tutup menu cepat toko"
            onClick={() => setQuickMenuOpen(false)}
            className="flex-1 w-full"
          />
          <div className="mx-auto w-full max-w-lg rounded-t-3xl bg-white p-5 pb-8 shadow-2xl">
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-slate-200" />
            <div className="grid grid-cols-4 gap-y-5 gap-x-2">
              {QUICK_MENU_ITEMS.map((item) => {
                const IconComp = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setQuickMenuOpen(false);
                      if (item.id === 'jual') {
                        setSellOpen(true);
                      } else {
                        onOpenToast(item.toast);
                      }
                    }}
                    className="flex flex-col items-center gap-1.5 text-center group"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-emerald-800 group-hover:bg-emerald-50 group-hover:text-emerald-700 transition">
                      <IconComp className="h-5 w-5" />
                    </span>
                    <span className="text-[11px] font-semibold text-slate-800 leading-tight">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* PDF 1 Refs 9 & 10: GENVARMART Cart Modal (Smart Escrow + Global Shipping + Duty/PPN + Sandbox Pay) */}
      <MartCartModal
        isOpen={cartOpen}
        cart={cart}
        products={products}
        balance={balance}
        currency={currency}
        onClose={() => setCartOpen(false)}
        onAddToCart={onAddToCart}
        onUpdateQty={onUpdateCartQty}
        onCheckout={(method, total) => {
          const ok = onCheckout(method, total);
          if (ok) soundEngine.playCoinChime();
          return ok;
        }}
        onOpenToast={onOpenToast}
      />

      {/* GENMART Seller Wizard Pro (3-Step Store Opening + Multi-Photo Add Product + Seller Dashboard) */}
      <GenmartSellerWizardModal
        isOpen={sellOpen}
        user={user}
        products={products}
        onClose={() => setSellOpen(false)}
        onAddProduct={onAddProduct}
        onOpenToast={onOpenToast}
      />

      {/* GENMART 24-Sector International Categories Sheet */}
      {sectorsOpen && (
        <div
          className="fixed inset-0 z-[60] flex flex-col justify-end bg-black/55 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-label="24 Sektor Kategori GENMART"
        >
          <button
            type="button"
            aria-label="Tutup 24 sektor"
            onClick={() => setSectorsOpen(false)}
            className="flex-1 w-full"
          />
          <div className="mx-auto w-full max-w-2xl rounded-t-3xl bg-white p-5 pb-8 shadow-2xl max-h-[75vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h2 className="font-display text-sm font-extrabold text-slate-950">
                  24 Sektor Perdagangan Global
                </h2>
                <p className="text-[11px] text-emerald-700">
                  Pilih sektor untuk memfilter katalog GENMART International
                </p>
              </div>
              <button type="button" onClick={() => setSectorsOpen(false)} aria-label="Tutup">
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto pt-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
              {GENMART_24_SECTORS.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setCategory(sec);
                    setSectorsOpen(false);
                    onOpenToast(`Menampilkan sektor ${sec}.`);
                  }}
                  className={`rounded-xl border px-3 py-2 text-left text-xs font-bold transition ${
                    category === sec
                      ? 'border-emerald-700 bg-emerald-700 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-emerald-400'
                  }`}
                >
                  {sec}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setCategory('Semua');
                setSectorsOpen(false);
              }}
              className="mt-3 w-full rounded-full border border-slate-300 py-2 text-xs font-bold text-slate-700"
            >
              Tampilkan Semua Produk
            </button>
          </div>
        </div>
      )}

      <ShopSearchOverlay
        isOpen={searchOverlayOpen}
        initialQuery={search}
        onClose={() => setSearchOverlayOpen(false)}
        onSelectQuery={(q) => setSearch(q)}
        onOpenToast={onOpenToast}
      />

      {/* PDF 1 Ref 5 & PDF 2 Ref 1: Semua Produk & Layanan Directory */}
      <AllServicesDirectoryModal
        isOpen={directoryOpen}
        onClose={() => setDirectoryOpen(false)}
        onOpenToast={onOpenToast}
      />

      {/* PDF 1 Ref 6: Popup Klaim Voucher Diskon Dahsyat 100% */}
      <VoucherClaimModal
        isOpen={voucherModalOpen}
        onClose={() => setVoucherModalOpen(false)}
        onClaim={() => {
          setClaimed(true);
          setVoucherModalOpen(false);
          soundEngine.playCoinChime();
          onOpenToast('Voucher DISKON DAHSYAT 100% Spesial Belanja Pertama aktif!');
        }}
      />

      {/* PDF 1 Ref 7: Akun Saya GENVARMART */}
      <MartAccountModal
        isOpen={accountOpen}
        user={user}
        balance={balance}
        onClose={() => setAccountOpen(false)}
        onOpenSettings={() => {
          setAccountOpen(false);
          setMartSettingsOpen(true);
        }}
        onOpenCart={() => {
          setAccountOpen(false);
          setCartOpen(true);
        }}
        onOpenLinkModal={() => {
          setAccountOpen(false);
          setChatLinkOpen(true);
        }}
        onOpenToast={onOpenToast}
      />

      {/* PDF 1 Ref 8: Pengaturan Akun GENVARMART */}
      <MartSettingsModal
        isOpen={martSettingsOpen}
        onClose={() => setMartSettingsOpen(false)}
        onOpenToast={onOpenToast}
      />

      {/* PDF 2 Ref 9: Hubungkan GENVAR Chat & GENVARMART */}
      <ChatMartLinkModal
        isOpen={chatLinkOpen}
        onClose={() => setChatLinkOpen(false)}
        onConfirm={() => {
          setChatLinkOpen(false);
          soundEngine.playCoinChime();
          onOpenToast('GENVARMART berhasil terhubung dengan GENVAR Chat!');
        }}
      />

      {/* GENMART International Blueprint Modals */}
      <GenmartMapsModal
        isOpen={mapsOpen}
        onClose={() => setMapsOpen(false)}
        onOpenToast={onOpenToast}
      />

      <GenmartTicketsModal
        isOpen={ticketsOpen}
        currency={currency}
        onClose={() => setTicketsOpen(false)}
        onOpenToast={onOpenToast}
      />

      <GenmartLiveShoppingModal
        isOpen={liveOpen}
        products={products}
        currency={currency}
        onClose={() => setLiveOpen(false)}
        onAddToCart={(p) => {
          onAddToCart(p);
          onOpenToast(`"${p.title}" ditambahkan dari Live Shopping!`);
        }}
        onOpenToast={onOpenToast}
      />

      <GenmartAffiliateDigitalModal
        isOpen={affOpen}
        currency={currency}
        initialTab={affInitialTab}
        onClose={() => setAffOpen(false)}
        onOpenToast={onOpenToast}
      />

      <GenmartAdminCsModal
        isOpen={adminCsOpen}
        onClose={() => setAdminCsOpen(false)}
        onOpenToast={onOpenToast}
      />

      <LiveDeviceCameraModal
        isOpen={shopCameraOpen}
        context="shop_search"
        language={language}
        onClose={() => setShopCameraOpen(false)}
        onCapture={(res) => {
          const term = res.aiQuery || res.aiText || '';
          if (term) {
            setSearch(term);
            setCategory('Semua');
            onOpenToast(`Hasil kamera AI: "${term}"`);
          } else {
            onOpenToast('Foto produk berhasil diambil. Ketik kata kunci atau tekan Analisa AI.');
          }
        }}
        onOpenToast={onOpenToast}
      />

      <GenmartProductDetailModal
        product={selectedProduct}
        allProducts={products}
        reviews={gmReviews}
        isFavorite={selectedProduct ? gmFavorites.includes(selectedProduct.id) : false}
        cartCount={totals.itemCount}
        onClose={() => setSelectedProduct(null)}
        onToggleFavorite={handleToggleFavorite}
        onAddToCart={(prod, vari) => {
          onAddToCart(prod);
          onOpenToast(`"${prod.title}" (${vari.name}) masuk keranjang!`);
        }}
        onBuyNow={handleBuyFromDetail}
        onOpenCart={() => {
          setSelectedProduct(null);
          setCartOpen(true);
        }}
        onOpenChat={(seller, title) => {
          setChatLinkOpen(true);
          onOpenToast(`Membuka chat penjual ${seller} terkait ${title}.`);
        }}
        onAddReview={handleAddReview}
        onMarkHelpful={handleMarkReviewHelpful}
        onSelectOtherProduct={(p) => setSelectedProduct(p)}
        onOpenToast={onOpenToast}
      />

      <GenmartFilterSheetModal
        isOpen={filterOpen}
        prefs={filterPrefs}
        onClose={() => setFilterOpen(false)}
        onApply={(next) => {
          setFilterPrefs(next);
          onOpenToast('Filter preferensi produk diterapkan.');
        }}
      />

      <GenmartCheckoutFullModal
        isOpen={checkoutOpen}
        items={checkoutItems}
        vouchers={gmVouchers}
        balance={balance}
        user={user}
        savedAddress={savedAddress}
        onUpdateAddress={(addr) => {
          setSavedAddress(addr);
          writeGmStorage(GM_STORAGE_KEYS.address, addr);
        }}
        onClose={() => setCheckoutOpen(false)}
        onOrderCreated={handleCreateOrder}
        onOpenMyOrders={() => setOrdersOpen(true)}
        onOpenToast={onOpenToast}
      />

      <GenmartMyOrdersModal
        isOpen={ordersOpen}
        orders={gmOrders}
        onClose={() => setOrdersOpen(false)}
        onUpdateOrder={handleUpdateOrder}
        onOpenChat={(seller, ordId) => {
          setChatLinkOpen(true);
          onOpenToast(`Menghubungi ${seller} untuk pesanan ${ordId}.`);
        }}
        onOpenToast={onOpenToast}
      />

      <GenmartSellerUltimateModal
        isOpen={sellerUltimateOpen}
        user={user}
        products={products}
        orders={gmOrders}
        payouts={gmPayouts}
        capFavIds={capFavIds}
        auditLogs={gmAuditLogs}
        onClose={() => setSellerUltimateOpen(false)}
        onAddProduct={onAddProduct}
        onUpdateOrder={handleUpdateOrder}
        onAddPayout={(p) => {
          setGmPayouts((prev) => {
            const next = [p, ...prev];
            writeGmStorage(GM_STORAGE_KEYS.payouts, next);
            return next;
          });
        }}
        onToggleCapFav={(id) => {
          setCapFavIds((prev) => {
            const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev];
            writeGmStorage(GM_STORAGE_KEYS.capFavs, next);
            return next;
          });
        }}
        onLogAudit={logGmAudit}
        onOpenToast={onOpenToast}
      />
    </div>
  );
};
