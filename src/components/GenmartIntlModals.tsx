import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BadgeCheck,
  BarChart3,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  CloudSun,
  Compass,
  MapPin,
  Navigation,
  Package,
  Play,
  QrCode,
  Route,
  Settings,
  ShieldCheck,
  Store,
  Ticket,
  TrendingUp,
  Truck,
  Volume2,
  VolumeX,
  Wallet,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { generateQrMatrix } from '../utils/featureHelpers';
import { formatRupiah, validateProductInput } from '../utils/genvarLogic';
import { soundEngine } from '../utils/soundEngine';
import type { ProductItem, UserProfile } from '../types';

export const GENMART_24_SECTORS = [
  'Elektronik',
  'Smartphone',
  'Komputer',
  'Fashion Pria',
  'Fashion Wanita',
  'Anak-anak',
  'Kecantikan',
  'Kesehatan',
  'Rumah Tangga',
  'Furniture',
  'Otomotif',
  'Makanan & Minuman',
  'Olahraga',
  'Pendidikan',
  'Peralatan Industri',
  'Pertanian',
  'Perikanan',
  'Kerajinan',
  'Produk Digital',
  'Perlengkapan Kantor',
  'Mainan',
  'Aksesoris',
  'Produk Lokal',
  'Produk Internasional',
];

export const CURRENCIES = [
  { code: 'IDR', label: 'IDR (Rp)', rate: 1, symbol: 'Rp' },
  { code: 'USD', label: 'USD ($)', rate: 1 / 16000, symbol: '$' },
  { code: 'SGD', label: 'SGD (S$)', rate: 1 / 11900, symbol: 'S$' },
  { code: 'MYR', label: 'MYR (RM)', rate: 1 / 3600, symbol: 'RM' },
  { code: 'JPY', label: 'JPY (¥)', rate: 1 / 105, symbol: '¥' },
  { code: 'EUR', label: 'EUR (€)', rate: 1 / 17200, symbol: '€' },
] as const;

export type CurrencyCode = (typeof CURRENCIES)[number]['code'];

export function formatConvertedPrice(idrAmount: number, currency: CurrencyCode): string {
  const c = CURRENCIES.find((x) => x.code === currency) || CURRENCIES[0];
  if (c.code === 'IDR') return formatRupiah(idrAmount);
  const val = idrAmount * c.rate;
  return `${c.symbol}${val.toLocaleString('en-US', {
    minimumFractionDigits: c.code === 'JPY' ? 0 : 2,
    maximumFractionDigits: c.code === 'JPY' ? 0 : 2,
  })}`;
}

