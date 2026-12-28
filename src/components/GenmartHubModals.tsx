import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  BookOpen,
  Check,
  Copy,
  Eye,
  FileCode2,
  Headphones,
  Heart,
  KeyRound,
  Lock,
  MessageCircle,
  Plus,
  Send,
  Share2,
  Shield,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Users,
  Video,
  X,
} from 'lucide-react';
import { formatConvertedPrice, type CurrencyCode } from './GenmartIntlModals';
import { soundEngine } from '../utils/soundEngine';
import type { ProductItem } from '../types';

/* ── 1. GENMART Live Shopping (PDF Page 3 Module 10) ── */
export const GenmartLiveShoppingModal: React.FC<{
  isOpen: boolean;
  products: ProductItem[];
  currency: CurrencyCode;
  onClose: () => void;
  onAddToCart: (p: ProductItem) => void;
  onOpenToast: (msg: string) => void;
}> = ({ isOpen, products, currency, onClose, onAddToCart, onOpenToast }) => {
  const [likes, setLikes] = useState(4280);
  const [following, setFollowing] = useState(false);
  const [draft, setDraft] = useState('');
  const [comments, setComments] = useState([
    { id: 'l1', user: 'Nabila', text: 'Apakah bisa kirim hari ini ke Bandung?' },
    { id: 'l2', user: 'Raka', text: 'Voucher Live 25% sudah diklaim, mantap!' },
  ]);

  if (!isOpen) return null;

  const liveProducts = products.slice(0, 3);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    setComments((prev) => [...prev, { id: `lc-${Date.now()}`, user: 'Anda', text: draft.trim() }]);
    setDraft('');
  };

  return (
    <div
      className="fixed inset-0 z-[65] flex flex-col bg-gradient-to-b from-emerald-950 via-[#041f18] to-black text-white"
      role="dialog"
      aria-modal="true"
      aria-label="GENMART Live Shopping"
    >
      <header className="flex items-center justify-between px-4 py-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <button type="button" onClick={onClose} aria-label="Tutup live shopping">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-2.5 py-0.5 text-[10px] font-black">
            <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
            LIVE
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-100">
            <Eye className="h-3.5 w-3.5" />
            12,4rb
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setFollowing((v) => !v);
          }}
          className={`rounded-full px-3 py-1 text-[11px] font-bold ${
            following ? 'bg-white/20 text-white' : 'bg-emerald-500 text-slate-950'
          }`}
        >
          {following ? 'Mengikuti' : '+ Ikuti Penjual'}
        </button>
      </header>

      <div className="flex-1 flex flex-col justify-between p-4 overflow-hidden">
        <div className="rounded-3xl bg-white/5 border border-emerald-400/25 p-5 text-center space-y-2 backdrop-blur-xs">
          <Video className="mx-auto h-10 w-10 text-emerald-300" />
          <p className="font-display text-base font-extrabold">
            Etalase Flash Sale GENMART International
          </p>
          <p className="text-xs text-emerald-200">
            Klaim voucher khusus live &amp; checkout dilindungi Smart Escrow.
          </p>
          <button
            type="button"
            onClick={() => {
              soundEngine.playCoinChime();
              onOpenToast('Voucher Live Shopping 25% berhasil diklaim!');
            }}
            className="mt-1 rounded-full bg-amber-400 px-4 py-1.5 text-[11px] font-black text-slate-950"
          >
            Klaim Voucher Live 25%
          </button>
        </div>

        <div className="space-y-3 mt-auto">
          {/* Live Comments */}
          <div className="max-h-28 overflow-y-auto space-y-1.5">
            {comments.map((cm) => (
              <p key={cm.id} className="w-fit max-w-[85%] rounded-full bg-black/50 px-3 py-1 text-[11px]">
                <span className="font-bold text-emerald-300">{cm.user}: </span>
                {cm.text}
              </p>
            ))}
          </div>

          {/* Horizontal Live Product Shelf */}
          <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
            {liveProducts.map((p) => (
              <div
                key={p.id}
                className="flex w-[220px] shrink-0 items-center justify-between gap-2 rounded-2xl bg-white text-slate-900 p-2.5 shadow-lg"
              >
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-extrabold">{p.title}</p>
                  <p className="font-mono text-xs font-black text-rose-600">
                    {formatConvertedPrice(p.price, currency)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onAddToCart(p);
                  }}
                  aria-label={`Tambah ${p.title}`}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-white"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={handleSend} className="flex items-center gap-2">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Tulis pertanyaan ke penjual..."
              className="flex-1 rounded-full bg-white/15 px-4 py-2 text-xs text-white placeholder:text-white/60 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Kirim pesan live"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 text-slate-950"
            >
              <Send className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setLikes((n) => n + 1);
              }}
              aria-label="Suka siaran"
              className="flex h-9 items-center gap-1 rounded-full bg-rose-600 px-3 text-[11px] font-bold"
            >
              <Heart className="h-3.5 w-3.5 fill-white" />
              <span>{likes.toLocaleString('id-ID')}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

