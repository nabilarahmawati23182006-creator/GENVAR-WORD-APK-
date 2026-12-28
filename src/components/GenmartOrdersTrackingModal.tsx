import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bike,
  Car,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Filter,
  MapPin,
  Navigation,
  Package,
  ShieldCheck,
  Star,
  Ticket,
  Truck,
  X,
} from 'lucide-react';
import {
  COURIER_VEHICLES,
  DEFAULT_FILTER_PREFS,
  FILTER_LOCATIONS,
  FILTER_PROMO_TAGS,
  FILTER_SHIPPING_OPTIONS,
  TRACKING_15_STAGES,
  computeGenmartCheckout,
  formatRp,
  resolvePaymentState,
  type CourierVehicleType,
  type GenmartFilterPrefs,
  type GenmartOrderItem,
  type GenmartOrderRecord,
  type GenmartVoucher,
} from '../data/genmartUltimateData';
import type { UserProfile } from '../types';

/* ── 1. LAYAR 21: PANEL FILTER PENCARIAN LENGKAP ── */
export const GenmartFilterSheetModal: React.FC<{
  isOpen: boolean;
  prefs: GenmartFilterPrefs;
  onClose: () => void;
  onApply: (prefs: GenmartFilterPrefs) => void;
}> = ({ isOpen, prefs, onClose, onApply }) => {
  const [draft, setDraft] = useState<GenmartFilterPrefs>(prefs);
  if (!isOpen) return null;

  const togglePromo = (tag: string) => {
    setDraft((prev) => ({
      ...prev,
      promos: prev.promos.includes(tag) ? prev.promos.filter((t) => t !== tag) : [...prev.promos, tag],
    }));
  };

  return (
    <div className="fixed inset-0 z-[60] flex flex-col justify-end sm:justify-center sm:items-center bg-black/60 backdrop-blur-[1px]" role="dialog" aria-modal="true" aria-label="Pilih Preferensi Filter Produk">
      <div className="flex max-h-[88dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl bg-white text-slate-900 shadow-2xl">
        <header className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-emerald-700" />
            <h2 className="font-display text-sm font-extrabold">Pilih Preferensi</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Tutup filter">
            <X className="h-5 w-5 text-slate-500" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
          <div className="space-y-2">
            <p className="font-extrabold text-slate-800">Asal Produk</p>
            <div className="flex flex-wrap gap-2">
              {(['semua', 'lokal', 'impor'] as const).map((o) => (
                <button key={o} type="button" onClick={() => setDraft({ ...draft, origin: o })} className={`rounded-xl border px-3 py-1.5 font-bold capitalize ${draft.origin === o ? 'border-emerald-700 bg-emerald-700 text-white' : 'border-slate-200 bg-slate-50 text-slate-700'}`}>
                  {o === 'semua' ? 'Semua' : o === 'lokal' ? 'Lokal (Indonesia)' : 'Impor'}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="font-extrabold text-slate-800">Lokasi Pengiriman</p>
            <div className="flex flex-wrap gap-1.5">
              {FILTER_LOCATIONS.map((loc) => (
                <button key={loc} type="button" onClick={() => setDraft({ ...draft, location: loc })} className={`rounded-xl border px-2.5 py-1.5 font-semibold ${draft.location === loc ? 'border-emerald-700 bg-emerald-50 text-emerald-900' : 'border-slate-200 text-slate-700'}`}>
                  {loc}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="font-extrabold text-slate-800">Metode Pembayaran</p>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'semua', label: 'Semua' },
                { id: 'cod', label: 'COD' },
                { id: 'saldo', label: 'Saldo GN' },
                { id: 'cicilan', label: 'Cicilan' },
              ].map((m) => (
                <button key={m.id} type="button" onClick={() => setDraft({ ...draft, payment: m.id as GenmartFilterPrefs['payment'] })} className={`rounded-xl border px-3 py-1.5 font-bold ${draft.payment === m.id ? 'border-emerald-700 bg-emerald-50 text-emerald-900' : 'border-slate-200 text-slate-700'}`}>
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="font-extrabold text-slate-800">Penilaian Bintang</p>
            <div className="flex flex-wrap gap-1.5">
              {[0, 5, 4, 3, 2, 1].map((r) => (
                <button key={r} type="button" onClick={() => setDraft({ ...draft, minRating: r })} className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 font-bold ${draft.minRating === r ? 'border-emerald-700 bg-emerald-50 text-emerald-900' : 'border-slate-200 text-slate-700'}`}>
                  {r === 0 ? 'Semua' : (<><Star className="h-3 w-3 fill-amber-400 text-amber-400" /> {r}★+</>)}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="font-extrabold text-slate-800">Opsi Pengiriman</p>
            <div className="flex flex-wrap gap-1.5">
              {FILTER_SHIPPING_OPTIONS.map((opt) => (
                <button key={opt} type="button" onClick={() => setDraft({ ...draft, shipping: opt })} className={`rounded-xl border px-2.5 py-1.5 font-semibold ${draft.shipping === opt ? 'border-emerald-700 bg-emerald-50 text-emerald-900' : 'border-slate-200 text-slate-700'}`}>
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="font-extrabold text-slate-800">Program Promo</p>
            <div className="flex flex-wrap gap-1.5">
              {FILTER_PROMO_TAGS.map((tag) => (
                <button key={tag} type="button" onClick={() => togglePromo(tag)} className={`rounded-xl border px-2.5 py-1.5 font-semibold ${draft.promos.includes(tag) ? 'border-emerald-700 bg-emerald-700 text-white' : 'border-slate-200 text-slate-700'}`}>
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>

        <footer className="flex gap-2.5 border-t border-slate-100 p-4">
          <button type="button" onClick={() => setDraft(DEFAULT_FILTER_PREFS)} className="flex-1 min-h-[44px] rounded-xl border border-slate-300 text-xs font-bold text-slate-700">
            Atur Ulang
          </button>
          <button type="button" onClick={() => { onApply(draft); onClose(); }} className="flex-1 min-h-[44px] rounded-xl bg-emerald-700 text-xs font-extrabold text-white hover:bg-emerald-600">
            Terapkan
          </button>
        </footer>
      </div>
    </div>
  );
};

/* ── 2. LAYAR 10, 19, 20, 22: CHECKOUT TRANSPARAN + DROPSHIPPER + RETENSI + KONFIRMASI ── */
const SHIPPING_RATES = [
  { id: 'hemat', label: 'Hemat Kargo (3–5 hari)', fee: 9000, service: 'GEN-Kargo' },
  { id: 'reguler', label: 'Reguler (2–4 hari)', fee: 15000, service: 'GEN-Express' },
  { id: 'instan', label: 'Instan / Same Day', fee: 25000, service: 'GEN-Instant' },
  { id: 'ambil', label: 'Ambil di Tempat', fee: 0, service: 'Pickup Toko' },
];

const PAYMENT_OPTIONS = [
  { id: 'COD', label: 'COD (Bayar di Tempat)', external: false, note: 'Terkonfirmasi saat kurir tiba.' },
  { id: 'Saldo Koin GN', label: 'Saldo Koin GN', external: false, note: 'Dipotong dari saldo lokal aplikasi.' },
  { id: 'Transfer Bank', label: 'Transfer Bank / Virtual Account', external: true, note: 'Belum Terhubung (gateway bank).' },
  { id: 'E-Wallet', label: 'Dompet Digital (QRIS/E-Wallet)', external: true, note: 'Belum Terhubung (penyedia pembayaran).' },
  { id: 'PayLater', label: 'GENMAR PayLater', external: true, note: 'Belum Terhubung (mitra pembiayaan).' },
];

export const GenmartCheckoutFullModal: React.FC<{
  isOpen: boolean;
  items: GenmartOrderItem[];
  vouchers: GenmartVoucher[];
  balance: number;
  user: UserProfile;
  savedAddress: string;
  onUpdateAddress: (addr: string) => void;
  onClose: () => void;
  onOrderCreated: (order: GenmartOrderRecord) => void;
  onOpenMyOrders: () => void;
  onOpenToast: (msg: string) => void;
}> = ({
  isOpen,
  items,
  vouchers,
  balance,
  user,
  savedAddress,
  onUpdateAddress,
  onClose,
  onOrderCreated,
  onOpenMyOrders,
  onOpenToast,
}) => {
  const [editingAddr, setEditingAddr] = useState(false);
  const [addrInput, setAddrInput] = useState(savedAddress);
  const [shippingId, setShippingId] = useState('reguler');
  const [protectionEnabled, setProtectionEnabled] = useState(true);
  const [selectedVoucherId, setSelectedVoucherId] = useState<string>(
    vouchers.find((v) => v.claimed)?.id || ''
  );
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [buyerNote, setBuyerNote] = useState('');
  const [isDropshipper, setIsDropshipper] = useState(false);
  const [dropshipName, setDropshipName] = useState('');
  const [dropshipPhone, setDropshipPhone] = useState('');
  const [confirmExitOpen, setConfirmExitOpen] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<GenmartOrderRecord | null>(null);

  if (!isOpen) return null;

  const subtotal = items.reduce((s, i) => s + i.unitPrice * i.qty, 0);
  const shipping = SHIPPING_RATES.find((r) => r.id === shippingId) || SHIPPING_RATES[1];
  const activeVoucher = vouchers.find((v) => v.id === selectedVoucherId) || null;
  const calc = computeGenmartCheckout({
    subtotal,
    protectionEnabled,
    shippingFee: shipping.fee,
    voucher: activeVoucher,
    promoDiscount: 0,
  });

  const handleBack = () => {
    if (createdOrder) {
      setCreatedOrder(null);
      onClose();
      return;
    }
    if (activeVoucher) {
      setConfirmExitOpen(true);
    } else {
      onClose();
    }
  };

  const submitOrder = () => {
    if (items.length === 0) return;
    if (paymentMethod === 'Saldo Koin GN' && calc.total > balance) {
      onOpenToast('Saldo Koin GN tidak mencukupi. Pilih metode COD atau lainnya.');
      return;
    }
    if (isDropshipper && (!dropshipName.trim() || !dropshipPhone.trim())) {
      onOpenToast('Lengkapi Nama dan Nomor HP Pengirim untuk opsi Dropshipper.');
      return;
    }

    const paymentState = resolvePaymentState(paymentMethod);
    const nowLabel = new Date().toLocaleString('id-ID', {
      day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
    });
    const order: GenmartOrderRecord = {
      id: `GM-${Date.now().toString().slice(-8)}`,
      resi: `GNX${Math.floor(100000000 + Math.random() * 899999999)}`,
      createdAt: nowLabel,
      items,
      recipientName: user.name,
      recipientPhone: 'Tersimpan lokal (terlindungi)',
      shippingAddress: savedAddress,
      shippingOption: shipping.label,
      shippingFee: calc.shippingFee,
      protectionEnabled,
      protectionFee: calc.protectionFee,
      voucherCode: activeVoucher?.code,
      voucherDiscount: calc.voucherDiscount + calc.shippingDiscount,
      promoDiscount: calc.promoDiscount,
      subtotal: calc.subtotal,
      total: calc.total,
      paymentMethod,
      paymentState,
      buyerNote: buyerNote.trim(),
      isDropshipper,
      dropshipName: isDropshipper ? dropshipName.trim() : undefined,
      dropshipPhone: isDropshipper ? dropshipPhone.trim() : undefined,
      status:
        paymentState === 'MENUNGGU_PEMBAYARAN'
          ? 'Menunggu Pembayaran'
          : 'Pesanan Baru',
      trackingStepIndex: 0,
      courierName: 'Armada Ekspedisi GENMAR',
      courierService: shipping.service,
      vehicleType: shipping.id === 'hemat' ? 'Truk Kecil' : 'Motor',
      packagingCompletedSteps: [],
      statusLogs: [
        {
          time: nowLabel,
          label:
            paymentState === 'MENUNGGU_PEMBAYARAN'
              ? 'Pesanan dibuat (Menunggu Pembayaran)'
              : paymentState === 'COD_DIKONFIRMASI'
                ? 'Pesanan dibuat (COD Dikonfirmasi)'
                : 'Pesanan dibuat (Terbayar via Saldo Lokal)',
          note: `Metode: ${paymentMethod}. Resi: menunggu penjemputan.`,
        },
      ],
    };
    onOrderCreated(order);
    setCreatedOrder(order);
  };

  /* ── LAYAR 22: KONFIRMASI PESANAN DIBUAT ── */
  if (createdOrder) {
    const isPending = createdOrder.paymentState === 'MENUNGGU_PEMBAYARAN';
    return (
      <div className="fixed inset-0 z-[70] flex flex-col bg-slate-50 text-slate-900" role="dialog" aria-modal="true" aria-label="Konfirmasi Pesanan">
        <header className="bg-emerald-700 px-5 pt-6 pb-8 text-white text-center space-y-2">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/20">
            {isPending ? <Clock className="h-7 w-7" /> : <CheckCircle2 className="h-7 w-7" />}
          </div>
          <h2 className="font-display text-xl font-extrabold">
            {isPending
              ? 'Menunggu Pembayaran'
              : createdOrder.paymentState === 'COD_DIKONFIRMASI'
                ? 'Pesanan COD Dikonfirmasi'
                : 'Pembayaran Terkonfirmasi (Lokal)'}
          </h2>
          <p className="text-xs text-emerald-100 max-w-md mx-auto">
            {isPending
              ? 'Pesanan telah dibuat. Gateway pembayaran eksternal belum terhubung, jadi jangan menganggap tagihan sudah lunas.'
              : 'Pesanan tersimpan di Riwayat Pesanan Saya pada perangkat ini.'}
          </p>
        </header>
        <div className="flex-1 overflow-y-auto p-4 mx-auto w-full max-w-lg space-y-3 -mt-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-2 text-xs">
            <div className="flex justify-between"><span className="text-slate-500">No. Pesanan</span><span className="font-mono font-bold">{createdOrder.id}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">No. Resi</span><span className="font-mono font-bold">{createdOrder.resi}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Metode</span><span className="font-bold">{createdOrder.paymentMethod}</span></div>
            <div className="flex justify-between border-t border-slate-100 pt-2"><span className="font-bold">Total</span><span className="font-mono text-sm font-black text-emerald-700">{formatRp(createdOrder.total)}</span></div>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <button type="button" onClick={() => { setCreatedOrder(null); onClose(); }} className="min-h-[44px] rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-800">
              Kembali ke Toko
            </button>
            <button type="button" onClick={() => { setCreatedOrder(null); onClose(); onOpenMyOrders(); }} className="min-h-[44px] rounded-xl bg-emerald-700 text-xs font-extrabold text-white hover:bg-emerald-600">
              Pesanan Saya
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[65] flex flex-col bg-slate-50 text-slate-900" role="dialog" aria-modal="true" aria-label="Checkout GENMART">
      <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-emerald-100 bg-white px-4 py-3">
        <button type="button" onClick={handleBack} aria-label="Kembali dari checkout" className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h2 className="font-display text-base font-extrabold text-slate-900">Checkout GENMART</h2>
      </header>

      <div className="flex-1 overflow-y-auto pb-28">
        <div className="mx-auto max-w-2xl p-3 sm:p-5 space-y-3">
          {/* Alamat Pengiriman */}
          <section className="rounded-2xl border border-emerald-200 bg-white p-4 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-800">
                <MapPin className="h-4 w-4" />
                <span>Alamat Pengiriman</span>
              </div>
              <button type="button" onClick={() => setEditingAddr((e) => !e)} className="text-[11px] font-bold text-emerald-700 hover:underline">
                {editingAddr ? 'Batal' : 'Ubah Alamat'}
              </button>
            </div>
            <p className="text-xs font-bold text-slate-900">{user.name}</p>
            {editingAddr ? (
              <div className="space-y-2">
                <textarea rows={2} value={addrInput} onChange={(e) => setAddrInput(e.target.value)} className="w-full rounded-xl border border-slate-300 p-2 text-xs" />
                <button type="button" onClick={() => { onUpdateAddress(addrInput.trim() || savedAddress); setEditingAddr(false); }} className="rounded-lg bg-emerald-700 px-3 py-1.5 text-[11px] font-bold text-white">
                  Simpan Alamat
                </button>
              </div>
            ) : (
              <p className="text-xs text-slate-600">{savedAddress}</p>
            )}
          </section>

          {/* Daftar Barang */}
          <section className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5">
            <h3 className="text-xs font-extrabold text-slate-900">Rincian Produk ({items.length})</h3>
            {items.map((item) => (
              <div key={`${item.productId}-${item.variationName}`} className="flex items-center gap-3 border-t border-slate-100 pt-2.5 first:border-0 first:pt-0">
                <div className="h-14 w-14 shrink-0 rounded-xl" style={{ background: `linear-gradient(135deg, ${item.gradient[0]}, ${item.gradient[1]})` }} />
                <div className="flex-1 min-w-0">
                  <p className="truncate text-xs font-bold text-slate-900">{item.title}</p>
                  <p className="text-[11px] text-slate-500">Variasi: {item.variationName} · x{item.qty}</p>
                  <p className="font-mono text-xs font-extrabold text-emerald-700">{formatRp(item.unitPrice * item.qty)}</p>
                </div>
              </div>
            ))}
            <label className="flex items-center justify-between gap-2 rounded-xl bg-emerald-50 p-2.5 text-xs cursor-pointer">
              <div className="flex items-center gap-2">
                <input type="checkbox" checked={protectionEnabled} onChange={(e) => setProtectionEnabled(e.target.checked)} className="accent-emerald-700 h-4 w-4" />
                <div>
                  <p className="font-bold text-emerald-950">Proteksi Kerusakan+</p>
                  <p className="text-[10px] text-emerald-800">Jaminan tambahan 2% (maks. Rp15.000)</p>
                </div>
              </div>
              <span className="font-mono font-bold text-emerald-800">{formatRp(calc.protectionFee)}</span>
            </label>
          </section>

          {/* Voucher & Pengiriman */}
          <section className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 text-xs">
            <div className="flex items-center gap-1.5 font-extrabold text-slate-900">
              <Ticket className="h-4 w-4 text-emerald-700" />
              <span>Voucher GENMART &amp; Gratis Ongkir</span>
            </div>
            <select value={selectedVoucherId} onChange={(e) => setSelectedVoucherId(e.target.value)} className="min-h-[40px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold">
              <option value="">Tanpa Voucher</option>
              {vouchers.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.code} — {v.title} (min. {formatRp(v.minSpend)})
                </option>
              ))}
            </select>

            <div className="space-y-1.5">
              <p className="font-extrabold text-slate-900">Opsi Pengiriman</p>
              {SHIPPING_RATES.map((r) => (
                <label key={r.id} className={`flex items-center justify-between rounded-xl border px-3 py-2 cursor-pointer ${shippingId === r.id ? 'border-emerald-700 bg-emerald-50' : 'border-slate-200'}`}>
                  <span className="flex items-center gap-2 font-semibold">
                    <input type="radio" name="ship" checked={shippingId === r.id} onChange={() => setShippingId(r.id)} className="accent-emerald-700" />
                    {r.label}
                  </span>
                  <span className="font-mono font-bold text-emerald-800">{formatRp(r.fee)}</span>
                </label>
              ))}
            </div>

            <input type="text" value={buyerNote} onChange={(e) => setBuyerNote(e.target.value)} placeholder="Pesan untuk Penjual (opsional)" className="min-h-[40px] w-full rounded-xl border border-slate-300 px-3 text-xs" />

            {/* Dropshipper Toggle (Tambahan Layar 9) */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
              <label className="flex items-center justify-between cursor-pointer">
                <span className="font-bold text-slate-900">Kirim sebagai Dropshipper</span>
                <input type="checkbox" checked={isDropshipper} onChange={(e) => setIsDropshipper(e.target.checked)} className="accent-emerald-700 h-4 w-4" />
              </label>
              {isDropshipper && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input type="text" value={dropshipName} onChange={(e) => setDropshipName(e.target.value)} placeholder="Nama Pengirim" className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-2.5 text-xs" />
                  <input type="tel" value={dropshipPhone} onChange={(e) => setDropshipPhone(e.target.value)} placeholder="No. HP Pengirim" className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-2.5 text-xs" />
                </div>
              )}
            </div>
          </section>

          {/* Metode Pembayaran */}
          <section className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2 text-xs">
            <div className="flex items-center gap-1.5 font-extrabold text-slate-900">
              <CreditCard className="h-4 w-4 text-emerald-700" />
              <span>Metode Pembayaran</span>
            </div>
            {PAYMENT_OPTIONS.map((p) => (
              <label key={p.id} className={`flex items-start justify-between gap-2 rounded-xl border p-2.5 cursor-pointer ${paymentMethod === p.id ? 'border-emerald-700 bg-emerald-50' : 'border-slate-200'}`}>
                <div className="flex items-start gap-2">
                  <input type="radio" name="pay" checked={paymentMethod === p.id} onChange={() => setPaymentMethod(p.id)} className="mt-0.5 accent-emerald-700" />
                  <div>
                    <p className="font-bold text-slate-900">{p.label}</p>
                    <p className="text-[10px] text-slate-500">{p.note}</p>
                  </div>
                </div>
                {p.external && (
                  <span className="shrink-0 rounded bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold text-amber-800">
                    Belum Terhubung
                  </span>
                )}
              </label>
            ))}
          </section>

          {/* Rincian Pembayaran */}
          <section className="rounded-2xl border border-slate-200 bg-white p-4 space-y-1.5 text-xs">
            <h3 className="font-extrabold text-slate-900 mb-1">Rincian Pembayaran</h3>
            <div className="flex justify-between"><span>Subtotal Pesanan</span><span className="font-mono">{formatRp(calc.subtotal)}</span></div>
            <div className="flex justify-between"><span>Total Proteksi</span><span className="font-mono">{formatRp(calc.protectionFee)}</span></div>
            <div className="flex justify-between"><span>Subtotal Pengiriman</span><span className="font-mono">{formatRp(calc.shippingFee)}</span></div>
            <div className="flex justify-between text-emerald-700"><span>Diskon Pengiriman</span><span className="font-mono">-{formatRp(calc.shippingDiscount)}</span></div>
            <div className="flex justify-between text-emerald-700"><span>Diskon Voucher/Promo</span><span className="font-mono">-{formatRp(calc.voucherDiscount + calc.promoDiscount)}</span></div>
            <div className="flex justify-between border-t border-slate-100 pt-2 text-sm font-black text-slate-900">
              <span>Total Pembayaran</span><span className="font-mono text-emerald-700">{formatRp(calc.total)}</span>
            </div>
          </section>
        </div>
      </div>

      <footer className="sticky bottom-0 z-10 flex items-center justify-between gap-3 border-t border-emerald-100 bg-white px-4 py-3 shadow-lg">
        <div>
          <p className="text-[11px] text-slate-500">Total Pembayaran</p>
          <p className="font-mono text-lg font-black text-emerald-700">{formatRp(calc.total)}</p>
          {calc.totalSavings > 0 && <p className="text-[10px] font-bold text-amber-700">Hemat {formatRp(calc.totalSavings)}</p>}
        </div>
        <button type="button" onClick={submitOrder} className="min-h-[46px] rounded-2xl bg-emerald-700 px-6 text-sm font-extrabold text-white hover:bg-emerald-600 shadow">
          Buat Pesanan
        </button>
      </footer>

      {/* Layar 20: Modal Konfirmasi Batalkan Checkout & Retensi Voucher */}
      {confirmExitOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true" aria-label="Konfirmasi Batalkan Checkout">
          <div className="w-full max-w-sm rounded-3xl bg-white p-5 text-center space-y-3 shadow-2xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-700">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h3 className="font-display text-base font-extrabold text-slate-900">Yakin ingin batalkan checkout?</h3>
            <p className="text-xs text-slate-600">
              Kamu akan kehilangan voucher aktif <strong>{activeVoucher?.code}</strong> ({activeVoucher?.title}) pada transaksi ini!
            </p>
            <div className="grid grid-cols-2 gap-2 pt-2">
              <button type="button" onClick={() => { setConfirmExitOpen(false); onClose(); }} className="min-h-[42px] rounded-xl border border-slate-300 text-xs font-bold text-slate-700">
                Keluar
              </button>
              <button type="button" onClick={() => setConfirmExitOpen(false)} className="min-h-[42px] rounded-xl bg-emerald-700 text-xs font-extrabold text-white">
                Lanjutkan Checkout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ── 3. LAYAR 23–30: PESANAN SAYA + DETAIL 4 TAHAP + LIVE 3D SATELLITE DELIVERY TRACKING ── */
type OrdersTab = 'bayar_kemas' | 'kirim' | 'dikirim' | 'selesai' | 'batal';

export const GenmartMyOrdersModal: React.FC<{
  isOpen: boolean;
  orders: GenmartOrderRecord[];
  onClose: () => void;
  onUpdateOrder: (orderId: string, updater: (o: GenmartOrderRecord) => GenmartOrderRecord) => void;
  onOpenChat: (seller: string, orderId: string) => void;
  onOpenToast: (msg: string) => void;
}> = ({ isOpen, orders, onClose, onUpdateOrder, onOpenChat, onOpenToast }) => {
  const [tab, setTab] = useState<OrdersTab>('bayar_kemas');
  const [query, setQuery] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [trackingOrderId, setTrackingOrderId] = useState<string | null>(null);
  const [mapMode, setMapMode] = useState<'jalan' | 'satelit' | '3d'>('3d');
  const [tipChoice, setTipChoice] = useState<number>(2000);

  if (!isOpen) return null;

  const selectedOrder = orders.find((o) => o.id === selectedOrderId) || null;
  const trackingOrder = orders.find((o) => o.id === trackingOrderId) || null;

  const copyText = (text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    onOpenToast(`Berhasil disalin: ${text}`);
  };

  /* ── LIVE 3D SATELLITE DELIVERY TRACKING VIEW (LAYAR 27–30) ── */
  if (trackingOrder) {
    const progressPct = Math.round((trackingOrder.trackingStepIndex / (TRACKING_15_STAGES.length - 1)) * 100);
    return (
      <div className="fixed inset-0 z-[70] flex flex-col bg-slate-50 text-slate-900" role="dialog" aria-modal="true" aria-label="GENMART Live 3D Delivery Tracking">
        <header className="flex items-center justify-between border-b border-emerald-100 bg-emerald-800 px-4 py-3 text-white">
          <div className="flex items-center gap-2.5">
            <button type="button" onClick={() => setTrackingOrderId(null)} aria-label="Kembali dari pelacakan" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15">
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h2 className="font-display text-sm font-extrabold">GENMART Live 3D Tracking</h2>
              <p className="text-[10px] text-emerald-200 font-mono">Resi: {trackingOrder.resi}</p>
            </div>
          </div>
          <div className="flex gap-1">
            {(['jalan', 'satelit', '3d'] as const).map((m) => (
              <button key={m} type="button" onClick={() => setMapMode(m)} className={`rounded-lg px-2 py-1 text-[10px] font-bold uppercase ${mapMode === m ? 'bg-white text-emerald-900' : 'bg-white/15 text-white'}`}>
                {m}
              </button>
            ))}
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 mx-auto w-full max-w-2xl space-y-3">
          {/* Honest GPS Status Banner */}
          <div className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-[11px] text-amber-950">
            <strong>Transparansi GPS:</strong> Peta satelit &amp; pelacakan GPS kurir eksternal berstatus <strong>Belum Terhubung</strong>. Tidak ada pergerakan kendaraan palsu yang disimulasikan; posisi mengikuti status pesanan resmi yang dicatat.
          </div>

          {/* Interactive Map Schematic Card */}
          <div className={`relative overflow-hidden rounded-3xl border border-emerald-200 p-5 text-white shadow-md ${mapMode === 'satelit' ? 'bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900' : mapMode === '3d' ? 'bg-gradient-to-br from-[#064e3b] via-[#047857] to-[#0f172a]' : 'bg-gradient-to-br from-emerald-700 to-teal-800'}`}>
            <div className="flex items-center justify-between text-[11px] font-bold text-emerald-100 mb-3">
              <span className="inline-flex items-center gap-1"><Navigation className="h-3.5 w-3.5" /> Mode: {mapMode.toUpperCase()}</span>
              <span>Armada: {trackingOrder.vehicleType}</span>
            </div>
            <div className="flex items-center justify-between gap-2 my-3">
              <div className="flex flex-col items-center gap-1"><span className="h-8 w-8 rounded-full bg-white/20 flex items-center justify-center"><Package className="h-4 w-4" /></span><span className="text-[10px]">Toko</span></div>
              <div className="flex-1 h-2 rounded-full bg-white/20 overflow-hidden"><div className="h-full bg-amber-400 transition-all" style={{ width: `${Math.max(8, progressPct)}%` }} /></div>
              <div className="flex flex-col items-center gap-1"><span className="h-8 w-8 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center">{trackingOrder.vehicleType === 'Motor' || trackingOrder.vehicleType === 'Sepeda' ? <Bike className="h-4 w-4" /> : trackingOrder.vehicleType.includes('Truk') || trackingOrder.vehicleType === 'Kargo' ? <Truck className="h-4 w-4" /> : <Car className="h-4 w-4" />}</span><span className="text-[10px]">{progressPct}%</span></div>
              <div className="flex-1 h-2 rounded-full bg-white/20" />
              <div className="flex flex-col items-center gap-1"><span className="h-8 w-8 rounded-full bg-emerald-400 text-slate-950 flex items-center justify-center"><MapPin className="h-4 w-4" /></span><span className="text-[10px]">Tujuan</span></div>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-2">
              {COURIER_VEHICLES.map((v: CourierVehicleType) => (
                <button key={v} type="button" onClick={() => onUpdateOrder(trackingOrder.id, (o) => ({ ...o, vehicleType: v }))} className={`rounded-lg px-2 py-1 text-[10px] font-bold ${trackingOrder.vehicleType === v ? 'bg-white text-emerald-900' : 'bg-white/10 text-emerald-100'}`}>
                  {v}
                </button>
              ))}
            </div>
          </div>

          {/* Layar 30: Rating Kurir & Tip */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5 text-xs">
            <h3 className="font-extrabold text-slate-900">Bagaimana Layanan Kurir?</h3>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" onClick={() => { onUpdateOrder(trackingOrder.id, (o) => ({ ...o, courierRating: n })); onOpenToast(`Rating kurir ${n} bintang tersimpan.`); }}>
                  <Star className={`h-6 w-6 ${(trackingOrder.courierRating || 0) >= n ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-slate-500">Beri tip (lokal):</span>
              {[1000, 2000, 3000, 5000].map((amt) => (
                <button key={amt} type="button" onClick={() => { setTipChoice(amt); onUpdateOrder(trackingOrder.id, (o) => ({ ...o, courierTip: amt })); onOpenToast(`Catatan tip kurir ${formatRp(amt)} disimpan (gateway pembayaran belum terhubung).`); }} className={`rounded-full border px-3 py-1 text-[11px] font-bold ${tipChoice === amt ? 'border-emerald-700 bg-emerald-50 text-emerald-900' : 'border-slate-200 text-slate-700'}`}>
                  {amt / 1000}RB
                </button>
              ))}
            </div>
          </div>

          {/* 15-Stage Timeline */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold text-slate-900">Timeline Logistik (15 Tahap)</h3>
              <button type="button" onClick={() => onUpdateOrder(trackingOrder.id, (o) => {
                const nextIdx = Math.min(TRACKING_15_STAGES.length - 1, o.trackingStepIndex + 1);
                return {
                  ...o,
                  trackingStepIndex: nextIdx,
                  status: nextIdx === 14 ? 'Selesai' : nextIdx >= 3 ? 'Dalam Perjalanan' : o.status,
                };
              })} className="rounded-lg bg-emerald-700 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-emerald-600">
                Catat Tahap Berikutnya
              </button>
            </div>
            <ol className="space-y-2 text-xs">
              {TRACKING_15_STAGES.map((label, idx) => {
                const done = idx <= trackingOrder.trackingStepIndex;
                return (
                  <li key={label} className={`flex items-center gap-2.5 ${done ? 'text-emerald-900 font-semibold' : 'text-slate-400'}`}>
                    <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${done ? 'bg-emerald-700 text-white' : 'bg-slate-200 text-slate-500'}`}>
                      {done ? <Check className="h-3 w-3" /> : idx + 1}
                    </span>
                    <span>{label}</span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    );
  }

  /* ── ORDER DETAIL (LAYAR 24 & 26) ── */
  if (selectedOrder) {
    const stepStage = selectedOrder.trackingStepIndex >= 13 ? 3 : selectedOrder.trackingStepIndex >= 6 ? 2 : selectedOrder.trackingStepIndex >= 2 ? 1 : 0;
    return (
      <div className="fixed inset-0 z-[70] flex flex-col bg-slate-50 text-slate-900" role="dialog" aria-modal="true" aria-label={`Detail Pesanan ${selectedOrder.id}`}>
        <header className="flex items-center gap-2.5 border-b border-emerald-100 bg-white px-4 py-3">
          <button type="button" onClick={() => setSelectedOrderId(null)} aria-label="Kembali" className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h2 className="font-display text-sm font-extrabold">Rincian Pesanan</h2>
            <p className="text-[10px] text-emerald-700 font-bold">{selectedOrder.status}</p>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto p-4 mx-auto w-full max-w-2xl space-y-3 text-xs">
          {/* 4-Stage Stepper */}
          <div className="rounded-2xl bg-emerald-800 p-4 text-white space-y-3">
            <div className="grid grid-cols-4 gap-1 text-center text-[10px]">
              {['Dibuat', 'Menunggu Kurir', 'Transit', 'Diantarkan'].map((s, idx) => (
                <div key={s} className={idx <= stepStage ? 'text-amber-300 font-bold' : 'text-emerald-200/60'}>
                  <div className={`mx-auto mb-1 h-2 w-2 rounded-full ${idx <= stepStage ? 'bg-amber-300' : 'bg-white/30'}`} />
                  {s}
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between text-[11px] border-t border-white/15 pt-2.5">
              <span>No. Pesanan: <strong className="font-mono">{selectedOrder.id}</strong></span>
              <button type="button" onClick={() => copyText(selectedOrder.id)} className="inline-flex items-center gap-1 rounded bg-white/15 px-2 py-0.5"><Copy className="h-3 w-3" /> Salin</button>
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span>No. Resi: <strong className="font-mono">{selectedOrder.resi}</strong></span>
              <button type="button" onClick={() => copyText(selectedOrder.resi)} className="inline-flex items-center gap-1 rounded bg-white/15 px-2 py-0.5"><Copy className="h-3 w-3" /> Salin</button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2">
            <p className="font-extrabold">Alamat Pengiriman</p>
            <p className="text-slate-700">{selectedOrder.recipientName} · {selectedOrder.shippingAddress}</p>
            {selectedOrder.isDropshipper && (
              <p className="text-[11px] text-emerald-700 font-semibold">Dropshipper: {selectedOrder.dropshipName} ({selectedOrder.dropshipPhone})</p>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2">
            {selectedOrder.items.map((it) => (
              <div key={`${it.productId}-${it.variationName}`} className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-bold">{it.title}</p>
                  <p className="text-[10px] text-slate-500">{it.variationName} × {it.qty}</p>
                </div>
                <span className="font-mono font-bold">{formatRp(it.unitPrice * it.qty)}</span>
              </div>
            ))}
            <div className="flex justify-between border-t border-slate-100 pt-2 font-black text-emerald-800">
              <span>Total Pesanan</span><span className="font-mono">{formatRp(selectedOrder.total)}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setTrackingOrderId(selectedOrder.id)} className="min-h-[42px] rounded-xl bg-emerald-700 font-extrabold text-white">
              Lacak Kurir 3D
            </button>
            <button type="button" onClick={() => onOpenChat(selectedOrder.items[0]?.seller || 'Penjual', selectedOrder.id)} className="min-h-[42px] rounded-xl border border-emerald-700 font-bold text-emerald-800">
              Hubungi Penjual
            </button>
            {selectedOrder.status !== 'Dibatalkan' && selectedOrder.status !== 'Selesai' && (
              <>
                <button type="button" onClick={() => {
                  onUpdateOrder(selectedOrder.id, (o) => ({ ...o, status: 'Selesai', trackingStepIndex: 14 }));
                  onOpenToast('Pesanan dikonfirmasi selesai!');
                }} className="min-h-[42px] rounded-xl bg-amber-500 font-extrabold text-slate-950">
                  Konfirmasi Terima
                </button>
                <button type="button" onClick={() => {
                  onUpdateOrder(selectedOrder.id, (o) => ({ ...o, status: 'Dibatalkan', paymentState: 'DIBATALKAN' }));
                  onOpenToast('Pesanan dibatalkan.');
                }} className="min-h-[42px] rounded-xl border border-rose-300 bg-rose-50 font-bold text-rose-700">
                  Batalkan Pesanan
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ── LAYAR 23 & 25: PESANAN SAYA (5 TAB) ── */
  const filteredOrders = orders.filter((o) => {
    const qOk = !query.trim() || o.id.toLowerCase().includes(query.toLowerCase()) || o.items.some((i) => i.title.toLowerCase().includes(query.toLowerCase()));
    if (!qOk) return false;
    if (tab === 'bayar_kemas') return ['Menunggu Pembayaran', 'Pesanan Baru', 'Sedang Diproses', 'Sedang Dikemas'].includes(o.status);
    if (tab === 'kirim') return ['Siap Dikirim', 'Menunggu Penjemputan Kurir', 'Kurir Ditugaskan'].includes(o.status);
    if (tab === 'dikirim') return ['Paket Dijemput', 'Dalam Perjalanan', 'Tiba di Hub', 'Dalam Pengantaran'].includes(o.status);
    if (tab === 'selesai') return ['Selesai', 'Diterima Pembeli'].includes(o.status);
    return ['Dibatalkan', 'Pengembalian Barang/Dana', 'Sengketa'].includes(o.status);
  });

  return (
    <div className="fixed inset-0 z-[65] flex flex-col bg-slate-50 text-slate-900" role="dialog" aria-modal="true" aria-label="Pesanan Saya GENMART">
      <header className="border-b border-emerald-100 bg-white px-4 py-3 space-y-2.5">
        <div className="flex items-center gap-2.5">
          <button type="button" onClick={onClose} aria-label="Tutup Pesanan Saya" className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h2 className="font-display text-base font-extrabold">Pesanan Saya ({orders.length})</h2>
        </div>
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari nomor pesanan atau nama produk..." className="min-h-[38px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {[
            { id: 'bayar_kemas' as OrdersTab, label: 'Perlu Dibayar / Kemas' },
            { id: 'kirim' as OrdersTab, label: 'Untuk Dikirim' },
            { id: 'dikirim' as OrdersTab, label: 'Dikirim' },
            { id: 'selesai' as OrdersTab, label: 'Selesai' },
            { id: 'batal' as OrdersTab, label: 'Batal / Kembali' },
          ].map((t) => (
            <button key={t.id} type="button" onClick={() => setTab(t.id)} className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold ${tab === t.id ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-600'}`}>
              {t.label}
            </button>
          ))}
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-3 sm:p-5 mx-auto w-full max-w-2xl space-y-3">
        {filteredOrders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center space-y-1.5">
            <ShieldCheck className="mx-auto h-8 w-8 text-emerald-700" />
            <p className="text-sm font-bold text-slate-800">Belum ada pesanan di tab ini</p>
            <p className="text-xs text-slate-500">Pesanan yang Anda buat lewat Checkout akan tersimpan otomatis di sini.</p>
          </div>
        ) : (
          filteredOrders.map((ord) => (
            <article key={ord.id} className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5 shadow-xs text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-bold text-slate-700">{ord.id}</span>
                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-800">{ord.status}</span>
              </div>
              <div className="space-y-1">
                <p className="font-bold text-slate-900">{ord.items[0]?.title} {ord.items.length > 1 ? `(+${ord.items.length - 1} barang)` : ''}</p>
                <p className="text-[11px] text-slate-500">{ord.paymentMethod} · {ord.createdAt}</p>
              </div>
              <div className="flex items-center justify-between border-t border-slate-100 pt-2">
                <span className="font-mono text-sm font-black text-emerald-700">{formatRp(ord.total)}</span>
                <div className="flex gap-1.5">
                  <button type="button" onClick={() => setTrackingOrderId(ord.id)} className="rounded-lg border border-emerald-700 px-2.5 py-1.5 text-[11px] font-bold text-emerald-800">Lacak 3D</button>
                  <button type="button" onClick={() => setSelectedOrderId(ord.id)} className="rounded-lg bg-emerald-700 px-2.5 py-1.5 text-[11px] font-bold text-white">Rincian</button>
                </div>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
};
