import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AtSign,
  Check,
  ChevronDown,
  ChevronUp,
  Circle,
  Heart,
  Image as ImageIcon,
  ListFilter,
  Mic,
  Pause,
  Play,
  Send,
  Square,
  Sticker,
  ThumbsDown,
  Trash2,
  X,
} from 'lucide-react';
import { BadgeIcon } from './BadgeIcon';
import { formatCompactNumber } from '../utils/genvarLogic';
import { soundEngine } from '../utils/soundEngine';
import type { BadgeItem, CommentItem, FeedPost } from '../types';

type CommentSort = 'teratas' | 'terbaru' | 'media' | 'kreator';

const SORT_OPTIONS: { id: CommentSort; label: string }[] = [
  { id: 'teratas', label: 'Teratas' },
  { id: 'terbaru', label: 'Terbaru' },
  { id: 'media', label: 'Dengan media' },
  { id: 'kreator', label: 'Dari kreator' },
];

const QUICK_STICKERS = ['Karya Keren', 'Maju Halus', 'Top Banget', 'Setuju!'];
const QUICK_MENTIONS = ['@genvarword.id', '@nabila.rahmawati91', '@raka.dev', '@dinakuliner'];
const STICKER_TEXT_COLORS = ['#FFFFFF', '#10B981', '#FBBF24', '#F43F5E'];

interface CommentSheetModalProps {
  post: FeedPost | null;
  badges: BadgeItem[];
  onClose: () => void;
  onAddComment: (
    postId: string,
    text: string,
    opts?: {
      replyToId?: string;
      mediaUrl?: string;
      stickerLabel?: string;
      voiceNoteUrl?: string;
      voiceNoteDuration?: string;
    }
  ) => void;
  onOpenToast: (msg: string) => void;
}

/**
 * PDF 2 Ref 10: Half-screen white rounded Comment Sheet with:
 * - Total comment count + Sort filter dropdown (Teratas, Terbaru, Dengan media, Dari kreator)
 * - Nested expandable replies ("Lihat N balasan") + Balas + Suka / Tidak Suka
 * - Sticky bottom input "Tambahkan komentar..." with Galeri, Stiker, and @ icons
 */
