import React, { useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Bell,
  Camera,
  Clock,
  GraduationCap,
  Heart,
  Home,
  Image as ImageIcon,
  MapPin,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Send,
  Share2,
  Sparkles,
  SquarePen,
  ThumbsUp,
  Tv,
  UserPlus,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';
import { LiveDeviceCameraModal, type CapturedCameraResult } from './LiveDeviceCameraModal';

interface Genvarchet3ModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenToast: (msg: string) => void;
}

type G3Tab = 'home' | 'reels' | 'group' | 'notif' | 'profile';

const STORIES = [
  { id: 's1', name: 'Siti Rahayu', time: '1 j', color: '#059669' },
  { id: 's2', name: 'Tri Purba', time: '3 j', color: '#0284c7' },
  { id: 's3', name: 'Setiawan', time: '5 j', color: '#0f766e' },
  { id: 's4', name: 'Budi S.', time: '6 j', color: '#be123c' },
];

const MESSENGER_CHATS = [
  { id: 'mc1', name: 'Dewi Lestari', preview: 'Makan, yuk?', time: '21.09', color: '#059669', unread: true },
  { id: 'mc2', name: 'Marketplace', preview: 'Pesan terakhir diterima', time: '09.12', color: '#0f766e', unread: false },
  { id: 'mc3', name: 'Canvas Creatives', preview: 'Cyrus: baru terkirim!', time: 'Jum', color: '#0284c7', unread: false },
  { id: 'mc4', name: 'Dimas Nugroho', preview: 'Sampai jumpa!', time: 'Kam', color: '#d97706', unread: false },
  { id: 'mc5', name: 'Ratna, Dimas', preview: 'Siap kolaborasi!', time: 'Rab', color: '#be123c', unread: true },
];

