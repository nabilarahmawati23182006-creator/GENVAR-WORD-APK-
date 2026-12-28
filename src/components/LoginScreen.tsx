import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Fingerprint,
  Grid3x3,
  ScanFace,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { GnMonogram, RobotMascot, SocialProviderIcon } from './BrandAssets';
import { FireworksCanvas } from './CanvasEffects';
import { computePatternMatch, UI_LABELS_BY_LANG } from '../utils/genvarLogic';
import { soundEngine } from '../utils/soundEngine';
import { OFFICIAL_AI_COPILOT_PNG } from '../utils/aiPortalConfig';
import { BirthdayCelebrationOverlay } from './BirthdayCelebrationOverlay';
import { celebrationAudio, readBirthdayPrefs } from '../utils/birthdayCelebration';
import type { AppLanguage } from '../types';

interface LoginScreenProps {
  language: AppLanguage;
  savedPattern: number[];
  isMuted: boolean;
  onToggleMute: () => void;
  onAuthSuccess: (provider: string) => void;
}

type AuthMethod = 'sosial' | 'pola' | 'sidik-jari' | 'face-id';

const SOCIAL_PROVIDERS: {
  id: 'google' | 'facebook' | 'instagram' | 'youtube' | 'whatsapp' | 'gmail' | 'tiktok';
  label: string;
}[] = [
  { id: 'google', label: 'Google' },
  { id: 'facebook', label: 'Facebook' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'youtube', label: 'YouTube' },
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'gmail', label: 'Gmail' },
  { id: 'tiktok', label: 'TikTok' },
];

