import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Bookmark,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Database,
  FileCheck2,
  Globe,
  HardHat,
  Heart,
  Landmark,
  Languages,
  Lock,
  Mail,
  MessageCircle,
  Radio,
  Search,
  Send,
  Share2,
  ShieldCheck,
  Sparkles,
  Ticket,
  Users,
  X,
} from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';
import {
  AspirationTicket,
  DB_25_ENTITIES,
  ESCALATION_CHAIN,
  EmblemShape,
  GOV_24_TIERS,
  GovScope,
  INITIAL_LIVE_SESSIONS,
  INITIAL_PUBLIC_POSTS,
  INITIAL_TICKETS,
  LiveAspirationSession,
  MINISTRIES_RI_29,
  OFFICIAL_ACCOUNTS,
  OfficialAccount,
  PRESIDENTIAL_12_CHANNELS,
  PublicFeedPost,
  STATE_AGENCIES_LIST,
  TICKET_STATUS_ORDER,
  TicketStatus,
  VerificationStatus,
  redactPrivateData,
  suggestRoutingForAspiration,
} from '../data/publicCommsData';

export type ActiveVisibility = 'publik' | 'teman' | 'tidak';

interface ActiveStatusSheetProps {
  isOpen: boolean;
  value: ActiveVisibility;
  userInitial?: string;
  onChange: (next: ActiveVisibility) => void;
  onClose: () => void;
}

/**
 * Bottom sheet "Pilih siapa yang dapat melihat saat Anda aktif"
 */
