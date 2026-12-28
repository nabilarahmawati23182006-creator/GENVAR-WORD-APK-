import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type {
  AccountActivityItem,
  AccountBootstrapPayload,
  AccountHighlight,
  ActiveSession,
  FullAccountSettings,
  FullProfileExtras,
  OfflineVideoEntry,
  SavedBankAccount,
  WalletState,
  WalletTransaction,
} from '../src/types/account';
import {
  maskAccountNumber,
  normalizeUsername,
  validatePinFormat,
  validateProfileUpdate,
  validateSafeProfileUrl,
  validateWalletTx,
} from '../src/utils/profileWalletHelpers';

interface AccountRecord {
  handle: string;
  name: string;
  bio: string;
  location: string;
  avatarUrl?: string;
  bannerUrl?: string;
  extras: FullProfileExtras;
  settings: FullAccountSettings;
  wallet: WalletState & { pinSalt?: string; pinHash?: string };
  activities: AccountActivityItem[];
  highlights: AccountHighlight[];
  offlineVideos: OfflineVideoEntry[];
  sessions: ActiveSession[];
  blockedUsers: { handle: string; name: string; blockedAt: number }[];
  closeFriends: { handle: string; name: string }[];
  deactivated: boolean;
}

interface AccountDb {
  accounts: Record<string, AccountRecord>;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.resolve(DATA_DIR, 'account-store.json');

function defaultSettings(): FullAccountSettings {
  return {
    language: 'id',
    contentLanguage: 'id',
    autoTranslate: true,
    subtitleLanguage: 'id',
    audioLanguage: 'id',
    notificationLanguage: 'id',
    privateAccount: false,
    showActivityStatus: true,
    lastSeenVisibility: 'Semua orang',
    whoCanContact: 'Semua orang',
    taggingAudience: 'Semua orang',
    mentionAudience: 'Semua orang',
    commentAudience: 'Semua Masyarakat',
    dmAudience: 'Semua orang',
    allowContentReuse: true,
    shareProfileOnLink: true,
    allowDownloads: true,
    followingListVisibility: 'Semua orang',
    likedVideosVisibility: 'Hanya Anda',
    profileViewersEnabled: false,
    themePreference: 'dark',
    fontScale: 'normal',
    highContrast: false,
    reducedMotion: false,
    keyboardHints: true,
    iconDescriptions: true,
    autoplayEnabled: true,
    adPersonalization: false,
    musicAutoSync: true,
    inboxNotifications: true,
    dailyScreenTimeMin: 60,
    familyPairingEnabled: false,
    contactSyncEnabled: false,
    locationPermission: 'saat_dipakai',
    locationPrivacyPrecise: false,
    dataSaver: true,
    liteMode: false,
    wallpaperId: 'emerald-glow',
    offlineCacheMb: 0,
    emailNotifications: true,
    twoFactorEnabled: false,
  };
}

function hashPin(pin: string, saltHex: string): string {
  return crypto.scryptSync(pin, saltHex, 32).toString('hex');
}

function safeEqualHex(a: string, b: string): boolean {
  try {
    const bufA = Buffer.from(a, 'hex');
    const bufB = Buffer.from(b, 'hex');
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  } catch {
    return false;
  }
}

export class AccountStore {
  private db: AccountDb = { accounts: {} };

  constructor() {
    this.ensurePathSafe();
    this.load();
  }

  private ensurePathSafe() {
    if (!DB_PATH.startsWith(DATA_DIR + path.sep)) {
      throw new Error('Unsafe account store path');
    }
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  }

  private load() {
    try {
      if (fs.existsSync(DB_PATH)) {
        const raw = fs.readFileSync(DB_PATH, 'utf8');
        const parsed = JSON.parse(raw) as AccountDb;
        if (parsed && typeof parsed.accounts === 'object') {
          this.db = parsed;
        }
      }
    } catch {
      this.db = { accounts: {} };
    }
  }

