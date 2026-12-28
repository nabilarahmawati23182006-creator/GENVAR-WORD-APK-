import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  AudioLines,
  Bell,
  Camera,
  Check,
  ChevronRight,
  Code2,
  Copy,
  Database,
  FolderKanban,
  Grid2x2,
  HardDrive,
  History,
  Image as ImageIcon,
  Info,
  KeyRound,
  Library,
  Loader2,
  Lock,
  Megaphone,
  Mic,
  MonitorSmartphone,
  PenLine,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  SquarePen,
  Trash2,
  UserRound,
  Volume2,
  X,
} from 'lucide-react';
import { EXTENDED_I18N } from '../utils/featureHelpers';
import { soundEngine } from '../utils/soundEngine';
import {
  getPrefersReducedMotion,
  markPortalSeen,
  OFFICIAL_AI_COPILOT_PNG,
  readPortalEnabled,
  readPortalSeen,
  resolvePortalMode,
  writePortalEnabled,
  type PortalMode,
} from '../utils/aiPortalConfig';
import { GenvarAiPortalOpening } from './GenvarAiPortalOpening';
import { LiveDeviceCameraModal, type CapturedCameraResult } from './LiveDeviceCameraModal';
import type { AppLanguage } from '../types';

interface AiCopilotModalProps {
  isOpen: boolean;
  language: AppLanguage;
  onClose: () => void;
  onOpenToast: (msg: string) => void;
}

interface CopilotTurn {
  id: string;
  role: 'user' | 'assistant' | 'error';
  text: string;
  imageDataUrl?: string;
}

interface ChatSession {
  id: string;
  title: string;
  turns: CopilotTurn[];
}

const INITIAL_SESSIONS: ChatSession[] = [
  { id: 's-1', title: 'Penyebab Baterai Boros', turns: [] },
  { id: 's-2', title: 'Desain GENVAR WORD', turns: [] },
  { id: 's-3', title: 'Desain Halaman GENVAR DUNIA', turns: [] },
  { id: 's-4', title: 'Desain Halaman GENVARMART', turns: [] },
  { id: 's-5', title: 'Contoh obrolan', turns: [] },
  { id: 's-6', title: 'Tip menggunakan GENVAR AI', turns: [] },
];

const SIDEBAR_MENUS = [
  { id: 'gambar', label: 'Gambar', icon: ImageIcon, toast: 'Studio Gambar GENVAR AI siap digunakan.' },
  { id: 'pustaka', label: 'Pustaka', icon: Library, toast: 'Pustaka karya & prompt tersimpan Anda.' },
  { id: 'sesuaikan', label: 'Sesuaikan', icon: SlidersHorizontal, toast: 'Membuka pengaturan kepribadian GENVAR AI.' },
  { id: 'proyek', label: 'Proyek', icon: FolderKanban, toast: 'Ruang kerja Proyek GENVAR AI siap dibuat.' },
  { id: 'kendali', label: 'Kendali jarak jauh', icon: MonitorSmartphone, toast: 'Kendali jarak jauh perangkat tersambung.' },
  { id: 'jelajahi', label: 'Jelajahi', icon: Grid2x2, toast: 'Jelajahi ratusan template GENVAR AI.' },
];

const AI_SETTINGS_ITEMS = [
  { id: 'akun', label: 'Akun', value: 'PT GENVAR Member', icon: UserRound },
  { id: 'ganti', label: 'Ganti akun', icon: RefreshCw },
  { id: 'plus', label: 'Upgrade ke GENVAR AI Plus', icon: Sparkles, accent: true },
  {
    id: 'sesuaikan',
    label: 'Sesuaikan GENVAR AI',
    sub: 'Kepribadian, memori, plugin, dan lainnya',
    icon: SlidersHorizontal,
  },
  { id: 'umum', label: 'Umum', icon: Settings },
  { id: 'batas', label: 'Penggunaan dan batasan', icon: Activity },
  { id: 'notif', label: 'Notifikasi', icon: Bell },
  { id: 'suara', label: 'Suara', icon: Volume2 },
  { id: 'selamat', label: 'Keselamatan', icon: ShieldCheck },
  { id: 'aman', label: 'Keamanan dan masuk', icon: KeyRound },
  { id: 'codex', label: 'Codex', icon: Code2 },
  { id: 'simpan', label: 'Penyimpanan', icon: HardDrive },
  { id: 'privasi', label: 'Pusat privasi', icon: Lock },
  { id: 'riwayat', label: 'Riwayat dan data', icon: History },
  { id: 'iklan', label: 'Kontrol iklan', icon: Megaphone },
];

