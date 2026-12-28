import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Copy,
  Film,
  Pause,
  Play,
  Plus,
  RotateCcw,
  RotateCw,
  Scissors,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Type,
  Undo2,
  Redo2,
  Upload,
  Volume2,
  VolumeX,
  ArrowLeft,
  ArrowRight,
  FlipHorizontal2,
  AlertCircle,
} from 'lucide-react';
import {
  buildCssFilter,
  formatTimeMMSS,
  getClipEffectiveDuration,
  getTotalTimelineDuration,
  moveStudioClip,
  splitStudioClip,
  trimStudioClip,
  type EffectPreset,
  type PhotoAdjustments,
  type StudioClip,
  type StudioTextOverlay,
} from '../../utils/creativeStudioLogic';
import { soundEngine } from '../../utils/soundEngine';

interface CreativeVideoStudioProps {
  clips: StudioClip[];
  selectedClipId: string;
  onSelectClipId: (id: string) => void;
  onChangeClips: (next: StudioClip[], pushHistory?: boolean) => void;
  textOverlays: StudioTextOverlay[];
  onChangeTextOverlays: (next: StudioTextOverlay[]) => void;
  adjustments: PhotoAdjustments;
  onChangeAdjustments: (next: PhotoAdjustments) => void;
  activePreset: EffectPreset;
  effectIntensity: number;
  selectedAudioTitle: string | null;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onToast: (msg: string) => void;
}

const SPEED_OPTIONS = [0.25, 0.5, 1, 1.5, 2, 4];
const TRANSITIONS: StudioClip['transition'][] = ['none', 'fade', 'zoom', 'flash', 'blur', 'cinematic'];
const FONT_MAP: Record<StudioTextOverlay['font'], string> = {
  sans: 'font-sans',
  display: 'font-display',
  serif: 'font-serif',
  mono: 'font-mono',
};
const STICKERS = ['GENVAR', 'HD', 'NEW', 'LIVE', 'ID', 'PRO'];

