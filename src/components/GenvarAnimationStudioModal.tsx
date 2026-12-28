import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Box,
  Check,
  Clapperboard,
  Copy,
  Database,
  Download,
  Eraser,
  Film,
  FolderOpen,
  Layers,
  Mic,
  Palette,
  Pause,
  Play,
  Plus,
  Redo2,
  Rocket,
  Save,
  Sparkles,
  Trash2,
  Undo2,
  Users,
  Wand2,
  X,
} from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';
import {
  AnimationProject,
  CARTOON_LANGUAGES,
  CartoonCatalogItem,
  CharacterConfig,
  INITIAL_STUDIO_PROJECTS,
  RenderJob,
  STUDIO_10_CREW_ROLES,
  STUDIO_12_BACKGROUNDS,
  STUDIO_12_STORY_GENRES,
  STUDIO_17_MENUS,
  STUDIO_23_DB_TABLES,
  STUDIO_9_STYLES,
  checkPrePublishChecklist,
} from '../data/cartoonWorldData';

type StudioSection =
  | 'dashboard'
  | 'ai-creator'
  | 'character'
  | 'studio-2d'
  | 'studio-3d'
  | 'script'
  | 'storyboard'
  | 'background'
  | 'voice'
  | 'timeline'
  | 'movie'
  | 'render'
  | 'assets'
  | 'collab'
  | 'publish'
  | 'database';

interface GenvarAnimationStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPublishToCartoonWorld: (item: CartoonCatalogItem) => void;
  onOpenToast: (msg: string) => void;
}

const STORAGE_PROJECTS = 'gw_anim_projects_v1';
const STORAGE_RENDER_JOBS = 'gw_anim_renders_v1';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

const CharacterSvgPreview: React.FC<{ char: CharacterConfig; mouthOpen?: number }> = ({
  char,
  mouthOpen = 0,
}) => {
  const faceRx = char.faceShape === 'Oval' ? 26 : char.faceShape === 'Kotak' ? 30 : 28;
  const faceRy = char.faceShape === 'Oval' ? 31 : 27;
  const eyeR = char.eyes === 'Besar' ? 6 : char.eyes === 'Tajam' ? 4 : 5;
  const armWave = char.pose === 'Melambai' ? 'M76 92 L98 66' : char.pose === 'Lari' ? 'M76 92 L96 104' : 'M76 92 L88 122';

  return (
    <svg viewBox="0 0 120 140" className="h-36 w-32 drop-shadow-lg" aria-label={char.name}>
      {/* Body */}
      <rect x="34" y="84" width="52" height="44" rx="14" fill={char.outfitColor} />
      <rect x="44" y="92" width="32" height="10" rx="5" fill={char.primaryColor} opacity="0.85" />
      {/* Arms */}
      <path d="M44 92 L24 114" stroke={char.outfitColor} strokeWidth="10" strokeLinecap="round" />
      <path d={armWave} stroke={char.outfitColor} strokeWidth="10" strokeLinecap="round" />
      {/* Head */}
      <ellipse cx="60" cy="54" rx={faceRx} ry={faceRy} fill="#fde68a" stroke={char.primaryColor} strokeWidth="2.5" />
      {/* Hair / Helmet */}
      {char.hair === 'Helm' ? (
        <path d="M32 50a28 28 0 0156 0z" fill={char.primaryColor} />
      ) : char.hair === 'Keriting' ? (
        <g fill="#1e293b">
          <circle cx="40" cy="30" r="10" />
          <circle cx="56" cy="24" r="12" />
          <circle cx="74" cy="29" r="10" />
        </g>
      ) : char.hair === 'Panjang' ? (
        <path d="M30 56c0-26 14-34 30-34s30 8 30 34v18h-10V52H40v22H30z" fill="#1e293b" />
      ) : (
        <path d="M32 48c2-18 16-24 28-24s26 6 28 24c-10-8-46-8-56 0z" fill="#1e293b" />
      )}
      {/* Eyes */}
      <circle cx="49" cy="54" r={eyeR} fill="#0f172a" />
      <circle cx="71" cy="54" r={eyeR} fill="#0f172a" />
      <circle cx="50.5" cy="52.5" r="1.7" fill="#fff" />
      <circle cx="72.5" cy="52.5" r="1.7" fill="#fff" />
      {/* Mouth / Lip Sync */}
      {mouthOpen > 0 ? (
        <ellipse cx="60" cy="69" rx="7" ry={2 + mouthOpen * 5} fill="#be123c" />
      ) : char.expression === 'Senang' ? (
        <path d="M50 67q10 9 20 0" fill="none" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
      ) : char.expression === 'Kaget' ? (
        <circle cx="60" cy="69" r="4.5" fill="#be123c" />
      ) : char.expression === 'Lucu' ? (
        <path d="M51 67q9 7 18-1" fill="none" stroke="#be123c" strokeWidth="2.5" strokeLinecap="round" />
      ) : (
        <line x1="53" y1="68" x2="67" y2="68" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
      )}
    </svg>
  );
};