/**
 * PDF 1 Refs 2, 3, 4: Clean White ChatGPT-style GENVAR AI (from PT GENVAR WORD)
 * - Ref 4: Spacious white chat screen, two-line menu button, "+ Tingkatkan" blue pill,
 *   temporary-chat button top-right, quick shortcuts ("Buat gambar atau stiker", "Tulis atau edit"),
 *   and capsule input "Tanya GENVAR AI" with "+", mic, and blue/emerald real-time voice button.
 * - Ref 2: Slide-out white Sidebar Drawer with "GENVAR AI" title, search icon, SVG menu list,
 *   recent chat history, bottom blue-emerald "Obrolan" capsule, and settings gear icon.
 * - Ref 3: Complete light-gray grouped Settings screen ("Pengaturan") with bottom "Cari pengaturan" bar.
 * Preserves live POST /api/copilot Gemini integration 100%.
 */
export const AiCopilotModal: React.FC<AiCopilotModalProps> = ({
  isOpen,
  language,
  onClose,
  onOpenToast,
}) => {
  const t = EXTENDED_I18N[language];
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [tempChat, setTempChat] = useState(false);
  const [voiceActive, setVoiceActive] = useState(false);
  const [settingsQuery, setSettingsQuery] = useState('');
  const [historyQuery, setHistoryQuery] = useState('');
  const [sidebarSearchOpen, setSidebarSearchOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sessions, setSessions] = useState<ChatSession[]>(INITIAL_SESSIONS);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [turns, setTurns] = useState<CopilotTurn[]>([]);
  const [camOpen, setCamOpen] = useState(false);
  const [portalEnabled, setPortalEnabled] = useState<boolean>(() => readPortalEnabled());
  const [portalMode, setPortalMode] = useState<PortalMode>('skip');
  const [portalRunKey, setPortalRunKey] = useState(0);
  const [mascotFailed, setMascotFailed] = useState(false);
  const [justReplied, setJustReplied] = useState(false);
  const wasOpenRef = useRef(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      const nextMode = resolvePortalMode({
        isReplay: false,
        animationEnabled: readPortalEnabled(),
        hasSeenBefore: readPortalSeen(),
        prefersReducedMotion: getPrefersReducedMotion(),
      });
      setPortalMode(nextMode);
      if (nextMode !== 'skip') {
        setPortalRunKey((k) => k + 1);
      }
    }
    wasOpenRef.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [turns, loading]);

  if (!isOpen) return null;

  const handlePortalFinish = () => {
    markPortalSeen();
    setPortalMode('skip');
  };

  const handleReplayPortal = () => {
    soundEngine.playClick();
    if (getPrefersReducedMotion()) {
      onOpenToast('Animasi dinonaktifkan karena pengaturan Reduce Motion perangkat Anda.');
      return;
    }
    setSettingsOpen(false);
    setDrawerOpen(false);
    setPortalRunKey((k) => k + 1);
    setPortalMode('full');
  };

  const handleTogglePortalEnabled = () => {
    soundEngine.playClick();
    const next = !portalEnabled;
    setPortalEnabled(next);
    writePortalEnabled(next);
    onOpenToast(
      next
        ? 'Animasi pembukaan portal GENVAR AI diaktifkan.'
        : 'Animasi pembukaan portal GENVAR AI dinonaktifkan.'
    );
  };

  const filteredSessions = sessions.filter((s) =>
    !historyQuery.trim() ? true : s.title.toLowerCase().includes(historyQuery.trim().toLowerCase())
  );

  const filteredSettings = AI_SETTINGS_ITEMS.filter((item) =>
    !settingsQuery.trim()
      ? true
      : item.label.toLowerCase().includes(settingsQuery.trim().toLowerCase())
  );

  const handleNewChat = () => {
    soundEngine.playClick();
    setActiveSessionId(null);
    setTurns([]);
    setDrawerOpen(false);
  };

  const askCopilot = async (promptText: string, imageDataUrl?: string) => {
    const clean = promptText.trim();
    if ((!clean && !imageDataUrl) || loading) return;
    const finalPrompt = clean || 'Tolong analisa gambar dari kamera langsung ini secara singkat dan berikan saran terbaik.';
    soundEngine.playClick();
    setInput('');
    const userTurn: CopilotTurn = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: finalPrompt,
      imageDataUrl,
    };
    setTurns((prev) => [...prev, userTurn]);

    if (!tempChat && !activeSessionId) {
      const newId = `s-${Date.now()}`;
      setActiveSessionId(newId);
      setSessions((prev) => [
        { id: newId, title: finalPrompt.slice(0, 34), turns: [userTurn] },
        ...prev,
      ]);
    }

    setLoading(true);
    try {
      const res = await fetch('/api/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: finalPrompt, language, imageDataUrl }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        setTurns((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: 'error',
            text: data.error || 'Tidak dapat terhubung ke layanan GENVAR AI saat ini. Silakan coba lagi.',
          },
        ]);
      } else {
        soundEngine.playCoinChime();
        setTurns((prev) => [
          ...prev,
          { id: `a-${Date.now()}`, role: 'assistant', text: data.reply! },
        ]);
        setJustReplied(true);
        window.setTimeout(() => setJustReplied(false), 1100);
      }
    } catch {
      setTurns((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'error',
          text: 'Koneksi ke server asisten terputus. Periksa jaringan lalu coba kembali.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      soundEngine.playClick();
      setCopiedId(id);
      onOpenToast('Teks berhasil disalin ke papan klip!');
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      onOpenToast('Gagal menyalin otomatis. Pilih teks secara manual.');
    }
  };

  // PDF 1 Ref 3: Complete Settings Screen
  if (settingsOpen) {
    return (
      <div
        className="fixed inset-0 z-50 flex flex-col bg-[#f4f5f7] text-slate-900"
        role="dialog"
        aria-modal="true"
        aria-label="Pengaturan GENVAR AI"
      >
        <header className="sticky top-0 z-10 flex items-center justify-between bg-[#f4f5f7]/95 px-4 py-3.5 backdrop-blur-md">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setSettingsOpen(false);
            }}
            aria-label="Kembali ke obrolan GENVAR AI"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-800 shadow-xs hover:bg-slate-100"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h2 className="font-display text-base font-extrabold text-slate-950">Pengaturan</h2>
          <button
            type="button"
            onClick={() => onOpenToast('GENVAR AI v4.2 · from PT GENVAR WORD')}
            aria-label="Informasi GENVAR AI"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-700 shadow-xs hover:bg-slate-100"
          >
            <Info className="h-5 w-5" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-4 pb-6 space-y-4">
          <div className="mx-auto max-w-xl overflow-hidden rounded-3xl bg-white shadow-xs divide-y divide-slate-100">
            <div className="flex w-full items-center justify-between gap-3 px-4 py-3.5">
              <div className="flex items-center gap-3 min-w-0">
                <Sparkles className="h-5 w-5 shrink-0 text-emerald-600" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900">
                    Animasi Pembukaan Portal AI
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Tampilkan adegan dua robot membuka portal saat GENVAR AI dibuka
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={portalEnabled}
                aria-label="Aktifkan animasi pembukaan portal AI"
                onClick={handleTogglePortalEnabled}
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                  portalEnabled ? 'bg-emerald-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                    portalEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
            <button
              type="button"
              onClick={handleReplayPortal}
              className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-emerald-50/70 transition"
            >
              <div className="flex items-center gap-3 min-w-0">
                <RotateCcw className="h-5 w-5 shrink-0 text-emerald-700" />
                <span className="text-sm font-semibold text-emerald-800">
                  Putar Ulang Pembukaan
                </span>
              </div>
              <ChevronRight className="h-4 w-4 text-emerald-600" />
            </button>
          </div>

          <div className="mx-auto max-w-xl overflow-hidden rounded-3xl bg-white shadow-xs divide-y divide-slate-100">
            {filteredSettings.slice(0, 4).map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onOpenToast(`${item.label} dibuka di pengaturan GENVAR AI.`);
                  }}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-slate-50 transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`h-5 w-5 shrink-0 ${
                        item.accent ? 'text-sky-600' : 'text-slate-700'
                      }`}
                    />
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-semibold ${
                          item.accent ? 'text-sky-700' : 'text-slate-900'
                        }`}
                      >
                        {item.label}
                      </p>
                      {item.sub && <p className="text-[11px] text-slate-500 truncate">{item.sub}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {item.value && (
                      <span className="text-xs font-medium text-slate-500">{item.value}</span>
                    )}
                    <ChevronRight className="h-4 w-4 text-slate-400" />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mx-auto max-w-xl overflow-hidden rounded-3xl bg-white shadow-xs divide-y divide-slate-100">
            {filteredSettings.slice(4).map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    if (item.id === 'riwayat') {
                      onOpenToast('Riwayat & data obrolan Anda terenkripsi aman.');
                    } else {
                      onOpenToast(`${item.label} — konfigurasi aktif.`);
                    }
                  }}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-slate-50 transition"
                >
                  <div className="flex items-center gap-3">
                    <Icon className="h-5 w-5 shrink-0 text-slate-700" />
                    <span className="text-sm font-medium text-slate-900">{item.label}</span>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-t border-slate-200/80 bg-[#f4f5f7] px-4 py-3">
          <div className="mx-auto max-w-xl flex items-center gap-2 rounded-full bg-white px-4 py-2.5 shadow-xs border border-slate-200/70">
            <Search className="h-4 w-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={settingsQuery}
              onChange={(e) => setSettingsQuery(e.target.value)}
              placeholder="Cari pengaturan"
              className="flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            {settingsQuery && (
              <button type="button" onClick={() => setSettingsQuery('')} aria-label="Hapus pencarian">
                <X className="h-4 w-4 text-slate-400" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-white text-slate-900"
      role="dialog"
      aria-modal="true"
      aria-label={t.copilotTitle}
    >
      {/* PDF 1 Ref 4: Clean White Top Header */}
      <header className="sticky top-0 z-20 flex items-center justify-between px-4 py-3 bg-white/95 backdrop-blur-sm border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setDrawerOpen(true);
            }}
            aria-label="Buka menu samping GENVAR AI"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100/90 hover:bg-slate-200 text-slate-900 transition"
          >
            <span className="flex flex-col gap-1.5">
              <span className="block h-0.5 w-4.5 w-[18px] rounded-full bg-slate-900" />
              <span className="block h-0.5 w-3 rounded-full bg-slate-900" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playCoinChime();
              onOpenToast('GENVAR AI Plus menghadirkan respons prioritas & generasi gambar HD.');
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 border border-sky-200 px-3.5 py-1.5 text-xs font-extrabold text-sky-700 hover:bg-sky-100 transition"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Tingkatkan</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {!mascotFailed && turns.length > 0 && (
            <img
              src={OFFICIAL_AI_COPILOT_PNG}
              alt=""
              aria-hidden="true"
              className={`hidden sm:block h-8 w-8 object-contain select-none ${
                loading ? 'gw-ai-thinking' : justReplied ? 'gw-ai-done' : ''
              }`}
              draggable={false}
            />
          )}
          <button
            type="button"
            onClick={handleReplayPortal}
            aria-label="Putar Ulang Pembukaan"
            title="Putar Ulang Pembukaan"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Putar Ulang Pembukaan</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setTempChat((v) => !v);
              onOpenToast(
                !tempChat
                  ? 'Mode obrolan sementara aktif (tidak disimpan ke riwayat).'
                  : 'Mode obrolan biasa aktif.'
              );
            }}
            aria-label="Obrolan sementara"
            className={`flex h-9 w-9 items-center justify-center rounded-full transition ${
              tempChat
                ? 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-400'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <SquarePen className="h-4.5 w-4.5 h-[18px] w-[18px]" />
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            aria-label="Tutup asisten pintar"
            className="flex h-9 w-9 items-center justify-center rounded-full text-slate-700 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Main Spacious White Chat Canvas */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4">
        <div className="mx-auto max-w-2xl h-full flex flex-col">
          {turns.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center px-4 py-8">
              <div className="relative mb-3 flex items-center justify-center">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-3 rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.22)_0%,rgba(59,130,246,0.14)_52%,transparent_75%)] blur-xl"
                />
                {!mascotFailed ? (
                  <img
                    src={OFFICIAL_AI_COPILOT_PNG}
                    alt="Maskot Resmi GENVAR WORD AI Co-Pilot"
                    className={`relative h-36 w-36 sm:h-44 sm:w-44 object-contain select-none drop-shadow-[0_10px_22px_rgba(4,120,87,0.25)] ${
                      loading ? 'gw-ai-thinking' : justReplied ? 'gw-ai-done' : 'gw-ai-idle'
                    }`}
                    draggable={false}
                    onError={() => setMascotFailed(true)}
                  />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-600 to-sky-600 text-white shadow-lg">
                    <Sparkles className="h-7 w-7" />
                  </div>
                )}
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-950 tracking-tight">
                SELAMAT DATANG DI GENVAR AI
              </h2>
              <p className="mt-1 text-xs font-semibold text-emerald-700">
                Teman Cerdas untuk Menjelajahi Dunia.
              </p>
              <p className="mt-2.5 max-w-sm text-sm text-slate-500">
                {tempChat
                  ? 'Obrolan sementara aktif. Pesan ini tidak akan masuk ke riwayat.'
                  : 'Apa yang bisa saya bantu hari ini? Buat ide konten, gambar, stiker, atau strategi toko.'}
              </p>
              <button
                type="button"
                onClick={handleTogglePortalEnabled}
                className="mt-4 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-semibold text-slate-600 hover:border-emerald-300 hover:text-emerald-800 transition"
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    portalEnabled ? 'bg-emerald-500' : 'bg-slate-400'
                  }`}
                />
                <span>Animasi Pembukaan: {portalEnabled ? 'Aktif' : 'Nonaktif'}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4 pb-6">
              {turns.map((turn) => (
                <div
                  key={turn.id}
                  className={`flex ${turn.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                      turn.role === 'user'
                        ? 'bg-slate-100 text-slate-950 font-medium rounded-br-sm'
                        : turn.role === 'error'
                        ? 'bg-rose-50 border border-rose-200 text-rose-800 rounded-bl-sm'
                        : 'bg-white border border-slate-100 text-slate-800 shadow-xs rounded-bl-sm'
                    }`}
                  >
                    {turn.imageDataUrl && (
                      <img
                        src={turn.imageDataUrl}
                        alt="Tangkapan kamera AI"
                        className="mb-2 max-h-48 w-full rounded-xl object-cover border border-black/10"
                      />
                    )}
                    <p>{turn.text}</p>
                    {turn.role === 'assistant' && (
                      <div className="mt-2.5 flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => void handleCopy(turn.id, turn.text)}
                          className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-200"
                        >
                          {copiedId === turn.id ? (
                            <Check className="h-3 w-3 text-emerald-600" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                          <span>{copiedId === turn.id ? 'Tersalin' : 'Salin'}</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex items-center gap-2.5 text-xs font-semibold text-emerald-700 px-2">
                  {!mascotFailed && (
                    <img
                      src={OFFICIAL_AI_COPILOT_PNG}
                      alt=""
                      aria-hidden="true"
                      className="h-8 w-8 object-contain gw-ai-thinking"
                      draggable={false}
                    />
                  )}
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>GENVAR AI sedang berpikir...</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* PDF 1 Ref 4: Bottom Quick Actions + Capsule Input */}
      <div className="bg-white px-4 pt-2 pb-5">
        <div className="mx-auto max-w-2xl space-y-2.5">
          {turns.length === 0 && (
            <div className="flex flex-col items-start gap-2 pl-1">
              <button
                type="button"
                onClick={() =>
                  void askCopilot(
                    'Buatkan konsep desain gambar dan stiker vector emerald-emas bertema perayaan 23 Desember 2026: Maju Halus.'
                  )
                }
                className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-700 hover:text-emerald-700 transition"
              >
                <ImageIcon className="h-4 w-4 text-slate-500" />
                <span>Buat gambar atau stiker</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  void askCopilot(
                    'Bantu tulis caption promosi video viral dan deskripsi produk GENVARMART yang menarik untuk pembeli Indonesia.'
                  )
                }
                className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-700 hover:text-emerald-700 transition"
              >
                <PenLine className="h-4 w-4 text-slate-500" />
                <span>Tulis atau edit</span>
              </button>
            </div>
          )}

          {voiceActive && (
            <div className="flex items-center justify-between rounded-2xl bg-gradient-to-r from-emerald-50 to-sky-50 border border-emerald-200 px-4 py-2.5">
              <div className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-ping" />
                <span className="text-xs font-bold text-emerald-900">
                  Mode suara real-time aktif — silakan berbicara
                </span>
              </div>
              <button
                type="button"
                onClick={() => setVoiceActive(false)}
                className="text-xs font-extrabold text-rose-600"
              >
                Hentikan
              </button>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void askCopilot(input);
            }}
            className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-2.5 py-1.5 shadow-[0_2px_16px_rgba(15,23,42,0.06)] focus-within:border-emerald-400"
          >
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setCamOpen(true);
              }}
              aria-label="Kamera AI Langsung"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-emerald-700 hover:bg-emerald-50"
            >
              <Camera className="h-5 w-5" />
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tanya GENVAR AI"
              className="min-w-0 flex-1 bg-transparent px-1 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onOpenToast('Dikte suara siap menangkap pertanyaan Anda.');
              }}
              aria-label="Input mikrofon"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-700 hover:bg-slate-100"
            >
              <Mic className="h-4.5 w-4.5 h-[18px] w-[18px]" />
            </button>

            {input.trim() ? (
              <button
                type="submit"
                disabled={loading}
                aria-label="Kirim pertanyaan ke asisten AI"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-emerald-600 to-sky-600 text-white shadow-sm hover:brightness-110 disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setVoiceActive((v) => !v);
                }}
                aria-label="Mode percakapan suara real-time"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-sky-600 to-emerald-600 text-white shadow-sm hover:brightness-110"
              >
                <AudioLines className="h-4.5 w-4.5 h-[18px] w-[18px]" />
              </button>
            )}
          </form>
        </div>
      </div>

      {/* PDF 1 Ref 2: Slide-Out White Sidebar Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/45 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-label="Menu Samping GENVAR AI"
        >
          <aside className="flex h-full w-[82%] max-w-[330px] flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between px-4 pt-4 pb-3">
              <div className="flex items-center gap-2.5">
                {!mascotFailed && (
                  <img
                    src={OFFICIAL_AI_COPILOT_PNG}
                    alt="GENVAR AI Resmi"
                    className="h-10 w-10 object-contain select-none"
                    draggable={false}
                  />
                )}
                <div>
                  <h3 className="font-display text-lg font-extrabold text-slate-950 leading-tight">GENVAR AI</h3>
                  <p className="text-[10px] font-semibold text-emerald-700">from PT GENVAR WORD</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSidebarSearchOpen((v) => !v)}
                aria-label="Cari riwayat obrolan"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200"
              >
                <Search className="h-4 w-4" />
              </button>
            </div>

            {sidebarSearchOpen && (
              <div className="px-4 pb-2">
                <input
                  type="text"
                  value={historyQuery}
                  onChange={(e) => setHistoryQuery(e.target.value)}
                  placeholder="Cari obrolan..."
                  className="w-full rounded-full bg-slate-100 px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-3 py-1 space-y-1">
              {SIDEBAR_MENUS.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setDrawerOpen(false);
                      if (item.id === 'sesuaikan') {
                        setSettingsOpen(true);
                      } else {
                        onOpenToast(item.toast);
                      }
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-800 hover:bg-slate-100 transition"
                  >
                    <Icon className="h-4.5 w-4.5 h-[18px] w-[18px] text-slate-600" />
                    <span>{item.label}</span>
                  </button>
                );
              })}

              <div className="my-3 border-t border-slate-100" />

              <div className="space-y-0.5">
                {filteredSessions.map((sess) => (
                  <div
                    key={sess.id}
                    className={`group flex items-center justify-between rounded-xl px-3 py-2 text-sm transition ${
                      activeSessionId === sess.id
                        ? 'bg-emerald-50 text-emerald-900 font-semibold'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setActiveSessionId(sess.id);
                        setTurns(
                          sess.turns.length > 0
                            ? sess.turns
                            : [
                                {
                                  id: `ctx-${sess.id}`,
                                  role: 'assistant',
                                  text: `Melanjutkan topik "${sess.title}". Silakan ketik pertanyaan lanjutan Anda.`,
                                },
                              ]
                        );
                        setDrawerOpen(false);
                      }}
                      className="flex-1 truncate text-left"
                    >
                      {sess.title}
                    </button>
                    {sess.id.startsWith('s-1') ? null : (
                      <button
                        type="button"
                        onClick={() =>
                          setSessions((prev) => prev.filter((item) => item.id !== sess.id))
                        }
                        aria-label={`Hapus ${sess.title}`}
                        className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3.5">
              <button
                type="button"
                onClick={handleNewChat}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-600 to-sky-600 px-4 py-2 text-xs font-extrabold text-white shadow-sm hover:brightness-110"
              >
                <SquarePen className="h-3.5 w-3.5" />
                <span>Obrolan</span>
              </button>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onOpenToast('Sinkronisasi data GENVAR Cloud aktif.');
                  }}
                  aria-label="Data cloud"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100"
                >
                  <Database className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setDrawerOpen(false);
                    setSettingsOpen(true);
                  }}
                  aria-label="Pengaturan GENVAR AI"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-slate-700 hover:bg-slate-100"
                >
                  <Settings className="h-4.5 w-4.5 h-[18px] w-[18px]" />
                </button>
              </div>
            </div>
          </aside>
          <button
            type="button"
            aria-label="Tutup menu samping"
            onClick={() => setDrawerOpen(false)}
            className="flex-1 h-full"
          />
        </div>
      )}

      <LiveDeviceCameraModal
        isOpen={camOpen}
        context="copilot"
        initialMode="photo"
        language={language}
        onClose={() => setCamOpen(false)}
        onOpenToast={onOpenToast}
        onCapture={(res: CapturedCameraResult) => {
          setCamOpen(false);
          if (res.kind === 'photo') {
            void askCopilot(
              res.aiText
                ? `Saya memotret ini lewat kamera langsung (hasil analisa awal: ${res.aiText}). Beri penjelasan lengkap dan ide lanjutan.`
                : input.trim() || 'Tolong analisa foto kamera langsung ini secara lengkap.',
              res.dataUrl
            );
          } else {
            void askCopilot(
              res.aiText || 'Video dari kamera langsung baru direkam. Berikan ide caption & strategi promosi terbaik.'
            );
          }
        }}
      />

      {portalMode !== 'skip' && (
        <GenvarAiPortalOpening
          key={portalRunKey}
          mode={portalMode}
          onComplete={handlePortalFinish}
          onSkip={handlePortalFinish}
        />
      )}
    </div>
  );
};
