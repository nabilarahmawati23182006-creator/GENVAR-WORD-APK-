import React, { useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  Bookmark,
  Building2,
  Camera,
  Check,
  ChevronRight,
  Clock,
  CloudOff,
  Cpu,
  Crown,
  Gem,
  Gift,
  Globe,
  Heart,
  Image as ImageIcon,
  LayoutGrid,
  Link2,
  Menu,
  Pencil,
  Play,
  Plus,
  QrCode,
  Repeat2,
  Rocket,
  Search,
  Settings,
  Share2,
  ShoppingBag,
  Sparkles,
  Trash2,
  Trophy,
  UserPlus,
  Wallet,
  X,
} from 'lucide-react';
import { BADGE_COLOR_FAMILIES, formatCompactNumber, formatRupiah } from '../utils/genvarLogic';
import { compressImageToDataUrl } from '../utils/imageCompress';
import { BadgeIcon } from './BadgeIcon';
import { GnMonogram } from './BrandAssets';
import { VipQrCardModal } from './VipQrCardModal';
import { EditProfileSheet } from './EditProfileSheet';
import { SettingsModal } from './SettingsModal';
import { UltimateWalletModal } from './profile/UltimateWalletModal';
import { ActivityCenterModal } from './profile/ActivityCenterModal';
import { LiveDeviceCameraModal, type CapturedCameraResult } from './LiveDeviceCameraModal';
import { soundEngine } from '../utils/soundEngine';
import type { DisplayState } from '../utils/displayEngine';
import type {
  AccountBootstrapPayload,
  FullAccountSettings,
  FullProfileExtras,
  WalletTransaction,
} from '../types/account';
import type {
  AppSettings,
  BadgeItem,
  FeedPost,
  ProductItem,
  UserAccountRecord,
  UserProfile,
} from '../types';

interface ProfileTabProps {
  user: UserProfile;
  badges: BadgeItem[];
  posts: FeedPost[];
  products: ProductItem[];
  settings: AppSettings;
  balance: number;
  accounts: UserAccountRecord[];
  accountData?: AccountBootstrapPayload | null;
  exportUrl?: string;
  display?: DisplayState;
  onTogglePresentation?: () => void;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onSaveProfileFull?: (patch: Partial<UserProfile> & Partial<FullProfileExtras>) => Promise<void>;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onUpdateAccountSettings?: (patch: Partial<FullAccountSettings>) => Promise<void>;
  onClearCache?: () => Promise<void>;
  onAddHighlight?: (label: string, description: string, color?: string) => Promise<void>;
  onToggleCloseFriend?: (handle: string, name: string) => Promise<void>;
  onToggleBlocked?: (handle: string, name: string) => Promise<void>;
  onMarkActivitiesRead?: (id?: string) => Promise<void>;
  onDeleteActivity?: (id: string) => Promise<void>;
  onToggle2FA?: () => Promise<void>;
  onRevokeSession?: (sessionId: string) => Promise<void>;
  onSetDeactivated?: (deactivated: boolean) => Promise<void>;
  onAddOfflineVideo?: (title: string, creator: string, sizeMb?: number) => Promise<void>;
  onRemoveOfflineVideo?: (id: string) => Promise<void>;
  onSetWalletPin?: (pin: string) => Promise<void>;
  onExecuteWalletTx?: (input: {
    idempotencyKey: string;
    kind: 'topup' | 'transfer_out' | 'withdraw' | 'payment' | 'bill';
    amount: number;
    recipient?: string;
    methodLabel?: string;
    note?: string;
    pin?: string;
  }) => Promise<{ transaction: WalletTransaction; duplicate: boolean }>;
  onAddSavedBank?: (input: { bankId: string; bankName: string; accountName: string; accountNumber: string }) => Promise<void>;
  onDeleteSavedBank?: (id: string) => Promise<void>;
  onSwitchAccount: (account: UserAccountRecord) => void;
  onAddAccount: () => void;
  onOpenCoinModal: () => void;
  onOpenStudioTab: () => void;
  onOpenShopTab?: () => void;
  onInstantCoinReceive: (amount: number) => void;
  onLogout: () => void;
  onOpenToast: (msg: string) => void;
}

type ProfileContentTab = 'grid' | 'produk' | 'repost' | 'tersimpan' | 'disukai';

interface ShowcaseCard {
  id: string;
  pinned?: boolean;
  views: string;
  kind: 'brand' | 'hq' | 'welcome' | 'ai' | 'supercar' | 'thanks';
}

const SHOWCASE_CARDS: ShowcaseCard[] = [
  { id: 'sc-1', pinned: true, views: '12,4 jt', kind: 'brand' },
  { id: 'sc-2', pinned: true, views: '8,7 jt', kind: 'hq' },
  { id: 'sc-3', views: '6,3 jt', kind: 'welcome' },
  { id: 'sc-4', views: '4,2 jt', kind: 'ai' },
  { id: 'sc-5', views: '3,9 jt', kind: 'supercar' },
  { id: 'sc-6', views: '5,1 jt', kind: 'thanks' },
];

const HIGHLIGHT_ITEMS = [
  {
    id: 'sorotan',
    label: 'Sorotan',
    dotColor: 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]',
    ringGradient: 'from-emerald-400 via-sky-500 to-rose-500',
    icon: <Crown className="h-6 w-6 text-amber-300 drop-shadow-[0_0_8px_rgba(251,191,36,0.75)]" />,
    message: 'Sorotan resmi PT GENVAR WORD 2026.',
  },
  {
    id: 'prestasi',
    label: 'Prestasi',
    dotColor: 'bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.9)]',
    ringGradient: 'from-sky-400 via-emerald-400 to-indigo-500',
    icon: <Trophy className="h-6 w-6 text-amber-300 drop-shadow-[0_0_8px_rgba(251,191,36,0.7)]" />,
    message: 'Prestasi & penghargaan ekosistem 2.000.000+ modul.',
  },
  {
    id: 'youtube',
    label: 'YouTube',
    dotColor: 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.9)]',
    ringGradient: 'from-emerald-400 via-sky-500 to-rose-500',
    icon: (
      <span className="flex h-6 w-8 items-center justify-center rounded-md bg-white text-slate-950 shadow">
        <Play className="h-3.5 w-3.5 fill-slate-950 ml-0.5" />
      </span>
    ),
    message: 'Kanal video resmi GENVAR WORD YouTube.',
  },
  {
    id: 'shop',
    label: 'Shop',
    dotColor: 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]',
    ringGradient: 'from-emerald-400 via-cyan-400 to-blue-500',
    icon: <ShoppingBag className="h-6 w-6 text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]" />,
    message: 'Katalog resmi GENVARMART & GENMART International.',
  },
  {
    id: 'giveaway',
    label: 'Giveaway',
    dotColor: 'bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.9)]',
    ringGradient: 'from-emerald-400 via-amber-400 to-sky-500',
    icon: <Gift className="h-6 w-6 text-emerald-300 drop-shadow-[0_0_8px_rgba(52,211,153,0.7)]" />,
    message: 'Program Giveaway & Peti Harta Karun 2 Juta Koin.',
  },
  {
    id: 'baru',
    label: 'Baru',
    dotColor: '',
    ringGradient: '',
    icon: <Plus className="h-6 w-6 text-white" />,
    message: 'Buat sorotan baru di profil Anda.',
  },
];

