import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  FastForward,
  Lock,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RefreshCw,
  Rewind,
  SkipForward,
  Unlock,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  formatCinemaDuration,
  type CinemaEpisode,
  type CinemaItem,
} from '../../utils/genvarCinema';
import { soundEngine } from '../../utils/soundEngine';

interface CinemaVideoPlayerProps {
  item: CinemaItem;
  episode: CinemaEpisode | null;
  resumePositionSec: number;
  watchedEpisodeIds: string[];
  onClose: () => void;
  onSaveProgress: (posSec: number, durSec: number, episodeId?: string) => void;
  onToggleWatchedEpisode: (episodeId: string, watched: boolean) => void;
  onSelectEpisode: (ep: CinemaEpisode) => void;
  onToast: (msg: string) => void;
}

const SPEED_LIST = [0.5, 0.75, 1, 1.25, 1.5, 2];

export const CinemaVideoPlayer: React.FC<CinemaVideoPlayerProps> = ({
  item,
  episode,
  resumePositionSec,
  watchedEpisodeIds,
  onClose,
  onSaveProgress,
  onToggleWatchedEpisode,
  onSelectEpisode,
  onToast,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const appliedResumeRef = useRef(false);

  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(episode?.durationSec || item.durationSec || 60);
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [quality, setQuality] = useState<'auto' | 'hemat'>('auto');
  const [locked, setLocked] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [buffering, setBuffering] = useState(true);
  const [slowWarning, setSlowWarning] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const activeStreamUrl =
    quality === 'hemat' && (episode?.lowQualityUrl || item.lowQualityUrl)
      ? episode?.lowQualityUrl || item.lowQualityUrl || item.streamUrl
      : episode?.streamUrl || item.streamUrl;

  const activeSubtitleUrl = episode?.subtitleUrl || item.subtitleUrl;
  const displayTitle = episode ? `${item.title} — ${episode.title}` : item.title;

  const episodes = item.episodes || [];
  const currentEpIndex = episode ? episodes.findIndex((e) => e.id === episode.id) : -1;
  const nextEpisode =
    currentEpIndex >= 0 && currentEpIndex < episodes.length - 1
      ? episodes[currentEpIndex + 1]
      : null;

  // Reset resume flag when switching episode/source
  useEffect(() => {
    appliedResumeRef.current = false;
    setBuffering(true);
    setSlowWarning(false);
    setErrorMsg(null);
  }, [activeStreamUrl, reloadNonce]);

  // Warn if buffering takes more than 7 seconds (slow connection / Redmi A5 feedback)
  useEffect(() => {
    if (!buffering || errorMsg) return;
    const t = window.setTimeout(() => setSlowWarning(true), 7000);
    return () => window.clearTimeout(t);
  }, [buffering, errorMsg, reloadNonce]);

  // Sync fullscreen state listener
  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const onSaveProgressRef = useRef(onSaveProgress);
  const durationRef = useRef(duration);
  const episodeIdRef = useRef(episode?.id);
  useEffect(() => {
    onSaveProgressRef.current = onSaveProgress;
  }, [onSaveProgress]);
  useEffect(() => {
    durationRef.current = duration;
  }, [duration]);
  useEffect(() => {
    episodeIdRef.current = episode?.id;
  }, [episode?.id]);

  // Save Continue Watching position every 5 seconds while playing & on true unmount
  useEffect(() => {
    const iv = window.setInterval(() => {
      const v = videoRef.current;
      if (v && !v.paused && v.currentTime > 1) {
        onSaveProgressRef.current(v.currentTime, v.duration || durationRef.current, episodeIdRef.current);
      }
    }, 5000);
    return () => {
      window.clearInterval(iv);
      const v = videoRef.current;
      if (v && v.currentTime > 1) {
        onSaveProgressRef.current(v.currentTime, v.duration || durationRef.current, episodeIdRef.current);
      }
    };
  }, []);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    soundEngine.playClick();
    if (v.paused) {
      v.play().catch(() => {
        setErrorMsg('Video membutuhkan interaksi pengguna atau koneksi sedang lambat. Ketuk Coba Lagi.');
      });
    } else {
      v.pause();
    }
  };

  const skipBy = (delta: number) => {
    const v = videoRef.current;
    if (!v) return;
    soundEngine.playClick();
    v.currentTime = Math.max(0, Math.min(v.duration || duration, v.currentTime + delta));
  };

  const handleSpeedCycle = () => {
    const v = videoRef.current;
    const idx = SPEED_LIST.indexOf(speed);
    const next = SPEED_LIST[(idx + 1) % SPEED_LIST.length];
    setSpeed(next);
    if (v) v.playbackRate = next;
    onToast(`Kecepatan putar: ${next}x`);
  };

  const toggleFullscreen = async () => {
    soundEngine.playClick();
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen?.();
        const orient = screen.orientation as unknown as { lock?: (mode: string) => Promise<void> };
        orient?.lock?.('landscape').catch(() => {});
      } else {
        await document.exitFullscreen?.();
      }
    } catch {
      onToast('Mode layar penuh tidak tersedia di peramban ini.');
    }
  };

  const handleRetry = () => {
    setErrorMsg(null);
    setSlowWarning(false);
    setBuffering(true);
    setReloadNonce((n) => n + 1);
    videoRef.current?.load();
  };

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[70] flex flex-col bg-black text-white select-none"
      role="dialog"
      aria-modal="true"
      aria-label={`Pemutar video ${displayTitle}`}
    >
      {/* Top Bar (hidden when screen locked) */}
      {!locked && (
        <header className="flex items-center justify-between gap-2 bg-gradient-to-b from-black/90 to-transparent px-3 py-2.5 z-20">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onClose}
              aria-label="Kembali dari pemutar video"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="truncate text-xs sm:text-sm font-extrabold">{displayTitle}</p>
              <p className="truncate text-[10px] text-emerald-300">
                {item.licenseLabel} · {item.sourceName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {episode && (
              <button
                type="button"
                onClick={() => {
                  const isWatched = watchedEpisodeIds.includes(episode.id);
                  onToggleWatchedEpisode(episode.id, !isWatched);
                  onToast(isWatched ? 'Tanda ditonton dihapus.' : 'Episode ditandai sudah ditonton.');
                }}
                className={`hidden sm:inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                  watchedEpisodeIds.includes(episode.id)
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{watchedEpisodeIds.includes(episode.id) ? 'Sudah Ditonton' : 'Tandai Ditonton'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setLocked(true);
                onToast('Layar dikunci agar tidak tersentuh.');
              }}
              aria-label="Kunci layar pemutar"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
            >
              <Lock className="h-4 w-4" />
            </button>
          </div>
        </header>
      )}

      {/* Video Surface */}
      <div className="relative flex-1 flex items-center justify-center bg-black overflow-hidden">
        <video
          key={`${activeStreamUrl}-${reloadNonce}`}
          ref={videoRef}
          src={activeStreamUrl}
          poster={item.posterUrl}
          playsInline
          preload="metadata"
          muted={muted}
          autoPlay
          onClick={() => {
            if (!locked) togglePlay();
          }}
          onLoadedMetadata={(e) => {
            const v = e.currentTarget;
            if (Number.isFinite(v.duration) && v.duration > 0) setDuration(v.duration);
            v.playbackRate = speed;
            if (!appliedResumeRef.current && resumePositionSec > 5 && resumePositionSec < (v.duration || duration) - 10) {
              v.currentTime = resumePositionSec;
              appliedResumeRef.current = true;
              onToast(`Melanjutkan dari ${formatCinemaDuration(resumePositionSec)}`);
            }
          }}
          onCanPlay={() => {
            setBuffering(false);
            setSlowWarning(false);
          }}
          onWaiting={() => setBuffering(true)}
          onPlaying={() => {
            setBuffering(false);
            setSlowWarning(false);
            setPlaying(true);
          }}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onEnded={() => {
            setPlaying(false);
            if (episode) {
              onToggleWatchedEpisode(episode.id, true);
              if (nextEpisode) {
                onToast(`Memutar episode berikutnya: ${nextEpisode.title}`);
                onSelectEpisode(nextEpisode);
              }
            }
          }}
          onError={() => {
            setBuffering(false);
            setErrorMsg('Gagal memuat stream video (server sedang lambat atau koneksi terputus).');
          }}
          className="h-full w-full max-h-full max-w-full object-contain"
        >
          {activeSubtitleUrl && (
            <track kind="subtitles" src={activeSubtitleUrl} srcLang="id" label="Indonesia" default />
          )}
        </video>

        {/* Buffering / Slow Connection Overlay */}
        {buffering && !errorMsg && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-black/35 gap-2">
            <RefreshCw className="h-9 w-9 animate-spin text-emerald-400" />
            <p className="text-xs font-bold text-white">Memuat video dari arsip legal...</p>
            {slowWarning && (
              <p className="rounded-full bg-amber-500/20 border border-amber-400/40 px-3 py-1 text-[10px] font-bold text-amber-200">
                Koneksi lambat terdeteksi — aktifkan mode Hemat Data bila perlu
              </p>
            )}
          </div>
        )}

        {/* Error & Retry Banner */}
        {errorMsg && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 px-5 text-center gap-3 z-30">
            <p className="text-sm font-bold text-rose-300 max-w-sm">{errorMsg}</p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-emerald-600 px-5 text-xs font-extrabold text-white hover:bg-emerald-500"
              >
                <RefreshCw className="h-4 w-4" />
                <span>Coba Lagi</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[40px] rounded-full border border-white/20 bg-white/10 px-4 text-xs font-bold text-white"
              >
                Kembali
              </button>
            </div>
          </div>
        )}

        {/* Unlock button when locked */}
        {locked && (
          <button
            type="button"
            onClick={() => setLocked(false)}
            aria-label="Buka kunci layar pemutar"
            className="absolute right-4 top-1/2 -translate-y-1/2 z-30 flex items-center gap-1.5 rounded-full border border-emerald-400/50 bg-black/75 px-3.5 py-2 text-xs font-extrabold text-emerald-300 shadow-lg"
          >
            <Unlock className="h-4 w-4" />
            <span>Buka Kunci</span>
          </button>
        )}
      </div>

      {/* Bottom Controls Bar (hidden when locked) */}
      {!locked && (
        <footer className="bg-gradient-to-t from-black via-black/92 to-transparent px-3 pt-2 pb-3 space-y-2 z-20">
          {/* Scrub Bar */}
          <div className="flex items-center gap-2 text-[11px] font-mono tabular-nums">
            <span className="text-emerald-300">{formatCinemaDuration(currentTime)}</span>
            <input
              type="range"
              min={0}
              max={Math.max(1, duration)}
              step={1}
              value={Math.min(currentTime, duration)}
              aria-label="Posisi pemutaran video"
              onChange={(e) => {
                const v = videoRef.current;
                const val = Number(e.target.value);
                setCurrentTime(val);
                if (v) v.currentTime = val;
              }}
              className="flex-1 accent-emerald-500 h-1.5"
            />
            <span className="text-slate-300">{formatCinemaDuration(duration)}</span>
          </div>

          {/* Primary Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => skipBy(-10)}
                aria-label="Mundur 10 detik"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
              >
                <Rewind className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={togglePlay}
                aria-label={playing ? 'Jeda video' : 'Putar video'}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-white hover:bg-emerald-500"
              >
                {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
              </button>
              <button
                type="button"
                onClick={() => skipBy(10)}
                aria-label="Maju 10 detik"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
              >
                <FastForward className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                aria-label={muted ? 'Nyalakan suara' : 'Bisukan suara'}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
              >
                {muted ? <VolumeX className="h-4 w-4 text-rose-300" /> : <Volume2 className="h-4 w-4" />}
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleSpeedCycle}
                className="rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 text-[11px] font-bold hover:bg-white/20"
              >
                {speed}x
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = quality === 'auto' ? 'hemat' : 'auto';
                  setQuality(next);
                  onToast(next === 'hemat' ? 'Mode Hemat Data aktif.' : 'Mode Kualitas Standar aktif.');
                }}
                className={`rounded-lg border px-2.5 py-1.5 text-[10px] font-bold ${
                  quality === 'hemat'
                    ? 'border-emerald-400 bg-emerald-600/40 text-emerald-100'
                    : 'border-white/15 bg-white/10 text-slate-200'
                }`}
              >
                {quality === 'hemat' ? 'Hemat Data' : 'HD/Auto'}
              </button>
              {nextEpisode && (
                <button
                  type="button"
                  onClick={() => onSelectEpisode(nextEpisode)}
                  className="inline-flex items-center gap-1 rounded-lg bg-sky-600 px-2.5 py-1.5 text-[10px] font-extrabold text-white hover:bg-sky-500"
                >
                  <SkipForward className="h-3.5 w-3.5" />
                  <span>Ep Berikutnya</span>
                </button>
              )}
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? 'Keluar layar penuh' : 'Layar penuh landscape'}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
              >
                {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Series Episode Quick Picker */}
          {episodes.length > 0 && (
            <div className="flex gap-1.5 overflow-x-auto pt-1">
              {episodes.map((ep) => {
                const active = ep.id === episode?.id;
                const watched = watchedEpisodeIds.includes(ep.id);
                return (
                  <button
                    key={ep.id}
                    type="button"
                    onClick={() => onSelectEpisode(ep)}
                    className={`shrink-0 inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[10px] font-bold ${
                      active
                        ? 'border-emerald-400 bg-emerald-600 text-white'
                        : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {watched && <CheckCircle2 className="h-3 w-3 text-emerald-200" />}
                    <span>Ep {ep.number}</span>
                  </button>
                );
              })}
            </div>
          )}
        </footer>
      )}
    </div>
  );
};
