import React, { useState } from 'react';
import {
  Accessibility,
  ArrowLeftRight,
  AtSign,
  Award,
  Ban,
  Bell,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  CloudOff,
  Crown,
  Download,
  Eye,
  FileText,
  Globe,
  Headphones,
  Heart,
  Link2,
  Lock,
  LogOut,
  MapPin,
  Maximize2,
  Megaphone,
  MessageCircle,
  MessageSquare,
  Minimize2,
  Moon,
  Music,
  PlaySquare,
  Plus,
  QrCode,
  Repeat2,
  Send,
  Share2,
  Shield,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Signal,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Trash2,
  UserCircle2,
  Users,
  Video,
  X,
} from 'lucide-react';
import { BadgeIcon } from './BadgeIcon';
import { LanguageCenterModal } from './profile/LanguageCenterModal';
import { ActivityCenterModal } from './profile/ActivityCenterModal';
import { findLanguageEntry } from '../data/languages';
import { soundEngine } from '../utils/soundEngine';
import type { DisplayState } from '../utils/displayEngine';
import type {
  AccountBootstrapPayload,
  FullAccountSettings,
} from '../types/account';
import type { AppLanguage, AppSettings, BadgeItem, UserAccountRecord } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  settings: AppSettings;
  accountData?: AccountBootstrapPayload | null;
  accounts: UserAccountRecord[];
  activeHandle: string;
  activeBadge?: BadgeItem;
  badgeCount?: number;
  exportUrl?: string;
  onOpenVipModal?: () => void;
  onOpenBadgesModal?: () => void;
  onOpenOfflineVideos?: () => void;
  onOpenEditProfile?: () => void;
  onOpenShopOrders?: () => void;
  display?: DisplayState;
  onTogglePresentation?: () => void;
  onClose: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onUpdateAccountSettings?: (patch: Partial<FullAccountSettings>) => Promise<void> | void;
  onClearCache?: () => Promise<void> | void;
  onToggleCloseFriend?: (handle: string, name: string) => Promise<void> | void;
  onToggleBlocked?: (handle: string, name: string) => Promise<void> | void;
  onMarkActivitiesRead?: (id?: string) => Promise<void> | void;
  onDeleteActivity?: (id: string) => Promise<void> | void;
  onToggle2FA?: () => Promise<void> | void;
  onRevokeSession?: (sessionId: string) => Promise<void> | void;
  onSetDeactivated?: (deactivated: boolean) => Promise<void> | void;
  onSwitchAccount: (account: UserAccountRecord) => void;
  onAddAccount: () => void;
  onLogout: () => void;
  onOpenToast: (msg: string) => void;
}

type SubPage =
  | null
  | 'akun'
  | 'keamanan'
  | 'close-friends'
  | 'blocked'
  | 'tampilan'
  | 'aksesibilitas'
  | 'kontak-lokasi'
  | 'kesejahteraan'
  | 'keluarga'
  | 'bantuan'
  | 'privasi'
  | 'ketentuan'
  | 'lapor'
  | 'wallpaper'
  | 'clear-cache'
  | 'confirm-logout';

const VISIBILITY_CYCLE: ('Semua orang' | 'Teman' | 'Hanya Anda')[] = [
  'Semua orang',
  'Teman',
  'Hanya Anda',
];

const COMMENT_CYCLE: ('Semua Masyarakat' | 'Pejabat Terverifikasi' | 'Teman')[] = [
  'Semua Masyarakat',
  'Pejabat Terverifikasi',
  'Teman',
];

const WALLPAPERS = [
  { id: 'emerald-aurora', name: 'Emerald Aurora', preview: 'from-emerald-900 via-teal-900 to-slate-950' },
  { id: 'midnight-cyber', name: 'Midnight Cyber', preview: 'from-slate-950 via-sky-950 to-emerald-950' },
  { id: 'nusantara-gold', name: 'Nusantara Emas', preview: 'from-emerald-950 via-amber-950 to-slate-950' },
  { id: 'pure-clean', name: 'Minimal Bersih', preview: 'from-slate-900 via-slate-800 to-slate-900' },
];

const SettingRow: React.FC<{
  icon: React.ReactNode;
  label: string;
  value?: string;
  dot?: boolean;
  onClick: () => void;
}> = ({ icon, label, value, dot, onClick }) => (
  <button
    type="button"
    onClick={() => {
      soundEngine.playClick();
      onClick();
    }}
    className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-slate-50 active:bg-slate-100"
  >
    <span className="flex items-center gap-3 min-w-0">
      <span className="text-slate-500 shrink-0">{icon}</span>
      <span className="truncate text-sm font-medium text-slate-900">{label}</span>
    </span>
    <span className="flex items-center gap-2 shrink-0">
      {value && <span className="text-xs font-medium text-slate-400 max-w-[130px] truncate">{value}</span>}
      {dot && <span className="h-2 w-2 rounded-full bg-rose-500" aria-hidden="true" />}
      <ChevronRight className="h-4 w-4 text-slate-400" />
    </span>
  </button>
);