export const ProfileTab: React.FC<ProfileTabProps> = ({
  user,
  badges,
  posts,
  products,
  settings,
  balance,
  accounts,
  accountData,
  exportUrl,
  display,
  onTogglePresentation,
  onUpdateProfile,
  onSaveProfileFull,
  onUpdateSettings,
  onUpdateAccountSettings,
  onClearCache,
  onAddHighlight,
  onToggleCloseFriend,
  onToggleBlocked,
  onMarkActivitiesRead,
  onDeleteActivity,
  onToggle2FA,
  onRevokeSession,
  onSetDeactivated,
  onAddOfflineVideo,
  onRemoveOfflineVideo,
  onSetWalletPin,
  onExecuteWalletTx,
  onAddSavedBank,
  onDeleteSavedBank,
  onSwitchAccount,
  onAddAccount,
  onOpenCoinModal,
  onOpenStudioTab,
  onOpenShopTab,
  onInstantCoinReceive,
  onLogout,
  onOpenToast,
}) => {
  const [contentTab, setContentTab] = useState<ProfileContentTab>('grid');
  const [badgeModalOpen, setBadgeModalOpen] = useState(false);
  const [vipModalOpen, setVipModalOpen] = useState(false);
  const [walletModalOpen, setWalletModalOpen] = useState(false);
  const [activityModalOpen, setActivityModalOpen] = useState(false);
  const [offlineModalOpen, setOfflineModalOpen] = useState(false);
  const [newHighlightOpen, setNewHighlightOpen] = useState(false);
  const [hlLabel, setHlLabel] = useState('');
  const [hlDesc, setHlDesc] = useState('');
  const [hlColor, setHlColor] = useState('#10b981');
  const [offlineTitle, setOfflineTitle] = useState('');
  const [badgeColorFilter, setBadgeColorFilter] = useState('Semua');
  const [badgeSearch, setBadgeSearch] = useState('');
  const [editOpen, setEditOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
  const [camTarget, setCamTarget] = useState<null | 'profile' | 'cover'>(null);
  const avatarFileInputRef = useRef<HTMLInputElement | null>(null);

  const activeBadge = badges.find((b) => b.id === user.activeBadgeId) || badges[0];

  const filteredBadges = useMemo(() => {
    const q = badgeSearch.trim().toLowerCase();
    return badges.filter((b) => {
      const colorOk = badgeColorFilter === 'Semua' || b.colorGroup === badgeColorFilter;
      const qOk = !q || b.name.toLowerCase().includes(q) || b.colorGroup.toLowerCase().includes(q);
      return colorOk && qOk;
    });
  }, [badges, badgeColorFilter, badgeSearch]);

  const myPosts = posts.filter((p) => p.isUserPost);
  const myProducts = products.filter((p) => p.isUserProduct);
  const likedPosts = posts.filter((p) => p.liked);
  const savedPosts = posts.filter((p) => p.saved);

  const primaryBioLine =
    user.bio && user.bio.trim().length > 0 && !user.bio.includes('Kreator resmi di ekosistem')
      ? user.bio
      : 'Founder dan CEO PT GENVAR WORD';

  const persistProfileMedia = async (patch: { avatarUrl?: string; bannerUrl?: string }) => {
    onUpdateProfile(patch);
    if (onSaveProfileFull) {
      try {
        await onSaveProfileFull(patch);
      } catch {
        // Already updated locally in React state + localStorage
      }
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const compressed = await compressImageToDataUrl(file, {
        maxWidth: 480,
        maxHeight: 480,
        quality: 0.84,
      });
      await persistProfileMedia({ avatarUrl: compressed });
      onOpenToast('Foto profil disimpan permanen ke akun!');
    } catch {
      onOpenToast('Gagal memproses foto profil.');
    }
  };

  const handleCopyText = async (text: string, label: string) => {
    soundEngine.playClick();
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback silent
    }
    onOpenToast(`${label} berhasil disalin.`);
  };

  const renderShowcaseArtwork = (card: ShowcaseCard) => {
    switch (card.kind) {
      case 'brand':
        return (
          <div className="relative flex h-full w-full flex-col items-center justify-center bg-[#02060a] p-2 overflow-hidden">
            <div className="pointer-events-none absolute -left-6 top-0 h-32 w-32 rounded-full bg-emerald-500/45 blur-2xl" />
            <div className="pointer-events-none absolute -right-6 bottom-2 h-32 w-32 rounded-full bg-rose-500/45 blur-2xl" />
            <div className="pointer-events-none absolute inset-x-4 top-2 h-20 rounded-full bg-sky-500/35 blur-xl" />
            <div className="relative flex flex-col items-center">
              <Crown className="h-5 w-5 sm:h-6 sm:w-6 text-amber-300 -mb-1 drop-shadow-[0_0_8px_rgba(251,191,36,0.9)]" />
              <GnMonogram size={62} idSuffix={`sc-${card.id}`} />
              <span className="mt-1 font-display text-xs sm:text-sm font-black tracking-wide text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">
                GENVAR WORD
              </span>
              <span className="mt-0.5 text-[9px] sm:text-[11px] font-semibold italic text-emerald-200/95">
                Bersama Kita Lebih Maju
              </span>
            </div>
          </div>
        );
      case 'hq':
        return (
          <div className="relative flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#06182c] via-[#04101e] to-[#081a14] p-2 overflow-hidden">
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-amber-500/25 via-sky-500/15 to-transparent" />
            <div className="pointer-events-none absolute -left-4 top-2 h-28 w-28 rounded-full bg-sky-500/40 blur-2xl" />
            <div className="pointer-events-none absolute -right-4 top-4 h-28 w-28 rounded-full bg-emerald-500/30 blur-2xl" />
            <div className="relative flex flex-col items-center">
              <div className="flex items-center gap-1.5 rounded-2xl border border-sky-400/45 bg-black/55 px-3.5 py-3 shadow-lg">
                <Building2 className="h-6 w-6 sm:h-8 sm:w-8 text-sky-300" />
                <GnMonogram size={42} idSuffix={`sc-${card.id}`} />
              </div>
              <span className="mt-2.5 font-display text-xs sm:text-sm font-black tracking-wide text-white">
                GENVAR WORD
              </span>
              <span className="mt-1 rounded bg-amber-500/20 border border-amber-300/45 px-2 py-0.5 text-[8px] sm:text-[10px] font-bold text-amber-200">
                Inovasi Tanpa Batas
              </span>
            </div>
          </div>
        );
      case 'welcome':
        return (
          <div className="relative flex h-full w-full flex-col items-center justify-center bg-[#020508] p-2 overflow-hidden">
            <div className="absolute inset-2 rounded-xl border-2 border-emerald-400/80 shadow-[inset_0_0_18px_rgba(16,185,129,0.4),0_0_16px_rgba(244,63,94,0.35)]" />
            <div className="pointer-events-none absolute -right-6 -bottom-6 h-28 w-28 rounded-full bg-rose-500/45 blur-2xl" />
            <div className="pointer-events-none absolute -left-6 -top-6 h-28 w-28 rounded-full bg-emerald-500/45 blur-2xl" />
            <div className="relative flex flex-col items-center text-center px-2">
              <span className="font-display text-sm sm:text-lg font-black tracking-wider text-emerald-300">
                WELCOME
              </span>
              <span className="text-[10px] sm:text-xs italic text-white/90 -mt-0.5">to</span>
              <span className="font-display text-xs sm:text-base font-black text-white leading-tight">
                GENVAR WORD
              </span>
              <span className="mt-2 text-[8px] sm:text-[11px] font-medium text-sky-200/95 leading-snug">
                Dream Big · Create More
                <br />
                Share Better
              </span>
            </div>
          </div>
        );
      case 'ai':
        return (
          <div className="relative flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#020b18] via-[#041d2e] to-[#02070c] p-2 overflow-hidden">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_60%_35%,rgba(56,189,248,0.45),transparent_60%)]" />
            <div className="pointer-events-none absolute -left-4 bottom-2 h-20 w-20 rounded-full bg-emerald-500/35 blur-xl" />
            <div className="relative flex flex-col items-center text-center">
              <div className="relative flex h-12 w-12 items-center justify-center rounded-full border border-sky-300/70 bg-sky-500/20 shadow-[0_0_20px_rgba(56,189,248,0.55)]">
                <Cpu className="h-6 w-6 text-sky-200" />
                <span className="absolute -right-1 -top-1 rounded-full bg-sky-400 px-1.5 py-0.2 text-[8px] font-black text-slate-950">
                  AI
                </span>
              </div>
              <span className="mt-2 font-display text-[10px] font-black tracking-wide text-white">
                GENVAR WORD
              </span>
              <span className="text-[8px] font-bold tracking-[0.18em] text-sky-300">
                TECHNOLOGY
              </span>
            </div>
          </div>
        );
      case 'supercar':
        return (
          <div className="relative flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#040712] via-[#0a132c] to-[#1a050b] p-2 overflow-hidden">
            <div className="pointer-events-none absolute -left-4 top-2 h-24 w-24 rounded-full bg-emerald-500/35 blur-2xl" />
            <div className="pointer-events-none absolute -right-4 bottom-2 h-24 w-24 rounded-full bg-rose-500/45 blur-2xl" />
            <div className="pointer-events-none absolute inset-x-3 top-1/2 h-px bg-gradient-to-r from-emerald-400 via-sky-400 to-rose-500 opacity-75" />
            <div className="relative flex flex-col items-center text-center">
              <Crown className="h-5 w-5 text-amber-300 drop-shadow-[0_0_10px_rgba(251,191,36,0.9)]" />
              <div className="mt-1 flex h-10 w-16 items-center justify-center rounded-full border border-sky-400/60 bg-black/60 shadow-[0_0_18px_rgba(56,189,248,0.45)]">
                <Sparkles className="h-5 w-5 text-sky-200" />
              </div>
              <span className="mt-2 font-display text-[10px] font-black text-white">
                GENVAR WORD
              </span>
              <span className="text-[7px] font-semibold tracking-[0.16em] text-sky-200/85">
                INOVASI TANPA BATAS
              </span>
            </div>
          </div>
        );
      case 'thanks':
        return (
          <div className="relative flex h-full w-full flex-col items-center justify-center bg-[#020508] p-2 overflow-hidden">
            <div className="absolute inset-1.5 rounded-xl border-2 border-rose-500/75 shadow-[inset_0_0_16px_rgba(244,63,94,0.3),0_0_14px_rgba(16,185,129,0.35)]" />
            <div className="pointer-events-none absolute -left-5 -top-5 h-20 w-20 rounded-full bg-emerald-500/45 blur-2xl" />
            <div className="pointer-events-none absolute -right-5 -bottom-5 h-20 w-20 rounded-full bg-rose-500/45 blur-2xl" />
            <div className="relative flex flex-col items-center text-center px-2">
              <span className="text-[9px] font-black leading-tight tracking-wide text-white">
                TERIMA KASIH
                <br />
                SUDAH SUPPORT
              </span>
              <span className="mt-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-rose-500/25 shadow-[0_0_16px_rgba(244,63,94,0.75)]">
                <Heart className="h-4.5 w-4.5 fill-rose-500 text-rose-300" />
              </span>
              <span className="mt-1.5 text-[8px] font-black tracking-wider text-emerald-200">
                GENVAR WORD
              </span>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#020408] text-white pb-28 lg:pb-10">
      <div className="mx-auto w-full max-w-6xl">
        {/* Hero Neon Cyber Banner */}
        <div className="relative h-[205px] sm:h-[250px] w-full overflow-hidden bg-[#02050a]">
          {user.bannerUrl && (
            <img
              src={user.bannerUrl}
              alt="Sampul profil"
              className="absolute inset-0 h-full w-full object-cover opacity-55"
            />
          )}

          {/* Tri-color Neon Energy Streaks */}
          <div className="pointer-events-none absolute -left-16 -top-12 h-64 w-64 rounded-full bg-emerald-500/35 blur-3xl" />
          <div className="pointer-events-none absolute left-1/2 -top-16 h-52 w-72 -translate-x-1/2 rounded-full bg-sky-500/30 blur-3xl" />
          <div className="pointer-events-none absolute -right-14 -top-6 h-64 w-64 rounded-full bg-rose-600/35 blur-3xl" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#020408] via-[#020408]/65 to-transparent" />

          {/* Diagonal Laser Accent Lines */}
          <svg
            aria-hidden="true"
            viewBox="0 0 800 260"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-75"
          >
            <path
              d="M -20 90 L 140 20 L 220 75"
              fill="none"
              stroke="#22c55e"
              strokeWidth="2.5"
              strokeOpacity="0.85"
            />
            <path
              d="M -10 155 L 185 215"
              fill="none"
              stroke="#34d399"
              strokeWidth="1.6"
              strokeOpacity="0.55"
            />
            <path
              d="M 550 18 L 690 85 L 820 35"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2.2"
              strokeOpacity="0.7"
            />
            <path
              d="M 605 225 L 825 135"
              fill="none"
              stroke="#f43f5e"
              strokeWidth="2.8"
              strokeOpacity="0.85"
            />
            {/* Subtle Cyber Globe Right Edge */}
            <g transform="translate(690, 145)" stroke="#38bdf8" strokeOpacity="0.32" fill="none">
              <circle r="78" strokeWidth="1.4" />
              <ellipse rx="78" ry="26" strokeWidth="1" />
              <ellipse rx="78" ry="52" strokeWidth="1" />
              <ellipse rx="32" ry="78" strokeWidth="1" />
              <ellipse rx="58" ry="78" strokeWidth="1" />
              <line x1="-78" y1="0" x2="78" y2="0" strokeWidth="1" />
            </g>
          </svg>

          {/* Left Tilted Quote */}
          <div className="pointer-events-none absolute left-3 top-11 sm:left-6 sm:top-14 -rotate-6 text-left">
            <p className="font-display text-[11px] sm:text-xs font-extrabold leading-tight text-white/95 drop-shadow-[0_2px_10px_rgba(34,197,94,0.8)]">
              Dream Big
              <br />
              Create More
              <br />
              Share Better
            </p>
          </div>

          {/* Right Tilted Quote */}
          <div className="pointer-events-none hidden sm:block absolute right-5 bottom-11 rotate-3 rounded-xl border border-white/20 bg-black/45 px-3 py-1.5 backdrop-blur-sm text-center">
            <p className="text-[11px] font-bold leading-tight text-white/95">
              Bersama Menuju
              <br />
              Masa Depan
            </p>
          </div>

          {/* Center Official Monogram + Title */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pt-3">
            <Crown className="h-7 w-7 sm:h-8 sm:w-8 text-amber-300 -mb-1.5 drop-shadow-[0_0_12px_rgba(251,191,36,0.95)]" />
            <GnMonogram size={68} idSuffix="profban" />
            <div className="mt-1 font-display text-xl sm:text-2xl font-black tracking-wider bg-gradient-to-r from-emerald-200 via-white to-sky-200 bg-clip-text text-transparent drop-shadow-[0_3px_12px_rgba(0,0,0,0.95)]">
              GENVAR WORD
            </div>
            <div className="mt-0.5 flex items-center gap-2 text-[9px] sm:text-[10px] font-bold tracking-[0.22em] text-slate-200/95">
              <span className="h-px w-5 bg-white/50" />
              <span>INOVASI TANPA BATAS</span>
              <span className="h-px w-5 bg-white/50" />
            </div>
          </div>

          {/* Top-Right 3 Clean Icons (Add Friend, Search, Menu) */}
          <div className="absolute right-3 top-3 sm:right-4 sm:top-4 z-20 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                handleCopyText(
                  `https://genvarword.id/${user.handle.replace(/^@/, '')}`,
                  'Tautan undang teman'
                );
              }}
              aria-label="Tambah atau undang teman"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-md transition hover:bg-white/20"
            >
              <UserPlus className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setSettingsOpen(true);
              }}
              aria-label="Cari & buka pengaturan profil"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-md transition hover:bg-white/20"
            >
              <Search className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setDrawerOpen(true);
              }}
              aria-label="Buka Menu Samping Profil"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-md transition hover:bg-white/20"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setCamTarget('cover');
            }}
            aria-label="Ambil foto sampul dengan kamera langsung"
            className="absolute right-3 bottom-3 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur-md transition hover:bg-black/75"
          >
            <Camera className="h-4 w-4" />
          </button>
        </div>

        {/* Profile Identity Section */}
        <div className="relative z-10 -mt-11 sm:-mt-12 px-4 sm:px-6 space-y-4">
          {/* Avatar + Name + Official Creator + Stats */}
          <div className="flex items-start gap-3.5 sm:gap-5">
            {/* Tri-color Neon Avatar Ring */}
            <div className="relative shrink-0">
              <div
                className="flex h-[98px] w-[98px] sm:h-[116px] sm:w-[116px] items-center justify-center rounded-full p-[3.5px] shadow-[0_0_24px_rgba(34,197,94,0.45),0_0_28px_rgba(59,130,246,0.35)]"
                style={{
                  background:
                    'conic-gradient(from 210deg, #22c55e, #38bdf8, #3b82f6, #f43f5e, #22c55e)',
                }}
              >
                <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[#03070b] border-2 border-[#020408]">
                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={user.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center pb-2">
                      <Crown className="h-3.5 w-3.5 text-amber-300 -mb-0.5" />
                      <GnMonogram size={42} idSuffix="profav" />
                      <span className="mt-0.5 text-[6px] font-black tracking-wider text-white">
                        GENVAR WORD
                      </span>
                    </div>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setAvatarMenuOpen(true);
                }}
                aria-label="Ubah foto profil dengan kamera langsung atau galeri"
                className="absolute bottom-0.5 right-0.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-sky-500 text-white border-[2.5px] border-[#020408] shadow-lg transition hover:bg-sky-400"
              >
                <Plus className="h-4.5 w-4.5 stroke-[3]" />
              </button>
              <input
                ref={avatarFileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="hidden"
              />
            </div>

            {/* Name, Handle, Official Creator Laurel & 3 Stats */}
            <div className="flex-1 min-w-0 pt-2 sm:pt-3">
              <div className="flex items-center gap-1.5 min-w-0">
                <h1 className="truncate font-display text-xl sm:text-2xl font-black tracking-tight text-white">
                  {user.name}
                </h1>
                <span className="shrink-0 flex items-center" title={activeBadge.name}>
                  <BadgeIcon badge={activeBadge} size={20} />
                </span>
              </div>

              <button
                type="button"
                onClick={() => handleCopyText(user.handle, 'Username')}
                className="mt-0.5 inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-slate-300 hover:text-white transition"
              >
                <span className="truncate">{user.handle}</span>
                <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              </button>

              {/* Official Creator Gold Laurel Badge */}
              <div className="mt-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/60 bg-gradient-to-r from-amber-950/70 via-amber-900/45 to-amber-950/70 px-3 py-1 text-[11px] font-extrabold text-amber-300 shadow-[0_0_16px_rgba(245,158,11,0.22)]">
                  <Sparkles className="h-3 w-3 text-amber-400" />
                  <Crown className="h-3.5 w-3.5 text-amber-300 fill-amber-300/30" />
                  <span>Official Creator</span>
                  <Sparkles className="h-3 w-3 text-amber-400" />
                </span>
              </div>

              {/* 3-Column Stats */}
              <div className="mt-3 grid grid-cols-3 divide-x divide-white/15">
                <div className="pr-2 text-center sm:text-left">
                  <div className="font-mono text-base sm:text-lg font-extrabold text-white tabular-nums">
                    {formatCompactNumber(user.following)}
                  </div>
                  <div className="text-[11px] text-slate-300">Mengikuti</div>
                </div>
                <div className="px-2 text-center sm:text-left">
                  <div className="font-mono text-base sm:text-lg font-extrabold text-white tabular-nums">
                    {formatCompactNumber(user.followers)}
                  </div>
                  <div className="text-[11px] text-slate-300">Pengikut</div>
                </div>
                <div className="pl-2 text-center sm:text-left">
                  <div className="font-mono text-base sm:text-lg font-extrabold text-white tabular-nums">
                    {formatCompactNumber(user.totalLikes)}
                  </div>
                  <div className="text-[11px] text-slate-300">Suka</div>
                </div>
              </div>
            </div>
          </div>

          {/* Clean 3-Line Bio with Lucide Vector Icons */}
          <div className="space-y-1.5 text-xs sm:text-sm text-slate-100 leading-snug">
            <p className="flex items-start gap-2.5">
              <Rocket className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
              <span>{primaryBioLine}</span>
            </p>
            <p className="flex items-start gap-2.5">
              <Gem className="h-4 w-4 shrink-0 text-sky-400 mt-0.5" />
              <span>Inovasi Tanpa Batas, Bersama Menuju Masa Depan</span>
            </p>
            <p className="flex items-start gap-2.5">
              <Globe className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
              <span>Indonesia | Global | Digital Creator</span>
            </p>
          </div>

          {/* Dual Pills: Linktree & Langganan */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleCopyText('https://linktr.ee/genvarword', 'Tautan Linktree')}
              className="flex min-h-[40px] items-center justify-between gap-1.5 rounded-full border border-white/25 bg-white/[0.04] px-2.5 sm:px-3.5 text-[11px] sm:text-xs font-semibold text-white transition hover:bg-white/10"
            >
              <span className="flex items-center gap-1.5 min-w-0">
                <Link2 className="h-3.5 w-3.5 shrink-0 text-white" />
                <span className="truncate">linktr.ee/genvarword</span>
              </span>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onOpenToast('Paket Langganan Kreator GENVAR WORD aktif!');
              }}
              className="flex min-h-[40px] items-center justify-center gap-2 rounded-full border border-white/25 bg-white/[0.04] px-3.5 text-xs font-bold text-white transition hover:bg-white/10"
            >
              <Crown className="h-4 w-4 shrink-0 text-rose-400 fill-rose-400/80" />
              <span>Langganan</span>
            </button>
          </div>

          {/* Action Buttons Row */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setEditOpen(true);
              }}
              className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-xl bg-white/10 px-3 text-xs sm:text-sm font-bold text-white transition hover:bg-white/15 active:scale-[0.98]"
            >
              <Pencil className="h-4 w-4" />
              <span>Edit profil</span>
            </button>
            <button
              type="button"
              onClick={() =>
                handleCopyText(
                  `https://genvarword.id/${user.handle.replace(/^@/, '')}`,
                  'Tautan profil'
                )
              }
              aria-label="Bagikan profil"
              className="inline-flex min-h-[42px] w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/15 active:scale-[0.98]"
            >
              <Share2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onOpenStudioTab();
              }}
              className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-xl bg-white/10 px-3 text-xs sm:text-sm font-bold text-white transition hover:bg-white/15 active:scale-[0.98]"
            >
              <BarChart3 className="h-4 w-4" />
              <span>Pusat Kreator</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setDrawerOpen(true);
              }}
              aria-label="Menu teman & pengaturan"
              className="inline-flex min-h-[42px] w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/15 active:scale-[0.98]"
            >
              <UserPlus className="h-4 w-4" />
            </button>
          </div>

          {/* Highlights (Sorotan) Story Rings */}
          <div className="gw-no-scrollbar flex items-start gap-3 sm:gap-4 overflow-x-auto pb-1 pt-1" data-no-swipe="true">
            {HIGHLIGHT_ITEMS.filter((i) => i.id !== 'baru').map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onOpenToast(item.message);
                }}
                className="group flex shrink-0 flex-col items-center gap-1.5"
              >
                <span
                  className={`flex h-[60px] w-[60px] sm:h-[66px] sm:w-[66px] items-center justify-center rounded-full bg-gradient-to-tr ${item.ringGradient} p-[2.5px] transition group-hover:scale-105`}
                >
                  <span className="flex h-full w-full items-center justify-center rounded-full bg-[#061116] border border-white/15">
                    {item.icon}
                  </span>
                </span>
                <span className="text-[11px] font-semibold text-slate-200">{item.label}</span>
                <span className={`h-2 w-2 rounded-full ${item.dotColor}`} aria-hidden="true" />
              </button>
            ))}
            {(accountData?.highlights || [])
              .filter(
                (hl) =>
                  !HIGHLIGHT_ITEMS.some(
                    (def) =>
                      def.id !== 'baru' &&
                      (def.id === hl.id.toLowerCase() ||
                        def.label.toLowerCase() === hl.label.trim().toLowerCase())
                  )
              )
              .map((hl) => (
                <button
                  key={hl.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onOpenToast(`${hl.label}: ${hl.description || 'Sorotan tersimpan.'}`);
                  }}
                  className="group flex shrink-0 flex-col items-center gap-1.5"
                >
                  <span
                    className="flex h-[60px] w-[60px] sm:h-[66px] sm:w-[66px] items-center justify-center rounded-full p-[2.5px] transition group-hover:scale-105"
                    style={{ background: `linear-gradient(135deg, ${hl.color || '#10b981'}, #38bdf8)` }}
                  >
                    <span className="flex h-full w-full items-center justify-center rounded-full bg-[#061116] border border-white/15 text-base font-black text-white">
                      {hl.label.slice(0, 1).toUpperCase()}
                    </span>
                  </span>
                  <span className="max-w-[68px] truncate text-[11px] font-semibold text-slate-200">{hl.label}</span>
                  <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
                </button>
              ))}
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setNewHighlightOpen(true);
              }}
              className="group flex shrink-0 flex-col items-center gap-1.5"
            >
              <span className="flex h-[60px] w-[60px] sm:h-[66px] sm:w-[66px] items-center justify-center rounded-full border-2 border-white/40 bg-white/[0.04] transition group-hover:border-white">
                <Plus className="h-6 w-6 text-white" />
              </span>
              <span className="text-[11px] font-semibold text-slate-200">Baru</span>
              <span className="h-2 w-2" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* 5-Tab Content Grid Strip */}
        <div className="mt-3 border-y border-white/10 grid grid-cols-5">
          {[
            { id: 'grid' as ProfileContentTab, label: 'Postingan', icon: LayoutGrid },
            { id: 'produk' as ProfileContentTab, label: 'Produk Toko', icon: ShoppingBag },
            { id: 'repost' as ProfileContentTab, label: 'Posting Ulang', icon: Repeat2 },
            { id: 'tersimpan' as ProfileContentTab, label: 'Tersimpan', icon: Bookmark },
            { id: 'disukai' as ProfileContentTab, label: 'Disukai', icon: Heart },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = contentTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-label={tab.label}
                onClick={() => {
                  soundEngine.playClick();
                  setContentTab(tab.id);
                }}
                className={`relative flex min-h-[48px] items-center justify-center transition ${
                  active ? 'text-white' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                <Icon className="h-5 w-5" />
                {active && (
                  <span className="absolute bottom-0 inset-x-0 h-[2.5px] bg-white rounded-full" />
                )}
              </button>
            );
          })}
        </div>

        {/* Content Grid Body */}
        <div className="mt-0.5">
          {contentTab === 'grid' && (
            <div className="space-y-2">
              <div className="grid grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-0.5 sm:gap-1">
                {SHOWCASE_CARDS.map((card) => (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onOpenToast(`Memutar video unggulan GENVAR WORD (${card.views} tayangan)`);
                    }}
                    className="group relative aspect-[3/4] w-full overflow-hidden border border-white/10 bg-[#040910] text-left transition hover:brightness-110"
                  >
                    {renderShowcaseArtwork(card)}
                    {card.pinned && (
                      <span className="absolute left-1.5 top-1.5 rounded bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold text-white shadow">
                        Disematkan
                      </span>
                    )}
                    <span className="absolute bottom-1.5 left-1.5 inline-flex items-center gap-1 rounded bg-black/55 px-1.5 py-0.5 text-[11px] font-bold text-white backdrop-blur-[2px]">
                      <Play className="h-3 w-3 fill-transparent stroke-white stroke-[2.5]" />
                      <span className="tabular-nums">{card.views}</span>
                    </span>
                  </button>
                ))}
              </div>

              {myPosts.length > 0 && (
                <div className="px-3 pt-3">
                  <p className="mb-2 text-xs font-bold text-emerald-300">
                    Video Terbaru Anda ({myPosts.length})
                  </p>
                  <div className="grid grid-cols-3 gap-1">
                    {myPosts.map((post) => (
                      <div
                        key={post.id}
                        className="relative aspect-[3/4] overflow-hidden rounded-lg border border-white/10 p-2.5 flex flex-col justify-between"
                        style={{
                          background: `linear-gradient(135deg, ${post.gradient[0]}bb, #050a0e)`,
                        }}
                      >
                        <span className="text-[10px] font-bold text-emerald-200">
                          {post.category}
                        </span>
                        <p className="line-clamp-3 text-[11px] font-semibold text-white">
                          {post.caption}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {contentTab === 'produk' && (
            <div className="p-4">
              {myProducts.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-400">
                  Belum ada produk Anda. Buka tab Toko lalu tekan &quot;Buka Toko / Tambah Produk&quot;.
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {myProducts.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-2xl border border-white/10 bg-[#0b171b] p-3.5"
                    >
                      <p className="font-display text-sm font-bold text-white line-clamp-2">
                        {p.title}
                      </p>
                      <p className="mt-1 font-mono text-sm font-bold text-emerald-300 tabular-nums">
                        {formatRupiah(p.price)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        Stok: {p.stock} · {p.category}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {(contentTab === 'repost' || contentTab === 'tersimpan' || contentTab === 'disukai') && (
            <div className="p-4">
              {(() => {
                const list =
                  contentTab === 'repost'
                    ? posts.slice(0, 3)
                    : contentTab === 'tersimpan'
                      ? savedPosts
                      : likedPosts;
                if (list.length === 0) {
                  return (
                    <p className="py-10 text-center text-sm text-slate-400">
                      Belum ada konten di daftar ini.
                    </p>
                  );
                }
                return (
                  <div className="grid grid-cols-3 gap-1">
                    {list.map((post) => (
                      <div
                        key={post.id}
                        className="relative aspect-[3/4] overflow-hidden rounded-lg border border-white/10 p-2.5 flex flex-col justify-between"
                        style={{
                          background: `linear-gradient(135deg, ${post.gradient[0]}bb, #050a0e)`,
                        }}
                      >
                        <span className="text-[10px] font-bold text-emerald-200 truncate">
                          {post.category}
                        </span>
                        <p className="line-clamp-3 text-[11px] font-semibold text-white">
                          {post.caption}
                        </p>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      </div>

      {/* 400 Free Verification Badges Modal (opened from Settings) */}
      {badgeModalOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Galeri 400 Lencana Centang Gratis"
        >
          <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border border-emerald-500/35 bg-[#071914] text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div>
                <h2 className="font-display text-lg font-extrabold text-white">
                  Galeri 400 Lencana Centang Gratis
                </h2>
                <p className="text-xs text-emerald-300">
                  Semua 400 variasi warna &amp; bentuk GRATIS dipasang sekali klik
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBadgeModalOpen(false)}
                aria-label="Tutup galeri lencana"
                className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 border-b border-white/10 bg-[#0b201a] p-4">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-400" />
                <input
                  type="search"
                  value={badgeSearch}
                  onChange={(e) => setBadgeSearch(e.target.value)}
                  placeholder="Cari warna atau bentuk lencana (contoh: Emas, Pelangi, Perisai)..."
                  className="min-h-[42px] w-full rounded-xl border border-white/15 bg-black/35 pl-10 pr-4 text-sm text-white placeholder:text-slate-400 focus:border-emerald-400 focus:outline-none"
                />
              </div>
              <div className="gw-no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
                {['Semua', ...BADGE_COLOR_FAMILIES.map((c) => c.group)].map((grp) => (
                  <button
                    key={grp}
                    type="button"
                    onClick={() => setBadgeColorFilter(grp)}
                    className={`min-h-[34px] shrink-0 rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                      badgeColorFilter === grp
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white/10 text-slate-300 hover:bg-white/15'
                    }`}
                  >
                    {grp}
                  </button>
                ))}
              </div>
            </div>

            <div
              data-testid="badges-grid"
              className="grid flex-1 grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2.5 overflow-y-auto p-4"
            >
              {filteredBadges.map((b) => {
                const equipped = b.id === user.activeBadgeId;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      onUpdateProfile({ activeBadgeId: b.id });
                      onOpenToast(`Lencana "${b.name}" berhasil dipasang!`);
                      setBadgeModalOpen(false);
                    }}
                    className={`relative flex flex-col items-center gap-1.5 rounded-2xl border p-3 text-center transition-colors ${
                      equipped
                        ? 'border-emerald-400 bg-emerald-500/20'
                        : 'border-white/10 bg-white/[0.03] hover:border-emerald-400/60 hover:bg-white/[0.08]'
                    }`}
                  >
                    {equipped && (
                      <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-slate-950">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                    <BadgeIcon badge={b} size={32} />
                    <span className="line-clamp-2 text-[10px] font-semibold text-slate-200 leading-tight">
                      {b.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Right Side White Drawer Menu */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-label="Menu Samping Profil"
        >
          <button
            type="button"
            aria-label="Tutup menu samping"
            onClick={() => setDrawerOpen(false)}
            className="flex-1 h-full"
          />
          <aside className="flex h-full w-[78%] max-w-[300px] flex-col bg-slate-50 text-slate-900 shadow-2xl p-4 pt-6 space-y-2.5">
            <div className="flex items-center justify-between px-1 pb-2 border-b border-slate-200">
              <span className="font-display text-sm font-extrabold text-emerald-900">
                Menu GENVAR WORD
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Tutup laci"
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-slate-200"
              >
                <X className="h-4 w-4 text-slate-700" />
              </button>
            </div>

            {[
              {
                label: 'Dompet',
                icon: <Wallet className="h-4 w-4 text-emerald-700" />,
                action: () => {
                  setDrawerOpen(false);
                  if (accountData?.wallet && onSetWalletPin && onExecuteWalletTx && onAddSavedBank && onDeleteSavedBank) {
                    setWalletModalOpen(true);
                  } else {
                    onOpenCoinModal();
                  }
                },
              },
              {
                label: 'Pusat aktivitas',
                icon: <Clock className="h-4 w-4 text-slate-700" />,
                action: () => {
                  setDrawerOpen(false);
                  setActivityModalOpen(true);
                },
              },
              {
                label: 'Video offline',
                icon: <CloudOff className="h-4 w-4 text-slate-700" />,
                action: () => {
                  setDrawerOpen(false);
                  setOfflineModalOpen(true);
                },
              },
              {
                label: 'Kode QR Anda',
                icon: <QrCode className="h-4 w-4 text-emerald-700" />,
                action: () => {
                  setDrawerOpen(false);
                  setVipModalOpen(true);
                },
              },
              {
                label: 'GENVAR Studio',
                icon: <Sparkles className="h-4 w-4 text-blue-600" />,
                action: () => {
                  setDrawerOpen(false);
                  onOpenStudioTab();
                },
              },
              {
                label: 'Pengaturan dan privasi',
                icon: <Settings className="h-4 w-4 text-slate-700" />,
                action: () => {
                  setDrawerOpen(false);
                  setSettingsOpen(true);
                },
              },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  item.action();
                }}
                className="flex w-full items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3.5 text-left shadow-sm border border-slate-100 hover:border-emerald-300 transition"
              >
                <span className="flex items-center gap-3">
                  {item.icon}
                  <span className="text-sm font-semibold text-slate-900">{item.label}</span>
                </span>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </button>
            ))}

            <div className="mt-auto pt-4 border-t border-slate-200 px-2 text-center text-[11px] font-medium text-slate-400">
              from PT GENVAR WORD
            </div>
          </aside>
        </div>
      )}

      {/* Full Edit Profile Sheet */}
      <EditProfileSheet
        isOpen={editOpen}
        user={user}
        extras={accountData?.profile}
        emailNotifEnabled={Boolean(settings.emailNotifications)}
        onClose={() => setEditOpen(false)}
        onSaveProfile={(patch) => (onSaveProfileFull ? onSaveProfileFull(patch) : onUpdateProfile(patch))}
        onToggleEmailNotif={() =>
          onUpdateSettings({ emailNotifications: !settings.emailNotifications })
        }
        onOpenToast={onOpenToast}
      />

      {/* Full Settings & Privacy Modal (VIP & 400 Free Badges pinned at TOP) */}
      <SettingsModal
        isOpen={settingsOpen}
        settings={settings}
        accountData={accountData}
        accounts={accounts}
        activeHandle={user.handle}
        activeBadge={activeBadge}
        badgeCount={badges.length}
        exportUrl={exportUrl}
        onOpenVipModal={() => {
          setSettingsOpen(false);
          setVipModalOpen(true);
        }}
        onOpenBadgesModal={() => {
          setSettingsOpen(false);
          setBadgeModalOpen(true);
        }}
        onOpenOfflineVideos={() => setOfflineModalOpen(true)}
        onOpenEditProfile={() => setEditOpen(true)}
        onOpenShopOrders={onOpenShopTab}
        display={display}
        onTogglePresentation={onTogglePresentation}
        onClose={() => setSettingsOpen(false)}
        onUpdateSettings={onUpdateSettings}
        onUpdateAccountSettings={onUpdateAccountSettings}
        onClearCache={onClearCache}
        onToggleCloseFriend={onToggleCloseFriend}
        onToggleBlocked={onToggleBlocked}
        onMarkActivitiesRead={onMarkActivitiesRead}
        onDeleteActivity={onDeleteActivity}
        onToggle2FA={onToggle2FA}
        onRevokeSession={onRevokeSession}
        onSetDeactivated={onSetDeactivated}
        onSwitchAccount={onSwitchAccount}
        onAddAccount={() => {
          setSettingsOpen(false);
          onAddAccount();
        }}
        onLogout={onLogout}
        onOpenToast={onOpenToast}
      />

      {/* Metallic VIP Identity & Unique Vector QR Code Modal */}
      <VipQrCardModal
        isOpen={vipModalOpen}
        user={user}
        activeBadge={activeBadge}
        balance={balance}
        onClose={() => setVipModalOpen(false)}
        onInstantCoinReceive={onInstantCoinReceive}
        onOpenToast={onOpenToast}
      />

      {/* Ultimate Wallet Modal */}
      {accountData?.wallet && onSetWalletPin && onExecuteWalletTx && onAddSavedBank && onDeleteSavedBank && (
        <UltimateWalletModal
          isOpen={walletModalOpen}
          handle={user.handle}
          wallet={accountData.wallet}
          onClose={() => setWalletModalOpen(false)}
          onSetPin={onSetWalletPin}
          onExecuteTx={onExecuteWalletTx}
          onAddBank={onAddSavedBank}
          onDeleteBank={onDeleteSavedBank}
          onOpenQr={() => {
            setWalletModalOpen(false);
            setVipModalOpen(true);
          }}
          onOpenLegacyCoinRain={() => {
            setWalletModalOpen(false);
            onOpenCoinModal();
          }}
          onToast={onOpenToast}
        />
      )}

      {/* Activity Center Modal */}
      <ActivityCenterModal
        isOpen={activityModalOpen}
        activities={accountData?.activities || []}
        onClose={() => setActivityModalOpen(false)}
        onMarkRead={(id) => onMarkActivitiesRead?.(id)}
        onDelete={(id) => onDeleteActivity?.(id)}
      />

      {/* Offline Videos Modal */}
      {offlineModalOpen && (
        <div
          className="fixed inset-0 z-[78] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Video offline"
        >
          <div className="w-full max-w-md rounded-3xl bg-white text-slate-900 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <h3 className="font-display text-base font-extrabold">Video Offline</h3>
              <button type="button" onClick={() => setOfflineModalOpen(false)} aria-label="Tutup video offline">
                <X className="h-5 w-5 text-slate-600" />
              </button>
            </div>
            <div className="p-4 space-y-3 max-h-[70dvh] overflow-y-auto">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={offlineTitle}
                  onChange={(e) => setOfflineTitle(e.target.value)}
                  placeholder="Simpan judul video untuk antrean offline"
                  className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-emerald-600 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={async () => {
                    const t = offlineTitle.trim();
                    if (!t || !onAddOfflineVideo) return;
                    await onAddOfflineVideo(t, user.name, 16);
                    setOfflineTitle('');
                    onOpenToast('Video ditambahkan ke daftar offline.');
                  }}
                  className="rounded-xl bg-emerald-700 px-3 text-xs font-bold text-white"
                >
                  Simpan
                </button>
              </div>
              {(accountData?.offlineVideos || []).length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500">
                  Belum ada video offline tersimpan. Daftar ini menyimpan metadata &amp; antrean tonton hemat kuota.
                </div>
              ) : (
                (accountData?.offlineVideos || []).map((v) => (
                  <div key={v.id} className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200 px-3.5 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">{v.title}</p>
                      <p className="text-[11px] text-slate-500">{v.creator} · {v.sizeMb} MB</p>
                    </div>
                    {onRemoveOfflineVideo && (
                      <button
                        type="button"
                        onClick={() => void onRemoveOfflineVideo(v.id)}
                        aria-label="Hapus video offline"
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Create Highlight Modal */}
      {newHighlightOpen && (
        <div
          className="fixed inset-0 z-[78] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Buat Sorotan Baru"
        >
          <div className="w-full max-w-sm rounded-3xl bg-white text-slate-900 shadow-2xl p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-extrabold">Buat Sorotan Baru</h3>
              <button type="button" onClick={() => setNewHighlightOpen(false)} aria-label="Tutup">
                <X className="h-5 w-5 text-slate-600" />
              </button>
            </div>
            <input
              type="text"
              value={hlLabel}
              onChange={(e) => setHlLabel(e.target.value)}
              placeholder="Judul sorotan (mis: Karya 2026)"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
            />
            <textarea
              rows={2}
              value={hlDesc}
              onChange={(e) => setHlDesc(e.target.value)}
              placeholder="Deskripsi singkat..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
            <div className="flex items-center gap-2">
              {['#10b981', '#0ea5e9', '#f59e0b', '#f43f5e', '#8b5cf6'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setHlColor(c)}
                  className={`h-8 w-8 rounded-full border-2 ${hlColor === c ? 'border-slate-900 scale-110' : 'border-transparent'}`}
                  style={{ backgroundColor: c }}
                  aria-label={`Pilih warna ${c}`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={async () => {
                const l = hlLabel.trim();
                if (!l) {
                  onOpenToast('Judul sorotan wajib diisi.');
                  return;
                }
                if (onAddHighlight) {
                  await onAddHighlight(l, hlDesc.trim(), hlColor);
                }
                setHlLabel('');
                setHlDesc('');
                setNewHighlightOpen(false);
                onOpenToast(`Sorotan "${l}" berhasil disimpan!`);
              }}
              className="w-full min-h-[44px] rounded-xl bg-emerald-700 text-sm font-extrabold text-white"
            >
              Simpan Sorotan
            </button>
          </div>
        </div>
      )}

      {/* Profile Avatar / Cover Live Camera Options Sheet */}
      {avatarMenuOpen && (
        <div
          className="fixed inset-0 z-[65] flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Pilihan Foto Profil"
        >
          <button
            type="button"
            className="absolute inset-0"
            aria-label="Tutup pilihan foto"
            onClick={() => setAvatarMenuOpen(false)}
          />
          <div className="relative z-10 w-full max-w-sm rounded-t-3xl sm:rounded-3xl border border-white/15 bg-[#09121a] p-5 space-y-2.5 text-white shadow-2xl">
            <div className="flex items-center justify-between pb-1">
              <h3 className="font-display text-base font-extrabold">Perbarui Foto Profil</h3>
              <button
                type="button"
                onClick={() => setAvatarMenuOpen(false)}
                aria-label="Tutup"
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                setAvatarMenuOpen(false);
                setCamTarget('profile');
              }}
              className="flex w-full items-center gap-3 rounded-2xl bg-gradient-to-r from-emerald-600/90 to-sky-600/90 px-4 py-3 text-left text-sm font-bold text-white hover:brightness-110 transition"
            >
              <Camera className="h-5 w-5 shrink-0" />
              <span>Kamera Langsung (Foto Profil)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAvatarMenuOpen(false);
                setCamTarget('cover');
              }}
              className="flex w-full items-center gap-3 rounded-2xl border border-white/15 bg-white/[0.06] px-4 py-3 text-left text-sm font-semibold text-white hover:bg-white/10 transition"
            >
              <Sparkles className="h-5 w-5 shrink-0 text-sky-300" />
              <span>Kamera Langsung (Foto Sampul)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAvatarMenuOpen(false);
                avatarFileInputRef.current?.click();
              }}
              className="flex w-full items-center gap-3 rounded-2xl border border-white/15 bg-white/[0.04] px-4 py-3 text-left text-sm font-semibold text-slate-200 hover:bg-white/10 transition"
            >
              <ImageIcon className="h-5 w-5 shrink-0 text-emerald-300" />
              <span>Pilih dari Galeri Perangkat</span>
            </button>
          </div>
        </div>
      )}

      {/* Real Device Camera Modal for Profile Avatar & Cover */}
      <LiveDeviceCameraModal
        isOpen={camTarget !== null}
        context={camTarget === 'cover' ? 'cover' : 'profile'}
        initialMode="photo"
        initialFacing={camTarget === 'profile' ? 'user' : 'environment'}
        language={settings.language}
        onClose={() => setCamTarget(null)}
        onOpenToast={onOpenToast}
        onCapture={async (res: CapturedCameraResult) => {
          const isCover = camTarget === 'cover';
          try {
            const compressed = await compressImageToDataUrl(res.dataUrl, {
              maxWidth: isCover ? 1080 : 480,
              maxHeight: isCover ? 640 : 480,
              quality: 0.84,
            });
            if (isCover) {
              await persistProfileMedia({ bannerUrl: compressed });
              onOpenToast(
                res.aiText
                  ? `Foto sampul disimpan permanen! AI: ${res.aiText}`
                  : 'Foto sampul dari kamera berhasil disimpan permanen!'
              );
            } else {
              await persistProfileMedia({ avatarUrl: compressed });
              onOpenToast(
                res.aiText
                  ? `Foto profil disimpan permanen! AI: ${res.aiText}`
                  : 'Foto profil dari kamera berhasil disimpan permanen!'
              );
            }
          } catch {
            if (isCover) await persistProfileMedia({ bannerUrl: res.dataUrl });
            else await persistProfileMedia({ avatarUrl: res.dataUrl });
          }
          setCamTarget(null);
        }}
      />
    </div>
  );
};
