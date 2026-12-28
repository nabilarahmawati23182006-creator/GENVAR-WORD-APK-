import React, { useEffect, useState } from 'react';
import { FastForward, Sparkles } from 'lucide-react';
import {
  getPortalSchedule,
  OFFICIAL_AI_COPILOT_PNG,
  PORTAL_SCENE_META,
  type PortalMode,
  type PortalScene,
} from '../utils/aiPortalConfig';
import { soundEngine } from '../utils/soundEngine';

interface GenvarAiPortalOpeningProps {
  mode: Exclude<PortalMode, 'skip'>;
  onComplete: () => void;
  onSkip: () => void;
}

const PORTAL_PARTICLES: { left: string; bottom: string; size: number; delay: string; dur: string; dx: string; color: string }[] = [
  { left: '14%', bottom: '18%', size: 6, delay: '0.1s', dur: '2.4s', dx: '-18px', color: '#34d399' },
  { left: '26%', bottom: '24%', size: 4, delay: '0.35s', dur: '2.1s', dx: '14px', color: '#38bdf8' },
  { left: '38%', bottom: '14%', size: 7, delay: '0s', dur: '2.6s', dx: '-8px', color: '#10b981' },
  { left: '48%', bottom: '22%', size: 5, delay: '0.25s', dur: '2.3s', dx: '10px', color: '#e0f2fe' },
  { left: '56%', bottom: '16%', size: 6, delay: '0.15s', dur: '2.5s', dx: '16px', color: '#60a5fa' },
  { left: '66%', bottom: '25%', size: 4, delay: '0.45s', dur: '2.2s', dx: '-12px', color: '#34d399' },
  { left: '78%', bottom: '18%', size: 7, delay: '0.05s', dur: '2.7s', dx: '22px', color: '#38bdf8' },
  { left: '84%', bottom: '28%', size: 4, delay: '0.5s', dur: '2.0s', dx: '-16px', color: '#fb7185' },
  { left: '32%', bottom: '32%', size: 5, delay: '0.6s', dur: '2.5s', dx: '-20px', color: '#6ee7b7' },
  { left: '61%', bottom: '30%', size: 5, delay: '0.2s', dur: '2.3s', dx: '18px', color: '#93c5fd' },
];

/**
 * 5-Scene Futuristic Robot Portal Opening overlay for GENVAR AI Co-Pilot.
 * Uses pure GPU-accelerated CSS transforms/opacity and lightweight SVG/DOM particles.
 * Both robot layers crop directly from the official transparent GENVAR WORD AI Co-Pilot PNG
 * so the authentic Emerald Green & Blue/Red GN mascots remain intact without 3D claims.
 */
