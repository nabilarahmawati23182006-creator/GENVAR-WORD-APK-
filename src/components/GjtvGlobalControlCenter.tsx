import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Camera,
  CheckCircle2,
  Database,
  Download,
  FileText,
  Globe2,
  HardDrive,
  Lock,
  MessageSquare,
  Monitor,
  Radio,
  Search,
  Send,
  ShieldCheck,
  Sliders,
  Sparkles,
  Tv,
  Users,
  Video,
  Volume2,
  X,
} from 'lucide-react';
import {
  CREW_17_DEPARTMENTS,
  DATABASE_29_TABLES,
  GJTV_32_MODULES,
  GJTV_CHANNELS,
  type ControlModuleDef,
} from '../data/gjtvData';
import { soundEngine } from '../utils/soundEngine';

export interface McrBroadcastState {
  runningText: string;
  emergencySlate: boolean;
  commercialBreak: boolean;
  activeCam: 1 | 2 | 3 | 4;
  isRecording: boolean;
  audioLevel: number;
  failoverActive: boolean;
}

interface GjtvGlobalControlCenterProps {
  isOpen: boolean;
  mcrState: McrBroadcastState;
  onUpdateMcr: (patch: Partial<McrBroadcastState>) => void;
  onClose: () => void;
}

export const GjtvGlobalControlCenter: React.FC<GjtvGlobalControlCenterProps> = ({
  isOpen,
  mcrState,
  onUpdateMcr,
  onClose,
}) => {
  const [activeModId, setActiveModId] = useState<number>(1);
  const [searchMod, setSearchMod] = useState('');
  const [activeDivision, setActiveDivision] = useState<string>('Semua');

  // Interactive operational states
  const [sceneStatuses, setSceneStatuses] = useState<Record<string, 'Belum dimulai' | 'Persiapan' | 'Sedang syuting' | 'Selesai'>>({
    'Adegan 1 — Pembukaan Berita': 'Selesai',
    'Adegan 2 — Wawancara Studio': 'Sedang syuting',
    'Adegan 3 — Laporan Lapangan': 'Persiapan',
    'Adegan 4 — Penutupan Malam': 'Belum dimulai',
  });
  const [qcStatuses, setQcStatuses] = useState<Record<string, 'Lulus' | 'Revisi' | 'Gagal' | 'Menunggu'>>({
    'Bad Guys 2 — Ep 10 Master 4K': 'Lulus',
    'Roh Halu — Ep 8 Subtitle ID': 'Lulus',
    'Main Belakang — Ep 12 Audio Mix': 'Revisi',
    'BRI Super League Feed B': 'Menunggu',
  });
  const [scriptTemplate, setScriptTemplate] = useState<'Sinetron' | 'Film' | 'Komedi' | 'Podcast' | 'Berita' | 'Musik'>('Sinetron');
  const [scriptDraft, setScriptDraft] = useState(
    'SCENE 1 — INT. STUDIO GJTV HD - MALAM\nPresenter membuka siaran langsung dengan pencahayaan Emerald profesional.\nCUT TO: Kamera 2 Close-Up.'
  );
  const [intercomMessages, setIntercomMessages] = useState([
    { from: 'Sutradara', text: 'Kamera 2 siap close-up dalam 10 detik.' },
    { from: 'MCR Operator', text: 'Running text & graphic bug sudah masuk PGM.' },
    { from: 'Audio Engineer', text: 'Level audio stabil di -14 LUFS.' },
  ]);
  const [intercomInput, setIntercomInput] = useState('');
  const [aiIdeaResult, setAiIdeaResult] = useState('');
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const divisions = useMemo(
    () => ['Semua', ...Array.from(new Set(GJTV_32_MODULES.map((m) => m.division)))],
    []
  );

  const filteredModules = useMemo(() => {
    const q = searchMod.trim().toLowerCase();
    return GJTV_32_MODULES.filter((m) => {
      if (activeDivision !== 'Semua' && m.division !== activeDivision) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.summary.toLowerCase().includes(q) ||
        String(m.id).includes(q)
      );
    });
  }, [activeDivision, searchMod]);

  const activeMod: ControlModuleDef =
    GJTV_32_MODULES.find((m) => m.id === activeModId) || GJTV_32_MODULES[0];

  if (!isOpen) return null;

  const notify = (msg: string) => {
    setExportNotice(msg);
    setTimeout(() => setExportNotice(null), 2600);
  };

  const handleExportCsv = () => {
    const header = 'ID,Modul,Divisi,Status,Ringkasan\n';
    const rows = GJTV_32_MODULES.map(
      (m) => `${m.id},"${m.name}","${m.division}","${m.status}","${m.summary}"`
    ).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'GJTV_HD_32_Modul_Laporan.csv';
    a.click();
    URL.revokeObjectURL(url);
    notify('Laporan CSV 32 Modul berhasil diekspor!');
  };

  const sendIntercom = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = intercomInput.trim();
    if (!clean) return;
    soundEngine.playClick();
    setIntercomMessages((prev) => [...prev, { from: 'Anda (Control)', text: clean }]);
    setIntercomInput('');
  };

  const statusColor = (st: ControlModuleDef['status']) =>
    st === 'Aktif'
      ? 'bg-emerald-100 text-[#047857]'
      : st === 'Siaga'
      ? 'bg-amber-100 text-amber-800'
      : st === 'Terjadwal'
      ? 'bg-sky-100 text-sky-800'
      : 'bg-slate-200 text-slate-700';

  return (
    <div
      className="fixed inset-0 z-[80] flex flex-col bg-slate-50 text-slate-900 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="GJTV HD Global Control Center 32 Modul"
    >
      {/* Top Broadcast Bar */}
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-200 bg-white px-4 py-3 shrink-0 shadow-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onClose}
            aria-label="Kembali ke Portal GJTV HD"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-[#047857] hover:bg-emerald-100"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-2.5 w-2.5 rounded-full bg-[#10b981] animate-pulse" />
              <h2 className="truncate text-sm sm:text-base font-black text-slate-900">
                GJTV HD — GLOBAL CONTROL CENTER
              </h2>
            </div>
            <p className="truncate text-[11px] font-semibold text-[#059669]">
              32 Modul Penyiaran Internasional · 17 Departemen Kru · 29 Tabel Data
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`hidden sm:inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-black ${
              mcrState.emergencySlate
                ? 'bg-amber-100 text-amber-800'
                : 'bg-emerald-100 text-[#047857]'
            }`}
          >
            <Radio className="h-3 w-3" />
            {mcrState.emergencySlate ? 'EMERGENCY SLATE' : 'ON AIR · PGM'}
          </span>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1 rounded-full bg-[#059669] px-3 py-1.5 text-[11px] font-extrabold text-white hover:bg-[#047857]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Ekspor CSV</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Control Center"
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-slate-100"
          >
            <X className="h-5 w-5 text-slate-600" />
          </button>
        </div>
      </header>

      {exportNotice && (
        <div className="fixed right-4 top-16 z-[85] rounded-xl bg-[#047857] px-4 py-2 text-xs font-bold text-white shadow-xl">
          {exportNotice}
        </div>
      )}

      {/* Main Split Layout: Sidebar 32 Modules + Active Operational Workspace */}
      <div className="flex flex-1 flex-col md:flex-row overflow-hidden">
        {/* Module Directory Sidebar */}
        <aside className="flex w-full md:w-80 lg:w-96 flex-col border-b md:border-b-0 md:border-r border-slate-200 bg-white max-h-[34dvh] md:max-h-none shrink-0">
          <div className="p-3 space-y-2 border-b border-slate-100">
            <div className="flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2">
              <Search className="h-4 w-4 text-slate-400 shrink-0" />
              <input
                type="text"
                value={searchMod}
                onChange={(e) => setSearchMod(e.target.value)}
                placeholder="Cari modul 1–32 (MCR, PCR, QC...)"
                className="flex-1 bg-transparent text-xs focus:outline-none"
              />
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-0.5 scrollbar-hide">
              {divisions.map((div) => (
                <button
                  key={div}
                  type="button"
                  onClick={() => setActiveDivision(div)}
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold transition ${
                    activeDivision === div
                      ? 'bg-[#059669] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-emerald-50'
                  }`}
                >
                  {div === 'Semua' ? 'Semua (32)' : div.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {filteredModules.map((mod) => {
              const selected = mod.id === activeMod.id;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setActiveModId(mod.id);
                  }}
                  className={`flex w-full items-start gap-2.5 px-3 py-2.5 text-left transition ${
                    selected ? 'bg-emerald-50 border-l-4 border-[#059669]' : 'hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[10px] font-black tabular-nums ${
                      selected ? 'bg-[#059669] text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {mod.id}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <p className="truncate text-xs font-extrabold text-slate-900">{mod.name}</p>
                      <span className={`shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-black ${statusColor(mod.status)}`}>
                        {mod.status === 'Belum Terhubung' ? 'Unlinked' : mod.status}
                      </span>
                    </div>
                    <p className="truncate text-[10px] text-slate-500">{mod.division}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Active Module Workspace */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* Active Module Header Card */}
          <div className="rounded-3xl border border-emerald-200 bg-white p-5 shadow-xs flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-[#059669] px-2 py-0.5 text-[10px] font-black text-white">
                  MODUL #{activeMod.id}
                </span>
                <span className="text-[11px] font-bold text-slate-500">{activeMod.division}</span>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-black ${statusColor(activeMod.status)}`}>
                  {activeMod.status}
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-black text-slate-900">{activeMod.name}</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{activeMod.summary}</p>
            </div>
          </div>

          {/* ── MODUL 1: Global Control Center Overview ── */}
          {activeMod.id === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  { label: 'Total Saluran Aktif', value: `${GJTV_CHANNELS.length}`, icon: Tv },
                  { label: 'Studio & Kontrol', value: '8 Studio', icon: Monitor },
                  { label: 'Status Server CDN', value: '99.98% Online', icon: Activity },
                  { label: 'Departemen Kru', value: '17 Divisi', icon: Users },
                ].map((k) => {
                  const Icon = k.icon;
                  return (
                    <div key={k.label} className="rounded-2xl border border-emerald-100 bg-white p-4">
                      <Icon className="h-5 w-5 text-[#059669]" />
                      <p className="mt-2 text-[11px] font-semibold text-slate-500">{k.label}</p>
                      <p className="text-lg font-black text-[#047857]">{k.value}</p>
                    </div>
                  );
                })}
              </div>
              <div className="rounded-2xl bg-[#022c22] p-4 text-white">
                <p className="text-xs font-extrabold text-emerald-300 mb-3">Multi-Monitor Saluran Unggulan</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {GJTV_CHANNELS.slice(0, 8).map((c) => (
                    <div key={c.id} className="rounded-xl border border-emerald-400/30 bg-black/40 p-2.5">
                      <div className="flex items-center justify-between text-[9px] font-black">
                        <span className="text-emerald-300">ON AIR</span>
                        <span className="text-white/70">{c.hdLabel}</span>
                      </div>
                      <p className="mt-1 text-xs font-black truncate">{c.name}</p>
                      <p className="text-[10px] text-white/65 truncate">{c.show}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── MODUL 2: Master Control Room (MCR) ── */}
          {activeMod.id === 2 && (
            <div className="space-y-4">
              <div className="rounded-3xl bg-[#021710] p-5 text-white border border-emerald-400/40 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-[#059669] px-3 py-1 text-[10px] font-black">
                    PGM OUTPUT — KAMERA {mcrState.activeCam}
                  </span>
                  <span className="text-xs font-mono text-emerald-300">
                    Audio Level: {mcrState.audioLevel}%
                  </span>
                </div>
                <div className="aspect-video rounded-2xl border border-white/15 bg-gradient-to-br from-[#064e3b] via-[#047857] to-[#022c22] flex flex-col items-center justify-center p-4 text-center relative overflow-hidden">
                  {mcrState.emergencySlate ? (
                    <div className="space-y-2">
                      <AlertTriangle className="mx-auto h-10 w-10 text-amber-300" />
                      <p className="text-lg font-black text-amber-200">EMERGENCY SLATE AKTIF</p>
                      <p className="text-xs text-white/80">Mohon tunggu, siaran akan segera kembali normal.</p>
                    </div>
                  ) : mcrState.commercialBreak ? (
                    <div className="space-y-2">
                      <Tv className="mx-auto h-10 w-10 text-emerald-200" />
                      <p className="text-lg font-black">JEDA IKLAN / COMMERCIAL BREAK</p>
                      <p className="text-xs text-white/80">Slot sponsor PT GENVAR WORD sedang tayang.</p>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-emerald-200">LIVE FEED — BRI SUPER LEAGUE</p>
                      <p className="text-lg font-black">PERSIB VS BHAYANGKARA LAMPUNG FC</p>
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 bg-black/75 px-3 py-1.5 text-left text-[11px] font-bold text-emerald-200 truncate">
                    ● {mcrState.runningText}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2">
                  <span className="text-xs font-extrabold text-slate-900">
                    Editor Running Text (Live ke Player GJTV HD)
                  </span>
                  <input
                    type="text"
                    value={mcrState.runningText}
                    onChange={(e) => onUpdateMcr({ runningText: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs focus:border-[#059669] focus:outline-none"
                  />
                </label>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5">
                  <span className="text-xs font-extrabold text-slate-900 block">Kontrol MCR Cepat</span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onUpdateMcr({ emergencySlate: !mcrState.emergencySlate })}
                      className={`rounded-full px-3.5 py-2 text-xs font-extrabold transition ${
                        mcrState.emergencySlate
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-slate-100 text-slate-700 hover:bg-amber-50'
                      }`}
                    >
                      {mcrState.emergencySlate ? 'Matikan Emergency Slate' : 'Aktifkan Emergency Slate'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateMcr({ commercialBreak: !mcrState.commercialBreak })}
                      className={`rounded-full px-3.5 py-2 text-xs font-extrabold transition ${
                        mcrState.commercialBreak
                          ? 'bg-[#059669] text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-emerald-50'
                      }`}
                    >
                      {mcrState.commercialBreak ? 'Selesai Jeda Iklan' : 'Putar Commercial Break'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── MODUL 3: Production Control Room (PCR) Multi-Cam ── */}
          {activeMod.id === 3 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {([1, 2, 3, 4] as const).map((cam) => {
                  const active = mcrState.activeCam === cam;
                  return (
                    <button
                      key={cam}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onUpdateMcr({ activeCam: cam });
                      }}
                      className={`rounded-2xl border-2 p-4 text-left transition ${
                        active
                          ? 'border-[#059669] bg-[#022c22] text-white shadow-lg'
                          : 'border-slate-200 bg-white text-slate-900 hover:border-emerald-300'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] font-black">
                        <span className="inline-flex items-center gap-1">
                          <Camera className="h-3.5 w-3.5" /> CAM {cam}
                        </span>
                        <span className={active ? 'text-emerald-300' : 'text-slate-400'}>
                          {active ? 'PGM ACTIVE' : 'PREVIEW'}
                        </span>
                      </div>
                      <p className="mt-2 text-xs font-bold">
                        {cam === 1
                          ? 'Wide Shot — Panggung Utama'
                          : cam === 2
                          ? 'Close-Up — Host / Presenter'
                          : cam === 3
                          ? 'Crane / Overhead Studio'
                          : 'Audience / Lapangan Feed'}
                      </p>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => onUpdateMcr({ isRecording: !mcrState.isRecording })}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-black text-white shadow ${
                  mcrState.isRecording ? 'bg-amber-600' : 'bg-[#059669]'
                }`}
              >
                <Video className="h-4 w-4" />
                <span>{mcrState.isRecording ? 'REC AKTIF — Hentikan Rekaman' : 'Mulai Recording PCR'}</span>
              </button>
            </div>
          )}

          {/* ── MODUL 6: Audio Mixer & Lighting ── */}
          {activeMod.id === 6 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
              <div className="flex items-center gap-2 text-[#047857]">
                <Volume2 className="h-5 w-5" />
                <h4 className="text-sm font-black">Audio Mixer &amp; Master Volume</h4>
              </div>
              <label className="block space-y-1.5">
                <div className="flex justify-between text-xs font-bold">
                  <span>Master Program Output</span>
                  <span className="text-[#059669]">{mcrState.audioLevel}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={mcrState.audioLevel}
                  onChange={(e) => onUpdateMcr({ audioLevel: Number(e.target.value) })}
                  className="w-full accent-[#059669]"
                />
              </label>
              <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-bold">
                {['Warm Key Light', 'Emerald Rim Studio', 'News Neutral 5600K'].map((sc) => (
                  <button
                    key={sc}
                    type="button"
                    onClick={() => notify(`Scene lighting "${sc}" diterapkan!`)}
                    className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-[#047857] hover:bg-emerald-100"
                  >
                    {sc}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ── MODUL 4 & 7: Filming & Scene Status Board ── */}
          {(activeMod.id === 4 || activeMod.id === 7) && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
              <h4 className="text-sm font-black text-slate-900">Status Adegan Real-Time</h4>
              <div className="space-y-2">
                {Object.entries(sceneStatuses).map(([scene, st]) => (
                  <div
                    key={scene}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5"
                  >
                    <span className="text-xs font-bold text-slate-900">{scene}</span>
                    <button
                      type="button"
                      onClick={() => {
                        const order: ('Belum dimulai' | 'Persiapan' | 'Sedang syuting' | 'Selesai')[] = [
                          'Belum dimulai',
                          'Persiapan',
                          'Sedang syuting',
                          'Selesai',
                        ];
                        const next = order[(order.indexOf(st) + 1) % order.length];
                        setSceneStatuses((prev) => ({ ...prev, [scene]: next }));
                      }}
                      className={`rounded-full px-3 py-1 text-[10px] font-black ${
                        st === 'Selesai'
                          ? 'bg-[#059669] text-white'
                          : st === 'Sedang syuting'
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-white border border-slate-200 text-slate-700'
                      }`}
                    >
                      {st} ↻
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── MODUL 8: Scriptwriting & Storyboard ── */}
          {activeMod.id === 8 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {(['Sinetron', 'Film', 'Komedi', 'Podcast', 'Berita', 'Musik'] as const).map((tpl) => (
                  <button
                    key={tpl}
                    type="button"
                    onClick={() => {
                      setScriptTemplate(tpl);
                      setScriptDraft(`TEMPLATE ${tpl.toUpperCase()} — GJTV HD\nSCENE 1: Pembukaan Studio\nDIALOG: Selamat datang pemirsa di seluruh dunia!`);
                    }}
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      scriptTemplate === tpl ? 'bg-[#059669] text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {tpl}
                  </button>
                ))}
              </div>
              <textarea
                value={scriptDraft}
                onChange={(e) => setScriptDraft(e.target.value)}
                rows={6}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs focus:border-[#059669] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => notify('Naskah & storyboard disimpan ke arsip produksi!')}
                className="rounded-full bg-[#059669] px-4 py-2 text-xs font-extrabold text-white"
              >
                Simpan Naskah
              </button>
            </div>
          )}

          {/* ── MODUL 14: Crew Management (17 Departments) ── */}
          {activeMod.id === 14 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
              <h4 className="text-sm font-black text-slate-900">17 Departemen Kru Resmi GJTV HD</h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {CREW_17_DEPARTMENTS.map((dept, i) => (
                  <div key={dept} className="rounded-xl border border-emerald-100 bg-emerald-50/50 px-3 py-2">
                    <p className="text-[10px] font-bold text-[#059669]">Dept #{i + 1}</p>
                    <p className="text-xs font-extrabold text-slate-900">{dept}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── MODUL 19: Quality Control (QC) ── */}
          {activeMod.id === 19 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
              <h4 className="text-sm font-black text-slate-900">Antrean Pemeriksaan Teknis QC</h4>
              <div className="space-y-2">
                {Object.entries(qcStatuses).map(([item, st]) => (
                  <div key={item} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5">
                    <span className="text-xs font-bold text-slate-900">{item}</span>
                    <button
                      type="button"
                      onClick={() => {
                        const nextOrder: ('Lulus' | 'Revisi' | 'Gagal' | 'Menunggu')[] = [
                          'Lulus',
                          'Revisi',
                          'Gagal',
                          'Menunggu',
                        ];
                        const next = nextOrder[(nextOrder.indexOf(st) + 1) % nextOrder.length];
                        setQcStatuses((prev) => ({ ...prev, [item]: next }));
                      }}
                      className={`rounded-full px-3 py-1 text-[10px] font-black ${
                        st === 'Lulus'
                          ? 'bg-[#059669] text-white'
                          : st === 'Revisi'
                          ? 'bg-amber-400 text-slate-950'
                          : st === 'Gagal'
                          ? 'bg-rose-600 text-white'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {st} ↻
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── MODUL 21: Communication & Intercom Center ── */}
          {activeMod.id === 21 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
              <div className="flex items-center gap-2 text-[#047857]">
                <MessageSquare className="h-4 w-4" />
                <h4 className="text-sm font-black">Intercom Kru Real-Time</h4>
              </div>
              <div className="max-h-56 overflow-y-auto space-y-2">
                {intercomMessages.map((m, i) => (
                  <div key={i} className="rounded-xl bg-emerald-50/70 px-3 py-2 text-xs">
                    <span className="font-black text-[#047857]">{m.from}: </span>
                    <span className="text-slate-700">{m.text}</span>
                  </div>
                ))}
              </div>
              <form onSubmit={sendIntercom} className="flex gap-2">
                <input
                  type="text"
                  value={intercomInput}
                  onChange={(e) => setIntercomInput(e.target.value)}
                  placeholder="Kirim instruksi ke seluruh kru..."
                  className="flex-1 rounded-full bg-slate-100 px-3.5 py-2 text-xs focus:outline-none"
                />
                <button type="submit" className="flex h-9 w-9 items-center justify-center rounded-full bg-[#059669] text-white">
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
          )}

          {/* ── MODUL 26: Disaster Recovery & Failover ── */}
          {activeMod.id === 26 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
              <div className="flex items-center gap-2 text-[#047857]">
                <ShieldCheck className="h-5 w-5" />
                <h4 className="text-sm font-black">Continuity &amp; Backup Failover</h4>
              </div>
              <p className="text-xs text-slate-600">
                Server utama &amp; jalur cadangan siap berpindah otomatis bila terjadi gangguan jaringan.
              </p>
              <button
                type="button"
                onClick={() => {
                  onUpdateMcr({ failoverActive: !mcrState.failoverActive });
                  notify(!mcrState.failoverActive ? 'Failover jalur cadangan diaktifkan!' : 'Kembali ke server utama.');
                }}
                className={`rounded-full px-5 py-2.5 text-xs font-black text-white ${
                  mcrState.failoverActive ? 'bg-amber-600' : 'bg-[#059669]'
                }`}
              >
                {mcrState.failoverActive ? 'Failover CADANGAN Aktif — Kembalikan Utama' : 'Aktifkan Failover Cadangan'}
              </button>
            </div>
          )}

          {/* ── MODUL 27: AI Assistant Lokal (Tanpa API Eksternal) ── */}
          {activeMod.id === 27 && (
            <div className="rounded-2xl border border-emerald-200 bg-white p-5 space-y-3">
              <div className="flex items-center gap-2 text-[#047857]">
                <Sparkles className="h-5 w-5" />
                <h4 className="text-sm font-black">Asisten Ide Naskah &amp; Rundown GJTV HD</h4>
              </div>
              <div className="flex flex-wrap gap-2">
                {['Ide Sinetron Prime Time', 'Rundown Podcast 60 Menit', 'Konsep Komedi Nusantara'].map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() =>
                      setAiIdeaResult(
                        `${prompt}:\n1. Hook Pembuka (0–3 mnt) — Visual tajam & konflik utama.\n2. Segmen Inti (3–25 mnt) — Dialog dinamis & transisi Kamera 2.\n3. Interaksi Penonton / Sponsor (25–30 mnt).\n4. Klimaks & Teaser Episode Berikutnya.`
                      )
                    }
                    className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-[#047857] hover:bg-emerald-100"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
              {aiIdeaResult && (
                <pre className="whitespace-pre-wrap rounded-xl bg-slate-50 p-3 text-xs text-slate-800 border border-slate-200">
                  {aiIdeaResult}
                </pre>
              )}
            </div>
          )}

          {/* ── MODUL 31: 29 Structured Database Schema Modules ── */}
          {activeMod.id === 31 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
              <div className="flex items-center gap-2 text-[#047857]">
                <Database className="h-5 w-5" />
                <h4 className="text-sm font-black">29 Tabel Data Penyiaran Terstruktur</h4>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                {DATABASE_29_TABLES.map((tbl, i) => (
                  <div key={tbl} className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-xs font-mono font-bold text-slate-800">
                    <span className="text-[#059669] mr-1">{i + 1}.</span>
                    {tbl}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── MODUL 32: Final Testing & Hardware Status (Honest Status) ── */}
          {activeMod.id === 32 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
              <h4 className="text-sm font-black text-slate-900">Status Uji Alur &amp; Perangkat Keras Eksternal</h4>
              <div className="space-y-2">
                {[
                  { name: 'Portal GJTV HD & 3-Kolom TV Nasional', state: 'Teruji & Aktif', ok: true },
                  { name: 'MCR Running Text / Emergency Slate Sync', state: 'Teruji & Aktif', ok: true },
                  { name: 'Watchlist & Langganan Penyimpanan Lokal', state: 'Teruji & Aktif', ok: true },
                  { name: 'Video Switcher Fisik (ATEM / SDI / HDMI)', state: 'Belum Terhubung', ok: false },
                  { name: 'Encoder Hardware RTMP Rak Studio', state: 'Belum Terhubung', ok: false },
                  { name: 'Konsol Audio Mixer Fisik (USB/Dante)', state: 'Belum Terhubung', ok: false },
                ].map((t) => (
                  <div key={t.name} className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5 text-xs">
                    <span className="font-bold text-slate-800">{t.name}</span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-black ${
                        t.ok ? 'bg-emerald-100 text-[#047857]' : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {t.ok ? <CheckCircle2 className="h-3 w-3" /> : <HardDrive className="h-3 w-3" />}
                      {t.state}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Clean Executive Summary Panel for remaining modules ── */}
          {![1, 2, 3, 4, 6, 7, 8, 14, 19, 21, 26, 27, 31, 32].includes(activeMod.id) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { label: 'Status Operasional', value: activeMod.status, icon: Sliders },
                { label: 'Cakupan Jaringan', value: '6 Benua / Indonesia', icon: Globe2 },
                { label: 'Akses Keamanan', value: 'RBAC & Audit Aktif', icon: Lock },
                { label: 'Dokumen / Log', value: 'Siap Ekspor CSV', icon: FileText },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <div key={card.label} className="rounded-2xl border border-slate-200 bg-white p-4">
                    <Icon className="h-5 w-5 text-[#059669]" />
                    <p className="mt-2 text-[11px] font-semibold text-slate-500">{card.label}</p>
                    <p className="text-sm font-black text-slate-900">{card.value}</p>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