export const GenvarAnimationStudioModal: React.FC<GenvarAnimationStudioModalProps> = ({
  isOpen,
  onClose,
  onPublishToCartoonWorld,
  onOpenToast,
}) => {
  const [section, setSection] = useState<StudioSection>('dashboard');
  const [projects, setProjects] = useState<AnimationProject[]>(() =>
    readJson(STORAGE_PROJECTS, INITIAL_STUDIO_PROJECTS)
  );
  const [activeProjectId, setActiveProjectId] = useState<string>(() =>
    INITIAL_STUDIO_PROJECTS[0].id
  );
  const [renderJobs, setRenderJobs] = useState<RenderJob[]>(() =>
    readJson(STORAGE_RENDER_JOBS, [
      {
        id: 'rj-sample',
        projectTitle: 'Petualangan Desa Hijau',
        resolution: '720p',
        format: 'WebM',
        status: 'Menunggu',
        progress: 0,
        note: 'Antrean siap — rendering berat server eksternal belum terhubung.',
        createdAt: '25 Des 2026',
      },
    ])
  );

  // AI Creator state
  const [aiPrompt, setAiPrompt] = useState(
    'Buat karakter anak pemberani berambut hitam, mengenakan pakaian petualang berwarna hijau, ekspresi ceria, gaya kartun 3D keluarga, latar desa Indonesia.'
  );
  const [aiStyle, setAiStyle] = useState<string>(STUDIO_9_STYLES[1]);

  // 2D Canvas state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [brushColor, setBrushColor] = useState('#10b981');
  const [brushSize, setBrushSize] = useState(6);
  const [tool, setTool] = useState<'brush' | 'eraser'>('brush');
  const [onionSkin, setOnionSkin] = useState(true);
  const [frames, setFrames] = useState<string[]>(['', '']);
  const [currentFrameIdx, setCurrentFrameIdx] = useState(0);
  const [isPlaying2D, setIsPlaying2D] = useState(false);
  const [undoStack, setUndoStack] = useState<string[]>([]);
  const [redoStack, setRedoStack] = useState<string[]>([]);

  // Voice & Lip Sync state
  const [voiceLang, setVoiceLang] = useState<string>(CARTOON_LANGUAGES[0]);
  const [voicePitch, setVoicePitch] = useState(1);
  const [voiceSpeed, setVoiceSpeed] = useState(1);
  const [lipSyncLevel, setLipSyncLevel] = useState(0.4);
  const [musicVol, setMusicVol] = useState(65);
  const [sfxVol, setSfxVol] = useState(80);

  // Movie / Render state
  const [exportRes, setExportRes] = useState<'480p' | '720p' | '1080p' | '1440p' | '4K'>('720p');
  const [exportFmt, setExportFmt] = useState<'WebM' | 'MP4' | 'Proyek JSON'>('WebM');
  const [seasonTitle, setSeasonTitle] = useState('Musim 1');

  // Collab state
  const [crewInviteEmail, setCrewInviteEmail] = useState('');
  const [crewInviteRole, setCrewInviteRole] = useState<string>(STUDIO_10_CREW_ROLES[2]);
  const [crewList, setCrewList] = useState<{ name: string; role: string }[]>([
    { name: 'Kreator Utama', role: 'Sutradara' },
  ]);

  // Publish state
  const [pubAge, setPubAge] = useState<'SU' | '3+' | '7+' | '13+'>('7+');
  const [pubAccess, setPubAccess] = useState<'Gratis' | 'Langganan'>('Gratis');
  const [hasRightsConfirmed, setHasRightsConfirmed] = useState(false);
  const [ageRatingConfirmed, setAgeRatingConfirmed] = useState(true);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROJECTS, JSON.stringify(projects));
    } catch {
      // ignore quota
    }
  }, [projects]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_RENDER_JOBS, JSON.stringify(renderJobs));
    } catch {
      // ignore quota
    }
  }, [renderJobs]);

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) || projects[0],
    [projects, activeProjectId]
  );

  const updateProject = (updater: (prev: AnimationProject) => AnimationProject) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === activeProject.id ? { ...updater(p), updatedAt: 'Tersimpan otomatis' } : p
      )
    );
  };

  // Load current frame into canvas
  useEffect(() => {
    if (!isOpen || section !== 'studio-2d') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Subtle dark grid background is rendered behind via CSS
    const drawFrame = (dataUrl: string, alpha: number) => {
      if (!dataUrl) return;
      const img = new Image();
      img.onload = () => {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        ctx.restore();
      };
      img.src = dataUrl;
    };

    if (onionSkin && currentFrameIdx > 0 && frames[currentFrameIdx - 1]) {
      drawFrame(frames[currentFrameIdx - 1], 0.25);
    }
    if (frames[currentFrameIdx]) {
      drawFrame(frames[currentFrameIdx], 1);
    }
  }, [isOpen, section, currentFrameIdx, onionSkin, frames]);

  // Frame playback loop
  useEffect(() => {
    if (!isPlaying2D) return;
    const timer = window.setInterval(() => {
      setCurrentFrameIdx((idx) => (idx + 1) % Math.max(1, frames.length));
    }, 320);
    return () => window.clearInterval(timer);
  }, [isPlaying2D, frames.length]);

  const activeChar = activeProject.characters[0] || {
    id: 'chr-default',
    name: 'Karakter Baru',
    role: 'Utama' as const,
    faceShape: 'Bulat' as const,
    eyes: 'Ceria' as const,
    hair: 'Pendek' as const,
    primaryColor: '#10b981',
    outfitColor: '#047857',
    expression: 'Senang' as const,
    pose: 'Berdiri' as const,
    voiceLang: 'Bahasa Indonesia',
  };

  if (!isOpen) return null;

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * e.currentTarget.width,
      y: ((e.clientY - rect.top) / rect.height) * e.currentTarget.height,
    };
  };

  const persistCanvasFrame = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    setFrames((prev) => {
      const next = [...prev];
      next[currentFrameIdx] = url;
      return next;
    });
  };

  const handleCanvasDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    setUndoStack((s) => [...s.slice(-14), frames[currentFrameIdx] || '']);
    setRedoStack([]);
    drawingRef.current = true;
    const { x, y } = getPointerPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handleCanvasMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const { x, y } = getPointerPos(e);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = brushSize;
    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = 'rgba(0,0,0,1)';
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = brushColor;
    }
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handleCanvasUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    persistCanvasFrame();
  };

  const handleCreateNewProject = () => {
    soundEngine.playCoinChime();
    const id = `proj-${Date.now()}`;
    const created: AnimationProject = {
      id,
      title: `Proyek Animasi #${projects.length + 1}`,
      style: aiStyle,
      genre: 'Petualangan',
      synopsis: 'Cerita animasi original baru buatan kreator di GENVAR Animation Studio.',
      script: 'ADEGAN 1 — PEMBUKAAN\nTulis dialog dan arahan adegan di sini...',
      backgroundId: 'desa',
      timeOfDay: 'Siang',
      weather: 'Cerah',
      status: 'Draft',
      updatedAt: 'Baru saja',
      characters: [{ ...activeChar, id: `chr-${Date.now()}`, name: 'Tokoh Utama' }],
      scenes: [
        {
          id: `scn-${Date.now()}`,
          number: 1,
          visual: 'Establishing shot lokasi utama.',
          character: 'Tokoh Utama',
          dialogue: 'Selamat datang di dunia cerita baru!',
          location: 'Desa Nusantara',
          camera: 'Wide Shot',
          durationSec: 5,
          music: 'Original Tema',
          directorNote: 'Atur pencahayaan hangat.',
        },
      ],
    };
    setProjects((prev) => [created, ...prev]);
    setActiveProjectId(id);
    onOpenToast('Proyek animasi baru dibuat dan disimpan otomatis.');
  };

  const handleExportProjectJson = () => {
    soundEngine.playClick();
    const blob = new Blob([JSON.stringify({ project: activeProject, frameCount: frames.length }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeProject.title.replace(/\s+/g, '_').toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onOpenToast('Berkas proyek JSON berhasil diunduh.');
  };

  const handleDownloadFramePng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeProject.title.replace(/\s+/g, '_').toLowerCase()}_frame_${currentFrameIdx + 1}.png`;
    a.click();
    onOpenToast(`Frame #${currentFrameIdx + 1} (PNG) diunduh.`);
  };

  const handleQueueRender = () => {
    soundEngine.playClick();
    if (exportFmt === 'Proyek JSON') {
      handleExportProjectJson();
      return;
    }
    const job: RenderJob = {
      id: `rj-${Date.now()}`,
      projectTitle: activeProject.title,
      resolution: exportRes,
      format: exportFmt,
      status: 'Menunggu',
      progress: 0,
      note: 'Tersimpan di antrean. Render server MP4/4K belum terhubung — gunakan ekspor JSON/PNG lokal saat ini.',
      createdAt: 'Baru saja',
    };
    setRenderJobs((prev) => [job, ...prev]);
    onOpenToast('Pekerjaan masuk antrean Render Center (status jujur: Menunggu).');
  };

  const checklist = checkPrePublishChecklist(activeProject, hasRightsConfirmed, ageRatingConfirmed);

  const handlePublish = () => {
    if (!checklist.passed) {
      onOpenToast('Lengkapi seluruh 7 pemeriksaan pra-publikasi terlebih dahulu.');
      return;
    }
    soundEngine.playCoinChime();
    const bg = STUDIO_12_BACKGROUNDS.find((b) => b.id === activeProject.backgroundId) || STUDIO_12_BACKGROUNDS[0];
    const publishedItem: CartoonCatalogItem = {
      id: `cw-studio-${Date.now()}`,
      title: activeProject.title,
      country: 'ID',
      flag: '🇮🇩',
      era: '2020s-2026',
      year: 2026,
      studio: 'GENVAR Animation Studio',
      creator: 'Kreator GENVAR WORD',
      format: activeProject.scenes.length >= 3 ? 'serial' : 'pendek',
      genres: [activeProject.genre, activeProject.style.includes('3D') ? 'Animasi 3D' : 'Animasi 2D'],
      characters: activeProject.characters.map((c) => c.name),
      ageRating: pubAge,
      isKidsSafe: pubAge !== '13+',
      isOriginal: true,
      access: pubAccess,
      licenseStatus: 'original_genvar',
      rightsHolder: 'Kreator Asli (Terverifikasi Internal)',
      licenseNote: 'Dipublikasikan langsung dari GENVAR Animation Studio dengan persetujuan hak cipta kreator.',
      languages: [voiceLang],
      subtitles: ['Bahasa Indonesia', 'English'],
      synopsis: activeProject.synopsis,
      grad: [bg.sky, bg.ground],
      seasonsCount: 1,
      popularity: 100,
      mediaPreviewDataUrl: frames.find((f) => Boolean(f)) || undefined,
      episodes: activeProject.scenes.map((sc, idx) => ({
        id: `pub-ep-${Date.now()}-${idx}`,
        season: 1,
        number: idx + 1,
        title: `Adegan ${sc.number}: ${sc.location}`,
        duration: `00:${String(sc.durationSec).padStart(2, '0')}`,
        playable: true,
        synopsis: sc.dialogue || sc.visual,
      })),
    };

    updateProject((p) => ({ ...p, status: 'Dipublikasikan' }));
    onPublishToCartoonWorld(publishedItem);
    onOpenToast(`"${activeProject.title}" berhasil dipublikasikan ke GENVAR Cartoon World!`);
    onClose();
  };

  const navItems: { id: StudioSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'dashboard', label: '17 Menu', icon: FolderOpen },
    { id: 'ai-creator', label: 'AI Creator', icon: Sparkles },
    { id: 'character', label: 'Karakter', icon: Users },
    { id: 'studio-2d', label: '2D Studio', icon: Palette },
    { id: 'studio-3d', label: '3D & Latar', icon: Box },
    { id: 'script', label: 'Naskah', icon: Film },
    { id: 'storyboard', label: 'Storyboard', icon: Layers },
    { id: 'voice', label: 'Suara & Lip', icon: Mic },
    { id: 'render', label: 'Render', icon: Clapperboard },
    { id: 'collab', label: 'Kru (10)', icon: Users },
    { id: 'publish', label: 'Publish', icon: Rocket },
    { id: 'database', label: '23 Tabel', icon: Database },
  ];

  return (
    <div
      className="fixed inset-0 z-[80] flex flex-col bg-[#060a0c] text-white"
      role="dialog"
      aria-modal="true"
      aria-label="GENVAR Animation Studio"
    >
      {/* HEADER */}
      <header className="border-b border-emerald-500/25 bg-gradient-to-r from-emerald-950 via-[#071512] to-slate-950 px-3 py-2.5 shrink-0">
        <div className="mx-auto max-w-6xl flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            aria-label="Kembali ke Cartoon World"
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/10"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-sm sm:text-base font-extrabold truncate text-white">
              GENVAR ANIMATION STUDIO
            </h2>
            <p className="text-[10px] text-emerald-300 truncate">
              Tempat Menciptakan Dunia Animasi, Karakter, Film, dan Cerita Tanpa Batas · Aktif: {activeProject.title}
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportProjectJson}
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-600 px-3 py-1.5 text-[10px] font-extrabold text-white hover:bg-emerald-500"
          >
            <Save className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Simpan JSON</span>
          </button>
        </div>

        {/* Studio Tabs */}
        <nav className="mx-auto max-w-6xl mt-2 flex items-center gap-1.5 overflow-x-auto gw-no-scrollbar pb-0.5">
          {navItems.map((it) => {
            const Icon = it.icon;
            const active = section === it.id;
            return (
              <button
                key={it.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSection(it.id);
                }}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                  active
                    ? 'bg-emerald-500 text-slate-950 shadow'
                    : 'bg-white/5 text-white/80 hover:bg-white/15'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{it.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* BODY */}
      <div className="mx-auto w-full max-w-6xl flex-1 overflow-y-auto p-3 sm:p-4 space-y-4">
        {/* === DASHBOARD & 17 MENU === */}
        {section === 'dashboard' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { label: 'Proyek Aktif', value: projects.length },
                { label: 'Draft', value: projects.filter((p) => p.status === 'Draft').length },
                { label: 'Antrean Render', value: renderJobs.length },
                { label: 'Dipublikasikan', value: projects.filter((p) => p.status === 'Dipublikasikan').length },
              ].map((s) => (
                <div key={s.label} className="rounded-2xl border border-emerald-500/20 bg-white/5 p-3">
                  <p className="text-[10px] text-emerald-300 font-bold">{s.label}</p>
                  <p className="text-xl font-black text-white mt-0.5">{s.value}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-extrabold uppercase tracking-wide text-emerald-300">
                17 Menu Ruang Produksi Studio
              </h3>
              <button
                type="button"
                onClick={handleCreateNewProject}
                className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-500"
              >
                <Plus className="h-3.5 w-3.5" /> Buat Animasi Baru
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
              {STUDIO_17_MENUS.map((m) => (
                <button
                  key={`${m.num}-${m.label}`}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    if (m.id === 'background') setSection('studio-3d');
                    else if (m.id === 'movie' || m.id === 'timeline' || m.id === 'assets') setSection('render');
                    else setSection(m.id as StudioSection);
                  }}
                  className="rounded-xl border border-white/10 bg-white/5 p-3 text-left hover:border-emerald-400/60 hover:bg-emerald-950/40 transition"
                >
                  <p className="text-[10px] font-black text-emerald-400">#{m.num}</p>
                  <p className="text-xs font-extrabold text-white mt-0.5">{m.label}</p>
                </button>
              ))}
            </div>

            <section className="space-y-2">
              <h3 className="text-xs font-extrabold text-white/90">Proyek Tersimpan (Autosave Lokal)</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {projects.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setActiveProjectId(p.id);
                      onOpenToast(`Membuka proyek "${p.title}".`);
                    }}
                    className={`rounded-2xl border p-3.5 text-left transition ${
                      p.id === activeProject.id
                        ? 'border-emerald-400 bg-emerald-950/40'
                        : 'border-white/10 bg-white/5 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-extrabold text-white truncate">{p.title}</p>
                      <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[9px] font-bold text-emerald-300">
                        {p.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-white/60 mt-1 line-clamp-2">{p.synopsis}</p>
                    <p className="text-[10px] text-emerald-300/90 mt-2">
                      {p.style} · {p.characters.length} Karakter · {p.scenes.length} Adegan · {p.updatedAt}
                    </p>
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* === AI CARTOON CREATOR === */}
        {section === 'ai-creator' && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-amber-400/30 bg-amber-950/30 p-3 text-xs text-amber-200">
              <strong>Status Integrasi AI:</strong> Penyedia generasi gambar/video AI eksternal{' '}
              <span className="font-bold">Belum Terhubung</span>. Mode ini menyusun konsep karakter, latar, dan draf proyek original secara lokal agar siap diedit di Character Designer &amp; 2D Studio.
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-3">
              <label className="block text-xs font-extrabold text-emerald-300">
                Deskripsi Ide Kartun Original
              </label>
              <textarea
                rows={3}
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-black/50 p-3 text-xs text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
              />
              <div>
                <p className="text-[11px] font-bold text-white/75 mb-1.5">Pilih 9 Gaya Visual:</p>
                <div className="flex flex-wrap gap-1.5">
                  {STUDIO_9_STYLES.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setAiStyle(st)}
                      className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                        aiStyle === st
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-white/10 text-white/80 hover:bg-white/20'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playCoinChime();
                  updateProject((p) => ({
                    ...p,
                    style: aiStyle,
                    synopsis: aiPrompt.trim(),
                  }));
                  onOpenToast(`Konsep gaya "${aiStyle}" disimpan ke proyek "${activeProject.title}".`);
                  setSection('character');
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-5 py-2 text-xs font-extrabold text-white hover:bg-emerald-500"
              >
                <Wand2 className="h-4 w-4" /> Terapkan ke Konsep Proyek
              </button>
            </div>
          </div>
        )}

        {/* === CHARACTER DESIGNER === */}
        {section === 'character' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-950/60 to-slate-950 p-5 flex flex-col items-center justify-center gap-2">
              <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                Character Consistency System · Aktif
              </span>
              <CharacterSvgPreview char={activeChar} mouthOpen={lipSyncLevel} />
              <p className="font-display text-base font-extrabold text-white">{activeChar.name}</p>
              <p className="text-[11px] text-emerald-200/80">
                {activeChar.role} · {activeChar.expression} · Pose {activeChar.pose}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-3 text-xs">
              <h3 className="font-extrabold text-emerald-300">Parameter Anatomi &amp; Identitas</h3>
              <input
                type="text"
                value={activeChar.name}
                onChange={(e) =>
                  updateProject((p) => ({
                    ...p,
                    characters: p.characters.map((c, idx) =>
                      idx === 0 ? { ...c, name: e.target.value } : c
                    ),
                  }))
                }
                placeholder="Nama Karakter"
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-white"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={activeChar.faceShape}
                  onChange={(e) =>
                    updateProject((p) => ({
                      ...p,
                      characters: p.characters.map((c, idx) =>
                        idx === 0 ? { ...c, faceShape: e.target.value as CharacterConfig['faceShape'] } : c
                      ),
                    }))
                  }
                  className="rounded-xl border border-white/15 bg-slate-900 px-2.5 py-2"
                >
                  <option value="Bulat">Wajah Bulat</option>
                  <option value="Oval">Wajah Oval</option>
                  <option value="Kotak">Wajah Kotak</option>
                </select>
                <select
                  value={activeChar.eyes}
                  onChange={(e) =>
                    updateProject((p) => ({
                      ...p,
                      characters: p.characters.map((c, idx) =>
                        idx === 0 ? { ...c, eyes: e.target.value as CharacterConfig['eyes'] } : c
                      ),
                    }))
                  }
                  className="rounded-xl border border-white/15 bg-slate-900 px-2.5 py-2"
                >
                  <option value="Ceria">Mata Ceria</option>
                  <option value="Besar">Mata Besar</option>
                  <option value="Tajam">Mata Tajam</option>
                </select>
                <select
                  value={activeChar.hair}
                  onChange={(e) =>
                    updateProject((p) => ({
                      ...p,
                      characters: p.characters.map((c, idx) =>
                        idx === 0 ? { ...c, hair: e.target.value as CharacterConfig['hair'] } : c
                      ),
                    }))
                  }
                  className="rounded-xl border border-white/15 bg-slate-900 px-2.5 py-2"
                >
                  <option value="Pendek">Rambut Pendek</option>
                  <option value="Keriting">Rambut Keriting</option>
                  <option value="Panjang">Rambut Panjang</option>
                  <option value="Helm">Helm Petualang</option>
                </select>
                <select
                  value={activeChar.expression}
                  onChange={(e) =>
                    updateProject((p) => ({
                      ...p,
                      characters: p.characters.map((c, idx) =>
                        idx === 0 ? { ...c, expression: e.target.value as CharacterConfig['expression'] } : c
                      ),
                    }))
                  }
                  className="rounded-xl border border-white/15 bg-slate-900 px-2.5 py-2"
                >
                  <option value="Senang">Ekspresi Senang</option>
                  <option value="Kaget">Ekspresi Kaget</option>
                  <option value="Fokus">Ekspresi Fokus</option>
                  <option value="Lucu">Ekspresi Lucu</option>
                </select>
                <select
                  value={activeChar.pose}
                  onChange={(e) =>
                    updateProject((p) => ({
                      ...p,
                      characters: p.characters.map((c, idx) =>
                        idx === 0 ? { ...c, pose: e.target.value as CharacterConfig['pose'] } : c
                      ),
                    }))
                  }
                  className="rounded-xl border border-white/15 bg-slate-900 px-2.5 py-2"
                >
                  <option value="Berdiri">Pose Berdiri</option>
                  <option value="Melambai">Pose Melambai</option>
                  <option value="Lari">Pose Lari</option>
                </select>
                <label className="flex items-center justify-between rounded-xl border border-white/15 bg-slate-900 px-2.5 py-1.5">
                  <span>Warna Utama</span>
                  <input
                    type="color"
                    value={activeChar.primaryColor}
                    onChange={(e) =>
                      updateProject((p) => ({
                        ...p,
                        characters: p.characters.map((c, idx) =>
                          idx === 0 ? { ...c, primaryColor: e.target.value } : c
                        ),
                      }))
                    }
                    className="h-6 w-8 rounded bg-transparent"
                  />
                </label>
              </div>
              <button
                type="button"
                onClick={() => onOpenToast(`Karakter "${activeChar.name}" dikunci ke Character Consistency System.`)}
                className="w-full rounded-full bg-emerald-600 py-2 font-extrabold text-white hover:bg-emerald-500"
              >
                Simpan Karakter Konsisten
              </button>
            </div>
          </div>
        )}

        {/* === 2D ANIMATION STUDIO (REAL HTML5 CANVAS) === */}
        {section === 'studio-2d' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-white/5 p-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setTool('brush')}
                  className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                    tool === 'brush' ? 'bg-emerald-500 text-slate-950' : 'bg-white/10 text-white'
                  }`}
                >
                  Kuas
                </button>
                <button
                  type="button"
                  onClick={() => setTool('eraser')}
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold ${
                    tool === 'eraser' ? 'bg-emerald-500 text-slate-950' : 'bg-white/10 text-white'
                  }`}
                >
                  <Eraser className="h-3.5 w-3.5" /> Hapus
                </button>
                <input
                  type="color"
                  aria-label="Warna kuas"
                  value={brushColor}
                  onChange={(e) => setBrushColor(e.target.value)}
                  className="h-7 w-9 rounded bg-transparent"
                />
                <input
                  type="range"
                  aria-label="Ukuran kuas"
                  min={2}
                  max={24}
                  value={brushSize}
                  onChange={(e) => setBrushSize(Number(e.target.value))}
                  className="w-20 accent-emerald-500"
                />
                <button
                  type="button"
                  onClick={() => setOnionSkin((v) => !v)}
                  className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                    onionSkin ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400/50' : 'bg-white/10 text-white/60'
                  }`}
                >
                  Onion Skin
                </button>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={undoStack.length === 0}
                  onClick={() => {
                    const prev = undoStack[undoStack.length - 1];
                    setUndoStack((s) => s.slice(0, -1));
                    setRedoStack((s) => [...s, frames[currentFrameIdx] || '']);
                    setFrames((arr) => arr.map((f, i) => (i === currentFrameIdx ? prev : f)));
                  }}
                  aria-label="Undo"
                  className="rounded-lg bg-white/10 p-1.5 disabled:opacity-30"
                >
                  <Undo2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={redoStack.length === 0}
                  onClick={() => {
                    const next = redoStack[redoStack.length - 1];
                    setRedoStack((s) => s.slice(0, -1));
                    setUndoStack((s) => [...s, frames[currentFrameIdx] || '']);
                    setFrames((arr) => arr.map((f, i) => (i === currentFrameIdx ? next : f)));
                  }}
                  aria-label="Redo"
                  className="rounded-lg bg-white/10 p-1.5 disabled:opacity-30"
                >
                  <Redo2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleDownloadFramePng}
                  className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1 text-[10px] font-bold text-white"
                >
                  <Download className="h-3.5 w-3.5" /> PNG
                </button>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-emerald-500/35 bg-[#0f1715]">
              <canvas
                ref={canvasRef}
                width={640}
                height={340}
                onPointerDown={handleCanvasDown}
                onPointerMove={handleCanvasMove}
                onPointerUp={handleCanvasUp}
                onPointerLeave={handleCanvasUp}
                className="w-full h-auto touch-none cursor-crosshair block bg-[radial-gradient(#1f3a31_1px,transparent_1px)] [background-size:16px_16px]"
              />
            </div>

            {/* Frame-by-Frame Timeline */}
            <div className="flex items-center gap-2 overflow-x-auto gw-no-scrollbar rounded-2xl border border-white/10 bg-white/5 p-2.5">
              <button
                type="button"
                onClick={() => setIsPlaying2D((p) => !p)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white"
                aria-label={isPlaying2D ? 'Jeda animasi' : 'Putar animasi'}
              >
                {isPlaying2D ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-white" />}
              </button>
              {frames.map((fr, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setIsPlaying2D(false);
                    setCurrentFrameIdx(idx);
                  }}
                  className={`relative h-12 w-20 shrink-0 overflow-hidden rounded-lg border-2 bg-slate-950 ${
                    idx === currentFrameIdx ? 'border-emerald-400' : 'border-white/15'
                  }`}
                >
                  {fr ? (
                    <img src={fr} alt={`Frame ${idx + 1}`} className="h-full w-full object-contain" />
                  ) : (
                    <span className="text-[10px] text-white/40">Kosong</span>
                  )}
                  <span className="absolute bottom-0.5 right-1 text-[9px] font-black text-emerald-300">
                    F{idx + 1}
                  </span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setFrames((prev) => [...prev, '']);
                  setCurrentFrameIdx(frames.length);
                }}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-dashed border-emerald-400/60 text-emerald-300 hover:bg-emerald-950/40"
                aria-label="Tambah frame"
              >
                <Plus className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setFrames((prev) => [...prev, prev[currentFrameIdx] || '']);
                  setCurrentFrameIdx(frames.length);
                }}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white"
                aria-label="Duplikat frame"
              >
                <Copy className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* === 3D & BACKGROUND DESIGNER === */}
        {section === 'studio-3d' && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-amber-400/30 bg-amber-950/30 p-3 text-xs text-amber-200">
              <strong>Status Engine Render 3D:</strong> Render WebGL/server 3D berat{' '}
              <span className="font-bold">Belum Terhubung</span>. Anda tetap dapat memilih 12 latar dunia reusable, waktu (siang/sore/malam), dan cuaca proyek di bawah ini.
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
              {STUDIO_12_BACKGROUNDS.map((bg) => {
                const selected = activeProject.backgroundId === bg.id;
                return (
                  <button
                    key={bg.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      updateProject((p) => ({ ...p, backgroundId: bg.id }));
                    }}
                    className={`h-24 rounded-2xl p-3 text-left flex flex-col justify-end border-2 transition ${
                      selected ? 'border-emerald-400 shadow-lg' : 'border-white/10'
                    }`}
                    style={{ background: `linear-gradient(160deg, ${bg.sky}, ${bg.ground})` }}
                  >
                    <p className="text-xs font-extrabold text-white drop-shadow">{bg.label}</p>
                  </button>
                );
              })}
            </div>
            <div className="flex flex-wrap gap-2">
              {(['Siang', 'Sore', 'Malam'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => updateProject((p) => ({ ...p, timeOfDay: t }))}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                    activeProject.timeOfDay === t ? 'bg-emerald-500 text-slate-950' : 'bg-white/10 text-white'
                  }`}
                >
                  {t}
                </button>
              ))}
              {(['Cerah', 'Hujan', 'Salju', 'Kabut'] as const).map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => updateProject((p) => ({ ...p, weather: w }))}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                    activeProject.weather === w ? 'bg-emerald-500 text-slate-950' : 'bg-white/10 text-white'
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* === STORY & SCRIPT WRITER === */}
        {section === 'script' && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={activeProject.title}
                onChange={(e) => updateProject((p) => ({ ...p, title: e.target.value }))}
                placeholder="Judul Film / Serial"
                className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm font-bold text-white"
              />
              <select
                value={activeProject.genre}
                onChange={(e) => updateProject((p) => ({ ...p, genre: e.target.value }))}
                className="rounded-xl border border-white/15 bg-slate-900 px-3 py-2 text-xs font-bold text-white"
              >
                {STUDIO_12_STORY_GENRES.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
            <textarea
              rows={2}
              value={activeProject.synopsis}
              onChange={(e) => updateProject((p) => ({ ...p, synopsis: e.target.value }))}
              placeholder="Sinopsis lengkap..."
              className="w-full rounded-xl border border-white/15 bg-white/5 p-3 text-xs text-white"
            />
            <textarea
              rows={8}
              value={activeProject.script}
              onChange={(e) => updateProject((p) => ({ ...p, script: e.target.value }))}
              placeholder="Tulis naskah & dialog per adegan..."
              className="w-full rounded-xl border border-emerald-500/25 bg-black/50 p-3 font-mono text-xs text-emerald-100 leading-relaxed"
            />
          </div>
        )}

        {/* === STORYBOARD STUDIO === */}
        {section === 'storyboard' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold text-emerald-300">
                Storyboard Studio ({activeProject.scenes.length} Adegan · Autosave)
              </h3>
              <button
                type="button"
                onClick={() =>
                  updateProject((p) => ({
                    ...p,
                    scenes: [
                      ...p.scenes,
                      {
                        id: `scn-${Date.now()}`,
                        number: p.scenes.length + 1,
                        visual: 'Deskripsi visual adegan baru.',
                        character: activeChar.name,
                        dialogue: 'Tulis dialog...',
                        location: 'Desa Nusantara',
                        camera: 'Medium Shot',
                        durationSec: 4,
                        music: 'Ceria',
                        directorNote: '',
                      },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
              >
                <Plus className="h-3.5 w-3.5" /> Tambah Adegan
              </button>
            </div>
            <div className="space-y-2.5">
              {activeProject.scenes.map((sc, idx) => (
                <div key={sc.id} className="rounded-2xl border border-white/10 bg-white/5 p-3 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-black text-emerald-400">Adegan #{idx + 1} · {sc.durationSec} dtk</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() =>
                          updateProject((p) => {
                            const next = [...p.scenes];
                            [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                            return { ...p, scenes: next.map((s, i) => ({ ...s, number: i + 1 })) };
                          })
                        }
                        aria-label="Geser naik"
                        className="rounded bg-white/10 p-1 disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === activeProject.scenes.length - 1}
                        onClick={() =>
                          updateProject((p) => {
                            const next = [...p.scenes];
                            [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                            return { ...p, scenes: next.map((s, i) => ({ ...s, number: i + 1 })) };
                          })
                        }
                        aria-label="Geser turun"
                        className="rounded bg-white/10 p-1 disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateProject((p) => ({
                            ...p,
                            scenes: p.scenes
                              .filter((s) => s.id !== sc.id)
                              .map((s, i) => ({ ...s, number: i + 1 })),
                          }))
                        }
                        aria-label="Hapus adegan"
                        className="rounded bg-rose-500/20 p-1 text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={sc.visual}
                    onChange={(e) =>
                      updateProject((p) => ({
                        ...p,
                        scenes: p.scenes.map((s) => (s.id === sc.id ? { ...s, visual: e.target.value } : s)),
                      }))
                    }
                    className="w-full rounded-lg bg-black/40 border border-white/10 px-2.5 py-1.5 text-white"
                  />
                  <input
                    type="text"
                    value={sc.dialogue}
                    onChange={(e) =>
                      updateProject((p) => ({
                        ...p,
                        scenes: p.scenes.map((s) => (s.id === sc.id ? { ...s, dialogue: e.target.value } : s)),
                      }))
                    }
                    className="w-full rounded-lg bg-black/40 border border-white/10 px-2.5 py-1.5 text-emerald-200"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* === VOICE, LIP SYNC & AUDIO === */}
        {section === 'voice' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-3 text-xs">
              <div className="rounded-xl border border-amber-400/30 bg-amber-950/30 p-2.5 text-[11px] text-amber-200">
                Penyedia TTS eksternal <strong>Belum Terhubung</strong>. Pengaturan suara &amp; lip-sync manual tetap tersimpan untuk produksi.
              </div>
              <select
                value={voiceLang}
                onChange={(e) => setVoiceLang(e.target.value)}
                className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
              >
                {CARTOON_LANGUAGES.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
              <label className="block space-y-1">
                <span>Intonasi (Pitch): {voicePitch.toFixed(1)}</span>
                <input type="range" min={0.5} max={1.8} step={0.1} value={voicePitch} onChange={(e) => setVoicePitch(Number(e.target.value))} className="w-full accent-emerald-500" />
              </label>
              <label className="block space-y-1">
                <span>Kecepatan Bicara: {voiceSpeed.toFixed(1)}x</span>
                <input type="range" min={0.5} max={1.8} step={0.1} value={voiceSpeed} onChange={(e) => setVoiceSpeed(Number(e.target.value))} className="w-full accent-emerald-500" />
              </label>
              <label className="block space-y-1">
                <span>Bukaan Bibir (Manual Lip Sync): {Math.round(lipSyncLevel * 100)}%</span>
                <input type="range" min={0} max={1} step={0.05} value={lipSyncLevel} onChange={(e) => setLipSyncLevel(Number(e.target.value))} className="w-full accent-emerald-500" />
              </label>
              <label className="block space-y-1">
                <span>Volume Musik Latar: {musicVol}%</span>
                <input type="range" min={0} max={100} value={musicVol} onChange={(e) => setMusicVol(Number(e.target.value))} className="w-full accent-emerald-500" />
              </label>
              <label className="block space-y-1">
                <span>Volume Efek Suara (SFX): {sfxVol}%</span>
                <input type="range" min={0} max={100} value={sfxVol} onChange={(e) => setSfxVol(Number(e.target.value))} className="w-full accent-emerald-500" />
              </label>
            </div>
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/30 p-4 flex flex-col items-center justify-center gap-2">
              <CharacterSvgPreview char={activeChar} mouthOpen={lipSyncLevel} />
              <p className="text-xs font-bold text-emerald-300">Pratinjau Sinkronisasi Bibir · {voiceLang}</p>
            </div>
          </div>
        )}

        {/* === RENDER CENTER, MOVIE & SERIES === */}
        {section === 'render' && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-3 text-xs">
              <h3 className="font-extrabold text-emerald-300">Movie Maker, Series ({seasonTitle}) &amp; Render Center</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={seasonTitle}
                  onChange={(e) => setSeasonTitle(e.target.value)}
                  className="rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
                />
                <select value={exportRes} onChange={(e) => setExportRes(e.target.value as RenderJob['resolution'])} className="rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white">
                  <option value="480p">480p</option>
                  <option value="720p">720p</option>
                  <option value="1080p">1080p</option>
                  <option value="1440p">1440p</option>
                  <option value="4K">4K (Jika didukung)</option>
                </select>
                <select value={exportFmt} onChange={(e) => setExportFmt(e.target.value as RenderJob['format'])} className="rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white">
                  <option value="WebM">WebM</option>
                  <option value="MP4">MP4</option>
                  <option value="Proyek JSON">Proyek JSON (Unduh Lokal)</option>
                </select>
              </div>
              <button
                type="button"
                onClick={handleQueueRender}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-5 py-2 font-extrabold text-white hover:bg-emerald-500"
              >
                <Clapperboard className="h-4 w-4" /> Jalankan / Antrekan Render
              </button>
            </div>
            <div className="space-y-2">
              {renderJobs.map((rj) => (
                <div key={rj.id} className="rounded-xl border border-white/10 bg-white/5 p-3 text-xs flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-white">{rj.projectTitle} · {rj.resolution} {rj.format}</span>
                    <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">{rj.status}</span>
                  </div>
                  <p className="text-[11px] text-white/60">{rj.note}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* === COLLABORATION (10 ROLES) === */}
        {section === 'collab' && (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-3 text-xs">
            <h3 className="font-extrabold text-emerald-300">Kolaborasi Kru (10 Peran Produksi)</h3>
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={crewInviteEmail}
                onChange={(e) => setCrewInviteEmail(e.target.value)}
                placeholder="Nama / Email anggota tim..."
                className="flex-1 min-w-[180px] rounded-xl bg-black/40 border border-white/15 px-3 py-2 text-white"
              />
              <select
                value={crewInviteRole}
                onChange={(e) => setCrewInviteRole(e.target.value)}
                className="rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
              >
                {STUDIO_10_CREW_ROLES.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  if (!crewInviteEmail.trim()) return;
                  setCrewList((prev) => [...prev, { name: crewInviteEmail.trim(), role: crewInviteRole }]);
                  setCrewInviteEmail('');
                  onOpenToast('Undangan kru ditambahkan ke proyek.');
                }}
                className="rounded-full bg-emerald-600 px-4 py-2 font-extrabold text-white"
              >
                Undang
              </button>
            </div>
            <div className="space-y-1.5">
              {crewList.map((m, i) => (
                <div key={`${m.name}-${i}`} className="flex items-center justify-between rounded-xl bg-black/40 px-3 py-2 border border-white/10">
                  <span className="font-bold text-white">{m.name}</span>
                  <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">{m.role}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* === PUBLISH TO GENVAR CARTOON WORLD === */}
        {section === 'publish' && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-emerald-500/35 bg-emerald-950/35 p-4 space-y-3 text-xs">
              <h3 className="font-display text-sm font-extrabold text-white">
                PUBLISH TO GENVAR CARTOON WORLD (7 Pemeriksaan Wajib)
              </h3>
              <div className="space-y-1.5">
                {checklist.items.map((ck) => (
                  <div key={ck.label} className="flex items-center gap-2 rounded-lg bg-black/35 px-3 py-1.5">
                    {ck.ok ? (
                      <Check className="h-4 w-4 text-emerald-400 shrink-0" />
                    ) : (
                      <X className="h-4 w-4 text-rose-400 shrink-0" />
                    )}
                    <span className={ck.ok ? 'text-white' : 'text-white/60'}>{ck.label}</span>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2">
                <select value={pubAge} onChange={(e) => setPubAge(e.target.value as 'SU' | '3+' | '7+' | '13+')} className="rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white">
                  <option value="SU">Rating SU (Semua Umur)</option>
                  <option value="3+">Rating 3+</option>
                  <option value="7+">Rating 7+</option>
                  <option value="13+">Rating 13+</option>
                </select>
                <select value={pubAccess} onChange={(e) => setPubAccess(e.target.value as 'Gratis' | 'Langganan')} className="rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white">
                  <option value="Gratis">Akses Gratis</option>
                  <option value="Langganan">Paket Langganan</option>
                </select>
              </div>
              <label className="flex items-center gap-2 pt-1 cursor-pointer">
                <input type="checkbox" checked={ageRatingConfirmed} onChange={(e) => setAgeRatingConfirmed(e.target.checked)} className="accent-emerald-500" />
                <span>Saya memverifikasi klasifikasi usia karya ini.</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={hasRightsConfirmed} onChange={(e) => setHasRightsConfirmed(e.target.checked)} className="accent-emerald-500" />
                <span>Saya menyatakan karya ini original / memiliki hak distribusi sah.</span>
              </label>
              <button
                type="button"
                onClick={handlePublish}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 py-2.5 text-sm font-black text-slate-950 hover:brightness-110 transition"
              >
                <Rocket className="h-4 w-4" /> PUBLISH TO GENVAR CARTOON WORLD
              </button>
            </div>
          </div>
        )}

        {/* === 23 DATABASE TABLES === */}
        {section === 'database' && (
          <div className="space-y-3">
            <h3 className="text-xs font-extrabold text-emerald-300">
              Skema {STUDIO_23_DB_TABLES.length} Tabel Database GENVAR Animation Studio
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
              {STUDIO_23_DB_TABLES.map((tb, idx) => (
                <div key={tb} className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs">
                  <span className="text-emerald-400 font-black mr-1">{idx + 1}.</span>
                  <span className="font-bold text-white">{tb}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