export const GenvarAiPortalOpening: React.FC<GenvarAiPortalOpeningProps> = ({
  mode,
  onComplete,
  onSkip,
}) => {
  const [scene, setScene] = useState<PortalScene>(1);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    const schedule = getPortalSchedule(mode);
    const t2 = window.setTimeout(() => setScene(2), schedule.scene2AtMs);
    const t3 = window.setTimeout(() => {
      setScene(3);
      soundEngine.playCoinChime();
    }, schedule.scene3AtMs);
    const t4 = window.setTimeout(() => setScene(4), schedule.scene4AtMs);
    const t5 = window.setTimeout(() => setScene(5), schedule.scene5AtMs);
    const done = window.setTimeout(onComplete, schedule.doneAtMs);

    return () => {
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
      window.clearTimeout(t5);
      window.clearTimeout(done);
    };
  }, [mode, onComplete]);

  const doorsOpen = scene >= 3;
  const handlesLit = scene >= 2;
  const showWelcome = scene >= 4;
  const fadingOut = scene === 5;
  const sceneMeta = PORTAL_SCENE_META[scene];

  return (
    <div
      data-testid="ai-portal-opening"
      data-scene={scene}
      data-mode={mode}
      role="region"
      aria-label="Pembukaan Portal GENVAR AI"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-between overflow-hidden select-none transition-opacity duration-500 ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 44%, #0c3b36 0%, #092b42 32%, #041522 66%, #020c14 100%)',
      }}
    >
      {/* Subtle ambient grid floor perspective */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[36%]"
        style={{
          backgroundImage:
            'linear-gradient(to top, rgba(16,185,129,0.22) 0%, transparent 90%), repeating-linear-gradient(90deg, rgba(52,211,153,0.16) 0px, rgba(52,211,153,0.16) 1px, transparent 1px, transparent 48px), repeating-linear-gradient(0deg, rgba(56,189,248,0.12) 0px, rgba(56,189,248,0.12) 1px, transparent 1px, transparent 32px)',
          transform: 'perspective(460px) rotateX(62deg)',
          transformOrigin: 'bottom center',
        }}
      />

      {/* Top Controls: Scene label & Always-visible Skip Animation button */}
      <div className="relative z-40 flex w-full items-center justify-between px-4 pt-4 sm:px-6 sm:pt-5">
        <div className="flex items-center gap-2 rounded-full border border-emerald-400/35 bg-slate-950/55 px-3 py-1.5 backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-emerald-300" />
          <span className="text-[11px] font-bold tracking-wide text-emerald-100">
            Adegan {scene}/5 · {sceneMeta.label}
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onSkip();
          }}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 text-xs font-extrabold text-white backdrop-blur-md transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
        >
          <span>Lewati Animasi</span>
          <FastForward className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Center Stage: Futuristic Double-Door Portal Cabinet + Dual Official Robots */}
      <div
        className={`relative z-20 flex flex-1 w-full items-center justify-center px-4 transition-transform duration-1000 ease-out ${
          doorsOpen && !showWelcome ? 'scale-[1.06]' : showWelcome ? 'scale-[1.03]' : 'scale-100'
        }`}
      >
        <div className="relative flex w-full max-w-[680px] flex-col items-center">
          {/* Glowing GENVAR WORD Top Portal Arch Header (Scenes 1-3) */}
          <div
            className={`mb-3 flex flex-col items-center text-center transition-all duration-700 ${
              showWelcome ? 'opacity-0 -translate-y-4 pointer-events-none' : 'opacity-100 translate-y-0'
            }`}
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300/45 bg-emerald-950/60 px-4 py-1 text-[11px] font-extrabold tracking-[0.22em] text-emerald-200 shadow-[0_0_24px_rgba(16,185,129,0.45)]">
              <span>GENVAR WORD</span>
              <span className="h-1.5 w-1.5 rounded-full bg-sky-300" />
              <span className="text-sky-200">AI CO-PILOT</span>
            </div>
          </div>

          {/* Portal Cabinet Frame */}
          <div
            className="relative flex w-full max-w-[330px] sm:max-w-[400px] md:max-w-[450px] aspect-[4/3.15] items-center justify-center rounded-[28px] border-2 border-emerald-300/50 bg-[#051a24] p-2 shadow-[0_24px_80px_rgba(16,185,129,0.34),0_0_0_1px_rgba(56,189,248,0.28)]"
            style={{ perspective: '1200px' }}
          >
            {/* Outer glowing frame trim */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute -inset-[3px] rounded-[30px] transition-opacity duration-700 ${
                handlesLit ? 'opacity-100' : 'opacity-45'
              }`}
              style={{
                background:
                  'linear-gradient(135deg, rgba(16,185,129,0.75) 0%, rgba(56,189,248,0.65) 55%, rgba(244,63,94,0.35) 100%)',
                zIndex: -1,
                filter: 'blur(10px)',
              }}
            />

            {/* Realistic floor shadow beneath the portal cabinet */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-7 inset-x-6 h-8 rounded-full bg-black/75 blur-xl"
            />

            {/* Inner AI Chamber (revealed when doors open in Scene 3+) */}
            <div
              className="relative h-full w-full overflow-hidden rounded-[20px]"
              style={{
                background: showWelcome
                  ? 'radial-gradient(circle at 50% 42%, #ffffff 0%, #ecfdf5 42%, #dbeafe 78%, #047857 100%)'
                  : 'radial-gradient(circle at 50% 50%, #34d399 0%, #0ea5e9 34%, #064e3b 72%, #02131c 100%)',
                transition: 'background 700ms ease',
              }}
            >
              {/* Emerald & Blue light rays bursting out (Scene 3+) */}
              {doorsOpen && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden"
                >
                  <div
                    className="gw-portal-ray absolute -top-10 left-1/4 h-[140%] w-16 -rotate-12 bg-gradient-to-b from-emerald-200/75 via-emerald-400/20 to-transparent blur-md"
                  />
                  <div
                    className="gw-portal-ray absolute -top-10 right-1/4 h-[140%] w-16 rotate-12 bg-gradient-to-b from-sky-200/75 via-blue-400/20 to-transparent blur-md"
                    style={{ animationDelay: '0.3s' }}
                  />
                  <div
                    className="gw-portal-ray absolute -top-10 left-1/2 -ml-10 h-[140%] w-20 bg-gradient-to-b from-white/70 via-emerald-200/25 to-transparent blur-lg"
                    style={{ animationDelay: '0.15s' }}
                  />
                </div>
              )}

              {/* Subtle floating particles when portal opens */}
              {doorsOpen &&
                PORTAL_PARTICLES.map((p, idx) => (
                  <span
                    key={idx}
                    aria-hidden="true"
                    className="gw-portal-particle pointer-events-none absolute rounded-full"
                    style={
                      {
                        left: p.left,
                        bottom: p.bottom,
                        width: p.size,
                        height: p.size,
                        backgroundColor: p.color,
                        boxShadow: `0 0 10px ${p.color}`,
                        animationDelay: p.delay,
                        '--gw-dur': p.dur,
                        '--gw-px': p.dx,
                      } as React.CSSProperties
                    }
                  />
                ))}

              {/* Scene 4: Full Official Transparent GENVAR WORD AI Co-Pilot + Welcome Copy */}
              <div
                className={`relative z-10 flex h-full w-full flex-col items-center justify-center px-3 text-center transition-all duration-700 ${
                  showWelcome
                    ? 'opacity-100 scale-100 translate-y-0'
                    : doorsOpen
                    ? 'opacity-65 scale-90 translate-y-2'
                    : 'opacity-0 scale-75'
                }`}
              >
                {!imgFailed ? (
                  <img
                    src={OFFICIAL_AI_COPILOT_PNG}
                    alt="GENVAR WORD AI Co-Pilot Resmi"
                    className="h-[60%] sm:h-[64%] w-auto object-contain select-none"
                    draggable={false}
                    onError={() => setImgFailed(true)}
                  />
                ) : (
                  <div className="mb-2 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-600 to-sky-600 text-white font-display font-black text-2xl shadow-lg">
                    GN
                  </div>
                )}
                <h2
                  className={`mt-1.5 font-display text-sm sm:text-lg font-black tracking-tight transition-colors duration-500 ${
                    showWelcome ? 'text-emerald-950' : 'text-white'
                  }`}
                >
                  SELAMAT DATANG DI GENVAR AI
                </h2>
                <p
                  className={`mt-0.5 text-[11px] sm:text-xs font-semibold transition-colors duration-500 ${
                    showWelcome ? 'text-emerald-800' : 'text-emerald-100'
                  }`}
                >
                  Teman Cerdas untuk Menjelajahi Dunia.
                </p>
              </div>

              {/* Left Futuristic Double Door */}
              <div
                aria-hidden="true"
                className="absolute inset-y-0 left-0 z-20 w-1/2 origin-left rounded-l-[18px] border-r border-emerald-300/60 shadow-2xl transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  transform: doorsOpen
                    ? 'translateX(-96%) rotateY(-18deg)'
                    : 'translateX(0%) rotateY(0deg)',
                  background:
                    'linear-gradient(150deg, #065f46 0%, #047857 42%, #064e3b 100%)',
                }}
              >
                <div className="absolute inset-3 rounded-xl border border-emerald-300/25 bg-[radial-gradient(circle_at_75%_50%,rgba(52,211,153,0.22),transparent_65%)]" />
                {/* Energy door seam light */}
                <div
                  className={`absolute inset-y-8 right-2 w-1.5 rounded-full transition-all duration-500 ${
                    handlesLit
                      ? 'bg-emerald-300 shadow-[0_0_16px_#34d399,0_0_28px_#10b981]'
                      : 'bg-emerald-700/70'
                  }`}
                />
                {/* Synchronized Door Handle Indicator */}
                <div
                  className={`absolute right-4 top-1/2 -translate-y-1/2 h-14 w-3 rounded-full border transition-all duration-500 ${
                    handlesLit
                      ? 'border-white bg-emerald-300 shadow-[0_0_20px_#34d399]'
                      : 'border-emerald-300/40 bg-emerald-900'
                  }`}
                />
              </div>

              {/* Right Futuristic Double Door */}
              <div
                aria-hidden="true"
                className="absolute inset-y-0 right-0 z-20 w-1/2 origin-right rounded-r-[18px] border-l border-sky-300/60 shadow-2xl transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  transform: doorsOpen
                    ? 'translateX(96%) rotateY(18deg)'
                    : 'translateX(0%) rotateY(0deg)',
                  background:
                    'linear-gradient(210deg, #1d4ed8 0%, #0369a1 45%, #0f294a 100%)',
                }}
              >
                <div className="absolute inset-3 rounded-xl border border-sky-300/25 bg-[radial-gradient(circle_at_25%_50%,rgba(56,189,248,0.24),transparent_65%)]" />
                {/* Energy door seam light */}
                <div
                  className={`absolute inset-y-8 left-2 w-1.5 rounded-full transition-all duration-500 ${
                    handlesLit
                      ? 'bg-sky-300 shadow-[0_0_16px_#38bdf8,0_0_28px_#3b82f6]'
                      : 'bg-sky-800/70'
                  }`}
                />
                {/* Synchronized Door Handle Indicator */}
                <div
                  className={`absolute left-4 top-1/2 -translate-y-1/2 h-14 w-3 rounded-full border transition-all duration-500 ${
                    handlesLit
                      ? 'border-white bg-sky-300 shadow-[0_0_20px_#38bdf8]'
                      : 'border-sky-300/40 bg-slate-900'
                  }`}
                />
              </div>
            </div>

            {/* Official Emerald Green Robot (Left) — cropped from official transparent PNG */}
            {!imgFailed && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-1 z-30 h-[82%] sm:h-[90%] aspect-square transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  left:
                    scene === 1
                      ? '-11%'
                      : scene === 2
                      ? '-19%'
                      : scene === 3
                      ? '-35%'
                      : '-44%',
                  transform:
                    scene === 2
                      ? 'translateY(-6px) rotate(4deg)'
                      : scene === 3
                      ? 'translateY(-4px) rotate(-5deg) scale(0.95)'
                      : showWelcome
                      ? 'scale(0.84)'
                      : 'translateY(0px)',
                  opacity: showWelcome ? 0 : 1,
                }}
              >
                <img
                  src={OFFICIAL_AI_COPILOT_PNG}
                  alt=""
                  draggable={false}
                  className="h-full w-full object-contain"
                  style={{
                    clipPath:
                      'polygon(1% 12%, 34% 12%, 34% 46%, 28% 51%, 23% 63%, 20% 78%, 19% 90%, 1% 90%)',
                  }}
                />
              </div>
            )}

            {/* Official Futuristic Blue/Red Robot (Right) — cropped from official transparent PNG */}
            {!imgFailed && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-1 z-30 h-[82%] sm:h-[90%] aspect-square transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  right:
                    scene === 1
                      ? '-11%'
                      : scene === 2
                      ? '-19%'
                      : scene === 3
                      ? '-35%'
                      : '-44%',
                  transform:
                    scene === 2
                      ? 'translateY(-6px) rotate(-4deg)'
                      : scene === 3
                      ? 'translateY(-4px) rotate(5deg) scale(0.95)'
                      : showWelcome
                      ? 'scale(0.84)'
                      : 'translateY(0px)',
                  opacity: showWelcome ? 0 : 1,
                }}
              >
                <img
                  src={OFFICIAL_AI_COPILOT_PNG}
                  alt=""
                  draggable={false}
                  className="h-full w-full object-contain"
                  style={{
                    clipPath:
                      'polygon(66% 12%, 99% 12%, 99% 90%, 80% 90%, 79% 76%, 75% 62%, 70% 51%, 66% 46%)',
                  }}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Progress Dots & Status Copy */}
      <footer className="relative z-40 flex flex-col items-center gap-2.5 pb-6 px-4 text-center">
        <p className="text-xs font-medium text-emerald-100/90 max-w-md">
          {sceneMeta.subline}
        </p>
        <div className="flex items-center gap-2" aria-hidden="true">
          {([1, 2, 3, 4, 5] as PortalScene[]).map((step) => (
            <span
              key={step}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                step === scene
                  ? 'w-7 bg-gradient-to-r from-emerald-400 to-sky-400'
                  : step < scene
                  ? 'w-3 bg-emerald-400/75'
                  : 'w-2 bg-white/25'
              }`}
            />
          ))}
        </div>
      </footer>
    </div>
  );
};
