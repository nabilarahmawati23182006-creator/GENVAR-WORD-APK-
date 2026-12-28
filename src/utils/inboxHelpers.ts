import type { InboxMessage, InboxThread } from '../types/inbox';

const BANNED_WORDS = [
  'anjing',
  'bangsat',
  'bajingan',
  'kontol',
  'memek',
  'ngentot',
  'jancok',
  'goblok',
  'tolol',
  'bego',
  'kampret',
  'tai',
  'asu',
  'keparat',
  'brengsek',
  'setan',
  'sialan',
  'fuck',
  'shit',
  'bitch',
  'asshole',
];

export function normalizeHandle(raw: string): string {
  const cleaned = raw.trim().toLowerCase().replace(/^@+/, '').replace(/[^a-z0-9._-]/g, '');
  if (!cleaned) return '@pengguna';
  return `@${cleaned}`;
}

export function buildDeterministicThreadId(handleA: string, handleB: string): string {
  const a = normalizeHandle(handleA).slice(1);
  const b = normalizeHandle(handleB).slice(1);
  const sorted = [a, b].sort();
  return `dm:${sorted[0]}__${sorted[1]}`;
}

export function buildSellerThreadId(buyerHandle: string, sellerHandle: string, productId: string): string {
  const buyer = normalizeHandle(buyerHandle).slice(1);
  const seller = normalizeHandle(sellerHandle).slice(1);
  const pid = productId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32) || 'umum';
  return `seller:${buyer}__${seller}__${pid}`;
}

export interface ModerationResult {
  cleanText: string;
  hadProfanity: boolean;
  maskedCount: number;
}

/**
 * Indonesian & English profanity moderation filter for Pusat Komunikasi Publik.
 * Masks matched whole words while keeping constructive feedback readable.
 */
export function moderatePublicText(input: string): ModerationResult {
  let cleanText = input;
  let maskedCount = 0;

  for (const word of BANNED_WORDS) {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'gi');
    cleanText = cleanText.replace(regex, (match) => {
      maskedCount += 1;
      if (match.length <= 2) return '**';
      return `${match[0]}${'*'.repeat(match.length - 1)}`;
    });
  }

  return {
    cleanText,
    hadProfanity: maskedCount > 0,
    maskedCount,
  };
}

