import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { GnMonogram } from './BrandAssets';
import { SplashParticlesCanvas } from './CanvasEffects';
import { OFFICIAL_AI_COPILOT_PNG } from '../utils/aiPortalConfig';

interface SplashScreenProps {
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const [progress, setProgress] = useState(0);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const duration = 2300;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (pct < 100) {
        rafId = requestAnimationFrame(tick);
      } else {
        setTimeout(onFinish, 260);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onFinish]);

  return (
    <div
      className="relative flex min-h-screen w-full flex-col items-center justify-between overflow-hidden px-6 py-10 text-white gw-gradient-animated"
      style={{
        backgroundImage:
          'linear-gradient(135deg, #064e3b 0%, #062822 30%, #1e3a8a 65%, #881337 100%)',
      }}
    >
      <SplashParticlesCanvas />

      {/* Subtle top lighting */}
      <div className="pointer-events-none absolute -top-28 left-1/2 h-80 w-[44rem] -translate-x-1/2 rounded-full bg-emerald-400/20 blur-3xl" />

      {/* Skip control (top-right quiet link) */}
      <div className="relative z-10 flex w-full max-w-6xl justify-end">
        <button
          type="button"
          onClick={onFinish}
          className="inline-flex min-h-[44px] items-center gap-1.5 px-3 text-xs font-medium text-emerald-100/80 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-lg"
        >
          <span>Lewati</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Center official transparent GENVAR WORD AI Co-Pilot identity */}
      <div className="relative z-10 flex flex-col items-center justify-center">
        <div className="relative flex items-center justify-center">
          <div className="pointer-events-none absolute h-64 w-64 sm:h-80 sm:w-80 rounded-full bg-gradient-to-tr from-emerald-500/30 via-sky-500/20 to-rose-500/15 blur-3xl" />
          <div className="gw-pulse-glow relative">
            <img
              src={OFFICIAL_AI_COPILOT_PNG}
              alt="GENVAR WORD AI Co-Pilot Resmi"
              className="h-52 w-52 sm:h-64 sm:w-64 object-contain select-none drop-shadow-[0_14px_34px_rgba(16,185,129,0.45)]"
              draggable={false}
              onError={() => setImgError(true)}
              style={{ display: imgError ? 'none' : 'block' }}
            />
            {imgError && (
              <GnMonogram size={172} showText showSubtext={false} idSuffix="splash" />
            )}
          </div>
        </div>

        {/* Futuristic progress bar */}
        <div className="mt-10 w-64 sm:w-80">
          <div className="mb-2 flex items-center justify-between text-xs font-medium text-emerald-100/90 tabular-nums">
            <span>Menyiapkan ruang digital</span>
            <span className="font-mono font-bold text-emerald-300">{progress}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-white/15 backdrop-blur-sm">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-sky-400 to-rose-400 transition-[width] duration-75"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Official PT GENVAR WORD signature */}
      <footer className="relative z-10 text-center">
        <p className="font-display text-sm font-semibold tracking-[0.18em] text-emerald-100/90">
          from PT GENVAR WORD
        </p>
        <p className="mt-1 text-xs text-white/60">
          Ekosistem Media Sosial &amp; Niaga Digital Nusantara
        </p>
      </footer>
    </div>
  );
};