export const ActiveStatusSheet: React.FC<ActiveStatusSheetProps> = ({
  isOpen,
  value,
  userInitial = 'K',
  onChange,
  onClose,
}) => {
  if (!isOpen) return null;

  const options: {
    id: ActiveVisibility;
    title: string;
    desc: string;
  }[] = [
    {
      id: 'publik',
      title: 'Publik',
      desc: 'Semua masyarakat & pengguna GENVAR WORD dapat melihat status aktivitas Anda.',
    },
    {
      id: 'teman',
      title: 'Teman',
      desc: 'Pengikut yang Anda ikuti balik dapat melihat status aktivitas Anda. Anda berdua hanya bisa saling melihat jika mengatur ke publik atau teman.',
    },
    {
      id: 'tidak',
      title: 'Tak seorang pun',
      desc: 'Tak seorang pun yang dapat melihat status aktivitas Anda, tetapi Anda tetap dapat melihat status aktivitas pengguna yang mengaturnya ke publik.',
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-end bg-black/55 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Pilih siapa yang dapat melihat saat Anda aktif"
    >
      <button
        type="button"
        className="flex-1 w-full"
        aria-label="Tutup kontrol status aktif"
        onClick={onClose}
      />
      <div className="mx-auto w-full max-w-md rounded-t-3xl bg-white px-5 pb-8 pt-4 shadow-2xl">
        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            aria-label="Tutup"
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-col items-center text-center pb-4">
          <div className="relative mb-3">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-emerald-700 to-teal-500 font-display text-2xl font-extrabold text-white ring-4 ring-emerald-50">
              {userInitial}
            </span>
            <span
              className={`absolute bottom-0.5 right-0.5 h-4 w-4 rounded-full ring-2 ring-white ${
                value === 'publik'
                  ? 'bg-emerald-500'
                  : value === 'teman'
                  ? 'bg-teal-500'
                  : 'bg-slate-300'
              }`}
            />
          </div>
          <h3 className="font-display text-base font-extrabold text-slate-950">
            Pilih siapa yang dapat melihat saat Anda aktif
          </h3>
        </div>

        <div className="divide-y divide-slate-100">
          {options.map((opt) => {
            const selected = value === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => {
                  soundEngine.playClick();
                  onChange(opt.id);
                }}
                className="flex w-full items-start justify-between gap-4 py-3.5 text-left transition hover:bg-emerald-50/40 rounded-xl px-2"
              >
                <div className="space-y-0.5 min-w-0">
                  <p className="text-sm font-bold text-slate-900">{opt.title}</p>
                  <p className="text-xs leading-relaxed text-slate-500">{opt.desc}</p>
                </div>
                <span
                  className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition ${
                    selected
                      ? 'border-emerald-700 bg-emerald-700'
                      : 'border-slate-300 bg-white'
                  }`}
                >
                  {selected && <span className="h-2 w-2 rounded-full bg-white" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface SystemNotifItem {
  id: string;
  category: 'genvar' | 'akun';
  source: string;
  title: string;
  summary: string;
  detail: string;
  time: string;
  actionLabel: string;
  dotColor: string;
  icon: 'brand' | 'mail' | 'public' | 'shield';
}

const SYSTEM_NOTIFS: SystemNotifItem[] = [
  {
    id: 'sys-1',
    category: 'genvar',
    source: 'GENVAR WORD',
    title: 'Tentang tag pencarian visual',
    summary: 'Apa itu tag pencarian visual? Tag pencarian visual memungkinkan Anda menemukan konten lain yang mirip dengan yang Anda cari.',
    detail: 'Cukup ketuk ikon kamera di bilah pencarian Beranda atau GENVARMART untuk memindai produk, lokasi wisata, maupun referensi konten secara instan tanpa mengetik.',
    time: '16 j',
    actionLabel: 'Ajukan permintaan',
    dotColor: 'bg-rose-500',
    icon: 'brand',
  },
  {
    id: 'sys-2',
    category: 'akun',
    source: 'Pembaruan akun',
    title: 'Anda kini dapat masuk dengan alamat email Anda',
    summary: 'Alamat email akun Google Anda telah ditambahkan ke akun GENVAR WORD.',
    detail: 'Anda kini dapat masuk atau memulihkan akun Anda dengan aman menggunakan alamat email terverifikasi tersebut dari HP Android, Tablet, maupun Desktop.',
    time: '17 j',
    actionLabel: 'Lihat lainnya',
    dotColor: 'bg-rose-500',
    icon: 'mail',
  },
  {
    id: 'sys-3',
    category: 'genvar',
    source: 'GENVAR WORD',
    title: 'Balasan Komentar Pejabat & Aspirasi Publik',
    summary: 'Kantor Komunikasi Publik menanggapi usulan fasilitas transportasi ramah disabilitas.',
    detail: 'Tanggapan resmi telah dipublikasikan di kanal Pusat Komunikasi Publik. Seluruh masyarakat dapat memberikan dukungan atau komentar lanjutan secara terbuka.',
    time: '2 j',
    actionLabel: 'Buka tanggapan',
    dotColor: 'bg-emerald-500',
    icon: 'public',
  },
  {
    id: 'sys-4',
    category: 'akun',
    source: 'Pembaruan akun',
    title: 'Perlindungan Keamanan 23 Desember 2026 Aktif',
    summary: 'Enkripsi end-to-end Genvarchet 1–4 serta verifikasi sidik jari Chat Terkunci telah aktif.',
    detail: 'Pastikan Anda selalu mengaktifkan pengingat login dan memperbarui preferensi status aktif (Publik, Teman, atau Tak seorang pun) sesuai kenyamanan Anda.',
    time: '1 h',
    actionLabel: 'Tinjau keamanan',
    dotColor: 'bg-sky-500',
    icon: 'shield',
  },
];

interface SystemNotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenPublicHub?: () => void;
  onOpenToast: (msg: string) => void;
}

/**
 * Clean white full-screen "Notifikasi sistem" page
 */
export const SystemNotificationsModal: React.FC<SystemNotificationsModalProps> = ({
  isOpen,
  onClose,
  onOpenPublicHub,
  onOpenToast,
}) => {
  const [filter, setFilter] = useState<'semua' | 'genvar' | 'akun'>('semua');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const visibleItems = useMemo(() => {
    if (filter === 'semua') return SYSTEM_NOTIFS;
    return SYSTEM_NOTIFS.filter((n) => n.category === filter);
  }, [filter]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-white text-slate-900"
      role="dialog"
      aria-modal="true"
      aria-label="Notifikasi sistem"
    >
      <header className="flex items-center justify-between border-b border-slate-100 bg-white px-3 py-3 shrink-0">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onClose();
          }}
          aria-label="Kembali dari notifikasi sistem"
          className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-slate-100 text-slate-900"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h2 className="font-display text-base font-extrabold text-slate-950">
          Notifikasi sistem
        </h2>
        <span className="w-9" />
      </header>

      <div className="mx-auto w-full max-w-2xl flex-1 overflow-y-auto px-4 py-3 space-y-4">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {[
            { id: 'semua' as const, label: 'Semua' },
            { id: 'genvar' as const, label: 'GENVAR WORD' },
            { id: 'akun' as const, label: 'Pembaruan akun' },
          ].map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setFilter(chip.id);
              }}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                filter === chip.id
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>

        <div className="divide-y divide-slate-100">
          {visibleItems.map((item) => {
            const expanded = expandedId === item.id;
            return (
              <article key={item.id} className="py-4 space-y-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-white ${
                      item.icon === 'brand'
                        ? 'bg-emerald-800'
                        : item.icon === 'mail'
                        ? 'bg-sky-600'
                        : item.icon === 'public'
                        ? 'bg-emerald-600'
                        : 'bg-slate-700'
                    }`}
                  >
                    {item.icon === 'brand' ? (
                      <Sparkles className="h-3.5 w-3.5" />
                    ) : item.icon === 'mail' ? (
                      <Mail className="h-3.5 w-3.5" />
                    ) : item.icon === 'public' ? (
                      <Landmark className="h-3.5 w-3.5" />
                    ) : (
                      <ShieldCheck className="h-3.5 w-3.5" />
                    )}
                  </span>
                  <span className="text-xs font-bold text-slate-700">{item.source}</span>
                  <span className={`h-2 w-2 rounded-full ${item.dotColor}`} aria-hidden="true" />
                  <span className="ml-auto text-[11px] font-medium text-slate-400">
                    {item.time}
                  </span>
                </div>

                <h3 className="text-sm font-extrabold text-slate-950">{item.title}</h3>
                <p className="text-xs leading-relaxed text-slate-600">{item.summary}</p>
                {expanded && (
                  <p className="rounded-xl bg-emerald-50/70 border border-emerald-100 px-3 py-2 text-xs leading-relaxed text-emerald-950">
                    {item.detail}
                  </p>
                )}

                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      if (item.id === 'sys-3' && onOpenPublicHub) {
                        onClose();
                        onOpenPublicHub();
                      } else {
                        onOpenToast(`${item.actionLabel}: ${item.title}`);
                      }
                    }}
                    className="text-xs font-bold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1"
                  >
                    <span>{item.actionLabel}</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setExpandedId(expanded ? null : item.id);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-slate-800"
                  >
                    <span>{expanded ? 'Tutup' : 'Selengkapnya'}</span>
                    {expanded ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * PUSAT KOMUNIKASI PUBLIK INDONESIA & DUNIA (24 Tingkatan, Tiket 9 Status,
 * Lambang Unik Per Akun, Live Aspirasi, AI Asisten Lokal & 25 Entitas DB)
 * ========================================================================== */

const PKP_STORAGE = {
  posts: 'gw_pkp_posts_v1',
  tickets: 'gw_pkp_tickets_v1',
  bookmarks: 'gw_pkp_bookmarks_v1',
  follows: 'gw_pkp_follows_v1',
  live: 'gw_pkp_live_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

const renderEmblemGlyph = (shape: EmblemShape, accent: string) => {
  switch (shape) {
    case 'starburst':
      return (
        <>
          <polygon points="20,4 23,14 33,11 26,19 35,24 24,25 25,35 19,27 12,34 15,24 5,22 14,18 9,9 18,14" fill={accent} fillOpacity="0.9" />
          <circle cx="20" cy="20" r="6" fill="#ffffff" />
        </>
      );
    case 'shield':
      return (
        <path d="M20 6l11 4.5v8.5c0 7-4.5 12-11 15-6.5-3-11-8-11-15v-8.5L20 6z" fill={accent} fillOpacity="0.9" stroke="#fff" strokeWidth="1.5" />
      );
    case 'pillars':
      return (
        <>
          <polygon points="20,6 33,13 7,13" fill={accent} />
          <rect x="10" y="15" width="3.5" height="14" fill="#fff" />
          <rect x="18.2" y="15" width="3.5" height="14" fill="#fff" />
          <rect x="26.5" y="15" width="3.5" height="14" fill="#fff" />
          <rect x="7" y="30" width="26" height="3.5" rx="1" fill={accent} />
        </>
      );
    case 'dome':
      return (
        <>
          <path d="M10 24c0-7 4.5-12 10-12s10 5 10 12" fill={accent} />
          <rect x="7" y="24" width="26" height="8" rx="2" fill="#fff" fillOpacity="0.95" />
          <circle cx="20" cy="9" r="2.2" fill="#fde047" />
        </>
      );
    case 'leaf':
      return (
        <>
          <path d="M29 10C18 10 10 17 10 29c11 0 19-7 19-19z" fill={accent} />
          <path d="M11 29L24 16" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
        </>
      );
    case 'skyline':
      return (
        <>
          <rect x="8" y="20" width="6" height="13" fill="#fff" fillOpacity="0.9" />
          <rect x="16" y="10" width="8" height="23" fill={accent} />
          <rect x="26" y="16" width="6" height="17" fill="#fff" fillOpacity="0.9" />
        </>
      );
    case 'bridge':
      return (
        <>
          <path d="M6 26c4-9 24-9 28 0" fill="none" stroke={accent} strokeWidth="3" />
          <line x1="6" y1="26" x2="34" y2="26" stroke="#fff" strokeWidth="2.5" />
          <line x1="14" y1="19" x2="14" y2="26" stroke="#fff" strokeWidth="1.5" />
          <line x1="20" y1="17" x2="20" y2="26" stroke="#fff" strokeWidth="1.5" />
          <line x1="26" y1="19" x2="26" y2="26" stroke="#fff" strokeWidth="1.5" />
        </>
      );
    case 'compass':
      return (
        <>
          <circle cx="20" cy="20" r="12" fill="none" stroke={accent} strokeWidth="2.2" />
          <polygon points="20,9 24,20 20,31 16,20" fill="#fff" />
        </>
      );
    case 'scales':
      return (
        <>
          <line x1="20" y1="8" x2="20" y2="30" stroke="#fff" strokeWidth="2.4" />
          <line x1="9" y1="14" x2="31" y2="14" stroke={accent} strokeWidth="2.4" />
          <path d="M9 14l-3 8h6l-3-8zm22 0l-3 8h6l-3-8z" fill={accent} />
          <rect x="13" y="30" width="14" height="3" rx="1" fill="#fff" />
        </>
      );
    case 'hardhat':
      return (
        <>
          <path d="M9 24a11 11 0 0122 0" fill={accent} />
          <rect x="6" y="24" width="28" height="4" rx="2" fill="#fff" />
          <rect x="18" y="10" width="4" height="10" rx="1.5" fill="#fff" fillOpacity="0.85" />
        </>
      );
    case 'globe':
      return (
        <>
          <circle cx="20" cy="20" r="12" fill="none" stroke={accent} strokeWidth="2.4" />
          <ellipse cx="20" cy="20" rx="5.5" ry="12" fill="none" stroke="#fff" strokeWidth="1.6" />
          <line x1="8" y1="20" x2="32" y2="20" stroke="#fff" strokeWidth="1.6" />
        </>
      );
    case 'ribbon':
      return (
        <>
          <circle cx="20" cy="17" r="8" fill={accent} />
          <path d="M15 23l-3 10 8-4 8 4-3-10" fill="#fff" fillOpacity="0.92" />
        </>
      );
    case 'pulse':
      return (
        <>
          <polyline points="6,21 13,21 17,11 22,29 26,18 34,18" fill="none" stroke={accent} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </>
      );
    case 'hexagon':
      return (
        <polygon points="20,6 32,13 32,27 20,34 8,27 8,13" fill="none" stroke={accent} strokeWidth="2.8" />
      );
    case 'tower':
    default:
      return (
        <>
          <polygon points="20,7 28,31 12,31" fill="none" stroke={accent} strokeWidth="2.5" />
          <line x1="15" y1="22" x2="25" y2="22" stroke="#fff" strokeWidth="2" />
        </>
      );
  }
};

/**
 * Unique institutional emblem SVG avatar — never reuses one face photo across officials.
 */
const UniqueOfficialEmblem: React.FC<{
  account: Pick<OfficialAccount, 'name' | 'emblemShape' | 'bgColor' | 'accentColor' | 'monogram' | 'flag'>;
  size?: 'sm' | 'md' | 'lg';
  showRing?: boolean;
}> = ({ account, size = 'md', showRing = true }) => {
  const dim = size === 'sm' ? 'h-10 w-10' : size === 'lg' ? 'h-16 w-16' : 'h-12 w-12';
  const textClass = size === 'sm' ? 'text-[8px]' : size === 'lg' ? 'text-[11px]' : 'text-[9px]';
  return (
    <span
      className={`relative inline-flex ${dim} shrink-0 items-center justify-center rounded-full ${showRing ? 'p-[2.5px] shadow-md' : ''}`}
      style={showRing ? { background: `linear-gradient(135deg, ${account.accentColor}, #10b981, ${account.bgColor})` } : undefined}
    >
      <span
        className="relative flex h-full w-full items-center justify-center rounded-full border-2 border-white overflow-hidden"
        style={{ background: `radial-gradient(circle at 30% 25%, ${account.bgColor}, #0f172a)` }}
      >
        <svg viewBox="0 0 40 40" className="h-full w-full opacity-90" aria-hidden="true">
          {renderEmblemGlyph(account.emblemShape, account.accentColor)}
        </svg>
        <span
          className={`absolute inset-x-0 bottom-0.5 text-center font-black tracking-tight text-white drop-shadow ${textClass}`}
        >
          {account.monogram}
        </span>
      </span>
      <span className="absolute -bottom-0.5 -right-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-white text-[10px] shadow ring-1 ring-slate-200">
        {account.flag}
      </span>
    </span>
  );
};

const verificationBadgeMeta = (v: VerificationStatus) => {
  if (v === 'resmi_terverifikasi') {
    return { label: 'Resmi Terverifikasi', cls: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
  }
  if (v === 'simulasi') {
    return { label: 'Simulasi', cls: 'bg-amber-50 text-amber-800 border-amber-200' };
  }
  return { label: 'Komunitas', cls: 'bg-sky-50 text-sky-800 border-sky-200' };
};

const ticketStatusBadge = (s: TicketStatus) => {
  if (s === 'Selesai') return 'bg-emerald-700 text-white';
  if (s === 'Ditolak dengan alasan') return 'bg-rose-100 text-rose-800';
  if (s === 'Ditutup') return 'bg-slate-200 text-slate-700';
  if (s === 'Membutuhkan informasi tambahan') return 'bg-amber-100 text-amber-900';
  if (s === 'Sedang ditangani') return 'bg-emerald-100 text-emerald-900';
  return 'bg-teal-50 text-teal-800 border border-teal-200';
};

interface PublicCommsHubModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenStatusSheet?: () => void;
  onOpenToast: (msg: string) => void;
}

type HubTab = 'beranda' | 'direktori' | 'tiket' | 'live' | 'sistem';

/**
 * Full-screen "Pusat Komunikasi Publik Indonesia & Dunia"
 * 24 Tingkatan Pemerintahan · Lambang Unik · Tiket 9 Status · Live Aspirasi · AI Asisten Lokal · 25 Entitas DB
 */
export const PublicCommsHubModal: React.FC<PublicCommsHubModalProps> = ({
  isOpen,
  onClose,
  onOpenStatusSheet,
  onOpenToast,
}) => {
  const [activeTab, setActiveTab] = useState<HubTab>('beranda');
  const [scopeFilter, setScopeFilter] = useState<'semua' | GovScope>('semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [posts, setPosts] = useState<PublicFeedPost[]>(() =>
    readStorage(PKP_STORAGE.posts, INITIAL_PUBLIC_POSTS)
  );
  const [tickets, setTickets] = useState<AspirationTicket[]>(() =>
    readStorage(PKP_STORAGE.tickets, INITIAL_TICKETS)
  );
  const [bookmarks, setBookmarks] = useState<string[]>(() =>
    readStorage(PKP_STORAGE.bookmarks, [])
  );
  const [follows, setFollows] = useState<string[]>(() =>
    readStorage(PKP_STORAGE.follows, ['acc-presiden', 'acc-gubernur-jabar'])
  );
  const [liveSessions, setLiveSessions] = useState<LiveAspirationSession[]>(() =>
    readStorage(PKP_STORAGE.live, INITIAL_LIVE_SESSIONS)
  );

  // Quick composer state
  const [newPost, setNewPost] = useState('');
  const [newPostTier, setNewPostTier] = useState<number>(1);
  const [newPostCategory, setNewPostCategory] = useState<string>('Pelayanan publik');
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState('');
  const [translatedIds, setTranslatedIds] = useState<Record<string, boolean>>({});
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  // Modals / Drawers
  const [selectedAccount, setSelectedAccount] = useState<OfficialAccount | null>(null);
  const [show24Menu, setShow24Menu] = useState(false);
  const [showAllMinistries, setShowAllMinistries] = useState(false);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [ticketFilterStatus, setTicketFilterStatus] = useState<'semua' | TicketStatus>('semua');

  // Ticket creation form
  const [tktTitle, setTktTitle] = useState('');
  const [tktDesc, setTktDesc] = useState('');
  const [tktCategory, setTktCategory] = useState<string>('Pelayanan publik');
  const [tktTierId, setTktTierId] = useState<number>(11);
  const [tktOfficerNote, setTktOfficerNote] = useState('');
  const [extraInfoDraft, setExtraInfoDraft] = useState('');

  // Live question state
  const [selectedLiveId, setSelectedLiveId] = useState<string>('live-1');
  const [liveQuestionDraft, setLiveQuestionDraft] = useState('');
  const [registeredLiveIds, setRegisteredLiveIds] = useState<string[]>(['live-1']);

  // AI Assistant state
  const [aiInput, setAiInput] = useState('');

  useEffect(() => {
    writeStorage(PKP_STORAGE.posts, posts);
  }, [posts]);
  useEffect(() => {
    writeStorage(PKP_STORAGE.tickets, tickets);
  }, [tickets]);
  useEffect(() => {
    writeStorage(PKP_STORAGE.bookmarks, bookmarks);
  }, [bookmarks]);
  useEffect(() => {
    writeStorage(PKP_STORAGE.follows, follows);
  }, [follows]);
  useEffect(() => {
    writeStorage(PKP_STORAGE.live, liveSessions);
  }, [liveSessions]);

  const accountMap = useMemo(() => {
    const map: Record<string, OfficialAccount> = {};
    for (const acc of OFFICIAL_ACCOUNTS) map[acc.id] = acc;
    return map;
  }, []);

  const visiblePosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((item) => {
      if (scopeFilter !== 'semua' && item.scope !== scopeFilter) return false;
      if (showSavedOnly && !bookmarks.includes(item.id)) return false;
      if (q) {
        const hay = `${item.author} ${item.role} ${item.category} ${item.text} ${item.ticketCode ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [posts, scopeFilter, showSavedOnly, bookmarks, searchQuery]);

  const visibleTickets = useMemo(() => {
    return tickets.filter((t) =>
      ticketFilterStatus === 'semua' ? true : t.status === ticketFilterStatus
    );
  }, [tickets, ticketFilterStatus]);

  const selectedTicket = useMemo(
    () => tickets.find((t) => t.id === selectedTicketId) || null,
    [tickets, selectedTicketId]
  );

  const aiAnalysis = useMemo(
    () => suggestRoutingForAspiration(aiInput, tickets),
    [aiInput, tickets]
  );

  if (!isOpen) return null;

  const handleToggleFollow = (accId: string, name: string) => {
    soundEngine.playClick();
    setFollows((prev) => {
      const exists = prev.includes(accId);
      onOpenToast(exists ? `Berhenti mengikuti ${name}.` : `Mengikuti kanal ${name}.`);
      return exists ? prev.filter((x) => x !== accId) : [...prev, accId];
    });
  };

  const handleToggleBookmark = (postId: string) => {
    soundEngine.playClick();
    setBookmarks((prev) => {
      const exists = prev.includes(postId);
      onOpenToast(exists ? 'Dihapus dari tersimpan.' : 'Aspirasi disimpan.');
      return exists ? prev.filter((x) => x !== postId) : [...prev, postId];
    });
  };

  const handleSharePost = (post: PublicFeedPost) => {
    soundEngine.playClick();
    const shareText = `[GENVAR WORD · Pusat Komunikasi Publik] ${post.author}: ${post.text}${post.ticketCode ? ` (Tiket: ${post.ticketCode})` : ''}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(shareText).catch(() => undefined);
    }
    onOpenToast('Tautan & ringkasan aspirasi disalin untuk dibagikan.');
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPost.trim()) return;
    soundEngine.playCoinChime();
    const { redacted, foundPrivate } = redactPrivateData(newPost.trim());
    const tier = GOV_24_TIERS.find((t) => t.id === newPostTier) || GOV_24_TIERS[0];
    const targetAcc = (tier.accountId && accountMap[tier.accountId]) || OFFICIAL_ACCOUNTS[0];
    const ticketCode = `GW-PKP-2026-${String(Math.floor(1000 + Math.random() * 8999))}`;
    const nowLabel = 'Baru saja';

    const createdPost: PublicFeedPost = {
      id: `pub-${Date.now()}`,
      accountId: targetAcc.id,
      author: 'Anda (Masyarakat GENVAR WORD)',
      role: `Aspirasi → ${tier.label}`,
      flag: '🇮🇩',
      scope: scopeFilter === 'semua' ? tier.scope : scopeFilter,
      verification: 'komunitas',
      time: nowLabel,
      category: newPostCategory,
      text: redacted,
      likes: 1,
      liked: true,
      ticketCode,
      ticketStatus: 'Terkirim',
      comments: [],
    };

    const createdTicket: AspirationTicket = {
      id: `tkt-${Date.now()}`,
      code: ticketCode,
      title: redacted.length > 56 ? `${redacted.slice(0, 56).trim()}...` : redacted,
      description: redacted,
      category: newPostCategory,
      scope: tier.scope,
      targetTierId: tier.id,
      targetLabel: targetAcc.name,
      escalationPath: `Warga → ${tier.label}`,
      status: 'Terkirim',
      createdAt: 'Baru saja',
      updatedAt: 'Baru saja',
      privacyRedacted: foundPrivate,
    };

    setPosts((prev) => [createdPost, ...prev]);
    setTickets((prev) => [createdTicket, ...prev]);
    setNewPost('');
    onOpenToast(
      foundPrivate
        ? `Aspirasi terkirim (${ticketCode}). Data NIK/No. HP disamarkan otomatis.`
        : `Aspirasi terkirim dengan tiket ${ticketCode}!`
    );
  };

  const handleCreateDetailedTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tktTitle.trim() || !tktDesc.trim()) {
      onOpenToast('Mohon lengkapi judul dan uraian aspirasi.');
      return;
    }
    soundEngine.playCoinChime();
    const safeTitle = redactPrivateData(tktTitle.trim());
    const safeDesc = redactPrivateData(tktDesc.trim());
    const tier = GOV_24_TIERS.find((t) => t.id === tktTierId) || GOV_24_TIERS[0];
    const targetAcc = (tier.accountId && accountMap[tier.accountId]) || OFFICIAL_ACCOUNTS[0];
    const code = `GW-PKP-2026-${String(Math.floor(1000 + Math.random() * 8999))}`;

    const chain =
      tier.scope === 'kampung'
        ? `Warga → RT → RW → ${tier.label}`
        : tier.scope === 'kota'
        ? `Warga → RT → RW → Kelurahan → Camat → ${tier.label}`
        : tier.scope === 'provinsi'
        ? `Warga → Wali Kota/Bupati → ${tier.label}`
        : tier.scope === 'dunia'
        ? `Warga → Forum Antarnegara → Kemenlu`
        : `Warga → Instansi Nasional → ${tier.label}`;

    const created: AspirationTicket = {
      id: `tkt-${Date.now()}`,
      code,
      title: safeTitle.redacted,
      description: safeDesc.redacted,
      category: tktCategory,
      scope: tier.scope,
      targetTierId: tier.id,
      targetLabel: targetAcc.name,
      escalationPath: chain,
      status: 'Terkirim',
      createdAt: 'Baru saja',
      updatedAt: 'Baru saja',
      privacyRedacted: safeTitle.foundPrivate || safeDesc.foundPrivate,
    };

    setTickets((prev) => [created, ...prev]);
    setTktTitle('');
    setTktDesc('');
    setSelectedTicketId(created.id);
    onOpenToast(`Tiket resmi dibuat: ${code}`);
  };

  const handleUpdateTicketStatus = (ticketId: string, status: TicketStatus) => {
    soundEngine.playClick();
    const note = tktOfficerNote.trim();
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              status,
              updatedAt: 'Baru saja',
              noteFromOfficer: note || t.noteFromOfficer,
            }
          : t
      )
    );
    setPosts((prev) =>
      prev.map((p) => {
        const targetTicket = tickets.find((tk) => tk.id === ticketId);
        if (!targetTicket || p.ticketCode !== targetTicket.code) return p;
        return {
          ...p,
          ticketStatus: status,
          officialReply: note
            ? { by: `${targetTicket.targetLabel} (Simulasi Petugas)`, text: note, time: 'Baru saja' }
            : p.officialReply,
        };
      })
    );
    setTktOfficerNote('');
    onOpenToast(`Status tiket diperbarui ke "${status}".`);
  };

  const handleAddCitizenInfo = (ticketId: string) => {
    if (!extraInfoDraft.trim()) return;
    soundEngine.playClick();
    const safe = redactPrivateData(extraInfoDraft.trim());
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              extraCitizenNote: safe.redacted,
              status: 'Menunggu pemeriksaan',
              updatedAt: 'Baru saja',
            }
          : t
      )
    );
    setExtraInfoDraft('');
    onOpenToast('Informasi tambahan terkirim. Tiket menunggu pemeriksaan ulang.');
  };

  const handleSendReply = (itemId: string) => {
    if (!replyDraft.trim()) return;
    soundEngine.playClick();
    const safe = redactPrivateData(replyDraft.trim());
    setPosts((prev) =>
      prev.map((it) =>
        it.id === itemId
          ? {
              ...it,
              comments: [
                ...it.comments,
                { id: `rc-${Date.now()}`, by: 'Anda', text: safe.redacted, time: 'Baru saja' },
              ],
            }
          : it
      )
    );
    setReplyDraft('');
    setReplyingId(null);
    onOpenToast('Komentar terkirim ke utas komunikasi publik.');
  };

  const handleAskLiveQuestion = (sessionId: string) => {
    if (!liveQuestionDraft.trim()) return;
    soundEngine.playClick();
    const safe = redactPrivateData(liveQuestionDraft.trim());
    setLiveSessions((prev) =>
      prev.map((s) =>
        s.id === sessionId
          ? {
              ...s,
              questions: [
                { id: `lq-${Date.now()}`, by: 'Anda (Warga)', text: safe.redacted, status: 'moderasi' },
                ...s.questions,
              ],
            }
          : s
      )
    );
    setLiveQuestionDraft('');
    onOpenToast('Pertanyaan masuk antrean moderasi Live Aspirasi.');
  };

  const activeLiveStripAccounts = OFFICIAL_ACCOUNTS.filter((a) => a.isLiveStrip);

  const openAccountById = (accountId?: string) => {
    const acc = (accountId && accountMap[accountId]) || OFFICIAL_ACCOUNTS[0];
    setSelectedAccount(acc);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-slate-50 text-slate-900"
      role="dialog"
      aria-modal="true"
      aria-label="Pusat Komunikasi Publik"
    >
      {/* HEADER (Hijau Emerald & Putih) */}
      <header className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-emerald-700 text-white px-3 py-2.5 shrink-0 shadow-sm">
        <div className="mx-auto max-w-5xl flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            aria-label="Kembali"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full hover:bg-white/15 transition"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <div className="min-w-0 text-center flex-1">
            <h2 className="font-display text-sm sm:text-base font-extrabold tracking-tight truncate">
              Pusat Komunikasi Publik
            </h2>
            <p className="text-[10px] sm:text-[11px] text-emerald-100 truncate">
              Kampung · Kota · Daerah · Presiden · Pejabat · Antar Negara
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setShow24Menu(true);
              }}
              aria-label="Buka 24 Menu Tingkatan Pemerintahan"
              className="rounded-full bg-white/15 hover:bg-white/25 px-2.5 py-1.5 text-[10px] font-extrabold text-white transition"
            >
              24 Menu
            </button>
            {onOpenStatusSheet && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onOpenStatusSheet();
                }}
                aria-label="Atur visibilitas status aktif"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"
              >
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-300 ring-2 ring-white" />
              </button>
            )}
          </div>
        </div>

        {/* Navigation Sub-Tabs */}
        <nav className="mx-auto max-w-5xl mt-2 flex items-center gap-1 overflow-x-auto gw-no-scrollbar pb-0.5">
          {[
            { id: 'beranda' as HubTab, label: 'Beranda', icon: Landmark },
            { id: 'direktori' as HubTab, label: '24 Tingkatan', icon: Building2 },
            { id: 'tiket' as HubTab, label: `Tiket (${tickets.length})`, icon: Ticket },
            { id: 'live' as HubTab, label: 'Live Aspirasi', icon: Radio },
            { id: 'sistem' as HubTab, label: 'AI & Sistem', icon: Sparkles },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setActiveTab(tab.id);
                }}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                  active
                    ? 'bg-white text-emerald-900 shadow-xs'
                    : 'text-emerald-50 hover:bg-white/15'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* BODY */}
      <div className="mx-auto w-full max-w-5xl flex-1 overflow-y-auto px-3 sm:px-4 py-4 space-y-4">
        {/* ================= TAB 1: BERANDA ================= */}
        {activeTab === 'beranda' && (
          <>
            {/* Transparency Banner */}
            <div className="flex items-start gap-2 rounded-2xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-[11px] text-emerald-950">
              <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
              <p className="leading-snug">
                <strong className="font-extrabold">Transparansi Verifikasi:</strong>{' '}
                Akun contoh berlabel <span className="font-bold">Simulasi</span> atau{' '}
                <span className="font-bold">Komunitas</span>. Setiap instansi memakai lambang SVG unik berbeda (tanpa foto wajah AI), dan NIK/No. HP otomatis disamarkan saat Anda mengirim aspirasi.
              </p>
            </div>

            {/* Official Portraits Strip (Unique Emblems) */}
            <section className="rounded-2xl bg-white p-3.5 border border-emerald-100 shadow-xs space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-800">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  Foto Resmi &amp; Live Aspirasi
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab('live')}
                  className="text-[10px] font-bold text-emerald-700 hover:underline"
                >
                  24 jam terbuka →
                </button>
              </div>
              <div className="flex items-center gap-3 overflow-x-auto gw-no-scrollbar pb-1">
                {activeLiveStripAccounts.map((acc) => (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedAccount(acc);
                    }}
                    className="relative flex w-16 flex-col items-center gap-1 shrink-0 group"
                  >
                    <UniqueOfficialEmblem account={acc} />
                    {acc.hasLiveBadge && (
                      <span className="absolute -top-0.5 right-0 rounded-full bg-rose-600 px-1 py-[1px] text-[8px] font-black text-white shadow">
                        LIVE
                      </span>
                    )}
                    <span className="w-full truncate text-center text-[10px] font-bold text-slate-700 group-hover:text-emerald-700">
                      {acc.shortLabel}
                    </span>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setShow24Menu(true)}
                  className="flex w-16 flex-col items-center gap-1 shrink-0"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-dashed border-emerald-300 bg-emerald-50 text-emerald-700 font-black text-xs">
                    24+
                  </span>
                  <span className="text-[10px] font-bold text-emerald-800">Semua</span>
                </button>
              </div>
            </section>

            {/* Quick Composer */}
            <form
              onSubmit={handleCreatePost}
              className="rounded-2xl bg-white p-3.5 border border-slate-200 shadow-xs space-y-2.5"
            >
              <textarea
                rows={2}
                value={newPost}
                onChange={(e) => setNewPost(e.target.value)}
                placeholder="Tulis aspirasi dari kampung, kota, daerah, Indonesia hingga antar negara..."
                className="w-full resize-none rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
              />
              <div className="flex flex-wrap items-center gap-2 justify-between">
                <div className="flex flex-wrap items-center gap-1.5">
                  <select
                    aria-label="Pilih instansi tujuan"
                    value={newPostTier}
                    onChange={(e) => setNewPostTier(Number(e.target.value))}
                    className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-900 focus:outline-none"
                  >
                    {GOV_24_TIERS.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.id}. {t.shortLabel}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Pilih kategori aspirasi"
                    value={newPostCategory}
                    onChange={(e) => setNewPostCategory(e.target.value)}
                    className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-bold text-slate-700 focus:outline-none"
                  >
                    {PRESIDENTIAL_12_CHANNELS.map((ch) => (
                      <option key={ch} value={ch}>
                        {ch}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-600 shadow-xs"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Kirim Aspirasi</span>
                </button>
              </div>
              <p className="text-[10px] text-slate-400 flex items-center gap-1">
                <Lock className="h-3 w-3 text-emerald-600" />
                <span>Otomatis mendapat nomor tiket 9 status · NIK &amp; No. HP terlindungi</span>
              </p>
            </form>

            {/* Search + Scope Filter Chips */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari instansi, pengumuman, kategori, atau nomor tiket..."
                    className="w-full rounded-full border border-slate-200 bg-white pl-8 pr-8 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Hapus pencarian"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setShowSavedOnly((v) => !v);
                  }}
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold border transition ${
                    showSavedOnly
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-emerald-50'
                  }`}
                >
                  <Bookmark className={`h-3.5 w-3.5 ${showSavedOnly ? 'fill-current' : ''}`} />
                  <span className="hidden sm:inline">Tersimpan</span>
                  <span>({bookmarks.length})</span>
                </button>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto gw-no-scrollbar">
                {[
                  { id: 'semua' as const, label: 'Semua' },
                  { id: 'kampung' as const, label: 'Kampung / Desa' },
                  { id: 'kota' as const, label: 'Kota / Kab' },
                  { id: 'provinsi' as const, label: 'Daerah / Provinsi' },
                  { id: 'indonesia' as const, label: 'Indonesia' },
                  { id: 'dunia' as const, label: 'Antar Negara' },
                ].map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setScopeFilter(c.id);
                    }}
                    className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                      scopeFilter === c.id
                        ? 'bg-emerald-700 text-white'
                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-emerald-50'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Public Feed */}
            <div className="space-y-3 pb-6">
              {visiblePosts.length === 0 ? (
                <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center space-y-2">
                  <p className="text-sm font-bold text-slate-700">Belum ada kiriman pada filter ini.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setScopeFilter('semua');
                      setSearchQuery('');
                      setShowSavedOnly(false);
                    }}
                    className="rounded-full bg-emerald-700 px-4 py-1.5 text-xs font-bold text-white"
                  >
                    Tampilkan Semua
                  </button>
                </div>
              ) : (
                visiblePosts.map((item) => {
                  const acc = accountMap[item.accountId] || OFFICIAL_ACCOUNTS[0];
                  const vMeta = verificationBadgeMeta(item.verification);
                  const saved = bookmarks.includes(item.id);
                  const showEn = !!translatedIds[item.id];
                  return (
                    <article
                      key={item.id}
                      className="rounded-2xl bg-white p-4 border border-slate-200 shadow-xs space-y-3"
                    >
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          onClick={() => openAccountById(item.accountId)}
                          className="shrink-0"
                          aria-label={`Lihat profil ${acc.name}`}
                        >
                          <UniqueOfficialEmblem account={acc} size="sm" />
                        </button>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <button
                              type="button"
                              onClick={() => openAccountById(item.accountId)}
                              className="text-sm font-extrabold text-slate-950 hover:text-emerald-700 text-left"
                            >
                              {item.author}
                            </button>
                            {item.verification === 'resmi_terverifikasi' && (
                              <BadgeCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                            )}
                            <span className={`rounded-full border px-2 py-0.5 text-[9px] font-extrabold ${vMeta.cls}`}>
                              {vMeta.label}
                            </span>
                          </div>
                          <p className="text-[11px] font-medium text-slate-500">
                            {item.role} · {item.category} · {item.time}
                          </p>
                        </div>
                        {item.ticketCode && (
                          <button
                            type="button"
                            onClick={() => {
                              const found = tickets.find((tk) => tk.code === item.ticketCode);
                              setActiveTab('tiket');
                              if (found) setSelectedTicketId(found.id);
                            }}
                            className="shrink-0 rounded-xl bg-emerald-50 border border-emerald-200 px-2 py-1 text-right hover:bg-emerald-100 transition"
                          >
                            <p className="text-[9px] font-black text-emerald-800">{item.ticketCode}</p>
                            {item.ticketStatus && (
                              <p className="text-[8px] font-bold text-emerald-700">{item.ticketStatus}</p>
                            )}
                          </button>
                        )}
                      </div>

                      <p className="text-sm leading-relaxed text-slate-800">
                        {showEn && item.translatedEn ? item.translatedEn : item.text}
                      </p>

                      {item.translatedEn && (
                        <button
                          type="button"
                          onClick={() =>
                            setTranslatedIds((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                          }
                          className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800"
                        >
                          <Languages className="h-3 w-3" />
                          <span>{showEn ? 'Tampilkan Bahasa Indonesia' : 'Terjemahkan ke Inggris (EN)'}</span>
                        </button>
                      )}

                      {/* Mandor & Petugas Lapangan Progress Box */}
                      {item.projectMeta && (
                        <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-3 space-y-2 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 font-extrabold text-amber-900">
                              <HardHat className="h-4 w-4" />
                              Progres Proyek Lapangan ({item.projectMeta.progressPct}%)
                            </span>
                            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                              {item.projectMeta.safetyStatus}
                            </span>
                          </div>
                          <div className="h-2 w-full rounded-full bg-amber-200/70 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-emerald-600"
                              style={{ width: `${item.projectMeta.progressPct}%` }}
                            />
                          </div>
                          <p className="text-[11px] text-slate-700">
                            <strong>Lokasi:</strong> {item.projectMeta.location} · <strong>Jadwal:</strong> {item.projectMeta.schedule}
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <div className="rounded-lg bg-white p-2 border border-amber-100 text-[11px] text-slate-700">
                              {item.projectMeta.beforeNote}
                            </div>
                            <div className="rounded-lg bg-emerald-50 p-2 border border-emerald-200 text-[11px] text-emerald-950">
                              {item.projectMeta.afterNote}
                            </div>
                          </div>
                        </div>
                      )}

                      {item.officialReply && (
                        <div className="rounded-xl bg-emerald-50 border border-emerald-200/80 p-3 space-y-0.5">
                          <p className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-800">
                            <Check className="h-3.5 w-3.5" />
                            <span>Tanggapan Resmi · {item.officialReply.by}</span>
                            <span className="font-normal text-emerald-600">· {item.officialReply.time}</span>
                          </p>
                          <p className="text-xs text-emerald-950 leading-relaxed">
                            {item.officialReply.text}
                          </p>
                        </div>
                      )}

                      {item.comments.length > 0 && (
                        <div className="space-y-1.5 border-l-2 border-emerald-200 pl-3">
                          {item.comments.map((cm) => (
                            <p key={cm.id} className="text-xs text-slate-700">
                              <span className="font-bold text-slate-900">{cm.by}: </span>
                              {cm.text}
                              {cm.time && <span className="text-[10px] text-slate-400"> · {cm.time}</span>}
                            </p>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                        <div className="flex items-center gap-4">
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              setPosts((prev) =>
                                prev.map((it) =>
                                  it.id === item.id
                                    ? {
                                        ...it,
                                        liked: !it.liked,
                                        likes: it.liked ? it.likes - 1 : it.likes + 1,
                                      }
                                    : it
                                )
                              );
                            }}
                            className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                              item.liked ? 'text-rose-600' : 'text-slate-600 hover:text-rose-600'
                            }`}
                          >
                            <Heart className={`h-4 w-4 ${item.liked ? 'fill-current' : ''}`} />
                            <span>{item.likes.toLocaleString('id-ID')}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              setReplyingId(replyingId === item.id ? null : item.id);
                            }}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-emerald-700"
                          >
                            <MessageCircle className="h-4 w-4" />
                            <span>Komentar ({item.comments.length})</span>
                          </button>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleSharePost(item)}
                            aria-label="Bagikan aspirasi"
                            className="flex h-7 w-7 items-center justify-center rounded-full text-slate-500 hover:bg-emerald-50 hover:text-emerald-700"
                          >
                            <Share2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleBookmark(item.id)}
                            aria-label="Simpan aspirasi"
                            className={`flex h-7 w-7 items-center justify-center rounded-full ${
                              saved ? 'text-emerald-700 bg-emerald-50' : 'text-slate-500 hover:bg-emerald-50 hover:text-emerald-700'
                            }`}
                          >
                            <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
                          </button>
                        </div>
                      </div>

                      {replyingId === item.id && (
                        <div className="flex items-center gap-2 pt-1">
                          <input
                            type="text"
                            value={replyDraft}
                            onChange={(e) => setReplyDraft(e.target.value)}
                            placeholder="Tulis tanggapan santun Anda (NIK otomatis disembunyikan)..."
                            className="flex-1 rounded-full bg-slate-100 px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                          />
                          <button
                            type="button"
                            onClick={() => handleSendReply(item.id)}
                            aria-label="Kirim komentar"
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-700 text-white hover:bg-emerald-600"
                          >
                            <Send className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </article>
                  );
                })
              )}
            </div>
          </>
        )}

        {/* ================= TAB 2: 24 TINGKATAN & DIREKTORI ================= */}
        {activeTab === 'direktori' && (
          <div className="space-y-4 pb-6">
            {/* Presidential 12 Aspiration Channels */}
            <section className="rounded-2xl bg-gradient-to-br from-emerald-900 to-emerald-700 text-white p-4 shadow-sm space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-block rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold mb-1">
                    Kantor Presiden RI · 12 Jalur Aspirasi Nasional
                  </span>
                  <h3 className="text-sm sm:text-base font-extrabold">
                    Struktur Nasional hingga RT/RW &amp; Antarnegara
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => openAccountById('acc-presiden')}
                  className="shrink-0 rounded-full bg-white text-emerald-900 px-3 py-1 text-[11px] font-extrabold hover:bg-emerald-50"
                >
                  Profil
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {PRESIDENTIAL_12_CHANNELS.map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => {
                      setTktCategory(ch);
                      setTktTierId(1);
                      setActiveTab('tiket');
                      onOpenToast(`Jalur aspirasi nasional dipilih: ${ch}`);
                    }}
                    className="rounded-full bg-white/15 hover:bg-white/25 border border-white/20 px-2.5 py-1 text-[11px] font-bold transition"
                  >
                    {ch}
                  </button>
                ))}
              </div>
            </section>

            {/* 24 Government Tier Grid */}
            <section className="space-y-2.5">
              <h3 className="text-xs font-extrabold text-emerald-900 uppercase tracking-wide">
                24 Menu Tingkatan Pemerintahan Resmi
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {GOV_24_TIERS.map((tier) => {
                  const acc = (tier.accountId && accountMap[tier.accountId]) || OFFICIAL_ACCOUNTS[0];
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setSelectedAccount(acc);
                      }}
                      className="flex items-start gap-3 rounded-2xl bg-white p-3 border border-slate-200 text-left hover:border-emerald-400 hover:bg-emerald-50/40 transition shadow-xs"
                    >
                      <UniqueOfficialEmblem account={acc} size="sm" showRing={false} />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-extrabold text-slate-900 truncate">
                          {tier.id}. {tier.label}
                        </p>
                        <p className="text-[10px] text-slate-500 line-clamp-2 mt-0.5">
                          {tier.description}
                        </p>
                      </div>
                      <ChevronRight className="h-4 w-4 text-slate-300 shrink-0 mt-1" />
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 29+ Kementerian RI */}
            <section className="rounded-2xl bg-white p-4 border border-slate-200 shadow-xs space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold text-emerald-900">
                  Direktori {MINISTRIES_RI_29.length} Kementerian RI (Kabinet Dinamis)
                </h3>
                <button
                  type="button"
                  onClick={() => setShowAllMinistries((v) => !v)}
                  className="text-[11px] font-bold text-emerald-700 hover:underline"
                >
                  {showAllMinistries ? 'Ringkas' : 'Lihat Semua'}
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(showAllMinistries ? MINISTRIES_RI_29 : MINISTRIES_RI_29.slice(0, 12)).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setTktTierId(3);
                      setTktTitle(`Aspirasi untuk Kementerian ${m}`);
                      setActiveTab('tiket');
                    }}
                    className="rounded-full border border-emerald-200 bg-emerald-50/70 px-2.5 py-1 text-[11px] font-semibold text-emerald-900 hover:bg-emerald-100"
                  >
                    {m}
                  </button>
                ))}
              </div>
            </section>

            {/* 11 Lembaga Negara */}
            <section className="rounded-2xl bg-white p-4 border border-slate-200 shadow-xs space-y-2.5">
              <h3 className="text-xs font-extrabold text-emerald-900">
                Lembaga Negara ({STATE_AGENCIES_LIST.length})
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                {STATE_AGENCIES_LIST.map((ag) => (
                  <button
                    key={ag}
                    type="button"
                    onClick={() => {
                      setTktTierId(4);
                      setTktTitle(`Laporan / Aspirasi ke ${ag}`);
                      setActiveTab('tiket');
                    }}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left text-[11px] font-bold text-slate-800 hover:border-emerald-400 hover:bg-emerald-50"
                  >
                    {ag}
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* ================= TAB 3: TIKET & ESKALASI 9 STATUS ================= */}
        {activeTab === 'tiket' && (
          <div className="space-y-4 pb-6">
            {/* Visual Escalation Path */}
            <section className="rounded-2xl bg-white p-4 border border-emerald-200 shadow-xs space-y-2">
              <h3 className="text-xs font-extrabold text-emerald-900">
                Jalur Aspirasi Berjenjang (Atau Langsung ke Instansi Berwenang)
              </h3>
              <div className="flex items-center gap-1 overflow-x-auto gw-no-scrollbar py-1">
                {ESCALATION_CHAIN.map((step, i) => (
                  <React.Fragment key={step}>
                    <span className="shrink-0 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[10px] font-bold text-emerald-900">
                      {step}
                    </span>
                    {i < ESCALATION_CHAIN.length - 1 && (
                      <ChevronRight className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                    )}
                  </React.Fragment>
                ))}
              </div>
            </section>

            {/* Ticket Composer */}
            <form
              onSubmit={handleCreateDetailedTicket}
              className="rounded-2xl bg-white p-4 border border-slate-200 shadow-xs space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-slate-900">Buat Tiket Aspirasi Resmi</h3>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                  <Lock className="h-3 w-3" /> NIK Disamarkan
                </span>
              </div>
              <input
                type="text"
                value={tktTitle}
                onChange={(e) => setTktTitle(e.target.value)}
                placeholder="Judul singkat aspirasi / laporan fasilitas umum..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
              />
              <textarea
                rows={3}
                value={tktDesc}
                onChange={(e) => setTktDesc(e.target.value)}
                placeholder="Uraikan lokasi, kronologi, dan usulan solusi. Nomor NIK atau HP yang tertulis akan otomatis dilindungi."
                className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <select
                  value={tktTierId}
                  onChange={(e) => setTktTierId(Number(e.target.value))}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none"
                >
                  {GOV_24_TIERS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.id}. {t.label}
                    </option>
                  ))}
                </select>
                <select
                  value={tktCategory}
                  onChange={(e) => setTktCategory(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none"
                >
                  {PRESIDENTIAL_12_CHANNELS.map((ch) => (
                    <option key={ch} value={ch}>
                      {ch}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-5 py-2 text-xs font-extrabold text-white hover:bg-emerald-600"
                >
                  <Ticket className="h-3.5 w-3.5" />
                  <span>Terbitkan Nomor Tiket</span>
                </button>
              </div>
            </form>

            {/* Status Filter Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto gw-no-scrollbar">
              <button
                type="button"
                onClick={() => setTicketFilterStatus('semua')}
                className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold ${
                  ticketFilterStatus === 'semua'
                    ? 'bg-emerald-700 text-white'
                    : 'bg-white border border-slate-200 text-slate-600'
                }`}
              >
                Semua ({tickets.length})
              </button>
              {TICKET_STATUS_ORDER.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setTicketFilterStatus(st)}
                  className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold ${
                    ticketFilterStatus === st
                      ? 'bg-emerald-700 text-white'
                      : 'bg-white border border-slate-200 text-slate-600'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            {/* Ticket List + Detail */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <div className="space-y-2.5">
                {visibleTickets.map((t) => {
                  const selected = t.id === selectedTicketId;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setSelectedTicketId(t.id);
                      }}
                      className={`w-full rounded-2xl border p-3.5 text-left transition shadow-xs ${
                        selected
                          ? 'bg-emerald-50/70 border-emerald-500'
                          : 'bg-white border-slate-200 hover:border-emerald-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-[11px] font-black text-emerald-800">{t.code}</span>
                        <span className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold ${ticketStatusBadge(t.status)}`}>
                          {t.status}
                        </span>
                      </div>
                      <p className="text-xs font-extrabold text-slate-900">{t.title}</p>
                      <p className="text-[11px] text-slate-500 mt-1">
                        {t.targetLabel} · {t.category}
                      </p>
                    </button>
                  );
                })}
              </div>

              {selectedTicket ? (
                <div className="rounded-2xl bg-white border border-emerald-200 p-4 shadow-xs space-y-3 h-fit">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[10px] font-black text-emerald-700">{selectedTicket.code}</p>
                      <h4 className="text-sm font-extrabold text-slate-950">{selectedTicket.title}</h4>
                    </div>
                    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${ticketStatusBadge(selectedTicket.status)}`}>
                      {selectedTicket.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">{selectedTicket.description}</p>
                  <p className="text-[11px] text-slate-500">
                    <strong>Jalur:</strong> {selectedTicket.escalationPath}
                  </p>
                  {selectedTicket.privacyRedacted && (
                    <p className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-800">
                      <Lock className="h-3 w-3" /> Perlindungan data pribadi aktif
                    </p>
                  )}

                  {/* 9-Status Stepper */}
                  <div className="space-y-1 pt-1">
                    <p className="text-[10px] font-extrabold uppercase text-slate-500">
                      Tahapan 9 Status Nyata
                    </p>
                    <div className="grid grid-cols-1 gap-1">
                      {TICKET_STATUS_ORDER.map((st, idx) => {
                        const activeIdx = TICKET_STATUS_ORDER.indexOf(selectedTicket.status);
                        const done = idx <= activeIdx;
                        return (
                          <div
                            key={st}
                            className={`flex items-center gap-2 rounded-lg px-2.5 py-1 text-[11px] ${
                              selectedTicket.status === st
                                ? 'bg-emerald-700 text-white font-extrabold'
                                : done
                                ? 'bg-emerald-50 text-emerald-800 font-semibold'
                                : 'bg-slate-50 text-slate-400'
                            }`}
                          >
                            <span className="w-4 text-center font-black">{idx + 1}</span>
                            <span>{st}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {selectedTicket.noteFromOfficer && (
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-2.5 text-xs text-emerald-950">
                      <strong>Catatan Petugas:</strong> {selectedTicket.noteFromOfficer}
                    </div>
                  )}

                  {selectedTicket.extraCitizenNote && (
                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 text-xs text-slate-800">
                      <strong>Info Tambahan Warga:</strong> {selectedTicket.extraCitizenNote}
                    </div>
                  )}

                  {selectedTicket.status === 'Membutuhkan informasi tambahan' && (
                    <div className="space-y-2 pt-2 border-t border-slate-100">
                      <input
                        type="text"
                        value={extraInfoDraft}
                        onChange={(e) => setExtraInfoDraft(e.target.value)}
                        placeholder="Lengkapi informasi tambahan yang diminta petugas..."
                        className="w-full rounded-xl border border-amber-300 bg-amber-50/40 px-3 py-2 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddCitizenInfo(selectedTicket.id)}
                        className="w-full rounded-full bg-amber-600 py-1.5 text-xs font-extrabold text-white hover:bg-amber-700"
                      >
                        Kirim Informasi Tambahan
                      </button>
                    </div>
                  )}

                  {/* Officer Dashboard Simulation */}
                  <div className="space-y-2 pt-3 border-t border-slate-200">
                    <p className="text-[10px] font-extrabold text-slate-500 uppercase">
                      Simulasi Dashboard Petugas (Ubah Status)
                    </p>
                    <input
                      type="text"
                      value={tktOfficerNote}
                      onChange={(e) => setTktOfficerNote(e.target.value)}
                      placeholder="Catatan tindak lanjut resmi (opsional)..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {TICKET_STATUS_ORDER.map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => handleUpdateTicketStatus(selectedTicket.id, st)}
                          className="rounded-full border border-emerald-200 bg-white px-2.5 py-1 text-[10px] font-bold text-emerald-900 hover:bg-emerald-700 hover:text-white transition"
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl bg-white border border-dashed border-slate-300 p-8 text-center text-xs text-slate-500 flex items-center justify-center">
                  Pilih salah satu tiket untuk melihat progres 9 status dan riwayat eskalasi.
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= TAB 4: LIVE ASPIRASI ================= */}
        {activeTab === 'live' && (
          <div className="space-y-4 pb-6">
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs text-emerald-950 flex items-start gap-2">
              <Radio className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
              <p>
                <strong>Live Aspirasi Terjadwal (Simulasi):</strong> Seluruh sesi menampilkan jadwal, pendaftaran, antrean pertanyaan termoderasi, serta ringkasan arsip. Tidak ada siaran/akun palsu.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {liveSessions.map((ses) => {
                const isReg = registeredLiveIds.includes(ses.id);
                const selected = selectedLiveId === ses.id;
                return (
                  <article
                    key={ses.id}
                    className={`rounded-2xl bg-white border p-4 space-y-3 shadow-xs ${
                      selected ? 'border-emerald-500' : 'border-slate-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span
                          className={`inline-block rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase mb-1 ${
                            ses.status === 'arsip'
                              ? 'bg-slate-200 text-slate-700'
                              : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {ses.status === 'arsip' ? 'Arsip Ringkasan' : 'Terjadwal'}
                        </span>
                        <h3 className="text-sm font-extrabold text-slate-950">{ses.title}</h3>
                        <p className="text-[11px] font-medium text-emerald-800">{ses.hostName}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => openAccountById(ses.hostAccountId)}
                        className="shrink-0"
                      >
                        <UniqueOfficialEmblem account={accountMap[ses.hostAccountId] || OFFICIAL_ACCOUNTS[0]} size="sm" showRing={false} />
                      </button>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{ses.summary}</p>
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-emerald-700" /> {ses.schedule}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-emerald-700" /> {ses.registeredCount.toLocaleString('id-ID')} peserta
                      </span>
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      {ses.status !== 'arsip' && (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            setRegisteredLiveIds((prev) =>
                              prev.includes(ses.id) ? prev.filter((x) => x !== ses.id) : [...prev, ses.id]
                            );
                            onOpenToast(
                              isReg
                                ? `Pendaftaran dibatalkan untuk ${ses.title}.`
                                : `Terdaftar di sesi ${ses.title}.`
                            );
                          }}
                          className={`flex-1 rounded-full py-1.5 text-xs font-extrabold transition ${
                            isReg
                              ? 'bg-emerald-100 text-emerald-900'
                              : 'bg-emerald-700 text-white hover:bg-emerald-600'
                          }`}
                        >
                          {isReg ? 'Terdaftar ✓' : 'Daftar Sesi'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setSelectedLiveId(ses.id)}
                        className="flex-1 rounded-full border border-emerald-200 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-50"
                      >
                        Antrean Pertanyaan ({ses.questions.length})
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Selected Live Q&A Queue */}
            {(() => {
              const activeSes = liveSessions.find((s) => s.id === selectedLiveId);
              if (!activeSes) return null;
              return (
                <section className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3 shadow-xs">
                  <h3 className="text-sm font-extrabold text-slate-900">
                    Antrean Pertanyaan Termoderasi · {activeSes.title}
                  </h3>
                  {activeSes.status !== 'arsip' && (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={liveQuestionDraft}
                        onChange={(e) => setLiveQuestionDraft(e.target.value)}
                        placeholder="Ajukan pertanyaan untuk sesi Live Aspirasi ini..."
                        className="flex-1 rounded-full bg-slate-100 px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                      />
                      <button
                        type="button"
                        onClick={() => handleAskLiveQuestion(activeSes.id)}
                        className="rounded-full bg-emerald-700 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-600"
                      >
                        Kirim
                      </button>
                    </div>
                  )}
                  <div className="space-y-2">
                    {activeSes.questions.length === 0 ? (
                      <p className="text-xs text-slate-400">Belum ada pertanyaan pada sesi arsip ini.</p>
                    ) : (
                      activeSes.questions.map((q) => (
                        <div key={q.id} className="rounded-xl bg-slate-50 border border-slate-100 p-3 text-xs space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-slate-900">{q.by}</span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                                q.status === 'disetujui'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {q.status === 'disetujui' ? 'Disetujui Moderator' : 'Menunggu Moderasi'}
                            </span>
                          </div>
                          <p className="text-slate-700">{q.text}</p>
                        </div>
                      ))
                    )}
                  </div>
                </section>
              );
            })()}
          </div>
        )}

        {/* ================= TAB 5: AI ASISTEN LOKAL, VERIFIKASI & 25 ENTITAS DB ================= */}
        {activeTab === 'sistem' && (
          <div className="space-y-4 pb-6">
            {/* Local AI Assistant */}
            <section className="rounded-2xl bg-white border border-emerald-200 p-4 shadow-xs space-y-3">
              <div className="flex items-start gap-2">
                <Sparkles className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-extrabold text-slate-950">
                    AI Asisten Komunikasi Publik (Lokal &amp; Transparan)
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Mengelompokkan aspirasi, menyarankan instansi berwenang, mendeteksi duplikasi tiket, dan membuat ringkasan. <strong>AI bukan pejabat</strong>, tidak membuat keputusan resmi, dan tidak menjanjikan anggaran.
                  </p>
                </div>
              </div>
              <textarea
                rows={3}
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                placeholder="Tempelkan teks aspirasi warga untuk dianalisis (contoh: lampu jalan gang RT 02 mati sejak hujan...)"
                className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
              />
              {aiInput.trim() && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 space-y-2 text-xs text-emerald-950">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-emerald-700 text-white px-2.5 py-0.5 text-[10px] font-bold">
                      Kategori: {aiAnalysis.category}
                    </span>
                    <span className="rounded-full bg-white border border-emerald-300 px-2.5 py-0.5 text-[10px] font-bold text-emerald-900">
                      Tujuan: {aiAnalysis.targetAccount.name}
                    </span>
                  </div>
                  <p>
                    <strong>Ringkasan:</strong> {aiAnalysis.summary}
                  </p>
                  <p>
                    <strong>Rekomendasi Jalur:</strong> {aiAnalysis.escalationPath}
                  </p>
                  {aiAnalysis.duplicateMatch && (
                    <div className="rounded-lg bg-amber-50 border border-amber-300 p-2 text-amber-900">
                      <strong>Potensi Duplikasi Terdeteksi:</strong> Mirip dengan tiket{' '}
                      <span className="font-black">{aiAnalysis.duplicateMatch.code}</span> (
                      {aiAnalysis.duplicateMatch.title}).
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* Verification & Privacy Policy */}
            <section className="rounded-2xl bg-white border border-slate-200 p-4 shadow-xs space-y-2.5">
              <div className="flex items-center gap-2">
                <FileCheck2 className="h-4 w-4 text-emerald-700" />
                <h3 className="text-sm font-extrabold text-slate-900">
                  Verifikasi Kewenangan &amp; Keamanan Privasi
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3">
                  <p className="font-extrabold text-emerald-900">Dokumen Kewenangan</p>
                  <p className="text-[11px] text-emerald-800 mt-1">
                    Akun resmi baru mendapat lencana Terverifikasi setelah SK &amp; surat tugas diperiksa.
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                  <p className="font-extrabold text-slate-900">Masking NIK &amp; No. HP</p>
                  <p className="text-[11px] text-slate-600 mt-1">
                    16 digit NIK dan nomor ponsel Indonesia disamarkan otomatis sebelum tampil ke publik.
                  </p>
                </div>
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3">
                  <p className="font-extrabold text-amber-900">Batas Mandor &amp; AI</p>
                  <p className="text-[11px] text-amber-800 mt-1">
                    Mandor hanya melapor progres proyek lapangan; AI hanya membantu klasifikasi lokal.
                  </p>
                </div>
              </div>
            </section>

            {/* 25 Database Entities */}
            <section className="rounded-2xl bg-white border border-slate-200 p-4 shadow-xs space-y-2.5">
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4 text-emerald-700" />
                <h3 className="text-sm font-extrabold text-slate-900">
                  Struktur {DB_25_ENTITIES.length} Entitas Database Pusat Komunikasi Publik
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {DB_25_ENTITIES.map((ent, idx) => (
                  <div
                    key={ent.name}
                    className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-[11px] font-black text-emerald-900 truncate">
                        {idx + 1}. {ent.name}
                      </p>
                      <p className="text-[10px] text-slate-500 truncate">{ent.recordsLabel}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-white border border-slate-200 px-2 py-0.5 text-[9px] font-bold text-slate-600">
                      {ent.group}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>

      {/* ================= MODAL: 24 MENU TINGKATAN ================= */}
      {show24Menu && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3"
          role="dialog"
          aria-modal="true"
          aria-label="24 Menu Tingkatan Pemerintahan"
        >
          <div className="w-full max-w-2xl max-h-[85vh] flex flex-col rounded-3xl bg-white overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 bg-emerald-800 text-white">
              <div>
                <h3 className="text-sm font-extrabold">24 Menu Tingkatan Pemerintahan</h3>
                <p className="text-[10px] text-emerald-100">Presiden RI hingga RT/RW, Mandor &amp; Antarnegara</p>
              </div>
              <button
                type="button"
                onClick={() => setShow24Menu(false)}
                aria-label="Tutup menu 24 tingkatan"
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/20"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-y-auto p-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {GOV_24_TIERS.map((tier) => {
                const acc = (tier.accountId && accountMap[tier.accountId]) || OFFICIAL_ACCOUNTS[0];
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => {
                      setShow24Menu(false);
                      setSelectedAccount(acc);
                    }}
                    className="flex items-center gap-2.5 rounded-2xl border border-slate-200 p-2.5 text-left hover:border-emerald-400 hover:bg-emerald-50/50 transition"
                  >
                    <UniqueOfficialEmblem account={acc} size="sm" showRing={false} />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-extrabold text-slate-900 truncate">
                        {tier.id}. {tier.label}
                      </p>
                      <p className="text-[10px] text-slate-500 truncate">{tier.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: PROFIL AKUN RESMI UNIK ================= */}
      {selectedAccount && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3"
          role="dialog"
          aria-modal="true"
          aria-label={selectedAccount.name}
        >
          <div className="w-full max-w-md rounded-3xl bg-white overflow-hidden shadow-2xl">
            <div className="bg-gradient-to-r from-emerald-900 to-emerald-700 p-4 text-white flex items-start justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <UniqueOfficialEmblem account={selectedAccount} size="lg" />
                <div className="min-w-0">
                  <h3 className="text-sm font-extrabold leading-snug">{selectedAccount.name}</h3>
                  <p className="text-[11px] text-emerald-100">{selectedAccount.roleTitle}</p>
                  <span className="mt-1 inline-block rounded-full bg-white/20 px-2 py-0.5 text-[9px] font-bold">
                    {verificationBadgeMeta(selectedAccount.verification).label}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAccount(null)}
                aria-label="Tutup profil"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full hover:bg-white/20"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-4 space-y-3 text-xs">
              <p className="text-slate-700 leading-relaxed">{selectedAccount.bio}</p>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-slate-50 border border-slate-100 p-2.5">
                  <p className="text-[10px] text-slate-400">Wilayah Tugas</p>
                  <p className="font-bold text-slate-900">{selectedAccount.region}</p>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-100 p-2.5">
                  <p className="text-[10px] text-slate-400">Target Respons</p>
                  <p className="font-bold text-emerald-800">{selectedAccount.responseSla}</p>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-100 p-2.5">
                  <p className="text-[10px] text-slate-400">Masa / Status</p>
                  <p className="font-bold text-slate-900">{selectedAccount.term}</p>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-100 p-2.5">
                  <p className="text-[10px] text-slate-400">Negara</p>
                  <p className="font-bold text-slate-900">{selectedAccount.flag} {selectedAccount.country}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => handleToggleFollow(selectedAccount.id, selectedAccount.name)}
                  className={`flex-1 rounded-full py-2 text-xs font-extrabold transition ${
                    follows.includes(selectedAccount.id)
                      ? 'bg-emerald-100 text-emerald-900'
                      : 'bg-white border border-emerald-600 text-emerald-800 hover:bg-emerald-50'
                  }`}
                >
                  {follows.includes(selectedAccount.id) ? 'Mengikuti ✓' : 'Ikuti Kanal'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTktTierId(selectedAccount.tierId);
                    setSelectedAccount(null);
                    setActiveTab('tiket');
                    onOpenToast(`Form tiket diarahkan ke ${selectedAccount.name}.`);
                  }}
                  className="flex-1 rounded-full bg-emerald-700 py-2 text-xs font-extrabold text-white hover:bg-emerald-600"
                >
                  Kirim Aspirasi
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
