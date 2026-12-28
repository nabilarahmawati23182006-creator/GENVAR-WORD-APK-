export interface PhotoAdjustments {
  brightness: number; // 0..200 (100 normal)
  contrast: number; // 0..200 (100 normal)
  saturation: number; // 0..200 (100 normal)
  exposure: number; // -50..50 (0 normal)
  highlights: number; // -50..50 (0 normal)
  shadows: number; // -50..50 (0 normal)
  temperature: number; // -50..50 (warm+/cool-)
  tint: number; // -50..50
  sharpness: number; // 0..100 (0 normal)
  blur: number; // 0..20 px
  vignette: number; // 0..100
  opacity: number; // 10..100
}

export const DEFAULT_PHOTO_ADJUSTMENTS: PhotoAdjustments = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  exposure: 0,
  highlights: 0,
  shadows: 0,
  temperature: 0,
  tint: 0,
  sharpness: 0,
  blur: 0,
  vignette: 0,
  opacity: 100,
};

export interface StudioClip {
  id: string;
  label: string;
  sourceUrl?: string;
  mediaType: 'video' | 'image' | 'template';
  sourceDurationSec: number;
  trimStartSec: number;
  trimEndSec: number;
  speed: number; // 0.25 .. 4
  volume: number; // 0 .. 100
  muted: boolean;
  transition: 'none' | 'fade' | 'zoom' | 'flash' | 'blur' | 'cinematic';
  gradient: [string, string, string];
}

export interface StudioTextOverlay {
  id: string;
  text: string;
  font: 'sans' | 'display' | 'serif' | 'mono';
  size: number; // 14..64
  color: string;
  bgColor: string;
  xPct: number; // 0..100
  yPct: number; // 0..100
  animation: 'none' | 'fade' | 'pop' | 'slide';
  startSec: number;
  endSec: number;
}

export interface LicensedAudioTrack {
  id: string;
  title: string;
  artist: string;
  durationSec: number;
  bpm: number;
  licenseType: 'bebas_royalti_genvar' | 'lisensi_cc0' | 'audio_perangkat';
  licenseLabel: string;
  accentColor: string;
  audioUrl?: string;
  isLocalUpload?: boolean;
}

export const LICENSED_STUDIO_AUDIO: LicensedAudioTrack[] = [
  {
    id: 'ga-01',
    title: 'Emerald Horizon (Original Loop)',
    artist: 'GENVAR Sound Lab',
    durationSec: 30,
    bpm: 112,
    licenseType: 'bebas_royalti_genvar',
    licenseLabel: 'Bebas Royalti Resmi GENVAR',
    accentColor: '#059669',
  },
  {
    id: 'ga-02',
    title: 'Nusantara Ambient Pulse',
    artist: 'GENVAR Sound Lab',
    durationSec: 45,
    bpm: 96,
    licenseType: 'bebas_royalti_genvar',
    licenseLabel: 'Bebas Royalti Resmi GENVAR',
    accentColor: '#1d4ed8',
  },
  {
    id: 'ga-03',
    title: 'Midnight Beat Drop (Instrumental)',
    artist: 'Creative Commons CC0 Archive',
    durationSec: 28,
    bpm: 124,
    licenseType: 'lisensi_cc0',
    licenseLabel: 'CC0 Domain Publik',
    accentColor: '#e11d48',
  },
  {
    id: 'ga-04',
    title: 'Pagi Cerah Acoustic',
    artist: 'Creative Commons CC0 Archive',
    durationSec: 35,
    bpm: 102,
    licenseType: 'lisensi_cc0',
    licenseLabel: 'CC0 Domain Publik',
    accentColor: '#0f766e',
  },
];

export interface EffectPreset {
  id: string;
  group: 'beauty' | 'color' | 'visual' | 'ar' | 'background' | 'video' | 'visualizer';
  name: string;
  cssFilter: string;
  overlayClass?: string;
  supportedInBrowser: boolean;
  supportNote?: string;
}

