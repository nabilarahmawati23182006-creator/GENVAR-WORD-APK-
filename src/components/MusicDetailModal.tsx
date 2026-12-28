import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Copy,
  Flame,
  Music2,
  Pause,
  Play,
  Search,
  Share2,
  Video,
  X,
} from 'lucide-react';
import { MUSIC_CREATOR_VIDEOS } from '../data/seedData';
import { MUSIC_LIBRARY } from '../data/liveGifts1000';
import { soundEngine } from '../utils/soundEngine';

interface MusicDetailModalProps {
  isOpen: boolean;
  trackTitle: string;
  artistName: string;
  audioUrl?: string;
  postCountLabel?: string;
  isSaved: boolean;
  onToggleSave: () => void;
  onUseSound: (trackTitle: string) => void;
  onClose: () => void;
  onOpenToast: (msg: string) => void;
}

/**
 * PDF 2 Refs 4 & 8 + PDF 1 Ref 2:
 * Full-screen responsive Music & Audio Detail Page with:
 * - Soft blue/emerald gradient top header, Back, Search & Share icons
 * - Circular cover disc with Play/Pause toggle, title + 'Baru' badge, artist + post count
 * - Full-width Simpan / Tersimpan toggle button triggering centered 'Suara disimpan' confirmation dialog
 * - Gapless 3-column creator video grid (Orisinal, Templat, Sedang tren, copy clip icon)
 * - Floating bottom dual capsules: 'Jam Sound' (white) & 'Gunakan suara' (crimson red)
 */
