import React, { useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Heart,
  MessageCircle,
  Play,
  Send,
  Share2,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  formatCinemaDuration,
  type CinemaComment,
  type CinemaEpisode,
  type CinemaItem,
  type CinemaWatchProgress,
} from '../../utils/genvarCinema';
import { soundEngine } from '../../utils/soundEngine';

interface CinemaDetailModalProps {
  item: CinemaItem;
  recommendations: CinemaItem[];
  comments: CinemaComment[];
  isFavorited: boolean;
  isLiked: boolean;
  watchedEpisodeIds: string[];
  progress?: CinemaWatchProgress;
  onClose: () => void;
  onPlay: (item: CinemaItem, episode?: CinemaEpisode | null) => void;
  onToggleFavorite: (itemId: string) => void;
  onToggleLike: (itemId: string) => void;
  onShare: (item: CinemaItem) => void;
  onAddComment: (itemId: string, text: string) => Promise<void>;
  onSelectRecommendation: (item: CinemaItem) => void;
}

export const CinemaDetailModal: React.FC<CinemaDetailModalProps> = ({
  item,
  recommendations,
  comments,
  isFavorited,
  isLiked,
  watchedEpisodeIds,
  progress,
  onClose,
  onPlay,
  onToggleFavorite,
  onToggleLike,
  onShare,
  onAddComment,
  onSelectRecommendation,
}) => {
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || submitting) return;
    setSubmitting(true);
    try {
      await onAddComment(item.id, commentText.trim());
      setCommentText('');
    } finally {
      setSubmitting(false);
    }
  };

  const progressPct =
    progress && progress.durationSec > 0
      ? Math.min(100, Math.round((progress.positionSec / progress.durationSec) * 100))
      : 0;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4 gw-feed-sheet-fade"
      role="dialog"
      aria-modal="true"
      aria-label={`Detail ${item.title}`}
    >
      <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl sm:rounded-3xl border border-white/15 bg-[#07111f] text-white shadow-2xl gw-feed-sheet-up">
        {/* Hero Poster Banner */}
        <div className="relative h-52 sm:h-64 w-full overflow-hidden bg-[#050c17]">
          <img
            src={item.posterUrl}
            alt={item.title}
            className="h-full w-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#07111f] via-[#07111f]/40 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail tontonan"
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/65 text-white hover:bg-black"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="absolute bottom-3 left-4 right-4 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
              <span className="rounded bg-emerald-600 px-2 py-0.5 text-white">{item.ageRating}</span>
              <span className="rounded bg-white/15 px-2 py-0.5">{item.year}</span>
              <span className="rounded bg-white/15 px-2 py-0.5">{formatCinemaDuration(item.durationSec)}</span>
              <span className="rounded bg-sky-600/80 px-2 py-0.5">{item.genre}</span>
            </div>
            <h2 className="font-display text-lg sm:text-2xl font-black leading-tight">{item.title}</h2>
          </div>
        </div>

        <div className="p-4 space-y-4">
          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onPlay(item, item.episodes?.[0] || null);
              }}
              className="flex-1 min-w-[140px] min-h-[44px] inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 text-sm font-extrabold text-white hover:bg-emerald-500 active:scale-[0.99] transition"
            >
              <Play className="h-4 w-4 fill-white" />
              <span>{progressPct > 2 ? `Lanjut (${progressPct}%)` : 'Putar Sekarang'}</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleLike(item.id)}
              className={`min-h-[44px] inline-flex items-center gap-1.5 rounded-2xl border px-3.5 text-xs font-bold ${
                isLiked
                  ? 'border-rose-400 bg-rose-600/30 text-rose-200'
                  : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
              }`}
            >
              <Heart className={`h-4 w-4 ${isLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
              <span>{isLiked ? 'Disukai' : 'Suka'}</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleFavorite(item.id)}
              className={`min-h-[44px] inline-flex items-center gap-1.5 rounded-2xl border px-3.5 text-xs font-bold ${
                isFavorited
                  ? 'border-amber-400 bg-amber-500/25 text-amber-200'
                  : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
              }`}
            >
              <Bookmark className={`h-4 w-4 ${isFavorited ? 'fill-amber-400 text-amber-400' : ''}`} />
              <span>{isFavorited ? 'Favorit' : 'Simpan'}</span>
            </button>
            <button
              type="button"
              onClick={() => onShare(item)}
              aria-label="Bagikan tontonan"
              className="min-h-[44px] inline-flex items-center justify-center rounded-2xl border border-white/15 bg-white/5 px-3.5 text-slate-200 hover:bg-white/10"
            >
              <Share2 className="h-4 w-4" />
            </button>
          </div>

          {progressPct > 2 && (
            <div className="space-y-1">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div className="h-full bg-emerald-500" style={{ width: `${progressPct}%` }} />
              </div>
              <p className="text-[10px] text-emerald-300">
                Terakhir ditonton di {formatCinemaDuration(progress?.positionSec || 0)} dari {formatCinemaDuration(progress?.durationSec || item.durationSec)}
              </p>
            </div>
          )}

          {/* Synopsis */}
          <p className="text-xs sm:text-sm leading-relaxed text-slate-200">{item.synopsis}</p>

          {/* Legal License & Attribution Card */}
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/35 p-3 text-[11px] space-y-1">
            <div className="flex items-center gap-1.5 font-extrabold text-emerald-300">
              <ShieldCheck className="h-4 w-4" />
              <span>{item.licenseLabel}</span>
            </div>
            <p className="text-slate-200">
              <strong>Sumber:</strong> {item.sourceName}
            </p>
            <p className="text-slate-300">
              <strong>Kredit:</strong> {item.credit}
            </p>
            {item.sizeMb ? (
              <p className="text-slate-400">Ukuran stream: ~{item.sizeMb} MB</p>
            ) : null}
          </div>

          {/* Series / Mini Drama Episodes */}
          {item.episodes && item.episodes.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-black uppercase tracking-wider text-emerald-300">
                Daftar Episode ({item.episodes.length})
              </h3>
              <div className="space-y-2">
                {item.episodes.map((ep) => {
                  const watched = watchedEpisodeIds.includes(ep.id);
                  return (
                    <button
                      key={ep.id}
                      type="button"
                      onClick={() => onPlay(item, ep)}
                      className="flex w-full items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#0b192d] px-3.5 py-2.5 text-left hover:border-emerald-400/50 transition"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-extrabold text-white flex items-center gap-1.5">
                          {watched && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />}
                          <span>{ep.title}</span>
                        </p>
                        {ep.synopsis && (
                          <p className="truncate text-[10px] text-slate-400">{ep.synopsis}</p>
                        )}
                      </div>
                      <span className="shrink-0 rounded-full bg-emerald-600/25 px-2.5 py-1 text-[10px] font-bold text-emerald-200">
                        {formatCinemaDuration(ep.durationSec)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Comments Section */}
          <div className="space-y-2.5 border-t border-white/10 pt-3">
            <h3 className="inline-flex items-center gap-1.5 text-xs font-black text-white">
              <MessageCircle className="h-4 w-4 text-sky-400" />
              <span>Komentar Penonton ({comments.length})</span>
            </h3>
            <form onSubmit={handleSubmit} className="flex gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Tulis pendapat atau rekomendasi tontonan..."
                className="flex-1 rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white placeholder:text-slate-400"
              />
              <button
                type="submit"
                disabled={submitting || commentText.trim().length < 2}
                aria-label="Kirim komentar"
                className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-sky-600 px-3 text-xs font-bold text-white disabled:opacity-40"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
            {comments.length > 0 && (
              <div className="max-h-40 space-y-2 overflow-y-auto pr-1">
                {comments.map((c) => (
                  <div key={c.id} className="rounded-xl bg-white/5 px-3 py-2 text-xs">
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <strong className="text-emerald-300">{c.author}</strong>
                      <span>{new Date(c.createdAt).toLocaleDateString('id-ID')}</span>
                    </div>
                    <p className="mt-0.5 text-slate-200">{c.text}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recommendations */}
          {recommendations.length > 0 && (
            <div className="space-y-2 border-t border-white/10 pt-3">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-300">
                Rekomendasi Terkait
              </h3>
              <div className="grid grid-cols-3 gap-2">
                {recommendations.slice(0, 3).map((rec) => (
                  <button
                    key={rec.id}
                    type="button"
                    onClick={() => onSelectRecommendation(rec)}
                    className="group overflow-hidden rounded-xl border border-white/10 bg-[#0b192d] text-left hover:border-emerald-400/50 transition"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden bg-black">
                      <img
                        src={rec.posterUrl}
                        alt={rec.title}
                        loading="lazy"
                        className="h-full w-full object-cover group-hover:scale-105 transition"
                      />
                    </div>
                    <p className="truncate p-2 text-[10px] font-bold text-white">{rec.title}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
