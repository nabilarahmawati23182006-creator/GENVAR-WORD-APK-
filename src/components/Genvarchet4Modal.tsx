import React, { useState } from 'react';
import {
  ArrowLeft,
  AtSign,
  BadgeCheck,
  Heart,
  Home,
  MessageCircle,
  MoreHorizontal,
  Plus,
  Repeat2,
  Search,
  Send,
  UserRound,
  X,
} from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

interface Genvarchet4ModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenToast: (msg: string) => void;
}

interface ThreadItem {
  id: string;
  handle: string;
  color: string;
  time: string;
  text: string;
  likes: number;
  replies: number;
  reposts: number;
  shares: number;
  liked?: boolean;
  reposted?: boolean;
}

const INITIAL_THREADS: ThreadItem[] = [
  {
    id: 't-1',
    handle: 'chantouflowergirl',
    color: '#059669',
    time: '1 menit',
    text: 'Menonton ulang tayangan favorit di GENVAR TV minggu ini dan masih tetap seru! Siapa yang ikut maraton malam ini?',
    likes: 81,
    replies: 13,
    reposts: 9,
    shares: 4,
  },
  {
    id: 't-2',
    handle: 'heaven.is.nevaeh',
    color: '#0284c7',
    time: '5 menit',
    text: 'Senang sekali melihat pelaku UMKM lokal semakin berkembang berkat ekosistem GENVARMART dari PT GENVAR WORD.',
    likes: 45,
    replies: 8,
    reposts: 6,
    shares: 12,
  },
  {
    id: 't-3',
    handle: 'keiko.osaka2395',
    color: '#0f766e',
    time: '12 menit',
    text: 'Tips cepat: pakai mode suara real-time di GENVAR AI buat bikin kerangka naskah video pendek dalam 30 detik.',
    likes: 62,
    replies: 11,
    reposts: 14,
    shares: 19,
  },
  {
    id: 't-4',
    handle: 'rizky.nusantara',
    color: '#be123c',
    time: '25 menit',
    text: 'Menghitung mundur perayaan 23 Desember 2026: Maju Halus! Semoga semua karya kreator semakin bersinar.',
    likes: 128,
    replies: 24,
    reposts: 31,
    shares: 17,
  },
];

