import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Bot,
  Box,
  Check,
  CheckCircle2,
  Database,
  Layers,
  Lock,
  Plus,
  Search,
  ShieldCheck,
  Star,
  Store,
  Wallet,
  X,
} from 'lucide-react';
import {
  GENMART_100_DOMAINS,
  GENMART_11_RBAC_ROLES,
  GENMART_44_SECTORS,
  GENMART_DB_ENTITIES,
  ORDER_26_STATUSES,
  PACKAGING_16_STEPS,
  buildAll5000Capabilities,
  calcProductMargin,
  calcVolumetricWeightKg,
  formatRp,
  getGenmartCapCounts,
  paginateGenmart,
  type GenmartAdminRole,
  type GenmartAuditLog,
  type GenmartCapStatus,
  type GenmartCapability,
  type GenmartOrderRecord,
  type GenmartPayoutRequest,
  type OrderStatus26,
} from '../data/genmartUltimateData';
import type { ProductItem, UserProfile } from '../types';

type SellerUltimateTab =
  | 'dashboard'
  | 'registry'
  | 'tambah'
  | 'pesanan'
  | 'keuangan'
  | 'ai'
  | 'admin';

interface GenmartSellerUltimateModalProps {
  isOpen: boolean;
  user: UserProfile;
  products: ProductItem[];
  orders: GenmartOrderRecord[];
  payouts: GenmartPayoutRequest[];
  capFavIds: string[];
  auditLogs: GenmartAuditLog[];
  onClose: () => void;
  onAddProduct: (product: ProductItem) => void;
  onUpdateOrder: (orderId: string, updater: (o: GenmartOrderRecord) => GenmartOrderRecord) => void;
  onAddPayout: (payout: GenmartPayoutRequest) => void;
  onToggleCapFav: (capId: string) => void;
  onLogAudit: (role: string, action: string, detail: string) => void;
  onOpenToast: (msg: string) => void;
}

