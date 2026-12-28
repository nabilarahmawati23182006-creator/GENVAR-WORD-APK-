import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  HardDrive,
  Send,
  X,
} from 'lucide-react';
import {
  buildCssFilter,
  detectStudioCapabilities,
  getResolutionDimensions,
  getTotalTimelineDuration,
  type EffectPreset,
  type PhotoAdjustments,
  type StudioClip,
  type StudioTextOverlay,
} from '../../utils/creativeStudioLogic';
import { soundEngine } from '../../utils/soundEngine';

interface CreativeExportPanelProps {
  clips: StudioClip[];
  textOverlays: StudioTextOverlay[];
  adjustments: PhotoAdjustments;
  activePreset: EffectPreset;
  effectIntensity: number;
  selectedAudioTitle: string | null;
  exportedMediaUrl: string | null;
  onExportedUrl: (url: string, label: string) => void;
  onHandoffToPublish: (payload: {
    mediaUrl: string | null;
    caption: string;
    effectName: string;
    musicTitle: string;
  }) => void;
  onToast: (msg: string) => void;
}

export const CreativeExportPanel: React.FC<CreativeExportPanelProps> = ({
  clips,
  textOverlays,
  adjustments,
  activePreset,
  effectIntensity,
  selectedAudioTitle,
  exportedMediaUrl,
  onExportedUrl,
  onHandoffToPublish,
  onToast,
}) => {
  const caps = useMemo(() => detectStudioCapabilities(), []);
  const [resolution, setResolution] = useState<'480p' | '720p' | '1080p'>(
    caps.maxExportResolution === '720p' ? '720p' : '720p'
  );
  const [format, setFormat] = useState<'video' | 'png' | 'jpeg'>('video');
  const [caption, setCaption] = useState('Karya terbaru dari GENVAR Creative Studio');
  const [progress, setProgress] = useState(0);
  const [exporting, setExporting] = useState(false);
  const [storageInfo, setStorageInfo] = useState<{ freeMb: number; quotaMb: number } | null>(null);
  const [localResult, setLocalResult] = useState<{ url: string; ext: string; sizeKb: number } | null>(null);
  const cancelRef = useRef(false);

  const totalDur = useMemo(() => getTotalTimelineDuration(clips), [clips]);

  useEffect(() => {
    if (navigator.storage?.estimate) {
      navigator.storage
        .estimate()
        .then((est) => {
          const quota = est.quota || 0;
          const usage = est.usage || 0;
          setStorageInfo({
            freeMb: Math.max(0, Math.round((quota - usage) / (1024 * 1024))),
            quotaMb: Math.round(quota / (1024 * 1024)),
          });
        })
        .catch(() => {});
    }
  }, []);

  const handleRealExport = async () => {
    soundEngine.playClick();
    cancelRef.current = false;
    setExporting(true);
    setProgress(8);

    const dims = getResolutionDimensions(resolution);
    const canvas = document.createElement('canvas');
    canvas.width = dims.width;
    canvas.height = dims.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setExporting(false);
      onToast('Canvas tidak didukung pada perangkat ini.');
      return;
    }

    const filterStr = buildCssFilter(adjustments, activePreset.cssFilter, effectIntensity);
    const firstClip = clips[0];

    const renderFrame = (tSec: number) => {
      ctx.save();
      ctx.filter = filterStr;
      const g = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      g.addColorStop(0, firstClip?.gradient[0] || '#064e3b');
      g.addColorStop(0.55, firstClip?.gradient[1] || '#1d4ed8');
      g.addColorStop(1, firstClip?.gradient[2] || '#07111f');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.restore();

      // Subtle animated bar for exported video motion verification
      const prog = Math.min(1, tSec / Math.max(1, totalDur));
      ctx.fillStyle = 'rgba(16,185,129,0.85)';
      ctx.fillRect(0, canvas.height - 14, canvas.width * prog, 14);

      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${Math.round(canvas.width * 0.055)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(firstClip?.label || 'GENVAR CREATIVE', canvas.width / 2, canvas.height * 0.46);

      ctx.font = `bold ${Math.round(canvas.width * 0.03)}px sans-serif`;
      ctx.fillStyle = '#6ee7b7';
      ctx.fillText(
        `Efek: ${activePreset.name} • ${resolution}`,
        canvas.width / 2,
        canvas.height * 0.52
      );

      textOverlays.forEach((ov) => {
        ctx.fillStyle = ov.bgColor || 'rgba(7,17,31,0.7)';
        const y = (ov.yPct / 100) * canvas.height;
        ctx.fillRect(canvas.width * 0.1, y - 34, canvas.width * 0.8, 56);
        ctx.fillStyle = ov.color || '#ffffff';
        ctx.font = `bold ${Math.round(canvas.width * 0.04)}px sans-serif`;
        ctx.fillText(ov.text, canvas.width / 2, y + 6);
      });

      // Watermark
      ctx.fillStyle = 'rgba(7,17,31,0.65)';
      ctx.fillRect(canvas.width - 170, 28, 142, 42);
      ctx.fillStyle = '#34d399';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText('GENVAR', canvas.width - 99, 57);
    };

    if (format === 'png' || format === 'jpeg') {
      renderFrame(0.5);
      setProgress(100);
      const mime = format === 'png' ? 'image/png' : 'image/jpeg';
      const dataUrl = canvas.toDataURL(mime, 0.92);
      const sizeKb = Math.round((dataUrl.length * 0.75) / 1024);
      setLocalResult({ url: dataUrl, ext: format, sizeKb });
      onExportedUrl(dataUrl, `${resolution} ${format.toUpperCase()}`);
      setExporting(false);
      onToast(`Gambar ${resolution} (${format.toUpperCase()}) siap diunduh & dipublikasikan.`);
      return;
    }

    if (!caps.hasMediaRecorder || !caps.supportedVideoMime) {
      renderFrame(0.5);
      const fallbackUrl = canvas.toDataURL('image/png');
      setLocalResult({ url: fallbackUrl, ext: 'png', sizeKb: Math.round((fallbackUrl.length * 0.75) / 1024) });
      onExportedUrl(fallbackUrl, 'Frame PNG (MediaRecorder tidak tersedia)');
      setExporting(false);
      setProgress(100);
      onToast('Peramban tidak mendukung MediaRecorder video; diekspor sebagai PNG HD.');
      return;
    }

    try {
      const stream = canvas.captureStream(24);
      const rec = new MediaRecorder(stream, {
        mimeType: caps.supportedVideoMime,
        videoBitsPerSecond: dims.bitrate,
      });
      const chunks: Blob[] = [];
      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      rec.start();

      const renderDurationMs = Math.min(3500, Math.max(1500, totalDur * 300));
      const stepMs = 80;
      let elapsed = 0;

      while (elapsed < renderDurationMs) {
        if (cancelRef.current) {
          rec.stop();
          setExporting(false);
          setProgress(0);
          onToast('Export dibatalkan pengguna.');
          return;
        }
        renderFrame((elapsed / renderDurationMs) * totalDur);
        setProgress(Math.min(95, Math.round((elapsed / renderDurationMs) * 90) + 8));
        await new Promise((r) => window.setTimeout(r, stepMs));
        elapsed += stepMs;
      }

      await new Promise<void>((resolve) => {
        rec.onstop = () => resolve();
        rec.stop();
      });

      const blob = new Blob(chunks, { type: caps.supportedVideoMime });
      const url = URL.createObjectURL(blob);
      const ext = caps.supportedVideoMime.includes('mp4') ? 'mp4' : 'webm';
      const sizeKb = Math.max(1, Math.round(blob.size / 1024));
      setLocalResult({ url, ext, sizeKb });
      onExportedUrl(url, `${resolution} ${ext.toUpperCase()}`);
      setProgress(100);
      setExporting(false);
      onToast(`Video ${resolution} (${ext.toUpperCase()}, ${sizeKb} KB) selesai diekspor!`);
    } catch {
      setExporting(false);
      onToast('Gagal melakukan encoding video pada perangkat ini.');
    }
  };

  return (
    <div className="space-y-3">
      {/* Storage & Device Capability Summary */}
      <div className="rounded-2xl border border-white/10 bg-[#0b192d] p-3.5 space-y-2 text-xs">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 font-extrabold text-white">
            <HardDrive className="h-4 w-4 text-emerald-400" />
            Kesiapan Perangkat &amp; Penyimpanan
          </span>
          <span className="text-[11px] font-bold text-emerald-300">
            Rekomendasi: {caps.maxExportResolution}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2 text-[11px]">
          <div className="rounded-xl bg-white/5 px-2.5 py-1.5">
            <span className="text-slate-400">Ruang Tersedia:</span>{' '}
            <strong className="text-white">
              {storageInfo ? `${storageInfo.freeMb.toLocaleString('id-ID')} MB` : 'Tersedia'}
            </strong>
          </div>
          <div className="rounded-xl bg-white/5 px-2.5 py-1.5">
            <span className="text-slate-400">Codec Video:</span>{' '}
            <strong className="text-emerald-300">
              {caps.supportedVideoMime ? caps.supportedVideoMime.split(';')[0] : 'PNG Fallback'}
            </strong>
          </div>
        </div>
        <div className="flex items-start gap-2 rounded-xl border border-amber-400/25 bg-amber-500/10 p-2 text-[10.5px] text-amber-200">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-300" />
          <span>
            <strong>Catatan Jujur 4K/60FPS:</strong> Peramban mobile (termasuk Redmi A5) tidak menjamin encoding 4K/60FPS stabil. Mode 720p/1080p disediakan untuk hasil tajam tanpa crash.
          </span>
        </div>
      </div>

      {/* Format & Quality Selector */}
      <div className="rounded-2xl border border-white/10 bg-[#0b192d] p-3.5 space-y-3 text-xs">
        <div className="space-y-1.5">
          <p className="font-bold text-slate-300">Kualitas / Resolusi</p>
          <div className="grid grid-cols-3 gap-2">
            {(['480p', '720p', '1080p'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setResolution(r)}
                className={`min-h-[40px] rounded-xl border text-xs font-extrabold transition ${
                  resolution === r
                    ? 'border-emerald-400 bg-emerald-600 text-white'
                    : 'border-white/10 bg-white/5 text-slate-300'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="font-bold text-slate-300">Format Export</p>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'video', label: 'Video (WebM/MP4)' },
              { id: 'png', label: 'Foto PNG HD' },
              { id: 'jpeg', label: 'Foto JPEG' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFormat(f.id as typeof format)}
                className={`min-h-[40px] rounded-xl border px-2 text-[11px] font-bold transition ${
                  format === f.id
                    ? 'border-sky-400 bg-sky-600 text-white'
                    : 'border-white/10 bg-white/5 text-slate-300'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Export Trigger + Progress */}
        {exporting ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] font-bold text-emerald-300">
              <span>Merender {resolution} ({format.toUpperCase()})...</span>
              <span>{progress}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 via-sky-500 to-rose-500 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
            <button
              type="button"
              onClick={() => {
                cancelRef.current = true;
              }}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-rose-600/25 border border-rose-500/40 px-3 text-[11px] font-bold text-rose-200"
            >
              <X className="h-3.5 w-3.5" />
              Batalkan Export
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleRealExport}
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 text-xs font-extrabold text-white hover:bg-emerald-500 active:scale-[0.99] transition"
          >
            <Download className="h-4 w-4" />
            <span>Mulai Export {resolution} ({format.toUpperCase()})</span>
          </button>
        )}

        {localResult && (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3 py-2.5">
            <div className="flex items-center gap-2 text-[11px] text-emerald-100">
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>
                File siap ({localResult.ext.toUpperCase()} • {localResult.sizeKb} KB)
              </span>
            </div>
            <a
              href={localResult.url}
              download={`genvar-creative-${resolution}.${localResult.ext}`}
              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-extrabold text-white hover:bg-emerald-500"
            >
              Simpan ke Perangkat
            </a>
          </div>
        )}
      </div>

      {/* Handoff to existing StudioTab Final Publish Flow (NO Auto-Publish) */}
      <div className="rounded-2xl border border-sky-400/30 bg-gradient-to-br from-[#0b1f3a] to-[#07111f] p-3.5 space-y-2.5">
        <p className="text-xs font-extrabold text-white">Kirim ke GENVAR Creator Center</p>
        <p className="text-[11px] text-slate-300 leading-snug">
          Karya tidak akan dipublikasikan otomatis. Anda akan dibawa ke layar Finalisasi GENVAR Studio untuk memilih sampul, privasi, dan menekan tombol Publikasikan secara sadar.
        </p>
        <input
          type="text"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Tulis caption awal postingan..."
          className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white placeholder:text-slate-400"
        />
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onHandoffToPublish({
              mediaUrl: localResult?.url || exportedMediaUrl || clips[0]?.sourceUrl || null,
              caption,
              effectName: activePreset.name,
              musicTitle: selectedAudioTitle || 'Original Audio — GENVAR Creative Studio',
            });
          }}
          className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-2xl bg-sky-600 text-xs font-extrabold text-white hover:bg-sky-500 active:scale-[0.99] transition"
        >
          <Send className="h-4 w-4" />
          <span>Publikasikan ke GENVAR WORLD</span>
        </button>
      </div>
    </div>
  );
};