/* ── 2. Affiliate Marketing & Digital Store (PDF Page 3 Modules 11 & 12) ── */
export const GenmartAffiliateDigitalModal: React.FC<{
  isOpen: boolean;
  currency: CurrencyCode;
  initialTab?: 'affiliate' | 'digital';
  onClose: () => void;
  onOpenToast: (msg: string) => void;
}> = ({ isOpen, currency, initialTab = 'affiliate', onClose, onOpenToast }) => {
  const [tab, setTab] = useState<'affiliate' | 'digital'>(initialTab);
  const [salesEst, setSalesEst] = useState(20);
  const [unlockedKey, setUnlockedKey] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) setTab(initialTab);
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const digitalItems = [
    { id: 'dg-1', title: 'E-Book Strategi Ekspor UMKM 2026', price: 89000, key: 'GN-EBK-8924-PRO', icon: BookOpen },
    { id: 'dg-2', title: 'Paket Template UI GENMART Pro', price: 149000, key: 'GN-TPL-4410-DEV', icon: FileCode2 },
    { id: 'dg-3', title: 'Kursus Live Commerce & AI Marketing', price: 199000, key: 'GN-CRS-7712-EDU', icon: Sparkles },
  ];

  const refUrl = 'https://genmart.world/ref/kreator-genvar-2026';

  return (
    <div
      className="fixed inset-0 z-[65] flex flex-col bg-slate-50 text-slate-900"
      role="dialog"
      aria-modal="true"
      aria-label="Affiliate dan Digital Store GENMART"
    >
      <header className="flex items-center justify-between bg-white border-b border-slate-200 px-4 py-3 shrink-0">
        <button type="button" onClick={onClose} aria-label="Kembali">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h2 className="font-display text-sm sm:text-base font-extrabold">
          Affiliate &amp; Digital Store
        </h2>
        <span className="w-5" />
      </header>

      <div className="mx-auto w-full max-w-2xl px-4 pt-3">
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-emerald-50 p-1">
          <button
            type="button"
            onClick={() => setTab('affiliate')}
            className={`rounded-lg py-2 text-xs font-extrabold ${
              tab === 'affiliate' ? 'bg-emerald-700 text-white' : 'text-emerald-900'
            }`}
          >
            Affiliate &amp; Reseller
          </button>
          <button
            type="button"
            onClick={() => setTab('digital')}
            className={`rounded-lg py-2 text-xs font-extrabold ${
              tab === 'digital' ? 'bg-emerald-700 text-white' : 'text-emerald-900'
            }`}
          >
            Digital Store
          </button>
        </div>
      </div>

      <div className="mx-auto w-full max-w-2xl flex-1 overflow-y-auto p-4 space-y-4">
        {tab === 'affiliate' ? (
          <>
            <div className="rounded-2xl bg-gradient-to-r from-emerald-800 to-teal-700 p-4 text-white space-y-3">
              <div className="flex items-center gap-2">
                <Share2 className="h-5 w-5 text-emerald-200" />
                <h3 className="font-display text-sm font-extrabold">Tautan Referral Anda</h3>
              </div>
              <div className="flex items-center justify-between gap-2 rounded-xl bg-white/10 px-3 py-2">
                <span className="truncate font-mono text-[11px]">{refUrl}</span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(refUrl).catch(() => {});
                    soundEngine.playClick();
                    onOpenToast('Tautan affiliate disalin ke papan klip!');
                  }}
                  className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[10px] font-bold text-emerald-900"
                >
                  <Copy className="h-3 w-3" />
                  Salin
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center pt-1">
                <div>
                  <p className="font-mono text-sm font-black">1.240</p>
                  <p className="text-[10px] text-emerald-100">Klik Tautan</p>
                </div>
                <div>
                  <p className="font-mono text-sm font-black">84</p>
                  <p className="text-[10px] text-emerald-100">Terjual</p>
                </div>
                <div>
                  <p className="font-mono text-sm font-black">12%</p>
                  <p className="text-[10px] text-emerald-100">Komisi</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
              <p className="text-xs font-extrabold text-slate-900">Kalkulator Komisi Bulanan</p>
              <input
                type="range"
                min={5}
                max={200}
                value={salesEst}
                onChange={(e) => setSalesEst(Number(e.target.value))}
                className="w-full accent-emerald-700"
              />
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-600">{salesEst} produk terjual</span>
                <span className="font-mono font-black text-emerald-700">
                  {formatConvertedPrice(salesEst * 28000, currency)}
                </span>
              </div>
            </div>
          </>
        ) : (
          <div className="space-y-3">
            {digitalItems.map((it) => {
              const Icon = it.icon;
              const isUnlocked = unlockedKey === it.id;
              return (
                <article
                  key={it.id}
                  className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3 shadow-xs"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                        <Icon className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-slate-950 truncate">{it.title}</p>
                        <p className="font-mono text-xs font-bold text-rose-600">
                          {formatConvertedPrice(it.price, currency)}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playCoinChime();
                        setUnlockedKey(it.id);
                        onOpenToast('Kunci lisensi digital Sandbox siap dipakai.');
                      }}
                      className="shrink-0 rounded-full bg-emerald-700 px-3.5 py-1.5 text-[11px] font-bold text-white"
                    >
                      {isUnlocked ? 'Terbuka' : 'Akses'}
                    </button>
                  </div>
                  {isUnlocked && (
                    <div className="flex items-center justify-between rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-[11px]">
                      <span className="inline-flex items-center gap-1.5 font-mono font-bold text-emerald-900">
                        <KeyRound className="h-3.5 w-3.5" />
                        {it.key}
                      </span>
                      <span className="text-[10px] font-bold text-emerald-700">Mode Sandbox</span>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

/* ── 3. Customer Service, Admin 10 Role & API Security Panel (PDF Page 4) ── */
const ADMIN_ROLES = [
  'Super Admin',
  'Admin',
  'Moderator',
  'Customer Service',
  'Finance',
  'Seller',
  'Affiliate',
  'Customer',
  'Event Organizer',
  'Logistics Operator',
];

export const GenmartAdminCsModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onOpenToast: (msg: string) => void;
}> = ({ isOpen, onClose, onOpenToast }) => {
  const [tab, setTab] = useState<'cs' | 'admin' | 'api'>('cs');
  const [activeRole, setActiveRole] = useState(ADMIN_ROLES[0]);
  const [ticketText, setTicketText] = useState('');
  const [tickets, setTickets] = useState([
    { id: 'CS-1042', title: 'Bantuan klaim garansi Smart Escrow', status: 'Diproses' },
  ]);
  const [verifyQueue, setVerifyQueue] = useState([
    { id: 'VQ-1', store: 'Batik Nusantara Global', status: 'Menunggu' },
    { id: 'VQ-2', store: 'TechHub Surabaya', status: 'Menunggu' },
  ]);

  if (!isOpen) return null;

  const submitTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketText.trim()) return;
    soundEngine.playClick();
    setTickets((prev) => [
      { id: `CS-${Math.floor(1100 + Math.random() * 800)}`, title: ticketText.trim(), status: 'Baru' },
      ...prev,
    ]);
    setTicketText('');
    onOpenToast('Tiket keluhan berhasil dikirim ke Pusat Resolusi.');
  };

  return (
    <div
      className="fixed inset-0 z-[65] flex flex-col bg-slate-50 text-slate-900"
      role="dialog"
      aria-modal="true"
      aria-label="Customer Service, Admin 10 Role dan Keamanan API"
    >
      <header className="flex items-center justify-between bg-slate-950 text-white px-4 py-3 shrink-0">
        <button type="button" onClick={onClose} aria-label="Kembali">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h2 className="font-display text-sm sm:text-base font-extrabold">
          CS · Admin 10 Role · API
        </h2>
        <ShieldCheck className="h-5 w-5 text-emerald-400" />
      </header>

      <div className="mx-auto w-full max-w-2xl px-4 pt-3">
        <div className="grid grid-cols-3 gap-1 rounded-xl bg-white border border-slate-200 p-1">
          {[
            { id: 'cs' as const, label: 'Pusat CS' },
            { id: 'admin' as const, label: 'Admin (10)' },
            { id: 'api' as const, label: 'API & Aman' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-lg py-1.5 text-xs font-extrabold ${
                tab === t.id ? 'bg-emerald-700 text-white' : 'text-slate-600'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mx-auto w-full max-w-2xl flex-1 overflow-y-auto p-4 space-y-4">
        {tab === 'cs' && (
          <>
            <form onSubmit={submitTicket} className="rounded-2xl bg-white border border-slate-200 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-800">
                <Headphones className="h-4 w-4" />
                <span>Ajukan Tiket Keluhan / Sengketa</span>
              </div>
              <input
                type="text"
                value={ticketText}
                onChange={(e) => setTicketText(e.target.value)}
                placeholder="Jelaskan kendala pesanan atau retur..."
                className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="rounded-full bg-emerald-700 px-4 py-1.5 text-xs font-bold text-white"
              >
                Kirim Tiket
              </button>
            </form>

            <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-2">
              <p className="text-xs font-extrabold text-slate-900">Status Tiket Anda</p>
              {tickets.map((tk) => (
                <div key={tk.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs">
                  <div className="min-w-0">
                    <p className="font-bold truncate">{tk.title}</p>
                    <p className="text-[10px] text-slate-500 font-mono">{tk.id}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                    {tk.status}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === 'admin' && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-2.5">
              <p className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                <Users className="h-4 w-4 text-emerald-700" />
                <span>Pilih Hak Akses (10 Role RBAC)</span>
              </p>
              <div className="flex flex-wrap gap-1.5">
                {ADMIN_ROLES.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setActiveRole(r)}
                    className={`rounded-full px-3 py-1 text-[10px] font-bold border ${
                      activeRole === r
                        ? 'bg-emerald-700 border-emerald-700 text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-slate-500">
                Mode aktif: <strong className="text-emerald-800">{activeRole}</strong> · Audit log tercatat real-time.
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-2.5">
              <p className="text-xs font-extrabold text-slate-900">Antrean Verifikasi Toko</p>
              {verifyQueue.map((vq) => (
                <div key={vq.id} className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2.5">
                  <div>
                    <p className="text-xs font-bold">{vq.store}</p>
                    <p className="text-[10px] text-slate-500">Status: {vq.status}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setVerifyQueue((prev) =>
                          prev.map((x) => (x.id === vq.id ? { ...x, status: 'Disetujui' } : x))
                        );
                        onOpenToast(`${vq.store} disetujui.`);
                      }}
                      className="rounded-full bg-emerald-700 p-1.5 text-white"
                      aria-label={`Setujui ${vq.store}`}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setVerifyQueue((prev) =>
                          prev.map((x) => (x.id === vq.id ? { ...x, status: 'Ditolak' } : x))
                        );
                        onOpenToast(`${vq.store} ditolak.`);
                      }}
                      className="rounded-full bg-rose-600 p-1.5 text-white"
                      aria-label={`Tolak ${vq.store}`}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'api' && (
          <div className="space-y-3">
            {[
              { name: 'Payment Gateway (QRIS, VA, Kartu)', state: 'Sandbox Aktif', icon: ShoppingBag },
              { name: '3D Maps & Geospatial API', state: 'Mode Pratinjau', icon: BadgeCheck },
              { name: 'Global Courier & Tracking API', state: 'Simulasi Aktif', icon: MessageCircle },
              { name: 'RBAC, CSRF/XSS & Rate Limiting', state: 'Terproteksi', icon: Lock },
              { name: 'Anomaly & Fraud Monitoring', state: 'Siaga 24/7', icon: ShieldAlert },
            ].map((srv) => {
              const Icon = srv.icon;
              return (
                <div key={srv.name} className="flex items-center justify-between rounded-2xl bg-white border border-slate-200 px-4 py-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Shield className="h-4 w-4 text-emerald-700 shrink-0" />
                    <span className="truncate text-xs font-bold">{srv.name}</span>
                  </div>
                  <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                    <Icon className="h-3 w-3" />
                    {srv.state}
                  </span>
                </div>
              );
            })}
            <p className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-[11px] text-amber-900">
              Transparansi API: Seluruh transaksi &amp; pembayaran berjalan dalam mode Sandbox untuk keamanan hingga kunci penyedia resmi dikonfigurasi di server.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
