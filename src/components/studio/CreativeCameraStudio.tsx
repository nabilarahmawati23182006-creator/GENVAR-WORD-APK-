import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Flashlight,
  Grid,
  RefreshCw,
  Square,
  Timer,
  Video,
  AlertCircle,
  Download,
} from 'lucide-react';
import { STUDIO_EFFECTS_PRESETS } from '../../utils/creativeStudioLogic';
import { soundEngine } from '../../utils/soundEngine';

interface CreativeCameraStudioProps {
  onMediaCaptured: (item: { url: string; type: 'photo' | 'video'; label: string }) => void;
  onToast: (msg: string) => void;
}

const QUICK_FILTERS = STUDIO_EFFECTS_PRESETS.filter(
  (p) => (p.group === 'beauty' || p.group === 'color') && p.supportedInBrowser
).slice(0, 8);

export const CreativeCameraStudio: React.FC<CreativeCameraStudioProps> = ({
  onMediaCaptured,
  onToast,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const [facing, setFacing] = useState<'user' | 'environment'>('user');
  const [resolution, setResolution] = useState<'480p' | '720p' | '1080p'>('720p');
  const [mode, setMode] = useState<'photo' | 'video'>('photo');
  const [gridOn, setGridOn] = useState(true);
  const [timerSec, setTimerSec] = useState<0 | 3 | 10>(0);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [filterIdx, setFilterIdx] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [active, setActive] = useState(false);
  const [recording, setRecording] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [gallery, setGallery] = useState<{ id: string; url: string; type: 'photo' | 'video'; label: string }[]>([]);

  const stopCamera = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setActive(false);
    setRecording(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const startCamera = async (targetFacing: 'user' | 'environment' = facing) => {
    stopCamera();
    setErrorMsg(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorMsg('Kamera tidak didukung di peramban/perangkat ini (memerlukan HTTPS & izin kamera).');
      return;
    }
    const resMap = {
      '480p': { width: { ideal: 640 }, height: { ideal: 480 } },
      '720p': { width: { ideal: 1280 }, height: { ideal: 720 } },
      '1080p': { width: { ideal: 1920 }, height: { ideal: 1080 } },
    };
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: targetFacing, ...resMap[resolution] },
        audio: mode === 'video',
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      const track = stream.getVideoTracks()[0];
      const caps = (track?.getCapabilities?.() || {}) as { torch?: boolean };
      setTorchSupported(Boolean(caps.torch));
      setTorchOn(false);
      setActive(true);
    } catch {
      setErrorMsg('Izin kamera atau mikrofon ditolak. Pastikan izin aktif lalu tekan Buka Kamera.');
      setActive(false);
    }
  };

  const toggleTorch = async () => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track || !torchSupported) {
      onToast('Flash/torch tidak tersedia pada kamera/peramban ini.');
      return;
    }
    try {
      const next = !torchOn;
      await track.applyConstraints({
        advanced: [{ torch: next } as MediaTrackConstraintSet],
      });
      setTorchOn(next);
    } catch {
      onToast('Gagal mengaktifkan flash pada perangkat ini.');
    }
  };

  const capturePhotoNow = () => {
    const vid = videoRef.current;
    if (!vid || !active) return;
    const canvas = document.createElement('canvas');
    canvas.width = vid.videoWidth || 720;
    canvas.height = vid.videoHeight || 1280;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const filter = QUICK_FILTERS[filterIdx]?.cssFilter || 'none';
    ctx.filter = filter;
    if (facing === 'user') {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(vid, 0, 0, canvas.width, canvas.height);
    const url = canvas.toDataURL('image/png');
    const item = {
      id: `cam-${Date.now().toString(36)}`,
      url,
      type: 'photo' as const,
      label: `Foto Kamera ${new Date().toLocaleTimeString('id-ID')}`,
    };
    setGallery((g) => [item, ...g.slice(0, 5)]);
    onMediaCaptured(item);
    onToast('Foto berhasil diambil & masuk ke galeri studio!');
  };

  const toggleVideoRecordNow = () => {
    if (recording && recorderRef.current) {
      recorderRef.current.stop();
      setRecording(false);
      return;
    }
    if (!streamRef.current || typeof MediaRecorder === 'undefined') {
      onToast('Perekaman video tidak tersedia di peramban ini.');
      return;
    }
    chunksRef.current = [];
    const mime = MediaRecorder.isTypeSupported?.('video/webm;codecs=vp8,opus')
      ? 'video/webm;codecs=vp8,opus'
      : 'video/webm';
    const rec = new MediaRecorder(streamRef.current, { mimeType: mime });
    rec.ondataavailable = (ev) => {
      if (ev.data.size > 0) chunksRef.current.push(ev.data);
    };
    rec.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: mime });
      const url = URL.createObjectURL(blob);
      const item = {
        id: `vid-${Date.now().toString(36)}`,
        url,
        type: 'video' as const,
        label: `Video Kamera ${new Date().toLocaleTimeString('id-ID')}`,
      };
      setGallery((g) => [item, ...g.slice(0, 5)]);
      onMediaCaptured(item);
      onToast('Rekaman video selesai & siap diedit/diekspor!');
    };
    recorderRef.current = rec;
    rec.start();
    setRecording(true);
  };

  const handleShutter = () => {
    soundEngine.playClick();
    if (!active) {
      startCamera(facing);
      return;
    }
    if (recording) {
      toggleVideoRecordNow();
      return;
    }
    if (timerSec === 0) {
      if (mode === 'photo') capturePhotoNow();
      else toggleVideoRecordNow();
      return;
    }
    let remain = timerSec;
    setCountdown(remain);
    const iv = window.setInterval(() => {
      remain -= 1;
      if (remain <= 0) {
        window.clearInterval(iv);
        setCountdown(null);
        if (mode === 'photo') capturePhotoNow();
        else toggleVideoRecordNow();
      } else {
        setCountdown(remain);
      }
    }, 1000);
  };

  const activeFilter = QUICK_FILTERS[filterIdx];

  return (
    <div className="space-y-3">
      {/* Mode & Resolution Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#0b192d] px-3 py-2">
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => setMode('photo')}
            className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold ${
              mode === 'photo' ? 'bg-emerald-600 text-white' : 'bg-white/5 text-slate-300'
            }`}
          >
            <Camera className="h-3.5 w-3.5" />
            Foto
          </button>
          <button
            type="button"
            onClick={() => setMode('video')}
            className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold ${
              mode === 'video' ? 'bg-rose-600 text-white' : 'bg-white/5 text-slate-300'
            }`}
          >
            <Video className="h-3.5 w-3.5" />
            Video
          </button>
        </div>

        <select
          value={resolution}
          onChange={(e) => setResolution(e.target.value as typeof resolution)}
          className="rounded-lg border border-white/15 bg-black/40 px-2 py-1 text-[11px] font-bold text-white"
        >
          <option value="480p">480p (Hemat)</option>
          <option value="720p">720p (Redmi A5)</option>
          <option value="1080p">1080p HD</option>
        </select>
      </div>

      {/* Viewfinder */}
      <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-black aspect-[3/4] max-h-[380px] mx-auto w-full max-w-[320px] flex items-center justify-center">
        <video
          ref={videoRef}
          playsInline
          muted
          className={`h-full w-full object-cover transition-transform ${active ? 'block' : 'hidden'}`}
          style={{
            filter: activeFilter?.cssFilter || 'none',
            transform: `scale(${zoom}) scaleX(${facing === 'user' ? -1 : 1})`,
          }}
        />

        {!active && (
          <div className="px-5 text-center space-y-3">
            <Camera className="mx-auto h-10 w-10 text-emerald-400" />
            <p className="text-xs font-bold text-white">
              {errorMsg || 'Aktifkan kamera asli perangkat untuk memotret atau merekam video dengan filter live.'}
            </p>
            <button
              type="button"
              onClick={() => startCamera(facing)}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-emerald-600 px-5 text-xs font-extrabold text-white hover:bg-emerald-500"
            >
              <Camera className="h-4 w-4" />
              Buka Kamera
            </button>
          </div>
        )}

        {/* Rule of Thirds Grid */}
        {active && gridOn && (
          <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="border border-white/15" />
            ))}
          </div>
        )}

        {/* Countdown */}
        {countdown !== null && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/35">
            <span className="font-display text-7xl font-black text-emerald-300 drop-shadow">
              {countdown}
            </span>
          </div>
        )}

        {/* Recording Badge */}
        {recording && (
          <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-2.5 py-0.5 text-[10px] font-black text-white animate-pulse">
            <span className="h-2 w-2 rounded-full bg-white" />
            MEREKAM
          </div>
        )}

        {/* Side controls */}
        {active && (
          <div className="absolute right-2.5 top-3 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                const next = facing === 'user' ? 'environment' : 'user';
                setFacing(next);
                startCamera(next);
              }}
              aria-label="Ganti kamera depan atau belakang"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white border border-white/20"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setGridOn((g) => !g)}
              aria-label="Aktifkan atau matikan grid"
              className={`flex h-9 w-9 items-center justify-center rounded-full border border-white/20 ${
                gridOn ? 'bg-emerald-600 text-white' : 'bg-black/60 text-white'
              }`}
            >
              <Grid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setTimerSec((t) => (t === 0 ? 3 : t === 3 ? 10 : 0))}
              aria-label="Ubah timer kamera"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white border border-white/20 text-[10px] font-black"
            >
              {timerSec === 0 ? <Timer className="h-4 w-4" /> : `${timerSec}s`}
            </button>
            <button
              type="button"
              onClick={toggleTorch}
              aria-label="Flash kamera"
              className={`flex h-9 w-9 items-center justify-center rounded-full border border-white/20 ${
                torchOn ? 'bg-amber-500 text-slate-950' : 'bg-black/60 text-white'
              } ${!torchSupported ? 'opacity-50' : ''}`}
            >
              <Flashlight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Live Filters & Zoom */}
      <div className="rounded-2xl border border-white/10 bg-[#0b192d] p-3 space-y-2.5">
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {QUICK_FILTERS.map((f, idx) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilterIdx(idx)}
              className={`shrink-0 rounded-full px-3 py-1 text-[10px] font-bold ${
                filterIdx === idx ? 'bg-emerald-600 text-white' : 'bg-white/5 text-slate-300'
              }`}
            >
              {f.name}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between gap-3">
          <label className="flex flex-1 items-center gap-2 text-[11px] text-slate-300">
            <span>Zoom {zoom.toFixed(1)}x</span>
            <input
              type="range"
              min={1}
              max={2.5}
              step={0.1}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="w-full accent-emerald-500"
            />
          </label>
          <button
            type="button"
            onClick={handleShutter}
            className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-5 text-xs font-extrabold text-white shadow-lg ${
              recording ? 'bg-rose-600 animate-pulse' : 'bg-emerald-600 hover:bg-emerald-500'
            }`}
          >
            {recording ? <Square className="h-4 w-4" /> : mode === 'photo' ? <Camera className="h-4 w-4" /> : <Video className="h-4 w-4" />}
            <span>{!active ? 'Aktifkan' : recording ? 'Stop' : mode === 'photo' ? 'Ambil Foto' : 'Rekam'}</span>
          </button>
        </div>

        {!torchSupported && active && (
          <div className="flex items-center gap-1.5 text-[10px] text-amber-200/90">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span>Flash/torch tidak dilaporkan didukung oleh API kamera peramban pada perangkat ini.</span>
          </div>
        )}
      </div>

      {/* Captured Gallery */}
      {gallery.length > 0 && (
        <div className="rounded-2xl border border-white/10 bg-[#0b192d] p-3 space-y-2">
          <p className="text-[11px] font-bold text-slate-300">Galeri Hasil Kamera ({gallery.length})</p>
          <div className="grid grid-cols-3 gap-2">
            {gallery.map((item) => (
              <div key={item.id} className="relative overflow-hidden rounded-xl border border-white/10 bg-black aspect-square">
                {item.type === 'photo' ? (
                  <img src={item.url} alt={item.label} className="h-full w-full object-cover" />
                ) : (
                  <video src={item.url} className="h-full w-full object-cover" muted />
                )}
                <a
                  href={item.url}
                  download={`genvar-${item.id}.${item.type === 'photo' ? 'png' : 'webm'}`}
                  aria-label="Unduh hasil kamera"
                  className="absolute bottom-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-emerald-300"
                >
                  <Download className="h-3 w-3" />
                </a>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
