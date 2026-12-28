import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Bookmark,
  Cast,
  ChevronDown,
  ChevronUp,
  Download,
  Flag,
  Heart,
  Maximize2,
  MessageCircle,
  Minimize2,
  Pause,
  Play,
  Send,
  Settings,
  Share2,
  Sparkles,
  Subtitles,
  ThumbsDown,
  ThumbsUp,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';
import {
  LongVideoItem,
  VideoComment,
  formatSeconds,
} from '../data/genvarVideoData';

interface GenvarVideoWatchModalProps {
  video: LongVideoItem;
  recommended: LongVideoItem[];
  isSubscribed: boolean;
  isSaved: boolean;
  onToggleSubscribe: (channel: string) => void;
  onToggleSave: (videoId: string) => void;
  onAddComment: (videoId: string, comment: VideoComment) => void;
  onReplyComment: (videoId: string, commentId: string, reply: { id: string; by: string; text: string; time: string }) => void;
  onLikeVideo: (videoId: string) => void;
  onSelectVideo: (next: LongVideoItem) => void;
  onClose: () => void;
  onOpenToast: (msg: string) => void;
}

export const GenvarVideoWatchModal: React.FC<GenvarVideoWatchModalProps> = ({
  video,
  recommended,
  isSubscribed,
  isSaved,
  onToggleSubscribe,
  onToggleSave,
  onAddComment,
  onReplyComment,
  onLikeVideo,
  onSelectVideo,
  onClose,
  onOpenToast,
}) => {
  const videoElRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [autoplay, setAutoplay] = useState(true);
  const [showCC, setShowCC] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const [theater, setTheater] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [quality, setQuality] = useState(video.qualities[0] || 'Auto');
  const [speed, setSpeed] = useState(1);
  const [subLang, setSubLang] = useState(video.subtitles[0] || 'Bahasa Indonesia');
  const [currentSec, setCurrentSec] = useState(0);
  const [liked, setLiked] = useState(false);
  const [disliked, setDisliked] = useState(false);
  const [descExpanded, setDescExpanded] = useState(false);
  const [showAiDrawer, setShowAiDrawer] = useState(false);
  const [aiQuestion, setAiQuestion] = useState('');
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('Hak cipta / Kepemilikan');
  const [commentDraft, setCommentDraft] = useState('');
  const [commentSort, setCommentSort] = useState<'populer' | 'terbaru'>('populer');
  const [replyTargetId, setReplyTargetId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState('');

  // Reset seek when switching video
  useEffect(() => {
    setCurrentSec(0);
    setIsPlaying(true);
    setLiked(false);
    setDisliked(false);
    setQuality(video.qualities[0] || 'Auto');
    setSubLang(video.subtitles[0] || 'Bahasa Indonesia');
  }, [video.id, video.qualities, video.subtitles]);

  // Simulated clock only for non-file demo videos
  useEffect(() => {
    if (video.mediaUrl && video.mediaType === 'video') return;
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setCurrentSec((s) => {
        if (s + 1 >= video.durationSec) {
          if (autoplay && recommended.length > 0) {
            onSelectVideo(recommended[0]);
            return 0;
          }
          setIsPlaying(false);
          return video.durationSec;
        }
        return s + 1;
      });
    }, Math.max(250, Math.round(1000 / speed)));
    return () => window.clearInterval(timer);
  }, [isPlaying, speed, video.durationSec, video.mediaUrl, video.mediaType, autoplay, recommended, onSelectVideo]);

  const seekTo = (sec: number) => {
    const clamped = Math.max(0, Math.min(video.durationSec, sec));
    setCurrentSec(clamped);
    if (videoElRef.current) {
      videoElRef.current.currentTime = clamped;
    }
  };

  const activeChapter = useMemo(() => {
    let found = video.chapters[0];
    for (const ch of video.chapters) {
      if (ch.seconds <= currentSec) found = ch;
    }
    return found;
  }, [video.chapters, currentSec]);

  const sortedComments = useMemo(() => {
    const copy = [...video.comments];
    if (commentSort === 'populer') {
      return copy.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.likes - a.likes);
    }
    return copy.reverse();
  }, [video.comments, commentSort]);

  const localAiAnswer = useMemo(() => {
    const q = aiQuestion.trim().toLowerCase();
    if (!q) {
      return `Ringkasan Lokal: "${video.title}" oleh ${video.channel} berdurasi ${video.durationLabel} dan membahas ${video.chapters.map((c) => c.title).join(', ')}.`;
    }
    const matchedCh = video.chapters.find(
      (c) =>
        q.split(/\s+/).some((w) => w.length >= 4 && c.title.toLowerCase().includes(w))
    );
    if (matchedCh) {
      return `Berdasarkan bab video yang tersedia, topik tersebut dibahas pada ${matchedCh.time} — "${matchedCh.title}".`;
    }
    return `Berdasarkan deskripsi video (tanpa mengarang isi luar): ${video.description.split('\n')[0]}`;
  }, [aiQuestion, video]);

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentDraft.trim()) return;
    soundEngine.playClick();
    onAddComment(video.id, {
      id: `vc-${Date.now()}`,
      by: 'Anda',
      text: commentDraft.trim(),
      time: 'Baru saja',
      likes: 0,
      replies: [],
    });
    setCommentDraft('');
    onOpenToast('Komentar berhasil ditambahkan.');
  };

  const handleShare = () => {
    const text = `[GENVAR VIDEO] ${video.title} — ${video.channel}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => undefined);
    }
    onOpenToast('Tautan & judul video disalin.');
  };

  const renderPlayerControls = () => (
    <div
      className={`relative w-full ${
        fullscreen ? 'flex-1 bg-black' : theater ? 'aspect-[21/9]' : 'aspect-video'
      } flex items-center justify-center overflow-hidden select-none`}
      style={
        video.mediaUrl && video.mediaType === 'video'
          ? { background: '#000' }
          : { background: `linear-gradient(135deg, ${video.grad[0]}, ${video.grad[1]})` }
      }
    >
      {video.mediaUrl && video.mediaType === 'video' ? (
        <video
          ref={videoElRef}
          src={video.mediaUrl}
          autoPlay={isPlaying}
          muted={isMuted}
          onTimeUpdate={(e) => setCurrentSec(Math.floor(e.currentTarget.currentTime))}
          className="h-full w-full object-contain bg-black"
        />
      ) : video.mediaUrl ? (
        <img src={video.mediaUrl} alt={video.title} className="h-full w-full object-cover" />
      ) : (
        <div className="flex flex-col items-center justify-center gap-2 text-center px-6">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? 'Jeda' : 'Putar'}
            className="flex h-16 w-16 items-center justify-center rounded-full bg-black/45 border border-white/30 text-white hover:scale-105 transition"
          >
            {isPlaying ? <Pause className="h-8 w-8" /> : <Play className="h-8 w-8 fill-white ml-1" />}
          </button>
          <p className="text-[11px] font-bold text-white/85 drop-shadow">
            {activeChapter ? `${activeChapter.time} · ${activeChapter.title}` : video.channel}
          </p>
        </div>
      )}

      {/* TOP BAR OVERLAY (Matches Layar 2 & Layar 3) */}
      <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 bg-gradient-to-b from-black/75 to-transparent p-3 text-white">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => (fullscreen ? setFullscreen(false) : onClose())}
            aria-label="Kembali"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full hover:bg-white/20"
          >
            {fullscreen ? <Minimize2 className="h-4 w-4" /> : <ArrowLeft className="h-4 w-4" />}
          </button>
          {fullscreen && (
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-extrabold truncate">{video.title}</p>
              <p className="text-[10px] text-white/75 truncate">{video.channel}</p>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => {
              setAutoplay((a) => !a);
              onOpenToast(autoplay ? 'Putar otomatis dimatikan.' : 'Putar otomatis aktif.');
            }}
            className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold border ${
              autoplay ? 'bg-emerald-500/85 border-emerald-300 text-slate-950' : 'bg-black/40 border-white/25 text-white/75'
            }`}
          >
            Auto
          </button>
          <button
            type="button"
            onClick={() => onOpenToast('Perangkat Cast / TV belum terhubung.')}
            aria-label="Cast"
            className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/20"
          >
            <Cast className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setShowCC((c) => !c)}
            aria-label="CC Subtitle"
            className={`flex h-8 w-8 items-center justify-center rounded-full ${
              showCC ? 'bg-emerald-600 text-white' : 'hover:bg-white/20'
            }`}
          >
            <Subtitles className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setShowSettings((s) => !s)}
            aria-label="Pengaturan pemutar"
            className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/20"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* CC SUBTITLE OVERLAY */}
      {showCC && (
        <div className="pointer-events-none absolute bottom-16 inset-x-4 text-center">
          <span className="inline-block rounded bg-black/70 px-2.5 py-1 text-[11px] font-semibold text-white">
            [{subLang}] {activeChapter?.title || video.title}
          </span>
        </div>
      )}

      {/* SETTINGS POPOVER */}
      {showSettings && (
        <div className="absolute right-3 top-12 z-20 w-56 rounded-2xl border border-white/20 bg-zinc-950/95 p-3 text-xs text-white shadow-2xl space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-extrabold text-emerald-300">Pengaturan Pemutar</span>
            <button type="button" onClick={() => setShowSettings(false)}><X className="h-4 w-4" /></button>
          </div>
          <label className="block space-y-1">
            <span className="text-[10px] text-white/60">Kualitas Tersedia</span>
            <select
              value={quality}
              onChange={(e) => setQuality(e.target.value)}
              className="w-full rounded-lg bg-white/10 px-2 py-1 text-white"
            >
              {video.qualities.map((q) => <option key={q} value={q} className="bg-slate-900">{q}</option>)}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-[10px] text-white/60">Kecepatan Putar</span>
            <select
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              className="w-full rounded-lg bg-white/10 px-2 py-1 text-white"
            >
              {[0.5, 0.75, 1, 1.25, 1.5, 2].map((s) => <option key={s} value={s} className="bg-slate-900">{s}x</option>)}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-[10px] text-white/60">Subtitle</span>
            <select
              value={subLang}
              onChange={(e) => setSubLang(e.target.value)}
              className="w-full rounded-lg bg-white/10 px-2 py-1 text-white"
            >
              {video.subtitles.map((s) => <option key={s} value={s} className="bg-slate-900">{s}</option>)}
            </select>
          </label>
          <button
            type="button"
            onClick={() => {
              setTheater((t) => !t);
              setShowSettings(false);
            }}
            className="w-full rounded-lg bg-white/10 py-1.5 font-bold hover:bg-emerald-600"
          >
            {theater ? 'Keluar Mode Bioskop' : 'Mode Bioskop'}
          </button>
        </div>
      )}

      {/* BOTTOM SEEK & CONTROLS BAR */}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-3 pb-2.5 pt-6 text-white space-y-1.5">
        <input
          type="range"
          aria-label="Posisi video"
          min={0}
          max={video.durationSec}
          value={currentSec}
          onChange={(e) => seekTo(Number(e.target.value))}
          className="w-full h-1.5 accent-emerald-500 cursor-pointer"
        />
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              aria-label="Putar atau jeda"
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-white" />}
            </button>
            <button
              type="button"
              onClick={() => setIsMuted((m) => !m)}
              aria-label="Suara"
            >
              {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
            <span className="font-mono font-bold tabular-nums">
              {formatSeconds(currentSec)} / {formatSeconds(video.durationSec)}
            </span>
            {fullscreen && (
              <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-white/25">
                <button type="button" onClick={() => setLiked((v) => !v)} className={liked ? 'text-emerald-400' : 'text-white/80'}><ThumbsUp className="h-4 w-4" /></button>
                <button type="button" onClick={() => setDisliked((v) => !v)} className={disliked ? 'text-rose-400' : 'text-white/80'}><ThumbsDown className="h-4 w-4" /></button>
                <button type="button" onClick={() => setFullscreen(false)} className="text-white/80"><MessageCircle className="h-4 w-4" /></button>
                <button type="button" onClick={() => onToggleSave(video.id)} className={isSaved ? 'text-emerald-400' : 'text-white/80'}><Bookmark className="h-4 w-4" /></button>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => seekTo(currentSec + 15)}
              className="rounded-full bg-white/15 px-2 py-0.5 text-[9px] font-bold hover:bg-white/25"
            >
              +15d
            </button>
            <button
              type="button"
              onClick={() => setFullscreen((f) => !f)}
              aria-label="Layar penuh"
            >
              {fullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-[75] flex flex-col bg-white text-slate-900 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label={video.title}
    >
      {/* PLAYER */}
      {renderPlayerControls()}

      {/* PORTRAIT DETAIL BODY (Hidden when Fullscreen) */}
      {!fullscreen && (
        <div className="flex-1 overflow-y-auto bg-white">
          <div className="mx-auto max-w-4xl px-3.5 py-3 space-y-4 pb-10">
            {/* Title, Views & Hashtags */}
            <div className="space-y-1">
              <h2 className="font-display text-base sm:text-lg font-extrabold text-slate-950 leading-snug">
                {video.title}
              </h2>
              <p className="text-[11px] text-slate-500">
                {video.viewsLabel} · {video.publishedAt}{' '}
                {video.hashtags.slice(0, 3).map((tag) => (
                  <span key={tag} className="text-emerald-700 font-semibold ml-1">{tag}</span>
                ))}
              </p>
              <button
                type="button"
                onClick={() => setDescExpanded((d) => !d)}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 hover:text-emerald-700"
              >
                <span>{descExpanded ? 'Sembunyikan deskripsi' : 'Selengkapnya & Bab Video'}</span>
                {descExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
              </button>
              {descExpanded && (
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-700 space-y-2">
                  <p className="whitespace-pre-line leading-relaxed">{video.description}</p>
                  {video.sourceNote && (
                    <p className="text-[10px] text-slate-500 border-t border-slate-200 pt-2">
                      {video.sourceNote}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {video.chapters.map((ch) => (
                      <button
                        key={ch.time}
                        type="button"
                        onClick={() => {
                          seekTo(ch.seconds);
                          onOpenToast(`Melompat ke ${ch.time} — ${ch.title}`);
                        }}
                        className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold text-emerald-900 hover:bg-emerald-200"
                      >
                        {ch.time} · {ch.title}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Creator Bar + Subscribe / SUBSCRIBED */}
            <div className="flex items-center justify-between gap-2 py-1">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-sm font-black text-white shadow"
                  style={{ background: `linear-gradient(135deg, ${video.grad[0]}, ${video.grad[1]})` }}
                >
                  {video.channel.slice(0, 2).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-extrabold text-slate-950 truncate">{video.channel}</p>
                  <p className="text-[10px] text-slate-500 truncate">{video.subscribers}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleSubscribe(video.channel)}
                  className={`rounded-full px-4 py-1.5 text-xs font-extrabold transition ${
                    isSubscribed
                      ? 'bg-emerald-50 border border-emerald-300 text-emerald-800'
                      : 'bg-emerald-700 text-white hover:bg-emerald-600'
                  }`}
                >
                  {isSubscribed ? 'SUBSCRIBED' : 'Subscribe'}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenToast(`Notifikasi ${video.channel} diaktifkan.`)}
                  aria-label="Notifikasi channel"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-700 hover:bg-emerald-50"
                >
                  <Bell className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Horizontal Action Pill Bar (Matches Layar 2 & Layar 4) */}
            <div className="flex items-center gap-2 overflow-x-auto gw-no-scrollbar pb-1">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  if (!liked) onLikeVideo(video.id);
                  setLiked((v) => !v);
                  if (disliked) setDisliked(false);
                }}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold border ${
                  liked ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-slate-100 text-slate-800 border-slate-200'
                }`}
              >
                <ThumbsUp className="h-3.5 w-3.5" />
                <span>{(video.likes + (liked ? 1 : 0)).toLocaleString('id-ID')}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setDisliked((v) => !v);
                  if (liked) setLiked(false);
                }}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold border ${
                  disliked ? 'bg-rose-600 text-white border-rose-600' : 'bg-slate-100 text-slate-800 border-slate-200'
                }`}
              >
                <ThumbsDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-slate-100 border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-800"
              >
                <Share2 className="h-3.5 w-3.5" /> Bagikan
              </button>
              <button
                type="button"
                onClick={() => setShowAiDrawer((v) => !v)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-300 px-3 py-1.5 text-xs font-bold text-emerald-800"
              >
                <Sparkles className="h-3.5 w-3.5" /> Tanya AI
              </button>
              <button
                type="button"
                onClick={() => onOpenToast(`Video "${video.title}" ditambahkan ke antrean offline lokal.`)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-slate-100 border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-800"
              >
                <Download className="h-3.5 w-3.5" /> Download
              </button>
              <button
                type="button"
                onClick={() => onToggleSave(video.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold border ${
                  isSaved ? 'bg-emerald-100 border-emerald-400 text-emerald-900' : 'bg-slate-100 border-slate-200 text-slate-800'
                }`}
              >
                <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} /> {isSaved ? 'Disimpan' : 'Simpan'}
              </button>
              <button
                type="button"
                onClick={() => onOpenToast('Dukungan Terima Kasih: gateway pembayaran belum terhubung.')}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-slate-100 border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-800"
              >
                <Heart className="h-3.5 w-3.5 text-rose-500" /> Terima kasih
              </button>
              <button
                type="button"
                onClick={() => setShowReportModal(true)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-slate-100 border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-800"
              >
                <Flag className="h-3.5 w-3.5" /> Laporkan
              </button>
            </div>

            {/* AI Video Assistant Drawer */}
            {showAiDrawer && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-900">
                    <Sparkles className="h-4 w-4" /> AI Video Assistant (Lokal · Berdasarkan Metadata Video)
                  </span>
                  <button type="button" onClick={() => setShowAiDrawer(false)}><X className="h-4 w-4 text-emerald-800" /></button>
                </div>
                <input
                  type="text"
                  value={aiQuestion}
                  onChange={(e) => setAiQuestion(e.target.value)}
                  placeholder="Tanyakan ringkasan, bab, atau topik video ini..."
                  className="w-full rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs"
                />
                <p className="rounded-xl bg-white border border-emerald-100 p-2.5 text-xs text-slate-800 leading-relaxed">
                  {localAiAnswer}
                </p>
              </div>
            )}

            {/* Comments Section */}
            <section className="rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold text-slate-900">
                  Komentar ({video.comments.length})
                </h3>
                <select
                  value={commentSort}
                  onChange={(e) => setCommentSort(e.target.value as 'populer' | 'terbaru')}
                  className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-bold text-slate-700"
                >
                  <option value="populer">Terpopuler</option>
                  <option value="terbaru">Terbaru</option>
                </select>
              </div>
              <form onSubmit={handleSubmitComment} className="flex items-center gap-2">
                <input
                  type="text"
                  value={commentDraft}
                  onChange={(e) => setCommentDraft(e.target.value)}
                  placeholder="Tambahkan komentar..."
                  className="flex-1 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                />
                <button
                  type="submit"
                  aria-label="Kirim komentar"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-700 text-white hover:bg-emerald-600"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
              <div className="space-y-2.5">
                {sortedComments.map((cm) => (
                  <div key={cm.id} className="rounded-xl bg-white border border-slate-100 p-2.5 space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">
                        {cm.by} {cm.pinned && <span className="ml-1 rounded bg-emerald-100 px-1.5 py-0.5 text-[9px] text-emerald-800">Disematkan</span>}
                      </span>
                      <span className="text-[10px] text-slate-400">{cm.time}</span>
                    </div>
                    <p className="text-slate-700">{cm.text}</p>
                    <button
                      type="button"
                      onClick={() => setReplyTargetId(replyTargetId === cm.id ? null : cm.id)}
                      className="text-[10px] font-bold text-emerald-700 hover:underline"
                    >
                      Balas ({cm.replies.length})
                    </button>
                    {cm.replies.length > 0 && (
                      <div className="border-l-2 border-emerald-200 pl-2.5 space-y-1 pt-1">
                        {cm.replies.map((r) => (
                          <p key={r.id} className="text-[11px] text-slate-600">
                            <strong className="text-slate-900">{r.by}:</strong> {r.text}
                          </p>
                        ))}
                      </div>
                    )}
                    {replyTargetId === cm.id && (
                      <div className="flex gap-1.5 pt-1">
                        <input
                          value={replyDraft}
                          onChange={(e) => setReplyDraft(e.target.value)}
                          placeholder="Tulis balasan..."
                          className="flex-1 rounded-full bg-slate-100 px-3 py-1 text-[11px]"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!replyDraft.trim()) return;
                            onReplyComment(video.id, cm.id, { id: `r-${Date.now()}`, by: 'Anda', text: replyDraft.trim(), time: 'Baru saja' });
                            setReplyDraft('');
                            setReplyTargetId(null);
                            onOpenToast('Balasan terkirim.');
                          }}
                          className="rounded-full bg-emerald-700 px-3 py-1 text-[10px] font-bold text-white"
                        >
                          Kirim
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Recommended Long Videos */}
            <section className="space-y-2.5">
              <h3 className="text-xs font-extrabold text-slate-900">Video Rekomendasi Berikutnya</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {recommended.map((rv) => (
                  <button
                    key={rv.id}
                    type="button"
                    onClick={() => onSelectVideo(rv)}
                    className="flex gap-2.5 text-left rounded-2xl border border-slate-200 p-2 hover:border-emerald-400 transition"
                  >
                    <div
                      className="relative h-20 w-32 shrink-0 rounded-xl flex items-center justify-center overflow-hidden"
                      style={{ background: `linear-gradient(135deg, ${rv.grad[0]}, ${rv.grad[1]})` }}
                    >
                      <Play className="h-6 w-6 text-white fill-white/80" />
                      <span className="absolute right-1 bottom-1 rounded bg-black/80 px-1 py-0.5 text-[9px] font-bold text-white">
                        {rv.durationLabel}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p className="line-clamp-2 text-xs font-extrabold text-slate-900">{rv.title}</p>
                      <p className="text-[10px] text-slate-500">{rv.channel}</p>
                      <p className="text-[10px] text-slate-400">{rv.viewsLabel}</p>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* Report / Copyright Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-[85] flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-4 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-extrabold text-slate-900">Laporkan Video / Hak Cipta</h4>
              <button type="button" onClick={() => setShowReportModal(false)}><X className="h-4 w-4 text-slate-500" /></button>
            </div>
            <select value={reportReason} onChange={(e) => setReportReason(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
              <option>Hak cipta / Kepemilikan</option>
              <option>Spam / Penipuan</option>
              <option>Kekerasan / Berbahaya</option>
              <option>Konten tidak sesuai usia</option>
              <option>Pelanggaran privasi</option>
            </select>
            <button
              type="button"
              onClick={() => {
                setShowReportModal(false);
                onOpenToast(`Laporan "${reportReason}" dicatat untuk peninjauan tim moderasi.`);
              }}
              className="w-full rounded-full bg-emerald-700 py-2 text-xs font-extrabold text-white"
            >
              Kirim Laporan
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