const ToggleRow: React.FC<{
  label: string;
  desc?: string;
  checked: boolean;
  onChange: () => void;
}> = ({ label, desc, checked, onChange }) => (
  <div className="flex items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3.5 shadow-sm border border-slate-100">
    <div className="min-w-0">
      <p className="text-sm font-semibold text-slate-900">{label}</p>
      {desc && <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{desc}</p>}
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => {
        soundEngine.playClick();
        onChange();
      }}
      className={`relative h-7 w-12 shrink-0 rounded-full transition ${
        checked ? 'bg-emerald-600' : 'bg-slate-300'
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-5' : ''
        }`}
      />
    </button>
  </div>
);

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  settings,
  accountData,
  accounts,
  activeHandle,
  activeBadge,
  badgeCount = 400,
  exportUrl,
  onOpenVipModal,
  onOpenBadgesModal,
  onOpenOfflineVideos,
  onOpenEditProfile,
  onOpenShopOrders,
  display,
  onTogglePresentation,
  onClose,
  onUpdateSettings,
  onUpdateAccountSettings,
  onClearCache,
  onToggleCloseFriend,
  onToggleBlocked,
  onMarkActivitiesRead,
  onDeleteActivity,
  onToggle2FA,
  onRevokeSession,
  onSetDeactivated,
  onSwitchAccount,
  onAddAccount,
  onLogout,
  onOpenToast,
}) => {
  const [showSwitchSheet, setShowSwitchSheet] = useState(false);
  const [showLangCenter, setShowLangCenter] = useState(false);
  const [showActivityCenter, setShowActivityCenter] = useState(false);
  const [subPage, setSubPage] = useState<SubPage>(null);
  const [friendHandleInput, setFriendHandleInput] = useState('');
  const [friendNameInput, setFriendNameInput] = useState('');
  const [blockHandleInput, setBlockHandleInput] = useState('');
  const [reportText, setReportText] = useState('');
  const [clearing, setClearing] = useState(false);

  if (!isOpen) return null;

  const accSettings: FullAccountSettings = accountData?.settings || {
    language: settings.language,
    contentLanguage: settings.language,
    autoTranslate: true,
    subtitleLanguage: settings.language,
    audioLanguage: settings.language,
    notificationLanguage: settings.language,
    privateAccount: settings.privateAccount,
    showActivityStatus: settings.showActivityStatus,
    lastSeenVisibility: 'Semua orang',
    whoCanContact: 'Semua orang',
    taggingAudience: 'Semua orang',
    mentionAudience: 'Semua orang',
    commentAudience: 'Semua Masyarakat',
    dmAudience: 'Semua orang',
    allowContentReuse: true,
    shareProfileOnLink: settings.shareProfileOnLink ?? true,
    allowDownloads: settings.allowDownloads ?? true,
    followingListVisibility: settings.followingListVisibility || 'Semua orang',
    likedVideosVisibility: settings.likedVideosVisibility || 'Hanya Anda',
    profileViewersEnabled: settings.profileViewersEnabled ?? false,
    themePreference: 'dark',
    fontScale: 'normal',
    highContrast: false,
    reducedMotion: settings.reducedMotion,
    keyboardHints: true,
    iconDescriptions: false,
    autoplayEnabled: true,
    adPersonalization: false,
    musicAutoSync: true,
    inboxNotifications: true,
    dailyScreenTimeMin: 90,
    familyPairingEnabled: false,
    contactSyncEnabled: false,
    locationPermission: 'saat_dipakai',
    locationPrivacyPrecise: false,
    dataSaver: settings.dataSaver ?? false,
    liteMode: settings.liteMode ?? false,
    wallpaperId: 'emerald-aurora',
    offlineCacheMb: settings.offlineCacheMb ?? 128,
    emailNotifications: settings.emailNotifications ?? false,
    twoFactorEnabled: false,
  };

  const activeLangEntry = findLanguageEntry(accSettings.language || 'id');
  const activities = accountData?.activities || [];
  const unreadActivities = activities.filter((a) => !a.read).length;
  const closeFriends = accountData?.closeFriends || [];
  const blockedUsers = accountData?.blockedUsers || [];
  const sessions = accountData?.sessions || [];
  const offlineCount = accountData?.offlineVideos?.length || 0;

  const updateBoth = async (patch: Partial<FullAccountSettings>) => {
    // Sync legacy AppSettings keys where applicable
    const legacyPatch: Partial<AppSettings> = {};
    if (patch.language && ['id', 'su', 'jv', 'en'].includes(patch.language)) {
      legacyPatch.language = patch.language as AppLanguage;
    }
    if (typeof patch.privateAccount === 'boolean') legacyPatch.privateAccount = patch.privateAccount;
    if (typeof patch.showActivityStatus === 'boolean') legacyPatch.showActivityStatus = patch.showActivityStatus;
    if (typeof patch.reducedMotion === 'boolean') legacyPatch.reducedMotion = patch.reducedMotion;
    if (typeof patch.shareProfileOnLink === 'boolean') legacyPatch.shareProfileOnLink = patch.shareProfileOnLink;
    if (typeof patch.allowDownloads === 'boolean') legacyPatch.allowDownloads = patch.allowDownloads;
    if (patch.followingListVisibility) legacyPatch.followingListVisibility = patch.followingListVisibility;
    if (patch.likedVideosVisibility) legacyPatch.likedVideosVisibility = patch.likedVideosVisibility;
    if (typeof patch.profileViewersEnabled === 'boolean') legacyPatch.profileViewersEnabled = patch.profileViewersEnabled;
    if (typeof patch.dataSaver === 'boolean') legacyPatch.dataSaver = patch.dataSaver;
    if (typeof patch.liteMode === 'boolean') legacyPatch.liteMode = patch.liteMode;
    if (typeof patch.offlineCacheMb === 'number') legacyPatch.offlineCacheMb = patch.offlineCacheMb;
    if (typeof patch.emailNotifications === 'boolean') legacyPatch.emailNotifications = patch.emailNotifications;
    if (Object.keys(legacyPatch).length > 0) {
      onUpdateSettings(legacyPatch);
    }
    if (onUpdateAccountSettings) {
      await onUpdateAccountSettings(patch);
    }
  };

  const cycleVisibility = (current: 'Semua orang' | 'Teman' | 'Hanya Anda') => {
    const idx = VISIBILITY_CYCLE.indexOf(current);
    return VISIBILITY_CYCLE[(idx + 1) % VISIBILITY_CYCLE.length];
  };

  const subTitleMap: Record<Exclude<SubPage, null>, string> = {
    akun: 'Informasi Akun',
    keamanan: 'Keamanan & Izin',
    'close-friends': 'Teman Dekat',
    blocked: 'Akun yang Diblokir',
    tampilan: 'Tampilan & Tema',
    aksesibilitas: 'Aksesibilitas',
    'kontak-lokasi': 'Kontak dan Lokasi',
    kesejahteraan: 'Waktu & Kesejahteraan',
    keluarga: 'Pelibatan Keluarga',
    bantuan: 'Pusat Bantuan & FAQ',
    privasi: 'Pusat Privasi',
    ketentuan: 'Ketentuan & Kebijakan',
    lapor: 'Laporkan Masalah',
    wallpaper: 'Pilih Wallpaper',
    'clear-cache': 'Kosongkan Cache',
    'confirm-logout': 'Konfirmasi Keluar',
  };

  const renderSubPage = () => {
    if (!subPage) return null;
    switch (subPage) {
      case 'akun':
        return (
          <div className="space-y-3">
            <div className="rounded-2xl bg-white p-4 shadow-sm space-y-2.5 text-sm">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Nama</span>
                <span className="font-bold text-slate-900">{accountData?.profile.name || activeHandle}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Username</span>
                <span className="font-bold text-emerald-800">{activeHandle}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Lokasi</span>
                <span className="font-medium text-slate-900">{accountData?.profile.location || 'Indonesia'}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Status Akun</span>
                <span className={`font-bold ${accountData?.deactivated ? 'text-rose-600' : 'text-emerald-700'}`}>
                  {accountData?.deactivated ? 'Dinonaktifkan Sementara' : 'Aktif'}
                </span>
              </div>
            </div>
            {onOpenEditProfile && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenEditProfile();
                }}
                className="w-full min-h-[44px] rounded-xl bg-emerald-700 text-sm font-extrabold text-white"
              >
                Buka Edit Profil Lengkap
              </button>
            )}
            {exportUrl && (
              <a
                href={exportUrl}
                download={`genvar-data-${activeHandle.replace(/[^a-z0-9]/gi, '')}.json`}
                onClick={() => onOpenToast('Mengunduh salinan data akun Anda (JSON tanpa PIN/rahasia).')}
                className="flex w-full min-h-[44px] items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-white text-sm font-bold text-emerald-800"
              >
                <Download className="h-4 w-4" /> Unduh Data Akun (JSON)
              </a>
            )}
          </div>
        );

      case 'keamanan':
        return (
          <div className="space-y-3">
            <ToggleRow
              label="Autentikasi Dua Faktor (2FA)"
              desc="Menambah lapisan verifikasi saat login dari perangkat baru."
              checked={accSettings.twoFactorEnabled}
              onChange={() => {
                if (onToggle2FA) {
                  void Promise.resolve(onToggle2FA()).then(() =>
                    onOpenToast(`2FA ${!accSettings.twoFactorEnabled ? 'diaktifkan' : 'dinonaktifkan'}.`)
                  );
                }
              }}
            />
            <div className="rounded-2xl bg-white p-4 shadow-sm space-y-2.5">
              <p className="text-sm font-bold text-slate-900">Sesi Perangkat Aktif ({sessions.length})</p>
              {sessions.length === 0 ? (
                <p className="text-xs text-slate-500">Hanya sesi perangkat ini yang aktif.</p>
              ) : (
                sessions.map((s) => (
                  <div key={s.id} className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-900">
                        {s.device} {s.current && <span className="text-emerald-700">(Saat ini)</span>}
                      </p>
                      <p className="text-[11px] text-slate-500">{s.location}</p>
                    </div>
                    {!s.current && onRevokeSession && (
                      <button
                        type="button"
                        onClick={() =>
                          void Promise.resolve(onRevokeSession(s.id)).then(() =>
                            onOpenToast(`Sesi "${s.device}" berhasil dihentikan.`)
                          )
                        }
                        className="rounded-lg bg-rose-50 px-2.5 py-1.5 text-[11px] font-bold text-rose-700 hover:bg-rose-100"
                      >
                        Keluarkan
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 space-y-2.5">
              <p className="text-xs font-extrabold text-rose-900">Zona Kontrol Akun</p>
              <p className="text-[11px] text-rose-800 leading-relaxed">
                Penonaktifan akun bersifat sementara dan dapat diaktifkan kembali kapan saja tanpa menghapus data pesan atau riwayat Anda.
              </p>
              {onSetDeactivated && (
                <button
                  type="button"
                  onClick={() => {
                    const next = !accountData?.deactivated;
                    void Promise.resolve(onSetDeactivated(next)).then(() =>
                      onOpenToast(next ? 'Akun dinonaktifkan sementara.' : 'Akun diaktifkan kembali!')
                    );
                  }}
                  className={`w-full min-h-[40px] rounded-xl text-xs font-bold text-white ${
                    accountData?.deactivated ? 'bg-emerald-700' : 'bg-rose-600'
                  }`}
                >
                  {accountData?.deactivated ? 'Aktifkan Kembali Akun' : 'Nonaktifkan Akun Sementara'}
                </button>
              )}
            </div>
          </div>
        );

      case 'close-friends':
        return (
          <div className="space-y-3">
            <div className="rounded-2xl bg-white p-4 shadow-sm space-y-2.5">
              <p className="text-xs font-semibold text-slate-600">Tambah ke daftar Teman Dekat</p>
              <input
                type="text"
                value={friendNameInput}
                onChange={(e) => setFriendNameInput(e.target.value)}
                placeholder="Nama teman (mis: Raka)"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={friendHandleInput}
                  onChange={(e) => setFriendHandleInput(e.target.value)}
                  placeholder="@username"
                  className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={() => {
                    const h = friendHandleInput.trim();
                    if (!h || !onToggleCloseFriend) return;
                    void Promise.resolve(onToggleCloseFriend(h, friendNameInput.trim() || h)).then(() => {
                      setFriendHandleInput('');
                      setFriendNameInput('');
                      onOpenToast('Daftar Teman Dekat diperbarui.');
                    });
                  }}
                  className="rounded-xl bg-emerald-700 px-4 text-xs font-bold text-white"
                >
                  Tambah
                </button>
              </div>
            </div>
            <div className="space-y-2">
              {closeFriends.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-500">Belum ada Teman Dekat ditambahkan.</p>
              ) : (
                closeFriends.map((f) => (
                  <div key={f.handle} className="flex items-center justify-between rounded-2xl bg-white px-4 py-3 shadow-sm">
                    <div>
                      <p className="text-sm font-bold text-slate-900">{f.name}</p>
                      <p className="text-xs text-slate-500">{f.handle}</p>
                    </div>
                    {onToggleCloseFriend && (
                      <button
                        type="button"
                        onClick={() => void onToggleCloseFriend(f.handle, f.name)}
                        className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-rose-600"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        );

      case 'blocked':
        return (
          <div className="space-y-3">
            <div className="flex gap-2 rounded-2xl bg-white p-3 shadow-sm">
              <input
                type="text"
                value={blockHandleInput}
                onChange={(e) => setBlockHandleInput(e.target.value)}
                placeholder="@username yang ingin diblokir"
                className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  const h = blockHandleInput.trim();
                  if (!h || !onToggleBlocked) return;
                  void Promise.resolve(onToggleBlocked(h, h)).then(() => {
                    setBlockHandleInput('');
                    onOpenToast(`Akun ${h} ditambahkan ke daftar blokir.`);
                  });
                }}
                className="rounded-xl bg-rose-600 px-4 text-xs font-bold text-white"
              >
                Blokir
              </button>
            </div>
            {blockedUsers.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-500">Tidak ada akun yang diblokir saat ini.</p>
            ) : (
              blockedUsers.map((b) => (
                <div key={b.handle} className="flex items-center justify-between rounded-2xl bg-white px-4 py-3 shadow-sm">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{b.name}</p>
                    <p className="text-xs text-slate-500">{b.handle}</p>
                  </div>
                  {onToggleBlocked && (
                    <button
                      type="button"
                      onClick={() => void Promise.resolve(onToggleBlocked(b.handle, b.name)).then(() => onOpenToast(`Blokir ${b.handle} dibuka.`))}
                      className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700"
                    >
                      Buka Blokir
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        );

      case 'tampilan':
        return (
          <div className="space-y-3">
            <div className="rounded-2xl bg-white p-4 shadow-sm space-y-2.5">
              <p className="text-xs font-bold text-slate-700">Tema Aplikasi</p>
              <div className="grid grid-cols-3 gap-2">
                {([
                  { id: 'dark', label: 'Gelap' },
                  { id: 'light', label: 'Terang' },
                  { id: 'auto', label: 'Otomatis' },
                ] as const).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => void updateBoth({ themePreference: t.id })}
                    className={`min-h-[42px] rounded-xl border text-xs font-bold transition ${
                      accSettings.themePreference === t.id
                        ? 'border-emerald-600 bg-emerald-700 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm space-y-2.5">
              <p className="text-xs font-bold text-slate-700">Ukuran Teks</p>
              <div className="grid grid-cols-3 gap-2">
                {([
                  { id: 'kecil', label: 'Kecil' },
                  { id: 'normal', label: 'Normal' },
                  { id: 'besar', label: 'Besar' },
                ] as const).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => void updateBoth({ fontScale: f.id })}
                    className={`min-h-[42px] rounded-xl border text-xs font-bold transition ${
                      accSettings.fontScale === f.id
                        ? 'border-emerald-600 bg-emerald-700 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
            <ToggleRow
              label="Autoplay Video HD"
              desc="Matikan untuk menghemat kuota dan baterai di Redmi A5."
              checked={accSettings.autoplayEnabled}
              onChange={() => void updateBoth({ autoplayEnabled: !accSettings.autoplayEnabled })}
            />
          </div>
        );

      case 'aksesibilitas':
        return (
          <div className="space-y-2.5">
            <ToggleRow
              label="Kontras Tinggi"
              desc="Memperjelas batas tombol dan keterbacaan teks."
              checked={accSettings.highContrast}
              onChange={() => void updateBoth({ highContrast: !accSettings.highContrast })}
            />
            <ToggleRow
              label="Kurangi Animasi"
              desc="Meringankan performa perangkat dan nyaman bagi mata sensitif."
              checked={accSettings.reducedMotion}
              onChange={() => void updateBoth({ reducedMotion: !accSettings.reducedMotion })}
            />
            <ToggleRow
              label="Petunjuk Navigasi Keyboard"
              desc="Tampilkan pintasan angka 1–5 dan huruf P di desktop."
              checked={accSettings.keyboardHints}
              onChange={() => void updateBoth({ keyboardHints: !accSettings.keyboardHints })}
            />
            <ToggleRow
              label="Deskripsi Teks Ikon"
              desc="Tambahkan keterangan baca untuk pembaca layar."
              checked={accSettings.iconDescriptions}
              onChange={() => void updateBoth({ iconDescriptions: !accSettings.iconDescriptions })}
            />
          </div>
        );

      case 'kontak-lokasi':
        return (
          <div className="space-y-3">
            <ToggleRow
              label="Sinkronisasi Kontak"
              desc="Hanya digunakan jika Anda memberi izin secara manual untuk mencari teman."
              checked={accSettings.contactSyncEnabled}
              onChange={() => void updateBoth({ contactSyncEnabled: !accSettings.contactSyncEnabled })}
            />
            <div className="rounded-2xl bg-white p-4 shadow-sm space-y-2.5">
              <p className="text-xs font-bold text-slate-700">Izin Lokasi Perangkat</p>
              <div className="grid grid-cols-3 gap-2">
                {([
                  { id: 'aktif', label: 'Selalu' },
                  { id: 'saat_dipakai', label: 'Saat Dipakai' },
                  { id: 'mati', label: 'Mati' },
                ] as const).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => void updateBoth({ locationPermission: opt.id })}
                    className={`min-h-[40px] rounded-xl border text-xs font-bold ${
                      accSettings.locationPermission === opt.id
                        ? 'border-emerald-600 bg-emerald-700 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-slate-500">
                Akses GPS asli memerlukan izin browser/perangkat. Anda dapat mematikan kapan saja.
              </p>
            </div>
            <ToggleRow
              label="Lokasi Presisi"
              desc="Jika mati, hanya menampilkan perkiraan kota/wilayah."
              checked={accSettings.locationPrivacyPrecise}
              onChange={() => void updateBoth({ locationPrivacyPrecise: !accSettings.locationPrivacyPrecise })}
            />
          </div>
        );

      case 'kesejahteraan':
        return (
          <div className="space-y-3">
            <div className="rounded-2xl bg-white p-4 shadow-sm space-y-3">
              <p className="text-sm font-bold text-slate-900">Batas Waktu Layar Harian</p>
              <div className="grid grid-cols-4 gap-2">
                {[30, 60, 90, 120].map((min) => (
                  <button
                    key={min}
                    type="button"
                    onClick={() => {
                      void updateBoth({ dailyScreenTimeMin: min });
                      onOpenToast(`Pengingat waktu layar diatur ke ${min} menit/hari.`);
                    }}
                    className={`min-h-[42px] rounded-xl border text-xs font-bold ${
                      accSettings.dailyScreenTimeMin === min
                        ? 'border-emerald-600 bg-emerald-700 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700'
                    }`}
                  >
                    {min} mnt
                  </button>
                ))}
              </div>
            </div>
          </div>
        );

      case 'keluarga':
        return (
          <div className="space-y-3">
            <ToggleRow
              label="Mode Pelibatan Keluarga"
              desc="Aktifkan filter konten aman dan pengingat istirahat keluarga."
              checked={accSettings.familyPairingEnabled}
              onChange={() => void updateBoth({ familyPairingEnabled: !accSettings.familyPairingEnabled })}
            />
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs text-emerald-900 leading-relaxed">
              Mode ini menjaga pengalaman anak &amp; keluarga tetap aman dengan membatasi pesan asing dan menyarankan jeda waktu layar.
            </div>
          </div>
        );

      case 'wallpaper':
        return (
          <div className="grid grid-cols-2 gap-3">
            {WALLPAPERS.map((wp) => {
              const active = accSettings.wallpaperId === wp.id;
              return (
                <button
                  key={wp.id}
                  type="button"
                  onClick={() => {
                    void updateBoth({ wallpaperId: wp.id });
                    onOpenToast(`Wallpaper "${wp.name}" diterapkan.`);
                  }}
                  className={`overflow-hidden rounded-2xl border-2 text-left transition ${
                    active ? 'border-emerald-600 shadow-md' : 'border-transparent'
                  }`}
                >
                  <div className={`h-24 bg-gradient-to-br ${wp.preview}`} />
                  <div className="flex items-center justify-between bg-white px-3 py-2">
                    <span className="text-xs font-bold text-slate-900">{wp.name}</span>
                    {active && <Check className="h-4 w-4 text-emerald-600" />}
                  </div>
                </button>
              );
            })}
          </div>
        );

      case 'clear-cache':
        return (
          <div className="rounded-2xl bg-white p-5 shadow-sm space-y-4 text-center">
            <Trash2 className="mx-auto h-10 w-10 text-amber-600" />
            <div>
              <p className="text-base font-extrabold text-slate-900">Kosongkan Cache Aplikasi?</p>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Ukuran cache sementara: <strong>{accSettings.offlineCacheMb} MB</strong>. Menghapus cache <strong>tidak akan menghapus</strong> akun, foto profil, pesan, atau riwayat transaksi Anda.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSubPage(null)}
                className="min-h-[44px] rounded-xl border border-slate-300 bg-white text-sm font-bold text-slate-700"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={clearing}
                onClick={async () => {
                  setClearing(true);
                  try {
                    if (onClearCache) await onClearCache();
                    await updateBoth({ offlineCacheMb: 0 });
                    onOpenToast('Cache sementara berhasil dibersihkan.');
                    setSubPage(null);
                  } finally {
                    setClearing(false);
                  }
                }}
                className="min-h-[44px] rounded-xl bg-amber-600 text-sm font-extrabold text-white disabled:opacity-60"
              >
                {clearing ? 'Membersihkan...' : 'Kosongkan'}
              </button>
            </div>
          </div>
        );

      case 'bantuan':
        return (
          <div className="space-y-2.5 text-xs text-slate-700">
            {[
              { q: 'Apakah saldo di Dompet uang asli?', a: 'Belum. Gateway pembayaran eksternal (DANA, GoPay, OVO, QRIS, Bank) berstatus Belum Terhubung dan transaksi uji tercatat sebagai simulasi.' },
              { q: 'Bagaimana cara menghemat kuota di Redmi A5?', a: 'Aktifkan Mode Lite & Penghemat Data di bagian Cache & Seluler, serta matikan Autoplay HD.' },
              { q: 'Apakah PIN Dompet disimpan aman?', a: 'Ya, PIN di-hash di server menggunakan scrypt acak dan tidak pernah disimpan dalam teks biasa.' },
            ].map((item) => (
              <div key={item.q} className="rounded-2xl bg-white p-4 shadow-sm space-y-1">
                <p className="font-bold text-slate-900">{item.q}</p>
                <p className="leading-relaxed text-slate-600">{item.a}</p>
              </div>
            ))}
          </div>
        );

      case 'privasi':
        return (
          <div className="rounded-2xl bg-white p-4 shadow-sm space-y-2.5 text-xs text-slate-600 leading-relaxed">
            <p className="text-sm font-extrabold text-slate-900">Pusat Privasi GENVAR WORD</p>
            <p>• Anda memegang kendali atas visibilitas akun, daftar mengikuti, video yang disukai, komentar, mention, dan izin kontak/lokasi.</p>
            <p>• File ekspor data JSON tidak menyertakan PIN hash, salt, OTP, ataupun nomor rekening penuh.</p>
            <p>• Data pembayaran pihak ketiga tidak pernah disimpan sebelum integrasi resmi diaktifkan.</p>
          </div>
        );

      case 'ketentuan':
        return (
          <div className="rounded-2xl bg-white p-4 shadow-sm space-y-2.5 text-xs text-slate-600 leading-relaxed">
            <p className="text-sm font-extrabold text-slate-900">Ketentuan &amp; Kebijakan PT GENVAR WORD</p>
            <p>Versi Aplikasi: v48.2.3 (480203)</p>
            <p>Gunakan ruang publik secara santun, hormati privasi pengguna lain, dan jangan membagikan data rahasia (PIN, OTP, CVV, password) kepada siapa pun.</p>
          </div>
        );

      case 'lapor':
        return (
          <div className="rounded-2xl bg-white p-4 shadow-sm space-y-3">
            <p className="text-sm font-bold text-slate-900">Laporkan Masalah</p>
            <textarea
              rows={4}
              value={reportText}
              onChange={(e) => setReportText(e.target.value)}
              placeholder="Jelaskan kendala yang Anda alami secara singkat..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                if (!reportText.trim()) {
                  onOpenToast('Tuliskan deskripsi masalah terlebih dahulu.');
                  return;
                }
                setReportText('');
                setSubPage(null);
                onOpenToast('Laporan masalah dicatat di perangkat Anda (kanal tiket server menunggu integrasi).');
              }}
              className="w-full min-h-[44px] rounded-xl bg-emerald-700 text-sm font-extrabold text-white"
            >
              Kirim Laporan
            </button>
          </div>
        );

      case 'confirm-logout':
        return (
          <div className="rounded-2xl bg-white p-5 shadow-sm space-y-4 text-center">
            <ShieldAlert className="mx-auto h-10 w-10 text-rose-600" />
            <div>
              <p className="text-base font-extrabold text-slate-900">Keluar dari Akun?</p>
              <p className="mt-1 text-xs text-slate-600">
                Anda akan kembali ke layar masuk untuk akun <strong>{activeHandle}</strong>. Data tersimpan tetap aman.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSubPage(null)}
                className="min-h-[44px] rounded-xl border border-slate-300 text-sm font-bold text-slate-700"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  setSubPage(null);
                  onClose();
                  onLogout();
                }}
                className="min-h-[44px] rounded-xl bg-rose-600 text-sm font-extrabold text-white"
              >
                Ya, Keluar
              </button>
            </div>
          </div>
        );
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 z-[65] flex items-center justify-center bg-black/55 backdrop-blur-sm sm:p-4"
        role="dialog"
        aria-modal="true"
        aria-label="Pengaturan dan privasi"
      >
        <div className="relative flex h-full sm:max-h-[90dvh] w-full sm:max-w-[540px] lg:max-w-2xl flex-col bg-slate-100 text-slate-900 sm:rounded-3xl shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between bg-white px-4 py-3.5 border-b border-slate-200 shrink-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                if (subPage) setSubPage(null);
                else onClose();
              }}
              aria-label={subPage ? 'Kembali ke pengaturan' : 'Tutup pengaturan'}
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-slate-100 text-slate-800"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <h2 className="font-display text-base font-extrabold text-slate-950 truncate">
              {subPage ? subTitleMap[subPage] : 'Pengaturan dan privasi'}
            </h2>
            <span className="w-9" />
          </div>

          <div className="flex-1 overflow-y-auto px-3 sm:px-5 py-4 space-y-5">
            {subPage ? (
              renderSubPage()
            ) : (
              <>
                {display && onTogglePresentation && (
                  <section className="space-y-1.5" aria-label="Tampilan Layar Otomatis">
                    <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-white px-4 py-3 shadow-xs">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-emerald-900 truncate">
                          Tampilan Otomatis Aktif · {display.label}
                        </p>
                        <p className="text-[11px] text-slate-500 tabular-nums">
                          {display.width} × {display.height} · {display.orientation === 'landscape' ? 'Lanskap' : 'Potret'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          onTogglePresentation();
                        }}
                        aria-label="Toggle layar penuh otomatis"
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-white hover:bg-emerald-600 transition"
                      >
                        {display.isPresentation ? (
                          <Minimize2 className="h-4 w-4" />
                        ) : (
                          <Maximize2 className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </section>
                )}

                {/* VIP & 400 Centang Gratis */}
                {(onOpenVipModal || onOpenBadgesModal) && (
                  <section className="space-y-2" aria-label="VIP dan Lencana Verifikasi">
                    <h3 className="px-2 text-xs font-bold text-emerald-800">
                      VIP &amp; Centang Gratis ({badgeCount})
                    </h3>
                    <div className="overflow-hidden rounded-2xl border border-amber-300/70 bg-gradient-to-br from-[#071f19] via-[#0a2c23] to-[#11241c] text-white shadow-md divide-y divide-white/10">
                      {onOpenVipModal && (
                        <button
                          type="button"
                          onClick={() => { soundEngine.playClick(); onOpenVipModal(); }}
                          className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition hover:bg-white/5"
                        >
                          <span className="flex items-center gap-3 min-w-0">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-300/50 bg-gradient-to-br from-amber-500/30 to-emerald-600/30 text-amber-300">
                              <Crown className="h-5 w-5" />
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate text-sm font-extrabold text-amber-200">
                                Kartu VIP &amp; QR Code
                              </span>
                              <span className="block truncate text-[11px] text-emerald-200/85">
                                QR Profil, QR Bayar &amp; Pemindai aman
                              </span>
                            </span>
                          </span>
                          <span className="flex items-center gap-1.5 shrink-0">
                            <QrCode className="h-4 w-4 text-amber-300" />
                            <ChevronRight className="h-4 w-4 text-amber-200/80" />
                          </span>
                        </button>
                      )}

                      {onOpenBadgesModal && (
                        <button
                          type="button"
                          onClick={() => { soundEngine.playClick(); onOpenBadgesModal(); }}
                          className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition hover:bg-white/5"
                        >
                          <span className="flex items-center gap-3 min-w-0">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-400/50 bg-emerald-500/15">
                              {activeBadge ? <BadgeIcon badge={activeBadge} size={24} /> : <Award className="h-5 w-5 text-emerald-300" />}
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate text-sm font-extrabold text-white">
                                Pilihan Centang Gratis ({badgeCount})
                              </span>
                              <span className="block truncate text-[11px] text-emerald-300">
                                {activeBadge ? `Aktif: ${activeBadge.name}` : 'Pilih variasi lencana'}
                              </span>
                            </span>
                          </span>
                          <span className="flex items-center gap-1.5 shrink-0">
                            <span className="rounded-md bg-emerald-500/25 border border-emerald-400/40 px-2 py-0.5 text-[10px] font-extrabold text-emerald-200">
                              GRATIS
                            </span>
                            <ChevronRight className="h-4 w-4 text-emerald-200/80" />
                          </span>
                        </button>
                      )}
                    </div>
                  </section>
                )}

                {/* Aktivitas */}
                <section className="space-y-1.5">
                  <h3 className="px-2 text-xs font-semibold text-slate-500">Aktivitas</h3>
                  <div className="overflow-hidden rounded-2xl bg-white shadow-sm divide-y divide-slate-100">
                    <SettingRow icon={<FileText className="h-4 w-4" />} label="Kelola postingan" onClick={() => setShowActivityCenter(true)} />
                    <SettingRow
                      icon={<SlidersHorizontal className="h-4 w-4" />}
                      label="Preferensi konten"
                      value={accSettings.autoplayEnabled ? 'HD Otomatis' : 'Hemat Kuota'}
                      onClick={() => setSubPage('tampilan')}
                    />
                    <SettingRow
                      icon={<Bell className="h-4 w-4" />}
                      label="Notifikasi"
                      value={accSettings.inboxNotifications ? 'Aktif' : 'Senyap'}
                      onClick={() => void updateBoth({ inboxNotifications: !accSettings.inboxNotifications })}
                    />
                    <SettingRow
                      icon={<Clock className="h-4 w-4" />}
                      label="Waktu dan kesejahteraan"
                      value={`${accSettings.dailyScreenTimeMin} mnt/hari`}
                      onClick={() => setSubPage('kesejahteraan')}
                    />
                    <SettingRow
                      icon={<Users className="h-4 w-4" />}
                      label="Pelibatan Keluarga"
                      value={accSettings.familyPairingEnabled ? 'Aktif' : 'Mati'}
                      onClick={() => setSubPage('keluarga')}
                    />
                  </div>
                </section>

                {/* Akun */}
                <section className="space-y-1.5">
                  <h3 className="px-2 text-xs font-semibold text-slate-500">Akun</h3>
                  <div className="overflow-hidden rounded-2xl bg-white shadow-sm divide-y divide-slate-100">
                    <SettingRow icon={<UserCircle2 className="h-4 w-4" />} label="Akun" value={activeHandle} onClick={() => setSubPage('akun')} />
                    <SettingRow
                      icon={<ShieldCheck className="h-4 w-4" />}
                      label="Keamanan & izin"
                      value={accSettings.twoFactorEnabled ? '2FA Aktif' : 'Standar'}
                      onClick={() => setSubPage('keamanan')}
                    />
                    <SettingRow
                      icon={<ShoppingBag className="h-4 w-4" />}
                      label="Pesanan Anda"
                      onClick={() => {
                        if (onOpenShopOrders) {
                          onClose();
                          onOpenShopOrders();
                        } else {
                          onOpenToast('Buka tab Toko untuk melihat riwayat pesanan.');
                        }
                      }}
                    />
                    <SettingRow
                      icon={<Share2 className="h-4 w-4" />}
                      label="Bagikan profil"
                      onClick={() => {
                        if (onOpenVipModal) onOpenVipModal();
                        else onOpenToast(`https://genvarword.id/${activeHandle.replace(/^@/, '')}`);
                      }}
                    />
                  </div>
                </section>

                {/* Visibilitas */}
                <section className="space-y-1.5">
                  <h3 className="px-2 text-xs font-semibold text-slate-500">Visibilitas</h3>
                  <div className="overflow-hidden rounded-2xl bg-white shadow-sm divide-y divide-slate-100">
                    <SettingRow
                      icon={<Lock className="h-4 w-4" />}
                      label="Akun privat"
                      value={accSettings.privateAccount ? 'Privat' : 'Publik'}
                      onClick={() => {
                        const next = !accSettings.privateAccount;
                        void updateBoth({ privateAccount: next });
                        onOpenToast(`Akun privat: ${next ? 'Aktif' : 'Publik'}`);
                      }}
                    />
                    <SettingRow
                      icon={<Users className="h-4 w-4" />}
                      label="Teman Dekat"
                      value={`${closeFriends.length}`}
                      onClick={() => setSubPage('close-friends')}
                    />
                    <SettingRow
                      icon={<Ban className="h-4 w-4" />}
                      label="Akun yang diblokir"
                      value={`${blockedUsers.length}`}
                      onClick={() => setSubPage('blocked')}
                    />
                    <SettingRow
                      icon={<Eye className="h-4 w-4" />}
                      label="Status online & terakhir aktif"
                      value={accSettings.showActivityStatus ? accSettings.lastSeenVisibility : 'Sembunyi'}
                      onClick={() => {
                        const next = cycleVisibility(accSettings.lastSeenVisibility);
                        void updateBoth({ lastSeenVisibility: next });
                      }}
                    />
                    <SettingRow
                      icon={<Video className="h-4 w-4" />}
                      label="Siapa yang bisa menghubungi"
                      value={accSettings.whoCanContact}
                      onClick={() => void updateBoth({ whoCanContact: cycleVisibility(accSettings.whoCanContact) })}
                    />
                  </div>
                </section>

                {/* Interaksi */}
                <section className="space-y-1.5">
                  <h3 className="px-2 text-xs font-semibold text-slate-500">Interaksi</h3>
                  <div className="overflow-hidden rounded-2xl bg-white shadow-sm divide-y divide-slate-100">
                    <SettingRow
                      icon={<MessageSquare className="h-4 w-4" />}
                      label="Komentar"
                      value={accSettings.commentAudience}
                      onClick={() => {
                        const next = COMMENT_CYCLE[(COMMENT_CYCLE.indexOf(accSettings.commentAudience) + 1) % COMMENT_CYCLE.length];
                        void updateBoth({ commentAudience: next });
                      }}
                    />
                    <SettingRow
                      icon={<AtSign className="h-4 w-4" />}
                      label="Sebutan (Mention)"
                      value={accSettings.mentionAudience}
                      onClick={() => void updateBoth({ mentionAudience: cycleVisibility(accSettings.mentionAudience) })}
                    />
                    <SettingRow
                      icon={<Send className="h-4 w-4" />}
                      label="Pesan langsung"
                      value={accSettings.dmAudience}
                      onClick={() => void updateBoth({ dmAudience: cycleVisibility(accSettings.dmAudience) })}
                    />
                    <SettingRow
                      icon={<Repeat2 className="h-4 w-4" />}
                      label="Penggunaan ulang konten"
                      value={accSettings.allowContentReuse ? 'Aktif' : 'Nonaktif'}
                      onClick={() => void updateBoth({ allowContentReuse: !accSettings.allowContentReuse })}
                    />
                    <SettingRow
                      icon={<Link2 className="h-4 w-4" />}
                      label="Tampilkan profil saat berbagi tautan"
                      value={accSettings.shareProfileOnLink ? 'Aktif' : 'Nonaktif'}
                      onClick={() => void updateBoth({ shareProfileOnLink: !accSettings.shareProfileOnLink })}
                    />
                    <SettingRow
                      icon={<Download className="h-4 w-4" />}
                      label="Unduhan"
                      value={accSettings.allowDownloads ? 'Aktif' : 'Nonaktif'}
                      onClick={() => void updateBoth({ allowDownloads: !accSettings.allowDownloads })}
                    />
                    <SettingRow
                      icon={<Users className="h-4 w-4" />}
                      label="Daftar mengikuti"
                      value={accSettings.followingListVisibility}
                      onClick={() => void updateBoth({ followingListVisibility: cycleVisibility(accSettings.followingListVisibility) })}
                    />
                    <SettingRow
                      icon={<Heart className="h-4 w-4" />}
                      label="Video yang disukai"
                      value={accSettings.likedVideosVisibility}
                      onClick={() => void updateBoth({ likedVideosVisibility: cycleVisibility(accSettings.likedVideosVisibility) })}
                    />
                    <SettingRow
                      icon={<Eye className="h-4 w-4" />}
                      label="Penonton profil"
                      value={accSettings.profileViewersEnabled ? 'Aktif' : 'Nonaktif'}
                      onClick={() => void updateBoth({ profileViewersEnabled: !accSettings.profileViewersEnabled })}
                    />
                  </div>
                </section>

                {/* Konten & Tampilan */}
                <section className="space-y-1.5">
                  <h3 className="px-2 text-xs font-semibold text-slate-500">Konten &amp; Tampilan</h3>
                  <div className="overflow-hidden rounded-2xl bg-white shadow-sm divide-y divide-slate-100">
                    <SettingRow
                      icon={<Music className="h-4 w-4" />}
                      label="Musik"
                      value={accSettings.musicAutoSync ? 'Sinkron Otomatis' : 'Manual'}
                      onClick={() => void updateBoth({ musicAutoSync: !accSettings.musicAutoSync })}
                    />
                    <SettingRow
                      icon={<MessageCircle className="h-4 w-4" />}
                      label="Kotak Masuk & Perpesanan"
                      value={accSettings.inboxNotifications ? 'Aktif' : 'Senyap'}
                      onClick={() => void updateBoth({ inboxNotifications: !accSettings.inboxNotifications })}
                    />
                    <SettingRow
                      icon={<Clock className="h-4 w-4" />}
                      label="Pusat aktivitas"
                      value={unreadActivities > 0 ? `${unreadActivities} baru` : `${activities.length}`}
                      dot={unreadActivities > 0}
                      onClick={() => setShowActivityCenter(true)}
                    />
                    <SettingRow
                      icon={<Megaphone className="h-4 w-4" />}
                      label="Personalisasi iklan"
                      value={accSettings.adPersonalization ? 'Aktif' : 'Nonaktif'}
                      onClick={() => void updateBoth({ adPersonalization: !accSettings.adPersonalization })}
                    />
                    <SettingRow
                      icon={<PlaySquare className="h-4 w-4" />}
                      label="Pemutaran"
                      value={accSettings.autoplayEnabled ? 'Autoplay' : 'Manual'}
                      onClick={() => void updateBoth({ autoplayEnabled: !accSettings.autoplayEnabled })}
                    />
                    <SettingRow
                      icon={<Moon className="h-4 w-4" />}
                      label="Tampilan & tema"
                      value={accSettings.themePreference}
                      onClick={() => setSubPage('tampilan')}
                    />
                    <SettingRow
                      icon={<Globe className="h-4 w-4" />}
                      label="Bahasa (Global & Daerah)"
                      value={activeLangEntry ? `${activeLangEntry.flagEmoji || activeLangEntry.regionLabel || ''} ${activeLangEntry.indonesianName}`.trim() : 'Indonesia'}
                      onClick={() => setShowLangCenter(true)}
                    />
                    <SettingRow
                      icon={<Accessibility className="h-4 w-4" />}
                      label="Aksesibilitas"
                      value={accSettings.highContrast || accSettings.reducedMotion ? 'Kustom' : 'Standar'}
                      onClick={() => setSubPage('aksesibilitas')}
                    />
                    <SettingRow
                      icon={<MapPin className="h-4 w-4" />}
                      label="Kontak dan lokasi"
                      value={accSettings.locationPermission === 'mati' ? 'Mati' : 'Terkontrol'}
                      onClick={() => setSubPage('kontak-lokasi')}
                    />
                  </div>
                </section>

                {/* Cache & Seluler */}
                <section className="space-y-1.5">
                  <h3 className="px-2 text-xs font-semibold text-slate-500">Cache &amp; Seluler</h3>
                  <div className="overflow-hidden rounded-2xl bg-white shadow-sm divide-y divide-slate-100">
                    <SettingRow
                      icon={<CloudOff className="h-4 w-4" />}
                      label="Video offline"
                      value={`${offlineCount} tersimpan`}
                      onClick={() => {
                        if (onOpenOfflineVideos) {
                          onClose();
                          onOpenOfflineVideos();
                        } else {
                          onOpenToast(`${offlineCount} video offline tersimpan.`);
                        }
                      }}
                    />
                    <SettingRow
                      icon={<Trash2 className="h-4 w-4" />}
                      label="Kosongkan ruang"
                      value={`${accSettings.offlineCacheMb} MB`}
                      onClick={() => setSubPage('clear-cache')}
                    />
                    <SettingRow
                      icon={<Signal className="h-4 w-4" />}
                      label="Penghemat Data"
                      value={accSettings.dataSaver ? 'Aktif' : 'Nonaktif'}
                      onClick={() => void updateBoth({ dataSaver: !accSettings.dataSaver })}
                    />
                    <SettingRow
                      icon={<Sparkles className="h-4 w-4" />}
                      label="Wallpaper"
                      value={WALLPAPERS.find((w) => w.id === accSettings.wallpaperId)?.name || 'Emerald'}
                      onClick={() => setSubPage('wallpaper')}
                    />
                    <SettingRow
                      icon={<Smartphone className="h-4 w-4" />}
                      label="Mode lite (Redmi A5)"
                      value={accSettings.liteMode ? 'Aktif' : 'Nonaktif'}
                      onClick={() => void updateBoth({ liteMode: !accSettings.liteMode })}
                    />
                  </div>
                </section>

                {/* Dukungan & Tentang */}
                <section className="space-y-1.5">
                  <h3 className="px-2 text-xs font-semibold text-slate-500">Dukungan &amp; Tentang</h3>
                  <div className="overflow-hidden rounded-2xl bg-white shadow-sm divide-y divide-slate-100">
                    <SettingRow icon={<Headphones className="h-4 w-4" />} label="Pusat Bantuan & FAQ" onClick={() => setSubPage('bantuan')} />
                    <SettingRow icon={<Shield className="h-4 w-4" />} label="Pusat Privasi" onClick={() => setSubPage('privasi')} />
                    <SettingRow icon={<FileText className="h-4 w-4" />} label="Ketentuan dan Kebijakan" onClick={() => setSubPage('ketentuan')} />
                    <SettingRow icon={<ShieldAlert className="h-4 w-4" />} label="Laporkan masalah" onClick={() => setSubPage('lapor')} />
                  </div>
                </section>

                {/* Login */}
                <section className="space-y-1.5">
                  <h3 className="px-2 text-xs font-semibold text-slate-500">Login</h3>
                  <div className="overflow-hidden rounded-2xl bg-white shadow-sm divide-y divide-slate-100">
                    <SettingRow
                      icon={<ArrowLeftRight className="h-4 w-4" />}
                      label="Beralih akun"
                      onClick={() => setShowSwitchSheet(true)}
                    />
                    <SettingRow
                      icon={<Plus className="h-4 w-4 text-emerald-700" />}
                      label="Tambah akun"
                      onClick={() => {
                        onClose();
                        onAddAccount();
                      }}
                    />
                    <SettingRow
                      icon={<LogOut className="h-4 w-4 text-rose-600" />}
                      label="Keluar"
                      onClick={() => setSubPage('confirm-logout')}
                    />
                  </div>
                </section>

                <p className="py-3 text-center text-[11px] font-medium text-slate-400">
                  v48.2.3(480203) · PT GENVAR WORD
                </p>
              </>
            )}
          </div>

          {showSwitchSheet && (
            <div className="absolute inset-0 z-20 flex flex-col justify-end bg-black/45">
              <button
                type="button"
                aria-label="Tutup panel beralih akun"
                onClick={() => setShowSwitchSheet(false)}
                className="flex-1 w-full"
              />
              <div className="rounded-t-3xl bg-white pb-6 shadow-2xl">
                <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
                  <span className="w-8" />
                  <h3 className="font-display text-sm font-extrabold text-slate-950">Beralih akun</h3>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setShowSwitchSheet(false);
                    }}
                    aria-label="Tutup beralih akun"
                    className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-slate-100 text-slate-700"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
                  {accounts.map((acc) => {
                    const isActive = acc.handle.toLowerCase() === activeHandle.toLowerCase();
                    return (
                      <button
                        key={acc.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          onSwitchAccount(acc);
                          setShowSwitchSheet(false);
                        }}
                        className="flex w-full items-center justify-between px-5 py-3.5 hover:bg-slate-50"
                      >
                        <span className="flex items-center gap-3 min-w-0">
                          <span
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-extrabold text-white"
                            style={{ backgroundColor: acc.avatarColor }}
                          >
                            {acc.name.slice(0, 1).toUpperCase()}
                          </span>
                          <span className="text-left min-w-0">
                            <span className="block truncate text-sm font-bold text-slate-900">
                              {acc.handle.replace(/^@/, '')}
                            </span>
                            <span className="block truncate text-[11px] text-slate-500">{acc.name}</span>
                          </span>
                        </span>
                        {isActive && <Check className="h-5 w-5 text-emerald-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setShowSwitchSheet(false);
                    onClose();
                    onAddAccount();
                  }}
                  className="flex w-full items-center gap-3 px-5 py-3.5 border-t border-slate-100 hover:bg-slate-50 text-left"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-700">
                    <Plus className="h-5 w-5" />
                  </span>
                  <span className="text-sm font-bold text-slate-900">Tambah akun</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <LanguageCenterModal
        isOpen={showLangCenter}
        settings={accSettings}
        onClose={() => setShowLangCenter(false)}
        onSave={updateBoth}
        onToast={onOpenToast}
      />

      <ActivityCenterModal
        isOpen={showActivityCenter}
        activities={activities}
        onClose={() => setShowActivityCenter(false)}
        onMarkRead={(id) => onMarkActivitiesRead?.(id)}
        onDelete={(id) => onDeleteActivity?.(id)}
      />
    </>
  );
};