export const LoginScreen: React.FC<LoginScreenProps> = ({
  language,
  savedPattern,
  isMuted,
  onToggleMute,
  onAuthSuccess,
}) => {
  const labels = UI_LABELS_BY_LANG[language];
  const [authTab, setAuthTab] = useState<AuthMethod>('sosial');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [officialImgError, setOfficialImgError] = useState(false);
  const [celebrationOpen, setCelebrationOpen] = useState(false);
  const [celebrationDisabledNotice, setCelebrationDisabledNotice] = useState(false);

  const handleOpenCelebration = useCallback(() => {
    // Unlock Web Audio synchronously inside user gesture so browser autoplay permits sound.
    celebrationAudio.unlock();
    const prefs = readBirthdayPrefs();
    if (!prefs.enabled) {
      setCelebrationDisabledNotice(true);
      window.setTimeout(() => setCelebrationDisabledNotice(false), 3200);
    }
    setCelebrationOpen(true);
  }, []);

  // Interactive 3x3 Pattern Lock state
  const [pattern, setPattern] = useState<number[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const gridRef = useRef<HTMLDivElement | null>(null);

  // Fingerprint scan state
  const [fingerProgress, setFingerProgress] = useState(0);
  const [isFingerScanning, setIsFingerScanning] = useState(false);

  // Face ID scan state
  const [faceScanning, setFaceScanning] = useState(false);
  const [faceProgress, setFaceProgress] = useState(0);

  const getDotCenter = (index: number) => {
    const col = index % 3;
    const row = Math.floor(index / 3);
    return { x: col * 84 + 34, y: row * 84 + 34 };
  };

  const findHitDot = (clientX: number, clientY: number): number | null => {
    const el = gridRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    for (let i = 0; i < 9; i++) {
      const center = getDotCenter(i);
      const scaleX = rect.width / 236;
      const scaleY = rect.height / 236;
      const dx = x - center.x * scaleX;
      const dy = y - center.y * scaleY;
      if (Math.hypot(dx, dy) < 30) {
        return i;
      }
    }
    return null;
  };

  const finishPattern = useCallback(
    (seq: number[]) => {
      setIsDrawing(false);
      if (seq.length < 4) {
        setErrorMsg('Hubungkan minimal 4 titik pola keamanan.');
        setTimeout(() => setPattern([]), 600);
        return;
      }
      if (computePatternMatch(seq, savedPattern) || savedPattern.length === 0) {
        setErrorMsg(null);
        onAuthSuccess('Pola HP');
      } else {
        setErrorMsg('Pola tidak cocok. Gunakan pola tersimpan atau tekan tombol masuk cepat.');
        setTimeout(() => setPattern([]), 700);
      }
    },
    [onAuthSuccess, savedPattern]
  );

  useEffect(() => {
    if (!isFingerScanning) return;
    const start = performance.now();
    let rafId = 0;
    const tick = (now: number) => {
      const pct = Math.min(100, Math.round(((now - start) / 1150) * 100));
      setFingerProgress(pct);
      if (pct < 100) {
        rafId = requestAnimationFrame(tick);
      } else {
        setIsFingerScanning(false);
        onAuthSuccess('Sidik Jari');
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isFingerScanning, onAuthSuccess]);

  useEffect(() => {
    if (!faceScanning) return;
    const start = performance.now();
    let rafId = 0;
    const tick = (now: number) => {
      const pct = Math.min(100, Math.round(((now - start) / 1350) * 100));
      setFaceProgress(pct);
      if (pct < 100) {
        rafId = requestAnimationFrame(tick);
      } else {
        setFaceScanning(false);
        onAuthSuccess('Face ID');
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [faceScanning, onAuthSuccess]);

  return (
    <div
      className="gw-tv-overscan relative flex min-h-[100dvh] w-full flex-col items-center justify-between overflow-x-hidden px-4 py-6 sm:px-8 sm:py-8 lg:py-10 text-white"
      style={{
        background:
          'radial-gradient(circle at 18% 12%, rgba(16,185,129,0.5) 0%, transparent 40%), radial-gradient(circle at 84% 16%, rgba(37,99,235,0.52) 0%, transparent 42%), radial-gradient(circle at 52% 92%, rgba(225,29,72,0.45) 0%, transparent 45%), linear-gradient(160deg, #041d16 0%, #071929 52%, #1d0914 100%)',
      }}
    >
      {/* Rotating Disco Spotlights */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="gw-spotlight absolute -top-12 left-[14%] h-[110vh] w-56"
          style={{
            background: 'linear-gradient(180deg, rgba(52,211,153,0.45) 0%, rgba(52,211,153,0) 75%)',
            clipPath: 'polygon(44% 0%, 56% 0%, 100% 100%, 0% 100%)',
          }}
        />
        <div
          className="gw-spotlight-reverse absolute -top-12 right-[14%] h-[110vh] w-56"
          style={{
            background: 'linear-gradient(180deg, rgba(56,189,248,0.42) 0%, rgba(56,189,248,0) 75%)',
            clipPath: 'polygon(44% 0%, 56% 0%, 100% 100%, 0% 100%)',
          }}
        />
        <div
          className="gw-spotlight absolute -top-12 left-1/2 -ml-24 h-[105vh] w-48"
          style={{
            background: 'linear-gradient(180deg, rgba(251,113,133,0.34) 0%, rgba(251,113,133,0) 75%)',
            clipPath: 'polygon(45% 0%, 55% 0%, 100% 100%, 0% 100%)',
          }}
        />
      </div>

      <FireworksCanvas />

      {/* Top-right Sound Toggle */}
      <button
        type="button"
        onClick={() => {
          onToggleMute();
          if (isMuted) {
            setTimeout(() => soundEngine.playFireworkBurst(), 50);
          }
        }}
        aria-label={isMuted ? 'Aktifkan efek suara' : 'Bisukan efek suara'}
        className="fixed right-4 top-4 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-emerald-400/35 bg-black/45 text-emerald-200 backdrop-blur-md hover:bg-black/65 transition-colors"
      >
        {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
      </button>

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center gap-6">
        {/* Top Stage: Official Transparent GENVAR WORD AI Co-Pilot + Celebration Banner */}
        <header className="flex w-full flex-col items-center text-center">
          <button
            type="button"
            onClick={handleOpenCelebration}
            aria-label="Ketuk 2 Robot untuk Mulai Perayaan Ulang Tahun 23 Desember 2026 dan Suara"
            className="group relative mb-1.5 flex flex-col items-center justify-center rounded-full focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/80 transition-transform duration-300 hover:scale-[1.04] active:scale-[0.97] cursor-pointer"
          >
            {!officialImgError ? (
              <div className="relative flex items-center justify-center">
                {/* Soft glowing celebration halo matching emerald, blue, and gold */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-5 rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.44)_0%,rgba(56,189,248,0.32)_44%,rgba(251,191,36,0.2)_66%,transparent_78%)] blur-2xl transition-opacity duration-300 group-hover:opacity-100 opacity-85"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-3 rounded-full border border-emerald-300/35 shadow-[0_0_28px_rgba(16,185,129,0.35),0_0_48px_rgba(56,189,248,0.22)] transition-all duration-300 group-hover:border-amber-300/65 group-hover:shadow-[0_0_36px_rgba(251,191,36,0.45),0_0_58px_rgba(16,185,129,0.4)]"
                />
                <div className="gw-float relative">
                  <img
                    src={OFFICIAL_AI_COPILOT_PNG}
                    alt="Logo Resmi GENVAR WORD AI Co-Pilot — Ketuk 2 Robot untuk Mulai Perayaan"
                    className="h-44 w-44 sm:h-52 sm:w-52 lg:h-56 lg:w-56 object-contain select-none drop-shadow-[0_14px_30px_rgba(16,185,129,0.45)] group-hover:drop-shadow-[0_16px_38px_rgba(251,191,36,0.5)] transition-all duration-300"
                    draggable={false}
                    onError={() => setOfficialImgError(true)}
                  />
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2 sm:gap-5 px-3 py-1">
                <div className="gw-float hidden sm:block">
                  <RobotMascot variant="emerald" size={124} />
                </div>
                <div className="flex flex-col items-center">
                  <div className="sm:hidden mb-1">
                    <RobotMascot variant="emerald" size={102} />
                  </div>
                  <GnMonogram size={106} showText showSubtext idSuffix="login" />
                </div>
                <div className="gw-float hidden sm:block" style={{ animationDelay: '0.6s' }}>
                  <RobotMascot variant="blue" size={124} />
                </div>
              </div>
            )}
          </button>

          <button
            type="button"
            onClick={handleOpenCelebration}
            className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-amber-300/45 bg-emerald-950/75 px-3.5 py-1 text-[11px] sm:text-xs font-semibold text-amber-200 shadow-lg shadow-emerald-950/50 backdrop-blur-md transition-all hover:border-amber-300/80 hover:bg-emerald-900/85 hover:text-white active:scale-95 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-300" />
            <span>Ketuk 2 Robot untuk Mulai Perayaan &amp; Suara</span>
          </button>
          {celebrationDisabledNotice && (
            <p className="mt-1 text-[11px] text-emerald-200/90">
              Mode perayaan sedang dinonaktifkan di pengaturan admin — dibuka dalam mode pratinjau.
            </p>
          )}

          {/* Celebration Banner */}
          <div className="mt-2 w-full max-w-2xl rounded-2xl bg-gradient-to-r from-emerald-950/90 via-emerald-900/90 to-blue-950/90 px-5 py-3 shadow-xl border border-emerald-400/35 backdrop-blur-md">
            <h1 className="font-display text-base sm:text-xl font-bold text-amber-200 tracking-tight text-balance">
              {labels.celebrationHeadline}
            </h1>
            <p className="mt-1 flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5 text-xs font-medium text-emerald-100/85">
              <span>Selamat Hari Natal</span>
              <span aria-hidden="true">·</span>
              <span>Menyambut Bulan Puasa</span>
              <span aria-hidden="true">·</span>
              <span>Tahun Baru 2026 - 2027</span>
            </p>
          </div>
        </header>

        {/* Main Green & White Login Panel */}
        <main className="w-full max-w-xl overflow-hidden rounded-3xl bg-white text-slate-900 shadow-2xl shadow-emerald-950/60 border border-white/80">
          {/* Panel Header Bar */}
          <div className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-emerald-600 px-6 py-5 text-white">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-emerald-100/90">Akses Akun &amp; Biometrik</p>
                <h2 className="mt-0.5 font-display text-xl sm:text-2xl font-extrabold tracking-tight">
                  Gerbang Ekosistem GENVAR WORD
                </h2>
              </div>
              <ShieldCheck className="h-9 w-9 shrink-0 text-emerald-200" />
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            {/* Primary Big Action Button */}
            <button
              type="button"
              onClick={() => onAuthSuccess('Akses Cepat')}
              className="group relative flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-emerald-700 via-emerald-600 to-emerald-500 px-6 py-3.5 font-display text-lg font-extrabold tracking-wide text-white shadow-lg shadow-emerald-700/35 transition-transform hover:scale-[1.01] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-400"
            >
              <Sparkles className="h-5 w-5 text-amber-300" />
              <span>{labels.loginCta}</span>
            </button>

            {/* Auth Method Switcher */}
            <div className="grid grid-cols-4 gap-1 rounded-xl bg-slate-100 p-1" role="tablist" aria-label="Metode autentikasi">
              {[
                { id: 'sosial' as AuthMethod, label: 'Sosial', icon: CheckCircle2 },
                { id: 'pola' as AuthMethod, label: 'Pola HP', icon: Grid3x3 },
                { id: 'sidik-jari' as AuthMethod, label: 'Sidik Jari', icon: Fingerprint },
                { id: 'face-id' as AuthMethod, label: 'Face ID', icon: ScanFace },
              ].map((item) => {
                const Icon = item.icon;
                const active = authTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setAuthTab(item.id);
                      setErrorMsg(null);
                    }}
                    className={`flex min-h-[44px] flex-col sm:flex-row items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-emerald-700 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-white hover:text-emerald-800'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {errorMsg && (
              <div role="alert" className="rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700 border border-rose-200">
                {errorMsg}
              </div>
            )}

            {/* Auth Panel Bodies */}
            {authTab === 'sosial' && (
              <div className="space-y-3">
                <p className="text-center text-xs font-medium text-slate-500">
                  Sambungkan akun secara instan menggunakan ikon resmi:
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  {SOCIAL_PROVIDERS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onAuthSuccess(p.label)}
                      className="flex min-h-[46px] min-w-[118px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-emerald-500 hover:bg-emerald-50 active:scale-[0.98]"
                    >
                      <SocialProviderIcon provider={p.id} size={20} />
                      <span>{p.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {authTab === 'pola' && (
              <div className="flex flex-col items-center gap-3 py-1">
                <p className="text-center text-xs text-slate-600">
                  Tarik garis minimal 4 titik pada pola 3×3 untuk masuk
                </p>
                <div
                  ref={gridRef}
                  data-testid="pattern-lock-grid"
                  className="relative h-[236px] w-[236px] touch-none select-none rounded-2xl bg-emerald-950 p-0 shadow-inner border border-emerald-700/60"
                  onPointerDown={(e) => {
                    const hit = findHitDot(e.clientX, e.clientY);
                    if (hit !== null) {
                      setErrorMsg(null);
                      setIsDrawing(true);
                      setPattern([hit]);
                    }
                  }}
                  onPointerMove={(e) => {
                    if (!isDrawing) return;
                    const hit = findHitDot(e.clientX, e.clientY);
                    if (hit !== null && !pattern.includes(hit)) {
                      setPattern((prev) => [...prev, hit]);
                    }
                  }}
                  onPointerUp={() => {
                    if (isDrawing) finishPattern(pattern);
                  }}
                  onPointerLeave={() => {
                    if (isDrawing) finishPattern(pattern);
                  }}
                >
                  <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 236 236">
                    {pattern.length > 1 &&
                      pattern.slice(1).map((dotIdx, i) => {
                        const from = getDotCenter(pattern[i]);
                        const to = getDotCenter(dotIdx);
                        return (
                          <line
                            key={`${pattern[i]}-${dotIdx}`}
                            x1={from.x}
                            y1={from.y}
                            x2={to.x}
                            y2={to.y}
                            stroke="#34d399"
                            strokeWidth="6"
                            strokeLinecap="round"
                          />
                        );
                      })}
                  </svg>
                  <div className="grid h-full w-full grid-cols-3 grid-rows-3">
                    {Array.from({ length: 9 }, (_, i) => {
                      const active = pattern.includes(i);
                      return (
                        <button
                          key={i}
                          type="button"
                          aria-label={`Titik pola ${i + 1}`}
                          onClick={() => {
                            if (!isDrawing) {
                              const next = pattern.includes(i) ? pattern : [...pattern, i];
                              setPattern(next);
                              if (next.length >= 4) {
                                finishPattern(next);
                              }
                            }
                          }}
                          className="flex items-center justify-center focus:outline-none"
                        >
                          <span
                            className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition-transform ${
                              active
                                ? 'scale-110 border-emerald-300 bg-emerald-500/35'
                                : 'border-emerald-600/60 bg-emerald-900/50'
                            }`}
                          >
                            <span
                              className={`h-3.5 w-3.5 rounded-full ${
                                active ? 'bg-emerald-300' : 'bg-emerald-500/70'
                              }`}
                            />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-500">
                  <span>Terpilih: {pattern.length} titik</span>
                  <button
                    type="button"
                    onClick={() => {
                      setPattern([]);
                      setErrorMsg(null);
                    }}
                    className="font-semibold text-emerald-700 hover:underline"
                  >
                    Ulangi pola
                  </button>
                </div>
              </div>
            )}

            {authTab === 'sidik-jari' && (
              <div className="flex flex-col items-center gap-3 py-3">
                <button
                  type="button"
                  onClick={() => setIsFingerScanning(true)}
                  className="relative flex h-28 w-28 items-center justify-center overflow-hidden rounded-full bg-emerald-950 text-emerald-300 shadow-lg ring-4 ring-emerald-500/30 transition-transform hover:scale-105 active:scale-95"
                  aria-label="Mulai pemindaian sidik jari"
                >
                  <Fingerprint className="h-16 w-16" />
                  {isFingerScanning && (
                    <div className="gw-scan-line absolute inset-x-3 h-1 rounded-full bg-emerald-300 shadow-[0_0_16px_#34d399]" />
                  )}
                </button>
                <div className="w-52">
                  <div className="mb-1 flex justify-between text-xs font-semibold text-slate-600 tabular-nums">
                    <span>{isFingerScanning ? 'Memindai sidik jari...' : 'Sentuh ikon untuk memindai'}</span>
                    <span>{fingerProgress}%</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-emerald-600 transition-[width] duration-75"
                      style={{ width: `${fingerProgress}%` }}
                    />
                  </div>
                </div>
              </div>
            )}

            {authTab === 'face-id' && (
              <div className="flex flex-col items-center gap-3 py-3">
                <button
                  type="button"
                  onClick={() => setFaceScanning(true)}
                  className="relative flex h-28 w-28 items-center justify-center overflow-hidden rounded-3xl bg-slate-900 text-sky-300 shadow-lg ring-4 ring-sky-400/30 transition-transform hover:scale-105 active:scale-95"
                  aria-label="Mulai pengenalan wajah Face ID"
                >
                  <ScanFace className="h-16 w-16" />
                  {faceScanning && (
                    <div className="gw-scan-line absolute inset-x-2 h-1 rounded-full bg-sky-300 shadow-[0_0_16px_#38bdf8]" />
                  )}
                </button>
                <div className="w-52">
                  <div className="mb-1 flex justify-between text-xs font-semibold text-slate-600 tabular-nums">
                    <span>{faceScanning ? 'Mengenali wajah...' : 'Ketuk untuk mulai Face ID'}</span>
                    <span>{faceProgress}%</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-blue-600 transition-[width] duration-75"
                      style={{ width: `${faceProgress}%` }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>

        {/* Bottom Warm Welcome Card */}
        <footer className="w-full max-w-2xl rounded-2xl bg-black/45 px-5 py-4 text-center backdrop-blur-md border border-white/15">
          <p className="font-display text-sm sm:text-base font-bold text-white">
            Selamat Datang Seluruh Pengguna &amp; Masyarakat Luas
          </p>
          <p className="mt-1 text-xs text-emerald-100/85 leading-relaxed">
            {labels.welcomeGreeting} Nikmati hiburan, berita lengkap, toko UMKM, obrolan aman, dan
            400 lencana centang gratis dalam satu aplikasi ringan dan mulus.
          </p>
        </footer>
      </div>

      <BirthdayCelebrationOverlay
        isOpen={celebrationOpen}
        onClose={() => setCelebrationOpen(false)}
        initialMuted={isMuted}
        onMuteSync={(muted) => {
          if (muted !== isMuted) onToggleMute();
        }}
      />
    </div>
  );
};
