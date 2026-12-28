import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Brush,
  Download,
  Eraser,
  FlipHorizontal2,
  Grid2x2,
  ImagePlus,
  RotateCcw,
  RotateCw,
  SlidersHorizontal,
  Sparkles,
  Type,
  Undo2,
  Redo2,
  Frame,
} from 'lucide-react';
import {
  buildCssFilter,
  DEFAULT_PHOTO_ADJUSTMENTS,
  type EffectPreset,
  type PhotoAdjustments,
} from '../../utils/creativeStudioLogic';
import { soundEngine } from '../../utils/soundEngine';

interface CreativePhotoStudioProps {
  adjustments: PhotoAdjustments;
  onChangeAdjustments: (next: PhotoAdjustments) => void;
  activePreset: EffectPreset;
  effectIntensity: number;
  onExportReady: (url: string, label: string) => void;
  onToast: (msg: string) => void;
}

type CropRatio = 'orig' | '1:1' | '4:5' | '9:16' | '16:9';

const RATIO_CLASS: Record<CropRatio, string> = {
  orig: 'aspect-[4/3]',
  '1:1': 'aspect-square',
  '4:5': 'aspect-[4/5]',
  '9:16': 'aspect-[9/16] max-h-[340px]',
  '16:9': 'aspect-video',
};

const SLIDER_META: { key: keyof PhotoAdjustments; label: string; min: number; max: number }[] = [
  { key: 'brightness', label: 'Brightness', min: 40, max: 180 },
  { key: 'contrast', label: 'Contrast', min: 40, max: 180 },
  { key: 'saturation', label: 'Saturation', min: 0, max: 200 },
  { key: 'exposure', label: 'Exposure', min: -40, max: 40 },
  { key: 'highlights', label: 'Highlights', min: -40, max: 40 },
  { key: 'shadows', label: 'Shadows', min: -40, max: 40 },
  { key: 'temperature', label: 'Temperature', min: -40, max: 40 },
  { key: 'tint', label: 'Tint', min: -40, max: 40 },
  { key: 'sharpness', label: 'Sharpness', min: 0, max: 100 },
  { key: 'blur', label: 'Blur (px)', min: 0, max: 12 },
  { key: 'vignette', label: 'Vignette', min: 0, max: 90 },
  { key: 'opacity', label: 'Opacity', min: 20, max: 100 },
];