/* ── 1. GENMART 3D Maps & Satellite (PDF Page 1 Ref 2 & Page 3 Module 9) ── */
export const GenmartMapsModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onOpenToast: (msg: string) => void;
}> = ({ isOpen, onClose, onOpenToast }) => {
  const [mapMode, setMapMode] = useState<'3d' | 'satelit' | 'hybrid'>('3d');
  const [zoom, setZoom] = useState(1);
  const [mutedNav, setMutedNav] = useState(false);
  const [selectedPin, setSelectedPin] = useState<string>('toko-1');
  const [navPlaying, setNavPlaying] = useState(true);

  if (!isOpen) return null;

  const pins = [
    {
      id: 'toko-1',
      label: 'GENMART Official Mall',
      type: 'Toko',
      distance: '1,5 km',
      eta: '6 mnt',
      detail: 'Stok lengkap 12.400+ SKU · Pickup & Express',
      x: 46,
      y: 42,
      color: 'bg-emerald-500',
      icon: Store,
    },
    {
      id: 'gudang-1',
      label: 'Hub Logistik Bandung Selatan',
      type: 'Gudang',
      distance: '3,2 km',
      eta: '11 mnt',
      detail: 'Pengiriman reguler, kilat & bea cukai ekspor',
      x: 24,
      y: 58,
      color: 'bg-sky-500',
      icon: Package,
    },
    {
      id: 'kurir-1',
      label: 'Kurir GENMART #GN-402',
      type: 'Kurir',
      distance: '0,9 km',
      eta: '4 mnt',
      detail: 'Sedang mengantar 3 paket prioritas area kota',
      x: 68,
      y: 35,
      color: 'bg-amber-400',
      icon: Truck,
    },
    {
      id: 'event-1',
      label: 'Venue GENMART Fest 2026',
      type: 'Event',
      distance: '4,8 km',
      eta: '15 mnt',
      detail: 'Gate check-in E-Ticket QR dibuka pukul 16:00',
      x: 72,
      y: 66,
      color: 'bg-rose-500',
      icon: Ticket,
    },
  ];

  const activePin = pins.find((p) => p.id === selectedPin) || pins[0];

  return (
    <div
      className="fixed inset-0 z-[65] flex flex-col bg-[#06121b] text-white"
      role="dialog"
      aria-modal="true"
      aria-label="GENMART 3D Maps dan Navigasi"
    >
      {/* Top Navigation Instruction Banner (Ref 2) */}
      <header className="relative z-20 px-3 pt-3 pb-2 bg-gradient-to-b from-black/90 to-transparent">
        <div className="mx-auto max-w-2xl flex items-start justify-between gap-2">
          <div className="flex flex-1 items-center gap-2.5 rounded-2xl bg-emerald-800/95 border border-emerald-400/40 px-3 py-2.5 shadow-xl">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onClose();
              }}
              aria-label="Tutup peta 3D"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <Navigation className="h-6 w-6 shrink-0 text-emerald-300" />
            <div className="min-w-0">
              <p className="font-display text-sm sm:text-base font-black leading-none">
                {activePin.distance}{' '}
                <span className="text-[11px] font-semibold text-emerald-200">
                  · menuju {activePin.type}
                </span>
              </p>
              <p className="truncate text-[11px] text-emerald-100 mt-0.5">{activePin.label}</p>
            </div>
          </div>

          {/* Speed Limit Badge */}
          <div className="shrink-0 flex flex-col items-center justify-center rounded-xl bg-white text-slate-950 px-2.5 py-1.5 border-2 border-rose-600 shadow-lg">
            <span className="text-[8px] font-black uppercase leading-none text-slate-500">
              Batas
            </span>
            <span className="font-mono text-sm font-black leading-tight">40</span>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="mx-auto max-w-2xl mt-2 flex items-center justify-between gap-2">
          <div className="inline-flex rounded-full bg-slate-900/90 p-0.5 border border-white/15">
            {(
              [
                { id: '3d', label: '3D Jalan' },
                { id: 'satelit', label: 'Satelit' },
                { id: 'hybrid', label: 'Hybrid' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setMapMode(m.id);
                }}
                className={`rounded-full px-3 py-1 text-[10px] font-bold transition ${
                  mapMode === m.id ? 'bg-emerald-500 text-slate-950' : 'text-slate-300'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center gap-1 rounded-full bg-slate-900/90 border border-white/15 px-2.5 py-1 text-[10px] font-bold text-amber-200">
            <CloudSun className="h-3.5 w-3.5 text-amber-300" />
            <span>27°C Cerah</span>
          </div>
        </div>
      </header>

      {/* Interactive 3D Map Viewport */}
      <div className="relative flex-1 overflow-hidden">
        <div
          className={`absolute inset-0 transition-transform duration-300 ${
            mapMode === 'satelit'
              ? 'bg-[radial-gradient(circle_at_30%_30%,#064e3b,#0a192f_60%,#020617)]'
              : mapMode === 'hybrid'
              ? 'bg-[radial-gradient(circle_at_70%_20%,#0c4a6e,#064e3b_55%,#020617)]'
              : 'bg-[linear-gradient(180deg,#081523_0%,#0c2233_45%,#05101a_100%)]'
          }`}
          style={{ transform: `scale(${zoom})` }}
        >
          {/* 3D Perspective City Grid */}
          <svg viewBox="0 0 400 500" className="w-full h-full opacity-75">
            <defs>
              <linearGradient id="routeGlow" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0%" stopColor="#34d399" />
                <stop offset="100%" stopColor="#38bdf8" />
              </linearGradient>
            </defs>
            {/* Grid streets */}
            {Array.from({ length: 10 }, (_, i) => (
              <line
                key={`h-${i}`}
                x1="0"
                y1={i * 55}
                x2="400"
                y2={i * 55}
                stroke={mapMode === 'satelit' ? '#134e4a' : '#1e3a5f'}
                strokeWidth="1.5"
              />
            ))}
            {Array.from({ length: 9 }, (_, i) => (
              <line
                key={`v-${i}`}
                x1={i * 50}
                y1="0"
                x2={200 + (i - 4) * 95}
                y2="500"
                stroke={mapMode === 'satelit' ? '#0f766e' : '#1e3a5f'}
                strokeWidth="1.5"
              />
            ))}
            {/* 3D Building Blocks */}
            <rect x="65" y="130" width="48" height="36" rx="4" fill="#0f2940" stroke="#34d399" strokeOpacity="0.35" />
            <rect x="260" y="150" width="54" height="44" rx="4" fill="#0f2940" stroke="#38bdf8" strokeOpacity="0.35" />
            <rect x="90" y="275" width="58" height="42" rx="4" fill="#0f2940" stroke="#34d399" strokeOpacity="0.35" />
            <rect x="245" y="295" width="60" height="46" rx="4" fill="#0f2940" stroke="#fb7185" strokeOpacity="0.35" />
            {/* Active Glowing Navigation Route */}
            <path
              d="M200 470 L200 320 L185 215"
              stroke="url(#routeGlow)"
              strokeWidth="10"
              strokeLinecap="round"
              fill="none"
              opacity="0.35"
            />
            <path
              d="M200 470 L200 320 L185 215"
              stroke="#34d399"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeDasharray="10 6"
              fill="none"
            />
            {/* User Arrow */}
            <polygon points="200,432 214,458 200,450 186,458" fill="#ffffff" stroke="#059669" strokeWidth="2.5" />
          </svg>

          {/* Interactive Geospatial Pins */}
          {pins.map((pin) => {
            const Icon = pin.icon;
            const active = pin.id === selectedPin;
            return (
              <button
                key={pin.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSelectedPin(pin.id);
                }}
                style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1 transition ${
                  active ? 'scale-110 z-10' : 'opacity-85 hover:opacity-100'
                }`}
              >
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-full text-slate-950 shadow-lg ring-2 ${
                    active ? 'ring-white' : 'ring-white/40'
                  } ${pin.color}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="whitespace-nowrap rounded-full bg-slate-950/90 px-2 py-0.5 text-[9px] font-bold text-white border border-white/15">
                  {pin.type}
                </span>
              </button>
            );
          })}
        </div>

        {/* Side Control Stack (Ref 2) */}
        <div className="absolute right-3 top-4 flex flex-col gap-2 z-20">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.5, Number((z + 0.15).toFixed(2))))}
            aria-label="Perbesar peta"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/90 border border-white/15 hover:bg-emerald-700"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))))}
            aria-label="Perkecil peta"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/90 border border-white/15 hover:bg-emerald-700"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setMutedNav((m) => !m);
            }}
            aria-label="Suara navigasi"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/90 border border-white/15 hover:bg-emerald-700"
          >
            {mutedNav ? <VolumeX className="h-4 w-4 text-rose-400" /> : <Volume2 className="h-4 w-4 text-emerald-300" />}
          </button>
          <button
            type="button"
            onClick={() => onOpenToast('Menghitung rute tercepat menuju ' + activePin.label)}
            aria-label="Hitung rute"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/90 border border-white/15 hover:bg-emerald-700"
          >
            <Route className="h-4 w-4 text-sky-300" />
          </button>
          <button
            type="button"
            onClick={() => onOpenToast('Peta 3D siap dihubungkan ke API Peta Resmi produksi.')}
            aria-label="Pengaturan API peta"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/90 border border-white/15 hover:bg-emerald-700"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>

        {/* Left Transparent Sandbox Badge */}
        <div className="absolute left-3 top-4 z-20 inline-flex items-center gap-1.5 rounded-full bg-slate-950/80 border border-emerald-400/30 px-2.5 py-1 text-[10px] font-bold text-emerald-300">
          <Compass className="h-3.5 w-3.5" />
          <span>Mode Pratinjau Peta 3D</span>
        </div>
      </div>

      {/* Bottom Selected Location + ETA + Integrated Audio Bar (Ref 2) */}
      <div className="bg-slate-950/95 border-t border-white/10 px-4 pt-3 pb-5 space-y-2.5 shrink-0">
        <div className="mx-auto max-w-2xl flex items-center justify-between gap-3 rounded-2xl bg-slate-900 border border-white/10 p-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <p className="truncate text-xs font-extrabold">{activePin.label}</p>
            </div>
            <p className="truncate text-[10px] text-slate-400 mt-0.5">{activePin.detail}</p>
          </div>
          <div className="shrink-0 text-right">
            <p className="font-mono text-xs font-black text-emerald-300">{activePin.eta}</p>
            <p className="text-[10px] text-slate-400">{activePin.distance}</p>
          </div>
        </div>

        <div className="mx-auto max-w-2xl flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setNavPlaying((v) => !v)}
            className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-bold hover:bg-white/20"
          >
            <Play className="h-3.5 w-3.5 text-emerald-300" />
            <span>{navPlaying ? 'Audio Panduan Aktif' : 'Audio Dijeda'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playCoinChime();
              onOpenToast(`Navigasi dimulai menuju ${activePin.label} (${activePin.eta}).`);
            }}
            className="rounded-full bg-emerald-500 px-5 py-2 text-xs font-black text-slate-950 hover:bg-emerald-400"
          >
            Mulai Navigasi
          </button>
        </div>
      </div>
    </div>
  );
};

