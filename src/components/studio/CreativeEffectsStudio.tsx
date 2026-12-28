import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Mic,
  Pause,
  Play,
  Sparkles,
} from 'lucide-react';
import {
  STUDIO_EFFECTS_PRESETS,
  type EffectPreset,
} from '../../utils/creativeStudioLogic';
import { soundEngine } from '../../utils/soundEngine';

interface CreativeEffectsStudioProps {
  activePreset: EffectPreset;
  effectIntensity: number;
  onSelectPreset: (preset: EffectPreset) => void;
  onChangeIntensity: (value: number) => void;
  onToast: (msg: string) => void;
}

const GROUP_LABELS: { id: EffectPreset['group']; label: string }[] = [
  { id: 'beauty', label: 'Beauty' },
  { id: 'color', label: 'Warna' },
  { id: 'visual', label: 'Visual' },
  { id: 'video', label: 'Video' },
  { id: 'background', label: 'Latar' },
  { id: 'ar', label: 'AR/Wajah' },
  { id: 'visualizer', label: 'Visualizer' },
];

export const CreativeEffectsStudio: React.FC<CreativeEffectsStudioProps> = ({
  activePreset,
  effectIntensity,
  onSelectPreset,
  onChangeIntensity,
  onToast,
}) => {
  const [group, setGroup] = useState<EffectPreset['group']>('color');
  const [vizMode, setVizMode] = useState<'bars' | 'wave'>('bars');
  const [vizActive, setVizActive] = useState(false);
  const [vizSource, setVizSource] = useState<'synth' | 'mic'>('synth');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);

  const stopVisualizer = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    try {
      oscRef.current?.stop();
    } catch {
      // ignore
    }
    oscRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    audioCtxRef.current?.close().catch(() => {});
    audioCtxRef.current = null;
    setVizActive(false);
  };

  useEffect(() => {
    return () => stopVisualizer();
  }, []);

  const startVisualizer = async (mode: 'synth' | 'mic') => {
    stopVisualizer();
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      onToast('Web Audio API tidak tersedia di perangkat ini.');
      return;
    }

    try {
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;

      if (mode === 'mic') {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;
        const src = ctx.createMediaStreamSource(stream);
        src.connect(analyser);
      } else {
        const osc = ctx.createOscillator();
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        const mainGain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.value = 130;
        lfo.frequency.value = 3.5;
        lfoGain.gain.value = 85;
        mainGain.gain.value = 0.08;
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        osc.connect(mainGain);
        mainGain.connect(analyser);
        mainGain.connect(ctx.destination);
        osc.start();
        lfo.start();
        oscRef.current = osc;
      }

      setVizSource(mode);
      setVizActive(true);

      const data = new Uint8Array(analyser.frequencyBinCount);
      const draw = () => {
        const canvas = canvasRef.current;
        const c = canvas?.getContext('2d');
        if (!canvas || !c) return;
        c.fillStyle = '#050c17';
        c.fillRect(0, 0, canvas.width, canvas.height);

        if (vizMode === 'bars') {
          analyser.getByteFrequencyData(data);
          const barW = canvas.width / data.length;
          for (let i = 0; i < data.length; i++) {
            const h = (data[i] / 255) * (canvas.height - 12);
            const g = c.createLinearGradient(0, canvas.height, 0, 0);
            g.addColorStop(0, '#10b981');
            g.addColorStop(0.55, '#1d4ed8');
            g.addColorStop(1, '#e11d48');
            c.fillStyle = g;
            c.fillRect(i * barW + 2, canvas.height - h, Math.max(2, barW - 4), h);
          }
        } else {
          analyser.getByteTimeDomainData(data);
          c.strokeStyle = '#10b981';
          c.lineWidth = 2.5;
          c.beginPath();
          const slice = canvas.width / data.length;
          for (let i = 0; i < data.length; i++) {
            const y = (data[i] / 255) * canvas.height;
            if (i === 0) c.moveTo(0, y);
            else c.lineTo(i * slice, y);
          }
          c.stroke();
        }
        rafRef.current = requestAnimationFrame(draw);
      };
      draw();
    } catch {
      onToast(mode === 'mic' ? 'Izin mikrofon ditolak.' : 'Gagal memulai visualizer audio.');
      stopVisualizer();
    }
  };

  const presetsInGroup = STUDIO_EFFECTS_PRESETS.filter((p) => p.group === group);

  return (
    <div className="space-y-3">
      {/* Live Preview Strip */}
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#050c17] p-4">
        <div
          className="relative h-36 w-full overflow-hidden rounded-xl bg-gradient-to-br from-emerald-700 via-blue-800 to-rose-700 flex items-center justify-center transition-all"
          style={{
            filter: activePreset.supportedInBrowser && effectIntensity >= 10 ? activePreset.cssFilter : 'none',
          }}
        >
          <div className="text-center text-white drop-shadow">
            <Sparkles className="mx-auto h-7 w-7 text-emerald-200 mb-1" />
            <p className="font-display text-sm font-black">{activePreset.name}</p>
            <p className="text-[11px] text-white/80">Intensitas {effectIntensity}%</p>
          </div>
          {activePreset.overlayClass && (
            <div className={`pointer-events-none absolute inset-0 ${activePreset.overlayClass}`} />
          )}
        </div>

        <label className="mt-3 block space-y-1 text-xs">
          <div className="flex justify-between text-slate-300">
            <span>Intensitas Efek</span>
            <span className="font-mono text-emerald-300">{effectIntensity}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={effectIntensity}
            onChange={(e) => onChangeIntensity(Number(e.target.value))}
            className="w-full accent-emerald-500"
          />
        </label>
      </div>

      {/* Category Pills */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {GROUP_LABELS.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => setGroup(g.id)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
              group === g.id
                ? 'bg-emerald-600 text-white'
                : 'border border-white/10 bg-[#0b192d] text-slate-300 hover:bg-white/10'
            }`}
          >
            {g.label}
          </button>
        ))}
      </div>

      {/* Presets Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {presetsInGroup.map((p) => {
          const active = p.id === activePreset.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                if (!p.supportedInBrowser) {
                  onToast(p.supportNote || 'Efek ini membutuhkan build Android Native.');
                  return;
                }
                onSelectPreset(p);
                onToast(`Efek "${p.name}" diterapkan.`);
              }}
              className={`rounded-2xl border p-2.5 text-left transition ${
                active
                  ? 'border-emerald-400 bg-emerald-500/20'
                  : 'border-white/10 bg-[#0b192d] hover:bg-white/5'
              }`}
            >
              <div
                className="mb-2 h-11 w-full rounded-lg bg-gradient-to-tr from-emerald-600 via-sky-600 to-rose-500"
                style={{ filter: p.cssFilter }}
              />
              <div className="flex items-start justify-between gap-1">
                <p className="text-[11px] font-extrabold text-white leading-tight">{p.name}</p>
                {p.supportedInBrowser ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                ) : (
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                )}
              </div>
              {p.supportNote && (
                <p className="mt-1 text-[9.5px] leading-snug text-amber-200/90">
                  {p.supportNote}
                </p>
              )}
            </button>
          );
        })}
      </div>

      {/* Real Web Audio API Music Visualizer */}
      <div className="rounded-2xl border border-white/10 bg-[#0b192d] p-3.5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-white">
            <Activity className="h-4 w-4 text-emerald-400" />
            <span>Music Visualizer Real-Time (Web Audio API)</span>
          </div>
          <div className="flex gap-1">
            {(['bars', 'wave'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setVizMode(m)}
                className={`rounded-lg px-2 py-1 text-[10px] font-bold uppercase ${
                  vizMode === m ? 'bg-sky-600 text-white' : 'bg-white/5 text-slate-300'
                }`}
              >
                {m === 'bars' ? 'Spectrum' : 'Waveform'}
              </button>
            ))}
          </div>
        </div>

        <canvas
          ref={canvasRef}
          width={420}
          height={96}
          className="h-24 w-full rounded-xl border border-white/10 bg-[#050c17]"
        />

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => (vizActive && vizSource === 'synth' ? stopVisualizer() : startVisualizer('synth'))}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold ${
              vizActive && vizSource === 'synth'
                ? 'bg-rose-600 text-white'
                : 'bg-emerald-600 text-white hover:bg-emerald-500'
            }`}
          >
            {vizActive && vizSource === 'synth' ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{vizActive && vizSource === 'synth' ? 'Hentikan Demo Audio' : 'Putar Demo Visualizer'}</span>
          </button>
          <button
            type="button"
            onClick={() => (vizActive && vizSource === 'mic' ? stopVisualizer() : startVisualizer('mic'))}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold ${
              vizActive && vizSource === 'mic'
                ? 'bg-rose-600 text-white'
                : 'border border-sky-400/40 bg-sky-600/20 text-sky-200 hover:bg-sky-600/30'
            }`}
          >
            <Mic className="h-3.5 w-3.5" />
            <span>{vizActive && vizSource === 'mic' ? 'Matikan Mikrofon' : 'Visualizer Mikrofon'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
