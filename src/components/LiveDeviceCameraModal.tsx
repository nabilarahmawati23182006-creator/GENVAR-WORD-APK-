import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  Check,
  FlipHorizontal2,
  Grid3x3,
  Image as ImageIcon,
  Loader2,
  Radio,
  RotateCcw,
  Sparkles,
  Timer,
  Video,
  X,
  Zap,
  ZapOff,
} from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';
import type { AppLanguage } from '../types';

export type CameraContext =
  | 'studio'
  | 'live'
  | 'shop_search'
  | 'story'
  | 'chat'
  | 'profile'
  | 'cover'
  | 'copilot';

export interface CapturedCameraResult {
  kind: 'photo' | 'video' | 'live';
  dataUrl: string;
  mimeType: string;
  aiText?: string;
  aiQuery?: string;
  aiHashtags?: string;
}

interface LiveDeviceCameraModalProps {
  isOpen: boolean;
  title?: string;
  context?: CameraContext;
  initialMode?: 'photo' | 'video' | 'live';
  initialFacing?: 'user' | 'environment';
  language?: AppLanguage;
  onClose: () => void;
  onCapture: (result: CapturedCameraResult) => void;
  onOpenToast?: (msg: string) => void;
}

const CONTEXT_TITLES: Record<CameraContext, string> = {
  studio: 'Kamera Studio Langsung',
  live: 'Kamera Siaran LIVE',
  shop_search: 'Pencarian Visual Kamera Toko',
  story: 'Kamera Story Langsung',
  chat: 'Kamera Obrolan Langsung',
  profile: 'Kamera Foto Profil',
  cover: 'Kamera Foto Sampul',
  copilot: 'Kamera AI Co-Pilot',
};

const QUICK_FILTERS = [
  { id: 'normal', label: 'Natural', css: 'none' },
  { id: 'cinematic', label: 'Cinematic', css: 'contrast(1.16) saturate(1.12) sepia(0.12)' },
  { id: 'glow', label: 'Glow', css: 'brightness(1.1) contrast(1.05) saturate(1.22)' },
  { id: 'vivid', label: 'Vivid', css: 'contrast(1.2) saturate(1.38)' },
  { id: 'mono', label: 'Mono', css: 'grayscale(1) contrast(1.15)' },
];

