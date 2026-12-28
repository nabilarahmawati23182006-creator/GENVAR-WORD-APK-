import React, { useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Bookmark,
  Camera,
  Check,
  Clapperboard,
  Compass,
  Eye,
  EyeOff,
  Flag,
  Grid3x3,
  Heart,
  Home,
  Image as ImageIcon,
  Info,
  Layers,
  MessageCircle,
  Mic,
  MoreHorizontal,
  MoreVertical,
  Music2,
  Palette,
  Play,
  Plus,
  QrCode,
  Repeat2,
  Search,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  SquarePen,
  Star,
  Timer,
  Tv,
  UserCheck,
  UserPlus,
  X,
  Zap,
} from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';
import { LiveDeviceCameraModal, type CapturedCameraResult } from './LiveDeviceCameraModal';

interface Genvarchet1ModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenToast: (msg: string) => void;
}

type G1Tab = 'home' | 'explore' | 'camera' | 'reels' | 'profile';
type G1DmFilter = 'inbox' | 'unread' | 'starred';
type G1DmChip = 'semua' | 'utama' | 'umum' | 'saluran' | 'permintaan';

interface G1Post {
  id: string;
  author: string;
  handle: string;
  avatarColor: string;
  gradient: [string, string, string];
  caption: string;
  likes: number;
  comments: number;
  reposts: number;
  liked?: boolean;
  reposted?: boolean;
  saved?: boolean;
  likedBy: string;
  slides: number;
}

interface G1DmMsg {
  id: string;
  fromMe: boolean;
  text: string;
  time: string;
  edited?: boolean;
  replyTo?: string;
  seen?: boolean;
  reaction?: string;
}

interface G1Thread {
  id: string;
  name: string;
  handle: string;
  color: string;
  preview: string;
  time: string;
  unread: boolean;
  starred: boolean;
  chip: G1DmChip;
  messages: G1DmMsg[];
}

const CHAT_THEMES = [
  { id: 'emerald', label: 'Hijau Emerald', bg: 'from-emerald-50 via-white to-teal-50', bubble: 'bg-emerald-700 text-white' },
  { id: 'sunset', label: 'Senja Merah-Ungu', bg: 'from-rose-100 via-orange-50 to-purple-100', bubble: 'bg-gradient-to-r from-rose-600 to-purple-600 text-white' },
  { id: 'pastel', label: 'Permen Pastel', bg: 'from-pink-50 via-sky-50 to-emerald-50', bubble: 'bg-gradient-to-r from-pink-500 to-sky-500 text-white' },
  { id: 'sky', label: 'Biru Langit', bg: 'from-sky-100 via-blue-50 to-cyan-50', bubble: 'bg-sky-600 text-white' },
];

const INITIAL_POSTS: G1Post[] = [
  {
    id: 'g1p-1',
    author: 'Nabila Rahmawati',
    handle: 'nabila.genvar',
    avatarColor: '#059669',
    gradient: ['#064e3b', '#0d9488', '#0284c7'],
    caption: 'Suasana peluncuran ekosistem GENVAR WORD 23 Desember 2026: Maju Halus bersama komunitas kreator Nusantara!',
    likes: 12300,
    comments: 342,
    reposts: 184,
    likedBy: 'kenzo.id',
    slides: 3,
  },
  {
    id: 'g1p-2',
    author: 'Rizky Pratama',
    handle: 'rizky.studio',
    avatarColor: '#1d4ed8',
    gradient: ['#0f172a', '#065f46', '#1e40af'],
    caption: 'Tips pencahayaan sinematik untuk konten harian langsung dari Studio Kamera Genvarchet.',
    likes: 8420,
    comments: 196,
    reposts: 92,
    likedBy: 'dewi.karya',
    slides: 2,
  },
  {
    id: 'g1p-3',
    author: 'Dewi Salsabila',
    handle: 'dewi.kreatif',
    avatarColor: '#be123c',
    gradient: ['#881337', '#065f46', '#172554'],
    caption: 'Kopi sore di kaki gunung sambil menyusun jadwal live minggu ini. Tetap semangat berkarya!',
    likes: 5640,
    comments: 128,
    reposts: 61,
    likedBy: 'khalif.r',
    slides: 1,
  },
];

const INITIAL_THREADS: G1Thread[] = [
  {
    id: 'dm-1',
    name: 'Nabila Rahmawati',
    handle: '@nabila.genvar',
    color: '#059669',
    preview: 'Video Reels terbaru sudah tayang!',
    time: '2 mnt',
    unread: true,
    starred: true,
    chip: 'utama',
    messages: [
      { id: 'm1', fromMe: false, text: 'Halo! Konsep konten 23 Desember keren banget.', time: '10:12' },
      { id: 'm2', fromMe: true, text: 'Terima kasih! Nanti kita kolaborasi Remix ya.', time: '10:13', seen: true },
    ],
  },
  {
    id: 'dm-2',
    name: 'Khalif Putraramadan',
    handle: '@khalif.p',
    color: '#0284c7',
    preview: 'Kiriman foto produk GENVARMART',
    time: '14 mnt',
    unread: true,
    starred: false,
    chip: 'utama',
    messages: [
      { id: 'm3', fromMe: false, text: 'Cek hasil jepretan katalog barunya ya.', time: '09:50' },
    ],
  },
  {
    id: 'dm-3',
    name: 'Grup Kreator Genvarchet',
    handle: 'Saluran Resmi',
    color: '#0f766e',
    preview: 'Pengumuman event akhir tahun 2026',
    time: '1 jam',
    unread: false,
    starred: true,
    chip: 'saluran',
    messages: [
      { id: 'm4', fromMe: false, text: 'Selamat bergabung di saluran kreator resmi!', time: '08:20' },
    ],
  },
  {
    id: 'dm-4',
    name: 'Dewi Salsabila',
    handle: '@dewi.kreatif',
    color: '#be123c',
    preview: 'Siap kolaborasi live malam ini?',
    time: '3 jam',
    unread: false,
    starred: false,
    chip: 'umum',
    messages: [
      { id: 'm5', fromMe: false, text: 'Siap kolaborasi live malam ini?', time: '06:40' },
    ],
  },
];

