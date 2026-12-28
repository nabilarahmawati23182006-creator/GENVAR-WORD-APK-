import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BadgePercent,
  Bell,
  Building2,
  Camera,
  ChevronRight,
  Coins,
  CreditCard,
  Crown,
  Gift,
  Globe,
  HeartHandshake,
  HelpCircle,
  LayoutGrid,
  Link2,
  MapPin,
  MessageCircle,
  Minus,
  Package,
  Pill,
  Plus,
  RefreshCw,
  Shield,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Star,
  Store,
  Ticket,
  Trash2,
  Truck,
  Tv,
  UserCheck,
  Utensils,
  Wallet,
  X,
} from 'lucide-react';
import { formatConvertedPrice, type CurrencyCode } from './GenmartIntlModals';
import { computeCartTotals, formatCompactNumber } from '../utils/genvarLogic';
import { soundEngine } from '../utils/soundEngine';
import type { CartItem, ProductItem, UserProfile } from '../types';

/* ── 1. PDF 1 Ref 5 & PDF 2 Ref 1: Semua Produk & Layanan Directory ── */
export const AllServicesDirectoryModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onOpenToast: (msg: string) => void;
}> = ({ isOpen, onClose, onOpenToast }) => {
  if (!isOpen) return null;

  const groups = [
    {
      title: 'Populer',
      items: [
        { label: 'GENVAR Ekskul', icon: Sparkles, color: '#e11d48' },
        { label: 'Bagi-Bagi Voucher', icon: Ticket, color: '#059669' },
        { label: 'GENVAR Drama', icon: Tv, color: '#be123c' },
        { label: 'InstantMart', icon: ShoppingBag, color: '#2563eb' },
        { label: 'GENVAR Farma', icon: Pill, color: '#0d9488' },
      ],
    },
    {
      title: 'Kategori',
      items: [
        { label: 'Pulsa & Tagihan', icon: Smartphone, color: '#059669' },
        { label: 'GENVAR Food', icon: Utensils, color: '#ea580c' },
        { label: 'GENVARMART Mall', icon: Store, color: '#dc2626' },
        { label: 'FitCheck Diskon 25%', icon: BadgePercent, color: '#e11d48' },
        { label: 'GENVAR Supermarket', icon: ShoppingCart, color: '#1d4ed8' },
        { label: 'Dikelola GENVARMART', icon: Package, color: '#b91c1c' },
        { label: 'GENVAR Barokah', icon: HeartHandshake, color: '#16a34a' },
        { label: 'Pilih Lokal', icon: MapPin, color: '#e11d48' },
        { label: 'Kirim Paket 30 Menit', icon: Truck, color: '#f97316' },
        { label: 'Beauty Awards', icon: Star, color: '#db2777' },
        { label: 'Semua Kategori', icon: LayoutGrid, color: '#334155' },
      ],
    },
    {
      title: 'Promo Untukmu',
      items: [
        { label: 'GENVAR VIP', icon: Crown, color: '#d97706' },
        { label: 'Flash Sale', icon: BadgePercent, color: '#e11d48' },
        { label: 'Gratis Ongkir & Voucher', icon: Ticket, color: '#ca8a04' },
        { label: 'GENVAR Pay Sekitarmu', icon: MapPin, color: '#dc2626' },
        { label: 'Garansi Harga Terbaik', icon: Shield, color: '#be123c' },
        { label: 'Promo Bank', icon: Building2, color: '#1d4ed8' },
        { label: 'Deals', icon: Gift, color: '#ea580c' },
        { label: 'Semua Promo', icon: Sparkles, color: '#059669' },
      ],
    },
    {
      title: 'Bayar dan Kelola Uang',
      items: [
        { label: 'GENVAR Pinjam', icon: Wallet, color: '#e11d48' },
        { label: 'GENVAR PayLater', icon: CreditCard, color: '#ea580c' },
        { label: 'GENVAR Pay', icon: Wallet, color: '#059669' },
        { label: 'Bank Digital', icon: Building2, color: '#0284c7' },
        { label: 'Asuransi', icon: Shield, color: '#dc2626' },
        { label: 'Tabungan Emas', icon: Coins, color: '#d97706' },
      ],
    },
  ];

  return (
    <div
      className="fixed inset-0 z-[60] flex flex-col bg-slate-100 text-slate-900"
      role="dialog"
      aria-modal="true"
      aria-label="Semua Produk dan Layanan GENVARMART"
    >
      <header className="flex items-center gap-3 bg-white border-b border-slate-200 px-4 py-3 shrink-0">
        <button type="button" onClick={onClose} aria-label="Kembali">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h2 className="font-display text-sm sm:text-base font-extrabold">
          Semua Produk &amp; Layanan
        </h2>
      </header>

      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3 pb-24">
        {groups.map((grp) => (
          <section key={grp.title} className="rounded-2xl bg-white p-4 shadow-xs space-y-3">
            <h3 className="text-xs font-extrabold text-slate-800">{grp.title}</h3>
            <div className="grid grid-cols-4 gap-3">
              {grp.items.map((it) => {
                const Icon = it.icon;
                return (
                  <button
                    key={it.label}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onOpenToast(`Membuka layanan ${it.label} di GENVARMART.`);
                    }}
                    className="flex flex-col items-center gap-1.5 text-center"
                  >
                    <span
                      className="flex h-11 w-11 items-center justify-center rounded-2xl text-white shadow-xs"
                      style={{ backgroundColor: it.color }}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-[10px] font-semibold leading-tight text-slate-700">
                      {it.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {/* Bottom quick system icons strip */}
      <div className="fixed inset-x-0 bottom-0 bg-white border-t border-slate-200 px-6 py-2.5 flex items-center justify-around">
        {[
          { label: 'Setelan Cepat', icon: SlidersHorizontal, color: '#0ea5e9' },
          { label: 'Notifikasi', icon: Bell, color: '#e11d48' },
          { label: 'Screenshot', icon: Camera, color: '#1e3a8a' },
        ].map((q) => {
          const Icon = q.icon;
          return (
            <button
              key={q.label}
              type="button"
              onClick={() => onOpenToast(`${q.label} diaktifkan.`)}
              className="flex flex-col items-center gap-1"
            >
              <span
                className="flex h-9 w-9 items-center justify-center rounded-xl text-white"
                style={{ backgroundColor: q.color }}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span className="text-[9px] font-bold text-slate-600">{q.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* ── 2. PDF 1 Ref 6: Diskon Dahsyat 100% Voucher Claim Modal ── */
export const VoucherClaimModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onClaim: () => void;
}> = ({ isOpen, onClose, onClaim }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/65 p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Klaim Voucher Diskon Dahsyat 100%"
    >
      <div className="relative w-full max-w-xs overflow-hidden rounded-3xl bg-gradient-to-b from-sky-700 via-emerald-800 to-rose-700 p-5 text-center text-white shadow-2xl border-2 border-amber-300/70 space-y-4">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup popup voucher"
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/35 text-white hover:bg-black/60"
        >
          <X className="h-4 w-4" />
        </button>

        <span className="mx-auto inline-flex items-center gap-1.5 rounded-full bg-slate-950/65 px-3 py-1 text-[10px] font-extrabold text-amber-300 border border-amber-300/40">
          <Gift className="h-3.5 w-3.5" />
          <span>Spesial Belanja Pertama</span>
        </span>

        <div className="py-2 space-y-1">
          <p className="font-display text-lg font-black tracking-wide text-amber-200">
            DISKON DAHSYAT
          </p>
          <p className="font-display text-6xl font-black text-amber-300 drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)]">
            100%
          </p>
          <p className="text-xs font-semibold text-white/90">
            Bonus 14.500 Poin · Ongkir Rp0 Se-Indonesia
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playCoinChime();
            onClaim();
            onClose();
          }}
          className="w-full min-h-[46px] rounded-full bg-slate-950 text-xs font-extrabold tracking-wide text-amber-300 border border-amber-300/60 shadow-xl hover:bg-slate-900 transition"
        >
          PAKAI SEKARANG
        </button>
      </div>
    </div>
  );
};

/* ── 3. PDF 1 Ref 7: GENVARMART Buyer Account, VIP & Wallet Page ── */
export const MartAccountModal: React.FC<{
  isOpen: boolean;
  user: UserProfile;
  balance: number;
  onClose: () => void;
  onOpenSettings: () => void;
  onOpenCart: () => void;
  onOpenLinkModal: () => void;
  onOpenToast: (msg: string) => void;
}> = ({ isOpen, user, balance, onClose, onOpenSettings, onOpenCart, onOpenLinkModal, onOpenToast }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex flex-col bg-slate-100 text-slate-900"
      role="dialog"
      aria-modal="true"
      aria-label="Akun Pembeli GENVARMART"
    >
      {/* Top Emerald-Crimson Header */}
      <header className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-rose-700 px-4 pt-3 pb-5 text-white shrink-0 space-y-3">
        <div className="flex items-center justify-between">
          <button type="button" onClick={onClose} aria-label="Kembali">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2">
            <button type="button" onClick={onOpenSettings} aria-label="Pengaturan Akun Toko" className="p-1.5 rounded-full hover:bg-white/15">
              <SlidersHorizontal className="h-4.5 w-4.5 h-[18px] w-[18px]" />
            </button>
            <button type="button" onClick={onOpenCart} aria-label="Buka Keranjang" className="p-1.5 rounded-full hover:bg-white/15">
              <ShoppingCart className="h-4.5 w-4.5 h-[18px] w-[18px]" />
            </button>
            <button type="button" onClick={onOpenLinkModal} aria-label="Hubungkan Chat" className="p-1.5 rounded-full hover:bg-white/15">
              <MessageCircle className="h-4.5 w-4.5 h-[18px] w-[18px]" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-emerald-800 font-display text-lg font-black shadow">
            {user.name.slice(0, 1).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-sm font-extrabold">{user.handle.replace(/^@/, '')}</span>
              <span className="rounded-full bg-white/25 px-2 py-0.5 text-[9px] font-bold">Classic</span>
            </div>
            <p className="text-[11px] text-emerald-100">
              {user.following} Mengikuti · {formatCompactNumber(user.followers)} Pengikut
            </p>
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3 pb-10">
        {/* VIP Gold Strip */}
        <button
          type="button"
          onClick={() => onOpenToast('GENVARMART VIP aktif: Extra Diskon 20% setiap hari!')}
          className="flex w-full items-center justify-between rounded-2xl bg-gradient-to-r from-amber-100 via-yellow-200 to-amber-100 border border-amber-300 px-4 py-3 text-left shadow-xs"
        >
          <div className="flex items-center gap-2">
            <Crown className="h-5 w-5 text-amber-700" />
            <span className="font-display text-xs font-black text-amber-950">
              VIP · Dapatkan Extra Diskon 20% Setiap Hari
            </span>
          </div>
          <ChevronRight className="h-4 w-4 text-amber-800" />
        </button>

        {/* Verify card */}
        <div className="flex items-center justify-between rounded-2xl bg-white p-3.5 shadow-xs">
          <div>
            <p className="text-xs font-bold text-slate-900">Verifikasi Akun GENVARMART Sekarang</p>
            <p className="text-[11px] text-slate-500">Dapatkan Diskon 100% s.d. 30RB</p>
          </div>
          <button
            type="button"
            onClick={() => onOpenToast('Akun Anda sudah terverifikasi.')}
            className="rounded-full bg-rose-600 px-3 py-1.5 text-[11px] font-bold text-white"
          >
            Verifikasi
          </button>
        </div>

        {/* Hadiah Pengguna Baru Countdown */}
        <section className="rounded-2xl bg-white p-3.5 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-extrabold text-amber-700">Hadiah Pengguna Baru</h3>
            <span className="rounded bg-slate-950 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300">
              03 : 27 : 15
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-2.5">
              <p className="text-xs font-extrabold text-rose-700">Diskon 90%</p>
              <p className="text-[10px] text-slate-500">Min. Blj Rp10RB</p>
            </div>
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-2.5">
              <p className="text-xs font-extrabold text-emerald-700">Gratis Ongkir</p>
              <p className="text-[10px] text-slate-500">Min. Blj Rp0</p>
            </div>
          </div>
        </section>

        {/* Dompet Saya */}
        <section className="rounded-2xl bg-white p-3.5 shadow-xs space-y-3">
          <h3 className="text-xs font-extrabold text-slate-900">Dompet Saya</h3>
          <div className="grid grid-cols-4 gap-2 text-center">
            {[
              { label: 'GENVAR Pay', sub: 'Aktif', icon: Wallet, color: '#059669' },
              { label: 'Koin Emas', sub: formatCompactNumber(balance), icon: Coins, color: '#d97706' },
              { label: 'Voucher Saya', sub: '50+ Voucher', icon: Ticket, color: '#e11d48' },
              { label: 'Saldo Kaget', sub: 'Klaim', icon: Gift, color: '#2563eb' },
            ].map((w) => {
              const Icon = w.icon;
              return (
                <button key={w.label} type="button" onClick={() => onOpenToast(`${w.label}: ${w.sub}`)} className="flex flex-col items-center gap-1">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl text-white" style={{ backgroundColor: w.color }}>
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="text-[10px] font-bold text-slate-800">{w.label}</span>
                  <span className="text-[9px] text-slate-500">{w.sub}</span>
                </button>
              );
            })}
          </div>
          <div className="flex items-center justify-between rounded-xl bg-rose-50 px-3 py-2.5 border border-rose-200">
            <div>
              <p className="text-xs font-extrabold text-rose-800">Klaim Saldo Kaget</p>
              <p className="text-[10px] text-rose-600">Bonus eksklusif GENVAR Pay hari ini</p>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playCoinChime();
                onOpenToast('Saldo Kaget berhasil diklaim!');
              }}
              className="rounded-full bg-rose-600 px-3.5 py-1.5 text-[11px] font-bold text-white"
            >
              Klaim
            </button>
          </div>
        </section>

        {/* Keuangan */}
        <section className="rounded-2xl bg-white p-3.5 shadow-xs space-y-2.5">
          <h3 className="text-xs font-extrabold text-slate-900">Keuangan</h3>
          <div className="grid grid-cols-2 gap-2.5 text-left">
            {[
              { title: 'GENVAR PayLater', desc: 'Cicilan 0% + Diskon 50RB', icon: CreditCard, color: '#ea580c' },
              { title: 'GENVAR Pinjam', desc: 'Gratis Admin + 25RB Koin', icon: Wallet, color: '#e11d48' },
              { title: 'Bank Digital', desc: 'Gratis Transfer Antar Bank', icon: Building2, color: '#0284c7' },
              { title: 'Asuransi', desc: 'Perlindungan s.d. Rp1JT', icon: Shield, color: '#059669' },
            ].map((fin) => {
              const Icon = fin.icon;
              return (
                <button
                  key={fin.title}
                  type="button"
                  onClick={() => onOpenToast(`Membuka ${fin.title}.`)}
                  className="rounded-xl border border-slate-100 bg-slate-50 p-2.5 space-y-1 hover:bg-emerald-50/40"
                >
                  <Icon className="h-4 w-4" style={{ color: fin.color }} />
                  <p className="text-xs font-bold text-slate-900">{fin.title}</p>
                  <p className="text-[10px] text-slate-500">{fin.desc}</p>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};

/* ── 4. PDF 1 Ref 8: Pengaturan Akun GENVARMART ── */
export const MartSettingsModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onOpenToast: (msg: string) => void;
}> = ({ isOpen, onClose, onOpenToast }) => {
  if (!isOpen) return null;

  const sections = [
    {
      title: 'Akun Saya',
      rows: ['Keamanan & Akun', 'Alamat Saya', 'Kartu / Rekening Bank'],
    },
    {
      title: 'Pengaturan',
      rows: ['Pengaturan Chat', 'Pengaturan Pesanan', 'Pengaturan Notifikasi', 'Pengaturan Privasi', 'Pengguna Diblokir', 'Bahasa / Language: Bahasa Indonesia'],
    },
    {
      title: 'Bantuan',
      rows: ['Pusat Bantuan'],
    },
  ];

  return (
    <div
      className="fixed inset-0 z-[65] flex flex-col bg-slate-100 text-slate-900"
      role="dialog"
      aria-modal="true"
      aria-label="Pengaturan Akun Toko"
    >
      <header className="flex items-center justify-between bg-white border-b border-slate-200 px-4 py-3 shrink-0">
        <div className="flex items-center gap-3">
          <button type="button" onClick={onClose} aria-label="Kembali">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h2 className="font-display text-sm sm:text-base font-extrabold">Pengaturan Akun</h2>
        </div>
        <MessageCircle className="h-5 w-5 text-slate-600" />
      </header>

      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3 pb-24">
        {sections.map((sec) => (
          <section key={sec.title} className="rounded-2xl bg-white shadow-xs overflow-hidden">
            <p className="px-4 pt-3 pb-1 text-[11px] font-bold text-slate-400">{sec.title}</p>
            <div className="divide-y divide-slate-100">
              {sec.rows.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => onOpenToast(`Membuka ${r}.`)}
                  className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <span>{r}</span>
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="fixed inset-x-0 bottom-0 bg-white border-t border-slate-200 px-6 py-2.5 flex items-center justify-around">
        {[
          { label: 'Setelan Cepat', icon: SlidersHorizontal, color: '#0ea5e9' },
          { label: 'Notifikasi', icon: Bell, color: '#e11d48' },
          { label: 'Screenshot', icon: Camera, color: '#1e3a8a' },
        ].map((q) => {
          const Icon = q.icon;
          return (
            <button key={q.label} type="button" onClick={() => onOpenToast(`${q.label} aktif.`)} className="flex flex-col items-center gap-1">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl text-white" style={{ backgroundColor: q.color }}>
                <Icon className="h-4 w-4" />
              </span>
              <span className="text-[9px] font-bold text-slate-600">{q.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* ── 5. PDF 1 Refs 9 & 10: Keranjang Saya with Memuat & Kamu Mungkin Juga Suka Grid ── */
export const MartCartModal: React.FC<{
  isOpen: boolean;
  cart: CartItem[];
  products: ProductItem[];
  balance: number;
  currency?: CurrencyCode;
  onClose: () => void;
  onAddToCart: (p: ProductItem) => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onCheckout: (method: string, total: number) => boolean;
  onOpenToast: (msg: string) => void;
}> = ({
  isOpen,
  cart,
  products,
  balance,
  currency = 'IDR',
  onClose,
  onAddToCart,
  onUpdateQty,
  onCheckout,
  onOpenToast,
}) => {
  const [loading, setLoading] = useState(true);
  const [payMethod, setPayMethod] = useState('saldo');
  const [shippingTier, setShippingTier] = useState<'reguler' | 'ekspres' | 'internasional'>('reguler');

  useEffect(() => {
    if (!isOpen) return;
    setLoading(true);
    const t = window.setTimeout(() => setLoading(false), 450);
    return () => clearTimeout(t);
  }, [isOpen]);

  if (!isOpen) return null;

  const totals = computeCartTotals(cart);
  const shippingCost =
    cart.length === 0 ? 0 : shippingTier === 'reguler' ? 0 : shippingTier === 'ekspres' ? 25000 : 120000;
  const ppnTax = Math.round(totals.subtotal * 0.11);
  const importDuty = shippingTier === 'internasional' ? Math.round(totals.subtotal * 0.05) : 0;
  const effectiveShippingDiscount = Math.min(shippingCost, totals.shippingDiscount);
  const grandTotal = totals.subtotal + Math.max(0, shippingCost - effectiveShippingDiscount) + ppnTax + importDuty;

  const sandboxPayOptions = [
    { id: 'saldo', label: `Saldo Koin (${formatCompactNumber(balance)})` },
    { id: 'qris', label: 'QRIS' },
    { id: 'va', label: 'Virtual Account' },
    { id: 'bank', label: 'Transfer Bank' },
    { id: 'card', label: 'Kartu Debit/Kredit' },
    { id: 'ewallet', label: 'Dompet Digital' },
    { id: 'intl', label: 'Pembayaran Internasional' },
  ];

  return (
    <div
      className="fixed inset-0 z-[60] flex flex-col bg-slate-100 text-slate-900"
      role="dialog"
      aria-modal="true"
      aria-label="Keranjang Saya GENVARMART"
    >
      <header className="flex items-center justify-between bg-white border-b border-slate-200 px-4 py-3 shrink-0">
        <div className="flex items-center gap-3">
          <button type="button" onClick={onClose} aria-label="Kembali">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h2 className="font-display text-sm sm:text-base font-extrabold">
            Keranjang Saya ({totals.itemCount})
          </h2>
        </div>
        <div className="flex items-center gap-3 text-xs font-bold text-slate-700">
          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800 border border-emerald-200">
            {currency}
          </span>
          <button type="button" onClick={() => onOpenToast('Mode ubah keranjang aktif.')}>
            Ubah
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-4 pb-28">
        {/* Smart Escrow & Buyer Protection Shield */}
        <div className="flex items-start gap-2.5 rounded-2xl bg-gradient-to-r from-emerald-800 to-teal-700 p-3 text-white shadow-xs">
          <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-300 mt-0.5" />
          <div className="min-w-0">
            <p className="text-xs font-extrabold">Smart Escrow &amp; Proteksi Pembeli Aktif</p>
            <p className="text-[10px] text-emerald-100 leading-snug">
              Dana ditahan aman hingga barang diterima sesuai pesanan. Garansi pengembalian dana penuh jika terjadi kendala.
            </p>
          </div>
        </div>

        {cart.length === 0 ? (
          <div className="rounded-2xl bg-white p-8 text-center shadow-xs space-y-2.5">
            <ShoppingCart className="mx-auto h-10 w-10 text-emerald-700/70" />
            <p className="text-sm font-extrabold text-slate-900">Wah, keranjang belanjamu masih kosong</p>
            <p className="text-xs text-slate-500">Yuk, telusuri promo menarik dari GENVARMART!</p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 rounded-full border border-emerald-700 px-5 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-50"
            >
              Belanja Sekarang
            </button>
          </div>
        ) : (
          <div className="rounded-2xl bg-white p-3.5 shadow-xs space-y-3.5">
            {cart.map((item) => (
              <div key={item.product.id} className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-slate-900">{item.product.title}</p>
                  <p className="text-xs font-extrabold text-rose-600 font-mono">
                    {formatConvertedPrice(item.product.price, currency)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onUpdateQty(item.product.id, -1)}
                    aria-label="Kurangi jumlah"
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100"
                  >
                    {item.qty === 1 ? <Trash2 className="h-3.5 w-3.5 text-rose-600" /> : <Minus className="h-3.5 w-3.5" />}
                  </button>
                  <span className="w-5 text-center text-xs font-bold tabular-nums">{item.qty}</span>
                  <button
                    type="button"
                    onClick={() => onUpdateQty(item.product.id, 1)}
                    aria-label="Tambah jumlah"
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-700 text-white"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}

            {/* Global Shipping Tier */}
            <div className="space-y-1.5 pt-1 border-t border-slate-100">
              <p className="text-[11px] font-extrabold text-slate-700 flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5 text-emerald-700" />
                <span>Pengiriman Global &amp; Domestik</span>
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'reguler', label: 'Reguler', sub: 'Gratis (Rp0)' },
                    { id: 'ekspres', label: 'Ekspres', sub: formatConvertedPrice(25000, currency) },
                    { id: 'internasional', label: 'Internasional', sub: formatConvertedPrice(120000, currency) },
                  ] as const
                ).map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setShippingTier(tier.id)}
                    className={`rounded-xl border px-2 py-2 text-center transition ${
                      shippingTier === tier.id
                        ? 'border-emerald-700 bg-emerald-50 text-emerald-900'
                        : 'border-slate-200 bg-slate-50 text-slate-600'
                    }`}
                  >
                    <p className="text-[10px] font-extrabold">{tier.label}</p>
                    <p className="text-[9px] font-mono text-slate-500 truncate">{tier.sub}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Duty, PPN 11% & Conversion Breakdown */}
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 space-y-1 text-[11px]">
              <div className="flex justify-between">
                <span className="text-slate-600">Subtotal Produk</span>
                <span className="font-mono font-bold text-slate-900">
                  {formatConvertedPrice(totals.subtotal, currency)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Ongkir ({shippingTier})</span>
                <span className="font-mono font-bold text-emerald-700">
                  {shippingCost === 0 ? 'Gratis' : formatConvertedPrice(shippingCost, currency)}
                </span>
              </div>
              {effectiveShippingDiscount > 0 && (
                <div className="flex justify-between">
                  <span className="text-emerald-700 font-semibold">Diskon Ongkir Otomatis</span>
                  <span className="font-mono font-bold text-emerald-700">
                    -{formatConvertedPrice(effectiveShippingDiscount, currency)}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-600">Estimasi Pajak / PPN (11%)</span>
                <span className="font-mono font-bold text-slate-900">
                  {formatConvertedPrice(ppnTax, currency)}
                </span>
              </div>
              {importDuty > 0 && (
                <div className="flex justify-between">
                  <span className="text-slate-600">Bea Cukai Impor (5%)</span>
                  <span className="font-mono font-bold text-slate-900">
                    {formatConvertedPrice(importDuty, currency)}
                  </span>
                </div>
              )}
              <div className="flex justify-between pt-1.5 border-t border-slate-200 text-xs font-black">
                <span>Total Bayar ({currency})</span>
                <span className="font-mono text-rose-600">
                  {formatConvertedPrice(grandTotal, currency)}
                </span>
              </div>
            </div>

            {/* Sandbox Payment Selector */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-extrabold text-slate-700">Metode Pembayaran</p>
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[9px] font-bold text-amber-900">
                  Mode Sandbox
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {sandboxPayOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPayMethod(opt.id)}
                    className={`rounded-full px-3 py-1 text-[10px] font-bold border transition ${
                      payMethod === opt.id
                        ? 'border-emerald-700 bg-emerald-50 text-emerald-800'
                        : 'border-slate-200 text-slate-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  const checkoutTotal = payMethod === 'saldo' ? totals.subtotal : grandTotal;
                  const ok = onCheckout(payMethod, checkoutTotal);
                  if (ok) {
                    const tracking = `GN-${Date.now().toString().slice(-6)}`;
                    onOpenToast(`Pesanan aman dengan Smart Escrow! Resi: ${tracking}`);
                    onClose();
                  }
                }}
                className="w-full min-h-[44px] rounded-full bg-rose-600 text-xs font-extrabold text-white hover:bg-rose-500 shadow"
              >
                Bayar Aman (Escrow) · {formatConvertedPrice(grandTotal, currency)}
              </button>
            </div>
          </div>
        )}

        {/* Loading indicator (Ref 9) */}
        {loading && (
          <div className="flex items-center justify-center gap-2 py-2 text-xs font-bold text-emerald-700">
            <RefreshCw className="h-3.5 w-3.5 animate-spin" />
            <span>Memuat rekomendasi produk...</span>
          </div>
        )}

        {/* Kamu Mungkin Juga Suka (Ref 10) */}
        <section className="space-y-2.5">
          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-300" />
            <h3 className="text-xs font-extrabold text-slate-700">Kamu Mungkin Juga Suka</h3>
            <div className="h-px flex-1 bg-slate-300" />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {products.slice(0, 4).map((p) => {
              const disc = p.originalPrice > p.price ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100) : 46;
              return (
                <article key={p.id} className="overflow-hidden rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col">
                  <div
                    className="relative aspect-square p-2.5 flex flex-col justify-between"
                    style={{ background: `linear-gradient(145deg, ${p.gradient[0]}, ${p.gradient[1]})` }}
                  >
                    <span className="self-end rounded bg-rose-600 px-1.5 py-0.5 text-[9px] font-black text-white">
                      -{disc}%
                    </span>
                    <span className="w-fit rounded bg-amber-400 px-1.5 py-0.5 text-[9px] font-black text-slate-950">
                      PROMO XTRA
                    </span>
                  </div>
                  <div className="p-2.5 space-y-1 flex-1 flex flex-col">
                    <p className="line-clamp-2 text-[11px] font-bold text-slate-900 leading-snug">
                      {p.title}
                    </p>
                    <p className="text-xs font-black text-rose-600 font-mono">
                      {formatConvertedPrice(p.price, currency)}
                    </p>
                    <div className="flex items-center gap-1 text-[9px] text-slate-500">
                      <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
                      <span>{p.rating} · {formatCompactNumber(p.sold)} terjual</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onAddToCart(p);
                        onOpenToast(`"${p.title}" ditambahkan ke keranjang!`);
                      }}
                      className="mt-auto rounded-lg bg-emerald-700 py-1.5 text-[10px] font-bold text-white hover:bg-emerald-600"
                    >
                      + Keranjang
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};

/* ── 6. PDF 2 Ref 9: Hubungkan Akun GENVAR Chat dengan GENVARMART Consent Modal ── */
export const ChatMartLinkModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}> = ({ isOpen, onClose, onConfirm }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Hubungkan Akun GENVAR Chat dengan GENVARMART"
    >
      <div className="relative w-full max-w-sm rounded-3xl bg-white p-6 text-slate-900 shadow-2xl space-y-5">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup persetujuan akun"
          className="absolute right-4 top-4 text-slate-400 hover:text-slate-700"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Connected App Icons */}
        <div className="flex items-center justify-center gap-3 pt-2">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-700 text-white shadow">
            <MessageCircle className="h-6 w-6" />
          </span>
          <Link2 className="h-5 w-5 text-slate-400" />
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-600 text-white shadow">
            <ShoppingBag className="h-6 w-6" />
          </span>
        </div>

        <div className="text-center space-y-1">
          <h3 className="font-display text-base font-extrabold text-slate-950">
            Hubungkan Akun GENVAR Chat dengan GENVARMART
          </h3>
          <p className="text-xs text-slate-500">
            Nikmati pengalaman belanja &amp; obrolan penjual yang lebih terintegrasi.
          </p>
        </div>

        <div className="space-y-3 text-xs">
          {[
            {
              title: 'Pembuatan Akun',
              desc: 'Menyetujui Ketentuan Layanan dan Kebijakan Privasi resmi PT GENVAR WORD.',
              icon: UserCheck,
            },
            {
              title: 'Data dari GENVAR Chat ke GENVARMART',
              desc: 'Berbagi profil dasar untuk mempercepat komunikasi dengan penjual terpercaya.',
              icon: MessageCircle,
            },
            {
              title: 'Data dari GENVARMART ke GENVAR Chat',
              desc: 'Menerima notifikasi status pesanan & promo eksklusif langsung di kotak masuk.',
              icon: ShoppingBag,
            },
          ].map((pt) => {
            const Icon = pt.icon;
            return (
              <div key={pt.title} className="flex items-start gap-2.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                  <Icon className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-bold text-slate-900">{pt.title}</p>
                  <p className="text-[11px] text-slate-500 leading-snug">{pt.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onConfirm();
            onClose();
          }}
          className="w-full min-h-[46px] rounded-full bg-gradient-to-r from-emerald-700 to-sky-600 text-xs font-extrabold text-white shadow-lg hover:brightness-110 transition"
        >
          Lanjutkan
        </button>
      </div>
    </div>
  );
};
