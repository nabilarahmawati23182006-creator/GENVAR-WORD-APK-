import React, { useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Coins,
  Mic,
  Music2,
  QrCode,
  RefreshCw,
  Search,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import { SEARCH_YOU_MAY_LIKE, TRENDING_SEARCHES } from '../data/seedData';
import { soundEngine } from '../utils/soundEngine';

interface TrendingSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitSearch: (query: string) => void;
  onOpenAiCopilot: () => void;
  onEarnPoints: (amount: number) => void;
  onOpenToast: (msg: string) => void;
}

/**
 * PDF 2 Ref 5: Full-screen white Trending Search page with:
 * - Back arrow, gray capsule input with QR scanner icon, red 'Cari' button
 * - Recent search row with Music icon & X clear
 * - Yellow daily points mission card ('Ketik 10 pencarian untuk mendapatkan 900 poin...')
 * - 'Anda mungkin suka' + Segarkan refresh button
 * - 'Pencarian yang sedang tren' list with red dots & 'Lihat semua >'
 * - Bottom dual capsules: 'Suara' (Mic) & 'Tanya AI' (opens GENVAR AI Co-Pilot)
 */
export const TrendingSearchModal: React.FC<TrendingSearchModalProps> = ({
  isOpen,
  onClose,
  onSubmitSearch,
  onOpenAiCopilot,
  onEarnPoints,
  onOpenToast,
}) => {
  const [query, setQuery] = useState('');
  const [recentTerm, setRecentTerm] = useState<string | null>('Yenabi - Radio Edit - Masud Khan');
  const [searchCount, setSearchCount] = useState(2);
  const [likeOffset, setLikeOffset] = useState(0);
  const [listening, setListening] = useState(false);

  if (!isOpen) return null;

  const visibleLikes = [
    ...SEARCH_YOU_MAY_LIKE.slice(likeOffset),
    ...SEARCH_YOU_MAY_LIKE.slice(0, likeOffset),
  ].slice(0, 4);

  const runSearch = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    soundEngine.playClick();
    setRecentTerm(clean);
    const nextCount = Math.min(10, searchCount + 1);
    setSearchCount(nextCount);
    if (nextCount > searchCount) {
      soundEngine.playCoinChime();
      onEarnPoints(900);
    }
    onSubmitSearch(clean);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex flex-col bg-white text-slate-900"
      role="dialog"
      aria-modal="true"
      aria-label="Pencarian Tren GENVAR WORD"
    >
      {/* Top Search Header */}
      <header className="mx-auto flex w-full max-w-3xl items-center gap-2 px-3 py-3 border-b border-slate-100 shrink-0">
        <button
          type="button"
          onClick={onClose}
          aria-label="Kembali dari pencarian"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full hover:bg-slate-100"
        >
          <ArrowLeft className="h-5 w-5 text-slate-900" />
        </button>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runSearch(query || 'Yenabi - Radio Edit');
          }}
          className="flex flex-1 items-center gap-2 rounded-full bg-slate-100 pl-3.5 pr-2 py-2"
        >
          <Search className="h-4 w-4 text-slate-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Yenabi - Radio Edit"
            className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            autoFocus
          />
          <button
            type="button"
            onClick={() => onOpenToast('Pemindai QR siap membaca kode profil atau produk.')}
            aria-label="Pindai QR"
            className="p-1 text-slate-500 hover:text-emerald-700"
          >
            <QrCode className="h-4 w-4" />
          </button>
        </form>

        <button
          type="button"
          onClick={() => runSearch(query || 'Yenabi - Radio Edit')}
          className="shrink-0 px-2 text-sm font-extrabold text-rose-600 hover:text-rose-500"
        >
          Cari
        </button>
      </header>

      <div className="mx-auto w-full max-w-3xl flex-1 overflow-y-auto px-4 py-3 pb-24 space-y-5">
        {/* Recent History Row */}
        {recentTerm && (
          <div className="flex items-center justify-between gap-2 text-xs">
            <button
              type="button"
              onClick={() => runSearch(recentTerm)}
              className="flex items-center gap-2 text-slate-800 font-semibold min-w-0"
            >
              <Music2 className="h-4 w-4 text-slate-500 shrink-0" />
              <span className="truncate">{recentTerm}</span>
            </button>
            <button
              type="button"
              onClick={() => setRecentTerm(null)}
              aria-label="Hapus riwayat"
              className="text-slate-400 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Daily Points Mission Card */}
        <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 via-yellow-50 to-amber-100/70 p-3.5 shadow-xs">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-400 text-slate-950 shadow-xs">
            <Coins className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-xs font-bold leading-snug text-amber-950">
              Ketik 10 pencarian untuk mendapatkan 900 poin — lanjutkan untuk membuka hingga 9000 poin hari ini!
            </p>
            <div className="flex items-center gap-2">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-amber-200/80">
                <div
                  className="h-full rounded-full bg-amber-500 transition-all"
                  style={{ width: `${(searchCount / 10) * 100}%` }}
                />
              </div>
              <span className="text-[10px] font-extrabold text-amber-900 tabular-nums">
                {searchCount}/10
              </span>
            </div>
          </div>
        </div>

        {/* Anda mungkin suka */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-extrabold text-slate-900">Anda mungkin suka</h3>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setLikeOffset((v) => (v + 2) % SEARCH_YOU_MAY_LIKE.length);
              }}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-emerald-700"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Segarkan</span>
            </button>
          </div>
          <div className="space-y-2.5">
            {visibleLikes.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => runSearch(term)}
                className="flex w-full items-center gap-2.5 text-left hover:bg-slate-50 rounded-lg px-1 py-0.5"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-rose-500 shrink-0" />
                <div>
                  <p className="text-xs font-bold text-slate-900">{term}</p>
                  <p className="text-[10px] text-slate-400">Baru dilihat</p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Pencarian yang sedang tren */}
        <section className="space-y-3 border-t border-slate-100 pt-4">
          <h3 className="text-xs font-extrabold text-slate-900">Pencarian yang sedang tren</h3>
          <div className="space-y-3">
            {TRENDING_SEARCHES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => runSearch(item.query)}
                className="flex w-full items-start gap-2.5 text-left hover:bg-slate-50 rounded-lg px-1 py-0.5"
              >
                <span
                  className={`mt-1.5 h-1.5 w-1.5 rounded-full shrink-0 ${
                    item.isHot ? 'bg-rose-500' : item.isRising ? 'bg-amber-500' : 'bg-slate-400'
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                    {item.query}
                  </p>
                  <p className="mt-0.5 inline-flex items-center gap-1 text-[10px] text-slate-500">
                    {item.isRising && <TrendingUp className="h-3 w-3 text-rose-500" />}
                    <span>{item.subtitle}</span>
                  </p>
                </div>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onOpenToast('Menampilkan seluruh tren Nusantara hari ini.')}
            className="mx-auto mt-2 inline-flex w-full items-center justify-center gap-1 py-2 text-xs font-bold text-slate-500 hover:text-slate-900"
          >
            <span>Lihat semua</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </section>
      </div>

      {/* Bottom Dual Capsules: Suara & Tanya AI */}
      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-slate-100 bg-white/95 px-4 pb-5 pt-3 backdrop-blur-md">
        <div className="mx-auto flex max-w-md items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setListening((v) => !v);
              onOpenToast(listening ? 'Pencarian suara dihentikan.' : 'Mendengarkan pencarian suara...');
            }}
            className={`inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-full border text-xs font-extrabold transition ${
              listening
                ? 'border-rose-500 bg-rose-50 text-rose-700'
                : 'border-slate-200 bg-slate-50 text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Mic className="h-4 w-4" />
            <span>{listening ? 'Mendengarkan...' : 'Suara'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
              onOpenAiCopilot();
            }}
            className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-emerald-700 via-teal-600 to-sky-700 text-xs font-extrabold text-white shadow-md hover:brightness-110 transition"
          >
            <Sparkles className="h-4 w-4" />
            <span>Tanya AI</span>
          </button>
        </div>
      </div>
    </div>
  );
};
