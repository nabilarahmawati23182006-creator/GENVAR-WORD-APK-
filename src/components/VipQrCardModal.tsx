import React, { useMemo, useState } from 'react';
import {
  Check,
  Coins,
  Copy,
  Download,
  ExternalLink,
  QrCode,
  ScanLine,
  Share2,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import { BadgeIcon } from './BadgeIcon';
import { GnMonogram, GoldCoinSvg } from './BrandAssets';
import { generateQrMatrix } from '../utils/featureHelpers';
import { validateQrTargetUrl } from '../utils/profileWalletHelpers';
import { formatRupiah } from '../utils/genvarLogic';
import { soundEngine } from '../utils/soundEngine';
import type { BadgeItem, UserProfile } from '../types';

interface VipQrCardModalProps {
  isOpen: boolean;
  user: UserProfile;
  activeBadge: BadgeItem;
  balance: number;
  onClose: () => void;
  onInstantCoinReceive: (amount: number) => void;
  onOpenToast: (msg: string) => void;
}

export const VipQrCardModal: React.FC<VipQrCardModalProps> = ({
  isOpen,
  user,
  activeBadge,
  balance,
  onClose,
  onInstantCoinReceive,
  onOpenToast,
}) => {
  const [copied, setCopied] = useState(false);
  const [mode, setMode] = useState<'profil' | 'bayar' | 'pindai'>('profil');
  const [scanInput, setScanInput] = useState('');
  const [scanError, setScanError] = useState<string | null>(null);
  const [pendingExternalUrl, setPendingExternalUrl] = useState<string | null>(null);

  const profileShareUrl = `https://genvarword.id/vip/${encodeURIComponent(user.handle.replace('@', ''))}`;
  const qrMatrix = useMemo(() => generateQrMatrix(profileShareUrl, 21), [profileShareUrl]);

  if (!isOpen) return null;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(profileShareUrl);
      soundEngine.playClick();
      setCopied(true);
      onOpenToast('Tautan profil VIP berhasil disalin!');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      onOpenToast('Tautan: ' + profileShareUrl);
    }
  };

  const handleShare = async () => {
    soundEngine.playClick();
    if (navigator.share) {
      try {
        await navigator.share({ title: user.name, text: `Kunjungi profil GENVAR WORD ${user.handle}`, url: profileShareUrl });
        return;
      } catch {
        // Fallback to copy
      }
    }
    void handleCopyLink();
  };

  const handleDownloadQrSvg = () => {
    soundEngine.playClick();
    const cell = 8;
    const size = 21 * cell + 32;
    const rects: string[] = [];
    qrMatrix.forEach((row, r) => {
      row.forEach((filled, c) => {
        if (filled) {
          rects.push(
            `<rect x="${16 + c * cell}" y="${16 + r * cell}" width="${cell}" height="${cell}" rx="1.5" fill="#064e3b" />`
          );
        }
      });
    });
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" rx="16" fill="#ffffff"/>${rects.join('')}</svg>`;
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `QR-VIP-${user.handle.replace(/[^a-z0-9]/gi, '')}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    onOpenToast('Kode QR Profil berhasil diunduh (SVG).');
  };

  const handleDownloadPng = () => {
    soundEngine.playClick();
    const canvas = document.createElement('canvas');
    const cell = 12;
    const pad = 24;
    canvas.width = 21 * cell + pad * 2;
    canvas.height = 21 * cell + pad * 2;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#064e3b';
    qrMatrix.forEach((row, r) => {
      row.forEach((filled, c) => {
        if (filled) ctx.fillRect(pad + c * cell, pad + r * cell, cell - 1, cell - 1);
      });
    });
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `QR-VIP-${user.handle.replace(/[^a-z0-9]/gi, '')}.png`;
    a.click();
    onOpenToast('Gambar QR Profil berhasil disimpan (PNG).');
  };

  const handleValidateScan = () => {
    setScanError(null);
    const check = validateQrTargetUrl(scanInput);
    if (!check.allowed || !check.safeUrl) {
      setScanError(check.error || 'Tautan QR tidak valid.');
      return;
    }
    if (check.isInternal) {
      onOpenToast(`Tautan internal GENVAR WORD tervalidasi: ${check.safeUrl}`);
      setScanInput('');
    } else {
      setPendingExternalUrl(check.safeUrl);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[82] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Kartu VIP dan QR Code Profil"
    >
      <div className="w-full max-w-md space-y-3.5 max-h-[92dvh] overflow-y-auto">
        {/* Separate Tabs: QR Profil / QR Pembayaran / Pemindai */}
        <div className="grid grid-cols-3 gap-1 rounded-2xl bg-white/10 p-1 text-xs font-bold text-white backdrop-blur-md">
          {[
            { id: 'profil' as const, label: 'QR Profil', icon: QrCode },
            { id: 'bayar' as const, label: 'QR Bayar', icon: Coins },
            { id: 'pindai' as const, label: 'Pemindai', icon: ScanLine },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => { setMode(t.id); setScanError(null); }}
                className={`flex items-center justify-center gap-1.5 rounded-xl py-2 transition ${
                  mode === t.id ? 'bg-emerald-600 text-white shadow' : 'text-emerald-100/80 hover:bg-white/10'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {mode === 'profil' && (
          <>
            <div
              className="relative overflow-hidden rounded-3xl p-6 text-white shadow-2xl border-2 border-amber-300/65"
              style={{
                background:
                  'linear-gradient(135deg, #064e3b 0%, #062b22 36%, #0f4c3a 65%, #78350f 100%)',
              }}
            >
              <div
                className="pointer-events-none absolute inset-0 opacity-35"
                style={{
                  background:
                    'linear-gradient(115deg, transparent 25%, rgba(253,224,71,0.45) 45%, rgba(255,255,255,0.2) 50%, transparent 65%)',
                }}
              />

              <div className="relative z-10 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <GnMonogram size={42} idSuffix="vip" />
                  <div className="min-w-0">
                    <div className="font-display text-sm font-extrabold tracking-widest text-amber-200">
                      VIP MEMBER
                    </div>
                    <div className="text-[10px] tracking-wider text-emerald-100/80 truncate">
                      from PT GENVAR WORD
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <ShieldCheck className="h-5 w-5 text-amber-300" aria-hidden="true" />
                  <button
                    type="button"
                    onClick={() => { soundEngine.playClick(); onClose(); }}
                    aria-label="Tutup kartu VIP"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-black/35 text-white hover:bg-black/60"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="relative z-10 mt-6 flex flex-col sm:flex-row items-center gap-5">
                <div className="rounded-2xl bg-white p-2.5 shadow-xl ring-2 ring-amber-300/70 shrink-0">
                  <svg
                    width={132}
                    height={132}
                    viewBox="0 0 21 21"
                    className="block"
                    role="img"
                    aria-label={`Kode QR unik milik ${user.name}`}
                  >
                    <rect width="21" height="21" fill="#ffffff" />
                    {qrMatrix.map((row, r) =>
                      row.map((filled, c) =>
                        filled ? (
                          <rect
                            key={`${r}-${c}`}
                            x={c}
                            y={r}
                            width={0.96}
                            height={0.96}
                            rx={0.14}
                            fill="#064e3b"
                          />
                        ) : null
                      )
                    )}
                  </svg>
                </div>

                <div className="text-center sm:text-left min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-center justify-center sm:justify-start gap-1.5">
                    <h2 className="truncate font-display text-lg font-extrabold text-white">
                      {user.name}
                    </h2>
                    <BadgeIcon badge={activeBadge} size={18} />
                  </div>
                  <p className="text-xs font-semibold text-amber-200">{user.handle}</p>
                  <p className="text-[11px] text-emerald-100/80">{user.location}</p>
                  <div className="pt-2 flex items-center justify-center sm:justify-start gap-1.5">
                    <GoldCoinSvg size={18} />
                    <span className="font-mono text-xs font-bold text-amber-300 tabular-nums">
                      {formatRupiah(balance)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="relative z-10 mt-5 border-t border-amber-300/25 pt-3 flex items-center justify-between text-[10px] text-emerald-100/80">
                <span>QR Profil terpisah dari QR Pembayaran</span>
                <span className="font-mono font-bold text-amber-200">23 DES 2026</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => void handleCopyLink()}
                className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-white/15 px-2.5 text-xs font-bold text-white hover:bg-white/25"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-300" /> : <Copy className="h-4 w-4" />}
                <span>{copied ? 'Tersalin' : 'Salin'}</span>
              </button>
              <button
                type="button"
                onClick={() => void handleShare()}
                className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-white/15 px-2.5 text-xs font-bold text-white hover:bg-white/25"
              >
                <Share2 className="h-4 w-4" />
                <span>Bagikan</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadQrSvg}
                className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-2.5 text-xs font-bold text-white hover:bg-emerald-600"
              >
                <Download className="h-4 w-4" />
                <span>SVG</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadPng}
                className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 px-2.5 text-xs font-extrabold text-slate-950"
              >
                <Download className="h-4 w-4" />
                <span>PNG</span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playCoinChime();
                onInstantCoinReceive(50_000);
              }}
              className="flex w-full min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-emerald-900/80 border border-emerald-400/40 text-xs font-bold text-emerald-200 hover:bg-emerald-800"
            >
              <Coins className="h-4 w-4 text-amber-300" />
              Terima Bonus Koin Kreator (+50rb)
            </button>
          </>
        )}

        {mode === 'bayar' && (
          <div className="rounded-3xl bg-white p-6 text-slate-900 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-extrabold">QR Pembayaran (QRIS)</h3>
              <button type="button" onClick={onClose} aria-label="Tutup"><X className="h-5 w-5" /></button>
            </div>
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-center">
              <ShieldAlert className="h-9 w-9 text-amber-600" />
              <p className="text-sm font-extrabold text-amber-950">QR Pembayaran Belum Terhubung</p>
              <p className="text-xs text-amber-900 leading-relaxed">
                Sesuai kebijakan keamanan, QR Pembayaran (QRIS resmi BI/ASPI) hanya akan diaktifkan setelah integrasi payment gateway berizin disetujui. Gunakan tab <strong>QR Profil</strong> untuk berbagi akun Anda.
              </p>
            </div>
          </div>
        )}

        {mode === 'pindai' && (
          <div className="rounded-3xl bg-white p-6 text-slate-900 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-extrabold">Pemindai &amp; Validator Tautan QR</h3>
              <button type="button" onClick={onClose} aria-label="Tutup"><X className="h-5 w-5" /></button>
            </div>
            <p className="text-xs text-slate-600">
              Tempel isi atau URL dari kode QR untuk divalidasi keamanannya. Tautan berbahaya diblokir otomatis, dan tautan eksternal meminta konfirmasi terlebih dahulu.
            </p>
            <input
              type="text"
              value={scanInput}
              onChange={(e) => { setScanInput(e.target.value); setScanError(null); }}
              placeholder="Contoh: https://genvarword.id/vip/raka.dev"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
            />
            {scanError && (
              <p role="alert" className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700">
                {scanError}
              </p>
            )}
            <button
              type="button"
              onClick={handleValidateScan}
              className="w-full min-h-[44px] rounded-xl bg-emerald-700 text-sm font-extrabold text-white"
            >
              Validasi Tautan QR
            </button>

            {pendingExternalUrl && (
              <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 space-y-2.5">
                <p className="text-xs font-bold text-amber-950">Konfirmasi Membuka Tautan Eksternal</p>
                <p className="break-all text-[11px] text-amber-900">{pendingExternalUrl}</p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPendingExternalUrl(null)}
                    className="min-h-[38px] rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-700"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const url = pendingExternalUrl;
                      setPendingExternalUrl(null);
                      try {
                        await navigator.clipboard?.writeText(url);
                      } catch {
                        // ignore
                      }
                      onOpenToast(`Tautan eksternal tervalidasi & disalin: ${url}`);
                    }}
                    className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-xl bg-amber-600 text-xs font-bold text-white"
                  >
                    <ExternalLink className="h-3.5 w-3.5" /> Salin &amp; Buka
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