  private save() {
    this.ensurePathSafe();
    const tmp = `${DB_PATH}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(this.db, null, 2), 'utf8');
    fs.renameSync(tmp, DB_PATH);
  }

  private createDefaultAccount(handle: string, seedName?: string): AccountRecord {
    const now = Date.now();
    const norm = `@${normalizeUsername(handle || 'kreator.genvar')}`;
    const displayName = seedName?.trim() || norm.slice(1).replace(/[._]/g, ' ');
    return {
      handle: norm,
      name: displayName,
      bio: 'Founder & Creator PT GENVAR WORD — Inovasi Tanpa Batas.',
      location: 'Indonesia',
      extras: {
        experience: 'Pendiri & Kreator Digital di PT GENVAR WORD (2024–sekarang)',
        professionalInfo: 'Teknologi Sosial, Media Kreatif & UMKM Nusantara',
        socialLinks: [
          { label: 'Linktree Resmi', url: 'https://linktr.ee/genvarword' },
          { label: 'Portal GENVAR WORD', url: 'https://genvarword.id' },
        ],
        fundraisingTitle: '',
        email: '',
        phone: '',
      },
      settings: defaultSettings(),
      wallet: {
        // Honest initial state: zero unbacked fake cash; users explicitly run clearly-labeled simulation top-ups.
        availableBalance: 0,
        heldBalance: 0,
        hasPin: false,
        kycStatus: 'belum_verifikasi',
        dailyLimit: 5_000_000,
        savedBanks: [],
        transactions: [],
      },
      activities: [
        {
          id: `act-${now}-1`,
          category: 'akun',
          title: 'Akun GENVAR WORD aktif',
          detail: 'Profil, pengaturan privasi, bahasa global, dan pusat aktivitas siap digunakan.',
          timestamp: now - 1000 * 60 * 45,
          read: false,
        },
        {
          id: `act-${now}-2`,
          category: 'keamanan',
          title: 'Status gateway pembayaran',
          detail: 'Dompet GENVAR WORD siap mencatat transaksi uji. Gateway bank/QRIS resmi berstatus Belum Terhubung.',
          timestamp: now - 1000 * 60 * 20,
          read: false,
        },
        {
          id: `act-${now}-3`,
          category: 'login',
          title: 'Sesi aktif terdeteksi',
          detail: 'Anda masuk ke perangkat ini melalui Gerbang Ekosistem GENVAR WORD.',
          timestamp: now - 1000 * 60 * 5,
          read: true,
        },
      ],
      highlights: [
        { id: 'sorotan', label: 'Sorotan', color: '#10b981', description: 'Sorotan resmi PT GENVAR WORD 2026.', createdAt: now },
        { id: 'prestasi', label: 'Prestasi', color: '#f59e0b', description: 'Pencapaian & penghargaan kreator Nusantara.', createdAt: now },
        { id: 'youtube', label: 'YouTube', color: '#f43f5e', description: 'Kanal video resmi GENVAR WORD.', createdAt: now },
        { id: 'shop', label: 'Shop', color: '#14b8a6', description: 'Katalog resmi GENVARMART & UMKM.', createdAt: now },
        { id: 'giveaway', label: 'Giveaway', color: '#38bdf8', description: 'Program apresiasi komunitas & koin kreator.', createdAt: now },
      ],
      offlineVideos: [],
      sessions: [
        {
          id: `sess-${now}`,
          device: 'Perangkat Ini (Browser Aktif)',
          location: 'Indonesia',
          lastActive: now,
          current: true,
        },
      ],
      blockedUsers: [],
      closeFriends: [],
      deactivated: false,
    };
  }

  public ensureAccount(handleRaw: string, seedName?: string): AccountRecord {
    const key = `@${normalizeUsername(handleRaw || 'kreator.genvar')}`;
    if (!this.db.accounts[key]) {
      this.db.accounts[key] = this.createDefaultAccount(key, seedName);
      this.save();
    }
    return this.db.accounts[key];
  }

  private toBootstrap(acc: AccountRecord): AccountBootstrapPayload {
    // Strip private cryptographic fields (pinSalt, pinHash) before sending to client!
    const { pinSalt: _s, pinHash: _h, ...safeWallet } = acc.wallet;
    return {
      handle: acc.handle,
      profile: {
        name: acc.name,
        handle: acc.handle,
        bio: acc.bio,
        location: acc.location,
        avatarUrl: acc.avatarUrl,
        bannerUrl: acc.bannerUrl,
        ...acc.extras,
      },
      settings: acc.settings,
      wallet: { ...safeWallet, hasPin: Boolean(acc.wallet.pinHash) },
      activities: acc.activities,
      highlights: acc.highlights,
      offlineVideos: acc.offlineVideos,
      sessions: acc.sessions,
      blockedUsers: acc.blockedUsers,
      closeFriends: acc.closeFriends,
      deactivated: acc.deactivated,
    };
  }

  public getBootstrap(handleRaw: string, seedName?: string): AccountBootstrapPayload {
    return this.toBootstrap(this.ensureAccount(handleRaw, seedName));
  }

  public pushActivity(acc: AccountRecord, category: AccountActivityItem['category'], title: string, detail: string) {
    acc.activities.unshift({
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      category,
      title,
      detail,
      timestamp: Date.now(),
      read: false,
    });
    if (acc.activities.length > 100) {
      acc.activities = acc.activities.slice(0, 100);
    }
  }

  public updateProfile(
    currentHandleRaw: string,
    patch: {
      name?: string;
      handle?: string;
      bio?: string;
      location?: string;
      avatarUrl?: string;
      bannerUrl?: string;
      experience?: string;
      professionalInfo?: string;
      socialLinks?: { label: string; url: string }[];
      fundraisingTitle?: string;
      email?: string;
      phone?: string;
    }
  ): AccountBootstrapPayload {
    const oldKey = `@${normalizeUsername(currentHandleRaw)}`;
    const acc = this.ensureAccount(oldKey);
    const existingHandles = Object.keys(this.db.accounts).concat(['@genvarword.id', '@raka.dev', '@dinakuliner', '@admintoko', '@sekretariat']);
    const check = validateProfileUpdate({
      name: patch.name ?? acc.name,
      handle: patch.handle ?? acc.handle,
      bio: patch.bio ?? acc.bio,
      existingHandles,
      currentHandle: oldKey,
    });
    if (!check.valid) {
      throw new Error(check.error || 'Data profil tidak valid.');
    }

    acc.name = (patch.name ?? acc.name).trim();
    acc.bio = (patch.bio ?? acc.bio).trim();
    if (typeof patch.location === 'string') acc.location = patch.location.trim().slice(0, 80);
    if (typeof patch.avatarUrl === 'string') {
      const safe = validateSafeProfileUrl(patch.avatarUrl);
      if (safe) acc.avatarUrl = safe;
    }
    if (typeof patch.bannerUrl === 'string') {
      const safe = validateSafeProfileUrl(patch.bannerUrl);
      if (safe) acc.bannerUrl = safe;
    }
    if (typeof patch.experience === 'string') acc.extras.experience = patch.experience.trim().slice(0, 200);
    if (typeof patch.professionalInfo === 'string') acc.extras.professionalInfo = patch.professionalInfo.trim().slice(0, 200);
    if (typeof patch.fundraisingTitle === 'string') acc.extras.fundraisingTitle = patch.fundraisingTitle.trim().slice(0, 120);
    if (typeof patch.email === 'string') acc.extras.email = patch.email.trim().slice(0, 120);
    if (typeof patch.phone === 'string') acc.extras.phone = patch.phone.trim().slice(0, 30);
    if (Array.isArray(patch.socialLinks)) {
      acc.extras.socialLinks = patch.socialLinks
        .slice(0, 8)
        .map((l) => {
          const safe = validateSafeProfileUrl(String(l.url || ''));
          return safe ? { label: String(l.label || 'Tautan').trim().slice(0, 40), url: safe } : null;
        })
        .filter((x): x is { label: string; url: string } => Boolean(x));
    }

    const newKey = check.cleanHandle;
    if (newKey !== oldKey) {
      acc.handle = newKey;
      this.db.accounts[newKey] = acc;
      delete this.db.accounts[oldKey];
    }

    this.pushActivity(acc, 'akun', 'Profil diperbarui', `Perubahan profil ${acc.name} (${acc.handle}) tersimpan ke server.`);
    this.save();
    return this.toBootstrap(acc);
  }

  public updateSettings(handleRaw: string, patch: Partial<FullAccountSettings>): AccountBootstrapPayload {
    const acc = this.ensureAccount(handleRaw);
    acc.settings = { ...acc.settings, ...patch };
    this.save();
    return this.toBootstrap(acc);
  }

  public clearCache(handleRaw: string): AccountBootstrapPayload {
    const acc = this.ensureAccount(handleRaw);
    const freed = acc.settings.offlineCacheMb;
    acc.settings.offlineCacheMb = 0;
    this.pushActivity(acc, 'akun', 'Cache dibersihkan', `Berhasil membersihkan ${freed} MB cache sementara tanpa menghapus data akun atau pesan penting.`);
    this.save();
    return this.toBootstrap(acc);
  }

  public addHighlight(handleRaw: string, label: string, description: string, color = '#10b981') {
    const acc = this.ensureAccount(handleRaw);
    const cleanLabel = label.trim().slice(0, 24);
    if (!cleanLabel) throw new Error('Nama sorotan tidak boleh kosong.');
    const item: AccountHighlight = {
      id: `hl-${Date.now()}`,
      label: cleanLabel,
      description: description.trim().slice(0, 200) || `Sorotan ${cleanLabel} milik ${acc.name}.`,
      color: /^#[0-9a-f]{6}$/i.test(color) ? color : '#10b981',
      createdAt: Date.now(),
    };
    acc.highlights.push(item);
    this.save();
    return this.toBootstrap(acc);
  }

  public toggleCloseFriend(handleRaw: string, targetHandleRaw: string, targetName: string) {
    const acc = this.ensureAccount(handleRaw);
    const tHandle = `@${normalizeUsername(targetHandleRaw)}`;
    const idx = acc.closeFriends.findIndex((x) => x.handle === tHandle);
    if (idx >= 0) acc.closeFriends.splice(idx, 1);
    else acc.closeFriends.push({ handle: tHandle, name: targetName.trim().slice(0, 50) || tHandle });
    this.save();
    return this.toBootstrap(acc);
  }

  public toggleBlocked(handleRaw: string, targetHandleRaw: string, targetName: string) {
    const acc = this.ensureAccount(handleRaw);
    const tHandle = `@${normalizeUsername(targetHandleRaw)}`;
    const idx = acc.blockedUsers.findIndex((x) => x.handle === tHandle);
    if (idx >= 0) {
      acc.blockedUsers.splice(idx, 1);
      this.pushActivity(acc, 'keamanan', 'Buka blokir akun', `${targetName || tHandle} telah dihapus dari daftar blokir.`);
    } else {
      acc.blockedUsers.push({ handle: tHandle, name: targetName.trim().slice(0, 50) || tHandle, blockedAt: Date.now() });
      this.pushActivity(acc, 'keamanan', 'Akun diblokir', `${targetName || tHandle} ditambahkan ke daftar blokir.`);
    }
    this.save();
    return this.toBootstrap(acc);
  }

  public markActivitiesRead(handleRaw: string, id?: string) {
    const acc = this.ensureAccount(handleRaw);
    for (const a of acc.activities) {
      if (!id || a.id === id) a.read = true;
    }
    this.save();
    return this.toBootstrap(acc);
  }

  public deleteActivity(handleRaw: string, id: string) {
    const acc = this.ensureAccount(handleRaw);
    acc.activities = acc.activities.filter((a) => a.id !== id);
    this.save();
    return this.toBootstrap(acc);
  }

  public revokeSession(handleRaw: string, sessionId: string) {
    const acc = this.ensureAccount(handleRaw);
    acc.sessions = acc.sessions.filter((s) => s.current || s.id !== sessionId);
    this.pushActivity(acc, 'login', 'Sesi dicabut', 'Perangkat lain berhasil dikeluarkan dari akun Anda.');
    this.save();
    return this.toBootstrap(acc);
  }

  public toggle2FA(handleRaw: string) {
    const acc = this.ensureAccount(handleRaw);
    acc.settings.twoFactorEnabled = !acc.settings.twoFactorEnabled;
    this.pushActivity(
      acc,
      'keamanan',
      acc.settings.twoFactorEnabled ? 'Verifikasi 2 Langkah aktif' : 'Verifikasi 2 Langkah nonaktif',
      'Pengaturan keamanan akun berhasil diperbarui di server.'
    );
    this.save();
    return this.toBootstrap(acc);
  }

  public deactivateAccount(handleRaw: string, deactivated: boolean) {
    const acc = this.ensureAccount(handleRaw);
    acc.deactivated = deactivated;
    this.pushActivity(
      acc,
      'keamanan',
      deactivated ? 'Akun dinonaktifkan sementara' : 'Akun diaktifkan kembali',
      deactivated ? 'Profil disembunyikan dari publik sampai Anda mengaktifkan kembali.' : 'Profil kembali aktif di GENVAR WORD.'
    );
    this.save();
    return this.toBootstrap(acc);
  }

  public addOfflineVideo(handleRaw: string, title: string, creator: string, sizeMb = 14) {
    const acc = this.ensureAccount(handleRaw);
    const entry: OfflineVideoEntry = {
      id: `off-${Date.now()}`,
      title: title.trim().slice(0, 80) || 'Video GENVAR WORD',
      creator: creator.trim().slice(0, 40) || 'Kreator',
      sizeMb: Math.max(1, Math.min(500, Number(sizeMb) || 14)),
      savedAt: Date.now(),
    };
    acc.offlineVideos.unshift(entry);
    acc.settings.offlineCacheMb = Math.max(0, (acc.settings.offlineCacheMb || 0) + entry.sizeMb);
    this.save();
    return this.toBootstrap(acc);
  }

  public removeOfflineVideo(handleRaw: string, id: string) {
    const acc = this.ensureAccount(handleRaw);
    const target = acc.offlineVideos.find((v) => v.id === id);
    if (target) {
      acc.offlineVideos = acc.offlineVideos.filter((v) => v.id !== id);
      acc.settings.offlineCacheMb = Math.max(0, (acc.settings.offlineCacheMb || 0) - target.sizeMb);
    }
    this.save();
    return this.toBootstrap(acc);
  }

  // ── Ultimate Wallet (Server-Authoritative, Scrypt PIN, Idempotent) ──
  public setWalletPin(handleRaw: string, pin: string) {
    const check = validatePinFormat(pin);
    if (!check.valid) throw new Error(check.error);
    const acc = this.ensureAccount(handleRaw);
    const salt = crypto.randomBytes(16).toString('hex');
    acc.wallet.pinSalt = salt;
    acc.wallet.pinHash = hashPin(pin, salt);
    acc.wallet.hasPin = true;
    this.pushActivity(acc, 'keamanan', 'PIN transaksi diatur', 'PIN Dompet GENVAR WORD di-hash aman di server.');
    this.save();
    return this.toBootstrap(acc);
  }

  public verifyWalletPin(handleRaw: string, pin: string): boolean {
    const acc = this.ensureAccount(handleRaw);
    if (!acc.wallet.pinHash || !acc.wallet.pinSalt) return false;
    const candidate = hashPin(String(pin || ''), acc.wallet.pinSalt);
    return safeEqualHex(candidate, acc.wallet.pinHash);
  }

  public addSavedBank(handleRaw: string, input: { bankId: string; bankName: string; accountName: string; accountNumber: string }) {
    const acc = this.ensureAccount(handleRaw);
    const cleanNum = input.accountNumber.replace(/\D/g, '');
    if (cleanNum.length < 6 || cleanNum.length > 24) {
      throw new Error('Nomor rekening / e-wallet harus 6–24 digit angka.');
    }
    if (!input.accountName.trim() || input.accountName.trim().length < 2) {
      throw new Error('Nama pemilik rekening wajib diisi.');
    }
    const item: SavedBankAccount = {
      id: `bank-${Date.now()}`,
      bankId: input.bankId.trim().slice(0, 20),
      bankName: input.bankName.trim().slice(0, 40),
      accountName: input.accountName.trim().slice(0, 60),
      // Never store raw full bank account numbers unnecessarily; store masked reference only!
      maskedNumber: maskAccountNumber(cleanNum),
      isPrimary: acc.wallet.savedBanks.length === 0,
      addedAt: Date.now(),
    };
    acc.wallet.savedBanks.push(item);
    this.pushActivity(acc, 'transaksi', 'Rekening tujuan ditambahkan', `${item.bankName} (${item.maskedNumber}) disimpan.`);
    this.save();
    return this.toBootstrap(acc);
  }

  public deleteSavedBank(handleRaw: string, id: string) {
    const acc = this.ensureAccount(handleRaw);
    acc.wallet.savedBanks = acc.wallet.savedBanks.filter((b) => b.id !== id);
    this.save();
    return this.toBootstrap(acc);
  }

  public executeWalletTx(
    handleRaw: string,
    input: {
      idempotencyKey: string;
      kind: 'topup' | 'transfer_out' | 'withdraw' | 'payment' | 'bill';
      amount: number;
      recipient?: string;
      methodLabel?: string;
      note?: string;
      pin?: string;
    }
  ): { bootstrap: AccountBootstrapPayload; transaction: WalletTransaction; duplicate: boolean } {
    const acc = this.ensureAccount(handleRaw);
    const idem = String(input.idempotencyKey || '').trim();
    if (!idem || idem.length < 8) {
      throw new Error('Kunci keamanan transaksi (idempotency) tidak valid.');
    }
    const existing = acc.wallet.transactions.find((t) => t.idempotencyKey === idem);
    if (existing) {
      return { bootstrap: this.toBootstrap(acc), transaction: existing, duplicate: true };
    }

    // Require PIN verification if user has set a transaction PIN
    if (acc.wallet.pinHash && input.kind !== 'topup') {
      if (!this.verifyWalletPin(acc.handle, String(input.pin || ''))) {
        throw new Error('PIN transaksi salah. Transaksi dibatalkan.');
      }
    }

    const amt = Math.floor(Number(input.amount));
    const check = validateWalletTx({
      amount: amt,
      availableBalance: acc.wallet.availableBalance,
      kind: input.kind,
      recipient: input.recipient,
    });
    if (!check.valid) throw new Error(check.error);

    if (input.kind === 'topup') {
      acc.wallet.availableBalance += amt;
    } else {
      acc.wallet.availableBalance -= amt;
    }

    const titleMap: Record<typeof input.kind, string> = {
      topup: 'Top Up Saldo Uji Sistem',
      transfer_out: 'Transfer Antar Pengguna',
      withdraw: 'Pencairan Dana (Simulasi)',
      payment: 'Pembayaran GENVARMART / Layanan',
      bill: 'Pembayaran Tagihan',
    };

    const tx: WalletTransaction = {
      id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      idempotencyKey: idem,
      kind: input.kind,
      title: titleMap[input.kind],
      counterparty: (input.recipient || input.methodLabel || 'Dompet Internal GENVAR WORD').trim().slice(0, 60),
      methodLabel: (input.methodLabel || 'Dompet Internal (Simulasi)').trim().slice(0, 50),
      amount: amt,
      status: 'simulasi',
      note: (input.note || 'Pencatatan internal uji sistem — gateway bank/QRIS resmi Belum Terhubung.').trim().slice(0, 140),
      createdAt: Date.now(),
    };
    acc.wallet.transactions.unshift(tx);

    // If transferring to another GENVAR WORD handle, credit the recipient's ledger too
    if (input.kind === 'transfer_out' && input.recipient) {
      const targetKey = `@${normalizeUsername(input.recipient)}`;
      if (targetKey !== acc.handle) {
        const target = this.ensureAccount(targetKey);
        target.wallet.availableBalance += amt;
        target.wallet.transactions.unshift({
          id: `tx-${Date.now()}-in-${Math.random().toString(36).slice(2, 5)}`,
          idempotencyKey: `${idem}-in`,
          kind: 'transfer_in',
          title: 'Terima Transfer Pengguna',
          counterparty: acc.handle,
          methodLabel: 'Dompet Internal (Simulasi)',
          amount: amt,
          status: 'simulasi',
          note: input.note?.trim().slice(0, 140),
          createdAt: Date.now(),
        });
        this.pushActivity(target, 'transaksi', 'Transfer masuk (Simulasi)', `Menerima Rp ${amt.toLocaleString('id-ID')} dari ${acc.handle}.`);
      }
    }

    this.pushActivity(
      acc,
      'transaksi',
      tx.title,
      `Rp ${amt.toLocaleString('id-ID')} · ${tx.counterparty} (${tx.status}).`
    );
    this.save();
    return { bootstrap: this.toBootstrap(acc), transaction: tx, duplicate: false };
  }

  public exportAccountData(handleRaw: string) {
    const data = this.getBootstrap(handleRaw);
    return {
      exportedAt: new Date().toISOString(),
      platform: 'GENVAR WORD (PT GENVAR WORD)',
      note: 'PIN, OTP, CVV, dan kredensial rahasia tidak pernah disertakan dalam ekspor.',
      ...data,
    };
  }
}
