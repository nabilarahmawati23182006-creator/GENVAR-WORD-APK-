import React, { useState } from 'react';
import { Download, Share, WifiOff, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
  onInstalledToast?: (msg: string) => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
  onInstalledToast,
}) => {
  const { isInstallable, isInstalled, isIos, promptInstall } = usePWAInstall();
  const [showIosGuide, setShowIosGuide] = useState(false);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (isInstallable) {
      const outcome = await promptInstall();
      if (outcome === 'accepted') {
        onInstalledToast?.('GENVAR WORD (GENVAR76) berhasil dipasang di perangkat Anda!');
      }
      return;
    }
    if (isIos) {
      setShowIosGuide(true);
    }
  };

  if (!isInstallable && !isIos) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => void handleClick()}
        aria-label="Pasang Aplikasi GENVAR76"
        className={`flex items-center justify-center gap-2 rounded-2xl bg-[#059669] text-white font-bold shadow-lg shadow-emerald-950/40 transition hover:bg-[#047857] active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 ${
          compact ? 'px-3 py-2 text-xs' : 'w-full px-3.5 py-2.5 text-xs xl:text-sm'
        }`}
      >
        <Download className="h-4 w-4 shrink-0" />
        <span className="truncate">Pasang GENVAR76</span>
      </button>

      {showIosGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Cara Pasang GENVAR WORD di iOS"
          className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-sm rounded-3xl border border-emerald-200 bg-white p-5 text-slate-900 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#059669]">
                  GENVAR WORD · GENVAR76
                </p>
                <h2 className="mt-1 font-display text-lg font-extrabold text-emerald-950">
                  Pasang di Layar Utama iOS
                </h2>
              </div>
              <button
                type="button"
                aria-label="Tutup panduan"
                onClick={() => setShowIosGuide(false)}
                className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Ketuk ikon <Share className="inline h-4 w-4 text-[#059669]" /> <strong>Bagikan</strong> di Safari, lalu pilih <strong>Tambahkan ke Layar Utama</strong> untuk membuka GENVAR WORD layar penuh.
            </p>
            <button
              type="button"
              onClick={() => setShowIosGuide(false)}
              className="mt-4 w-full rounded-2xl bg-[#059669] py-2.5 text-sm font-bold text-white hover:bg-[#047857]"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const { isOnline } = usePWAInstall();
  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed left-1/2 top-3 z-[95] flex -translate-x-1/2 items-center gap-2 rounded-full border border-emerald-300/60 bg-[#064e3b]/95 px-4 py-2 text-xs font-bold text-white shadow-xl backdrop-blur-md whitespace-nowrap"
      style={{ marginTop: 'var(--gw-safe-top)' }}
    >
      <WifiOff className="h-3.5 w-3.5 text-emerald-300 shrink-0" />
      <span>Mode offline — periksa koneksi internet</span>
    </div>
  );
};

export const MobileInstallPill: React.FC<{ onInstalledToast?: (msg: string) => void }> = ({
  onInstalledToast,
}) => {
  const { isInstallable, promptInstall } = usePWAInstall();
  const [dismissed, setDismissed] = useState(false);

  if (!isInstallable || dismissed) return null;

  return (
    <div
      className="fixed right-3 z-[45] flex items-center gap-1.5 rounded-full border border-emerald-300/60 bg-white/95 pl-3 pr-1.5 py-1.5 text-emerald-950 shadow-xl backdrop-blur-md lg:hidden"
      style={{ top: 'max(12px, var(--gw-safe-top))' }}
    >
      <button
        type="button"
        onClick={async () => {
          const outcome = await promptInstall();
          if (outcome === 'accepted') {
            onInstalledToast?.('GENVAR WORD (GENVAR76) berhasil dipasang!');
          }
        }}
        className="flex items-center gap-1.5 text-xs font-extrabold text-[#059669]"
      >
        <Download className="h-3.5 w-3.5" />
        <span>Pasang GENVAR76</span>
      </button>
      <button
        type="button"
        aria-label="Sembunyikan tombol pasang"
        onClick={() => setDismissed(true)}
        className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};