export const CommentSheetModal: React.FC<CommentSheetModalProps> = ({
  post,
  badges,
  onClose,
  onAddComment,
  onOpenToast,
}) => {
  const [sort, setSort] = useState<CommentSort>('teratas');
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [replyTarget, setReplyTarget] = useState<{ id: string; author: string } | null>(null);
  const [expandedReplies, setExpandedReplies] = useState<Set<string>>(() => new Set());
  const [likedIds, setLikedIds] = useState<Set<string>>(() => new Set());
  const [dislikedIds, setDislikedIds] = useState<Set<string>>(() => new Set());
  const [stickerTrayOpen, setStickerTrayOpen] = useState(false);
  const [mentionTrayOpen, setMentionTrayOpen] = useState(false);
  const [pendingMedia, setPendingMedia] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  // Voice Note state
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [voiceSeconds, setVoiceSeconds] = useState(0);
  const [pendingVoice, setPendingVoice] = useState<{ url: string; duration: string } | null>(null);
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const voiceChunksRef = useRef<Blob[]>([]);
  const voiceStreamRef = useRef<MediaStream | null>(null);
  const voiceTimerRef = useRef<number | null>(null);
  const voicePlayerRef = useRef<HTMLAudioElement | null>(null);

  // Custom Sticker Maker state
  const [stickerMakerOpen, setStickerMakerOpen] = useState(false);
  const [stickerSourceUrl, setStickerSourceUrl] = useState<string | null>(null);
  const [stickerZoom, setStickerZoom] = useState(1.1);
  const [stickerRound, setStickerRound] = useState(false);
  const [stickerText, setStickerText] = useState('GENVAR!');
  const [stickerColor, setStickerColor] = useState('#FFFFFF');
  const stickerInputRef = useRef<HTMLInputElement | null>(null);
  const stickerCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const badgeMap = useMemo(() => new Map(badges.map((b) => [b.id, b])), [badges]);

  // Draw Custom Sticker live canvas preview
  useEffect(() => {
    if (!stickerMakerOpen) return;
    const canvas = stickerCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const size = canvas.width;
    ctx.clearRect(0, 0, size, size);

    const drawOverlay = () => {
      if (stickerText.trim()) {
        ctx.font = '900 32px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.lineWidth = 6;
        ctx.strokeStyle = 'rgba(0,0,0,0.75)';
        ctx.strokeText(stickerText.trim().slice(0, 18), size / 2, size - 18);
        ctx.fillStyle = stickerColor;
        ctx.fillText(stickerText.trim().slice(0, 18), size / 2, size - 18);
      }
    };

    ctx.save();
    ctx.beginPath();
    if (stickerRound) {
      ctx.arc(size / 2, size / 2, size / 2 - 4, 0, Math.PI * 2);
    } else {
      ctx.roundRect(4, 4, size - 8, size - 8, 28);
    }
    ctx.clip();

    if (stickerSourceUrl) {
      const img = new Image();
      img.onload = () => {
        const scale = Math.max(size / img.width, size / img.height) * stickerZoom;
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.drawImage(img, (size - dw) / 2, (size - dh) / 2, dw, dh);
        ctx.restore();
        drawOverlay();
      };
      img.src = stickerSourceUrl;
      return;
    }

    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, '#047857');
    grad.addColorStop(1, '#10b981');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    ctx.restore();
    drawOverlay();
  }, [stickerMakerOpen, stickerSourceUrl, stickerZoom, stickerRound, stickerText, stickerColor]);

  // Cleanup recorder & timer on unmount
  useEffect(() => {
    return () => {
      if (voiceTimerRef.current) window.clearInterval(voiceTimerRef.current);
      if (voiceStreamRef.current) {
        voiceStreamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const sortedComments = useMemo<CommentItem[]>(() => {
    if (!post) return [];
    const base = [...post.comments];
    if (sort === 'media') {
      return base.filter((c) => Boolean(c.mediaUrl || c.stickerLabel || c.voiceNoteUrl));
    }
    if (sort === 'kreator') {
      return base.filter((c) => c.isCreator || c.handle === post.handle);
    }
    if (sort === 'terbaru') {
      return base.reverse();
    }
    return base.sort((a, b) => b.likes - a.likes);
  }, [post, sort]);

  if (!post) return null;

  const totalCount =
    post.comments.length +
    post.comments.reduce((acc, c) => acc + (c.replies?.length || 0), 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() && !pendingMedia && !pendingVoice) return;
    soundEngine.playClick();
    onAddComment(
      post.id,
      draft.trim() || (pendingVoice ? 'Pesan suara' : 'Mengirim foto komentar'),
      {
        replyToId: replyTarget?.id,
        mediaUrl: pendingMedia || undefined,
        voiceNoteUrl: pendingVoice?.url,
        voiceNoteDuration: pendingVoice?.duration,
      }
    );
    if (replyTarget) {
      setExpandedReplies((prev) => new Set(prev).add(replyTarget.id));
    }
    setDraft('');
    setPendingMedia(null);
    setPendingVoice(null);
    setReplyTarget(null);
    setStickerTrayOpen(false);
    setMentionTrayOpen(false);
  };

  const handleToggleVoiceRecord = async () => {
    if (isRecordingVoice) {
      mediaRecorderRef.current?.stop();
      setIsRecordingVoice(false);
      if (voiceTimerRef.current) window.clearInterval(voiceTimerRef.current);
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      onOpenToast('Perangkat/browser ini belum mendukung perekaman pesan suara.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      voiceStreamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      voiceChunksRef.current = [];
      setVoiceSeconds(0);
      setIsRecordingVoice(true);

      let elapsed = 0;
      voiceTimerRef.current = window.setInterval(() => {
        elapsed += 1;
        setVoiceSeconds(elapsed);
      }, 1000);

      recorder.ondataavailable = (evt) => {
        if (evt.data.size > 0) voiceChunksRef.current.push(evt.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(voiceChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        const url = URL.createObjectURL(blob);
        const mins = Math.floor(elapsed / 60);
        const secs = Math.max(1, elapsed % 60);
        setPendingVoice({ url, duration: `${mins}:${String(secs).padStart(2, '0')}` });
        stream.getTracks().forEach((t) => t.stop());
        voiceStreamRef.current = null;
        if (voiceTimerRef.current) window.clearInterval(voiceTimerRef.current);
      };
      recorder.start();
    } catch {
      setIsRecordingVoice(false);
      onOpenToast('Izin mikrofon ditolak atau tidak tersedia.');
    }
  };

  const handleTogglePlayVoice = (id: string, url: string) => {
    const player = voicePlayerRef.current;
    if (!player) return;
    if (playingVoiceId === id) {
      player.pause();
      setPlayingVoiceId(null);
      return;
    }
    player.src = url;
    setPlayingVoiceId(id);
    player.play().catch(() => {
      setPlayingVoiceId(null);
      onOpenToast('Gagal memutar pesan suara.');
    });
  };

  const handleSendCustomSticker = () => {
    const canvas = stickerCanvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    soundEngine.playClick();
    onAddComment(post.id, stickerText.trim() || 'Stiker kustom', {
      replyToId: replyTarget?.id,
      mediaUrl: dataUrl,
      stickerLabel: stickerText.trim() || 'Stiker Kustom',
    });
    setStickerMakerOpen(false);
    setStickerTrayOpen(false);
    setReplyTarget(null);
    onOpenToast('Stiker kustom dikirim ke komentar!');
  };

  const handlePickImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPendingMedia(url);
    onOpenToast('Gambar ditambahkan ke komentar.');
  };

  const toggleLike = (id: string) => {
    soundEngine.playClick();
    setLikedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleDislike = (id: string) => {
    soundEngine.playClick();
    setDislikedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-end bg-black/55 gw-feed-sheet-fade"
      role="dialog"
      aria-modal="true"
      aria-label="Komentar Video"
    >
      <button
        type="button"
        aria-label="Tutup lembar komentar"
        className="flex-1 w-full"
        onClick={onClose}
      />

      <div className="relative mx-auto flex h-[66vh] max-h-[680px] w-full max-w-xl flex-col rounded-t-3xl bg-white text-slate-900 shadow-2xl gw-feed-sheet-up">
        {/* Header with count + sort filter icon + X */}
        <div className="relative flex items-center justify-center border-b border-slate-100 px-4 py-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setSortMenuOpen((v) => !v);
            }}
            aria-label="Filter urutan komentar"
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold text-slate-900 hover:bg-slate-100 transition"
          >
            <span>{totalCount} komentar</span>
            <ListFilter className="h-3.5 w-3.5 text-slate-600" />
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup komentar"
            className="absolute right-3.5 flex h-8 w-8 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Sort Popover Dropdown */}
          {sortMenuOpen && (
            <div className="absolute left-1/2 top-12 z-30 w-48 -translate-x-1/2 rounded-2xl border border-slate-200 bg-white py-1.5 shadow-xl">
              {SORT_OPTIONS.map((opt) => {
                const active = sort === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSort(opt.id);
                      setSortMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between px-4 py-2.5 text-xs font-semibold hover:bg-slate-50 ${
                      active ? 'text-slate-950 font-bold' : 'text-slate-600'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {active && <Check className="h-4 w-4 text-emerald-700" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Comments List */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
          {sortedComments.length === 0 ? (
            <p className="py-12 text-center text-xs text-slate-400">
              Belum ada komentar pada filter ini. Jadilah yang pertama berkomentar!
            </p>
          ) : (
            sortedComments.map((c) => {
              const badge = c.badgeId ? badgeMap.get(c.badgeId) : undefined;
              const isLiked = likedIds.has(c.id);
              const isDisliked = dislikedIds.has(c.id);
              const replies = c.replies || [];
              const isExpanded = expandedReplies.has(c.id);

              return (
                <div key={c.id} className="space-y-2.5">
                  <div className="flex items-start gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-700 to-teal-500 text-xs font-extrabold text-white">
                      {c.author.slice(0, 1).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-bold text-slate-700">{c.author}</span>
                        {badge && <BadgeIcon badge={badge} size={12} />}
                        {(c.isCreator || c.handle === post.handle) && (
                          <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[9px] font-bold text-rose-600">
                            Kreator
                          </span>
                        )}
                      </div>
                      <p className="text-[13px] leading-snug text-slate-900">{c.text}</p>

                      {c.mediaUrl && (
                        <img
                          src={c.mediaUrl}
                          alt="Lampiran komentar"
                          className="mt-1.5 max-h-36 w-auto rounded-xl border border-slate-200 object-cover"
                        />
                      )}
                      {c.voiceNoteUrl && (
                        <button
                          type="button"
                          onClick={() => handleTogglePlayVoice(c.id, c.voiceNoteUrl!)}
                          className="mt-1.5 inline-flex items-center gap-2.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-[#047857] hover:bg-emerald-100"
                        >
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#059669] text-white">
                            {playingVoiceId === c.id ? (
                              <Pause className="h-3 w-3" />
                            ) : (
                              <Play className="h-3 w-3 ml-0.5" />
                            )}
                          </span>
                          <span className="tracking-widest text-[10px] text-emerald-700">
                            ▁▃▆▃▅▂
                          </span>
                          <span className="tabular-nums text-[11px]">
                            {c.voiceNoteDuration || '0:03'}
                          </span>
                        </button>
                      )}
                      {c.stickerLabel && !c.mediaUrl && (
                        <span className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
                          <Sticker className="h-3.5 w-3.5 text-emerald-600" />
                          <span>{c.stickerLabel}</span>
                        </span>
                      )}

                      <div className="flex items-center gap-4 pt-0.5 text-[11px] text-slate-500">
                        <span>{c.timestamp}</span>
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            setReplyTarget({ id: c.id, author: c.author });
                          }}
                          className="font-bold text-slate-600 hover:text-emerald-700"
                        >
                          Balas
                        </button>
                      </div>

                      {replies.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            setExpandedReplies((prev) => {
                              const next = new Set(prev);
                              if (next.has(c.id)) next.delete(c.id);
                              else next.add(c.id);
                              return next;
                            });
                          }}
                          className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-slate-800"
                        >
                          <span>
                            {isExpanded ? 'Sembunyikan balasan' : `Lihat ${replies.length} balasan`}
                          </span>
                          {isExpanded ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                          )}
                        </button>
                      )}
                    </div>

                    {/* Like & Dislike */}
                    <div className="flex items-center gap-2 shrink-0 pt-1">
                      <button
                        type="button"
                        onClick={() => toggleLike(c.id)}
                        aria-label={`Suka komentar ${c.author}`}
                        className="flex flex-col items-center gap-0.5 text-slate-400 hover:text-rose-600"
                      >
                        <Heart
                          className={`h-4 w-4 ${isLiked ? 'fill-rose-500 text-rose-500' : ''}`}
                        />
                        <span className="text-[10px] font-semibold tabular-nums">
                          {formatCompactNumber(c.likes + (isLiked ? 1 : 0))}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleDislike(c.id)}
                        aria-label="Tidak suka komentar"
                        className="p-1 text-slate-400 hover:text-slate-700"
                      >
                        <ThumbsDown
                          className={`h-3.5 w-3.5 ${isDisliked ? 'fill-slate-600 text-slate-600' : ''}`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Nested Replies */}
                  {isExpanded && replies.length > 0 && (
                    <div className="ml-10 space-y-2.5 border-l-2 border-slate-100 pl-3">
                      {replies.map((r) => {
                        const rBadge = r.badgeId ? badgeMap.get(r.badgeId) : undefined;
                        const rLiked = likedIds.has(r.id);
                        return (
                          <div key={r.id} className="flex items-start gap-2">
                            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-800 text-[10px] font-bold text-white">
                              {r.author.slice(0, 1).toUpperCase()}
                            </div>
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <div className="flex items-center gap-1">
                                <span className="text-[11px] font-bold text-slate-700">
                                  {r.author}
                                </span>
                                {rBadge && <BadgeIcon badge={rBadge} size={11} />}
                              </div>
                              <p className="text-xs text-slate-900">{r.text}</p>
                              <span className="text-[10px] text-slate-400">{r.timestamp}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => toggleLike(r.id)}
                              className="flex flex-col items-center text-slate-400"
                            >
                              <Heart
                                className={`h-3.5 w-3.5 ${
                                  rLiked ? 'fill-rose-500 text-rose-500' : ''
                                }`}
                              />
                              <span className="text-[9px] tabular-nums">
                                {r.likes + (rLiked ? 1 : 0)}
                              </span>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Optional Trays */}
        <audio
          ref={voicePlayerRef}
          onEnded={() => setPlayingVoiceId(null)}
          className="hidden"
        />
        {stickerTrayOpen && (
          <div className="border-t border-slate-100 bg-slate-50 px-4 py-2 space-y-2">
            <div className="flex items-center gap-2 overflow-x-auto">
              <button
                type="button"
                onClick={() => setStickerMakerOpen((v) => !v)}
                className="shrink-0 inline-flex items-center gap-1 rounded-full bg-[#059669] px-3 py-1.5 text-xs font-extrabold text-white shadow-sm hover:bg-[#047857]"
              >
                <Sticker className="h-3.5 w-3.5" />
                <span>Buat Stiker</span>
              </button>
              {QUICK_STICKERS.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onAddComment(post.id, draft.trim() || st, {
                      replyToId: replyTarget?.id,
                      stickerLabel: st,
                    });
                    setStickerTrayOpen(false);
                    setDraft('');
                    setReplyTarget(null);
                  }}
                  className="shrink-0 inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-white px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-50"
                >
                  <Sticker className="h-3.5 w-3.5 text-emerald-600" />
                  <span>{st}</span>
                </button>
              ))}
            </div>

            {stickerMakerOpen && (
              <div className="rounded-2xl border border-emerald-200 bg-white p-3 space-y-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-extrabold text-slate-900">Pembuat Stiker Kustom</p>
                  <button
                    type="button"
                    onClick={() => setStickerMakerOpen(false)}
                    className="text-slate-400 hover:text-slate-700"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex items-start gap-3">
                  <canvas
                    ref={stickerCanvasRef}
                    width={192}
                    height={192}
                    className="h-24 w-24 shrink-0 rounded-xl border border-slate-200 bg-slate-100"
                  />
                  <div className="flex-1 min-w-0 space-y-2 text-[11px]">
                    <input
                      ref={stickerInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setStickerSourceUrl(URL.createObjectURL(file));
                      }}
                      className="hidden"
                    />
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => stickerInputRef.current?.click()}
                        className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-bold text-[#047857]"
                      >
                        Pilih Foto
                      </button>
                      <button
                        type="button"
                        onClick={() => setStickerRound((r) => !r)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 font-bold text-slate-700"
                      >
                        <Circle className="h-3 w-3" />
                        <span>{stickerRound ? 'Bulat' : 'Kotak'}</span>
                      </button>
                    </div>
                    <input
                      type="text"
                      value={stickerText}
                      onChange={(e) => setStickerText(e.target.value)}
                      placeholder="Teks stiker..."
                      maxLength={18}
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                    <div className="flex items-center gap-2">
                      <label className="flex-1 flex items-center gap-1.5 text-[10px] font-bold text-slate-500">
                        <span>Zoom</span>
                        <input
                          type="range"
                          min={1}
                          max={2.2}
                          step={0.1}
                          value={stickerZoom}
                          onChange={(e) => setStickerZoom(Number(e.target.value))}
                          className="w-full accent-[#059669]"
                        />
                      </label>
                      <div className="flex items-center gap-1">
                        {STICKER_TEXT_COLORS.map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => setStickerColor(c)}
                            aria-label={`Warna teks ${c}`}
                            className={`h-4 w-4 rounded-full border ${
                              stickerColor === c ? 'border-slate-900 scale-110' : 'border-slate-300'
                            }`}
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleSendCustomSticker}
                  className="w-full rounded-xl bg-[#059669] py-2 text-xs font-extrabold text-white hover:bg-[#047857]"
                >
                  Kirim Stiker ke Komentar
                </button>
              </div>
            )}
          </div>
        )}

        {mentionTrayOpen && (
          <div className="flex items-center gap-2 overflow-x-auto border-t border-slate-100 bg-slate-50 px-4 py-2">
            {QUICK_MENTIONS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setDraft((prev) => `${prev}${prev ? ' ' : ''}${m} `);
                  setMentionTrayOpen(false);
                }}
                className="shrink-0 rounded-full border border-sky-200 bg-white px-3 py-1 text-xs font-semibold text-sky-800 hover:bg-sky-50"
              >
                {m}
              </button>
            ))}
          </div>
        )}

        {replyTarget && (
          <div className="flex items-center justify-between border-t border-slate-100 bg-emerald-50 px-4 py-1.5 text-xs">
            <span className="font-semibold text-emerald-800">
              Membalas {replyTarget.author}
            </span>
            <button
              type="button"
              onClick={() => setReplyTarget(null)}
              className="text-emerald-700 hover:text-emerald-950"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {pendingMedia && (
          <div className="flex items-center gap-2 border-t border-slate-100 bg-slate-50 px-4 py-2">
            <img
              src={pendingMedia}
              alt="Pratinjau lampiran"
              className="h-12 w-12 rounded-lg object-cover border border-slate-200"
            />
            <span className="flex-1 text-xs text-slate-600">Gambar siap dikirim</span>
            <button type="button" onClick={() => setPendingMedia(null)}>
              <X className="h-4 w-4 text-slate-500" />
            </button>
          </div>
        )}

        {pendingVoice && (
          <div className="flex items-center gap-2 border-t border-emerald-100 bg-emerald-50 px-4 py-2">
            <button
              type="button"
              onClick={() => handleTogglePlayVoice('pending-vn', pendingVoice.url)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#059669] text-white"
            >
              {playingVoiceId === 'pending-vn' ? (
                <Pause className="h-3.5 w-3.5" />
              ) : (
                <Play className="h-3.5 w-3.5 ml-0.5" />
              )}
            </button>
            <div className="flex-1 text-xs font-bold text-[#047857]">
              Pesan suara siap dikirim ({pendingVoice.duration})
            </div>
            <button
              type="button"
              onClick={() => setPendingVoice(null)}
              aria-label="Hapus pesan suara"
              className="text-rose-500 hover:text-rose-700"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Bottom Fixed Input Bar */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 border-t border-slate-100 bg-white px-3 py-2.5 shrink-0"
        >
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handlePickImage}
          />
          <div className="flex flex-1 items-center gap-1 rounded-full bg-slate-100 pl-4 pr-2 py-2">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={
                isRecordingVoice
                  ? `Merekam suara... 0:${String(voiceSeconds).padStart(2, '0')}`
                  : 'Tambahkan komentar...'
              }
              aria-label="Tambahkan komentar"
              className="flex-1 min-w-0 bg-transparent text-xs text-slate-900 placeholder:text-slate-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleToggleVoiceRecord}
              aria-label={isRecordingVoice ? 'Hentikan rekaman suara' : 'Rekam pesan suara'}
              className={`rounded-full p-1.5 transition ${
                isRecordingVoice
                  ? 'bg-rose-600 text-white animate-pulse'
                  : 'text-slate-600 hover:text-emerald-700'
              }`}
            >
              {isRecordingVoice ? <Square className="h-3.5 w-3.5" /> : <Mic className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              aria-label="Pilih gambar dari galeri"
              className="p-1.5 text-slate-600 hover:text-emerald-700"
            >
              <ImageIcon className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setStickerTrayOpen((v) => !v);
                setMentionTrayOpen(false);
              }}
              aria-label="Pilih atau buat stiker"
              className={`p-1.5 ${stickerTrayOpen ? 'text-emerald-700' : 'text-slate-600'} hover:text-emerald-700`}
            >
              <Sticker className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setMentionTrayOpen((v) => !v);
                setStickerTrayOpen(false);
              }}
              aria-label="Sebut pengguna"
              className={`p-1.5 ${mentionTrayOpen ? 'text-sky-700' : 'text-slate-600'} hover:text-sky-700`}
            >
              <AtSign className="h-4 w-4" />
            </button>
          </div>
          {(draft.trim() || pendingMedia || pendingVoice) && (
            <button
              type="submit"
              aria-label="Kirim komentar"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-600 text-white hover:bg-rose-500 transition"
            >
              <Send className="h-4 w-4" />
            </button>
          )}
        </form>
      </div>
    </div>
  );
};