export const MusicDetailModal: React.FC<MusicDetailModalProps> = ({
  isOpen,
  trackTitle,
  artistName,
  audioUrl,
  postCountLabel = '731,2 rb postingan',
  isSaved,
  onToggleSave,
  onUseSound,
  onClose,
  onOpenToast,
}) => {
  const [playing, setPlaying] = useState(false);
  const [savedDialogOpen, setSavedDialogOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQ, setSearchQ] = useState('');
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const resolvedAudioUrl =
    audioUrl ||
    MUSIC_LIBRARY.find(
      (m) =>
        m.title.toLowerCase() === trackTitle.toLowerCase() ||
        trackTitle.toLowerCase().includes(m.title.toLowerCase())
    )?.audioUrl ||
    MUSIC_LIBRARY[0]?.audioUrl;

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!isOpen || !playing || !resolvedAudioUrl) {
      audio.pause();
      return;
    }
    if (audio.src !== resolvedAudioUrl) {
      audio.src = resolvedAudioUrl;
    }
    audio.play().catch(() => {
      setPlaying(false);
      onOpenToast('Audio belum bisa diputar otomatis. Ketuk tombol putar lagi.');
    });
  }, [isOpen, playing, resolvedAudioUrl, onOpenToast]);

  useEffect(() => {
    if (!isOpen) setPlaying(false);
  }, [isOpen]);

  if (!isOpen) return null;

  const filteredVideos = MUSIC_CREATOR_VIDEOS.filter(
    (v) =>
      !searchQ.trim() ||
      v.title.toLowerCase().includes(searchQ.toLowerCase()) ||
      v.creator.toLowerCase().includes(searchQ.toLowerCase())
  );

  const handleSaveClick = () => {
    soundEngine.playClick();
    const willSave = !isSaved;
    onToggleSave();
    if (willSave) {
      setSavedDialogOpen(true);
    } else {
      onOpenToast('Suara dihapus dari daftar tersimpan.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-white text-slate-900 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Halaman Detail Musik"
    >
      <audio ref={audioRef} loop onEnded={() => setPlaying(false)} className="hidden" />
      {/* Top Soft Blue-Emerald Gradient Header */}
      <div className="bg-gradient-to-b from-sky-100 via-emerald-50/70 to-white px-4 pt-3 pb-4 shrink-0">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            aria-label="Kembali dari detail musik"
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-black/5"
          >
            <ArrowLeft className="h-5 w-5 text-slate-900" />
          </button>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Cari video dengan suara ini"
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-black/5"
            >
              <Search className="h-5 w-5 text-slate-900" />
            </button>
            <button
              type="button"
              onClick={() => onOpenToast(`Tautan musik "${trackTitle}" disalin.`)}
              aria-label="Bagikan suara"
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-black/5"
            >
              <Share2 className="h-5 w-5 text-slate-900" />
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="mx-auto mt-2 max-w-4xl">
            <input
              type="text"
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              placeholder="Cari kreator atau video..."
              className="w-full rounded-full bg-white/90 border border-slate-200 px-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        )}

        {/* Centered Disc Cover + Song Meta */}
        <div className="mx-auto mt-2 flex max-w-md flex-col items-center text-center">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setPlaying((p) => !p);
            }}
            aria-label={playing ? 'Jeda pratinjau audio' : 'Putar pratinjau audio'}
            className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-tr from-slate-900 via-emerald-900 to-sky-900 shadow-lg ring-4 ring-white transition hover:scale-105"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-xs">
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
            </span>
          </button>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
            <h2 className="font-display text-base sm:text-lg font-extrabold text-slate-950">
              {trackTitle}
            </h2>
            <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
              Baru
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-600">
            {artistName} · {postCountLabel}
          </p>

          <button
            type="button"
            onClick={handleSaveClick}
            className={`mt-3 inline-flex w-full max-w-sm items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-extrabold transition ${
              isSaved
                ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                : 'border-slate-200 bg-white text-slate-900 hover:bg-slate-50 shadow-xs'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-emerald-700 text-emerald-700' : ''}`} />
            <span>{isSaved ? 'Tersimpan' : 'Simpan'}</span>
          </button>
        </div>
      </div>

      {/* Scrollable Gapless 3-Column Creator Video Grid */}
      <div className="flex-1 overflow-y-auto pb-24">
        <div className="mx-auto grid max-w-5xl grid-cols-3 gap-[2px] bg-white">
          {filteredVideos.map((vid) => (
            <button
              key={vid.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onOpenToast(`Memutar "${vid.title}" oleh ${vid.creator}`);
              }}
              className="group relative aspect-[3/4] overflow-hidden text-left"
              style={{
                background: `linear-gradient(155deg, ${vid.gradient[0]}, ${vid.gradient[1]})`,
              }}
            >
              {/* Top-left Orisinal / Templat badge */}
              {vid.badge && (
                <span className="absolute left-1.5 top-1.5 rounded bg-black/65 px-1.5 py-0.5 text-[9px] font-bold text-white backdrop-blur-xs">
                  {vid.badge}
                </span>
              )}

              {/* Top-right copy clip icon */}
              <span className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-md bg-black/45 text-white/90">
                <Copy className="h-3 w-3" />
              </span>

              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

              <div className="absolute inset-x-2 bottom-2 space-y-0.5">
                {vid.trending && (
                  <span className="inline-flex items-center gap-0.5 rounded bg-rose-600/90 px-1.5 py-0.5 text-[9px] font-extrabold text-white">
                    <Flame className="h-2.5 w-2.5" />
                    <span>Sedang tren</span>
                  </span>
                )}
                <p className="line-clamp-2 text-[10px] sm:text-xs font-bold text-white leading-tight">
                  {vid.title}
                </p>
                <p className="text-[9px] text-white/75">{vid.views} tayangan</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Floating Bottom Dual Capsules: Jam Sound | Gunakan suara */}
      <div className="fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-white via-white/95 to-transparent px-4 pb-5 pt-4">
        <div className="mx-auto grid max-w-md grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setPlaying(true);
              onOpenToast(`Jam Sound aktif untuk "${trackTitle}".`);
            }}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-xs font-extrabold text-slate-950 shadow-lg hover:bg-slate-50 transition"
          >
            <Music2 className="h-4 w-4 text-emerald-700" />
            <span>Jam Sound</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onUseSound(trackTitle);
            }}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-rose-600 px-4 text-xs font-extrabold text-white shadow-lg shadow-rose-600/30 hover:bg-rose-500 transition"
          >
            <Video className="h-4 w-4" />
            <span>Gunakan suara</span>
          </button>
        </div>
      </div>

      {/* PDF 1 Ref 2: Centered 'Suara disimpan' Confirmation Modal */}
      {savedDialogOpen && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center bg-black/50 p-5"
          role="dialog"
          aria-modal="true"
          aria-label="Konfirmasi Suara disimpan"
        >
          <div className="relative w-full max-w-xs rounded-3xl bg-white p-6 text-center shadow-2xl space-y-4">
            <button
              type="button"
              onClick={() => setSavedDialogOpen(false)}
              aria-label="Tutup konfirmasi suara"
              className="absolute right-3.5 top-3.5 flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Mini profile card illustration with avatar + bookmark */}
            <div className="mx-auto mt-2 flex w-28 flex-col items-center rounded-2xl border border-slate-200 bg-slate-50 p-3 shadow-xs space-y-2">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-emerald-700 to-teal-500 font-display text-lg font-extrabold text-white">
                {artistName.slice(0, 1).toUpperCase()}
              </div>
              <div className="h-1.5 w-14 rounded-full bg-slate-200" />
              <div className="flex items-center justify-center rounded-lg bg-white px-2.5 py-1 border border-slate-200">
                <Bookmark className="h-3.5 w-3.5 fill-emerald-700 text-emerald-700" />
              </div>
            </div>

            <div className="space-y-1">
              <h3 className="font-display text-lg font-extrabold text-slate-950">
                Suara disimpan
              </h3>
              <p className="text-xs leading-relaxed text-slate-500">
                Semua suara yang kamu simpan dapat ditemukan di Profil-mu.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setSavedDialogOpen(false);
                onClose();
                onOpenToast('Menampilkan daftar suara tersimpan di Profil.');
              }}
              className="w-full min-h-[44px] rounded-full bg-rose-600 text-xs font-extrabold text-white shadow hover:bg-rose-500 transition"
            >
              Lihat suara yang disimpan
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