/* ── 2. Wizard Buka Toko 3 Langkah + Tambah Produk Pro + Dashboard Penjual ── */
export const GenmartSellerWizardModal: React.FC<{
  isOpen: boolean;
  user: UserProfile;
  products: ProductItem[];
  onClose: () => void;
  onAddProduct: (product: ProductItem) => void;
  onOpenToast: (msg: string) => void;
}> = ({ isOpen, user, products, onClose, onAddProduct, onOpenToast }) => {
  const [mode, setMode] = useState<'produk' | 'wizard' | 'dashboard'>('produk');
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Store wizard state
  const [storeName, setStoreName] = useState('');
  const [ownerName, setOwnerName] = useState(user.name);
  const [country, setCountry] = useState('Indonesia');
  const [city, setCity] = useState('Bandung');
  const [storeCategory, setStoreCategory] = useState(GENMART_24_SECTORS[0]);
  const [storeCurrency, setStoreCurrency] = useState<CurrencyCode>('IDR');
  const [bankAccount, setBankAccount] = useState('');
  const [verifyStatus, setVerifyStatus] = useState<'Menunggu verifikasi' | 'Dalam pemeriksaan' | 'Disetujui'>('Menunggu verifikasi');

  // Pro product form state
  const [title, setTitle] = useState('');
  const [sku, setSku] = useState('GM-2026-001');
  const [barcode, setBarcode] = useState('8991234567890');
  const [priceInput, setPriceInput] = useState('');
  const [origPriceInput, setOrigPriceInput] = useState('');
  const [stockInput, setStockInput] = useState('25');
  const [weightInput, setWeightInput] = useState('350');
  const [variantInput, setVariantInput] = useState('Emerald, Putih, Hitam');
  const [originCountry, setOriginCountry] = useState('Indonesia');
  const [warehouse, setWarehouse] = useState('Gudang Bandung');
  const [condition, setCondition] = useState<'Baru' | 'Bekas'>('Baru');
  const [prodCat, setProdCat] = useState('Elektronik');
  const [desc, setDesc] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [formErr, setFormErr] = useState<string | null>(null);

  if (!isOpen) return null;

  const userProducts = products.filter((p) => p.isUserProduct);
  const totalSales = products.reduce((s, p) => s + p.sold, 0);
  const revenue = products.reduce((s, p) => s + p.price * Math.min(p.sold, 20), 0);

  const handleMultiPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const urls = files.slice(0, 6).map((f) => URL.createObjectURL(f));
    setPhotos((prev) => [...prev, ...urls].slice(0, 6));
  };

  const movePhoto = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= photos.length) return;
    const next = [...photos];
    [next[idx], next[target]] = [next[target], next[idx]];
    setPhotos(next);
  };

  const handlePublishProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(priceInput.replace(/[^\d]/g, ''));
    const numericOrig = Number(origPriceInput.replace(/[^\d]/g, '')) || Math.round(numericPrice * 1.35);
    const numericStock = Number(stockInput.replace(/[^\d]/g, ''));
    const check = validateProductInput({
      title,
      price: numericPrice,
      stock: numericStock,
      category: prodCat,
    });
    if (!check.valid) {
      setFormErr(check.error || 'Data produk belum lengkap.');
      return;
    }
    const newItem: ProductItem = {
      id: `prod-user-${Date.now()}`,
      title: title.trim(),
      seller: storeName.trim() || user.name,
      sellerBadgeId: user.activeBadgeId,
      price: numericPrice,
      originalPrice: Math.max(numericOrig, numericPrice),
      stock: numericStock,
      sold: 0,
      rating: 5.0,
      reviewCount: 1,
      category: prodCat,
      description: `${desc.trim() || 'Produk resmi GENMART International.'} · SKU: ${sku} · Asal: ${originCountry} · Kondisi: ${condition} · Berat: ${weightInput}g · Varian: ${variantInput}`,
      gradient: ['#064e3b', '#0284c7'],
      iconKey: 'bag',
      imageUrl: photos[0],
      isUserProduct: true,
      flashSale: true,
      cod: true,
      fastShipLabel: warehouse,
      freeReturn: true,
    };
    onAddProduct(newItem);
    setTitle('');
    setPriceInput('');
    setOrigPriceInput('');
    setDesc('');
    setPhotos([]);
    setFormErr(null);
    soundEngine.playCoinChime();
    onOpenToast(`Produk "${newItem.title}" tayang di GENMART International!`);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[65] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Pusat Penjual GENMART International"
    >
      <div className="flex max-h-[92vh] w-full max-w-lg flex-col rounded-t-3xl sm:rounded-3xl bg-white text-slate-900 shadow-2xl overflow-hidden">
        <header className="border-b border-slate-200 px-5 pt-4 pb-3 space-y-3 shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-extrabold text-slate-950">
                Pusat Penjual GENMART
              </h2>
              <p className="text-[11px] font-medium text-emerald-700">
                Draf tersimpan otomatis · Standar Global 24 Sektor
              </p>
            </div>
            <button type="button" onClick={onClose} aria-label="Tutup pusat penjual">
              <X className="h-5 w-5 text-slate-500" />
            </button>
          </div>
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-emerald-50 p-1">
            {[
              { id: 'produk' as const, label: 'Tambah Produk' },
              { id: 'wizard' as const, label: 'Buka Toko (3)' },
              { id: 'dashboard' as const, label: 'Dashboard' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setMode(tab.id);
                }}
                className={`rounded-lg py-1.5 text-[11px] font-extrabold transition ${
                  mode === tab.id ? 'bg-emerald-700 text-white shadow-xs' : 'text-emerald-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </header>

        {mode === 'produk' && (
          <form onSubmit={handlePublishProduct} className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {formErr && (
                <p className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700">
                  {formErr}
                </p>
              )}
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Nama produk..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="SKU"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={barcode}
                  onChange={(e) => setBarcode(e.target.value)}
                  placeholder="Barcode"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={priceInput}
                  onChange={(e) => setPriceInput(e.target.value)}
                  placeholder="Harga Promo (Rp)"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs focus:border-emerald-600 focus:outline-none"
                />
                <input
                  type="text"
                  value={origPriceInput}
                  onChange={(e) => setOrigPriceInput(e.target.value)}
                  placeholder="Harga Normal (Rp)"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="number"
                  value={stockInput}
                  onChange={(e) => setStockInput(e.target.value)}
                  placeholder="Stok"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
                <input
                  type="number"
                  value={weightInput}
                  onChange={(e) => setWeightInput(e.target.value)}
                  placeholder="Berat (g)"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
                <select
                  value={condition}
                  onChange={(e) => setCondition(e.target.value as 'Baru' | 'Bekas')}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-xs"
                >
                  <option value="Baru">Baru</option>
                  <option value="Bekas">Bekas</option>
                </select>
              </div>
              <select
                value={prodCat}
                onChange={(e) => setProdCat(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs"
              >
                {GENMART_24_SECTORS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={originCountry}
                  onChange={(e) => setOriginCountry(e.target.value)}
                  placeholder="Negara asal"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={warehouse}
                  onChange={(e) => setWarehouse(e.target.value)}
                  placeholder="Lokasi gudang"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
              </div>
              <input
                type="text"
                value={variantInput}
                onChange={(e) => setVariantInput(e.target.value)}
                placeholder="Variasi warna / ukuran..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
              />
              <textarea
                rows={2}
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                placeholder="Deskripsi lengkap produk & kata kunci pencarian..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs"
              />

              {/* Multi-photo upload with reorder */}
              <div className="space-y-2">
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-emerald-400 bg-emerald-50/60 py-3 text-xs font-extrabold text-emerald-800 hover:bg-emerald-100/60">
                  <Camera className="h-4 w-4" />
                  <span>Unggah Multi-Foto Produk ({photos.length}/6)</span>
                  <input type="file" accept="image/*" multiple onChange={handleMultiPhoto} className="hidden" />
                </label>
                {photos.length > 0 && (
                  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                    {photos.map((src, idx) => (
                      <div key={src} className="relative shrink-0 h-16 w-16 rounded-xl overflow-hidden border border-slate-200">
                        <img src={src} alt={`Foto ${idx + 1}`} className="h-full w-full object-cover" />
                        <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/55 px-1 py-0.5 text-white">
                          <button type="button" onClick={() => movePhoto(idx, -1)} aria-label="Geser kiri">
                            <ArrowUp className="h-3 w-3 -rotate-90" />
                          </button>
                          <button type="button" onClick={() => movePhoto(idx, 1)} aria-label="Geser kanan">
                            <ArrowDown className="h-3 w-3 -rotate-90" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="border-t border-slate-200 p-4 shrink-0">
              <button
                type="submit"
                className="w-full min-h-[44px] rounded-full bg-emerald-700 text-sm font-extrabold text-white hover:bg-emerald-600 shadow"
              >
                Tayangkan di Toko
              </button>
            </div>
          </form>
        )}

        {mode === 'wizard' && (
          <div className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Step Indicator */}
              <div className="grid grid-cols-3 gap-2 text-center">
                {[
                  { n: 1, label: 'Identitas' },
                  { n: 2, label: 'Lokalisasi' },
                  { n: 3, label: 'Verifikasi' },
                ].map((s) => (
                  <div key={s.n} className="space-y-1">
                    <div
                      className={`h-1.5 rounded-full ${
                        step >= s.n ? 'bg-emerald-600' : 'bg-slate-200'
                      }`}
                    />
                    <p className={`text-[10px] font-bold ${step >= s.n ? 'text-emerald-800' : 'text-slate-400'}`}>
                      Langkah {s.n}: {s.label}
                    </p>
                  </div>
                ))}
              </div>

              {step === 1 && (
                <div className="space-y-3">
                  <input type="text" value={storeName} onChange={(e) => setStoreName(e.target.value)} placeholder="Nama Toko Resmi" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm" />
                  <input type="text" value={ownerName} onChange={(e) => setOwnerName(e.target.value)} placeholder="Nama Pemilik" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm" />
                  <div className="grid grid-cols-2 gap-2">
                    <input type="text" value={country} onChange={(e) => setCountry(e.target.value)} placeholder="Negara" className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs" />
                    <input type="text" value={city} onChange={(e) => setCity(e.target.value)} placeholder="Provinsi / Kota" className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs" />
                  </div>
                  <select value={storeCategory} onChange={(e) => setStoreCategory(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs">
                    {GENMART_24_SECTORS.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-3">
                  <label className="block space-y-1">
                    <span className="text-xs font-bold text-slate-700">Mata Uang Toko</span>
                    <select value={storeCurrency} onChange={(e) => setStoreCurrency(e.target.value as CurrencyCode)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs">
                      {CURRENCIES.map((c) => (
                        <option key={c.code} value={c.code}>{c.label}</option>
                      ))}
                    </select>
                  </label>
                  <input type="text" value={bankAccount} onChange={(e) => setBankAccount(e.target.value)} placeholder="No. Rekening Pencairan (BCA / Mandiri / Bank Dunia)" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs" />
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-900 flex items-start gap-2">
                    <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                    <span>Dokumen identitas &amp; nomor rekening dilindungi enkripsi 3 lapis PT GENVAR WORD.</span>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-3">
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-emerald-900">
                        {storeName.trim() || 'Toko Baru Anda'}
                      </span>
                      <span className="rounded-full bg-emerald-700 px-2.5 py-0.5 text-[10px] font-bold text-white">
                        {verifyStatus}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600">
                      Pemilik: {ownerName} · {city}, {country}
                    </p>
                    <p className="text-[11px] text-slate-600">
                      Sektor: {storeCategory} · Mata uang: {storeCurrency}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-emerald-800 font-semibold">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Saya menyetujui standar Smart Escrow &amp; kebijakan penjual internasional.</span>
                  </div>
                </div>
              )}
            </div>

            <div className="border-t border-slate-200 p-4 flex items-center gap-2 shrink-0">
              {step > 1 && (
                <button
                  type="button"
                  onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3)}
                  className="rounded-full border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-700"
                >
                  Kembali
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  if (step < 3) {
                    setStep((s) => (s + 1) as 1 | 2 | 3);
                  } else {
                    setVerifyStatus('Dalam pemeriksaan');
                    soundEngine.playCoinChime();
                    onOpenToast('Pendaftaran toko dikirim! Status: Dalam pemeriksaan.');
                  }
                }}
                className="flex-1 min-h-[44px] rounded-full bg-emerald-700 text-xs font-extrabold text-white hover:bg-emerald-600"
              >
                {step < 3 ? 'Lanjut' : 'Ajukan Verifikasi Toko'}
              </button>
            </div>
          </div>
        )}

        {mode === 'dashboard' && (
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {/* Trust Score Card */}
            <div className="rounded-2xl bg-gradient-to-r from-emerald-800 to-teal-700 p-4 text-white space-y-2">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold">
                  <BadgeCheck className="h-4 w-4 text-emerald-300" />
                  <span>Verified Seller · Trust Score 98/100</span>
                </span>
                <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold">
                  Top UMKM
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center pt-1">
                <div>
                  <p className="font-mono text-sm font-black">99%</p>
                  <p className="text-[9px] text-emerald-100">Balas Chat</p>
                </div>
                <div>
                  <p className="font-mono text-sm font-black">98%</p>
                  <p className="text-[9px] text-emerald-100">Tepat Kirim</p>
                </div>
                <div>
                  <p className="font-mono text-sm font-black">4.9</p>
                  <p className="text-[9px] text-emerald-100">Ulasan Asli</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {[
                { label: 'Total Penjualan', val: totalSales.toLocaleString('id-ID'), icon: TrendingUp },
                { label: 'Produk Aktif', val: String(products.length + userProducts.length), icon: Package },
                { label: 'Estimasi Omzet', val: formatRupiah(revenue), icon: Wallet },
                { label: 'Konversi', val: '4,8%', icon: BarChart3 },
              ].map((kpi) => {
                const Icon = kpi.icon;
                return (
                  <div key={kpi.label} className="rounded-2xl border border-slate-200 bg-slate-50 p-3 space-y-1">
                    <Icon className="h-4 w-4 text-emerald-700" />
                    <p className="font-mono text-sm font-black text-slate-950 truncate">{kpi.val}</p>
                    <p className="text-[10px] font-medium text-slate-500">{kpi.label}</p>
                  </div>
                );
              })}
            </div>

            {/* 7-day SVG Bar Chart */}
            <div className="rounded-2xl border border-slate-200 bg-white p-3.5 space-y-2">
              <p className="text-xs font-extrabold text-slate-800">Grafik Penjualan 7 Hari</p>
              <div className="grid grid-cols-7 items-end gap-1.5 h-24 pt-2">
                {[42, 68, 54, 88, 74, 96, 82].map((h, i) => (
                  <div key={i} className="flex flex-col items-center gap-1 h-full justify-end">
                    <div
                      className="w-full rounded-t-md bg-gradient-to-t from-emerald-700 to-emerald-400"
                      style={{ height: `${h}%` }}
                    />
                    <span className="text-[9px] font-bold text-slate-400">
                      {['S', 'S', 'R', 'K', 'J', 'S', 'M'][i]}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenToast('Permintaan pencairan saldo penjual masuk antrean Finance.')}
              className="w-full min-h-[42px] rounded-full bg-emerald-700 text-xs font-extrabold text-white hover:bg-emerald-600"
            >
              Tarik Saldo Penjual
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

/* ── 3. GENMART Tickets — Event, Kursi Interaktif & E-Ticket QR Token ── */
const EVENTS = [
  {
    id: 'ev-1',
    title: 'Konser Perayaan 23 Desember 2026',
    cat: 'Konser',
    date: '23 Des 2026 · 19:00 WIB',
    venue: 'GBK Main Arena, Jakarta',
    vipPrice: 850000,
    regPrice: 350000,
    tone: 'from-emerald-800 to-sky-800',
  },
  {
    id: 'ev-2',
    title: 'Magelang Lantern Festival 2026',
    cat: 'Festival',
    date: '31 Des 2026 · 18:30 WIB',
    venue: 'Lapangan Utama, Magelang',
    vipPrice: 250000,
    regPrice: 120000,
    tone: 'from-rose-800 to-amber-700',
  },
  {
    id: 'ev-3',
    title: 'Global Creator & UMKM Summit',
    cat: 'Seminar',
    date: '15 Jan 2027 · 09:00 WIB',
    venue: 'Bandung Convention Hall',
    vipPrice: 450000,
    regPrice: 150000,
    tone: 'from-slate-900 to-emerald-800',
  },
];

export const GenmartTicketsModal: React.FC<{
  isOpen: boolean;
  currency: CurrencyCode;
  onClose: () => void;
  onOpenToast: (msg: string) => void;
}> = ({ isOpen, currency, onClose, onOpenToast }) => {
  const [cat, setCat] = useState('Semua');
  const [selectedEvent, setSelectedEvent] = useState<typeof EVENTS[number] | null>(null);
  const [tier, setTier] = useState<'VIP' | 'Reguler'>('VIP');
  const [seat, setSeat] = useState('A-04');
  const [issuedTicket, setIssuedTicket] = useState<{ token: string; event: string; seat: string; tier: string } | null>(null);

  const qrMatrix = useMemo(
    () => (issuedTicket ? generateQrMatrix(issuedTicket.token) : []),
    [issuedTicket]
  );

  if (!isOpen) return null;

  const seats = ['A-01', 'A-02', 'A-03', 'A-04', 'B-01', 'B-02', 'B-03', 'B-04'];
  const filtered = cat === 'Semua' ? EVENTS : EVENTS.filter((e) => e.cat === cat);

  return (
    <div
      className="fixed inset-0 z-[65] flex flex-col bg-slate-50 text-slate-900"
      role="dialog"
      aria-modal="true"
      aria-label="GENMART Tickets"
    >
      <header className="flex items-center justify-between bg-emerald-800 text-white px-4 py-3 shrink-0">
        <button
          type="button"
          onClick={() => {
            if (issuedTicket) {
              setIssuedTicket(null);
            } else if (selectedEvent) {
              setSelectedEvent(null);
            } else {
              onClose();
            }
          }}
          aria-label="Kembali"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="text-center">
          <h2 className="font-display text-sm sm:text-base font-extrabold">GENMART Tickets</h2>
          <p className="text-[10px] text-emerald-100">E-Ticket QR Satu Kali Pakai · Anti-Duplikasi</p>
        </div>
        <Ticket className="h-5 w-5 text-emerald-200" />
      </header>

      <div className="mx-auto w-full max-w-2xl flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {issuedTicket ? (
          <div className="rounded-3xl bg-white border border-emerald-200 p-6 text-center shadow-lg space-y-4">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-extrabold text-emerald-800">
              <Check className="h-3.5 w-3.5" />
              <span>E-Ticket Terverifikasi · Siap Check-in</span>
            </span>
            <h3 className="font-display text-base font-extrabold text-slate-950">
              {issuedTicket.event}
            </h3>
            <p className="text-xs font-semibold text-slate-600">
              Kategori: {issuedTicket.tier} · Kursi: {issuedTicket.seat}
            </p>
            <div className="mx-auto w-fit rounded-2xl border-2 border-emerald-700 bg-white p-3">
              <svg viewBox="0 0 21 21" className="h-40 w-40">
                {qrMatrix.map((row, r) =>
                  row.map((cell, c) =>
                    cell ? <rect key={`${r}-${c}`} x={c} y={r} width="1" height="1" fill="#064e3b" /> : null
                  )
                )}
              </svg>
            </div>
            <p className="font-mono text-[11px] text-slate-500">Token: {issuedTicket.token}</p>
            <p className="text-[10px] text-emerald-700 font-semibold">
              Mode Sandbox: QR token dibuat lokal untuk simulasi check-in pintu masuk.
            </p>
          </div>
        ) : selectedEvent ? (
          <div className="space-y-4">
            <div className={`rounded-2xl bg-gradient-to-r ${selectedEvent.tone} p-5 text-white space-y-1`}>
              <p className="text-[10px] font-bold uppercase text-emerald-200">{selectedEvent.cat}</p>
              <h3 className="font-display text-lg font-black">{selectedEvent.title}</h3>
              <p className="text-xs text-white/90 flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                <span>{selectedEvent.date}</span>
              </p>
              <p className="text-xs text-white/90 flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                <span>{selectedEvent.venue}</span>
              </p>
            </div>

            <div className="rounded-2xl bg-white p-4 border border-slate-200 space-y-3">
              <p className="text-xs font-extrabold text-slate-900">1. Pilih Kategori Tiket</p>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'VIP' as const, price: selectedEvent.vipPrice },
                    { id: 'Reguler' as const, price: selectedEvent.regPrice },
                  ]
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTier(t.id)}
                    className={`rounded-xl border p-3 text-left transition ${
                      tier === t.id
                        ? 'border-emerald-700 bg-emerald-50 text-emerald-900'
                        : 'border-slate-200 text-slate-700'
                    }`}
                  >
                    <p className="text-xs font-black">{t.id}</p>
                    <p className="font-mono text-xs font-bold text-rose-600">
                      {formatConvertedPrice(t.price, currency)}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-white p-4 border border-slate-200 space-y-3">
              <p className="text-xs font-extrabold text-slate-900">2. Pilih Kursi Venue Interaktif</p>
              <div className="rounded-lg bg-slate-900 py-1 text-center text-[10px] font-bold text-emerald-300">
                PANGGUNG UTAMA
              </div>
              <div className="grid grid-cols-4 gap-2">
                {seats.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSeat(s)}
                    className={`rounded-xl py-2 text-xs font-extrabold border transition ${
                      seat === s
                        ? 'bg-emerald-700 border-emerald-700 text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-emerald-400'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.playCoinChime();
                const token = `GN-${selectedEvent.id.toUpperCase()}-${seat}-${Date.now().toString().slice(-5)}`;
                setIssuedTicket({ token, event: selectedEvent.title, seat, tier });
                onOpenToast('E-Ticket QR berhasil diterbitkan!');
              }}
              className="w-full min-h-[46px] rounded-full bg-emerald-700 text-xs font-extrabold text-white hover:bg-emerald-600 shadow"
            >
              Terbitkan E-Ticket QR ·{' '}
              {formatConvertedPrice(tier === 'VIP' ? selectedEvent.vipPrice : selectedEvent.regPrice, currency)}
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              {['Semua', 'Konser', 'Festival', 'Seminar'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCat(c)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold ${
                    cat === c ? 'bg-emerald-700 text-white' : 'bg-white border border-slate-200 text-slate-700'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              {filtered.map((ev) => (
                <article
                  key={ev.id}
                  className="overflow-hidden rounded-2xl bg-white border border-slate-200 shadow-xs"
                >
                  <div className={`bg-gradient-to-r ${ev.tone} px-4 py-3 text-white flex items-center justify-between`}>
                    <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold">
                      {ev.cat}
                    </span>
                    <QrCode className="h-4 w-4 text-emerald-200" />
                  </div>
                  <div className="p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0 space-y-0.5">
                      <h3 className="text-sm font-extrabold text-slate-950 truncate">{ev.title}</h3>
                      <p className="text-[11px] text-slate-500">{ev.date} · {ev.venue}</p>
                      <p className="font-mono text-xs font-bold text-rose-600">
                        Mulai {formatConvertedPrice(ev.regPrice, currency)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedEvent(ev)}
                      className="shrink-0 rounded-full bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-600"
                    >
                      Pilih Kursi
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
