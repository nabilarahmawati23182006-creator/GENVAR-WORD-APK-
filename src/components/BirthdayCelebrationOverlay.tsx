import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  RotateCcw,
  Settings,
  Share2,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { OFFICIAL_AI_COPILOT_PNG } from '../utils/aiPortalConfig';
import {
  DEFAULT_BIRTHDAY_PREFS,
  buildCelebrationShareText,
  celebrationAudio,
  pickPreferredVoice,
  readBirthdayPrefs,
  splitNarrationSentences,
  writeBirthdayPrefs,
  type BirthdayCelebrationPrefs,
  type NarrationLang,
} from '../utils/birthdayCelebration';

interface BirthdayCelebrationOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  initialMuted?: boolean;
  onMuteSync?: (muted: boolean) => void;
}

interface FireworkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vy: number;
  vx: number;
  size: number;
  color: string;
  angle: number;
  spin: number;
}

const FIREWORK_COLORS = ['#10B981', '#34D399', '#FBBF24', '#FDE68A', '#38BDF8', '#60A5FA', '#FFFFFF'];

export const BirthdayCelebrationOverlay: React.FC<BirthdayCelebrationOverlayProps> = ({
  isOpen,
  onClose,
  initialMuted = false,
  onMuteSync,
}) => {
  const [prefs, setPrefs] = useState<BirthdayCelebrationPrefs>(() => readBirthdayPrefs());
  const [isMuted, setIsMuted] = useState(initialMuted);
  const [subtitleIdx, setSubtitleIdx] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [ttsStatus, setTtsStatus] = useState<'ready' | 'speaking' | 'unsupported'>('ready');
  const [adminOpen, setAdminOpen] = useState(false);
  const [shareToast, setShareToast] = useState<string | null>(null);
  const [hasStarted, setHasStarted] = useState(false);
  const [draftPrefs, setDraftPrefs] = useState<BirthdayCelebrationPrefs>(prefs);
  const [imgErr, setImgErr] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sentences = useMemo(() => splitNarrationSentences(prefs.narrationText), [prefs.narrationText]);
  const speakTokenRef = useRef(0);

  const reducedMotion = useMemo(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  const showToast = (msg: string) => {
    setShareToast(msg);
    window.setTimeout(() => setShareToast(null), 2600);
  };

  const stopSpeech = useCallback(() => {
    speakTokenRef.current += 1;
    setIsSpeaking(false);
    celebrationAudio.setDucked(false);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore cancel errors
      }
    }
  }, []);

  const playNarration = useCallback(
    (activePrefs: BirthdayCelebrationPrefs = prefs) => {
      stopSpeech();
      const lines = splitNarrationSentences(activePrefs.narrationText);
      if (lines.length === 0) return;

      const token = speakTokenRef.current;
      setSubtitleIdx(0);

      // Always drive subtitles cleanly even if speechSynthesis is unavailable
      if (
        !activePrefs.narrationEnabled ||
        isMuted ||
        typeof window === 'undefined' ||
        !('speechSynthesis' in window)
      ) {
        setTtsStatus(
          typeof window !== 'undefined' && 'speechSynthesis' in window ? 'ready' : 'unsupported'
        );
        return;
      }

      const synth = window.speechSynthesis;
      const voices = synth.getVoices?.() || [];
      const chosenVoice = pickPreferredVoice(voices, activePrefs.narrationLang);

      setIsSpeaking(true);
      setTtsStatus('speaking');
      celebrationAudio.setDucked(true);

      const speakAt = (idx: number) => {
        if (speakTokenRef.current !== token) return;
        if (idx >= lines.length) {
          setIsSpeaking(false);
          setTtsStatus('ready');
          celebrationAudio.setDucked(false);
          return;
        }
        setSubtitleIdx(idx);
        const utter = new SpeechSynthesisUtterance(lines[idx]);
        utter.lang = activePrefs.narrationLang;
        if (chosenVoice) utter.voice = chosenVoice;
        utter.rate = 0.96;
        utter.pitch = 1.04;
        utter.volume = Math.min(1, Math.max(0.1, activePrefs.volume));

        utter.onend = () => {
          if (speakTokenRef.current !== token) return;
          window.setTimeout(() => speakAt(idx + 1), 240);
        };
        utter.onerror = () => {
          if (speakTokenRef.current !== token) return;
          setIsSpeaking(false);
          setTtsStatus('unsupported');
          celebrationAudio.setDucked(false);
        };

        try {
          synth.speak(utter);
        } catch {
          setIsSpeaking(false);
          setTtsStatus('unsupported');
          celebrationAudio.setDucked(false);
        }
      };

      speakAt(0);
    },
    [isMuted, prefs, stopSpeech]
  );

  const startCelebration = useCallback(
    (activePrefs: BirthdayCelebrationPrefs = prefs) => {
      setHasStarted(true);
      setSubtitleIdx(0);
      celebrationAudio.unlock();
      celebrationAudio.setVolume(activePrefs.volume);
      celebrationAudio.setMuted(isMuted);

      if (!isMuted && activePrefs.musicEnabled) {
        celebrationAudio.playCelebrationBell();
        celebrationAudio.startMusic();
      } else {
        celebrationAudio.stopMusic();
      }

      playNarration(activePrefs);
    },
    [isMuted, playNarration, prefs]
  );

  // Sync open/close lifecycle (auto-start when opened from 2-robot click gesture!)
  useEffect(() => {
    if (!isOpen) {
      stopSpeech();
      celebrationAudio.stopMusic();
      setHasStarted(false);
      return;
    }
    const loaded = readBirthdayPrefs();
    setPrefs(loaded);
    setDraftPrefs(loaded);
    const t = window.setTimeout(() => startCelebration(loaded), 80);
    return () => {
      window.clearTimeout(t);
      stopSpeech();
      celebrationAudio.stopMusic();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Keep subtitle gently progressing even when muted or TTS unsupported
  useEffect(() => {
    if (!isOpen || !hasStarted || isSpeaking || sentences.length <= 1) return;
    const timer = window.setInterval(() => {
      setSubtitleIdx((prev) => (prev + 1) % sentences.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [hasStarted, isOpen, isSpeaking, sentences.length]);

  // Starry Sky + 3D Fireworks + Confetti Canvas
  useEffect(() => {
    if (!isOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };
    window.addEventListener('resize', handleResize);

    const stars = Array.from({ length: 90 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.6 + 0.4,
      twinkle: Math.random() * Math.PI * 2,
    }));

    const confetti: ConfettiPiece[] = prefs.confettiEnabled
      ? Array.from({ length: 55 }, () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          vy: 1.1 + Math.random() * 1.8,
          vx: (Math.random() - 0.5) * 0.9,
          size: 5 + Math.random() * 6,
          color: FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)],
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.12,
        }))
      : [];

    const particles: FireworkParticle[] = [];

    const spawnBurst = (cx: number, cy: number) => {
      const color = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
      const count = reducedMotion ? 16 : 36;
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.15;
        const speed = 1.6 + Math.random() * 3.8;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed,
          life: 0,
          maxLife: 48 + Math.random() * 34,
          color: i % 3 === 0 ? '#FFFFFF' : color,
          size: 1.8 + Math.random() * 2.2,
        });
      }
      if (!isMuted && hasStarted && Math.random() < 0.35) {
        celebrationAudio.playFireworkPop();
      }
    };

    if (prefs.fireworksEnabled) {
      spawnBurst(width * 0.25, height * 0.28);
      spawnBurst(width * 0.75, height * 0.26);
    }

    let frame = 0;
    const render = () => {
      frame++;
      ctx.fillStyle = reducedMotion ? '#041417' : 'rgba(3, 12, 18, 0.26)';
      ctx.fillRect(0, 0, width, height);

      // Stars
      for (const s of stars) {
        const alpha = 0.45 + 0.55 * Math.sin(s.twinkle + frame * 0.03);
        ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Periodic fireworks
      if (!reducedMotion && prefs.fireworksEnabled && frame % 58 === 0) {
        spawnBurst(width * (0.15 + Math.random() * 0.7), height * (0.14 + Math.random() * 0.35));
      }

      // Firework particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.045;
        p.vx *= 0.985;
        p.life++;
        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        if (p.life >= p.maxLife) particles.splice(i, 1);
      }
      ctx.globalAlpha = 1;

      // Confetti
      if (!reducedMotion && prefs.confettiEnabled) {
        for (const c of confetti) {
          c.x += c.vx;
          c.y += c.vy;
          c.angle += c.spin;
          if (c.y > height + 14) {
            c.y = -14;
            c.x = Math.random() * width;
          }
          ctx.save();
          ctx.translate(c.x, c.y);
          ctx.rotate(c.angle);
          ctx.fillStyle = c.color;
          ctx.fillRect(-c.size / 2, -c.size / 4, c.size, c.size / 2);
          ctx.restore();
        }
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    render();
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [hasStarted, isMuted, isOpen, prefs.confettiEnabled, prefs.fireworksEnabled, reducedMotion]);

  if (!isOpen) return null;

  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    celebrationAudio.setMuted(next);
    onMuteSync?.(next);
    if (next) {
      stopSpeech();
    } else if (prefs.musicEnabled) {
      celebrationAudio.startMusic();
    }
  };

  const handleVolumeChange = (val: number) => {
    const next = { ...prefs, volume: val };
    setPrefs(next);
    writeBirthdayPrefs(next);
    celebrationAudio.setVolume(val);
  };

  const handleShare = async () => {
    const shareText = buildCelebrationShareText();
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Perayaan Ulang Tahun 23 Desember 2026 — GENVAR WORD',
          text: shareText,
        });
        showToast('Kartu ucapan berhasil dibagikan!');
        return;
      }
    } catch {
      // Fallback to clipboard
    }
    try {
      await navigator.clipboard.writeText(shareText);
      showToast('Kartu ucapan disalin ke clipboard!');
    } catch {
      showToast('Teks ucapan siap dibagikan.');
    }
  };

  const saveAdminPrefs = () => {
    setPrefs(draftPrefs);
    writeBirthdayPrefs(draftPrefs);
    setAdminOpen(false);
    showToast('Pengaturan perayaan tersimpan lokal.');
    startCelebration(draftPrefs);
  };

  const activeSubtitle = sentences[subtitleIdx] || sentences[0] || '';

  return (
    <div
      className="fixed inset-0 z-[90] flex flex-col justify-between overflow-y-auto bg-[#031015] text-white"
      role="dialog"
      aria-modal="true"
      aria-label="Panggung Perayaan Ulang Tahun GENVAR WORD 23 Desember 2026 dan Tahun Baru"
    >
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 h-full w-full" aria-hidden="true" />

      {/* Emerald / Gold / Blue Ambient Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(16,185,129,0.22)_0%,transparent_42%),radial-gradient(circle_at_75%_24%,rgba(56,189,248,0.20)_0%,transparent_40%),radial-gradient(circle_at_50%_75%,rgba(251,191,36,0.14)_0%,transparent_48%)]"
      />

      {/* Top Controls Bar */}
      <header className="relative z-10 flex w-full items-center justify-between gap-2 px-3 pt-4 pb-2 sm:px-6">
        <div className="inline-flex min-w-0 items-center gap-1.5 rounded-full border border-emerald-400/35 bg-black/45 px-3 py-1.5 text-[11px] font-bold text-emerald-200 backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-300" />
          <span className="truncate">{prefs.scheduleLabel}</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setDraftPrefs(prefs);
              setAdminOpen(true);
            }}
            aria-label="Pengaturan Admin Perayaan"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/45 text-emerald-100 hover:bg-white/15 backdrop-blur-md"
          >
            <Settings className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              stopSpeech();
              celebrationAudio.stopMusic();
              onClose();
            }}
            aria-label="Lewati dan kembali ke Gerbang Masuk"
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/25 bg-black/50 px-3.5 text-xs font-bold text-white hover:bg-white/15 backdrop-blur-md"
          >
            <span>Lewati</span>
            <X className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Celebration Stage */}
      <main className="relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 py-4 text-center space-y-4">
        {/* Official 2-Robot Transparent Mascot */}
        <div className="relative flex items-center justify-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-6 rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.45)_0%,rgba(251,191,36,0.25)_45%,rgba(56,189,248,0.22)_68%,transparent_76%)] blur-2xl"
          />
          {!imgErr ? (
            <img
              src={OFFICIAL_AI_COPILOT_PNG}
              alt="Dua Robot Maskot Resmi GENVAR WORD AI Co-Pilot"
              onError={() => setImgErr(true)}
              className="relative h-36 w-36 sm:h-48 sm:w-48 object-contain select-none drop-shadow-[0_14px_34px_rgba(16,185,129,0.55)]"
            />
          ) : (
            <div className="relative flex h-28 w-28 items-center justify-center rounded-full border-2 border-emerald-400 bg-emerald-900/70 text-2xl font-black text-white">
              GN
            </div>
          )}
        </div>

        {/* Grand Celebration Typography */}
        <div className="space-y-2">
          <p className="font-display text-2xl sm:text-4xl font-black tracking-tight text-white drop-shadow-[0_2px_18px_rgba(16,185,129,0.65)]">
            SELAMAT ULANG TAHUN!
          </p>
          <div className="inline-block rounded-2xl border border-amber-300/60 bg-gradient-to-r from-emerald-950/90 via-emerald-900/90 to-sky-950/90 px-5 py-2 shadow-2xl">
            <p className="font-display text-xl sm:text-3xl font-black text-amber-300 tracking-wide">
              23 DESEMBER 2026
            </p>
          </div>
          <p className="text-xs font-extrabold tracking-[0.25em] text-sky-300">DAN</p>
          <p className="font-display text-xl sm:text-3xl font-black text-emerald-300 tracking-tight">
            SELAMAT TAHUN BARU 2026!
          </p>
          <p className="mx-auto max-w-2xl text-xs sm:text-sm text-emerald-50/90 leading-relaxed pt-1 text-balance">
            Semoga kebahagiaan, kedamaian, kesehatan, dan kesuksesan selalu menyertai kita semua.
          </p>
          <p className="text-xs font-extrabold tracking-wide text-amber-200">
            SELAMAT MERAYAKAN BERSAMA GENVAR WORD!
          </p>
        </div>

        {/* Live Synced Narration Subtitle Box */}
        <div className="w-full max-w-2xl rounded-2xl border border-emerald-400/35 bg-black/55 px-4 py-3 backdrop-blur-md space-y-1.5">
          <div className="flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
            <span className={`h-2 w-2 rounded-full ${isSpeaking ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`} />
            <span>
              {ttsStatus === 'speaking'
                ? 'Narator GENVAR WORD sedang berbicara...'
                : ttsStatus === 'unsupported'
                  ? 'Suara narator perangkat belum tersedia — subtitle lengkap ditampilkan'
                  : 'Subtitle Ucapan Resmi'}
            </span>
          </div>
          <p className="min-h-[2.6rem] flex items-center justify-center text-sm sm:text-base font-semibold text-white leading-snug">
            &ldquo;{activeSubtitle}&rdquo;
          </p>
        </div>

        {shareToast && (
          <div role="status" className="rounded-full bg-emerald-600 px-4 py-1.5 text-xs font-bold text-white shadow-lg">
            {shareToast}
          </div>
        )}
      </main>

      {/* Bottom Responsive Action Controls */}
      <footer className="relative z-10 border-t border-white/15 bg-black/60 px-4 py-3.5 backdrop-blur-md">
        <div className="mx-auto max-w-4xl space-y-3">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => startCelebration(prefs)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-emerald-600 px-4 text-xs font-extrabold text-white hover:bg-emerald-500 shadow-lg"
            >
              <Play className="h-3.5 w-3.5 fill-white" />
              <span>Mulai Perayaan</span>
            </button>
            <button
              type="button"
              onClick={() => playNarration(prefs)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-amber-400 px-4 text-xs font-extrabold text-slate-950 hover:bg-amber-300"
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>Dengarkan Ucapan</span>
            </button>
            <button
              type="button"
              onClick={() => startCelebration(prefs)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-emerald-400/40 bg-white/10 px-3.5 text-xs font-bold text-emerald-100 hover:bg-white/20"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Putar Ulang</span>
            </button>
            <button
              type="button"
              onClick={toggleMute}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 text-xs font-bold text-white hover:bg-white/20"
            >
              {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              <span>{isMuted ? 'Aktifkan Suara' : 'Bisukan'}</span>
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-sky-400/40 bg-sky-500/20 px-3.5 text-xs font-bold text-sky-100 hover:bg-sky-500/30"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>Bagikan Ucapan</span>
            </button>
          </div>

          <div className="flex items-center justify-center gap-3 text-[11px] text-emerald-100/80">
            <label className="flex items-center gap-2">
              <span>Volume</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={prefs.volume}
                onChange={(e) => handleVolumeChange(Number(e.target.value))}
                aria-label="Volume musik dan narasi"
                className="w-28 accent-emerald-400"
              />
              <span className="w-8 font-mono tabular-nums">{Math.round(prefs.volume * 100)}%</span>
            </label>
          </div>
        </div>
      </footer>

      {/* Admin Celebration Settings Drawer */}
      {adminOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Pengaturan Admin Perayaan GENVAR WORD"
        >
          <div className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-emerald-400/35 bg-[#061813] text-white shadow-2xl">
            <header className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
              <h2 className="font-display text-sm font-extrabold">Pengaturan Acara (Admin Lokal)</h2>
              <button type="button" onClick={() => setAdminOpen(false)} aria-label="Tutup pengaturan acara">
                <X className="h-5 w-5 text-slate-300" />
              </button>
            </header>
            <div className="flex-1 overflow-y-auto p-5 space-y-3 text-xs">
              <label className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2.5">
                <span className="font-bold">Aktifkan Panggung Perayaan</span>
                <input
                  type="checkbox"
                  checked={draftPrefs.enabled}
                  onChange={(e) => setDraftPrefs({ ...draftPrefs, enabled: e.target.checked })}
                  className="accent-emerald-500 h-4 w-4"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="block space-y-1 sm:col-span-2">
                  <span className="font-bold text-slate-200">Jadwal Acara</span>
                  <input
                    type="text"
                    value={draftPrefs.scheduleLabel}
                    onChange={(e) => setDraftPrefs({ ...draftPrefs, scheduleLabel: e.target.value })}
                    className="min-h-[38px] w-full rounded-xl border border-white/15 bg-black/40 px-3 text-white"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-bold text-slate-200">Durasi (detik)</span>
                  <input
                    type="number"
                    min={15}
                    max={600}
                    value={draftPrefs.durationSec}
                    onChange={(e) =>
                      setDraftPrefs({
                        ...draftPrefs,
                        durationSec: Math.min(600, Math.max(15, Number(e.target.value) || 15)),
                      })
                    }
                    className="min-h-[38px] w-full rounded-xl border border-white/15 bg-black/40 px-3 text-white tabular-nums"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="font-bold text-slate-200">Bahasa Narasi</span>
                  <select
                    value={draftPrefs.narrationLang}
                    onChange={(e) =>
                      setDraftPrefs({ ...draftPrefs, narrationLang: e.target.value as NarrationLang })
                    }
                    className="min-h-[38px] w-full rounded-xl border border-white/15 bg-black/40 px-3 text-white"
                  >
                    <option value="id-ID">Bahasa Indonesia (id-ID)</option>
                    <option value="en-US">English (en-US)</option>
                  </select>
                </label>
                <label className="block space-y-1">
                  <span className="font-bold text-slate-200">Frekuensi</span>
                  <select
                    value={draftPrefs.frequency}
                    onChange={(e) =>
                      setDraftPrefs({
                        ...draftPrefs,
                        frequency: e.target.value as BirthdayCelebrationPrefs['frequency'],
                      })
                    }
                    className="min-h-[38px] w-full rounded-xl border border-white/15 bg-black/40 px-3 text-white"
                  >
                    <option value="setiap_klik">Setiap Klik 2 Robot</option>
                    <option value="sekali_sehari">Sekali per Hari</option>
                  </select>
                </label>
              </div>

              <label className="block space-y-1">
                <span className="font-bold text-slate-200">Teks Ucapan &amp; Narasi (1 kalimat per baris)</span>
                <textarea
                  rows={5}
                  value={draftPrefs.narrationText}
                  onChange={(e) => setDraftPrefs({ ...draftPrefs, narrationText: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-black/40 p-3 text-white"
                />
              </label>

              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    ['musicEnabled', 'Musik Instrumental'],
                    ['narrationEnabled', 'Narasi Suara TTS'],
                    ['fireworksEnabled', 'Kembang Api 3D'],
                    ['confettiEnabled', 'Animasi Confetti'],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                    <input
                      type="checkbox"
                      checked={draftPrefs[key]}
                      onChange={(e) => setDraftPrefs({ ...draftPrefs, [key]: e.target.checked })}
                      className="accent-emerald-500"
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
              <p className="text-[10px] text-amber-200/90">
                Preferensi disimpan lokal pada perangkat ini (penyimpanan browser localStorage).
              </p>
            </div>
            <footer className="flex justify-between gap-2 border-t border-white/10 px-5 py-3">
              <button
                type="button"
                onClick={() => setDraftPrefs({ ...DEFAULT_BIRTHDAY_PREFS })}
                className="rounded-xl border border-white/20 px-3 py-2 text-xs font-bold text-slate-200"
              >
                Reset Default
              </button>
              <button
                type="button"
                onClick={saveAdminPrefs}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-500"
              >
                Simpan &amp; Pratinjau
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
};
