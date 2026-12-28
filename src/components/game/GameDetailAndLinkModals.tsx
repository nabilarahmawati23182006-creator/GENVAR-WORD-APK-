import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  ExternalLink,
  Flag,
  Gamepad2,
  Heart,
  Monitor,
  Play,
  ShieldCheck,
  Smartphone,
  Tablet,
  X,
} from 'lucide-react';
import {
  getAvailabilityLabel,
  getLicenseBadgeLabel,
  validateSafeHttpsUrl,
  type GameAvailabilityStatus,
  type GameLicenseStatus,
} from '../../utils/gameWorldConfig';

export interface GameDetailTarget {
  id: string;
  title: string;
  description: string;
  instructions: string;
  thumb: string;
  category: string;
  url: string;
  sourceId: string;
  sourceName: string;
  publisher: string;
  licenseStatus: GameLicenseStatus;
  availability: GameAvailabilityStatus;
  embedAllowed: boolean;
  devices: ('Android' | 'Tablet' | 'Laptop' | 'Desktop')[];
}

interface GameDetailModalProps {
  game: GameDetailTarget;
  isFavorite: boolean;
  onClose: () => void;
  onPlay: () => void;
  onToggleFavorite: () => void;
  onSubmitReport: (reason: string) => Promise<void>;
  onCheckAvailability?: () => Promise<void>;
}

function getStatusBadgeClass(status: GameAvailabilityStatus): string {
  switch (status) {
    case 'online':
      return 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200';
    case 'terbatas':
      return 'border-amber-400/50 bg-amber-500/15 text-amber-200';
    case 'offline':
      return 'border-rose-400/50 bg-rose-500/15 text-rose-200';
    default:
      return 'border-slate-500/40 bg-slate-800/70 text-slate-200';
  }
}