export const LiveDeviceCameraModal: React.FC<LiveDeviceCameraModalProps> = ({
  isOpen,
  title,
  context = 'chat',
  initialMode = 'photo',
  initialFacing = context === 'profile' ? 'user' : 'environment',
  language = 'id',
  onClose,
  onCapture,
  onOpenToast,
}) => {
  const [mode, setMode] = useState<'photo' | 'video' | 'live'>(initialMode);
  const [facing, setFacing] = useState<'user' | 'environment'>(initialFacing);
  const [flashOn, setFlashOn] = useState(false);
  const [zoom, setZoom] = useState<1 | 1.5 | 2>(1);
  const [showGrid, setShowGrid] = useState(false);
  const [timerSec, setTimerSec] = useState<0 | 3 | 10>(0);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [filterId, setFilterId] = useState('normal');

  const [streamReady, setStreamReady] = useState(false);
  const [starting, setStarting] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [captured, setCaptured] = useState<CapturedCameraResult | null>(null);

  const [aiBusy, setAiBusy] = useState(false);
  const [aiMessage, setAiMessage] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<number | null>(null);
  const recordIntervalRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activeFilter = QUICK_FILTERS.find((f) => f.id === filterId) || QUICK_FILTERS[0];

  const stopStream = useCallback(() => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    if (recordIntervalRef.current) {
      clearInterval(recordIntervalRef.current);
      recordIntervalRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setStreamReady(false);
    setIsRecording(false);
  }, []);

  const startCamera = useCallback(
    async (targetFacing: 'user' | 'environment', withAudio: boolean) => {
      stopStream();
      setCameraError(null);
      setStarting(true);

      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        setStarting(false);
        setCameraError(
          'Browser ini belum mendukung kamera langsung. Gunakan tombol Kamera HP / Galeri di bawah.'
        );
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: targetFacing },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
          audio: withAudio,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => undefined);
        }
        setStreamReady(true);
      } catch (err: unknown) {
        // Fallback retry without audio if mic blocked
        if (withAudio) {
          try {
            const videoOnly = await navigator.mediaDevices.getUserMedia({
              video: { facingMode: { ideal: targetFacing } },
              audio: false,
            });
            streamRef.current = videoOnly;
            if (videoRef.current) {
              videoRef.current.srcObject = videoOnly;
              await videoRef.current.play().catch(() => undefined);
            }
            setStreamReady(true);
            setStarting(false);
            return;
          } catch {
            // Fall through to error message
          }
        }
        const name = err instanceof DOMException ? err.name : '';
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
          setCameraError('Izin kamera perangkat ditolak. Izinkan akses kamera di browser atau pilih dari Kamera HP.');
        } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
          setCameraError('Sensor kamera tidak ditemukan pada perangkat ini. Gunakan tombol Kamera HP / Galeri.');
        } else {
          setCameraError('Tidak dapat membuka kamera perangkat. Coba ulangi atau gunakan Kamera HP / Galeri.');
        }
      } finally {
        setStarting(false);
      }
    },
    [stopStream]
  );

  useEffect(() => {
    if (!isOpen) {
      stopStream();
      setCaptured(null);
      setAiMessage(null);
      setCountdown(null);
      setRecordSeconds(0);
      return;
    }
    setMode(initialMode);
    setFacing(initialFacing);
    setCaptured(null);
    setAiMessage(null);
    startCamera(initialFacing, initialMode === 'video' || initialMode === 'live');
    return () => {
      stopStream();
    };
  }, [isOpen, initialFacing, initialMode, startCamera, stopStream]);

  // Apply real hardware torch when available
  const toggleTorch = async () => {
    soundEngine.playClick();
    const next = !flashOn;
    setFlashOn(next);
    const track = streamRef.current?.getVideoTracks()[0];
    if (track && 'applyConstraints' in track) {
      try {
        await track.applyConstraints({
          advanced: [{ torch: next } as MediaTrackConstraintSet],
        });
      } catch {
        // Device lacks hardware torch; visual fill light remains active
      }
    }
  };

  // Apply real hardware zoom when available
  const cycleZoom = async () => {
    soundEngine.playClick();
    const next: 1 | 1.5 | 2 = zoom === 1 ? 1.5 : zoom === 1.5 ? 2 : 1;
    setZoom(next);
    const track = streamRef.current?.getVideoTracks()[0];
    if (track && 'applyConstraints' in track) {
      try {
        await track.applyConstraints({
          advanced: [{ zoom: next } as MediaTrackConstraintSet],
        });
      } catch {
        // CSS transform scales smoothly as fallback
      }
    }
  };

  const capturePhotoFrame = (): CapturedCameraResult | null => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return null;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    if (activeFilter.css !== 'none') {
      ctx.filter = activeFilter.css;
    }
    if (facing === 'user') {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    return {
      kind: mode === 'live' ? 'live' : 'photo',
      dataUrl,
      mimeType: 'image/jpeg',
    };
  };

  const runVisionAi = async (imageDataUrl: string) => {
    setAiBusy(true);
    setAiMessage(null);
    const aiMode =
      context === 'shop_search'
        ? 'shop_search'
        : context === 'profile' || context === 'cover'
          ? 'profile_bio'
          : context === 'chat'
            ? 'chat_reply'
            : context === 'story'
              ? 'story'
              : 'caption';

    try {
      const res = await fetch('/api/ai/vision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageDataUrl,
          mode: aiMode,
          language,
        }),
      });
      const data = (await res.json()) as {
        reply?: string;
        caption?: string;
        hashtags?: string;
        query?: string;
        error?: string;
      };
      if (!res.ok) {
        const msg = data.error || 'AI tidak dapat menganalisa foto saat ini.';
        setAiMessage(msg);
        onOpenToast?.(msg);
        return null;
      }
      soundEngine.playCoinChime();
      const summary = data.query
        ? `Produk terdeteksi: ${data.query}`
        : data.caption || data.reply || 'Analisa AI selesai.';
      setAiMessage(summary);
      return data;
    } catch {
      const msg = 'Koneksi ke server AI terputus. Silakan coba lagi.';
      setAiMessage(msg);
      onOpenToast?.(msg);
      return null;
    } finally {
      setAiBusy(false);
    }
  };

  const executeShutter = () => {
    if (!streamReady) {
      fileInputRef.current?.click();
      return;
    }

    if (mode === 'video') {
      if (isRecording) {
        if (recorderRef.current && recorderRef.current.state !== 'inactive') {
          recorderRef.current.stop();
        }
        if (recordIntervalRef.current) clearInterval(recordIntervalRef.current);
        setIsRecording(false);
        return;
      }
      if (!streamRef.current || typeof MediaRecorder === 'undefined') {
        onOpenToast?.('Perekam video tidak didukung browser ini. Mengambil foto sebagai gantinya.');
        const snap = capturePhotoFrame();
        if (snap) setCaptured(snap);
        return;
      }
      chunksRef.current = [];
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp8')
        ? 'video/webm;codecs=vp8'
        : MediaRecorder.isTypeSupported('video/webm')
          ? 'video/webm'
          : 'video/mp4';
      try {
        const recorder = new MediaRecorder(streamRef.current, { mimeType });
        recorder.ondataavailable = (ev) => {
          if (ev.data.size > 0) chunksRef.current.push(ev.data);
        };
        recorder.onstop = () => {
          const blob = new Blob(chunksRef.current, { type: mimeType.split(';')[0] });
          const blobUrl = URL.createObjectURL(blob);
          setCaptured({
            kind: 'video',
            dataUrl: blobUrl,
            mimeType: blob.type || 'video/webm',
          });
        };
        recorderRef.current = recorder;
        recorder.start();
        setRecordSeconds(0);
        setIsRecording(true);
        recordIntervalRef.current = window.setInterval(() => {
          setRecordSeconds((s) => s + 1);
        }, 1000);
      } catch {
        const snap = capturePhotoFrame();
        if (snap) setCaptured(snap);
      }
      return;
    }

    const snap = capturePhotoFrame();
    if (snap) {
      setCaptured(snap);
      if (context === 'shop_search') {
        void runVisionAi(snap.dataUrl).then((res) => {
          if (res) {
            setCaptured((prev) =>
              prev ? { ...prev, aiQuery: res.query, aiText: res.reply } : prev
            );
          }
        });
      }
    }
  };

  const handleShutterClick = () => {
    soundEngine.playClick();
    if (timerSec > 0 && countdown === null && !isRecording && streamReady) {
      setCountdown(timerSec);
      let left = timerSec;
      timerIntervalRef.current = window.setInterval(() => {
        left -= 1;
        if (left <= 0) {
          if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
          timerIntervalRef.current = null;
          setCountdown(null);
          executeShutter();
        } else {
          setCountdown(left);
        }
      }, 1000);
      return;
    }
    executeShutter();
  };

  const handleNativeFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isVid = file.type.startsWith('video/');
    if (isVid) {
      const url = URL.createObjectURL(file);
      setCaptured({ kind: 'video', dataUrl: url, mimeType: file.type });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const snap: CapturedCameraResult = {
          kind: 'photo',
          dataUrl: reader.result,
          mimeType: file.type || 'image/jpeg',
        };
        setCaptured(snap);
        if (context === 'shop_search') {
          void runVisionAi(reader.result).then((res) => {
            if (res) {
              setCaptured((prev) =>
                prev ? { ...prev, aiQuery: res.query, aiText: res.reply } : prev
              );
            }
          });
        }
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  if (!isOpen) return null;

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div
      className="gw-tv-overscan fixed inset-0 z-[90] flex flex-col bg-black text-white overflow-hidden select-none"
      role="dialog"
      aria-modal="true"
      aria-label={title || CONTEXT_TITLES[context]}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,video/*"
        capture={facing === 'user' ? 'user' : 'environment'}
        onChange={handleNativeFilePick}
        className="hidden"
      />

      {/* VIEWPORT */}
      <div className="relative flex-1 min-h-0 overflow-hidden bg-[#02050a]">
        {captured ? (
          captured.kind === 'video' ? (
            <video
              src={captured.dataUrl}
              controls
              autoPlay
              playsInline
              loop
              className="h-full w-full object-contain bg-black"
            />
          ) : (
            <img
              src={captured.dataUrl}
              alt="Hasil kamera"
              className="h-full w-full object-contain bg-black"
            />
          )
        ) : (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="h-full w-full object-cover transition-transform duration-300"
              style={{
                filter: activeFilter.css,
                transform: `scale(${zoom})${facing === 'user' ? ' scaleX(-1)' : ''}`,
              }}
            />

            {starting && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/80">
                <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
                <p className="text-xs font-bold text-emerald-200">
                  Menghubungkan ke kamera perangkat...
                </p>
              </div>
            )}

            {cameraError && !starting && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[#040a10] p-6 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full border border-emerald-400/50 bg-emerald-500/10">
                  <Camera className="h-8 w-8 text-emerald-300" />
                </div>
                <p className="max-w-xs text-sm font-semibold text-white leading-relaxed">
                  {cameraError}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => startCamera(facing, mode === 'video' || mode === 'live')}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-emerald-600 px-5 text-xs font-extrabold text-white hover:bg-emerald-500"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Coba Lagi</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 text-xs font-extrabold text-white hover:bg-white/20"
                  >
                    <ImageIcon className="h-4 w-4" />
                    <span>Kamera HP / Galeri</span>
                  </button>
                </div>
              </div>
            )}

            {showGrid && streamReady && (
              <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3 opacity-35">
                {Array.from({ length: 9 }).map((_, idx) => (
                  <div key={idx} className="border border-white/45" />
                ))}
              </div>
            )}

            {flashOn && facing === 'user' && (
              <div className="pointer-events-none absolute inset-0 ring-[14px] ring-inset ring-white/55 bg-white/[0.08]" />
            )}

            {isRecording && (
              <div className="absolute left-1/2 top-16 -translate-x-1/2 inline-flex items-center gap-2 rounded-full bg-rose-600 px-3.5 py-1 text-xs font-extrabold text-white shadow-lg">
                <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
                <span className="font-mono tabular-nums">{formatTimer(recordSeconds)}</span>
              </div>
            )}

            {countdown !== null && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/45">
                <span className="font-display text-8xl font-black text-white drop-shadow-2xl">
                  {countdown}
                </span>
              </div>
            )}
          </>
        )}

        {/* TOP BAR */}
        <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 bg-gradient-to-b from-black/80 via-black/40 to-transparent px-4 py-3.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              stopStream();
              onClose();
            }}
            aria-label="Tutup kamera"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-md hover:bg-black/80"
          >
            <X className="h-5 w-5" />
          </button>

          <span className="rounded-full border border-emerald-400/50 bg-black/55 px-3.5 py-1 text-xs font-extrabold text-white backdrop-blur-md">
            {title || CONTEXT_TITLES[context]}
          </span>

          <div className="flex items-center gap-1.5">
            {!captured && (
              <>
                <button
                  type="button"
                  onClick={toggleTorch}
                  aria-label="Flash kamera"
                  className={`flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-md ${
                    flashOn ? 'bg-amber-400 text-slate-950' : 'bg-black/55 text-white'
                  }`}
                >
                  {flashOn ? <Zap className="h-4 w-4" /> : <ZapOff className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setShowGrid((v) => !v);
                  }}
                  aria-label="Grid bantu"
                  className={`flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-md ${
                    showGrid ? 'bg-sky-500 text-white' : 'bg-black/55 text-white'
                  }`}
                >
                  <Grid3x3 className="h-4 w-4" />
                </button>
              </>
            )}
          </div>
        </div>

        {/* AI RESULT STRIP */}
        {(aiBusy || aiMessage) && (
          <div className="absolute inset-x-4 bottom-3 rounded-2xl border border-emerald-400/50 bg-black/80 px-4 py-2.5 backdrop-blur-md shadow-xl">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
              {aiBusy ? (
                <Loader2 className="h-4 w-4 animate-spin shrink-0" />
              ) : (
                <Sparkles className="h-4 w-4 shrink-0" />
              )}
              <span className="truncate">
                {aiBusy ? 'GENVAR AI sedang menganalisa gambar kamera...' : aiMessage}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* BOTTOM CONTROLS */}
      <div className="bg-[#05080f] border-t border-white/10 px-4 py-4 space-y-3 shrink-0">
        {captured ? (
          <div className="flex flex-wrap items-center justify-between gap-2.5 max-w-md mx-auto">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setCaptured(null);
                setAiMessage(null);
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 text-xs font-bold text-white hover:bg-white/20"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Ulangi</span>
            </button>

            {captured.kind !== 'video' && (
              <button
                type="button"
                disabled={aiBusy}
                onClick={() => {
                  void runVisionAi(captured.dataUrl).then((res) => {
                    if (res) {
                      setCaptured((prev) =>
                        prev
                          ? {
                              ...prev,
                              aiQuery: res.query,
                              aiText: res.caption || res.reply,
                              aiHashtags: res.hashtags,
                            }
                          : prev
                      );
                    }
                  });
                }}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-sky-400/60 bg-sky-500/20 px-4 text-xs font-extrabold text-sky-200 hover:bg-sky-500/30 disabled:opacity-60"
              >
                {aiBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                <span>Analisa AI</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                soundEngine.playCoinChime();
                onCapture(captured);
                stopStream();
                onClose();
              }}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-500 to-sky-500 px-5 text-xs font-extrabold text-slate-950 hover:brightness-110"
            >
              <Check className="h-4 w-4 stroke-[3]" />
              <span>Gunakan</span>
            </button>
          </div>
        ) : (
          <div className="mx-auto max-w-md space-y-3">
            {/* Mode Switcher */}
            <div className="flex items-center justify-center gap-2">
              {[
                { id: 'photo' as const, label: 'Foto', icon: Camera },
                { id: 'video' as const, label: 'Video', icon: Video },
                { id: 'live' as const, label: 'LIVE', icon: Radio },
              ].map((item) => {
                const Icon = item.icon;
                const active = mode === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setMode(item.id);
                      void startCamera(facing, item.id === 'video' || item.id === 'live');
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-extrabold transition ${
                      active
                        ? item.id === 'live'
                          ? 'bg-rose-600 text-white'
                          : 'bg-emerald-500 text-slate-950'
                        : 'bg-white/10 text-white/75 hover:text-white'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Filter Strip */}
            <div className="gw-no-scrollbar flex items-center justify-center gap-1.5 overflow-x-auto">
              {QUICK_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setFilterId(f.id);
                  }}
                  className={`shrink-0 rounded-full px-3 py-1 text-[10px] font-bold border transition ${
                    filterId === f.id
                      ? 'border-emerald-400 bg-emerald-500/25 text-emerald-200'
                      : 'border-white/15 bg-white/5 text-slate-300'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Shutter Row */}
            <div className="flex items-center justify-between px-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Pilih dari galeri"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/25 bg-white/10 text-white hover:bg-white/20"
              >
                <ImageIcon className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setTimerSec((t) => (t === 0 ? 3 : t === 3 ? 10 : 0));
                }}
                aria-label="Timer kamera"
                className={`flex h-10 w-10 items-center justify-center rounded-full border text-xs font-black ${
                  timerSec > 0 ? 'border-emerald-400 text-emerald-300' : 'border-white/25 text-white/75'
                }`}
              >
                {timerSec > 0 ? `${timerSec}s` : <Timer className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={handleShutterClick}
                aria-label={mode === 'video' ? 'Rekam video' : 'Ambil foto'}
                className="flex h-[70px] w-[70px] items-center justify-center rounded-full p-[4px] transition active:scale-95"
                style={{
                  background:
                    mode === 'live' || isRecording
                      ? 'conic-gradient(#f43f5e, #fbbf24, #ef4444, #f43f5e)'
                      : 'conic-gradient(#22c55e, #38bdf8, #f43f5e, #22c55e)',
                }}
              >
                <span className="flex h-full w-full items-center justify-center rounded-full bg-black/80 p-1.5">
                  {isRecording ? (
                    <span className="h-6 w-6 rounded-md bg-rose-500" />
                  ) : (
                    <span className="h-full w-full rounded-full bg-white" />
                  )}
                </span>
              </button>

              <button
                type="button"
                onClick={cycleZoom}
                aria-label="Zoom kamera"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 text-xs font-black text-white"
              >
                {zoom}x
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  const next = facing === 'user' ? 'environment' : 'user';
                  setFacing(next);
                  void startCamera(next, mode === 'video' || mode === 'live');
                }}
                aria-label="Putar kamera depan belakang"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/20"
              >
                <FlipHorizontal2 className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
