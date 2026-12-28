/**
 * Pure decoupled helpers for Profile validation, Wallet safety, QR validation,
 * and Smart Swipe Navigation (unit-tested via node:test).
 */

export const USERNAME_REGEX = /^[a-z0-9._]{3,30}$/;
export const PIN_REGEX = /^\d{4,6}$/;
export const MAX_PROFILE_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB

export interface ProfileValidationInput {
  name: string;
  handle: string;
  bio: string;
  existingHandles?: string[];
  currentHandle?: string;
}

export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase().replace(/^@+/, '').replace(/\s+/g, '');
}

export function validateProfileUpdate(input: ProfileValidationInput): {
  valid: boolean;
  error?: string;
  cleanHandle: string;
} {
  const cleanName = input.name.trim();
  const cleanHandle = normalizeUsername(input.handle);
  if (cleanName.length < 2 || cleanName.length > 60) {
    return { valid: false, error: 'Nama lengkap harus 2–60 karakter.', cleanHandle };
  }
  if (!USERNAME_REGEX.test(cleanHandle)) {
    return {
      valid: false,
      error: 'Username hanya boleh huruf kecil, angka, titik, atau garis bawah (3–30 karakter).',
      cleanHandle,
    };
  }
  if (input.bio.length > 280) {
    return { valid: false, error: 'Bio maksimal 280 karakter.', cleanHandle };
  }
  const currentNorm = normalizeUsername(input.currentHandle || '');
  const taken = (input.existingHandles || [])
    .map(normalizeUsername)
    .filter((h) => h && h !== currentNorm);
  if (taken.includes(cleanHandle)) {
    return {
      valid: false,
      error: `Username @${cleanHandle} sudah dipakai pengguna lain.`,
      cleanHandle,
    };
  }
  return { valid: true, cleanHandle: `@${cleanHandle}` };
}