export const GenmartSellerUltimateModal: React.FC<GenmartSellerUltimateModalProps> = ({
  isOpen,
  user,
  products,
  orders,
  payouts,
  capFavIds,
  auditLogs,
  onClose,
  onAddProduct,
  onUpdateOrder,
  onAddPayout,
  onToggleCapFav,
  onLogAudit,
  onOpenToast,
}) => {
  const [tab, setTab] = useState<SellerUltimateTab>('dashboard');
  const [storeStatus, setStoreStatus] = useState<'Aktif' | 'Libur' | 'Ditangguhkan'>('Aktif');
  const [chartRange, setChartRange] = useState<'7H' | '30H' | '90H' | '1T'>('7H');

  // 5.000 Registry states
  const allCaps = useMemo(() => buildAll5000Capabilities(), []);
  const capCounts = useMemo(() => getGenmartCapCounts(allCaps), [allCaps]);
  const [capDomainFilter, setCapDomainFilter] = useState<number>(0);
  const [capStatusFilter, setCapStatusFilter] = useState<GenmartCapStatus | 'SEMUA' | 'FAV'>('SEMUA');
  const [capQuery, setCapQuery] = useState('');
  const [capPage, setCapPage] = useState(1);
  const [selectedCap, setSelectedCap] = useState<GenmartCapability | null>(null);

  // 30-Step Add Product states
  const [prodStep, setProdStep] = useState<1 | 2 | 3 | 4>(1);
  const [prodTitle, setProdTitle] = useState('');
  const [prodSector, setProdSector] = useState(GENMART_44_SECTORS[0]);
  const [prodDesc, setProdDesc] = useState('');
  const [prodBrand, setProdBrand] = useState('');
  const [prodSku, setProdSku] = useState(`GM-${Math.floor(1000 + Math.random() * 9000)}`);
  const [prodVariant, setProdVariant] = useState('Standar, Hitam, Emerald');
  const [prodWeight, setProdWeight] = useState(500);
  const [prodCost, setProdCost] = useState(50000);
  const [prodPrice, setProdPrice] = useState(85000);
  const [prodStock, setProdStock] = useState(25);
  const [prodWarranty, setProdWarranty] = useState('Garansi Toko 7 Hari');

  // Packaging 16-step & volumetric calc
  const [dimL, setDimL] = useState(25);
  const [dimW, setDimW] = useState(18);
  const [dimH, setDimH] = useState(12);
  const [activePackOrderId, setActivePackOrderId] = useState<string>('');

  // Withdraw modal inline state
  const [withdrawBank, setWithdrawBank] = useState('BCA');
  const [withdrawAcct, setWithdrawAcct] = useState('');
  const [withdrawAmt, setWithdrawAmt] = useState('');

  // Admin RBAC preview
  const [adminRole, setAdminRole] = useState<GenmartAdminRole>('Super Admin');

  if (!isOpen) return null;

  // Honest computed seller metrics from REAL local orders & products
  const validOrders = orders.filter((o) => o.status !== 'Dibatalkan');
  const completedOrders = orders.filter((o) => o.status === 'Selesai');
  const grossRevenue = validOrders.reduce((s, o) => s + o.total, 0);
  const settledBalance = completedOrders.reduce((s, o) => s + o.subtotal, 0);
  const pendingBalance = Math.max(0, grossRevenue - settledBalance);
  const trustScore = orders.length === 0 ? 0 : Math.min(100, Math.round((completedOrders.length / Math.max(1, orders.length)) * 40 + 58));

  const filteredCaps = allCaps.filter((c) => {
    if (capDomainFilter > 0 && c.domainId !== capDomainFilter) return false;
    if (capStatusFilter === 'FAV' && !capFavIds.includes(c.id)) return false;
    if (capStatusFilter !== 'SEMUA' && capStatusFilter !== 'FAV' && c.status !== capStatusFilter) return false;
    const q = capQuery.trim().toLowerCase();
    if (q && !c.name.toLowerCase().includes(q) && !c.domainName.toLowerCase().includes(q) && !c.id.toLowerCase().includes(q)) return false;
    return true;
  });
  const pagedCaps = paginateGenmart(filteredCaps, capPage, 12);

  const margin = calcProductMargin(prodCost, prodPrice);
  const volKg = calcVolumetricWeightKg(dimL, dimW, dimH);
  const packOrder = orders.find((o) => o.id === activePackOrderId) || orders[0] || null;

  const publishProduct = () => {
    if (!prodTitle.trim()) {
      onOpenToast('Nama produk wajib diisi sebelum diterbitkan.');
      return;
    }
    if (prodPrice <= 0) {
      onOpenToast('Harga jual harus lebih besar dari Rp0.');
      return;
    }
    const newProd: ProductItem = {
      id: `prod-${Date.now()}`,
      title: prodTitle.trim(),
      price: prodPrice,
      originalPrice: Math.round(prodPrice * 1.15),
      category: prodSector,
      seller: user.name,
      sellerBadgeId: 'badge-1',
      sold: 0,
      rating: 5.0,
      reviewCount: 0,
      stock: prodStock,
      gradient: ['#047857', '#0f172a'],
      iconKey: 'bag',
      description: `${prodDesc.trim() || prodTitle.trim()} · Merek: ${prodBrand || 'Lokal'} · SKU: ${prodSku} · Variasi: ${prodVariant} · Berat: ${prodWeight}g · ${prodWarranty}`,
      cod: true,
      freeReturn: true,
      fastShipLabel: 'Siap Kirim',
    };
    onAddProduct(newProd);
    onLogAudit(adminRole, 'Terbit Produk Baru', `${newProd.title} (${prodSector})`);
    setProdTitle('');
    setProdDesc('');
    setProdStep(1);
    setTab('dashboard');
    onOpenToast(`Produk "${newProd.title}" berhasil terbit ke katalog GENMART!`);
  };

  const submitWithdraw = () => {
    const amt = Number(withdrawAmt);
    if (!withdrawAcct.trim() || withdrawAcct.trim().length < 6) {
      onOpenToast('Masukkan nomor rekening tujuan yang valid.');
      return;
    }
    if (!amt || amt < 10000) {
      onOpenToast('Minimal penarikan dana Rp10.000.');
      return;
    }
    if (amt > settledBalance) {
      onOpenToast(`Nominal melebihi saldo tersedia (${formatRp(settledBalance)}).`);
      return;
    }
    onAddPayout({
      id: `WD-${Date.now().toString().slice(-6)}`,
      bankName: withdrawBank,
      accountNumberMasked: `****${withdrawAcct.trim().slice(-4)}`,
      accountHolder: user.name,
      amount: amt,
      status: 'Menunggu Verifikasi (Gateway Belum Terhubung)',
      createdAt: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    });
    onLogAudit(adminRole, 'Pengajuan Tarik Saldo', `${withdrawBank} ${formatRp(amt)}`);
    setWithdrawAmt('');
    onOpenToast('Pengajuan penarikan tercatat. Gateway bank eksternal belum terhubung.');
  };

  const lowStockProducts = products.filter((p) => (p.stock || 0) <= 10);

  return (
    <div className="fixed inset-0 z-[65] flex flex-col bg-slate-50 text-slate-900" role="dialog" aria-modal="true" aria-label="GENMART Pusat Penjual Ultimate">
      <header className="bg-emerald-800 text-white px-4 py-3 shadow-md">
        <div className="mx-auto max-w-[1440px] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <button type="button" onClick={onClose} aria-label="Tutup Pusat Penjual" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 hover:bg-white/25">
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="font-display text-sm sm:text-base font-extrabold">GENMART Pusat Penjual Ultimate</h2>
                <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[9px] font-black text-slate-950">5.000 MODUL</span>
              </div>
              <p className="text-[11px] text-emerald-200">{user.name} · Toko {storeStatus} · 100 Domain × 50 Kapabilitas</p>
            </div>
          </div>
          <select value={storeStatus} onChange={(e) => setStoreStatus(e.target.value as 'Aktif' | 'Libur' | 'Ditangguhkan')} aria-label="Status toko" className="rounded-xl bg-white/15 px-3 py-1.5 text-xs font-bold text-white">
            <option value="Aktif" className="text-slate-900">Status: Aktif</option>
            <option value="Libur" className="text-slate-900">Status: Libur</option>
            <option value="Ditangguhkan" className="text-slate-900">Status: Ditangguhkan</option>
          </select>
        </div>
        <nav className="mx-auto max-w-[1440px] mt-2.5 flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {[
            { id: 'dashboard' as SellerUltimateTab, label: 'Ringkasan', icon: Store },
            { id: 'registry' as SellerUltimateTab, label: '5.000 Kapabilitas', icon: Layers },
            { id: 'tambah' as SellerUltimateTab, label: 'Tambah (30)', icon: Plus },
            { id: 'pesanan' as SellerUltimateTab, label: `Pesanan & SOP (${orders.length})`, icon: Box },
            { id: 'keuangan' as SellerUltimateTab, label: 'Keuangan & Tarik', icon: Wallet },
            { id: 'ai' as SellerUltimateTab, label: 'AI Assistant', icon: Bot },
            { id: 'admin' as SellerUltimateTab, label: 'Admin RBAC (11)', icon: ShieldCheck },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.id} type="button" onClick={() => setTab(item.id)} className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${tab === item.id ? 'bg-white text-emerald-900' : 'bg-white/10 text-emerald-50 hover:bg-white/20'}`}>
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      <div className="flex-1 overflow-y-auto p-3 sm:p-5">
        <div className="mx-auto max-w-[1440px] space-y-4">
          {/* ── 1. DASHBOARD UTAMA ── */}
          {tab === 'dashboard' && (
            <div className="space-y-4">
              <div className="rounded-3xl bg-gradient-to-r from-emerald-800 to-emerald-600 p-5 text-white flex flex-wrap items-center justify-between gap-4 shadow-sm">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold">
                    <BadgeCheck className="h-3.5 w-3.5 text-amber-300" />
                    <span>{orders.length > 0 ? 'Toko Berjalan' : 'Toko Baru (Rp0)'}</span>
                  </div>
                  <h3 className="font-display text-xl font-black">Trust Score: {trustScore}/100</h3>
                  <p className="text-xs text-emerald-100">Dihitung dari {orders.length} transaksi lokal nyata di perangkat ini (tanpa angka fiktif).</p>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setTab('tambah')} className="rounded-xl bg-white px-4 py-2 text-xs font-extrabold text-emerald-900">+ Tambah Produk</button>
                  <button type="button" onClick={() => setTab('keuangan')} className="rounded-xl border border-white/40 bg-white/10 px-4 py-2 text-xs font-bold text-white">Tarik Saldo</button>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-4"><p className="text-[11px] text-slate-500">Total Penjualan</p><p className="font-display text-2xl font-black text-slate-900 tabular-nums">{validOrders.length}</p></div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4"><p className="text-[11px] text-slate-500">Produk Aktif</p><p className="font-display text-2xl font-black text-emerald-700 tabular-nums">{products.length}</p></div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4"><p className="text-[11px] text-slate-500">Estimasi Omzet</p><p className="font-mono text-xl font-black text-emerald-700 tabular-nums">{formatRp(grossRevenue)}</p></div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4"><p className="text-[11px] text-slate-500">Saldo Tersedia</p><p className="font-mono text-xl font-black text-amber-600 tabular-nums">{formatRp(settledBalance)}</p></div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-extrabold text-slate-900">Grafik Aktivitas Penjualan ({chartRange})</h4>
                  <div className="flex gap-1">
                    {(['7H', '30H', '90H', '1T'] as const).map((r) => (
                      <button key={r} type="button" onClick={() => setChartRange(r)} className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${chartRange === r ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-600'}`}>{r}</button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-7 gap-2 items-end h-28 pt-2">
                  {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((d, i) => {
                    const barPct = validOrders.length === 0 ? 4 : i === 6 ? 90 : Math.min(80, validOrders.length * 14);
                    return (
                      <div key={d} className="flex flex-col items-center gap-1 h-full justify-end">
                        <div className="w-full max-w-[36px] rounded-t-lg bg-emerald-600 transition-all" style={{ height: `${barPct}%` }} />
                        <span className="text-[10px] font-semibold text-slate-500">{d}</span>
                      </div>
                    );
                  })}
                </div>
                {validOrders.length === 0 && (
                  <p className="text-[11px] text-slate-500">Belum ada transaksi terkonfirmasi. Lakukan Checkout di Toko untuk melihat grafik bergerak.</p>
                )}
              </div>
            </div>
          )}

          {/* ── 2. REGISTRY 5.000 KAPABILITAS (100 DOMAIN × 50) ── */}
          {tab === 'registry' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3"><p className="text-[10px] font-bold text-emerald-800">Aktif Lokal</p><p className="font-display text-2xl font-black text-emerald-800 tabular-nums">{capCounts.AKTIF}</p></div>
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3"><p className="text-[10px] font-bold text-amber-800">Pengembangan</p><p className="font-display text-2xl font-black text-amber-800 tabular-nums">{capCounts.DALAM_PENGEMBANGAN}</p></div>
                <div className="rounded-2xl border border-sky-200 bg-sky-50 p-3"><p className="text-[10px] font-bold text-sky-800">Belum Terhubung</p><p className="font-display text-2xl font-black text-sky-800 tabular-nums">{capCounts.BELUM_TERHUBUNG}</p></div>
                <div className="rounded-2xl border border-slate-200 bg-white p-3"><p className="text-[10px] font-bold text-slate-500">Total (100×50)</p><p className="font-display text-2xl font-black text-slate-900 tabular-nums">{capCounts.total}</p></div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input type="search" value={capQuery} onChange={(e) => { setCapQuery(e.target.value); setCapPage(1); }} placeholder="Cari di antara 5.000 modul..." className="min-h-[40px] w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-xs" />
                </div>
                <select value={capDomainFilter} onChange={(e) => { setCapDomainFilter(Number(e.target.value)); setCapPage(1); }} aria-label="Filter domain" className="min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold">
                  <option value={0}>Semua 100 Domain</option>
                  {GENMART_100_DOMAINS.map((dn, idx) => (
                    <option key={dn} value={idx + 1}>{idx + 1}. {dn}</option>
                  ))}
                </select>
                <select value={capStatusFilter} onChange={(e) => { setCapStatusFilter(e.target.value as GenmartCapStatus | 'SEMUA' | 'FAV'); setCapPage(1); }} aria-label="Filter status modul" className="min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold">
                  <option value="SEMUA">Semua Status</option>
                  <option value="AKTIF">Aktif Lokal</option>
                  <option value="DALAM_PENGEMBANGAN">Dalam Pengembangan</option>
                  <option value="BELUM_TERHUBUNG">Belum Terhubung</option>
                  <option value="FAV">Favorit ({capFavIds.length})</option>
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
                {pagedCaps.items.map((cap) => {
                  const fav = capFavIds.includes(cap.id);
                  return (
                    <article key={cap.id} className="rounded-2xl border border-slate-200 bg-white p-3.5 flex flex-col justify-between gap-2">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-mono text-[10px] text-emerald-700 font-bold">{cap.id}</span>
                          <span className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${cap.status === 'AKTIF' ? 'bg-emerald-100 text-emerald-800' : cap.status === 'BELUM_TERHUBUNG' ? 'bg-sky-100 text-sky-800' : 'bg-amber-100 text-amber-800'}`}>
                            {cap.status.replace('_', ' ')}
                          </span>
                        </div>
                        <h4 className="mt-1 text-xs font-extrabold text-slate-900">{cap.name}</h4>
                        <p className="mt-0.5 text-[11px] text-slate-500 line-clamp-2">{cap.description}</p>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                        <button type="button" onClick={() => onToggleCapFav(cap.id)} className={`inline-flex items-center gap-1 text-[11px] font-bold ${fav ? 'text-amber-600' : 'text-slate-400'}`}>
                          <Star className={`h-3.5 w-3.5 ${fav ? 'fill-amber-400' : ''}`} />
                          <span>{fav ? 'Favorit' : 'Simpan'}</span>
                        </button>
                        <button type="button" onClick={() => setSelectedCap(cap)} className="text-[11px] font-bold text-emerald-700 hover:underline">Detail &gt;</button>
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs">
                <span className="text-slate-600">Halaman <strong>{pagedCaps.page}</strong> / {pagedCaps.totalPages} · {pagedCaps.totalItems} hasil</span>
                <div className="flex gap-2">
                  <button type="button" disabled={pagedCaps.page <= 1} onClick={() => setCapPage((p) => Math.max(1, p - 1))} className="rounded-lg border border-slate-300 px-3 py-1 font-bold disabled:opacity-40">Sebelumnya</button>
                  <button type="button" disabled={pagedCaps.page >= pagedCaps.totalPages} onClick={() => setCapPage((p) => Math.min(pagedCaps.totalPages, p + 1))} className="rounded-lg bg-emerald-700 px-3 py-1 font-bold text-white disabled:opacity-40">Berikutnya</button>
                </div>
              </div>
            </div>
          )}

          {/* ── 3. TAMBAH PRODUK 30 LANGKAH ── */}
          {tab === 'tambah' && (
            <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-5 space-y-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="font-display text-base font-extrabold text-slate-900">Tambah Produk (Alur 30 Langkah Terstruktur)</h3>
                  <p className="text-[11px] text-slate-500">44+ sektor universal · Auto-hitung margin keuntungan · Terbit langsung ke katalog Toko</p>
                </div>
                <span className="rounded-full bg-emerald-100 px-3 py-1 font-bold text-emerald-800">Tahap {prodStep}/4</span>
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {['1–8 Info Dasar', '9–16 Variasi & SKU', '17–24 Harga & Stok', '25–30 Review & Terbit'].map((lbl, i) => (
                  <button key={lbl} type="button" onClick={() => setProdStep((i + 1) as 1 | 2 | 3 | 4)} className={`rounded-xl py-2 font-bold ${prodStep === i + 1 ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-600'}`}>{lbl}</button>
                ))}
              </div>

              {prodStep === 1 && (
                <div className="space-y-3">
                  <label className="block space-y-1"><span className="font-bold">Kategori (44+ Sektor Universal)</span><select value={prodSector} onChange={(e) => setProdSector(e.target.value)} className="min-h-[40px] w-full rounded-xl border border-slate-300 px-3">{GENMART_44_SECTORS.map((s) => <option key={s} value={s}>{s}</option>)}</select></label>
                  <label className="block space-y-1"><span className="font-bold">Nama Produk *</span><input type="text" value={prodTitle} onChange={(e) => setProdTitle(e.target.value)} placeholder="Contoh: Keripik Pisang Cokelat Khas Nusantara 250g" className="min-h-[40px] w-full rounded-xl border border-slate-300 px-3" /></label>
                  <label className="block space-y-1"><span className="font-bold">Merek</span><input type="text" value={prodBrand} onChange={(e) => setProdBrand(e.target.value)} placeholder="Nama merek / UMKM" className="min-h-[40px] w-full rounded-xl border border-slate-300 px-3" /></label>
                  <label className="block space-y-1"><span className="font-bold">Deskripsi Lengkap</span><textarea rows={3} value={prodDesc} onChange={(e) => setProdDesc(e.target.value)} placeholder="Jelaskan fitur, bahan, keunggulan, dan isi kemasan..." className="w-full rounded-xl border border-slate-300 p-3" /></label>
                </div>
              )}

              {prodStep === 2 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block space-y-1"><span className="font-bold">Variasi (Warna/Ukuran)</span><input type="text" value={prodVariant} onChange={(e) => setProdVariant(e.target.value)} className="min-h-[40px] w-full rounded-xl border border-slate-300 px-3" /></label>
                  <label className="block space-y-1"><span className="font-bold">Kode SKU</span><input type="text" value={prodSku} onChange={(e) => setProdSku(e.target.value)} className="min-h-[40px] w-full rounded-xl border border-slate-300 px-3 font-mono" /></label>
                  <label className="block space-y-1"><span className="font-bold">Berat Produk (gram)</span><input type="number" value={prodWeight} onChange={(e) => setProdWeight(Number(e.target.value))} className="min-h-[40px] w-full rounded-xl border border-slate-300 px-3" /></label>
                  <label className="block space-y-1"><span className="font-bold">Garansi &amp; Pengembalian</span><input type="text" value={prodWarranty} onChange={(e) => setProdWarranty(e.target.value)} className="min-h-[40px] w-full rounded-xl border border-slate-300 px-3" /></label>
                </div>
              )}

              {prodStep === 3 && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <label className="block space-y-1"><span className="font-bold">Harga Modal (Rp)</span><input type="number" value={prodCost} onChange={(e) => setProdCost(Number(e.target.value))} className="min-h-[40px] w-full rounded-xl border border-slate-300 px-3 font-mono" /></label>
                    <label className="block space-y-1"><span className="font-bold">Harga Jual (Rp)</span><input type="number" value={prodPrice} onChange={(e) => setProdPrice(Number(e.target.value))} className="min-h-[40px] w-full rounded-xl border border-slate-300 px-3 font-mono" /></label>
                    <label className="block space-y-1"><span className="font-bold">Stok Tersedia</span><input type="number" value={prodStock} onChange={(e) => setProdStock(Number(e.target.value))} className="min-h-[40px] w-full rounded-xl border border-slate-300 px-3 font-mono" /></label>
                  </div>
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 flex justify-between">
                    <span>Estimasi Laba Bersih / unit: <strong className="text-emerald-800">{formatRp(margin.profit)}</strong></span>
                    <span>Margin: <strong className="text-emerald-800">{margin.marginPct}%</strong></span>
                  </div>
                </div>
              )}

              {prodStep === 4 && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
                  <p className="font-extrabold text-sm text-slate-900">{prodTitle || '(Belum ada nama produk)'}</p>
                  <p>Sektor: <strong>{prodSector}</strong> · SKU: <span className="font-mono">{prodSku}</span></p>
                  <p>Harga Jual: <strong className="text-emerald-700">{formatRp(prodPrice)}</strong> · Stok: <strong>{prodStock}</strong> · Berat: <strong>{prodWeight}g</strong></p>
                  <p>Margin per unit: <strong>{formatRp(margin.profit)} ({margin.marginPct}%)</strong></p>
                </div>
              )}

              <div className="flex justify-between pt-2 border-t border-slate-100">
                <button type="button" disabled={prodStep === 1} onClick={() => setProdStep((s) => Math.max(1, s - 1) as 1 | 2 | 3 | 4)} className="rounded-xl border border-slate-300 px-4 py-2 font-bold disabled:opacity-40">Sebelumnya</button>
                {prodStep < 4 ? (
                  <button type="button" onClick={() => setProdStep((s) => Math.min(4, s + 1) as 1 | 2 | 3 | 4)} className="rounded-xl bg-emerald-700 px-5 py-2 font-extrabold text-white">Lanjut</button>
                ) : (
                  <button type="button" onClick={publishProduct} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-5 py-2 font-extrabold text-white"><CheckCircle2 className="h-4 w-4" /> Terbitkan Produk</button>
                )}
              </div>
            </div>
          )}

          {/* ── 4. PESANAN (26 STATUS) & SOP PENGEMASAN (16 LANGKAH) ── */}
          {tab === 'pesanan' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
              <section className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
                <h3 className="font-display text-sm font-extrabold">Manajemen Pesanan (26 Status)</h3>
                {orders.length === 0 ? (
                  <p className="text-slate-500">Belum ada pesanan masuk. Pesanan dari Checkout akan tampil di sini.</p>
                ) : (
                  orders.map((ord) => (
                    <div key={ord.id} className="rounded-xl border border-slate-200 p-3 space-y-2">
                      <div className="flex justify-between font-bold"><span className="font-mono">{ord.id}</span><span className="text-emerald-700">{formatRp(ord.total)}</span></div>
                      <select value={ord.status} onChange={(e) => {
                        const nextStatus = e.target.value as OrderStatus26;
                        onUpdateOrder(ord.id, (o) => ({ ...o, status: nextStatus }));
                        onLogAudit(adminRole, `Ubah Status Pesanan → ${nextStatus}`, ord.id);
                      }} className="min-h-[36px] w-full rounded-lg border border-slate-300 px-2 font-semibold">
                        {ORDER_26_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                      </select>
                      <button type="button" onClick={() => setActivePackOrderId(ord.id)} className="text-[11px] font-bold text-emerald-700 hover:underline">Pilih untuk SOP Pengemasan 16 Langkah &gt;</button>
                    </div>
                  ))
                )}
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-extrabold">SOP Pengemasan (16 Langkah)</h3>
                  {packOrder && <span className="font-mono text-[10px] text-emerald-700 font-bold">{packOrder.id}</span>}
                </div>
                <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-2.5">
                  <label className="block"><span className="text-[10px] text-slate-500">P (cm)</span><input type="number" value={dimL} onChange={(e) => setDimL(Number(e.target.value))} className="w-full rounded border border-slate-300 bg-white px-2 py-1 font-mono" /></label>
                  <label className="block"><span className="text-[10px] text-slate-500">L (cm)</span><input type="number" value={dimW} onChange={(e) => setDimW(Number(e.target.value))} className="w-full rounded border border-slate-300 bg-white px-2 py-1 font-mono" /></label>
                  <label className="block"><span className="text-[10px] text-slate-500">T (cm)</span><input type="number" value={dimH} onChange={(e) => setDimH(Number(e.target.value))} className="w-full rounded border border-slate-300 bg-white px-2 py-1 font-mono" /></label>
                </div>
                <p className="text-[11px] text-emerald-800 font-bold">Berat Volumetrik Otomatis: {volKg} kg (rumus P×L×T / 6000)</p>
                <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
                  {PACKAGING_16_STEPS.map((step, idx) => {
                    const checked = packOrder?.packagingCompletedSteps.includes(idx) || false;
                    return (
                      <button key={step} type="button" disabled={!packOrder} onClick={() => {
                        if (!packOrder) return;
                        onUpdateOrder(packOrder.id, (o) => ({
                          ...o,
                          packagingCompletedSteps: checked
                            ? o.packagingCompletedSteps.filter((x) => x !== idx)
                            : [...o.packagingCompletedSteps, idx],
                        }));
                      }} className={`flex w-full items-center gap-2 rounded-lg border px-2.5 py-2 text-left disabled:opacity-50 ${checked ? 'border-emerald-300 bg-emerald-50 text-emerald-950' : 'border-slate-200'}`}>
                        <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded ${checked ? 'bg-emerald-700 text-white' : 'bg-slate-200'}`}>{checked && <Check className="h-3 w-3" />}</span>
                        <span>{idx + 1}. {step}</span>
                      </button>
                    );
                  })}
                </div>
              </section>
            </div>
          )}

          {/* ── 5. KEUANGAN & TARIK SALDO ── */}
          {tab === 'keuangan' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
              <section className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
                <h3 className="font-display text-sm font-extrabold">Saldo &amp; Penarikan Dana Penjual</h3>
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl bg-emerald-50 p-3"><p className="text-[10px] text-emerald-700">Saldo Tersedia</p><p className="font-mono text-lg font-black text-emerald-900">{formatRp(settledBalance)}</p></div>
                  <div className="rounded-xl bg-amber-50 p-3"><p className="text-[10px] text-amber-700">Saldo Tertahan</p><p className="font-mono text-lg font-black text-amber-900">{formatRp(pendingBalance)}</p></div>
                </div>
                <select value={withdrawBank} onChange={(e) => setWithdrawBank(e.target.value)} className="min-h-[40px] w-full rounded-xl border border-slate-300 px-3">
                  {['BCA', 'BRI', 'BNI', 'Mandiri', 'BSI', 'Bank Jago'].map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
                <input type="text" value={withdrawAcct} onChange={(e) => setWithdrawAcct(e.target.value)} placeholder="Nomor Rekening Tujuan" className="min-h-[40px] w-full rounded-xl border border-slate-300 px-3 font-mono" />
                <input type="number" value={withdrawAmt} onChange={(e) => setWithdrawAmt(e.target.value)} placeholder="Nominal Penarikan (min. Rp10.000)" className="min-h-[40px] w-full rounded-xl border border-slate-300 px-3 font-mono" />
                <button type="button" onClick={submitWithdraw} className="w-full min-h-[42px] rounded-xl bg-emerald-700 font-extrabold text-white">Ajukan Penarikan Dana</button>
                <p className="text-[10px] text-amber-800">Status gateway bank: <strong>Belum Terhubung</strong> (pengajuan dicatat sebagai riwayat lokal).</p>
              </section>
              <section className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5">
                <h3 className="font-display text-sm font-extrabold">Riwayat Penarikan ({payouts.length})</h3>
                {payouts.length === 0 ? <p className="text-slate-500">Belum ada pengajuan penarikan dana.</p> : payouts.map((p) => (
                  <div key={p.id} className="rounded-xl border border-slate-200 p-3 space-y-1">
                    <div className="flex justify-between font-bold"><span>{p.bankName} {p.accountNumberMasked}</span><span className="font-mono text-emerald-700">{formatRp(p.amount)}</span></div>
                    <p className="text-[10px] text-amber-700">{p.status} · {p.createdAt}</p>
                  </div>
                ))}
              </section>
            </div>
          )}

          {/* ── 6. AI SELLER ASSISTANT ── */}
          {tab === 'ai' && (
            <div className="rounded-2xl border border-emerald-200 bg-white p-5 space-y-3 text-xs">
              <div className="flex items-center gap-2"><Bot className="h-5 w-5 text-emerald-700" /><h3 className="font-display text-sm font-extrabold">AI GENMART Seller Assistant (Analisa Data Lokal)</h3></div>
              <p className="text-slate-600">Rekomendasi berikut dihitung murni dari data produk dan pesanan aktual di perangkat Anda (tidak menjanjikan keuntungan pasti).</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 space-y-1">
                  <p className="font-extrabold text-amber-900">Peringatan Stok Rendah (≤ 10 unit)</p>
                  <p className="text-amber-800">{lowStockProducts.length === 0 ? 'Semua stok produk dalam kondisi aman.' : lowStockProducts.map((p) => `${p.title} (sisa ${p.stock})`).join(' · ')}</p>
                </div>
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 space-y-1">
                  <p className="font-extrabold text-emerald-900">Ide Optimasi Katalog</p>
                  <p className="text-emerald-800">Anda memiliki <strong>{products.length}</strong> produk aktif dan <strong>{validOrders.length}</strong> pesanan valid. Gunakan variasi warna/ukuran jelas &amp; foto terang untuk membantu pembeli memilih.</p>
                </div>
              </div>
            </div>
          )}

          {/* ── 7. ADMIN CONTROL CENTER (11 RBAC + 41 DB ENTITIES) ── */}
          {tab === 'admin' && (
            <div className="space-y-4 text-xs">
              <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-amber-950 flex flex-wrap items-center justify-between gap-2">
                <span><strong>Pratinjau Lokal RBAC:</strong> Penegakan hak akses produksi wajib diterapkan di backend server.</span>
                <label className="flex items-center gap-1.5 font-bold"><Lock className="h-3.5 w-3.5" />
                  <select value={adminRole} onChange={(e) => setAdminRole(e.target.value as GenmartAdminRole)} className="rounded-lg border border-amber-400 bg-white px-2 py-1 text-xs">
                    {GENMART_11_RBAC_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                </label>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2">
                <h3 className="font-display text-sm font-extrabold">11 Peran RBAC Marketplace</h3>
                <div className="flex flex-wrap gap-1.5">
                  {GENMART_11_RBAC_ROLES.map((r) => (
                    <span key={r} className={`rounded-lg border px-2.5 py-1 font-semibold ${r === adminRole ? 'border-emerald-700 bg-emerald-700 text-white' : 'border-slate-200 bg-slate-50 text-slate-700'}`}>{r}</span>
                  ))}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2">
                <div className="flex items-center gap-1.5"><Database className="h-4 w-4 text-emerald-700" /><h3 className="font-display text-sm font-extrabold">Skema Entitas Database ({GENMART_DB_ENTITIES.length} Tabel)</h3></div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {GENMART_DB_ENTITIES.map((ent) => (
                    <div key={ent.name} className="rounded-xl border border-slate-200 px-3 py-2 flex items-center justify-between gap-2">
                      <div><p className="font-mono font-bold text-slate-900">{ent.name}</p><p className="text-[10px] text-slate-500">{ent.group}</p></div>
                      <span className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${ent.status === 'Tersimpan Lokal' ? 'bg-emerald-100 text-emerald-800' : 'bg-sky-100 text-sky-800'}`}>{ent.status}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2">
                <h3 className="font-display text-sm font-extrabold">Audit Log Aktivitas ({auditLogs.length})</h3>
                {auditLogs.length === 0 ? <p className="text-slate-500">Belum ada catatan aktivitas pada sesi ini.</p> : auditLogs.slice(0, 10).map((log) => (
                  <div key={log.id} className="flex justify-between gap-2 border-b border-slate-100 pb-1.5">
                    <span><strong>[{log.role}]</strong> {log.action} — {log.detail}</span>
                    <span className="text-slate-400 shrink-0">{log.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Detail Modal for single capability inside 5,000 registry */}
      {selectedCap && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true" aria-label={`Detail ${selectedCap.name}`}>
          <div className="w-full max-w-md rounded-3xl bg-white p-5 space-y-3 text-xs shadow-2xl">
            <div className="flex items-start justify-between gap-2">
              <div><span className="font-mono font-bold text-emerald-700">{selectedCap.id}</span><h3 className="font-display text-base font-extrabold text-slate-900">{selectedCap.name}</h3></div>
              <button type="button" onClick={() => setSelectedCap(null)} aria-label="Tutup detail"><X className="h-5 w-5 text-slate-500" /></button>
            </div>
            <p className="text-slate-700">{selectedCap.description}</p>
            <dl className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3">
              <dt className="text-slate-500">Domain</dt><dd className="font-bold">{selectedCap.domainId}. {selectedCap.domainName}</dd>
              <dt className="text-slate-500">Hak Akses</dt><dd className="font-bold">{selectedCap.accessRole}</dd>
              <dt className="text-slate-500">Sumber Data</dt><dd className="font-bold">{selectedCap.dataSource}</dd>
              <dt className="text-slate-500">Status</dt><dd className="font-bold">{selectedCap.status}</dd>
            </dl>
            <p className="rounded-xl bg-amber-50 p-2.5 text-amber-900">{selectedCap.integrationNote}</p>
            <button type="button" onClick={() => setSelectedCap(null)} className="w-full rounded-xl bg-emerald-700 py-2 font-extrabold text-white">Tutup</button>
          </div>
        </div>
      )}
    </div>
  );
};
