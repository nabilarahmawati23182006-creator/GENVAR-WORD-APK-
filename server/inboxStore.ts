import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type {
  DirectoryUser,
  FriendRequestItem,
  InboxActivityNotif,
  InboxBootstrapPayload,
  InboxCallRecord,
  InboxMessage,
  InboxStory,
  InboxSystemNotif,
  InboxThread,
  InboxUserPrefs,
  PublicAspirationPost,
} from '../src/types/inbox';
import {
  buildDeterministicThreadId,
  buildSellerThreadId,
  formatShortTime,
  moderatePublicText,
  normalizeHandle,
  validateSafeMediaUrl,
} from '../src/utils/inboxHelpers';

interface PersistedInboxState {
  users: Record<string, DirectoryUser>;
  prefs: Record<string, InboxUserPrefs>;
  threads: Record<string, InboxThread>;
  stories: InboxStory[];
  calls: InboxCallRecord[];
  friendRequests: FriendRequestItem[];
  systemNotifs: InboxSystemNotif[];
  activityNotifs: InboxActivityNotif[];
  publicPosts: PublicAspirationPost[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'inbox-store.json');

function assertSafeStorePath(targetPath: string) {
  if (!targetPath.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Path store tidak diizinkan');
  }
}

export function hashSecretPin(pin: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(pin, salt, 32).toString('hex');
  return `${salt}:${derived}`;
}

export function verifySecretPin(pin: string, storedHash?: string): boolean {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const candidate = crypto.scryptSync(pin, salt, 32);
  const expected = Buffer.from(keyHex, 'hex');
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

function nowTimeLabel(ts = Date.now()): string {
  return new Date(ts).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

function buildInitialState(): PersistedInboxState {
  const now = Date.now();
  const min = 60_000;
  const hr = 60 * min;

  const seedUsers: DirectoryUser[] = [
    {
      handle: '@genvarword.id',
      name: 'Tim Resmi PT GENVAR WORD',
      bio: 'Layanan resmi, pengumuman fitur, dan dukungan komunitas Nusantara.',
      location: 'Jakarta & Sukabumi',
      avatarColor: '#10b981',
      badgeId: 'badge-021',
      online: true,
      lastSeen: now,
      isOfficial: true,
      verified: true,
    },
    {
      handle: '@raka.dev',
      name: 'Raka Pratama',
      bio: 'Kreator teknologi & video sinematik di GENVAR WORD.',
      location: 'Bandung',
      avatarColor: '#38bdf8',
      badgeId: 'badge-001',
      online: true,
      lastSeen: now,
      verified: true,
    },
    {
      handle: '@dinakuliner',
      name: 'Dina Kuliner Nusantara',
      bio: 'Berburu jajanan malam dan resep rumahan terbaik.',
      location: 'Kota Bandung',
      avatarColor: '#f59e0b',
      badgeId: 'badge-043',
      online: false,
      lastSeen: now - 14 * min,
      verified: true,
    },
    {
      handle: '@admintoko',
      name: 'Admin Toko UMKM Berkah',
      bio: 'Toko resmi produk UMKM lokal & gadget GENVARMART.',
      location: 'Sukabumi',
      avatarColor: '#16a34a',
      badgeId: 'badge-022',
      online: true,
      lastSeen: now,
      isSeller: true,
      sellerStore: 'UMKM Berkah Official',
      verified: true,
    },
    {
      handle: '@sekretariat',
      name: 'Sekretariat Daerah',
      bio: 'Kanal resmi layanan masyarakat & tanggapan aspirasi publik.',
      location: 'Indonesia',
      avatarColor: '#0284c7',
      badgeId: 'badge-025',
      online: true,
      lastSeen: now,
      isOfficial: true,
      verified: true,
    },
    {
      handle: '@sitiaisyah',
      name: 'Siti Aisyah',
      bio: 'Mentor optimasi toko UMKM & kreator live harian.',
      location: 'Surabaya',
      avatarColor: '#059669',
      badgeId: 'badge-012',
      online: true,
      lastSeen: now,
      verified: true,
    },
    {
      handle: '@arif.tek',
      name: 'Arif Teknologi',
      bio: 'Berbagi preset filter Emerald & tips ringan HP.',
      location: 'Yogyakarta',
      avatarColor: '#0f766e',
      online: false,
      lastSeen: now - 2 * hr,
    },
    {
      handle: '@budi.s',
      name: 'Budi Santoso',
      bio: 'Anggota keluarga besar GENVAR WORD.',
      location: 'Bogor',
      avatarColor: '#22c55e',
      online: false,
      lastSeen: now - 5 * hr,
    },
  ];

  const users: Record<string, DirectoryUser> = {};
  for (const u of seedUsers) users[u.handle] = u;

  const grpKreator: InboxThread = {
    id: 'grp:kreator-maju-halus',
    kind: 'group',
    name: 'Komunitas Kreator Maju Halus',
    handleOrLabel: 'Grup Resmi Kreator',
    avatarColor: '#059669',
    badgeId: 'badge-025',
    participants: ['@genvarword.id', '@raka.dev', '@dinakuliner', '@sitiaisyah', '@arif.tek', '@admintoko'],
    admins: ['@genvarword.id', '@sitiaisyah'],
    description: 'Ruang diskusi kreator, kelas optimasi toko, dan jadwal live bareng.',
    unreadBy: {},
    updatedAt: now - 15 * min,
    messages: [
      {
        id: 'seed-g1',
        threadId: 'grp:kreator-maju-halus',
        senderHandle: '@sitiaisyah',
        senderName: 'Siti Aisyah',
        text: 'Selamat pagi semua kreator! Ada kelas optimasi toko jam 19.00 WIB malam ini.',
        type: 'text',
        timestamp: nowTimeLabel(now - 55 * min),
        createdAt: now - 55 * min,
        status: 'read',
        readBy: ['@genvarword.id', '@raka.dev'],
        deliveredTo: ['@genvarword.id', '@raka.dev'],
      },
      {
        id: 'seed-g2',
        threadId: 'grp:kreator-maju-halus',
        senderHandle: '@arif.tek',
        senderName: 'Arif Teknologi',
        text: 'Siap hadir! Saya juga mau bagikan preset ringan untuk pengguna Redmi A5.',
        type: 'text',
        timestamp: nowTimeLabel(now - 15 * min),
        createdAt: now - 15 * min,
        status: 'delivered',
        readBy: [],
        deliveredTo: ['@genvarword.id'],
      },
    ],
  };
  grpKreator.lastMessage = grpKreator.messages[grpKreator.messages.length - 1];

  const grpUmkm: InboxThread = {
    id: 'grp:umkm-nusantara',
    kind: 'group',
    name: 'Jejaring UMKM Nusantara',
    handleOrLabel: 'Komunitas Penjual',
    avatarColor: '#0284c7',
    participants: ['@admintoko', '@dinakuliner', '@budi.s', '@genvarword.id'],
    admins: ['@admintoko'],
    description: 'Berbagi informasi pengiriman, promo, dan kolaborasi produk lokal.',
    unreadBy: {},
    updatedAt: now - 3 * hr,
    messages: [
      {
        id: 'seed-g3',
        threadId: 'grp:umkm-nusantara',
        senderHandle: '@admintoko',
        senderName: 'Admin Toko UMKM Berkah',
        text: 'Silakan bagikan tautan produk toko GENVAR WORD Anda di ruang diskusi ini.',
        type: 'text',
        timestamp: nowTimeLabel(now - 3 * hr),
        createdAt: now - 3 * hr,
        status: 'read',
        readBy: ['@dinakuliner'],
        deliveredTo: ['@dinakuliner'],
      },
    ],
  };
  grpUmkm.lastMessage = grpUmkm.messages[grpUmkm.messages.length - 1];

  const stories: InboxStory[] = [
    {
      id: 'st-tim',
      authorHandle: '@genvarword.id',
      authorName: 'Tim Resmi PT GENVAR WORD',
      avatarColor: '#10b981',
      kind: 'text',
      text: 'Live Aspirasi & Perayaan Maju Halus 2026 dibuka hari ini! Balas cerita ini kalau ada pertanyaan.',
      bgColor: '#065f46',
      createdAt: now - 40 * min,
      expiresAt: now + 23 * hr,
      viewedBy: [],
    },
    {
      id: 'st-raka',
      authorHandle: '@raka.dev',
      authorName: 'Raka Pratama',
      avatarColor: '#38bdf8',
      kind: 'text',
      text: 'Siap bantu review video pendek & tips setting kamera ringan buat HP Android.',
      bgColor: '#0369a1',
      createdAt: now - 90 * min,
      expiresAt: now + 22 * hr,
      viewedBy: [],
    },
    {
      id: 'st-dina',
      authorHandle: '@dinakuliner',
      authorName: 'Dina Kuliner Nusantara',
      avatarColor: '#f59e0b',
      kind: 'text',
      text: 'Update Kota: jajanan malam Bandung lagi ramai banget! Rekomendasi favoritmu apa?',
      bgColor: '#b45309',
      createdAt: now - 2 * hr,
      expiresAt: now + 20 * hr,
      viewedBy: [],
    },
    {
      id: 'st-admin',
      authorHandle: '@admintoko',
      authorName: 'Admin Toko UMKM Berkah',
      avatarColor: '#16a34a',
      kind: 'text',
      text: 'Promo Flash Sale GENVARMART! Bisa chat langsung untuk tanya stok & nego grosir.',
      bgColor: '#14532d',
      createdAt: now - 3 * hr,
      expiresAt: now + 19 * hr,
      viewedBy: [],
    },
  ];

  const systemNotifs: InboxSystemNotif[] = [
    {
      id: 'sys-1',
      category: 'genvar',
      source: 'GENVAR WORD',
      title: 'Tentang tag pencarian visual',
      summary: 'Apa itu tag pencarian visual? Temukan konten & produk mirip cukup lewat kamera.',
      detail: 'Ketuk ikon kamera di bilah pencarian Beranda atau GENVARMART untuk memindai produk, lokasi wisata, atau referensi visual tanpa perlu mengetik panjang.',
      timeLabel: '16 j',
      createdAt: now - 16 * hr,
      actionLabel: 'Pelajari fitur',
      readBy: [],
      icon: 'brand',
    },
    {
      id: 'sys-2',
      category: 'akun',
      source: 'Pembaruan akun',
      title: 'Chat Realtime & Panggilan WebRTC Aktif',
      summary: 'Kirim pesan tersimpan di server, telepon suara, dan video call grup 4+ kini aktif.',
      detail: 'Semua pesan teks, suara, lampiran, dan status dibaca tersimpan aman di server sehingga tetap ada saat aplikasi ditutup dan dibuka kembali.',
      timeLabel: '2 j',
      createdAt: now - 2 * hr,
      actionLabel: 'Mengerti',
      readBy: [],
      icon: 'mail',
    },
    {
      id: 'sys-3',
      category: 'publik',
      source: 'GENVAR WORD',
      title: 'Balasan Resmi Pusat Komunikasi Publik',
      summary: 'Sekretariat Daerah menanggapi usulan penerangan & transportasi ramah disabilitas.',
      detail: 'Tanggapan resmi telah dipublikasikan di ruang Pusat Komunikasi Publik. Anda dapat membaca, memberi dukungan, dan berdiskusi secara tertib.',
      timeLabel: '30 mnt',
      createdAt: now - 30 * min,
      actionLabel: 'Buka ruang publik',
      readBy: [],
      icon: 'public',
    },
    {
      id: 'sys-4',
      category: 'akun',
      source: 'Keamanan',
      title: 'Kunci PIN Chat Terkunci Tersedia',
      summary: 'Amankan obrolan pribadi Anda dengan PIN 4–6 digit atau verifikasi sidik jari perangkat.',
      detail: 'Buka baris Chat Terkunci di Kotak Masuk untuk membuat PIN baru, mengunci chat penting, atau membuka kembali chat rahasia.',
      timeLabel: '1 h',
      createdAt: now - 24 * hr,
      actionLabel: 'Atur sekarang',
      readBy: [],
      icon: 'shield',
    },
  ];

  const activityNotifs: InboxActivityNotif[] = [
    {
      id: 'act-1',
      kind: 'follow',
      actorHandle: '@sekretariat',
      actorName: 'Sekretariat Daerah',
      actorColor: '#0284c7',
      targetHandle: '@sekretariat',
      text: 'mulai mengikuti Anda.',
      timeLabel: '5 mnt',
      createdAt: now - 5 * min,
      readBy: [],
    },
    {
      id: 'act-2',
      kind: 'follow',
      actorHandle: '@sitiaisyah',
      actorName: 'Siti Aisyah',
      actorColor: '#059669',
      targetHandle: '@sitiaisyah',
      text: 'mulai mengikuti Anda.',
      timeLabel: '22 mnt',
      createdAt: now - 22 * min,
      readBy: [],
    },
    {
      id: 'act-3',
      kind: 'comment',
      actorHandle: '@raka.dev',
      actorName: 'Raka Pratama',
      actorColor: '#38bdf8',
      targetPostId: 'post-1',
      targetCommentId: 'c-1',
      text: 'mengomentari video Anda: "Transisinya halus banget, mantap buat referensi!"',
      timeLabel: '18 mnt',
      createdAt: now - 18 * min,
      readBy: [],
    },
    {
      id: 'act-4',
      kind: 'like',
      actorHandle: '@dinakuliner',
      actorName: 'Dina Kuliner Nusantara',
      actorColor: '#f59e0b',
      targetPostId: 'post-1',
      text: 'menyukai postingan Anda di Beranda.',
      timeLabel: '1 j',
      createdAt: now - 1 * hr,
      readBy: [],
    },
    {
      id: 'act-5',
      kind: 'mention',
      actorHandle: '@genvarword.id',
      actorName: 'Tim Resmi PT GENVAR WORD',
      actorColor: '#10b981',
      targetPostId: 'post-2',
      text: 'menyebut @Anda di diskusi komunitas Maju Halus.',
      timeLabel: '2 j',
      createdAt: now - 2 * hr,
      readBy: [],
    },
  ];

  const publicPosts: PublicAspirationPost[] = [
    {
      id: 'pub-1',
      authorHandle: '@sekretariat',
      authorName: 'Sekretariat Daerah',
      roleLabel: 'Kanal Resmi Pemerintah',
      channel: 'Aspirasi Daerah',
      title: 'Peningkatan Lampu Jalan & Trotoar Ramah Disabilitas 2026',
      body: 'Masyarakat dipersilakan menyampaikan titik jalan gelap atau fasilitas umum yang membutuhkan perbaikan segera. Semua usulan direkap terbuka dan bebas kata kasar.',
      likes: ['@raka.dev', '@dinakuliner', '@sitiaisyah'],
      shares: 18,
      isLive: true,
      comments: [
        {
          id: 'pc-1',
          authorHandle: '@raka.dev',
          authorName: 'Raka Pratama',
          text: 'Mohon prioritas penerangan di jalur penghubung stasiun dan pasar malam.',
          createdAt: now - 40 * min,
        },
      ],
      createdAt: now - 2 * hr,
    },
    {
      id: 'pub-2',
      authorHandle: '@genvarword.id',
      authorName: 'Tim Resmi PT GENVAR WORD',
      roleLabel: 'Pengurus Platform',
      channel: 'Forum Presiden & Warga',
      title: 'Kotak Aspirasi UMKM Digital & Kreator Muda',
      body: 'Ceritakan kebutuhan pelatihan, akses promosi produk lokal, atau kendala jaringan di daerah Anda agar dapat didiskusikan bersama pejabat dan komunitas.',
      likes: ['@admintoko', '@budi.s'],
      shares: 9,
      comments: [],
      createdAt: now - 5 * hr,
    },
  ];

  const calls: InboxCallRecord[] = [
    {
      id: 'seed-call-1',
      fromHandle: '@genvarword.id',
      fromName: 'Tim Resmi PT GENVAR WORD',
      toHandle: '@all',
      toName: 'Pengguna',
      type: 'video',
      status: 'terjawab',
      durationSec: 525,
      createdAt: now - 2 * hr,
      accentColor: '#10b981',
    },
    {
      id: 'seed-call-2',
      fromHandle: '@dinakuliner',
      fromName: 'Dina Kuliner Nusantara',
      toHandle: '@all',
      toName: 'Pengguna',
      type: 'suara',
      status: 'terlewat',
      durationSec: 0,
      createdAt: now - 14 * hr,
      accentColor: '#f59e0b',
    },
  ];

  return {
    users,
    prefs: {},
    threads: {
      [grpKreator.id]: grpKreator,
      [grpUmkm.id]: grpUmkm,
    },
    stories,
    calls,
    friendRequests: [],
    systemNotifs,
    activityNotifs,
    publicPosts,
  };
}

export class InboxStore {
  private state: PersistedInboxState;
  private saveTimer: NodeJS.Timeout | null = null;
  private onlineHandles = new Map<string, number>(); // handle -> active socket count

  constructor() {
    this.state = this.load();
  }

  private load(): PersistedInboxState {
    try {
      assertSafeStorePath(STORE_PATH);
      if (fs.existsSync(STORE_PATH)) {
        const raw = fs.readFileSync(STORE_PATH, 'utf8');
        const parsed = JSON.parse(raw) as Partial<PersistedInboxState>;
        if (parsed && parsed.users && parsed.threads) {
          return {
            users: parsed.users,
            prefs: parsed.prefs || {},
            threads: parsed.threads,
            stories: Array.isArray(parsed.stories) ? parsed.stories : [],
            calls: Array.isArray(parsed.calls) ? parsed.calls : [],
            friendRequests: Array.isArray(parsed.friendRequests) ? parsed.friendRequests : [],
            systemNotifs: Array.isArray(parsed.systemNotifs) ? parsed.systemNotifs : buildInitialState().systemNotifs,
            activityNotifs: Array.isArray(parsed.activityNotifs) ? parsed.activityNotifs : buildInitialState().activityNotifs,
            publicPosts: Array.isArray(parsed.publicPosts) ? parsed.publicPosts : buildInitialState().publicPosts,
          };
        }
      }
    } catch (err) {
      console.error('[InboxStore] gagal membaca store, membuat ulang state awal:', err);
    }
    const fresh = buildInitialState();
    this.saveImmediate(fresh);
    return fresh;
  }

  private scheduleSave() {
    if (this.saveTimer) return;
    this.saveTimer = setTimeout(() => {
      this.saveTimer = null;
      this.saveImmediate(this.state);
    }, 250);
  }

  private saveImmediate(data: PersistedInboxState) {
    try {
      assertSafeStorePath(STORE_PATH);
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      const tmp = `${STORE_PATH}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(data), 'utf8');
      fs.renameSync(tmp, STORE_PATH);
    } catch (err) {
      console.error('[InboxStore] gagal menyimpan:', err);
    }
  }

  setOnline(handleRaw: string, delta: 1 | -1) {
    const handle = normalizeHandle(handleRaw);
    const next = Math.max(0, (this.onlineHandles.get(handle) || 0) + delta);
    if (next === 0) {
      this.onlineHandles.delete(handle);
    } else {
      this.onlineHandles.set(handle, next);
    }
    if (this.state.users[handle]) {
      this.state.users[handle].online = next > 0;
      this.state.users[handle].lastSeen = Date.now();
      this.scheduleSave();
    }
    return next > 0;
  }

  isUserOnline(handleRaw: string): boolean {
    const handle = normalizeHandle(handleRaw);
    return (this.onlineHandles.get(handle) || 0) > 0;
  }

  ensureUser(input: { handle: string; name?: string; avatarColor?: string; bio?: string; location?: string; badgeId?: string }): DirectoryUser {
    const handle = normalizeHandle(input.handle);
    const existing = this.state.users[handle];
    const now = Date.now();
    if (existing) {
      if (input.name && input.name.trim()) existing.name = input.name.trim().slice(0, 60);
      if (input.avatarColor) existing.avatarColor = input.avatarColor;
      if (input.badgeId) existing.badgeId = input.badgeId;
      existing.online = this.isUserOnline(handle) || existing.isOfficial === true;
      existing.lastSeen = now;
      this.scheduleSave();
    } else {
      const created: DirectoryUser = {
        handle,
        name: (input.name || handle.slice(1)).trim().slice(0, 60),
        bio: (input.bio || 'Pengguna GENVAR WORD').slice(0, 140),
        location: (input.location || 'Indonesia').slice(0, 60),
        avatarColor: input.avatarColor || '#059669',
        badgeId: input.badgeId || 'badge-001',
        online: this.isUserOnline(handle),
        lastSeen: now,
      };
      this.state.users[handle] = created;
      this.scheduleSave();
    }

    // Ensure default welcome threads exist for this user on first entry
    this.ensureDefaultThreadsForUser(handle);
    return this.getSafeUser(handle)!;
  }

  private ensureDefaultThreadsForUser(handleRaw: string) {
    const handle = normalizeHandle(handleRaw);
    const user = this.state.users[handle];
    if (!user) return;

    // Make sure user is in the official group
    const grp = this.state.threads['grp:kreator-maju-halus'];
    if (grp && !grp.participants.includes(handle)) {
      grp.participants.push(handle);
      grp.unreadBy[handle] = grp.unreadBy[handle] ?? 1;
    }

    // Create deterministic starter DMs with Tim, Raka, Dina if none exist yet
    const starters: { peer: string; text: string; unread: number; agoMin: number }[] = [
      {
        peer: '@genvarword.id',
        text: 'Selamat datang di Kotak Masuk GENVAR WORD! Chat ini tersimpan di server & mendukung telepon/video call.',
        unread: 1,
        agoMin: 20,
      },
      {
        peer: '@raka.dev',
        text: 'Halo! Mau uji chat realtime atau video call sekarang? Langsung balas saja.',
        unread: 1,
        agoMin: 35,
      },
      {
        peer: '@dinakuliner',
        text: 'Halo! Kalau butuh rekomendasi kuliner Bandung atau resep ringan, kabari ya.',
        unread: 0,
        agoMin: 180,
      },
    ];

    let changed = false;
    for (const s of starters) {
      if (s.peer === handle || !this.state.users[s.peer]) continue;
      const tid = buildDeterministicThreadId(handle, s.peer);
      if (!this.state.threads[tid]) {
        const peerUser = this.state.users[s.peer];
        const ts = Date.now() - s.agoMin * 60_000;
        const msg: InboxMessage = {
          id: `welcome-${tid}-${s.agoMin}`,
          threadId: tid,
          senderHandle: s.peer,
          senderName: peerUser.name,
          text: s.text,
          type: 'text',
          timestamp: nowTimeLabel(ts),
          createdAt: ts,
          status: s.unread > 0 ? 'delivered' : 'read',
          readBy: s.unread > 0 ? [] : [handle],
          deliveredTo: [handle],
        };
        this.state.threads[tid] = {
          id: tid,
          kind: 'dm',
          name: peerUser.name,
          handleOrLabel: peerUser.handle,
          avatarColor: peerUser.avatarColor,
          badgeId: peerUser.badgeId,
          participants: [handle, s.peer],
          admins: [],
          pinnedBy: [],
          mutedBy: [],
          archivedBy: [],
          lockedBy: [],
          unreadBy: { [handle]: s.unread },
          updatedAt: ts,
          lastMessage: msg,
          messages: [msg],
        };
        changed = true;
      }
    }
    if (changed) this.scheduleSave();
  }

  getPrefs(handleRaw: string): InboxUserPrefs {
    const handle = normalizeHandle(handleRaw);
    if (!this.state.prefs[handle]) {
      this.state.prefs[handle] = {
        handle,
        activeVisibility: 'publik',
        blockedHandles: [],
        followingHandles: ['@genvarword.id', '@raka.dev'],
        hasPin: false,
        martLinked: false,
        soundEnabled: true,
        readReceipts: true,
        dataSaver: true,
      };
      this.scheduleSave();
    }
    const p = this.state.prefs[handle];
    return {
      ...p,
      pinHash: undefined,
      hasPin: Boolean(p.pinHash),
    };
  }

  updatePrefs(handleRaw: string, patch: Partial<Pick<InboxUserPrefs, 'activeVisibility' | 'soundEnabled' | 'readReceipts' | 'dataSaver' | 'martLinked'>>) {
    const handle = normalizeHandle(handleRaw);
    this.getPrefs(handle);
    const p = this.state.prefs[handle];
    if (patch.activeVisibility && ['publik', 'teman', 'tidak'].includes(patch.activeVisibility)) {
      p.activeVisibility = patch.activeVisibility;
    }
    if (typeof patch.soundEnabled === 'boolean') p.soundEnabled = patch.soundEnabled;
    if (typeof patch.readReceipts === 'boolean') p.readReceipts = patch.readReceipts;
    if (typeof patch.dataSaver === 'boolean') p.dataSaver = patch.dataSaver;
    if (typeof patch.martLinked === 'boolean') p.martLinked = patch.martLinked;
    this.scheduleSave();
    return this.getPrefs(handle);
  }

  setPin(handleRaw: string, pin: string) {
    const handle = normalizeHandle(handleRaw);
    if (!/^\d{4,6}$/.test(pin)) {
      throw new Error('PIN harus terdiri dari 4 sampai 6 angka.');
    }
    this.getPrefs(handle);
    this.state.prefs[handle].pinHash = hashSecretPin(pin);
    this.state.prefs[handle].hasPin = true;
    this.scheduleSave();
    return this.getPrefs(handle);
  }

  verifyPin(handleRaw: string, pin: string): boolean {
    const handle = normalizeHandle(handleRaw);
    this.getPrefs(handle);
    const hash = this.state.prefs[handle].pinHash;
    if (!hash) return false;
    return verifySecretPin(pin, hash);
  }

  toggleFollow(meRaw: string, targetRaw: string) {
    const me = normalizeHandle(meRaw);
    const target = normalizeHandle(targetRaw);
    this.getPrefs(me);
    const list = this.state.prefs[me].followingHandles;
    const exists = list.includes(target);
    this.state.prefs[me].followingHandles = exists
      ? list.filter((h) => h !== target)
      : [...list, target];
    this.scheduleSave();
    return { following: !exists, prefs: this.getPrefs(me) };
  }

  toggleBlock(meRaw: string, targetRaw: string) {
    const me = normalizeHandle(meRaw);
    const target = normalizeHandle(targetRaw);
    this.getPrefs(me);
    const list = this.state.prefs[me].blockedHandles;
    const exists = list.includes(target);
    this.state.prefs[me].blockedHandles = exists
      ? list.filter((h) => h !== target)
      : [...list, target];
    this.scheduleSave();
    return { blocked: !exists, prefs: this.getPrefs(me) };
  }

  getSafeUser(handleRaw: string): DirectoryUser | null {
    const handle = normalizeHandle(handleRaw);
    const u = this.state.users[handle];
    if (!u) return null;
    const isLiveOnline = this.isUserOnline(handle);
    return {
      ...u,
      online: isLiveOnline || Boolean(u.isOfficial && !this.onlineHandles.has('__strict__')),
    };
  }

  getAllUsers(): DirectoryUser[] {
    return Object.keys(this.state.users)
      .map((h) => this.getSafeUser(h)!)
      .sort((a, b) => Number(b.online) - Number(a.online) || a.name.localeCompare(b.name));
  }

  /**
   * Returns a view of threads tailored to a specific user (so DM names/avatars show the OTHER person!).
   */
  getThreadsForUser(handleRaw: string): InboxThread[] {
    const me = normalizeHandle(handleRaw);
    const out: InboxThread[] = [];
    for (const raw of Object.values(this.state.threads)) {
      if (!raw.participants.includes(me)) continue;
      out.push(this.projectThreadForUser(raw, me));
    }
    return out.sort((a, b) => {
      const pa = a.pinnedBy?.includes(me) ? 1 : 0;
      const pb = b.pinnedBy?.includes(me) ? 1 : 0;
      if (pa !== pb) return pb - pa;
      return (b.updatedAt || 0) - (a.updatedAt || 0);
    });
  }

  projectThreadForUser(raw: InboxThread, meRaw: string): InboxThread {
    const me = normalizeHandle(meRaw);
    if (raw.kind === 'dm') {
      const peerHandle = raw.participants.find((p) => p !== me) || raw.participants[0];
      const peer = this.state.users[peerHandle];
      if (peer) {
        return {
          ...raw,
          name: peer.name,
          handleOrLabel: peer.handle,
          avatarColor: peer.avatarColor,
          badgeId: peer.badgeId,
          messages: raw.messages.slice(-150),
        };
      }
    }
    return { ...raw, messages: raw.messages.slice(-150) };
  }

  ensureDmThread(handleARaw: string, handleBRaw: string): InboxThread {
    const a = normalizeHandle(handleARaw);
    const b = normalizeHandle(handleBRaw);
    this.ensureUser({ handle: a });
    this.ensureUser({ handle: b });
    const tid = buildDeterministicThreadId(a, b);
    if (!this.state.threads[tid]) {
      const peer = this.state.users[b];
      this.state.threads[tid] = {
        id: tid,
        kind: 'dm',
        name: peer.name,
        handleOrLabel: peer.handle,
        avatarColor: peer.avatarColor,
        badgeId: peer.badgeId,
        participants: a === b ? [a] : [a, b],
        admins: [],
        pinnedBy: [],
        mutedBy: [],
        archivedBy: [],
        lockedBy: [],
        unreadBy: {},
        updatedAt: Date.now(),
        lastMessage: null,
        messages: [],
      };
      this.scheduleSave();
    }
    return this.state.threads[tid];
  }

  ensureSellerThread(input: {
    buyerHandle: string;
    sellerHandle?: string;
    sellerName: string;
    productId: string;
    productTitle: string;
    productPrice: number;
    productImage?: string;
  }): InboxThread {
    const buyer = normalizeHandle(input.buyerHandle);
    const sellerHandle = normalizeHandle(input.sellerHandle || '@admintoko');
    this.ensureUser({ handle: buyer });
    if (!this.state.users[sellerHandle]) {
      this.ensureUser({
        handle: sellerHandle,
        name: input.sellerName,
        avatarColor: '#059669',
        bio: `Penjual resmi di GENVARMART`,
      });
    }
    const sellerUser = this.state.users[sellerHandle];
    if (sellerUser && !sellerUser.isSeller) {
      sellerUser.isSeller = true;
      sellerUser.sellerStore = input.sellerName;
    }

    const tid = buildSellerThreadId(buyer, sellerHandle, input.productId);
    if (!this.state.threads[tid]) {
      const now = Date.now();
      const firstMsg: InboxMessage = {
        id: `seller-init-${tid}`,
        threadId: tid,
        senderHandle: sellerHandle,
        senderName: input.sellerName,
        text: `Halo! Obrolan produk "${input.productTitle}" telah tersinkron dari GENVARMART. Silakan tanya stok, minta foto asli, atau nego harga di sini.`,
        type: 'product',
        timestamp: nowTimeLabel(now),
        createdAt: now,
        status: 'delivered',
        readBy: [],
        deliveredTo: [buyer],
        product: {
          productId: input.productId,
          title: input.productTitle,
          price: input.productPrice,
          seller: input.sellerName,
          imageUrl: validateSafeMediaUrl(input.productImage) || undefined,
        },
      };
      this.state.threads[tid] = {
        id: tid,
        kind: 'seller',
        name: `${input.sellerName} · GENVARMART`,
        handleOrLabel: sellerHandle,
        avatarColor: '#059669',
        badgeId: 'badge-022',
        participants: buyer === sellerHandle ? [buyer] : [buyer, sellerHandle],
        admins: [sellerHandle],
        productId: input.productId,
        productTitle: input.productTitle,
        productPrice: input.productPrice,
        pinnedBy: [],
        mutedBy: [],
        archivedBy: [],
        lockedBy: [],
        unreadBy: { [buyer]: 1 },
        updatedAt: now,
        lastMessage: firstMsg,
        messages: [firstMsg],
      };
      this.scheduleSave();
    }
    return this.state.threads[tid];
  }

  createGroup(input: { creatorHandle: string; name: string; description?: string; memberHandles: string[] }): InboxThread {
    const creator = normalizeHandle(input.creatorHandle);
    const cleanName = input.name.trim().slice(0, 60);
    if (!cleanName) throw new Error('Nama grup wajib diisi.');
    const members = Array.from(new Set([creator, ...input.memberHandles.map(normalizeHandle)]));
    for (const m of members) this.ensureUser({ handle: m });
    const now = Date.now();
    const id = `grp:${crypto.randomBytes(5).toString('hex')}`;
    const sysMsg: InboxMessage = {
      id: `gm-${now}`,
      threadId: id,
      senderHandle: creator,
      senderName: this.state.users[creator]?.name || creator,
      text: `Grup "${cleanName}" dibuat oleh ${this.state.users[creator]?.name || creator}.`,
      type: 'text',
      timestamp: nowTimeLabel(now),
      createdAt: now,
      status: 'delivered',
      readBy: [creator],
      deliveredTo: members,
    };
    const thread: InboxThread = {
      id,
      kind: 'group',
      name: cleanName,
      handleOrLabel: `${members.length} anggota`,
      avatarColor: '#059669',
      participants: members,
      admins: [creator],
      description: (input.description || 'Grup diskusi GENVAR WORD').slice(0, 160),
      pinnedBy: [],
      mutedBy: [],
      archivedBy: [],
      lockedBy: [],
      unreadBy: {},
      updatedAt: now,
      lastMessage: sysMsg,
      messages: [sysMsg],
    };
    this.state.threads[id] = thread;
    this.scheduleSave();
    return thread;
  }

  updateGroup(actorRaw: string, threadId: string, action: { type: 'add_member' | 'remove_member' | 'toggle_admin' | 'rename' | 'leave'; targetHandle?: string; name?: string }): InboxThread {
    const actor = normalizeHandle(actorRaw);
    const th = this.state.threads[threadId];
    if (!th || th.kind !== 'group') throw new Error('Grup tidak ditemukan.');
    if (!th.participants.includes(actor)) throw new Error('Anda bukan anggota grup ini.');

    if (action.type === 'leave') {
      th.participants = th.participants.filter((h) => h !== actor);
      th.admins = th.admins.filter((h) => h !== actor);
      if (th.admins.length === 0 && th.participants.length > 0) {
        th.admins.push(th.participants[0]);
      }
    } else if (action.type === 'add_member' && action.targetHandle) {
      const target = normalizeHandle(action.targetHandle);
      this.ensureUser({ handle: target });
      if (!th.participants.includes(target)) th.participants.push(target);
    } else if (action.type === 'remove_member' && action.targetHandle) {
      if (!th.admins.includes(actor)) throw new Error('Hanya admin grup yang dapat mengeluarkan anggota.');
      const target = normalizeHandle(action.targetHandle);
      th.participants = th.participants.filter((h) => h !== target);
      th.admins = th.admins.filter((h) => h !== target);
    } else if (action.type === 'toggle_admin' && action.targetHandle) {
      if (!th.admins.includes(actor)) throw new Error('Hanya admin grup yang dapat mengatur admin.');
      const target = normalizeHandle(action.targetHandle);
      if (th.admins.includes(target)) {
        th.admins = th.admins.filter((h) => h !== target);
      } else if (th.participants.includes(target)) {
        th.admins.push(target);
      }
    } else if (action.type === 'rename' && action.name?.trim()) {
      th.name = action.name.trim().slice(0, 60);
    }
    th.handleOrLabel = `${th.participants.length} anggota`;
    th.updatedAt = Date.now();
    this.scheduleSave();
    return th;
  }

  getThread(threadId: string): InboxThread | null {
    return this.state.threads[threadId] || null;
  }

  addMessage(params: {
    threadId: string;
    senderHandle: string;
    senderName: string;
    text: string;
    type?: InboxMessage['type'];
    id?: string;
    replyTo?: InboxMessage['replyTo'];
    forwarded?: boolean;
    voiceDuration?: string;
    mediaUrl?: string;
    stickerId?: string;
    gifId?: string;
    document?: InboxMessage['document'];
    location?: InboxMessage['location'];
    contact?: InboxMessage['contact'];
    product?: InboxMessage['product'];
  }): { thread: InboxThread; message: InboxMessage; duplicate: boolean } {
    const th = this.state.threads[params.threadId];
    if (!th) throw new Error('Ruang obrolan tidak ditemukan.');
    const sender = normalizeHandle(params.senderHandle);
    if (!th.participants.includes(sender)) {
      th.participants.push(sender);
    }

    // Idempotency guard against duplicate WebSocket retries
    if (params.id) {
      const existing = th.messages.find((m) => m.id === params.id);
      if (existing) return { thread: th, message: existing, duplicate: true };
    }

    const now = Date.now();
    const safeMedia = validateSafeMediaUrl(params.mediaUrl) || undefined;
    const safeDoc =
      params.document && validateSafeMediaUrl(params.document.dataUrl)
        ? { ...params.document, dataUrl: validateSafeMediaUrl(params.document.dataUrl)! }
        : undefined;

    const onlinePeers = th.participants.filter((p) => p !== sender && this.isUserOnline(p));
    const msg: InboxMessage = {
      id: params.id || `m-${now}-${crypto.randomBytes(3).toString('hex')}`,
      threadId: th.id,
      senderHandle: sender,
      senderName: params.senderName || this.state.users[sender]?.name || sender,
      text: (params.text || '').slice(0, 2000),
      type: params.type || 'text',
      timestamp: nowTimeLabel(now),
      createdAt: now,
      status: onlinePeers.length > 0 ? 'delivered' : 'sent',
      readBy: [sender],
      deliveredTo: onlinePeers,
      replyTo: params.replyTo,
      forwarded: Boolean(params.forwarded),
      starredBy: [],
      reactions: [],
      voiceDuration: params.voiceDuration,
      mediaUrl: safeMedia,
      stickerId: params.stickerId,
      gifId: params.gifId,
      document: safeDoc,
      location: params.location,
      contact: params.contact,
      product: params.product,
    };

    th.messages.push(msg);
    if (th.messages.length > 300) th.messages = th.messages.slice(-300);
    th.lastMessage = msg;
    th.updatedAt = now;

    // Increment unread count for everyone else in the thread
    for (const p of th.participants) {
      if (p === sender) continue;
      th.unreadBy[p] = (th.unreadBy[p] || 0) + 1;
    }

    this.scheduleSave();
    return { thread: th, message: msg, duplicate: false };
  }

  markThreadRead(threadId: string, readerRaw: string) {
    const th = this.state.threads[threadId];
    if (!th) return null;
    const reader = normalizeHandle(readerRaw);
    if (!th.participants.includes(reader)) return null;
    th.unreadBy[reader] = 0;
    let changed = false;
    for (const m of th.messages) {
      if (m.senderHandle !== reader) {
        if (!m.deliveredTo.includes(reader)) {
          m.deliveredTo.push(reader);
          changed = true;
        }
        if (!m.readBy.includes(reader)) {
          m.readBy.push(reader);
          m.status = 'read';
          changed = true;
        }
      }
    }
    this.scheduleSave();
    return { thread: th, changed };
  }

  mutateMessage(threadId: string, messageId: string, actorRaw: string, op: { type: 'react'; emoji: string } | { type: 'delete' } | { type: 'star' }) {
    const th = this.state.threads[threadId];
    if (!th) return null;
    const msg = th.messages.find((m) => m.id === messageId);
    if (!msg) return null;
    const actor = normalizeHandle(actorRaw);

    if (op.type === 'react') {
      const emoji = op.emoji.slice(0, 8);
      msg.reactions = msg.reactions || [];
      const idx = msg.reactions.findIndex((r) => r.by === actor && r.emoji === emoji);
      if (idx >= 0) {
        msg.reactions.splice(idx, 1);
      } else {
        msg.reactions = msg.reactions.filter((r) => r.by !== actor);
        msg.reactions.push({ emoji, by: actor });
      }
    } else if (op.type === 'delete') {
      if (msg.senderHandle === actor || th.admins.includes(actor)) {
        msg.deletedForAll = true;
        msg.text = 'Pesan telah dihapus';
        msg.mediaUrl = undefined;
        msg.document = undefined;
      }
    } else if (op.type === 'star') {
      msg.starredBy = msg.starredBy || [];
      if (msg.starredBy.includes(actor)) {
        msg.starredBy = msg.starredBy.filter((h) => h !== actor);
      } else {
        msg.starredBy.push(actor);
      }
    }
    this.scheduleSave();
    return { thread: th, message: msg };
  }

  toggleThreadFlag(threadId: string, actorRaw: string, flag: 'pin' | 'mute' | 'archive' | 'lock') {
    const th = this.state.threads[threadId];
    if (!th) return null;
    const actor = normalizeHandle(actorRaw);
    const key = flag === 'pin' ? 'pinnedBy' : flag === 'mute' ? 'mutedBy' : flag === 'archive' ? 'archivedBy' : 'lockedBy';
    th[key] = th[key] || [];
    const arr = th[key]!;
    const active = arr.includes(actor);
    th[key] = active ? arr.filter((h) => h !== actor) : [...arr, actor];
    this.scheduleSave();
    return { thread: th, active: !active };
  }

  deleteThreadForUser(threadId: string, actorRaw: string) {
    const th = this.state.threads[threadId];
    if (!th) return false;
    const actor = normalizeHandle(actorRaw);
    if (th.kind === 'group') {
      th.participants = th.participants.filter((h) => h !== actor);
    } else {
      // Remove user messages locally / archive-clear
      th.archivedBy = Array.from(new Set([...(th.archivedBy || []), actor]));
      th.unreadBy[actor] = 0;
    }
    this.scheduleSave();
    return true;
  }

  // Friend Requests
  sendFriendRequest(fromRaw: string, toRaw: string): FriendRequestItem {
    const from = normalizeHandle(fromRaw);
    const to = normalizeHandle(toRaw);
    if (from === to) throw new Error('Tidak dapat menambahkan akun sendiri.');
    this.ensureUser({ handle: from });
    this.ensureUser({ handle: to });
    const existing = this.state.friendRequests.find(
      (r) =>
        r.status === 'pending' &&
        ((r.fromHandle === from && r.toHandle === to) || (r.fromHandle === to && r.toHandle === from))
    );
    if (existing) return existing;
    const req: FriendRequestItem = {
      id: `fr-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      fromHandle: from,
      toHandle: to,
      status: 'pending',
      createdAt: Date.now(),
    };
    this.state.friendRequests.unshift(req);
    this.scheduleSave();
    return req;
  }

  respondFriendRequest(reqId: string, actorRaw: string, accept: boolean): FriendRequestItem {
    const actor = normalizeHandle(actorRaw);
    const req = this.state.friendRequests.find((r) => r.id === reqId);
    if (!req) throw new Error('Permintaan pertemanan tidak ditemukan.');
    if (req.toHandle !== actor) throw new Error('Anda tidak berhak menjawab permintaan ini.');
    req.status = accept ? 'accepted' : 'rejected';
    if (accept) {
      this.ensureDmThread(req.fromHandle, req.toHandle);
    }
    this.scheduleSave();
    return req;
  }

  // Stories
  createStory(input: { authorHandle: string; kind: 'text' | 'image'; text: string; imageUrl?: string; bgColor?: string }): InboxStory {
    const author = normalizeHandle(input.authorHandle);
    const user = this.ensureUser({ handle: author });
    const now = Date.now();
    const story: InboxStory = {
      id: `st-${now}-${crypto.randomBytes(2).toString('hex')}`,
      authorHandle: author,
      authorName: user.name,
      avatarColor: user.avatarColor,
      kind: input.kind,
      text: (input.text || '').slice(0, 220),
      imageUrl: validateSafeMediaUrl(input.imageUrl) || undefined,
      bgColor: input.bgColor || '#065f46',
      createdAt: now,
      expiresAt: now + 24 * 60 * 60_000,
      viewedBy: [author],
    };
    this.state.stories.unshift(story);
    this.state.stories = this.state.stories.filter((s) => s.expiresAt > now).slice(0, 60);
    this.scheduleSave();
    return story;
  }

  markStoryViewed(storyId: string, viewerRaw: string): InboxStory | null {
    const viewer = normalizeHandle(viewerRaw);
    const s = this.state.stories.find((item) => item.id === storyId);
    if (!s) return null;
    if (!s.viewedBy.includes(viewer)) {
      s.viewedBy.push(viewer);
      this.scheduleSave();
    }
    return s;
  }

  // Calls
  logCall(record: Omit<InboxCallRecord, 'id' | 'createdAt'>): InboxCallRecord {
    const entry: InboxCallRecord = {
      ...record,
      id: `call-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      createdAt: Date.now(),
    };
    this.state.calls.unshift(entry);
    this.state.calls = this.state.calls.slice(0, 120);
    this.scheduleSave();
    return entry;
  }

  // Notifications
  markNotifsRead(actorRaw: string, scope: 'system' | 'activity' | 'all', id?: string) {
    const actor = normalizeHandle(actorRaw);
    if (scope === 'system' || scope === 'all') {
      for (const n of this.state.systemNotifs) {
        if (!id || n.id === id) {
          if (!n.readBy.includes(actor)) n.readBy.push(actor);
        }
      }
    }
    if (scope === 'activity' || scope === 'all') {
      for (const n of this.state.activityNotifs) {
        if (!id || n.id === id) {
          if (!n.readBy.includes(actor)) n.readBy.push(actor);
        }
      }
    }
    this.scheduleSave();
  }

  // Public Aspirations (Pusat Komunikasi Publik)
  createPublicPost(input: { authorHandle: string; title: string; body: string; channel?: string }) {
    const author = this.ensureUser({ handle: input.authorHandle });
    const modTitle = moderatePublicText(input.title.trim().slice(0, 100));
    const modBody = moderatePublicText(input.body.trim().slice(0, 600));
    if (!modBody.cleanText) throw new Error('Isi aspirasi wajib diisi.');
    const post: PublicAspirationPost = {
      id: `pub-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      authorHandle: author.handle,
      authorName: author.name,
      roleLabel: author.isOfficial ? 'Kanal Resmi' : 'Warga GENVAR WORD',
      channel: (input.channel || 'Aspirasi Umum').slice(0, 40),
      title: modTitle.cleanText || 'Aspirasi Masyarakat',
      body: modBody.cleanText,
      likes: [],
      shares: 0,
      comments: [],
      createdAt: Date.now(),
    };
    this.state.publicPosts.unshift(post);
    this.scheduleSave();
    return { post, moderated: modTitle.hadProfanity || modBody.hadProfanity };
  }

  likePublicPost(postId: string, actorRaw: string) {
    const actor = normalizeHandle(actorRaw);
    const post = this.state.publicPosts.find((p) => p.id === postId);
    if (!post) throw new Error('Postingan publik tidak ditemukan.');
    const exists = post.likes.includes(actor);
    post.likes = exists ? post.likes.filter((h) => h !== actor) : [...post.likes, actor];
    this.scheduleSave();
    return post;
  }

  commentPublicPost(postId: string, actorRaw: string, text: string) {
    const actor = this.ensureUser({ handle: actorRaw });
    const post = this.state.publicPosts.find((p) => p.id === postId);
    if (!post) throw new Error('Postingan publik tidak ditemukan.');
    const mod = moderatePublicText(text.trim().slice(0, 300));
    if (!mod.cleanText) throw new Error('Komentar tidak boleh kosong.');
    const comment = {
      id: `pc-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      authorHandle: actor.handle,
      authorName: actor.name,
      text: mod.cleanText,
      createdAt: Date.now(),
      flagged: mod.hadProfanity,
    };
    post.comments.push(comment);
    this.scheduleSave();
    return { post, comment, moderated: mod.hadProfanity };
  }

  getBootstrap(handleRaw: string, name?: string, avatarColor?: string): InboxBootstrapPayload {
    const me = this.ensureUser({ handle: handleRaw, name, avatarColor });
    const prefs = this.getPrefs(me.handle);
    const now = Date.now();
    const myCalls = this.state.calls.filter(
      (c) =>
        c.fromHandle === me.handle ||
        c.toHandle === me.handle ||
        c.toHandle === '@all' ||
        (c.participantHandles || []).includes(me.handle)
    );
    const myReqs = this.state.friendRequests.filter(
      (r) => r.fromHandle === me.handle || r.toHandle === me.handle
    );
    return {
      me,
      prefs,
      users: this.getAllUsers(),
      threads: this.getThreadsForUser(me.handle),
      stories: this.state.stories.filter((s) => s.expiresAt > now),
      calls: myCalls,
      friendRequests: myReqs,
      systemNotifs: this.state.systemNotifs.map((n) => ({
        ...n,
        timeLabel: formatShortTime(n.createdAt),
      })),
      activityNotifs: this.state.activityNotifs.map((n) => ({
        ...n,
        timeLabel: formatShortTime(n.createdAt),
      })),
      publicPosts: this.state.publicPosts,
    };
  }
}