export const CreativeVideoStudio: React.FC<CreativeVideoStudioProps> = ({
  clips,
  selectedClipId,
  onSelectClipId,
  onChangeClips,
  textOverlays,
  onChangeTextOverlays,
  adjustments,
  onChangeAdjustments,
  activePreset,
  effectIntensity,
  selectedAudioTitle,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onToast,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playheadSec, setPlayheadSec] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [aspectRatio, setAspectRatio] = useState<'9:16' | '1:1' | '16:9'>('9:16');
  const [subPanel, setSubPanel] = useState<'timeline' | 'color' | 'text' | 'audio'>('timeline');
  const [newText, setNewText] = useState('GENVAR CREATIVE');
  const [newTextColor, setNewTextColor] = useState('#ffffff');
  const [newTextBg, setNewTextBg] = useState('rgba(7,17,31,0.68)');
  const [newTextFont, setNewTextFont] = useState<StudioTextOverlay['font']>('display');
  const [newTextAnim, setNewTextAnim] = useState<StudioTextOverlay['animation']>('pop');
  const [newTextSize, setNewTextSize] = useState(22);

  const totalDuration = useMemo(() => getTotalTimelineDuration(clips), [clips]);
  const selectedClip = useMemo(
    () => clips.find((c) => c.id === selectedClipId) || clips[0],
    [clips, selectedClipId]
  );

  const cssFilter = useMemo(
    () => buildCssFilter(adjustments, activePreset.cssFilter, effectIntensity),
    [adjustments, activePreset, effectIntensity]
  );

  // Advance playhead smoothly when playing
  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setPlayheadSec((prev) => {
        const next = prev + 0.1;
        if (next >= totalDuration) {
          setIsPlaying(false);
          return 0;
        }
        return Number(next.toFixed(2));
      });
    }, 100);
    return () => window.clearInterval(id);
  }, [isPlaying, totalDuration]);

  // Sync HTML5 video preview when active clip is real video
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !selectedClip || selectedClip.mediaType !== 'video') return;
    vid.playbackRate = Math.max(0.25, Math.min(4, selectedClip.speed || 1));
    vid.volume = selectedClip.muted ? 0 : Math.max(0, Math.min(1, selectedClip.volume / 100));
    if (isPlaying) {
      vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  }, [isPlaying, selectedClip]);

  const handleImportMedia = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const isVideo = file.type.startsWith('video/');
    if (isVideo) {
      const probe = document.createElement('video');
      probe.preload = 'metadata';
      probe.src = url;
      probe.onloadedmetadata = () => {
        const dur = Number.isFinite(probe.duration) && probe.duration > 0 ? Math.min(180, probe.duration) : 8;
        const nextClip: StudioClip = {
          id: `clip-${Date.now().toString(36)}`,
          label: file.name.replace(/\.[^.]+$/, '').slice(0, 18) || 'Video Galeri',
          sourceUrl: url,
          mediaType: 'video',
          sourceDurationSec: Number(dur.toFixed(2)),
          trimStartSec: 0,
          trimEndSec: Number(dur.toFixed(2)),
          speed: 1,
          volume: 90,
          muted: false,
          transition: 'fade',
          gradient: ['#064e3b', '#1e3a8a', '#07111f'],
        };
        onChangeClips([...clips, nextClip], true);
        onSelectClipId(nextClip.id);
        onToast(`Video "${nextClip.label}" (${formatTimeMMSS(dur)}) ditambahkan ke timeline.`);
      };
      probe.onerror = () => {
        const fallbackClip: StudioClip = {
          id: `clip-${Date.now().toString(36)}`,
          label: file.name.slice(0, 18) || 'Video Galeri',
          sourceUrl: url,
          mediaType: 'video',
          sourceDurationSec: 8,
          trimStartSec: 0,
          trimEndSec: 8,
          speed: 1,
          volume: 90,
          muted: false,
          transition: 'none',
          gradient: ['#064e3b', '#1e3a8a', '#07111f'],
        };
        onChangeClips([...clips, fallbackClip], true);
        onSelectClipId(fallbackClip.id);
        onToast('Video ditambahkan (metadata durasi fallback 00:08).');
      };
    } else {
      const nextClip: StudioClip = {
        id: `clip-${Date.now().toString(36)}`,
        label: file.name.replace(/\.[^.]+$/, '').slice(0, 18) || 'Foto Galeri',
        sourceUrl: url,
        mediaType: 'image',
        sourceDurationSec: 5,
        trimStartSec: 0,
        trimEndSec: 5,
        speed: 1,
        volume: 0,
        muted: true,
        transition: 'zoom',
        gradient: ['#0f766e', '#1d4ed8', '#07111f'],
      };
      onChangeClips([...clips, nextClip], true);
      onSelectClipId(nextClip.id);
      onToast(`Foto "${nextClip.label}" ditambahkan sebagai klip 5 detik.`);
    }
    e.target.value = '';
  };

  const handleSplit = () => {
    if (!selectedClip) return;
    soundEngine.playClick();
    const rawDur = selectedClip.trimEndSec - selectedClip.trimStartSec;
    if (rawDur < 1) {
      onToast('Klip terlalu pendek untuk dipotong (min 1 detik).');
      return;
    }
    const splitAt = Number((rawDur / 2).toFixed(2));
    const next = splitStudioClip(clips, selectedClip.id, splitAt);
    onChangeClips(next, true);
    onToast(`Klip "${selectedClip.label}" dipotong menjadi 2 bagian.`);
  };

  const handleDuplicate = () => {
    if (!selectedClip) return;
    soundEngine.playClick();
    const dup: StudioClip = {
      ...selectedClip,
      id: `${selectedClip.id}-d-${Date.now().toString(36)}`,
      label: `${selectedClip.label} Copy`,
    };
    const idx = clips.findIndex((c) => c.id === selectedClip.id);
    const next = [...clips];
    next.splice(idx + 1, 0, dup);
    onChangeClips(next, true);
    onSelectClipId(dup.id);
    onToast('Klip diduplikasi di timeline.');
  };

  const handleDelete = () => {
    if (!selectedClip || clips.length <= 1) {
      onToast('Minimal harus ada 1 klip di timeline.');
      return;
    }
    soundEngine.playClick();
    const next = clips.filter((c) => c.id !== selectedClip.id);
    onChangeClips(next, true);
    onSelectClipId(next[0].id);
    onToast('Klip dihapus dari timeline.');
  };

  const handleAddText = (overrideText?: string) => {
    const label = (overrideText ?? newText).trim();
    if (!label) return;
    soundEngine.playClick();
    const item: StudioTextOverlay = {
      id: `txt-${Date.now().toString(36)}`,
      text: label,
      font: newTextFont,
      size: newTextSize,
      color: newTextColor,
      bgColor: newTextBg,
      xPct: 50,
      yPct: 45 + (textOverlays.length % 3) * 14,
      animation: newTextAnim,
      startSec: 0,
      endSec: Math.max(3, totalDuration),
    };
    onChangeTextOverlays([...textOverlays, item]);
    onToast(`Overlay "${label}" ditambahkan.`);
  };

  const aspectClass =
    aspectRatio === '9:16'
      ? 'aspect-[9/16] max-w-[205px] max-h-[364px]'
      : aspectRatio === '1:1'
      ? 'aspect-square max-w-[300px] max-h-[300px]'
      : 'aspect-video max-w-[460px] max-h-[260px]';

  return (
    <div className="space-y-3">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#0b192d] px-3 py-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-emerald-600 px-3 text-xs font-extrabold text-white hover:bg-emerald-500 active:scale-95 transition"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Impor Media</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*,image/*"
            onChange={handleImportMedia}
            className="hidden"
          />
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            aria-label="Undo perubahan video"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white disabled:opacity-35 hover:bg-white/10"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            aria-label="Redo perubahan video"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white disabled:opacity-35 hover:bg-white/10"
          >
            <Redo2 className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {(['9:16', '1:1', '16:9'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setAspectRatio(r)}
              className={`rounded-lg px-2 py-1 text-[10px] font-bold transition ${
                aspectRatio === r
                  ? 'bg-sky-600 text-white'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div className="relative flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#050c17] p-3">
        <div
          className={`relative w-full ${aspectClass} overflow-hidden rounded-xl border border-white/15 bg-black shadow-2xl transition-all`}
        >
          <div
            className="h-full w-full flex items-center justify-center transition-transform duration-200"
            style={{
              filter: cssFilter,
              transform: `rotate(${rotation}deg) scaleX(${flipped ? -1 : 1})`,
              background: selectedClip
                ? `linear-gradient(135deg, ${selectedClip.gradient[0]}, ${selectedClip.gradient[1]}, ${selectedClip.gradient[2]})`
                : undefined,
            }}
          >
            {selectedClip?.mediaType === 'video' && selectedClip.sourceUrl ? (
              <video
                ref={videoRef}
                src={selectedClip.sourceUrl}
                playsInline
                loop
                className="h-full w-full object-cover"
              />
            ) : selectedClip?.mediaType === 'image' && selectedClip.sourceUrl ? (
              <img
                src={selectedClip.sourceUrl}
                alt={selectedClip.label}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="px-4 text-center space-y-1.5">
                <Film className="mx-auto h-9 w-9 text-emerald-300" />
                <p className="font-display text-sm font-black text-white">
                  {selectedClip?.label || 'Klip Template GENVAR'}
                </p>
                <p className="text-[11px] text-emerald-100/80">
                  Ketuk &ldquo;Impor Media&rdquo; untuk memuat video/foto asli dari perangkat
                </p>
              </div>
            )}
          </div>

          {/* Preset subtle overlay */}
          {activePreset.overlayClass && (
            <div className={`pointer-events-none absolute inset-0 ${activePreset.overlayClass}`} />
          )}

          {/* Watermark */}
          <div className="pointer-events-none absolute top-2.5 right-2.5 rounded-full bg-black/50 px-2 py-0.5 text-[9px] font-black tracking-wider text-emerald-300 border border-emerald-400/30">
            GENVAR
          </div>

          {/* Text & Sticker Overlays */}
          {textOverlays.map((ov) => (
            <div
              key={ov.id}
              className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-lg px-2.5 py-1 font-extrabold shadow-lg ${FONT_MAP[ov.font]} ${
                ov.animation === 'pop' && isPlaying ? 'animate-pulse' : ''
              }`}
              style={{
                left: `${ov.xPct}%`,
                top: `${ov.yPct}%`,
                fontSize: `${Math.max(12, Math.round(ov.size * 0.7))}px`,
                color: ov.color,
                backgroundColor: ov.bgColor,
              }}
            >
              {ov.text}
            </div>
          ))}
        </div>

        {/* Transport Bar */}
        <div className="mt-3 flex w-full max-w-md items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setIsPlaying((v) => !v);
              }}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 text-white hover:bg-emerald-500 active:scale-95 transition"
              aria-label={isPlaying ? 'Jeda pratinjau' : 'Putar pratinjau'}
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
            </button>
            <span className="font-mono text-[11px] font-bold text-emerald-300 tabular-nums">
              {formatTimeMMSS(playheadSec)} / {formatTimeMMSS(totalDuration)}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setRotation((r) => (r - 90 + 360) % 360)}
              aria-label="Putar kiri 90 derajat"
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 text-slate-200 hover:bg-white/10"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setRotation((r) => (r + 90) % 360)}
              aria-label="Putar kanan 90 derajat"
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 text-slate-200 hover:bg-white/10"
            >
              <RotateCw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              aria-label="Balik horizontal"
              className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                flipped ? 'bg-sky-600 text-white' : 'bg-white/5 text-slate-200 hover:bg-white/10'
              }`}
            >
              <FlipHorizontal2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Multi-Track Visual Timeline */}
      <div className="rounded-2xl border border-white/10 bg-[#0b192d] p-3 space-y-2">
        <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
          <span>Timeline Multi-Track ({clips.length} Klip)</span>
          <span>Efek: {activePreset.name}</span>
        </div>

        {/* Video Track */}
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {clips.map((c) => {
            const active = c.id === selectedClip?.id;
            const dur = getClipEffectiveDuration(c);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelectClipId(c.id)}
                className={`shrink-0 rounded-xl border px-3 py-2 text-left transition min-w-[105px] ${
                  active
                    ? 'border-emerald-400 bg-emerald-500/20 text-white shadow-[0_0_12px_rgba(16,185,129,0.28)]'
                    : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                <p className="truncate text-[11px] font-extrabold">{c.label}</p>
                <p className="text-[10px] text-emerald-300/90 tabular-nums">
                  {dur}s • {c.speed}x • {c.transition}
                </p>
              </button>
            );
          })}
        </div>

        {/* Text Track */}
        <div className="flex items-center gap-1.5 rounded-lg bg-sky-950/50 border border-sky-500/25 px-2.5 py-1.5 text-[10px] text-sky-200 overflow-x-auto">
          <Type className="h-3.5 w-3.5 shrink-0 text-sky-400" />
          <span className="shrink-0 font-bold">Track Teks:</span>
          {textOverlays.length === 0 ? (
            <span className="text-slate-400">Belum ada subtitle/teks</span>
          ) : (
            textOverlays.map((ov) => (
              <span
                key={ov.id}
                className="shrink-0 rounded bg-sky-600/40 px-2 py-0.5 text-[10px] font-bold text-white"
              >
                {ov.text}
              </span>
            ))
          )}
        </div>

        {/* Audio Track */}
        <div className="flex items-center gap-1.5 rounded-lg bg-rose-950/40 border border-rose-500/25 px-2.5 py-1.5 text-[10px] text-rose-200">
          <Volume2 className="h-3.5 w-3.5 shrink-0 text-rose-400" />
          <span className="font-bold">Track Audio:</span>
          <span className="truncate">{selectedAudioTitle || 'Audio asli klip (belum ditambah musik)'}</span>
        </div>
      </div>

      {/* Sub-panel Switcher */}
      <div className="grid grid-cols-4 gap-1.5 rounded-2xl border border-white/10 bg-[#0b192d] p-1.5">
        {[
          { id: 'timeline', label: 'Potong & Speed', icon: Scissors },
          { id: 'color', label: 'Warna', icon: SlidersHorizontal },
          { id: 'text', label: 'Teks & Stiker', icon: Type },
          { id: 'audio', label: 'Audio Klip', icon: Volume2 },
        ].map((item) => {
          const Icon = item.icon;
          const active = subPanel === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSubPanel(item.id as typeof subPanel)}
              className={`flex min-h-[40px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[10px] font-bold transition ${
                active
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-300 hover:bg-white/5'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Sub-Panel */}
      {subPanel === 'timeline' && selectedClip && (
        <div className="rounded-2xl border border-white/10 bg-[#0b192d] p-3.5 space-y-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleSplit}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-emerald-600/20 border border-emerald-400/40 px-3 text-xs font-bold text-emerald-200 hover:bg-emerald-600/30"
            >
              <Scissors className="h-3.5 w-3.5" />
              Split
            </button>
            <button
              type="button"
              onClick={handleDuplicate}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-white/5 border border-white/10 px-3 text-xs font-bold text-slate-200 hover:bg-white/10"
            >
              <Copy className="h-3.5 w-3.5" />
              Duplikasi
            </button>
            <button
              type="button"
              onClick={() => onChangeClips(moveStudioClip(clips, selectedClip.id, -1), true)}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/5 border border-white/10 text-slate-200 hover:bg-white/10"
              aria-label="Geser klip ke kiri"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onChangeClips(moveStudioClip(clips, selectedClip.id, 1), true)}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/5 border border-white/10 text-slate-200 hover:bg-white/10"
              aria-label="Geser klip ke kanan"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-rose-600/20 border border-rose-500/40 px-3 text-xs font-bold text-rose-200 hover:bg-rose-600/30"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Hapus
            </button>
          </div>

          {/* Trim sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <div className="flex justify-between text-slate-300">
                <span>Trim Mulai</span>
                <span className="font-mono text-emerald-300">{selectedClip.trimStartSec}s</span>
              </div>
              <input
                type="range"
                min={0}
                max={Math.max(0.5, selectedClip.sourceDurationSec - 0.5)}
                step={0.1}
                value={selectedClip.trimStartSec}
                onChange={(e) =>
                  onChangeClips(
                    trimStudioClip(clips, selectedClip.id, Number(e.target.value), selectedClip.trimEndSec),
                    false
                  )
                }
                className="w-full accent-emerald-500"
              />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between text-slate-300">
                <span>Trim Akhir</span>
                <span className="font-mono text-emerald-300">{selectedClip.trimEndSec}s</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={selectedClip.sourceDurationSec}
                step={0.1}
                value={selectedClip.trimEndSec}
                onChange={(e) =>
                  onChangeClips(
                    trimStudioClip(clips, selectedClip.id, selectedClip.trimStartSec, Number(e.target.value)),
                    false
                  )
                }
                className="w-full accent-emerald-500"
              />
            </label>
          </div>

          {/* Speed selector */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-bold text-slate-300">Kecepatan Pemutaran</p>
            <div className="flex flex-wrap gap-1.5">
              {SPEED_OPTIONS.map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() =>
                    onChangeClips(
                      clips.map((c) => (c.id === selectedClip.id ? { ...c, speed: spd } : c)),
                      true
                    )
                  }
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                    selectedClip.speed === spd
                      ? 'bg-sky-600 text-white'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>

          {/* Transition selector */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-bold text-slate-300">Transisi Antar Klip</p>
            <div className="flex flex-wrap gap-1.5">
              {TRANSITIONS.map((tr) => (
                <button
                  key={tr}
                  type="button"
                  onClick={() =>
                    onChangeClips(
                      clips.map((c) => (c.id === selectedClip.id ? { ...c, transition: tr } : c)),
                      true
                    )
                  }
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold capitalize transition ${
                    selectedClip.transition === tr
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {tr}
                </button>
              ))}
            </div>
          </div>

          {/* Honest Reverse Video Notice */}
          <div className="flex items-start gap-2 rounded-xl border border-amber-400/25 bg-amber-500/10 p-2.5 text-[11px] text-amber-200">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-300" />
            <span>
              <strong>Reverse Video:</strong> Pembalikan frame penuh membutuhkan decoder Media3 Transformer / FFmpeg pada build Android Native (belum tersedia aman di peramban mobile agar RAM Redmi A5 tetap ringan).
            </span>
          </div>
        </div>
      )}

      {subPanel === 'color' && (
        <div className="rounded-2xl border border-white/10 bg-[#0b192d] p-3.5 space-y-2.5 text-xs">
          {[
            { key: 'brightness', label: 'Brightness', min: 40, max: 180 },
            { key: 'contrast', label: 'Contrast', min: 40, max: 180 },
            { key: 'saturation', label: 'Saturation', min: 0, max: 200 },
            { key: 'exposure', label: 'Exposure', min: -40, max: 40 },
            { key: 'sharpness', label: 'Sharpness', min: 0, max: 100 },
          ].map((s) => (
            <label key={s.key} className="block space-y-1">
              <div className="flex justify-between text-slate-300">
                <span>{s.label}</span>
                <span className="font-mono text-emerald-300">
                  {adjustments[s.key as keyof PhotoAdjustments]}
                </span>
              </div>
              <input
                type="range"
                min={s.min}
                max={s.max}
                value={adjustments[s.key as keyof PhotoAdjustments]}
                onChange={(e) =>
                  onChangeAdjustments({
                    ...adjustments,
                    [s.key]: Number(e.target.value),
                  })
                }
                className="w-full accent-emerald-500"
              />
            </label>
          ))}
        </div>
      )}

      {subPanel === 'text' && (
        <div className="rounded-2xl border border-white/10 bg-[#0b192d] p-3.5 space-y-3 text-xs">
          <div className="flex gap-2">
            <input
              type="text"
              value={newText}
              onChange={(e) => setNewText(e.target.value)}
              placeholder="Ketik teks atau subtitle..."
              className="flex-1 rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white placeholder:text-slate-400"
            />
            <button
              type="button"
              onClick={() => handleAddText()}
              className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-sky-600 px-3 font-extrabold text-white hover:bg-sky-500"
            >
              <Plus className="h-4 w-4" />
              Tambah
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(['sans', 'display', 'serif', 'mono'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setNewTextFont(f)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase ${
                  newTextFont === f ? 'bg-emerald-600 text-white' : 'bg-white/5 text-slate-300'
                }`}
              >
                {f}
              </button>
            ))}
            <select
              value={newTextAnim}
              onChange={(e) => setNewTextAnim(e.target.value as StudioTextOverlay['animation'])}
              className="rounded-lg border border-white/15 bg-black/40 px-2 py-1 text-[11px] text-white"
            >
              <option value="none">Tanpa Animasi</option>
              <option value="fade">Fade</option>
              <option value="pop">Pop</option>
              <option value="slide">Slide</option>
            </select>
            <input
              type="color"
              value={newTextColor}
              onChange={(e) => setNewTextColor(e.target.value)}
              aria-label="Warna teks"
              className="h-7 w-9 rounded cursor-pointer bg-transparent"
            />
            <input
              type="color"
              value={newTextBg.startsWith('#') ? newTextBg : '#07111f'}
              onChange={(e) => setNewTextBg(e.target.value)}
              aria-label="Warna latar teks"
              className="h-7 w-9 rounded cursor-pointer bg-transparent"
            />
          </div>
          <label className="block space-y-1">
            <div className="flex justify-between text-slate-300">
              <span>Ukuran Huruf</span>
              <span className="font-mono text-emerald-300">{newTextSize}px</span>
            </div>
            <input
              type="range"
              min={14}
              max={48}
              value={newTextSize}
              onChange={(e) => setNewTextSize(Number(e.target.value))}
              className="w-full accent-sky-500"
            />
          </label>
          <div className="flex flex-wrap gap-1.5 items-center">
            <span className="text-[10px] font-bold text-slate-400">Stiker Cepat:</span>
            {STICKERS.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => handleAddText(st)}
                className="rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-black text-emerald-200 hover:bg-emerald-500/25"
              >
                <Sparkles className="inline h-3 w-3 mr-1" />
                {st}
              </button>
            ))}
          </div>
          {textOverlays.length > 0 && (
            <div className="space-y-1.5 pt-1 border-t border-white/10">
              {textOverlays.map((ov) => (
                <div
                  key={ov.id}
                  className="flex items-center justify-between rounded-lg bg-white/5 px-2.5 py-1.5"
                >
                  <span className="truncate font-bold text-white">{ov.text}</span>
                  <button
                    type="button"
                    onClick={() => onChangeTextOverlays(textOverlays.filter((t) => t.id !== ov.id))}
                    className="text-rose-300 hover:text-rose-200 text-[11px] font-bold"
                  >
                    Hapus
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {subPanel === 'audio' && selectedClip && (
        <div className="rounded-2xl border border-white/10 bg-[#0b192d] p-3.5 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-white">Audio Asli Klip: {selectedClip.label}</span>
            <button
              type="button"
              onClick={() =>
                onChangeClips(
                  clips.map((c) => (c.id === selectedClip.id ? { ...c, muted: !c.muted } : c)),
                  true
                )
              }
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-bold ${
                selectedClip.muted ? 'bg-rose-600 text-white' : 'bg-emerald-600 text-white'
              }`}
            >
              {selectedClip.muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              {selectedClip.muted ? 'Bisukan Aktif' : 'Suara Aktif'}
            </button>
          </div>
          <label className="block space-y-1">
            <div className="flex justify-between text-slate-300">
              <span>Volume Klip</span>
              <span className="font-mono text-emerald-300">{selectedClip.volume}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              disabled={selectedClip.muted}
              value={selectedClip.volume}
              onChange={(e) =>
                onChangeClips(
                  clips.map((c) =>
                    c.id === selectedClip.id ? { ...c, volume: Number(e.target.value) } : c
                  ),
                  false
                )
              }
              className="w-full accent-emerald-500 disabled:opacity-40"
            />
          </label>
        </div>
      )}
    </div>
  );
};