export const CreativePhotoStudio: React.FC<CreativePhotoStudioProps> = ({
  adjustments,
  onChangeAdjustments,
  activePreset,
  effectIntensity,
  onExportReady,
  onToast,
}) => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const collageInputRef = useRef<HTMLInputElement | null>(null);
  const drawCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);

  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [collageUrls, setCollageUrls] = useState<string[]>([]);
  const [collageMode, setCollageMode] = useState<'single' | '2h' | '2v' | '4grid'>('single');
  const [cropRatio, setCropRatio] = useState<CropRatio>('1:1');
  const [rotation, setRotation] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [frameColor, setFrameColor] = useState<string>('none');
  const [overlayText, setOverlayText] = useState('');
  const [stickerBadge, setStickerBadge] = useState<string | null>(null);
  const [brushEnabled, setBrushEnabled] = useState(false);
  const [brushColor, setBrushColor] = useState('#10b981');
  const [brushSize, setBrushSize] = useState(4);
  const [exportFmt, setExportFmt] = useState<'jpeg' | 'png'>('png');
  const [historyPast, setHistoryPast] = useState<PhotoAdjustments[]>([]);
  const [historyFuture, setHistoryFuture] = useState<PhotoAdjustments[]>([]);
  const [toolTab, setToolTab] = useState<'adjust' | 'brush' | 'text' | 'collage'>('adjust');

  const cssFilter = useMemo(
    () => buildCssFilter(adjustments, activePreset.cssFilter, effectIntensity),
    [adjustments, activePreset, effectIntensity]
  );

  // Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      if (photoUrl?.startsWith('blob:')) URL.revokeObjectURL(photoUrl);
    };
  }, [photoUrl]);

  const updateAdj = (next: PhotoAdjustments) => {
    setHistoryPast((prev) => [...prev.slice(-14), adjustments]);
    setHistoryFuture([]);
    onChangeAdjustments(next);
  };

  const handleUndo = () => {
    if (historyPast.length === 0) return;
    const prev = historyPast[historyPast.length - 1];
    setHistoryFuture((f) => [adjustments, ...f.slice(0, 14)]);
    setHistoryPast((p) => p.slice(0, -1));
    onChangeAdjustments(prev);
  };

  const handleRedo = () => {
    if (historyFuture.length === 0) return;
    const next = historyFuture[0];
    setHistoryPast((p) => [...p.slice(-14), adjustments]);
    setHistoryFuture((f) => f.slice(1));
    onChangeAdjustments(next);
  };

  const handleImportPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (photoUrl?.startsWith('blob:')) URL.revokeObjectURL(photoUrl);
    const url = URL.createObjectURL(file);
    setPhotoUrl(url);
    setCollageMode('single');
    onToast(`Foto "${file.name}" dimuat ke Photo Studio.`);
    e.target.value = '';
  };

  const handleImportCollage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 4);
    if (files.length === 0) return;
    const urls = files.map((f) => URL.createObjectURL(f));
    setCollageUrls((prev) => [...prev, ...urls].slice(0, 4));
    if (files.length >= 3) setCollageMode('4grid');
    else setCollageMode('2h');
    onToast(`${files.length} foto ditambahkan ke kolase.`);
    e.target.value = '';
  };

  // Freehand Brush drawing
  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!brushEnabled) return;
    const canvas = drawCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    drawingRef.current = true;
    const pt = getCanvasPoint(e);
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!brushEnabled || !drawingRef.current) return;
    const ctx = drawCanvasRef.current?.getContext('2d');
    if (!ctx) return;
    const pt = getCanvasPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
  };

  const clearBrush = () => {
    const canvas = drawCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    onToast('Coretan kuas dibersihkan.');
  };

  // Real high-quality Canvas 2D JPEG/PNG Export
  const handleExportPhoto = async () => {
    soundEngine.playClick();
    const out = document.createElement('canvas');
    const dims =
      cropRatio === '1:1'
        ? { w: 1080, h: 1080 }
        : cropRatio === '4:5'
        ? { w: 1080, h: 1350 }
        : cropRatio === '9:16'
        ? { w: 1080, h: 1920 }
        : { w: 1280, h: 720 };
    out.width = dims.w;
    out.height = dims.h;
    const ctx = out.getContext('2d');
    if (!ctx) {
      onToast('Gagal membuat canvas export di perangkat ini.');
      return;
    }

    // Background / Frame
    ctx.fillStyle = frameColor !== 'none' ? frameColor : '#07111f';
    ctx.fillRect(0, 0, out.width, out.height);
    const pad = frameColor !== 'none' ? 36 : 0;
    const drawW = out.width - pad * 2;
    const drawH = out.height - pad * 2;

    const loadImg = (src: string) =>
      new Promise<HTMLImageElement | null>((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
      });

    ctx.save();
    ctx.filter = cssFilter;
    ctx.globalAlpha = Math.max(0.2, adjustments.opacity / 100);

    if (collageMode !== 'single' && collageUrls.length > 0) {
      const imgs = (await Promise.all(collageUrls.map(loadImg))).filter(Boolean) as HTMLImageElement[];
      if (collageMode === '4grid') {
        const hw = drawW / 2;
        const hh = drawH / 2;
        imgs.slice(0, 4).forEach((im, i) => {
          const x = pad + (i % 2) * hw;
          const y = pad + Math.floor(i / 2) * hh;
          ctx.drawImage(im, x, y, hw, hh);
        });
      } else if (collageMode === '2h') {
        const hw = drawW / 2;
        imgs.slice(0, 2).forEach((im, i) => ctx.drawImage(im, pad + i * hw, pad, hw, drawH));
      } else {
        const hh = drawH / 2;
        imgs.slice(0, 2).forEach((im, i) => ctx.drawImage(im, pad, pad + i * hh, drawW, hh));
      }
    } else if (photoUrl) {
      const im = await loadImg(photoUrl);
      if (im) {
        ctx.translate(out.width / 2, out.height / 2);
        ctx.rotate((rotation * Math.PI) / 180);
        ctx.scale(flipped ? -1 : 1, 1);
        const scale = Math.max(drawW / im.width, drawH / im.height);
        const w = im.width * scale;
        const h = im.height * scale;
        ctx.drawImage(im, -w / 2, -h / 2, w, h);
      }
    } else {
      const grad = ctx.createLinearGradient(0, 0, out.width, out.height);
      grad.addColorStop(0, '#064e3b');
      grad.addColorStop(0.5, '#1d4ed8');
      grad.addColorStop(1, '#07111f');
      ctx.fillStyle = grad;
      ctx.fillRect(pad, pad, drawW, drawH);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 58px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('GENVAR PHOTO STUDIO', out.width / 2, out.height / 2);
    }
    ctx.restore();

    // Vignette
    if (adjustments.vignette > 0) {
      const vg = ctx.createRadialGradient(
        out.width / 2,
        out.height / 2,
        out.width * 0.25,
        out.width / 2,
        out.height / 2,
        out.width * 0.72
      );
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, `rgba(0,0,0,${(adjustments.vignette / 100) * 0.85})`);
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, out.width, out.height);
    }

    // Freehand brush overlay
    if (drawCanvasRef.current) {
      ctx.drawImage(drawCanvasRef.current, pad, pad, drawW, drawH);
    }

    // Text overlay
    if (overlayText.trim()) {
      ctx.fillStyle = 'rgba(7,17,31,0.72)';
      ctx.fillRect(out.width * 0.12, out.height * 0.78, out.width * 0.76, 86);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 44px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(overlayText.trim(), out.width / 2, out.height * 0.78 + 58);
    }

    // Watermark / Sticker badge
    if (stickerBadge) {
      ctx.fillStyle = '#10b981';
      ctx.fillRect(out.width - 210, 48, 162, 54);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 28px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(stickerBadge, out.width - 129, 85);
    }

    const mime = exportFmt === 'png' ? 'image/png' : 'image/jpeg';
    const dataUrl = out.toDataURL(mime, 0.92);
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `genvar-photo-${Date.now()}.${exportFmt}`;
    document.body.appendChild(link);
    link.click();
    link.remove();

    onExportReady(dataUrl, `Foto ${dims.w}x${dims.h} (${exportFmt.toUpperCase()})`);
    onToast(`Foto diekspor (${exportFmt.toUpperCase()} ${dims.w}×${dims.h}) dan siap dipublikasikan!`);
  };

  return (
    <div className="space-y-3">
      {/* Top Action Bar */}
      <div className="flex items-center justify-between gap-1.5 rounded-2xl border border-white/10 bg-[#0b192d] px-2.5 py-2">
        <div className="flex items-center gap-1 min-w-0">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-emerald-600 px-2.5 text-[11px] font-extrabold text-white hover:bg-emerald-500 whitespace-nowrap"
          >
            <ImagePlus className="h-3.5 w-3.5 shrink-0" />
            <span>Impor Foto</span>
          </button>
          <input ref={fileRef} type="file" accept="image/*" onChange={handleImportPhoto} className="hidden" />
          <button
            type="button"
            onClick={handleUndo}
            disabled={historyPast.length === 0}
            aria-label="Undo edit foto"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/5 text-white disabled:opacity-35"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={historyFuture.length === 0}
            aria-label="Redo edit foto"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/5 text-white disabled:opacity-35"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <select
            value={exportFmt}
            onChange={(e) => setExportFmt(e.target.value as 'jpeg' | 'png')}
            className="rounded-lg border border-white/15 bg-black/40 px-1.5 py-1.5 text-[10px] font-bold text-white"
          >
            <option value="png">PNG</option>
            <option value="jpeg">JPEG</option>
          </select>
          <button
            type="button"
            onClick={handleExportPhoto}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-sky-600 px-2.5 text-[11px] font-extrabold text-white hover:bg-sky-500 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5 shrink-0" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Preview Canvas + Freehand Drawing Layer */}
      <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#050c17] p-3">
        <div
          className={`relative w-full max-w-[320px] ${RATIO_CLASS[cropRatio]} overflow-hidden rounded-xl shadow-2xl transition-all`}
          style={{
            border: frameColor !== 'none' ? `10px solid ${frameColor}` : '1px solid rgba(255,255,255,0.16)',
            backgroundColor: '#07111f',
          }}
        >
          <div
            className="h-full w-full"
            style={{
              filter: cssFilter,
              opacity: adjustments.opacity / 100,
              transform: `rotate(${rotation}deg) scaleX(${flipped ? -1 : 1})`,
            }}
          >
            {collageMode !== 'single' && collageUrls.length > 0 ? (
              <div
                className={`grid h-full w-full gap-1 ${
                  collageMode === '4grid'
                    ? 'grid-cols-2 grid-rows-2'
                    : collageMode === '2h'
                    ? 'grid-cols-2'
                    : 'grid-rows-2'
                }`}
              >
                {collageUrls.slice(0, collageMode === '4grid' ? 4 : 2).map((u, idx) => (
                  <img key={idx} src={u} alt={`Kolase ${idx + 1}`} className="h-full w-full object-cover" />
                ))}
              </div>
            ) : photoUrl ? (
              <img src={photoUrl} alt="Foto yang diedit" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-emerald-900 via-blue-900 to-[#07111f] px-4 text-center">
                <ImagePlus className="h-9 w-9 text-emerald-300 mb-2" />
                <p className="font-display text-sm font-black text-white">GENVAR Photo Studio</p>
                <p className="text-[11px] text-slate-200/80">Impor foto asli atau buat kolase 2–4 foto</p>
              </div>
            )}
          </div>

          {adjustments.vignette > 0 && (
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background: `radial-gradient(circle, rgba(0,0,0,0) 45%, rgba(0,0,0,${(adjustments.vignette / 100) * 0.85}) 100%)`,
              }}
            />
          )}

          {/* Freehand Brush Canvas */}
          <canvas
            ref={drawCanvasRef}
            width={600}
            height={600}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            className={`absolute inset-0 h-full w-full touch-none ${
              brushEnabled ? 'cursor-crosshair pointer-events-auto' : 'pointer-events-none'
            }`}
          />

          {overlayText.trim() && (
            <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 max-w-[88%] rounded-lg bg-[#07111f]/75 px-3 py-1 text-center text-xs font-extrabold text-white">
              {overlayText}
            </div>
          )}

          {stickerBadge && (
            <div className="pointer-events-none absolute top-3 right-3 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-black text-white">
              {stickerBadge}
            </div>
          )}
        </div>

        {/* Crop & Rotate Controls */}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
          {(['orig', '1:1', '4:5', '9:16', '16:9'] as CropRatio[]).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setCropRatio(r)}
              className={`rounded-lg px-2 py-1 text-[10px] font-bold uppercase ${
                cropRatio === r ? 'bg-emerald-600 text-white' : 'bg-white/5 text-slate-300'
              }`}
            >
              {r === 'orig' ? 'Asli' : r}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setRotation((r) => (r - 90 + 360) % 360)}
            aria-label="Putar foto kiri"
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/5 text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setRotation((r) => (r + 90) % 360)}
            aria-label="Putar foto kanan"
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/5 text-white"
          >
            <RotateCw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            aria-label="Balik foto horizontal"
            className={`flex h-7 w-7 items-center justify-center rounded-lg ${
              flipped ? 'bg-sky-600 text-white' : 'bg-white/5 text-white'
            }`}
          >
            <FlipHorizontal2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Tool Tabs */}
      <div className="grid grid-cols-4 gap-1.5 rounded-2xl border border-white/10 bg-[#0b192d] p-1.5">
        {[
          { id: 'adjust', label: '12 Slider', icon: SlidersHorizontal },
          { id: 'brush', label: 'Kuas Gambar', icon: Brush },
          { id: 'text', label: 'Teks/Frame', icon: Type },
          { id: 'collage', label: 'Kolase 2–4', icon: Grid2x2 },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setToolTab(t.id as typeof toolTab);
                setBrushEnabled(t.id === 'brush');
              }}
              className={`flex min-h-[40px] flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-bold transition ${
                toolTab === t.id ? 'bg-emerald-600 text-white' : 'text-slate-300 hover:bg-white/5'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {toolTab === 'adjust' && (
        <div className="rounded-2xl border border-white/10 bg-[#0b192d] p-3.5 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-white">Penyesuaian Warna Profesional</span>
            <button
              type="button"
              onClick={() => updateAdj(DEFAULT_PHOTO_ADJUSTMENTS)}
              className="text-[11px] font-bold text-rose-300 hover:underline"
            >
              Reset Semua
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5">
            {SLIDER_META.map((s) => (
              <label key={s.key} className="block space-y-0.5">
                <div className="flex justify-between text-[11px] text-slate-300">
                  <span>{s.label}</span>
                  <span className="font-mono text-emerald-300">{adjustments[s.key]}</span>
                </div>
                <input
                  type="range"
                  min={s.min}
                  max={s.max}
                  value={adjustments[s.key]}
                  onChange={(e) =>
                    updateAdj({ ...adjustments, [s.key]: Number(e.target.value) })
                  }
                  className="w-full accent-emerald-500"
                />
              </label>
            ))}
          </div>
        </div>
      )}

      {toolTab === 'brush' && (
        <div className="rounded-2xl border border-white/10 bg-[#0b192d] p-3.5 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-white">Mode Kuas Aktif — Coret langsung di atas foto!</span>
            <button
              type="button"
              onClick={clearBrush}
              className="inline-flex items-center gap-1 rounded-xl bg-rose-600/20 border border-rose-500/40 px-2.5 py-1 text-[11px] font-bold text-rose-200"
            >
              <Eraser className="h-3.5 w-3.5" />
              Bersihkan
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {['#10b981', '#1d4ed8', '#e11d48', '#ffffff', '#f59e0b', '#07111f'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setBrushColor(c)}
                aria-label={`Pilih warna kuas ${c}`}
                className={`h-7 w-7 rounded-full border-2 ${
                  brushColor === c ? 'border-white scale-110' : 'border-white/25'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
            <label className="ml-auto flex items-center gap-2 text-[11px] text-slate-300">
              <span>Ukuran {brushSize}px</span>
              <input
                type="range"
                min={2}
                max={20}
                value={brushSize}
                onChange={(e) => setBrushSize(Number(e.target.value))}
                className="w-24 accent-emerald-500"
              />
            </label>
          </div>
        </div>
      )}

      {toolTab === 'text' && (
        <div className="rounded-2xl border border-white/10 bg-[#0b192d] p-3.5 space-y-3 text-xs">
          <input
            type="text"
            value={overlayText}
            onChange={(e) => setOverlayText(e.target.value)}
            placeholder="Tambahkan teks di atas foto..."
            className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white placeholder:text-slate-400"
          />
          <div className="flex flex-wrap items-center gap-2">
            <Frame className="h-3.5 w-3.5 text-emerald-300" />
            <span className="text-[11px] font-bold text-slate-300">Bingkai:</span>
            {[
              { id: 'none', label: 'Tanpa' },
              { id: '#ffffff', label: 'Putih' },
              { id: '#10b981', label: 'Emerald' },
              { id: '#1d4ed8', label: 'Biru' },
              { id: '#e11d48', label: 'Merah' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFrameColor(f.id)}
                className={`rounded-lg px-2.5 py-1 text-[10px] font-bold ${
                  frameColor === f.id ? 'bg-emerald-600 text-white' : 'bg-white/5 text-slate-300'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            <span className="text-[11px] font-bold text-slate-300">Stiker:</span>
            {[null, 'GENVAR', 'OFFICIAL', 'PROMO', 'CREATOR'].map((st) => (
              <button
                key={st || 'none'}
                type="button"
                onClick={() => setStickerBadge(st)}
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                  stickerBadge === st ? 'bg-sky-600 text-white' : 'bg-white/5 text-slate-300'
                }`}
              >
                {st || 'Tanpa'}
              </button>
            ))}
          </div>
        </div>
      )}

      {toolTab === 'collage' && (
        <div className="rounded-2xl border border-white/10 bg-[#0b192d] p-3.5 space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => collageInputRef.current?.click()}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-sky-600 px-3 font-extrabold text-white"
            >
              <Grid2x2 className="h-3.5 w-3.5" />
              Pilih 2–4 Foto Kolase
            </button>
            <input
              ref={collageInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleImportCollage}
              className="hidden"
            />
            <span className="text-[11px] text-slate-400">{collageUrls.length}/4 foto dimuat</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'single', label: '1 Foto Tunggal' },
              { id: '2h', label: '2 Foto Horizontal' },
              { id: '2v', label: '2 Foto Vertikal' },
              { id: '4grid', label: '4 Grid Kolase' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setCollageMode(m.id as typeof collageMode)}
                className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold ${
                  collageMode === m.id ? 'bg-emerald-600 text-white' : 'bg-white/5 text-slate-300'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