export const Genvarchet4Modal: React.FC<Genvarchet4ModalProps> = ({
  isOpen,
  onClose,
  onOpenToast,
}) => {
  const [threads, setThreads] = useState<ThreadItem[]>(INITIAL_THREADS);
  const [draft, setDraft] = useState('');
  const [replyTarget, setReplyTarget] = useState<ThreadItem | null>(null);
  const [replyText, setReplyText] = useState('');
  const [activeNav, setActiveNav] = useState<'home' | 'search' | 'likes' | 'profile'>('home');
  const [followed, setFollowed] = useState<Set<string>>(() => new Set());

  if (!isOpen) return null;

  const handlePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    soundEngine.playCoinChime();
    const newThread: ThreadItem = {
      id: `t-${Date.now()}`,
      handle: 'kreator.genvar',
      color: '#047857',
      time: 'Baru saja',
      text: draft.trim(),
      likes: 1,
      replies: 0,
      reposts: 0,
      shares: 0,
      liked: true,
    };
    setThreads((prev) => [newThread, ...prev]);
    setDraft('');
    onOpenToast('Utas baru berhasil diterbitkan di Genvarchet 4!');
  };

  const toggleAction = (id: string, field: 'liked' | 'reposted') => {
    soundEngine.playClick();
    setThreads((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const next = !item[field];
        return {
          ...item,
          [field]: next,
          likes: field === 'liked' ? item.likes + (next ? 1 : -1) : item.likes,
          reposts: field === 'reposted' ? item.reposts + (next ? 1 : -1) : item.reposts,
        };
      })
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-white text-slate-900">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-slate-100 px-4 py-3 shrink-0">
        <button
          type="button"
          onClick={onClose}
          aria-label="Kembali ke Kotak Masuk"
          className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-slate-100"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-1.5 text-emerald-800">
          <AtSign className="h-6 w-6 stroke-[2.5]" />
          <span className="font-display text-base font-extrabold">Genvarchet 4</span>
        </div>
        <button
          type="button"
          onClick={() => onOpenToast('Pencarian utas percakapan.')}
          aria-label="Cari utas"
          className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-slate-100"
        >
          <Search className="h-5 w-5" />
        </button>
      </header>

      <main className="flex-1 overflow-y-auto pb-6">
        <div className="px-4 pt-4 pb-2">
          <h2 className="font-display text-xl font-extrabold text-slate-950">
            Bergabung dalam{' '}
            <span className="rounded-lg bg-emerald-100 px-2 py-0.5 text-emerald-800">
              percakapan
            </span>
          </h2>
        </div>

        {/* Composer: Apa yang baru? */}
        <form
          onSubmit={handlePost}
          className="flex items-start gap-3 border-b border-slate-100 px-4 py-3.5"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-700 font-display text-sm font-extrabold text-white">
            K
          </span>
          <div className="flex-1 space-y-2">
            <p className="text-xs font-extrabold text-slate-900">kreator.genvar</p>
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Apa yang baru?"
              className="w-full bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={!draft.trim()}
            className="mt-1 rounded-full bg-emerald-700 px-4 py-1.5 text-xs font-extrabold text-white disabled:opacity-40"
          >
            Posting
          </button>
        </form>

        {/* Thread Timeline */}
        <div className="divide-y divide-slate-100">
          {threads.map((item) => {
            const isFollowed = followed.has(item.id);
            return (
              <article key={item.id} className="flex gap-3 px-4 py-4">
                <div className="relative shrink-0">
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-full font-display text-sm font-extrabold text-white"
                    style={{ backgroundColor: item.color }}
                  >
                    {item.handle.slice(0, 1).toUpperCase()}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setFollowed((prev) => {
                        const next = new Set(prev);
                        if (next.has(item.id)) next.delete(item.id);
                        else next.add(item.id);
                        return next;
                      });
                    }}
                    aria-label={`Ikuti ${item.handle}`}
                    className={`absolute -bottom-1 -right-1 flex h-4.5 w-4.5 h-[18px] w-[18px] items-center justify-center rounded-full text-white ring-2 ring-white ${
                      isFollowed ? 'bg-emerald-600' : 'bg-slate-900'
                    }`}
                  >
                    <Plus className={`h-3 w-3 ${isFollowed ? 'rotate-45' : ''}`} />
                  </button>
                </div>

                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1 min-w-0">
                      <span className="truncate text-xs font-extrabold text-slate-950">
                        {item.handle}
                      </span>
                      <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span className="text-[11px] text-slate-400 shrink-0">· {item.time}</span>
                    </div>
                    <MoreHorizontal className="h-4 w-4 text-slate-400 shrink-0" />
                  </div>

                  <p className="text-sm leading-relaxed text-slate-800">{item.text}</p>

                  <div className="flex items-center gap-5 pt-1 text-xs font-bold text-slate-600">
                    <button
                      type="button"
                      onClick={() => toggleAction(item.id, 'liked')}
                      className={`inline-flex items-center gap-1 ${item.liked ? 'text-rose-600' : ''}`}
                    >
                      <Heart className={`h-4 w-4 ${item.liked ? 'fill-rose-600' : ''}`} />
                      <span>{item.likes}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setReplyTarget(item)}
                      className="inline-flex items-center gap-1 hover:text-emerald-700"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>{item.replies}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleAction(item.id, 'reposted')}
                      className={`inline-flex items-center gap-1 ${item.reposted ? 'text-emerald-700' : ''}`}
                    >
                      <Repeat2 className="h-4 w-4" />
                      <span>{item.reposts}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenToast('Tautan utas disalin untuk dibagikan.')}
                      className="inline-flex items-center gap-1 hover:text-emerald-700"
                    >
                      <Send className="h-4 w-4" />
                      <span>{item.shares}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </main>

      {/* Bottom 5-Icon Bar */}
      <nav
        aria-label="Navigasi Genvarchet 4"
        className="grid grid-cols-5 items-center border-t border-slate-100 bg-white px-2 py-2.5 shrink-0"
      >
        <button
          type="button"
          onClick={() => setActiveNav('home')}
          aria-label="Beranda"
          className={`flex justify-center ${activeNav === 'home' ? 'text-emerald-700' : 'text-slate-400'}`}
        >
          <Home className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => setActiveNav('search')}
          aria-label="Cari"
          className={`flex justify-center ${activeNav === 'search' ? 'text-emerald-700' : 'text-slate-400'}`}
        >
          <Search className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setReplyTarget(threads[0]);
          }}
          aria-label="Buat utas"
          className="mx-auto flex h-9 w-12 items-center justify-center rounded-xl bg-emerald-700 text-white"
        >
          <Plus className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => setActiveNav('likes')}
          aria-label="Suka"
          className={`flex justify-center ${activeNav === 'likes' ? 'text-emerald-700' : 'text-slate-400'}`}
        >
          <Heart className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => setActiveNav('profile')}
          aria-label="Profil"
          className={`flex justify-center ${activeNav === 'profile' ? 'text-emerald-700' : 'text-slate-400'}`}
        >
          <UserRound className="h-5 w-5" />
        </button>
      </nav>

      {/* Reply Sheet */}
      {replyTarget && (
        <div className="fixed inset-0 z-60 flex flex-col justify-end bg-black/55">
          <button type="button" className="flex-1" onClick={() => setReplyTarget(null)} />
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!replyText.trim()) return;
              setThreads((prev) =>
                prev.map((t) =>
                  t.id === replyTarget.id ? { ...t, replies: t.replies + 1 } : t
                )
              );
              setReplyText('');
              setReplyTarget(null);
              soundEngine.playClick();
              onOpenToast(`Balasan terkirim ke @${replyTarget.handle}!`);
            }}
            className="rounded-t-3xl bg-white p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-extrabold">
                Balas ke @{replyTarget.handle}
              </h3>
              <button type="button" onClick={() => setReplyTarget(null)}>
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>
            <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600 line-clamp-2">
              {replyTarget.text}
            </p>
            <input
              type="text"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Tulis balasan Anda..."
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
            <button
              type="submit"
              className="w-full rounded-full bg-emerald-700 py-2.5 text-xs font-extrabold text-white"
            >
              Kirim Balasan
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