export const GameDetailModal: React.FC<GameDetailModalProps> = ({
  game,
  isFavorite,
  onClose,
  onPlay,
  onToggleFavorite,
  onSubmitReport,
  onCheckAvailability,
}) => {
  const [reportOpen, setReportOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reportMsg, setReportMsg] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reason.trim().length < 5) {
      setReportMsg('Tuliskan alasan laporan minimal 5 karakter.');
      return;
    }
    setSubmitting(true);
    setReportMsg(null);
    try {
      await onSubmitReport(reason.trim());
      setReason('');
      setReportOpen(false);
      setReportMsg('Laporan terkirim ke antrean Admin GENVARGAME.');
    } catch (err) {
      setReportMsg(err instanceof Error ? err.message : 'Gagal mengirim laporan.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheck = async () => {
    if (!onCheckAvailability) return;
    setChecking(true);
    try {
      await onCheckAvailability();
    } finally {
      setChecking(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Detail ${game.title}`}
      className="fixed inset-0 z-[115] flex items-end sm:items-center justify-center bg-black/80 p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border border-[#00ff88]/35 bg-[#05140f] text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cover */}
        <div className="relative aspect-[16/9] w-full bg-[#020a07] overflow-hidden">
          {game.thumb ? (
            <img src={game.thumb} alt={game.title} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-emerald-500/60">
              <Gamepad2 className="h-12 w-12" />
              <span className="text-xs font-bold">{game.category}</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#05140f] via-transparent to-black/30" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail game"
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/60 text-white hover:bg-black/85"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="absolute bottom-3 left-4 right-4">
            <div className="flex flex-wrap items-center gap-1.5 mb-1">
              <span className="rounded-md border border-[#00ff88]/40 bg-[#00ff88]/15 px-2 py-0.5 text-[10px] font-bold text-[#8effc8]">
                {game.category}
              </span>
              <span className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${getStatusBadgeClass(game.availability)}`}>
                {getAvailabilityLabel(game.availability)}
              </span>
              <span className="rounded-md border border-sky-400/40 bg-sky-500/15 px-2 py-0.5 text-[10px] font-bold text-sky-200">
                {getLicenseBadgeLabel(game.licenseStatus)}
              </span>
            </div>
            <h2 className="font-display text-lg sm:text-xl font-black leading-tight text-white">
              {game.title}
            </h2>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl border border-emerald-500/20 bg-[#081d16] p-2.5">
              <p className="text-[10px] text-emerald-300/75">Sumber Resmi</p>
              <p className="font-bold text-white truncate mt-0.5">{game.sourceName}</p>
            </div>
            <div className="rounded-xl border border-emerald-500/20 bg-[#081d16] p-2.5">
              <p className="text-[10px] text-emerald-300/75">Publisher / Pemilik</p>
              <p className="font-bold text-white truncate mt-0.5">{game.publisher}</p>
            </div>
          </div>

          <div className="space-y-1.5 text-xs leading-relaxed text-emerald-50/90">
            <p>{game.description || 'Game HTML5 ringan siap dimainkan.'}</p>
            {game.instructions && (
              <p className="rounded-xl border border-emerald-500/20 bg-[#04100b] px-3 py-2 text-[11px] text-emerald-200">
                <span className="font-bold text-[#00ff88]">Kontrol: </span>
                {game.instructions}
              </p>
            )}
          </div>

          {/* Embed honesty note */}
          <div className="flex items-start gap-2 rounded-xl border border-emerald-500/25 bg-[#071913] p-3 text-[11px] text-emerald-100">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#00ff88] mt-0.5" />
            <span>
              {game.embedAllowed
                ? 'Game ini mengizinkan iframe resmi — tombol MAIN SEKARANG membuka layar penuh langsung di dalam GENVAR WORD.'
                : 'Sumber ini tidak mengizinkan iframe bebas. Tombol BUKA akan menampilkan konfirmasi tautan HTTPS resmi.'}
            </span>
          </div>

          {/* Device Compatibility */}
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-emerald-200/85">
            <span className="font-bold text-white">Kompatibel:</span>
            {game.devices.includes('Android') && (
              <span className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-0.5">
                <Smartphone className="h-3 w-3 text-[#00ff88]" /> Android / Redmi A5
              </span>
            )}
            {game.devices.includes('Tablet') && (
              <span className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-0.5">
                <Tablet className="h-3 w-3 text-[#00ff88]" /> Tablet
              </span>
            )}
            {(game.devices.includes('Laptop') || game.devices.includes('Desktop')) && (
              <span className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-0.5">
                <Monitor className="h-3 w-3 text-[#00ff88]" /> Laptop &amp; Desktop
              </span>
            )}
          </div>

          {/* Primary Actions */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onPlay}
              className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#00ff88] px-4 text-xs font-black text-[#03140c] hover:bg-[#33ff9f] active:scale-[0.98] transition"
            >
              {game.embedAllowed ? <Play className="h-4 w-4 fill-current" /> : <ExternalLink className="h-4 w-4" />}
              <span>{game.embedAllowed ? 'MAIN SEKARANG' : 'BUKA SITUS RESMI'}</span>
            </button>
            <button
              type="button"
              onClick={onToggleFavorite}
              className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-4 text-xs font-bold transition ${
                isFavorite
                  ? 'border-rose-400/60 bg-rose-500/20 text-rose-200'
                  : 'border-emerald-500/35 bg-[#081e16] text-emerald-100 hover:border-[#00ff88]'
              }`}
            >
              <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
              <span>{isFavorite ? 'Favorit' : 'Simpan'}</span>
            </button>
          </div>

          {/* Secondary Utility Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-emerald-500/20 pt-3 text-[11px]">
            <button
              type="button"
              onClick={() => setReportOpen((v) => !v)}
              className="inline-flex items-center gap-1 font-bold text-amber-300 hover:underline"
            >
              <Flag className="h-3.5 w-3.5" />
              <span>Laporkan Link / Error</span>
            </button>
            {onCheckAvailability && (
              <button
                type="button"
                disabled={checking}
                onClick={handleCheck}
                className="font-bold text-[#66ffb5] hover:underline disabled:opacity-50"
              >
                {checking ? 'Memeriksa...' : 'Cek Ketersediaan Link'}
              </button>
            )}
          </div>

          {reportMsg && (
            <p className="rounded-xl border border-emerald-500/30 bg-[#082218] px-3 py-2 text-[11px] font-semibold text-emerald-100">
              {reportMsg}
            </p>
          )}

          {reportOpen && (
            <form onSubmit={handleReportSubmit} className="space-y-2 rounded-xl border border-amber-500/30 bg-amber-950/20 p-3">
              <label className="block text-[11px] font-bold text-amber-200">
                Laporkan masalah game (link rusak, layar kosong, atau pelanggaran lisensi):
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={2}
                placeholder="Contoh: Layar game tidak muncul di Redmi A5..."
                className="w-full rounded-lg border border-amber-500/30 bg-[#030b08] p-2 text-xs text-white focus:border-amber-400 focus:outline-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReportOpen(false)}
                  className="rounded-lg border border-white/15 px-3 py-1.5 text-[11px] font-bold text-slate-200"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-amber-500 px-3 py-1.5 text-[11px] font-black text-black disabled:opacity-50"
                >
                  {submitting ? 'Mengirim...' : 'Kirim Laporan'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

interface ExternalLinkConfirmModalProps {
  title: string;
  url: string;
  sourceName: string;
  licenseNote?: string;
  onClose: () => void;
}

export const ExternalLinkConfirmModal: React.FC<ExternalLinkConfirmModalProps> = ({
  title,
  url,
  sourceName,
  licenseNote,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const validation = validateSafeHttpsUrl(url);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Konfirmasi buka tautan resmi ${title}`}
      className="fixed inset-0 z-[130] flex items-center justify-center bg-black/80 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[#00ff88]/40 bg-[#061611] p-5 text-white shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#00ff88]">
              <ShieldCheck className="h-4 w-4" />
              <span>Tautan HTTPS Resmi</span>
            </div>
            <h3 className="font-display text-lg font-black text-white">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup konfirmasi tautan"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-200 hover:bg-white/15"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-xs leading-relaxed text-emerald-100/90">
          Sumber <span className="font-bold text-white">{sourceName}</span> tidak mengizinkan iframe bebas di dalam aplikasi. Untuk menjaga keamanan &amp; menghormati lisensi, tautan akan dibuka langsung ke situs resmi.
        </p>

        {licenseNote && (
          <p className="rounded-xl border border-amber-500/30 bg-amber-950/25 px-3 py-2 text-[11px] text-amber-100">
            {licenseNote}
          </p>
        )}

        {validation.valid ? (
          <div className="rounded-xl border border-emerald-500/25 bg-[#030c09] px-3 py-2 text-[11px] break-all text-[#66ffb5]">
            {validation.normalized}
          </div>
        ) : (
          <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-950/40 px-3 py-2 text-xs text-rose-200">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{validation.error || 'Tautan tidak aman dan diblokir.'}</span>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {validation.valid && validation.normalized && (
            <a
              href={validation.normalized}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
              className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#00ff88] px-4 text-xs font-black text-[#03140c] hover:bg-[#33ff9f]"
            >
              <ExternalLink className="h-4 w-4" />
              <span>Buka {sourceName}</span>
            </a>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-emerald-500/35 bg-[#092017] px-3.5 text-xs font-bold text-emerald-100 hover:border-[#00ff88]"
          >
            {copied ? <Check className="h-4 w-4 text-[#00ff88]" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? 'Disalin' : 'Salin Link'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