const EXPLORE_CHIPS = ['Untuk Anda', 'GENVAR TV', 'Shop', 'Gaya', 'Komik', 'Arsitektur', 'Wisata', 'Dekorasi'];

export const Genvarchet1Modal: React.FC<Genvarchet1ModalProps> = ({
  isOpen,
  onClose,
  onOpenToast,
}) => {
  const [tab, setTab] = useState<G1Tab>('home');
  const [posts, setPosts] = useState<G1Post[]>(INITIAL_POSTS);
  const [exploreChip, setExploreChip] = useState('Untuk Anda');
  const [exploreQ, setExploreQ] = useState('');
  const [qrOpen, setQrOpen] = useState(false);

  // Camera
  const [camMode, setCamMode] = useState<'STORY' | 'REELS'>('STORY');
  const [liveCamOpen, setLiveCamOpen] = useState(false);

  // Reels
  const [reelsScope, setReelsScope] = useState<'reels' | 'teman'>('reels');
  const [reelsLiked, setReelsLiked] = useState(false);
  const [reelsFollow, setReelsFollow] = useState(false);
  const [reelsSheetOpen, setReelsSheetOpen] = useState(false);
  const [autoScroll, setAutoScroll] = useState(false);

  // DM Inbox & Room
  const [dmOpen, setDmOpen] = useState(false);
  const [dmFilter, setDmFilter] = useState<G1DmFilter>('inbox');
  const [dmFilterMenu, setDmFilterMenu] = useState(false);
  const [dmChip, setDmChip] = useState<G1DmChip>('semua');
  const [threads, setThreads] = useState<G1Thread[]>(INITIAL_THREADS);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [vanishMode, setVanishMode] = useState(false);
  const [chatThemeIdx, setChatThemeIdx] = useState(0);
  const [themeSheetOpen, setThemeSheetOpen] = useState(false);
  const [dmDraft, setDmDraft] = useState('');
  const [editingMsgId, setEditingMsgId] = useState<string | null>(null);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [userNote, setUserNote] = useState('Tulis catatan');

  // Profile & Public Creator Profile
  const [profileGridTab, setProfileGridTab] = useState<'grid' | 'reels' | 'repost' | 'tagged'>('grid');
  const [publicCreator, setPublicCreator] = useState<{ name: string; handle: string; color: string } | null>(null);
  const [publicFollowed, setPublicFollowed] = useState(false);

  if (!isOpen) return null;

  const activeThread = threads.find((t) => t.id === activeThreadId) || null;
  const activeTheme = CHAT_THEMES[chatThemeIdx];

  const togglePostField = (id: string, field: 'liked' | 'reposted' | 'saved') => {
    soundEngine.playClick();
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const next = !p[field];
        return {
          ...p,
          [field]: next,
          likes: field === 'liked' ? p.likes + (next ? 1 : -1) : p.likes,
          reposts: field === 'reposted' ? p.reposts + (next ? 1 : -1) : p.reposts,
        };
      })
    );
  };

  const handleSendDm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !dmDraft.trim()) return;
    soundEngine.playClick();
    const clean = dmDraft.trim();

    if (editingMsgId) {
      setThreads((prev) =>
        prev.map((th) =>
          th.id === activeThread.id
            ? {
                ...th,
                messages: th.messages.map((m) =>
                  m.id === editingMsgId ? { ...m, text: clean, edited: true } : m
                ),
              }
            : th
        )
      );
      setEditingMsgId(null);
      setDmDraft('');
      onOpenToast('Pesan berhasil diperbarui (Diedit).');
      return;
    }

    const newMsg: G1DmMsg = {
      id: `m-${Date.now()}`,
      fromMe: true,
      text: clean,
      time: 'Baru saja',
      replyTo: replyingTo || undefined,
      seen: true,
    };
    setThreads((prev) =>
      prev.map((th) =>
        th.id === activeThread.id
          ? { ...th, preview: clean, time: 'Baru saja', messages: [...th.messages, newMsg] }
          : th
      )
    );
    setDmDraft('');
    setReplyingTo(null);
  };

  const filteredDms = threads.filter((t) => {
    if (dmFilter === 'unread' && !t.unread) return false;
    if (dmFilter === 'starred' && !t.starred) return false;
    if (dmChip !== 'semua' && t.chip !== dmChip) return false;
    return true;
  });

  // Public Creator Profile overlay (Tambahan 7 Ref 7)
  if (publicCreator) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col bg-white text-slate-900">
        <header className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
          <button
            type="button"
            onClick={() => setPublicCreator(null)}
            aria-label="Kembali"
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-slate-100"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <span className="flex items-center gap-1 font-display text-sm font-extrabold">
            {publicCreator.handle}
            <BadgeCheck className="h-4 w-4 text-emerald-600" />
          </span>
          <button
            type="button"
            onClick={() => onOpenToast('Opsi profil kreator dibuka.')}
            aria-label="Opsi"
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-slate-100"
          >
            <MoreHorizontal className="h-5 w-5" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-5 space-y-4">
          <div className="flex items-center gap-5">
            <div
              className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full font-display text-2xl font-extrabold text-white ring-4 ring-emerald-200"
              style={{ backgroundColor: publicCreator.color }}
            >
              {publicCreator.name.slice(0, 1)}
            </div>
            <div className="grid flex-1 grid-cols-3 text-center">
              <div>
                <p className="font-display text-base font-extrabold">574</p>
                <p className="text-[11px] text-slate-500">Postingan</p>
              </div>
              <div>
                <p className="font-display text-base font-extrabold">12,8 rb</p>
                <p className="text-[11px] text-slate-500">Pengikut</p>
              </div>
              <div>
                <p className="font-display text-base font-extrabold">712</p>
                <p className="text-[11px] text-slate-500">Mengikuti</p>
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <p className="text-sm font-extrabold">{publicCreator.name}</p>
            <p className="text-xs text-slate-600">
              Kreator visual &amp; komunitas resmi Genvarchet · from PT GENVAR WORD
            </p>
            <p className="text-[11px] text-slate-400">Diikuti oleh kenzo.id, dewi.kreatif, dan 14 lainnya</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setPublicFollowed((v) => !v);
              }}
              className={`flex-1 min-h-[38px] rounded-xl text-xs font-extrabold transition ${
                publicFollowed
                  ? 'bg-slate-100 text-slate-800'
                  : 'bg-emerald-700 text-white hover:bg-emerald-600'
              }`}
            >
              {publicFollowed ? 'Mengikuti' : 'Ikuti'}
            </button>
            <button
              type="button"
              onClick={() => {
                setPublicCreator(null);
                setDmOpen(true);
                setActiveThreadId('dm-1');
              }}
              className="flex-1 min-h-[38px] rounded-xl bg-slate-100 text-xs font-extrabold text-slate-900 hover:bg-slate-200"
            >
              Pesan
            </button>
            <button
              type="button"
              onClick={() => onOpenToast('Menampilkan rekomendasi kreator serupa.')}
              aria-label="Rekomendasi kreator"
              className="flex h-[38px] w-[38px] items-center justify-center rounded-xl bg-slate-100 text-slate-800"
            >
              <UserPlus className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-0.5 pt-2">
            {Array.from({ length: 9 }, (_, i) => (
              <div
                key={i}
                className="relative aspect-square rounded-sm"
                style={{
                  background: `linear-gradient(135deg, ${
                    i % 2 === 0 ? '#065f46' : '#1e3a8a'
                  }, ${i % 3 === 0 ? '#be123c' : '#0ea5e9'})`,
                }}
              >
                {i % 3 === 0 && (
                  <Play className="absolute right-1.5 top-1.5 h-3.5 w-3.5 text-white drop-shadow" />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Active DM Chat Room (Vanish Mode, Edit Pesan, Balas Kutipan, Themes)
  if (dmOpen && activeThread) {
    return (
      <div
        className={`fixed inset-0 z-50 flex flex-col ${
          vanishMode
            ? 'bg-[#070a09] text-white'
            : `bg-gradient-to-b ${activeTheme.bg} text-slate-900`
        }`}
      >
        <header
          className={`flex items-center justify-between px-4 py-3 border-b ${
            vanishMode ? 'border-white/10 bg-black/90' : 'border-slate-200/70 bg-white/95'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                setActiveThreadId(null);
                setVanishMode(false);
              }}
              aria-label="Kembali ke daftar pesan"
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-black/10"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white"
              style={{ backgroundColor: activeThread.color }}
            >
              {activeThread.name.slice(0, 1)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold">{activeThread.name}</p>
              <p className={`text-[10px] ${vanishMode ? 'text-emerald-300' : 'text-emerald-700'}`}>
                {vanishMode ? 'Mode Menghilang Aktif' : 'Aktif 5 mnt lalu'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setVanishMode((v) => !v);
                onOpenToast(
                  !vanishMode
                    ? 'Mode Menghilang aktif. Pesan yang dilihat hilang saat obrolan ditutup.'
                    : 'Mode Menghilang dimatikan.'
                );
              }}
              aria-label="Mode Menghilang"
              className={`flex h-9 w-9 items-center justify-center rounded-full ${
                vanishMode ? 'bg-emerald-700 text-white' : 'hover:bg-slate-100 text-slate-700'
              }`}
            >
              {vanishMode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setThemeSheetOpen(true)}
              aria-label="Tema obrolan"
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-black/10"
            >
              <Palette className="h-4 w-4" />
            </button>
          </div>
        </header>

        {vanishMode && (
          <div className="flex flex-col items-center py-3 px-4 text-center border-b border-white/10">
            <button
              type="button"
              onClick={() => setVanishMode(false)}
              className="rounded-full bg-white/15 border border-white/25 px-4 py-1 text-[11px] font-bold text-white"
            >
              Matikan Mode Menghilang
            </button>
            <p className="mt-2 text-[11px] text-slate-400">
              Mode Menghilang · Pesan yang sudah dilihat akan hilang saat Anda menutup obrolan.
            </p>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          {activeThread.messages.map((m) => (
            <div key={m.id} className={`flex flex-col ${m.fromMe ? 'items-end' : 'items-start'}`}>
              {m.edited && (
                <span className="mb-0.5 text-[10px] font-medium text-slate-400">Diedit</span>
              )}
              {m.replyTo && (
                <div className="mb-1 max-w-[75%] rounded-lg border-l-2 border-emerald-500 bg-black/5 px-2.5 py-1 text-[10px] text-slate-500">
                  Membalas: {m.replyTo}
                </div>
              )}
              <div
                className={`max-w-[78%] rounded-2xl px-3.5 py-2.5 text-sm shadow-xs ${
                  m.fromMe
                    ? vanishMode
                      ? 'bg-emerald-600 text-white rounded-br-sm'
                      : `${activeTheme.bubble} rounded-br-sm`
                    : vanishMode
                    ? 'bg-white/15 text-white rounded-bl-sm'
                    : 'bg-white text-slate-900 border border-slate-200/70 rounded-bl-sm'
                }`}
              >
                <p>{m.text}</p>
              </div>
              <div className="mt-1 flex items-center gap-2 text-[10px] text-slate-400">
                <span>{m.time}</span>
                {m.fromMe && m.seen && <span>· Dilihat</span>}
                <button
                  type="button"
                  onClick={() => {
                    setReplyingTo(m.text);
                    setEditingMsgId(null);
                  }}
                  className="hover:text-emerald-600 font-semibold"
                >
                  Balas
                </button>
                {m.fromMe && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingMsgId(m.id);
                      setDmDraft(m.text);
                      setReplyingTo(null);
                    }}
                    className="hover:text-emerald-600 font-semibold"
                  >
                    Edit
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {(editingMsgId || replyingTo) && (
          <div className="flex items-center justify-between bg-emerald-50 px-4 py-2 text-xs text-emerald-900 border-t border-emerald-200">
            <span className="truncate">
              {editingMsgId ? 'Edit pesan' : `Membalas: "${replyingTo}"`}
            </span>
            <button
              type="button"
              onClick={() => {
                setEditingMsgId(null);
                setReplyingTo(null);
                setDmDraft('');
              }}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <form
          onSubmit={handleSendDm}
          className={`flex items-center gap-2 px-3 py-2.5 border-t ${
            vanishMode ? 'border-white/10 bg-black' : 'border-slate-200 bg-white'
          }`}
        >
          <button
            type="button"
            onClick={() => setLiveCamOpen(true)}
            aria-label="Kamera"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-white"
          >
            <Camera className="h-4 w-4" />
          </button>
          <input
            type="text"
            value={dmDraft}
            onChange={(e) => setDmDraft(e.target.value)}
            placeholder={editingMsgId ? 'Edit pesan...' : 'Pesan...'}
            className={`flex-1 rounded-full px-4 py-2 text-sm focus:outline-none ${
              vanishMode ? 'bg-white/10 text-white placeholder:text-slate-400' : 'bg-slate-100 text-slate-900'
            }`}
          />
          <button
            type="button"
            onClick={() => onOpenToast('Rekam suara siap digunakan.')}
            aria-label="Mikrofon"
            className="p-2 text-slate-500 hover:text-emerald-700"
          >
            <Mic className="h-4 w-4" />
          </button>
          <button
            type="submit"
            className="rounded-full bg-emerald-700 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-emerald-600"
          >
            {editingMsgId ? 'Selesai' : 'Kirim'}
          </button>
        </form>

        {themeSheetOpen && (
          <div className="fixed inset-0 z-60 flex flex-col justify-end bg-black/50">
            <button type="button" className="flex-1" onClick={() => setThemeSheetOpen(false)} />
            <div className="rounded-t-3xl bg-white p-5 space-y-3 text-slate-900">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-extrabold">Tema Obrolan</h3>
                <button type="button" onClick={() => setThemeSheetOpen(false)}>
                  <X className="h-5 w-5 text-slate-500" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {CHAT_THEMES.map((th, i) => (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() => {
                      setChatThemeIdx(i);
                      setThemeSheetOpen(false);
                      soundEngine.playClick();
                      onOpenToast(`Tema diubah ke ${th.label}.`);
                    }}
                    className={`rounded-2xl border p-3 text-left transition ${
                      chatThemeIdx === i ? 'border-emerald-600 bg-emerald-50' : 'border-slate-200'
                    }`}
                  >
                    <div className={`h-8 rounded-xl bg-gradient-to-r ${th.bg} border border-black/5 mb-2`} />
                    <p className="text-xs font-bold">{th.label}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <LiveDeviceCameraModal
          isOpen={liveCamOpen}
          context="chat"
          initialMode="photo"
          onClose={() => setLiveCamOpen(false)}
          onOpenToast={onOpenToast}
          onCapture={(res: CapturedCameraResult) => {
            setLiveCamOpen(false);
            const label = res.kind === 'video' ? '[Video Kamera Langsung]' : '[Foto Kamera Langsung]';
            const msgText = res.aiText ? `${label} ${res.aiText}` : label;
            setThreads((prev) =>
              prev.map((th) =>
                th.id === activeThread.id
                  ? {
                      ...th,
                      preview: label,
                      time: 'Baru saja',
                      messages: [
                        ...th.messages,
                        { id: `cam-${Date.now()}`, fromMe: true, text: msgText, time: 'Baru saja', seen: false },
                      ],
                    }
                  : th
              )
            );
            onOpenToast('Media kamera langsung terkirim ke obrolan.');
          }}
        />
      </div>
    );
  }

  // DM Inbox List (Notes row, Filter Kotak Masuk/Belum Dibaca/Berbintang, Chips, Pesan Kemitraan)
  if (dmOpen) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col bg-white text-slate-900">
        <header className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDmOpen(false)}
              aria-label="Kembali ke feed Genvarchet"
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-slate-100"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <h2 className="font-display text-base font-extrabold">Genvarchet Direct</h2>
          </div>
          <div className="flex items-center gap-1 relative">
            <button
              type="button"
              onClick={() => setDmFilterMenu((v) => !v)}
              aria-label="Filter kotak masuk"
              className="flex h-9 items-center gap-1 rounded-full bg-emerald-50 px-3 text-[11px] font-bold text-emerald-800"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>{dmFilter === 'inbox' ? 'Kotak Masuk' : dmFilter === 'unread' ? 'Belum Dibaca' : 'Berbintang'}</span>
            </button>
            {dmFilterMenu && (
              <div className="absolute right-0 top-10 z-20 w-44 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl">
                {(
                  [
                    { id: 'inbox', label: 'Kotak Masuk' },
                    { id: 'unread', label: 'Belum Dibaca' },
                    { id: 'starred', label: 'Berbintang' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setDmFilter(opt.id);
                      setDmFilterMenu(false);
                    }}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold hover:bg-emerald-50"
                  >
                    <span>{opt.label}</span>
                    {dmFilter === opt.id && <Check className="h-3.5 w-3.5 text-emerald-700" />}
                  </button>
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={() => onOpenToast('Tulis pesan baru.')}
              aria-label="Pesan baru"
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-slate-100"
            >
              <SquarePen className="h-4.5 w-4.5 h-[18px] w-[18px]" />
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-4 pt-3 pb-6 space-y-4">
          {/* Notes / Thought Bubble Row */}
          <div className="flex items-end gap-3 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => {
                setUserNote('Semangat!');
                onOpenToast('Catatan Anda diperbarui.');
              }}
              className="flex w-[84px] flex-col items-center gap-1 shrink-0"
            >
              <span className="max-w-full truncate rounded-2xl border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 shadow-2xs">
                {userNote}
              </span>
              <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-emerald-700 font-display text-lg font-extrabold text-white">
                K
                <Plus className="absolute -bottom-0.5 -right-0.5 h-5 w-5 rounded-full bg-emerald-500 p-0.5 text-white ring-2 ring-white" />
              </span>
              <span className="w-full truncate text-center text-[10px] font-bold text-slate-700">
                Catatan Anda
              </span>
            </button>
            {threads.slice(0, 3).map((th, idx) => (
              <button
                key={`note-${th.id}`}
                type="button"
                onClick={() => setActiveThreadId(th.id)}
                className="flex w-[84px] flex-col items-center gap-1 shrink-0"
              >
                <span className="max-w-full truncate rounded-2xl border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] text-slate-600 shadow-2xs">
                  {idx === 0 ? 'Edit Reels' : idx === 1 ? 'Live jam 8' : 'Maju Halus!'}
                </span>
                <span
                  className="flex h-14 w-14 items-center justify-center rounded-full font-display text-base font-extrabold text-white"
                  style={{ backgroundColor: th.color }}
                >
                  {th.name.slice(0, 1)}
                </span>
                <span className="w-full truncate text-center text-[10px] font-medium text-slate-600">
                  {th.name.split(' ')[0]}
                </span>
              </button>
            ))}
          </div>

          {/* Filter Chips */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'semua', label: 'Semua' },
                { id: 'utama', label: 'Utama' },
                { id: 'umum', label: 'Umum' },
                { id: 'saluran', label: 'Saluran' },
                { id: 'permintaan', label: 'Permintaan' },
              ] as const
            ).map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setDmChip(c.id)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  dmChip === c.id ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          {/* Pesan Kemitraan row */}
          <button
            type="button"
            onClick={() => onOpenToast('Membuka 12 pesan kemitraan brand & kreator.')}
            className="flex w-full items-center justify-between rounded-2xl bg-rose-50/70 border border-rose-100 px-3 py-2.5 text-left"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-rose-500 text-white">
                <Sparkles className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-extrabold text-slate-900">Pesan Kemitraan</p>
                <p className="text-xs font-semibold text-rose-600">12 pesan baru · 2 jam</p>
              </div>
            </div>
            <Star className="h-4 w-4 text-rose-500" />
          </button>

          {/* Threads List */}
          <div className="divide-y divide-slate-100">
            {filteredDms.map((th) => (
              <button
                key={th.id}
                type="button"
                onClick={() => setActiveThreadId(th.id)}
                className="flex w-full items-center justify-between gap-3 py-3 text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full font-display text-base font-extrabold text-white"
                    style={{ backgroundColor: th.color }}
                  >
                    {th.name.slice(0, 1)}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <p className={`truncate text-sm ${th.unread ? 'font-extrabold' : 'font-semibold'}`}>
                        {th.name}
                      </p>
                      {th.starred && <Star className="h-3 w-3 fill-amber-400 text-amber-400" />}
                    </div>
                    <p className="truncate text-xs text-slate-500">{th.preview}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className="text-[10px] text-slate-400">{th.time}</span>
                  {th.unread && <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-white text-slate-900">
      {/* Top Header (Hidden on dark Camera/Reels) */}
      {tab !== 'camera' && tab !== 'reels' && (
        <header className="flex items-center justify-between border-b border-slate-100 bg-white px-4 py-3 shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              aria-label="Kembali ke Kotak Masuk"
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-slate-100"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <span className="font-display text-xl font-extrabold italic tracking-tight text-emerald-800">
              Genvarchet
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setTab('camera')}
              aria-label="Buat Story atau Reels"
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-emerald-50 text-emerald-800"
            >
              <Plus className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => onOpenToast('Belum ada notifikasi suka baru.')}
              aria-label="Aktivitas Suka"
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-emerald-50 text-slate-800"
            >
              <Heart className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setDmOpen(true)}
              aria-label="Buka Pesan Direct"
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-emerald-50 text-emerald-800"
            >
              <Send className="h-5 w-5" />
            </button>
          </div>
        </header>
      )}

      {/* Body Switcher */}
      <main className="flex-1 overflow-y-auto">
        {tab === 'home' && (
          <div className="pb-6">
            {/* Story Bar */}
            <div className="flex items-start gap-3 overflow-x-auto no-scrollbar border-b border-slate-100 px-4 py-3">
              <button
                type="button"
                onClick={() => setTab('camera')}
                className="flex flex-col items-center gap-1 shrink-0"
              >
                <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-emerald-700 font-display text-lg font-extrabold text-white ring-2 ring-emerald-200">
                  K
                  <Plus className="absolute -bottom-0.5 -right-0.5 h-5 w-5 rounded-full bg-emerald-500 p-0.5 text-white ring-2 ring-white" />
                </span>
                <span className="text-[11px] font-semibold">Cerita Anda</span>
              </button>
              {['Nabila', 'Rizky', 'Dewi', 'Khalif', 'Siti'].map((n, i) => (
                <button
                  key={n}
                  type="button"
                  onClick={() =>
                    setPublicCreator({
                      name: n,
                      handle: `${n.toLowerCase()}.genvar`,
                      color: i % 2 === 0 ? '#059669' : '#0284c7',
                    })
                  }
                  className="flex flex-col items-center gap-1 shrink-0"
                >
                  <span className="rounded-full bg-gradient-to-tr from-emerald-500 via-teal-400 to-sky-500 p-[2.5px]">
                    <span className="flex h-[59px] w-[59px] items-center justify-center rounded-full border-2 border-white bg-slate-900 font-display text-base font-extrabold text-white">
                      {n.slice(0, 1)}
                    </span>
                  </span>
                  <span className="text-[11px] font-medium text-slate-700">{n}</span>
                </button>
              ))}
            </div>

            {/* Interactive Feed Cards */}
            <div className="divide-y divide-slate-100">
              {posts.map((post) => (
                <article key={post.id} className="pb-4">
                  <div className="flex items-center justify-between px-4 py-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        setPublicCreator({
                          name: post.author,
                          handle: post.handle,
                          color: post.avatarColor,
                        })
                      }
                      className="flex items-center gap-2.5"
                    >
                      <span
                        className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-extrabold text-white"
                        style={{ backgroundColor: post.avatarColor }}
                      >
                        {post.author.slice(0, 1)}
                      </span>
                      <div className="text-left">
                        <p className="flex items-center gap-1 text-xs font-extrabold">
                          {post.handle}
                          <BadgeCheck className="h-3.5 w-3.5 text-emerald-600" />
                        </p>
                        <p className="text-[10px] text-slate-400">Genvarchet Original</p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setReelsSheetOpen(true)}
                      aria-label="Opsi postingan"
                      className="p-1.5 text-slate-500"
                    >
                      <MoreHorizontal className="h-5 w-5" />
                    </button>
                  </div>

                  {/* High-contrast Media Card */}
                  <div
                    className="relative aspect-square w-full flex flex-col items-center justify-center p-6 text-center text-white"
                    style={{
                      background: `linear-gradient(145deg, ${post.gradient[0]}, ${post.gradient[1]}, ${post.gradient[2]})`,
                    }}
                  >
                    <Sparkles className="h-12 w-12 text-emerald-200 mb-3" />
                    <p className="font-display text-lg font-extrabold max-w-xs leading-snug drop-shadow line-clamp-3">
                      {post.caption}
                    </p>
                    {post.slides > 1 && (
                      <div className="absolute bottom-3 flex items-center gap-1.5">
                        {Array.from({ length: post.slides }, (_, i) => (
                          <span
                            key={i}
                            className={`h-1.5 rounded-full ${i === 0 ? 'w-4 bg-white' : 'w-1.5 bg-white/45'}`}
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Action Row: Suka, Komentar, Repost, Bagikan, Simpan */}
                  <div className="flex items-center justify-between px-4 pt-3 pb-1.5">
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => togglePostField(post.id, 'liked')}
                        aria-label="Suka"
                        className="flex items-center gap-1"
                      >
                        <Heart className={`h-5 w-5 ${post.liked ? 'fill-rose-500 text-rose-500' : 'text-slate-800'}`} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenToast('Komentar postingan dibuka.')}
                        aria-label="Komentar"
                        className="flex items-center gap-1 text-xs font-bold text-slate-700"
                      >
                        <MessageCircle className="h-5 w-5" />
                        <span>{post.comments}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => togglePostField(post.id, 'reposted')}
                        aria-label="Repost"
                        className={`flex items-center gap-1 text-xs font-bold ${
                          post.reposted ? 'text-emerald-700' : 'text-slate-700'
                        }`}
                      >
                        <Repeat2 className="h-5 w-5" />
                        <span>{post.reposts}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDmOpen(true)}
                        aria-label="Bagikan"
                      >
                        <Send className="h-5 w-5 text-slate-800" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => togglePostField(post.id, 'saved')}
                      aria-label="Simpan"
                    >
                      <Bookmark className={`h-5 w-5 ${post.saved ? 'fill-emerald-700 text-emerald-700' : 'text-slate-800'}`} />
                    </button>
                  </div>

                  <div className="px-4 space-y-1">
                    <p className="text-xs font-bold">
                      Disukai oleh <span className="font-extrabold">{post.likedBy}</span> dan{' '}
                      {post.likes.toLocaleString('id-ID')} lainnya
                    </p>
                    <p className="text-xs text-slate-700 line-clamp-2">
                      <span className="font-extrabold text-slate-950 mr-1">{post.handle}</span>
                      {post.caption}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {tab === 'explore' && (
          <div className="px-3 py-3 space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex flex-1 items-center gap-2 rounded-full bg-slate-100 px-3.5 py-2">
                <Search className="h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={exploreQ}
                  onChange={(e) => setExploreQ(e.target.value)}
                  placeholder="Cari di Genvarchet..."
                  className="flex-1 bg-transparent text-xs focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => setQrOpen(true)}
                aria-label="Pemindai Kode QR"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-50 text-emerald-800"
              >
                <QrCode className="h-4.5 w-4.5 h-[18px] w-[18px]" />
              </button>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              {EXPLORE_CHIPS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setExploreChip(c)}
                  className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold border transition ${
                    exploreChip === c
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-1">
              {Array.from({ length: 12 }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setTab('reels')}
                  className={`relative rounded-md overflow-hidden ${i === 1 ? 'row-span-2 aspect-auto min-h-[210px]' : 'aspect-square'}`}
                  style={{
                    background: `linear-gradient(135deg, ${
                      ['#065f46', '#1e3a8a', '#881337', '#0f766e'][i % 4]
                    }, ${['#10b981', '#0ea5e9', '#f43f5e', '#f59e0b'][i % 4]})`,
                  }}
                >
                  {i % 3 === 0 ? (
                    <Play className="absolute right-1.5 top-1.5 h-3.5 w-3.5 text-white drop-shadow" />
                  ) : i % 3 === 1 ? (
                    <Layers className="absolute right-1.5 top-1.5 h-3.5 w-3.5 text-white drop-shadow" />
                  ) : null}
                  <span className="absolute bottom-1.5 left-1.5 text-[9px] font-bold text-white/90">
                    {exploreChip}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {tab === 'camera' && (
          <LiveDeviceCameraModal
            isOpen={true}
            context="story"
            title={camMode === 'REELS' ? 'Kamera Reels Genvarchet' : 'Kamera Story Genvarchet'}
            initialMode={camMode === 'REELS' ? 'video' : 'photo'}
            onClose={() => setTab('home')}
            onOpenToast={onOpenToast}
            onCapture={(res: CapturedCameraResult) => {
              soundEngine.playCoinChime();
              onOpenToast(
                res.aiText
                  ? `${camMode} berhasil ditangkap dengan saran AI!`
                  : `${camMode} dari kamera langsung siap dibagikan!`
              );
              setTab('home');
            }}
          />
        )}

        {tab === 'reels' && (
          <div className="relative h-full bg-gradient-to-b from-slate-950 via-[#04241c] to-black text-white flex flex-col justify-between p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 text-base font-extrabold">
                <button
                  type="button"
                  onClick={() => setReelsScope('reels')}
                  className={reelsScope === 'reels' ? 'text-white' : 'text-white/50'}
                >
                  Reels
                </button>
                <button
                  type="button"
                  onClick={() => setReelsScope('teman')}
                  className={reelsScope === 'teman' ? 'text-emerald-300' : 'text-white/50'}
                >
                  Teman
                </button>
              </div>
              <button type="button" onClick={() => setTab('camera')} aria-label="Kamera Reels">
                <Camera className="h-5 w-5" />
              </button>
            </div>

            <div className="flex items-end justify-between gap-3">
              <div className="space-y-2 pb-1">
                <div className="flex items-center gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 font-display text-xs font-extrabold">
                    G
                  </span>
                  <span className="flex items-center gap-1 text-sm font-extrabold">
                    genvarchet.official
                    <BadgeCheck className="h-4 w-4 text-emerald-400" />
                  </span>
                  <button
                    type="button"
                    onClick={() => setReelsFollow((v) => !v)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold border ${
                      reelsFollow ? 'border-white/40 text-white' : 'border-emerald-400 bg-emerald-600 text-white'
                    }`}
                  >
                    {reelsFollow ? 'Mengikuti' : 'Ikuti'}
                  </button>
                </div>
                <p className="text-xs text-white/90 max-w-[260px]">
                  {reelsScope === 'teman'
                    ? 'Momen terbaik dari lingkaran teman Genvarchet Anda.'
                    : 'Reels pilihan GENVAR WORD · Maju Halus menuju 23 Desember 2026!'}
                </p>
                <p className="flex items-center gap-1.5 text-[11px] text-emerald-200">
                  <Music2 className="h-3.5 w-3.5" />
                  <span>Audio Asli · Genvarchet Sound</span>
                </p>
              </div>

              <div className="flex flex-col items-center gap-4 pb-1">
                <button
                  type="button"
                  onClick={() => setReelsLiked((v) => !v)}
                  className="flex flex-col items-center gap-0.5 text-[10px] font-bold"
                >
                  <Heart className={`h-6 w-6 ${reelsLiked ? 'fill-rose-500 text-rose-500' : 'text-white'}`} />
                  <span>{reelsLiked ? '12,4 rb' : '12,3 rb'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenToast('Komentar Reels dibuka.')}
                  className="flex flex-col items-center gap-0.5 text-[10px] font-bold"
                >
                  <MessageCircle className="h-6 w-6" />
                  <span>825</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenToast('Reels berhasil diposting ulang!')}
                  className="flex flex-col items-center gap-0.5 text-[10px] font-bold"
                >
                  <Repeat2 className="h-6 w-6" />
                  <span>419</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDmOpen(true)}
                  className="flex flex-col items-center gap-0.5 text-[10px] font-bold"
                >
                  <Send className="h-6 w-6" />
                  <span>6.382</span>
                </button>
                <button
                  type="button"
                  onClick={() => setReelsSheetOpen(true)}
                  aria-label="Opsi lanjutan Reels"
                >
                  <MoreVertical className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {tab === 'profile' && (
          <div className="px-4 py-4 space-y-4">
            <div className="flex items-center gap-5">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-600 to-teal-700 font-display text-2xl font-extrabold text-white ring-4 ring-emerald-200">
                G
              </div>
              <div className="grid flex-1 grid-cols-3 text-center">
                <div>
                  <p className="font-display text-base font-extrabold">1.250</p>
                  <p className="text-[11px] text-slate-500">Postingan</p>
                </div>
                <div>
                  <p className="font-display text-base font-extrabold">98,7 rb</p>
                  <p className="text-[11px] text-slate-500">Pengikut</p>
                </div>
                <div>
                  <p className="font-display text-base font-extrabold">156</p>
                  <p className="text-[11px] text-slate-500">Mengikuti</p>
                </div>
              </div>
            </div>
            <div>
              <p className="text-sm font-extrabold flex items-center gap-1">
                Genvarchet Official <BadgeCheck className="h-4 w-4 text-emerald-600" />
              </p>
              <p className="text-xs text-slate-600">Connect · Share · Explore — from PT GENVAR WORD</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onOpenToast('Edit profil Genvarchet dibuka.')}
                className="flex-1 min-h-[38px] rounded-xl bg-emerald-700 text-xs font-extrabold text-white"
              >
                Edit Profil
              </button>
              <button
                type="button"
                onClick={() => setQrOpen(true)}
                className="flex-1 min-h-[38px] rounded-xl bg-slate-100 text-xs font-extrabold text-slate-900"
              >
                Kode QR Profil
              </button>
            </div>

            {/* Highlights Row */}
            <div className="flex items-center gap-4 overflow-x-auto no-scrollbar py-1">
              {['Event', 'Tips', 'Game', 'Studio', 'Lainnya'].map((h) => (
                <div key={h} className="flex flex-col items-center gap-1 shrink-0">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-emerald-200 bg-emerald-50 text-emerald-700">
                    <Sparkles className="h-5 w-5" />
                  </span>
                  <span className="text-[10px] font-semibold text-slate-700">{h}</span>
                </div>
              ))}
            </div>

            {/* 4 Profile Tabs including Repost (Posting Ulang) between Reels and Ditandai */}
            <div className="grid grid-cols-4 border-t border-slate-100">
              {(
                [
                  { id: 'grid', icon: Grid3x3, label: 'Postingan' },
                  { id: 'reels', icon: Clapperboard, label: 'Reels' },
                  { id: 'repost', icon: Repeat2, label: 'Repost' },
                  { id: 'tagged', icon: UserCheck, label: 'Ditandai' },
                ] as const
              ).map((pt) => {
                const Icon = pt.icon;
                const active = profileGridTab === pt.id;
                return (
                  <button
                    key={pt.id}
                    type="button"
                    onClick={() => setProfileGridTab(pt.id)}
                    aria-label={pt.label}
                    className={`flex items-center justify-center py-2.5 border-b-2 transition ${
                      active ? 'border-emerald-700 text-emerald-800' : 'border-transparent text-slate-400'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-3 gap-0.5">
              {Array.from({ length: 6 }, (_, i) => (
                <div
                  key={i}
                  className="aspect-square rounded-sm flex items-end p-1.5"
                  style={{
                    background: `linear-gradient(135deg, ${
                      profileGridTab === 'repost' ? '#047857' : '#065f46'
                    }, ${i % 2 === 0 ? '#0284c7' : '#be123c'})`,
                  }}
                >
                  <span className="text-[9px] font-bold text-white/90 uppercase">
                    {profileGridTab === 'repost' ? 'Repost' : profileGridTab}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Bottom 5-Tab Navigation Bar */}
      {tab !== 'camera' && (
        <nav
          aria-label="Navigasi Genvarchet 1"
          className={`grid grid-cols-5 items-center border-t px-2 py-2 shrink-0 ${
            tab === 'reels' ? 'border-white/15 bg-black text-white' : 'border-slate-100 bg-white text-slate-700'
          }`}
        >
          {[
            { id: 'home' as G1Tab, icon: Home, label: 'Beranda' },
            { id: 'explore' as G1Tab, icon: Compass, label: 'Cari' },
            { id: 'camera' as G1Tab, icon: Plus, label: 'Buat' },
            { id: 'reels' as G1Tab, icon: Tv, label: 'Reels' },
            { id: 'profile' as G1Tab, icon: UserCheck, label: 'Profil' },
          ].map((nav) => {
            const Icon = nav.icon;
            const active = tab === nav.id;
            return (
              <button
                key={nav.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setTab(nav.id);
                }}
                aria-label={nav.label}
                className={`flex flex-col items-center gap-0.5 ${
                  active ? (tab === 'reels' ? 'text-emerald-400' : 'text-emerald-700') : 'opacity-65'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[10px] font-bold">{nav.label}</span>
              </button>
            );
          })}
        </nav>
      )}

      {/* Reels Quick Options Bottom Sheet (PDF 1 Refs 8 & 9) */}
      {reelsSheetOpen && (
        <div className="fixed inset-0 z-60 flex flex-col justify-end bg-black/55">
          <button type="button" className="flex-1" onClick={() => setReelsSheetOpen(false)} />
          <div className="rounded-t-3xl bg-white text-slate-900 p-5 space-y-4">
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { label: 'Simpan', icon: Bookmark },
                { label: 'Remix', icon: Repeat2 },
                { label: 'Sequence', icon: Layers },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <button
                    key={card.label}
                    type="button"
                    onClick={() => {
                      setReelsSheetOpen(false);
                      onOpenToast(`${card.label} Reels siap dijalankan.`);
                    }}
                    className="flex flex-col items-center gap-1.5 rounded-2xl bg-slate-100 py-3 hover:bg-emerald-50"
                  >
                    <Icon className="h-5 w-5 text-emerald-700" />
                    <span className="text-xs font-bold">{card.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="divide-y divide-slate-100 text-sm font-semibold">
              <button
                type="button"
                onClick={() => {
                  setReelsSheetOpen(false);
                  onOpenToast('Mode layar penuh aktif.');
                }}
                className="flex w-full items-center gap-3 py-2.5"
              >
                <Tv className="h-4.5 w-4.5 h-[18px] w-[18px] text-slate-600" />
                <span>Lihat layar penuh</span>
              </button>
              <div className="flex w-full items-center justify-between py-2.5">
                <span className="flex items-center gap-3">
                  <Repeat2 className="h-4.5 w-4.5 h-[18px] w-[18px] text-slate-600" />
                  <span>Gulir otomatis</span>
                </span>
                <button
                  type="button"
                  onClick={() => setAutoScroll((v) => !v)}
                  aria-label="Toggle gulir otomatis"
                  className={`h-6 w-11 rounded-full p-0.5 transition ${autoScroll ? 'bg-emerald-600' : 'bg-slate-300'}`}
                >
                  <span className={`block h-5 w-5 rounded-full bg-white transition ${autoScroll ? 'translate-x-5' : ''}`} />
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setReelsSheetOpen(false);
                  setQrOpen(true);
                }}
                className="flex w-full items-center gap-3 py-2.5"
              >
                <QrCode className="h-4.5 w-4.5 h-[18px] w-[18px] text-slate-600" />
                <span>Kode QR</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setReelsSheetOpen(false);
                  onOpenToast('Ditampilkan berdasarkan minat & komunitas Anda.');
                }}
                className="flex w-full items-center gap-3 py-2.5"
              >
                <Info className="h-4.5 w-4.5 h-[18px] w-[18px] text-slate-600" />
                <span>Mengapa Anda melihat postingan ini</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setReelsSheetOpen(false);
                  onOpenToast('Konten dilaporkan untuk ditinjau tim moderasi.');
                }}
                className="flex w-full items-center gap-3 py-2.5 text-rose-600"
              >
                <Flag className="h-4.5 w-4.5 h-[18px] w-[18px]" />
                <span>Laporkan</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QR Code Scanner Modal */}
      {qrOpen && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-xs rounded-3xl bg-white p-6 text-center space-y-4 text-slate-900">
            <div className="mx-auto flex h-32 w-32 items-center justify-center rounded-2xl border-4 border-emerald-600 bg-emerald-50">
              <QrCode className="h-20 w-20 text-emerald-800" />
            </div>
            <div>
              <h3 className="font-display text-base font-extrabold">Pemindai QR Genvarchet</h3>
              <p className="text-xs text-slate-500 mt-1 flex items-center justify-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                <span>Terverifikasi resmi PT GENVAR WORD</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setQrOpen(false)}
              className="w-full rounded-full bg-emerald-700 py-2.5 text-xs font-extrabold text-white"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