export function validateSafeMediaUrl(url: string | undefined | null): string | null {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/assets/')) return trimmed;
  if (/^data:(image\/(png|jpeg|jpg|webp|gif)|audio\/(webm|ogg|mp4|mpeg|wav)|video\/(webm|mp4));base64,[a-zA-Z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }
  if (/^data:application\/(pdf|octet-stream);base64,[a-zA-Z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function formatLastSeen(lastSeenMs: number, online: boolean, nowMs: number = Date.now()): string {
  if (online) return 'Online';
  if (!lastSeenMs || Number.isNaN(lastSeenMs)) return 'Offline';
  const diffSec = Math.max(0, Math.floor((nowMs - lastSeenMs) / 1000));
  if (diffSec < 60) return 'Terakhir aktif baru saja';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `Terakhir aktif ${diffMin} mnt lalu`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `Terakhir aktif ${diffHour} jam lalu`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay === 1) return 'Terakhir aktif kemarin';
  return `Terakhir aktif ${diffDay} hari lalu`;
}

export function formatCallDuration(durationSec: number): string {
  const safe = Math.max(0, Math.floor(durationSec));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const mm = String(mins).padStart(2, '0');
  const ss = String(secs).padStart(2, '0');
  return hrs > 0 ? `${hrs}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function formatShortTime(tsMs: number): string {
  const d = new Date(tsMs);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) {
    return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  }
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return 'Kemarin';
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
}

export function computeTotalUnread(params: {
  meHandle: string;
  threads: InboxThread[];
  unreadSystem?: number;
  unreadActivity?: number;
  pendingIncomingFriends?: number;
}): number {
  const me = normalizeHandle(params.meHandle);
  let total = 0;
  for (const th of params.threads) {
    if (th.archivedBy?.includes(me) || th.lockedBy?.includes(me)) continue;
    total += Math.max(0, th.unreadBy?.[me] || 0);
  }
  total += Math.max(0, params.unreadSystem || 0);
  total += Math.max(0, params.unreadActivity || 0);
  total += Math.max(0, params.pendingIncomingFriends || 0);
  return total;
}

export function filterThreadsByQuery(
  threads: InboxThread[],
  rawQuery: string
): { thread: InboxThread; matchedMessage?: InboxMessage }[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return threads.map((thread) => ({ thread }));

  const results: { thread: InboxThread; matchedMessage?: InboxMessage }[] = [];
  for (const thread of threads) {
    const titleMatch =
      thread.name.toLowerCase().includes(q) ||
      thread.handleOrLabel.toLowerCase().includes(q) ||
      (thread.productTitle || '').toLowerCase().includes(q);
    let matchedMessage: InboxMessage | undefined;
    for (let i = thread.messages.length - 1; i >= 0; i -= 1) {
      const msg = thread.messages[i];
      if (!msg.deletedForAll && msg.text.toLowerCase().includes(q)) {
        matchedMessage = msg;
        break;
      }
    }
    if (titleMatch || matchedMessage) {
      results.push({ thread, matchedMessage });
    }
  }
  return results;
}

export function sortThreadsForUser(threads: InboxThread[], meHandle: string): InboxThread[] {
  const me = normalizeHandle(meHandle);
  return [...threads].sort((a, b) => {
    const pinA = a.pinnedBy?.includes(me) ? 1 : 0;
    const pinB = b.pinnedBy?.includes(me) ? 1 : 0;
    if (pinA !== pinB) return pinB - pinA;
    return (b.updatedAt || 0) - (a.updatedAt || 0);
  });
}

export function extractMentions(text: string): string[] {
  const matches = text.match(/@[a-zA-Z0-9._-]+/g);
  if (!matches) return [];
  return Array.from(new Set(matches.map((m) => normalizeHandle(m))));
}

/**
 * Lightweight client-side image compression for Redmi A5 (low RAM & data saver).
 */
export function compressImageFile(
  file: File,
  maxWidth = 800,
  quality = 0.72
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('File bukan gambar yang valid.'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        try {
          const out = canvas.toDataURL('image/jpeg', quality);
          resolve(out);
        } catch {
          resolve(String(reader.result));
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const CURATED_STICKERS = [
  { id: 'stk-salam', label: 'Salam Nusantara', color: '#059669', sub: 'Halo teman!' },
  { id: 'stk-maju', label: 'Maju Halus', color: '#10b981', sub: 'GENVAR 2026' },
  { id: 'stk-sip', label: 'Siap & Mantap', color: '#0284c7', sub: 'Oke bos!' },
  { id: 'stk-makasih', label: 'Terima Kasih', color: '#0d9488', sub: 'Hatur nuhun' },
  { id: 'stk-semangat', label: 'Semangat Terus', color: '#16a34a', sub: 'Gas berkarya!' },
  { id: 'stk-deal', label: 'Deal Harga', color: '#ea580c', sub: 'Sepakat!' },
  { id: 'stk-otw', label: 'Sedang OTW', color: '#7c3aed', sub: 'Tunggu ya' },
  { id: 'stk-selamat', label: 'Selamat Ya!', color: '#e11d48', sub: 'Hebat banget' },
];

export const CURATED_GIFS = [
  { id: 'gif-wave', label: 'Lambaian Halo', from: '#059669', to: '#34d399', anim: 'animate-bounce' },
  { id: 'gif-love', label: 'Apresiasi Hangat', from: '#e11d48', to: '#fb7185', anim: 'animate-pulse' },
  { id: 'gif-fire', label: 'Keren Banget', from: '#d97706', to: '#fbbf24', anim: 'animate-pulse' },
  { id: 'gif-laugh', label: 'Ketawa Seru', from: '#0284c7', to: '#38bdf8', anim: 'animate-bounce' },
  { id: 'gif-clap', label: 'Tepuk Tangan', from: '#0f766e', to: '#2dd4bf', anim: 'animate-pulse' },
  { id: 'gif-party', label: 'Rayakan 2026', from: '#7c3aed', to: '#a78bfa', anim: 'animate-bounce' },
];

export const QUICK_EMOJIS = [
  '😀', '😂', '😍', '🙏', '👍', '🔥', '🎉', '❤️', '🥳', '🤝',
  '😊', '😎', '😭', '👏', '✨', '💚', '📦', '🚀', '💯', '👌',
];