export const STUDIO_EFFECTS_PRESETS: EffectPreset[] = [
  // Beauty
  { id: 'bt-none', group: 'beauty', name: 'Normal', cssFilter: 'none', supportedInBrowser: true },
  { id: 'bt-natural', group: 'beauty', name: 'Natural Beauty', cssFilter: 'brightness(1.06) contrast(0.97) saturate(1.06) blur(0.35px)', supportedInBrowser: true },
  { id: 'bt-smooth', group: 'beauty', name: 'Skin Smoothing', cssFilter: 'brightness(1.08) contrast(0.94) blur(0.65px)', supportedInBrowser: true },
  { id: 'bt-glow', group: 'beauty', name: 'Soft Retouch', cssFilter: 'brightness(1.1) saturate(1.08) contrast(0.98)', supportedInBrowser: true },
  { id: 'bt-makeup', group: 'beauty', name: 'Warm Makeup', cssFilter: 'brightness(1.05) saturate(1.18) sepia(0.08)', supportedInBrowser: true },
  // Color Filters
  { id: 'cl-cine', group: 'color', name: 'Cinematic', cssFilter: 'contrast(1.18) saturate(0.88) brightness(0.96) sepia(0.12)', supportedInBrowser: true },
  { id: 'cl-vintage', group: 'color', name: 'Vintage', cssFilter: 'sepia(0.38) contrast(1.05) brightness(0.96) saturate(0.85)', supportedInBrowser: true },
  { id: 'cl-retro', group: 'color', name: 'Retro', cssFilter: 'sepia(0.28) hue-rotate(-10deg) contrast(1.12) saturate(1.15)', supportedInBrowser: true },
  { id: 'cl-warm', group: 'color', name: 'Warm', cssFilter: 'sepia(0.2) saturate(1.22) brightness(1.03)', supportedInBrowser: true },
  { id: 'cl-cool', group: 'color', name: 'Cool', cssFilter: 'hue-rotate(15deg) saturate(1.06) brightness(1.02) contrast(1.05)', supportedInBrowser: true },
  { id: 'cl-bw', group: 'color', name: 'Black & White', cssFilter: 'grayscale(1) contrast(1.2)', supportedInBrowser: true },
  { id: 'cl-film', group: 'color', name: 'Film', cssFilter: 'contrast(1.12) brightness(0.95) saturate(0.92) sepia(0.15)', supportedInBrowser: true },
  { id: 'cl-hdr', group: 'color', name: 'HDR', cssFilter: 'contrast(1.26) saturate(1.3) brightness(1.04)', supportedInBrowser: true },
  { id: 'cl-portrait', group: 'color', name: 'Portrait', cssFilter: 'brightness(1.06) contrast(1.04) saturate(1.1)', supportedInBrowser: true },
  { id: 'cl-landscape', group: 'color', name: 'Landscape', cssFilter: 'contrast(1.14) saturate(1.28) brightness(1.03)', supportedInBrowser: true },
  // Visual
  { id: 'vs-glow', group: 'visual', name: 'Glow', cssFilter: 'brightness(1.15) contrast(1.05) saturate(1.18)', overlayClass: 'ring-inset ring-4 ring-emerald-300/35', supportedInBrowser: true },
  { id: 'vs-neon', group: 'visual', name: 'Neon Emerald', cssFilter: 'contrast(1.25) saturate(1.55) hue-rotate(-8deg)', overlayClass: 'shadow-[inset_0_0_48px_rgba(16,185,129,0.5)]', supportedInBrowser: true },
  { id: 'vs-sparkle', group: 'visual', name: 'Sparkle', cssFilter: 'brightness(1.12) contrast(1.08) saturate(1.16)', supportedInBrowser: true },
  { id: 'vs-glitch', group: 'visual', name: 'Glitch RGB', cssFilter: 'contrast(1.35) saturate(1.4) hue-rotate(25deg)', supportedInBrowser: true },
  { id: 'vs-flare', group: 'visual', name: 'Light Leak', cssFilter: 'brightness(1.1) sepia(0.18) saturate(1.25)', overlayClass: 'shadow-[inset_50px_-30px_70px_rgba(244,63,94,0.38)]', supportedInBrowser: true },
  { id: 'vs-motion', group: 'visual', name: 'Motion Blur', cssFilter: 'blur(1.8px) brightness(1.05) contrast(1.1)', supportedInBrowser: true },
  // AR / Face (Honest support flags!)
  { id: 'ar-sticker', group: 'ar', name: 'Face Tracking AR', cssFilter: 'none', supportedInBrowser: false, supportNote: 'Membutuhkan ML Kit / ARCore pada build Android Native.' },
  { id: 'ar-makeup', group: 'ar', name: 'Auto Makeup Mesh', cssFilter: 'none', supportedInBrowser: false, supportNote: 'Membutuhkan model deteksi wajah 3D (build Android Native).' },
  // Background
  { id: 'bg-blur', group: 'background', name: 'Depth Blur Sim', cssFilter: 'blur(0.4px) contrast(1.06)', supportedInBrowser: true, supportNote: 'Simulasi blur halus. Segmentasi tubuh akurat memerlukan ML Kit Selfie Segmentation (Android Native).' },
  { id: 'bg-chroma', group: 'background', name: 'Green Screen / Chroma', cssFilter: 'none', supportedInBrowser: false, supportNote: 'Membutuhkan shader Media3 Effects / GL pada Android Native.' },
  // Video
  { id: 'vd-slow', group: 'video', name: 'Slow Motion', cssFilter: 'contrast(1.06)', supportedInBrowser: true },
  { id: 'vd-zoom', group: 'video', name: 'Zoom Pulse', cssFilter: 'contrast(1.08)', supportedInBrowser: true },
  { id: 'vd-shake', group: 'video', name: 'Dynamic Shake', cssFilter: 'contrast(1.1)', supportedInBrowser: true },
  { id: 'vd-flash', group: 'video', name: 'Flash Beat', cssFilter: 'brightness(1.18)', supportedInBrowser: true },
  // Visualizer
  { id: 'vz-wave', group: 'visualizer', name: 'Audio Waveform', cssFilter: 'none', supportedInBrowser: true },
  { id: 'vz-spec', group: 'visualizer', name: 'Spectrum Bars', cssFilter: 'none', supportedInBrowser: true },
];

