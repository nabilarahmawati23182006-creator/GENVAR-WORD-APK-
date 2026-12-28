export type ActivityCategory =
  | 'semua'
  | 'suka'
  | 'komentar'
  | 'pengikut'
  | 'sebutan'
  | 'akun'
  | 'keamanan'
  | 'login'
  | 'pesanan'
  | 'transaksi';

export interface AccountActivityItem {
  id: string;
  category: Exclude<ActivityCategory, 'semua'>;
  title: string;
  detail: string;
  timestamp: number;
  read: boolean;
}

export interface AccountHighlight {
  id: string;
  label: string;
  color: string;
  description: string;
  createdAt: number;
}

export interface OfflineVideoEntry {
  id: string;
  title: string;
  creator: string;
  sizeMb: number;
  savedAt: number;
}

export interface ActiveSession {
  id: string;
  device: string;
  location: string;
  lastActive: number;
  current: boolean;
}

export interface SavedBankAccount {
  id: string;
  bankId: string;
  bankName: string;
  accountName: string;
  maskedNumber: string;
  isPrimary: boolean;
  addedAt: number;
}

export type WalletTxKind =
  | 'topup'
  | 'transfer_in'
  | 'transfer_out'
  | 'withdraw'
  | 'payment'
  | 'bill'
  | 'refund';

export interface WalletTransaction {
  id: string;
  idempotencyKey: string;
  kind: WalletTxKind;
  title: string;
  counterparty: string;
  methodLabel: string;
  amount: number;
  status: 'berhasil' | 'tertahan' | 'gagal' | 'simulasi';
  note?: string;
  createdAt: number;
}

export interface WalletState {
  availableBalance: number;
  heldBalance: number;
  hasPin: boolean;
  kycStatus: 'belum_verifikasi' | 'menunggu_review' | 'terverifikasi_simulasi';
  dailyLimit: number;
  savedBanks: SavedBankAccount[];
  transactions: WalletTransaction[];
}

export interface FullProfileExtras {
  experience?: string;
  professionalInfo?: string;
  socialLinks?: { label: string; url: string }[];
  fundraisingTitle?: string;
  email?: string;
  phone?: string;
  birthDate?: string;
}

export interface FullAccountSettings {
  language: string;
  contentLanguage: string;
  autoTranslate: boolean;
  subtitleLanguage: string;
  audioLanguage: string;
  notificationLanguage: string;
  privateAccount: boolean;
  showActivityStatus: boolean;
  lastSeenVisibility: 'Semua orang' | 'Teman' | 'Hanya Anda';
  whoCanContact: 'Semua orang' | 'Teman' | 'Hanya Anda';
  taggingAudience: 'Semua orang' | 'Teman' | 'Hanya Anda';
  mentionAudience: 'Semua orang' | 'Teman' | 'Hanya Anda';
  commentAudience: 'Semua Masyarakat' | 'Pejabat Terverifikasi' | 'Teman';
  dmAudience: 'Semua orang' | 'Teman' | 'Hanya Anda';
  allowContentReuse: boolean;
  shareProfileOnLink: boolean;
  allowDownloads: boolean;
  followingListVisibility: 'Semua orang' | 'Teman' | 'Hanya Anda';
  likedVideosVisibility: 'Semua orang' | 'Teman' | 'Hanya Anda';
  profileViewersEnabled: boolean;
  themePreference: 'dark' | 'light' | 'auto';
  fontScale: 'kecil' | 'normal' | 'besar';
  highContrast: boolean;
  reducedMotion: boolean;
  keyboardHints: boolean;
  iconDescriptions: boolean;
  autoplayEnabled: boolean;
  adPersonalization: boolean;
  musicAutoSync: boolean;
  inboxNotifications: boolean;
  dailyScreenTimeMin: number;
  familyPairingEnabled: boolean;
  contactSyncEnabled: boolean;
  locationPermission: 'aktif' | 'saat_dipakai' | 'mati';
  locationPrivacyPrecise: boolean;
  dataSaver: boolean;
  liteMode: boolean;
  wallpaperId: string;
  offlineCacheMb: number;
  emailNotifications: boolean;
  twoFactorEnabled: boolean;
}

export interface AccountBootstrapPayload {
  handle: string;
  profile: {
    name: string;
    handle: string;
    bio: string;
    location: string;
    avatarUrl?: string;
    bannerUrl?: string;
  } & FullProfileExtras;
  settings: FullAccountSettings;
  wallet: WalletState;
  activities: AccountActivityItem[];
  highlights: AccountHighlight[];
  offlineVideos: OfflineVideoEntry[];
  sessions: ActiveSession[];
  blockedUsers: { handle: string; name: string; blockedAt: number }[];
  closeFriends: { handle: string; name: string }[];
  deactivated: boolean;
}