export function validateSafeProfileUrl(raw: string): string | null {
  const s = raw.trim();
  if (!s) return null;
  if (s.startsWith('data:image/')) {
    return s;
  }
  try {
    const parsed = new URL(s.startsWith('http') ? s : `https://${s}`);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function validatePinFormat(pin: string): { valid: boolean; error?: string } {
  if (!PIN_REGEX.test(pin)) {
    return { valid: false, error: 'PIN transaksi harus 4–6 digit angka.' };
  }
  return { valid: true };
}

export function maskAccountNumber(raw: string): string {
  const digits = raw.replace(/\s+/g, '');
  if (digits.length <= 4) return '••••';
  return `${'•'.repeat(Math.max(4, digits.length - 4))}${digits.slice(-4)}`;
}

export function validateWalletTx(input: {
  amount: number;
  availableBalance: number;
  kind: 'topup' | 'transfer_out' | 'withdraw' | 'payment' | 'bill';
  recipient?: string;
}): { valid: boolean; error?: string } {
  const amt = Math.floor(Number(input.amount));
  if (!Number.isFinite(amt) || amt < 1000) {
    return { valid: false, error: 'Nominal minimal Rp 1.000.' };
  }
  if (amt > 50_000_000) {
    return { valid: false, error: 'Batas maksimal per transaksi Rp 50.000.000.' };
  }
  if (input.kind !== 'topup' && amt > input.availableBalance) {
    return { valid: false, error: 'Saldo tersedia tidak mencukupi untuk transaksi ini.' };
  }
  if (input.kind === 'transfer_out' && (!input.recipient || input.recipient.trim().length < 3)) {
    return { valid: false, error: 'Masukkan username penerima yang valid.' };
  }
  return { valid: true };
}

export interface WalletTxLike {
  kind: 'topup' | 'transfer_in' | 'transfer_out' | 'withdraw' | 'payment' | 'bill' | 'refund';
  amount: number;
  status: 'berhasil' | 'tertahan' | 'gagal' | 'simulasi';
}

export function computeWalletSummary(txs: WalletTxLike[]) {
  let totalIn = 0;
  let totalOut = 0;
  for (const tx of txs) {
    if (tx.status === 'gagal') continue;
    if (tx.kind === 'topup' || tx.kind === 'transfer_in' || tx.kind === 'refund') {
      totalIn += tx.amount;
    } else {
      totalOut += tx.amount;
    }
  }
  return { totalIn, totalOut };
}

export interface QrValidationResult {
  allowed: boolean;
  isInternal: boolean;
  safeUrl?: string;
  error?: string;
}

export function validateQrTargetUrl(raw: string): QrValidationResult {
  const s = raw.trim();
  if (!s) return { allowed: false, isInternal: false, error: 'Isi QR kosong.' };
  if (/^(javascript|data|vbscript|file):/i.test(s)) {
    return { allowed: false, isInternal: false, error: 'Skema tautan QR tidak aman dan diblokir.' };
  }
  let parsed: URL;
  try {
    parsed = new URL(s.startsWith('http://') || s.startsWith('https://') ? s : `https://${s}`);
  } catch {
    return { allowed: false, isInternal: false, error: 'Format tautan QR tidak valid.' };
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { allowed: false, isInternal: false, error: 'Hanya tautan http/https yang diperbolehkan.' };
  }
  const host = parsed.hostname.toLowerCase();
  const isInternal = host === 'genvarword.id' || host.endsWith('.genvarword.id');
  return { allowed: true, isInternal, safeUrl: parsed.toString() };
}

export function detectSwipeDirection(input: {
  dx: number;
  dy: number;
  durationMs: number;
  minDistancePx?: number;
}): 'left' | 'right' | null {
  const minDist = input.minDistancePx ?? 64;
  const absX = Math.abs(input.dx);
  const absY = Math.abs(input.dy);
  // Protect vertical scrolling and diagonal drifts
  if (absX < minDist || absX < absY * 1.45) return null;
  if (input.durationMs > 900) return null;
  const velocity = absX / Math.max(1, input.durationMs);
  if (velocity < 0.16 && absX < 110) return null;
  return input.dx < 0 ? 'left' : 'right';
}

export interface PaymentGatewayDescriptor {
  id: string;
  name: string;
  group: 'ewallet' | 'bank' | 'qris' | 'card';
  status: 'belum_terhubung';
  note: string;
}

export const PAYMENT_GATEWAYS: PaymentGatewayDescriptor[] = [
  { id: 'dana', name: 'DANA', group: 'ewallet', status: 'belum_terhubung', note: 'Menunggu integrasi API resmi berizin' },
  { id: 'gopay', name: 'GoPay', group: 'ewallet', status: 'belum_terhubung', note: 'Menunggu integrasi API resmi berizin' },
  { id: 'ovo', name: 'OVO', group: 'ewallet', status: 'belum_terhubung', note: 'Menunggu integrasi API resmi berizin' },
  { id: 'shopeepay', name: 'ShopeePay', group: 'ewallet', status: 'belum_terhubung', note: 'Menunggu integrasi API resmi berizin' },
  { id: 'linkaja', name: 'LinkAja', group: 'ewallet', status: 'belum_terhubung', note: 'Menunggu integrasi API resmi berizin' },
  { id: 'qris', name: 'QRIS', group: 'qris', status: 'belum_terhubung', note: 'Menunggu sertifikasi QRIS resmi BI/ASPI' },
  { id: 'bank_transfer', name: 'Transfer Bank (BCA/BRI/BNI/Mandiri)', group: 'bank', status: 'belum_terhubung', note: 'Menunggu koneksi Open API / Virtual Account' },
  { id: 'va', name: 'Virtual Account', group: 'bank', status: 'belum_terhubung', note: 'Menunggu integrasi payment gateway resmi' },
  { id: 'card', name: 'Kartu Debit / Kredit', group: 'card', status: 'belum_terhubung', note: 'Menunggu integrasi PCI-DSS resmi (CVV/PIN tidak disimpan)' },
];