export interface DeviceStudioCapabilities {
  hasCameraApi: boolean;
  hasMediaRecorder: boolean;
  supportedVideoMime: string | null;
  hasWebAudio: boolean;
  hasWebShare: boolean;
  maxExportResolution: '480p' | '720p' | '1080p' | '4k';
  supports4kGuaranteed: boolean;
}

export function detectStudioCapabilities(): DeviceStudioCapabilities {
  if (typeof window === 'undefined') {
    return {
      hasCameraApi: false,
      hasMediaRecorder: false,
      supportedVideoMime: null,
      hasWebAudio: false,
      hasWebShare: false,
      maxExportResolution: '1080p',
      supports4kGuaranteed: false,
    };
  }
  const hasCameraApi = Boolean(navigator.mediaDevices?.getUserMedia);
  const hasMediaRecorder = typeof MediaRecorder !== 'undefined';
  const candidates = [
    'video/mp4;codecs=h264',
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
  ];
  let supportedVideoMime: string | null = null;
  if (hasMediaRecorder && typeof MediaRecorder.isTypeSupported === 'function') {
    for (const mime of candidates) {
      if (MediaRecorder.isTypeSupported(mime)) {
        supportedVideoMime = mime;
        break;
      }
    }
  }
  const hasWebAudio = Boolean(
    window.AudioContext || (window as unknown as { webkitAudioContext?: unknown }).webkitAudioContext
  );
  const hasWebShare = typeof navigator.share === 'function';
  const lowSpec =
    (navigator.hardwareConcurrency || 4) <= 4 ||
    ((navigator as unknown as { deviceMemory?: number }).deviceMemory ?? 4) <= 3;

  return {
    hasCameraApi,
    hasMediaRecorder,
    supportedVideoMime,
    hasWebAudio,
    hasWebShare,
    maxExportResolution: lowSpec ? '720p' : '1080p',
    supports4kGuaranteed: false,
  };
}

/**
 * Combines PhotoAdjustments + EffectPreset + intensity (0..100) into a single valid CSS filter string.
 * Safe for both live preview and Canvas 2D ctx.filter export.
 */