export const Genvarchet3Modal: React.FC<Genvarchet3ModalProps> = ({
  isOpen,
  onClose,
  onOpenToast,
}) => {
  const [tab, setTab] = useState<G3Tab>('home');
  const [messengerOpen, setMessengerOpen] = useState(false);
  const [messengerTab, setMessengerTab] = useState<'inbox' | 'komunitas'>('inbox');
  const [storyViewer, setStoryViewer] = useState<typeof STORIES[number] | null>(null);
  const [storyReply, setStoryReply] = useState('');
  const [likedPost, setLikedPost] = useState(false);
  const [reelLiked, setReelLiked] = useState(false);
  const [reelFollowed, setReelFollowed] = useState(false);
  const [groupJoined, setGroupJoined] = useState(true);
  const [groupChip, setGroupChip] = useState('Unggulan');
  const [profileTab, setProfileTab] = useState<'postingan' | 'foto' | 'reels'>('postingan');
  const [camMode, setCamMode] = useState<null | 'reels' | 'cover'>(null);

  if (!isOpen) return null;

  // Full-screen Story Viewer (PDF 4 Ref 3)
  if (storyViewer) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col justify-between bg-gradient-to-b from-emerald-950 via-slate-900 to-black text-white p-4">
        <div className="space-y-3">
          <div className="h-1 w-full overflow-hidden rounded-full bg-white/25">
            <div className="h-full w-2/3 rounded-full bg-emerald-400" />
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span
                className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-extrabold text-white ring-2 ring-emerald-400"
                style={{ backgroundColor: storyViewer.color }}
              >
                {storyViewer.name.slice(0, 1)}
              </span>
              <div>
                <p className="text-xs font-extrabold">{storyViewer.name}</p>
                <p className="text-[10px] text-white/70">{storyViewer.time} · Publik</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => onOpenToast('Opsi cerita.')} className="p-2">
                <MoreHorizontal className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => setStoryViewer(null)}
                aria-label="Tutup cerita"
                className="p-2"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        <div className="text-center space-y-2 px-6">
          <Sparkles className="h-14 w-14 mx-auto text-emerald-300" />
          <p className="font-display text-xl font-extrabold">
            Momen Spesial Bersama Genvarchet3
          </p>
          <p className="text-xs text-white/75">Selamat Ulang Tahun 23 Desember 2026: Maju Halus!</p>
        </div>

        <div className="flex items-center gap-2 pb-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!storyReply.trim()) return;
              soundEngine.playClick();
              onOpenToast(`Balasan terkirim ke ${storyViewer.name}.`);
              setStoryReply('');
            }}
            className="flex flex-1 items-center rounded-full bg-white/15 px-4 py-2 backdrop-blur-md"
          >
            <input
              type="text"
              value={storyReply}
              onChange={(e) => setStoryReply(e.target.value)}
              placeholder="Kirim pesan..."
              className="flex-1 bg-transparent text-xs text-white placeholder:text-white/70 focus:outline-none"
            />
          </form>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenToast('Reaksi Hati dikirim!');
            }}
            aria-label="Reaksi Hati"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-600 text-white"
          >
            <Heart className="h-5 w-5 fill-white" />
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenToast('Reaksi Jempol dikirim!');
            }}
            aria-label="Reaksi Jempol"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-white"
          >
            <ThumbsUp className="h-5 w-5 fill-white" />
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenToast('Reaksi Apresiasi dikirim!');
            }}
            aria-label="Reaksi Ekspresi"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-500 text-slate-950"
          >
            <Sparkles className="h-5 w-5" />
          </button>
        </div>
      </div>
    );
  }

  // Messenger Chat Inbox (PDF 4 Ref 6)
  if (messengerOpen) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col bg-white text-slate-900">
        <header className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMessengerOpen(false)}
              aria-label="Kembali ke beranda Genvarchet3"
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-slate-100"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <h2 className="font-display text-lg font-extrabold">Chat</h2>
          </div>
          <div className="flex items-center gap-1">
            <button type="button" onClick={() => onOpenToast('Pencarian obrolan.')} className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-slate-100">
              <Search className="h-5 w-5" />
            </button>
            <button type="button" onClick={() => onOpenToast('Buat obrolan baru.')} className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-slate-100">
              <SquarePen className="h-5 w-5" />
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
          <div className="flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-xs text-slate-500">
            <Search className="h-4 w-4" />
            <span>Cari</span>
          </div>

          {/* Active Friends Row */}
          <div className="flex items-start gap-3 overflow-x-auto no-scrollbar pb-1">
            {['Budi', 'Novita', 'Nadia', 'Eko', 'Sari'].map((n, i) => (
              <div key={n} className="flex flex-col items-center gap-1 shrink-0">
                <span className="relative flex h-13 w-13 h-[52px] w-[52px] items-center justify-center rounded-full bg-emerald-700 font-display text-base font-extrabold text-white" style={{ backgroundColor: ['#059669', '#0284c7', '#be123c', '#0f766e', '#d97706'][i] }}>
                  {n.slice(0, 1)}
                  <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-400 ring-2 ring-white" />
                </span>
                <span className="text-[10px] font-semibold text-slate-700">{n}</span>
              </div>
            ))}
          </div>

          {/* Tabs: Kotak masuk | Komunitas */}
          <div className="flex items-center gap-2">
            {(['inbox', 'komunitas'] as const).map((mt) => (
              <button
                key={mt}
                type="button"
                onClick={() => setMessengerTab(mt)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  messengerTab === mt ? 'bg-emerald-100 text-emerald-800' : 'text-slate-600'
                }`}
              >
                {mt === 'inbox' ? 'Kotak masuk' : 'Komunitas'}
              </button>
            ))}
          </div>

          <div className="divide-y divide-slate-100">
            {MESSENGER_CHATS.map((chat) => (
              <button
                key={chat.id}
                type="button"
                onClick={() => onOpenToast(`Membuka obrolan bersama ${chat.name}.`)}
                className="flex w-full items-center justify-between py-3 text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full font-display text-base font-extrabold text-white"
                    style={{ backgroundColor: chat.color }}
                  >
                    {chat.name.slice(0, 1)}
                  </span>
                  <div className="min-w-0">
                    <p className={`truncate text-sm ${chat.unread ? 'font-extrabold' : 'font-semibold'}`}>
                      {chat.name}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {chat.preview} · {chat.time}
                    </p>
                  </div>
                </div>
                {chat.unread && <span className="h-2.5 w-2.5 rounded-full bg-emerald-600 shrink-0" />}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Full-screen Reels Player (PDF 4 Ref 4)
  if (tab === 'reels') {
    return (
      <div className="fixed inset-0 z-50 flex flex-col justify-between bg-gradient-to-b from-slate-950 via-[#042b21] to-black text-white p-4">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setTab('home')}
            aria-label="Kembali"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-black/40"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => onOpenToast('Cari Reels.')} className="flex h-9 w-9 items-center justify-center rounded-full bg-black/40">
              <Search className="h-4.5 w-4.5 h-[18px] w-[18px]" />
            </button>
            <button type="button" onClick={() => setCamMode('reels')} aria-label="Kamera Reels Langsung" className="flex h-9 w-9 items-center justify-center rounded-full bg-black/40">
              <Camera className="h-4.5 w-4.5 h-[18px] w-[18px]" />
            </button>
          </div>
        </div>

        <div className="flex items-end justify-between gap-3 pb-2">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 text-xs font-extrabold">
                L
              </span>
              <span className="flex items-center gap-1 text-sm font-extrabold">
                Lestari the Baker
                <BadgeCheck className="h-4 w-4 text-emerald-400" />
              </span>
              <button
                type="button"
                onClick={() => setReelFollowed((v) => !v)}
                className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white"
              >
                {reelFollowed ? 'Mengikuti' : 'Ikuti'}
              </button>
            </div>
            <p className="text-xs text-white/90 max-w-[260px]">
              Menikmati hari bersama sahabat dan komunitas kreator Genvarchet3!
            </p>
          </div>

          <div className="flex flex-col items-center gap-4">
            <button
              type="button"
              onClick={() => setReelLiked((v) => !v)}
              className="flex flex-col items-center gap-0.5 text-[10px] font-bold"
            >
              <ThumbsUp className={`h-6 w-6 ${reelLiked ? 'fill-emerald-400 text-emerald-400' : 'text-white'}`} />
              <span>{reelLiked ? '21,2 rb' : '21,1 rb'}</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenToast('Komentar dibuka.')}
              className="flex flex-col items-center gap-0.5 text-[10px] font-bold"
            >
              <MessageCircle className="h-6 w-6" />
              <span>7 rb</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenToast('Reels dibagikan ke linimasa!')}
              className="flex flex-col items-center gap-0.5 text-[10px] font-bold"
            >
              <Share2 className="h-6 w-6" />
              <span>12</span>
            </button>
            <button
              type="button"
              onClick={() => setMessengerOpen(true)}
              className="flex flex-col items-center gap-0.5 text-[10px] font-bold"
            >
              <Send className="h-6 w-6 text-emerald-300" />
              <span>Kirim</span>
            </button>
          </div>
        </div>

        <LiveDeviceCameraModal
          isOpen={camMode === 'reels'}
          context="studio"
          title="Kamera Reels Genvarchet3"
          initialMode="video"
          onClose={() => setCamMode(null)}
          onOpenToast={onOpenToast}
          onCapture={(res: CapturedCameraResult) => {
            setCamMode(null);
            onOpenToast(
              res.aiText
                ? 'Reels dari kamera langsung siap tayang dengan saran AI!'
                : 'Reels dari kamera langsung siap dibagikan!'
            );
          }}
        />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-100 text-slate-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 shrink-0">
        <div className="flex items-center justify-between px-4 py-2.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              aria-label="Kembali ke Kotak Masuk"
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-slate-100"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <span className="font-display text-xl font-extrabold text-emerald-700 tracking-tight">
              Genvarchet3
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onOpenToast('Buat postingan atau cerita baru.')}
              aria-label="Buat"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-900"
            >
              <Plus className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => onOpenToast('Cari teman atau grup.')}
              aria-label="Cari"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-900"
            >
              <Search className="h-4.5 w-4.5 h-[18px] w-[18px]" />
            </button>
            <button
              type="button"
              onClick={() => setMessengerOpen(true)}
              aria-label="Buka Chat Messenger"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-emerald-800"
            >
              <MessageCircle className="h-4.5 w-4.5 h-[18px] w-[18px]" />
            </button>
          </div>
        </div>

        {/* 5 Top Navigation Icons */}
        <nav aria-label="Navigasi Genvarchet 3" className="grid grid-cols-5 border-t border-slate-100">
          {[
            { id: 'home' as G3Tab, icon: Home, label: 'Beranda' },
            { id: 'reels' as G3Tab, icon: Tv, label: 'Reels' },
            { id: 'group' as G3Tab, icon: Users, label: 'Grup' },
            { id: 'notif' as G3Tab, icon: Bell, label: 'Notifikasi' },
            { id: 'profile' as G3Tab, icon: UserRound, label: 'Profil' },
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
                className={`flex items-center justify-center py-2.5 border-b-2 transition ${
                  active ? 'border-emerald-700 text-emerald-700' : 'border-transparent text-slate-500'
                }`}
              >
                <Icon className="h-5 w-5" />
              </button>
            );
          })}
        </nav>
      </header>

      <main className="flex-1 overflow-y-auto pb-6">
        {tab === 'home' && (
          <div className="space-y-2.5">
            {/* Status Bar: Apa yang sedang Anda pikirkan? */}
            <div className="flex items-center gap-3 bg-white px-4 py-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-700 font-display text-sm font-extrabold text-white">
                K
              </span>
              <button
                type="button"
                onClick={() => onOpenToast('Tulis status baru di Genvarchet3.')}
                className="flex-1 rounded-full border border-slate-200 px-4 py-2 text-left text-xs font-medium text-slate-500 hover:bg-slate-50"
              >
                Apa yang sedang Anda pikirkan?
              </button>
              <button type="button" onClick={() => onOpenToast('Pilih foto.')} aria-label="Foto">
                <ImageIcon className="h-5 w-5 text-emerald-700" />
              </button>
            </div>

            {/* Horizontal Story Cards */}
            <div className="flex items-stretch gap-2.5 overflow-x-auto no-scrollbar bg-white px-4 py-3">
              <button
                type="button"
                onClick={() => onOpenToast('Buat cerita baru!')}
                className="relative flex w-24 h-36 shrink-0 flex-col items-center justify-end overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 pb-2"
              >
                <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-br from-emerald-700 to-teal-500 flex items-center justify-center font-display text-2xl font-extrabold text-white">
                  K
                </div>
                <span className="relative z-10 flex h-8 w-8 items-center justify-center rounded-full bg-emerald-700 text-white ring-2 ring-white mb-1">
                  <Plus className="h-4 w-4" />
                </span>
                <span className="text-[11px] font-bold text-slate-900">Buat cerita</span>
              </button>

              {STORIES.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStoryViewer(st)}
                  className="relative flex w-24 h-36 shrink-0 flex-col justify-between overflow-hidden rounded-2xl p-2 text-left text-white shadow-sm"
                  style={{
                    background: `linear-gradient(155deg, ${st.color}, #0f172a)`,
                  }}
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 ring-2 ring-emerald-400 text-xs font-extrabold">
                    {st.name.slice(0, 1)}
                  </span>
                  <span className="text-[11px] font-bold leading-tight drop-shadow">{st.name}</span>
                </button>
              ))}
            </div>

            {/* Feed Post */}
            <article className="bg-white py-3 space-y-2.5">
              <div className="flex items-center justify-between px-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-700 font-display text-sm font-extrabold text-white">
                    R
                  </span>
                  <div>
                    <p className="flex items-center gap-1 text-sm font-extrabold">
                      Rizki Situmorang
                      <BadgeCheck className="h-3.5 w-3.5 text-emerald-600" />
                    </p>
                    <p className="text-[11px] text-slate-500">5 j · Publik</p>
                  </div>
                </div>
                <MoreHorizontal className="h-5 w-5 text-slate-500" />
              </div>
              <p className="px-4 text-sm text-slate-800">
                Teman-teman yang hebat menciptakan pengalaman yang luar biasa bersama Genvarchet3!
              </p>
              <div className="h-56 bg-gradient-to-br from-emerald-800 via-teal-700 to-sky-900 flex flex-col items-center justify-center text-white p-6 text-center">
                <Sparkles className="h-10 w-10 text-amber-300 mb-2" />
                <p className="font-display text-lg font-extrabold">Ekspedisi Puncak Nusantara 2026</p>
              </div>
              <div className="grid grid-cols-3 border-t border-slate-100 pt-2 px-4 text-xs font-bold text-slate-600">
                <button
                  type="button"
                  onClick={() => setLikedPost((v) => !v)}
                  className={`flex items-center justify-center gap-1.5 py-1.5 ${likedPost ? 'text-emerald-700' : ''}`}
                >
                  <ThumbsUp className={`h-4 w-4 ${likedPost ? 'fill-emerald-700' : ''}`} />
                  <span>{likedPost ? 'Disukai' : 'Suka'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenToast('Komentar dibuka.')}
                  className="flex items-center justify-center gap-1.5 py-1.5"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Komentar</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMessengerOpen(true)}
                  className="flex items-center justify-center gap-1.5 py-1.5"
                >
                  <Share2 className="h-4 w-4" />
                  <span>Bagikan</span>
                </button>
              </div>
            </article>
          </div>
        )}

        {tab === 'group' && (
          <div className="bg-white min-h-full">
            <div className="h-40 bg-gradient-to-r from-amber-900 via-emerald-900 to-slate-950 p-4 flex items-end text-white">
              <span className="rounded-full bg-black/50 px-3 py-1 text-[10px] font-bold">
                Acara Resmi Komunitas
              </span>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <h2 className="font-display text-xl font-extrabold">Magelang Lantern Festival</h2>
                <p className="text-xs text-slate-500">Grup publik · 4,1 rb anggota</p>
              </div>
              <div className="flex items-center -space-x-2">
                {['#059669', '#0284c7', '#be123c', '#d97706', '#0f766e'].map((c, i) => (
                  <span
                    key={i}
                    className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white text-[10px] font-extrabold text-white"
                    style={{ backgroundColor: c }}
                  >
                    {['S', 'R', 'D', 'B', 'N'][i]}
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setGroupJoined((v) => !v)}
                  className="flex-1 min-h-[38px] rounded-xl bg-slate-100 text-xs font-extrabold text-slate-900"
                >
                  {groupJoined ? 'Bergabung' : 'Gabung Grup'}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenToast('Tautan undangan grup disalin!')}
                  className="flex-1 min-h-[38px] rounded-xl bg-emerald-700 text-xs font-extrabold text-white inline-flex items-center justify-center gap-1"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>Undang</span>
                </button>
              </div>
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                {['Chat', 'Reels', 'Tentang', 'Unggulan', 'Foto'].map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => setGroupChip(ch)}
                    className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold ${
                      groupChip === ch ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {ch}
                  </button>
                ))}
              </div>
              <div className="rounded-2xl border border-slate-100 p-3.5 space-y-2">
                <p className="text-xs font-extrabold text-emerald-800">Unggulan · Sekar Tampubolon</p>
                <p className="text-xs text-slate-700">
                  Terima kasih kepada semua yang hadir tadi malam—ramai sekali! Sampai jumpa di festival berikutnya.
                </p>
              </div>
            </div>
          </div>
        )}

        {tab === 'notif' && (
          <div className="bg-white divide-y divide-slate-100 min-h-full">
            {[
              { title: 'Nabila menyukai foto Anda', time: '2 mnt lalu' },
              { title: 'Magelang Lantern Festival: Postingan baru', time: '1 jam lalu' },
              { title: 'Rizki mengundang Anda ke acara komunitas', time: '3 jam lalu' },
            ].map((n) => (
              <div key={n.title} className="flex items-center gap-3 px-4 py-3.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <Bell className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-bold">{n.title}</p>
                  <p className="text-[11px] text-slate-400">{n.time}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'profile' && (
          <div className="bg-white min-h-full">
            <div className="relative h-36 bg-gradient-to-r from-emerald-900 via-teal-700 to-sky-900">
              <button
                type="button"
                onClick={() => setCamMode('cover')}
                aria-label="Ubah foto sampul dengan kamera langsung"
                className="absolute bottom-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-800 shadow"
              >
                <Camera className="h-4 w-4" />
              </button>
            </div>
            <div className="px-4 pb-6">
              <div className="relative -mt-12 inline-block">
                <span className="absolute -top-3 left-16 whitespace-nowrap rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[10px] font-semibold text-slate-600 shadow-xs">
                  Catatan...
                </span>
                <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-white bg-emerald-700 font-display text-3xl font-extrabold text-white shadow">
                  S
                </div>
              </div>
              <div className="mt-2">
                <h2 className="font-display text-xl font-extrabold">Sutrisno Hidayat</h2>
                <p className="text-xs text-slate-500">508 teman</p>
              </div>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => onOpenToast('Tambah ke cerita.')}
                  className="flex-1 min-h-[38px] rounded-xl bg-emerald-700 text-xs font-extrabold text-white"
                >
                  + Tambah ke cerita
                </button>
                <button
                  type="button"
                  onClick={() => onOpenToast('Edit profil Genvarchet3.')}
                  className="flex-1 min-h-[38px] rounded-xl bg-slate-100 text-xs font-extrabold text-slate-900 inline-flex items-center justify-center gap-1"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit profil</span>
                </button>
              </div>

              <div className="mt-4 flex items-center gap-2 border-b border-slate-100 pb-2">
                {(['postingan', 'foto', 'reels'] as const).map((pt) => (
                  <button
                    key={pt}
                    type="button"
                    onClick={() => setProfileTab(pt)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold capitalize ${
                      profileTab === pt ? 'bg-emerald-100 text-emerald-800' : 'text-slate-600'
                    }`}
                  >
                    {pt}
                  </button>
                ))}
              </div>

              <div className="mt-4 space-y-2.5 text-xs text-slate-700">
                <h3 className="text-sm font-extrabold text-slate-950">Detail</h3>
                <p className="flex items-center gap-2.5">
                  <GraduationCap className="h-4 w-4 text-slate-500" />
                  <span>Belajar di <strong>Universitas Indonesia</strong></span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Home className="h-4 w-4 text-slate-500" />
                  <span>Tinggal di <strong>Jakarta Timur, Indonesia</strong></span>
                </p>
                <p className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 text-slate-500" />
                  <span>Dari <strong>Labuan Bajo, Flores</strong></span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 text-slate-500" />
                  <span>Bergabung April 2023</span>
                </p>
                <button
                  type="button"
                  onClick={() => onOpenToast('Edit detail publik profil.')}
                  className="mt-2 w-full rounded-xl bg-emerald-50 py-2 text-xs font-extrabold text-emerald-800"
                >
                  Edit detail publik
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <LiveDeviceCameraModal
        isOpen={camMode === 'cover'}
        context="cover"
        title="Kamera Sampul Genvarchet3"
        initialMode="photo"
        onClose={() => setCamMode(null)}
        onOpenToast={onOpenToast}
        onCapture={() => {
          setCamMode(null);
          onOpenToast('Foto sampul Genvarchet3 berhasil diperbarui dari kamera langsung!');
        }}
      />
    </div>
  );
};