export function buildCssFilter(
  adj: PhotoAdjustments,
  presetCss = 'none',
  intensityPct = 100
): string {
  const effectiveBright = Math.max(20, Math.min(240, adj.brightness + adj.exposure * 0.8 + adj.highlights * 0.25 + adj.shadows * 0.25));
  const effectiveContrast = Math.max(30, Math.min(240, adj.contrast + adj.sharpness * 0.35 + adj.highlights * 0.15));
  const effectiveSat = Math.max(0, Math.min(260, adj.saturation + adj.temperature * 0.35));
  const warmSepia = adj.temperature > 0 ? Math.min(45, adj.temperature * 0.7) : 0;
  const hueShift = adj.tint * 0.8 + (adj.temperature < 0 ? adj.temperature * 0.45 : 0);

  const parts: string[] = [
    `brightness(${(effectiveBright / 100).toFixed(2)})`,
    `contrast(${(effectiveContrast / 100).toFixed(2)})`,
    `saturate(${(effectiveSat / 100).toFixed(2)})`,
  ];
  if (warmSepia > 0) parts.push(`sepia(${(warmSepia / 100).toFixed(2)})`);
  if (Math.abs(hueShift) >= 1) parts.push(`hue-rotate(${Math.round(hueShift)}deg)`);
  if (adj.blur > 0) parts.push(`blur(${adj.blur.toFixed(1)}px)`);

  if (presetCss && presetCss !== 'none' && intensityPct > 0) {
    // Include preset filter when active; low intensity scales brightness/sepia gracefully via UI layer blend
    if (intensityPct >= 10) {
      parts.push(presetCss);
    }
  }
  return parts.join(' ');
}

export function getClipEffectiveDuration(clip: StudioClip): number {
  const raw = Math.max(0.2, clip.trimEndSec - clip.trimStartSec);
  const spd = Math.max(0.25, Math.min(4, clip.speed || 1));
  return Number((raw / spd).toFixed(2));
}

export function getTotalTimelineDuration(clips: StudioClip[]): number {
  return Number(clips.reduce((sum, c) => sum + getClipEffectiveDuration(c), 0).toFixed(2));
}

export function splitStudioClip(clips: StudioClip[], clipId: string, splitAtRelativeSec: number): StudioClip[] {
  const idx = clips.findIndex((c) => c.id === clipId);
  if (idx < 0) return clips;
  const target = clips[idx];
  const rawDur = target.trimEndSec - target.trimStartSec;
  if (rawDur < 1 || splitAtRelativeSec <= 0.3 || splitAtRelativeSec >= rawDur - 0.3) {
    return clips;
  }
  const splitPoint = Number((target.trimStartSec + splitAtRelativeSec).toFixed(2));
  const left: StudioClip = {
    ...target,
    trimEndSec: splitPoint,
    label: `${target.label} (1)`,
  };
  const right: StudioClip = {
    ...target,
    id: `${target.id}-b-${Date.now().toString(36)}`,
    trimStartSec: splitPoint,
    label: `${target.label} (2)`,
  };
  const next = [...clips];
  next.splice(idx, 1, left, right);
  return next;
}

export function trimStudioClip(
  clips: StudioClip[],
  clipId: string,
  trimStartSec: number,
  trimEndSec: number
): StudioClip[] {
  return clips.map((c) => {
    if (c.id !== clipId) return c;
    const clampedStart = Math.max(0, Math.min(c.sourceDurationSec - 0.5, trimStartSec));
    const clampedEnd = Math.max(clampedStart + 0.5, Math.min(c.sourceDurationSec, trimEndSec));
    return {
      ...c,
      trimStartSec: Number(clampedStart.toFixed(2)),
      trimEndSec: Number(clampedEnd.toFixed(2)),
    };
  });
}

export function moveStudioClip(clips: StudioClip[], clipId: string, direction: -1 | 1): StudioClip[] {
  const idx = clips.findIndex((c) => c.id === clipId);
  if (idx < 0) return clips;
  const targetIdx = idx + direction;
  if (targetIdx < 0 || targetIdx >= clips.length) return clips;
  const next = [...clips];
  const [item] = next.splice(idx, 1);
  next.splice(targetIdx, 0, item);
  return next;
}

export function getResolutionDimensions(res: '480p' | '720p' | '1080p'): { width: number; height: number; bitrate: number } {
  switch (res) {
    case '480p':
      return { width: 480, height: 854, bitrate: 1_500_000 };
    case '720p':
      return { width: 720, height: 1280, bitrate: 3_500_000 };
    case '1080p':
    default:
      return { width: 1080, height: 1920, bitrate: 6_500_000 };
  }
}

export function formatTimeMMSS(sec: number): string {
  const clamped = Math.max(0, Math.floor(sec));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
