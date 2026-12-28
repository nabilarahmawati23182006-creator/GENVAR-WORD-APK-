import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Archive,
  ArrowLeft,
  BellOff,
  Camera,
  Check,
  CheckCheck,
  Copy,
  FileText,
  Forward,
  Image as ImageIcon,
  Lock,
  MapPin,
  Mic,
  MoreVertical,
  Paperclip,
  Phone,
  Pin,
  Reply,
  Send,
  ShoppingBag,
  Smile,
  Star,
  Trash2,
  User as UserIcon,
  Users,
  Video,
  X,
} from 'lucide-react';
import { BadgeIcon } from '../BadgeIcon';
import {
  CURATED_GIFS,
  CURATED_STICKERS,
  QUICK_EMOJIS,
  compressImageFile,
  formatBytes,
  formatLastSeen,
  validateSafeMediaUrl,
} from '../../utils/inboxHelpers';
import { soundEngine } from '../../utils/soundEngine';
import type { BadgeItem, ProductItem } from '../../types';
import type {
  ChatMediaType,
  DirectoryUser,
  InboxMessage,
  InboxThread,
} from '../../types/inbox';

interface ChatRoomViewProps {
  thread: InboxThread;
  meHandle: string;
  peerUser: DirectoryUser | null;
  allUsers: DirectoryUser[];
  allThreads: InboxThread[];
  products: ProductItem[];
  badges: BadgeItem[];
  typingName?: string;
  connected: boolean;
  onBack: () => void;
  onSendMessage: (
    threadId: string,
    text: string,
    mediaType?: ChatMediaType,
    extra?: Partial<
      Pick<
        InboxMessage,
        'replyTo' | 'forwarded' | 'voiceDuration' | 'mediaUrl' | 'stickerId' | 'gifId' | 'document' | 'location' | 'contact' | 'product'
      >
    >
  ) => boolean;
  onSendTyping: (threadId: string, isTyping: boolean) => void;
  onMutateMessage: (
    threadId: string,
    messageId: string,
    op: { type: 'react'; emoji: string } | { type: 'delete' } | { type: 'star' }
  ) => void;
  onToggleFlag: (threadId: string, flag: 'pin' | 'mute' | 'archive' | 'lock') => Promise<boolean>;
  onDeleteThread: (threadId: string) => void;
  onStartVoiceCall: () => void;
  onStartVideoCall: () => void;
  onStartGroupCall: () => void;
  onOpenGroupInfo: () => void;
  onOpenPeerProfile: () => void;
  onOpenDmByHandle: (handle: string) => void;
  onGoToOrders?: (productId?: string) => void;
  onToast: (msg: string) => void;
}

export const ChatRoomView: React.FC<ChatRoomViewProps> = ({
  thread,
  meHandle,
  peerUser,
  allUsers,
  allThreads,
  products,
  badges,
  typingName,
  connected,
  onBack,
  onSendMessage,
  onSendTyping,
  onMutateMessage,
  onToggleFlag,
  onDeleteThread,
  onStartVoiceCall,
  onStartVideoCall,
  onStartGroupCall,
  onOpenGroupInfo,
  onOpenPeerProfile,
  onOpenDmByHandle,
  onGoToOrders,
  onToast,
}) => {
  const [draft, setDraft] = useState('');
  const [replyTo, setReplyTo] = useState<InboxMessage['replyTo'] | null>(null);
  const [selectedMsg, setSelectedMsg] = useState<InboxMessage | null>(null);
  const [forwardMsg, setForwardMsg] = useState<InboxMessage | null>(null);
  const [emojiPanel, setEmojiPanel] = useState<'emoji' | 'sticker' | 'gif' | null>(null);
  const [attachOpen, setAttachOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [contactPickerOpen, setContactPickerOpen] = useState(false);
  const [productPickerOpen, setProductPickerOpen] = useState(false);
  const [zoomMediaUrl, setZoomMediaUrl] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [recordSec, setRecordSec] = useState(0);

  const endRef = useRef<HTMLDivElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const docInputRef = useRef<HTMLInputElement | null>(null);
  const typingTimeoutRef = useRef<number | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recordChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<number | null>(null);

  const badgeMap = useMemo(() => new Map(badges.map((b) => [b.id, b])), [badges]);
  const badge = thread.badgeId ? badgeMap.get(thread.badgeId) : undefined;
  const isPinned = Boolean(thread.pinnedBy?.includes(meHandle));
  const isMuted = Boolean(thread.mutedBy?.includes(meHandle));
  const isArchived = Boolean(thread.archivedBy?.includes(meHandle));
  const isLocked = Boolean(thread.lockedBy?.includes(meHandle));

  // `@mention` autocomplete suggestions
  const mentionQuery = useMemo(() => {
    const match = draft.match(/@([a-zA-Z0-9._-]*)$/);
    return match ? match[1].toLowerCase() : null;
  }, [draft]);

  const mentionMatches = useMemo(() => {
    if (mentionQuery === null) return [];
    return allUsers
      .filter((u) => u.handle !== meHandle)
      .filter((u) => u.handle.toLowerCase().includes(mentionQuery) || u.name.toLowerCase().includes(mentionQuery))
      .slice(0, 5);
  }, [mentionQuery, allUsers, meHandle]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [thread.messages.length, typingName]);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) window.clearTimeout(typingTimeoutRef.current);
      if (recordTimerRef.current) window.clearInterval(recordTimerRef.current);
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        recorderRef.current.stop();
      }
    };
  }, []);

  const handleDraftChange = (val: string) => {
    setDraft(val);
    onSendTyping(thread.id, val.trim().length > 0);
    if (typingTimeoutRef.current) window.clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = window.setTimeout(() => {
      onSendTyping(thread.id, false);
    }, 2200);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    soundEngine.playClick();
    onSendMessage(thread.id, text, 'text', replyTo ? { replyTo } : undefined);
    setDraft('');
    setReplyTo(null);
    setEmojiPanel(null);
    onSendTyping(thread.id, false);
  };

  const handlePickImage = async (file: File) => {
    try {
      const compressed = await compressImageFile(file, 800, 0.72);
      onSendMessage(thread.id, 'Foto terlampir', 'image', {
        mediaUrl: compressed,
        replyTo: replyTo || undefined,
      });
      setReplyTo(null);
      setAttachOpen(false);
      onToast('Foto dikompres otomatis & terkirim (hemat kuota Redmi A5).');
    } catch {
      onToast('Gagal memproses foto.');
    }
  };

  const handlePickVideo = (file: File) => {
    if (file.size > 4 * 1024 * 1024) {
      onToast('Ukuran video maksimal 4 MB agar ringan dikirim.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      onSendMessage(thread.id, `Video (${formatBytes(file.size)})`, 'video', {
        mediaUrl: String(reader.result),
      });
      setAttachOpen(false);
      onToast('Video terkirim!');
    };
    reader.readAsDataURL(file);
  };

  const handlePickDoc = (file: File) => {
    if (file.size > 2.5 * 1024 * 1024) {
      onToast('Ukuran dokumen maksimal 2,5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      onSendMessage(thread.id, `Dokumen: ${file.name}`, 'document', {
        document: {
          name: file.name,
          sizeLabel: formatBytes(file.size),
          dataUrl: String(reader.result),
          mimeType: file.type || 'application/octet-stream',
        },
      });
      setAttachOpen(false);
      onToast(`Dokumen "${file.name}" terkirim!`);
    };
    reader.readAsDataURL(file);
  };

  const handleShareLocation = () => {
    setAttachOpen(false);
    if (!navigator.geolocation) {
      onSendMessage(thread.id, 'Lokasi: Sukabumi, Jawa Barat', 'location', {
        location: { lat: -6.9277, lng: 106.93, label: 'Sukabumi, Jawa Barat (perkiraan)' },
      });
      onToast('GPS tidak tersedia, mengirim lokasi perkiraan.');
      return;
    }
    onToast('Mengambil lokasi GPS perangkat...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(5));
        const lng = Number(pos.coords.longitude.toFixed(5));
        onSendMessage(thread.id, `Lokasi saya (${lat}, ${lng})`, 'location', {
          location: { lat, lng, label: `Lokasi GPS (${lat}, ${lng})` },
        });
        onToast('Lokasi berhasil dikirim!');
      },
      () => {
        onToast('Izin lokasi ditolak. Aktifkan izin GPS browser untuk mengirim lokasi nyata.');
      },
      { timeout: 6000 }
    );
  };

  const startVoiceRecord = async () => {
    if (recording) return;
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      onToast('Perekam suara browser tidak tersedia di perangkat ini.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      recordChunksRef.current = [];
      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) recordChunksRef.current.push(ev.data);
      };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(recordChunksRef.current, { type: 'audio/webm' });
        const dur = recordSec;
        const mm = String(Math.floor(dur / 60)).padStart(2, '0');
        const ss = String(dur % 60).padStart(2, '0');
        if (blob.size > 200) {
          const reader = new FileReader();
          reader.onload = () => {
            onSendMessage(thread.id, `Pesan suara (${mm}:${ss})`, 'voice', {
              mediaUrl: String(reader.result),
              voiceDuration: `${mm}:${ss}`,
            });
          };
          reader.readAsDataURL(blob);
        }
        setRecordSec(0);
      };
      recorderRef.current = rec;
      rec.start();
      setRecording(true);
      setRecordSec(0);
      recordTimerRef.current = window.setInterval(() => setRecordSec((s) => s + 1), 1000);
    } catch {
      onToast('Izin mikrofon diperlukan untuk merekam pesan suara.');
    }
  };

  const stopVoiceRecord = () => {
    if (!recording) return;
    setRecording(false);
    if (recordTimerRef.current) {
      window.clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  };

  const statusText = typingName
    ? `${typingName} sedang mengetik...`
    : thread.kind === 'group'
    ? `${thread.participants.length} anggota`
    : thread.kind === 'seller'
    ? 'Toko GENVARMART terhubung'
    : peerUser
    ? formatLastSeen(peerUser.lastSeen, peerUser.online)
    : connected
    ? 'Online'
    : 'Menyambungkan...';

  const renderTick = (m: InboxMessage) => {
    if (m.senderHandle !== meHandle) return null;
    if (m.status === 'read' || m.readBy.some((h) => h !== meHandle)) {
      return <CheckCheck className="h-3.5 w-3.5 text-sky-300" aria-label="Dibaca" />;
    }
    if (m.status === 'delivered' || m.deliveredTo.length > 0) {
      return <CheckCheck className="h-3.5 w-3.5 text-emerald-200" aria-label="Terkirim ke penerima" />;
    }
    return <Check className="h-3.5 w-3.5 text-emerald-200/80" aria-label="Terkirim ke server" />;
  };

  return (
    <div className="fixed inset-0 z-[70] flex flex-col bg-[#eff7f3] text-slate-900">
      {/* Hidden inputs for compressed photo, video, doc */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void handlePickImage(f);
          e.target.value = '';
        }}
      />
      <input
        ref={videoInputRef}
        type="file"
        accept="video/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handlePickVideo(f);
          e.target.value = '';
        }}
      />
      <input
        ref={docInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.txt,.csv,.xlsx,.zip,application/pdf,text/plain"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handlePickDoc(f);
          e.target.value = '';
        }}
      />

      {/* Header */}
      <header className="flex items-center justify-between border-b border-emerald-100 bg-white px-2.5 py-2.5 shrink-0 shadow-xs">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onBack();
            }}
            aria-label="Kembali ke Kotak Masuk"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full hover:bg-emerald-50 text-slate-900"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={thread.kind === 'group' ? onOpenGroupInfo : onOpenPeerProfile}
            className="flex items-center gap-2.5 min-w-0 text-left"
          >
            <div className="relative shrink-0">
              <span
                className="flex h-10 w-10 items-center justify-center rounded-full font-display text-sm font-extrabold text-white"
                style={{ backgroundColor: thread.avatarColor }}
              >
                {thread.name.slice(0, 1).toUpperCase()}
              </span>
              {thread.kind !== 'group' && peerUser?.online && (
                <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <span className="truncate text-sm font-extrabold text-slate-950">{thread.name}</span>
                {badge && <BadgeIcon badge={badge} size={13} />}
              </div>
              <p className={`truncate text-[11px] font-semibold ${typingName ? 'text-emerald-600 animate-pulse' : 'text-emerald-700'}`}>
                {statusText}
              </p>
            </div>
          </button>
        </div>

        <div className="flex items-center gap-0.5 shrink-0">
          {thread.kind === 'group' ? (
            <button
              type="button"
              onClick={onStartGroupCall}
              aria-label="Video call grup"
              className="flex h-10 w-10 items-center justify-center rounded-full text-emerald-700 hover:bg-emerald-50"
            >
              <Video className="h-5 w-5" />
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onStartVoiceCall}
                aria-label="Panggilan suara"
                className="flex h-10 w-10 items-center justify-center rounded-full text-emerald-700 hover:bg-emerald-50"
              >
                <Phone className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onStartVideoCall}
                aria-label="Video call"
                className="flex h-10 w-10 items-center justify-center rounded-full text-emerald-700 hover:bg-emerald-50"
              >
                <Video className="h-5 w-5" />
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Menu obrolan"
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-700 hover:bg-slate-100"
          >
            <MoreVertical className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Dropdown Thread Options Menu */}
      {menuOpen && (
        <div className="fixed right-3 top-14 z-50 w-56 rounded-2xl border border-emerald-100 bg-white py-1.5 shadow-2xl text-sm">
          {thread.kind === 'group' && (
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenGroupInfo();
              }}
              className="flex w-full items-center gap-2.5 px-4 py-2.5 font-semibold hover:bg-emerald-50 text-left"
            >
              <Users className="h-4 w-4 text-emerald-700" /> Info &amp; Anggota Grup
            </button>
          )}
          <button
            type="button"
            onClick={async () => {
              setMenuOpen(false);
              const act = await onToggleFlag(thread.id, 'pin');
              onToast(act ? 'Obrolan disematkan di atas.' : 'Sematkan dilepas.');
            }}
            className="flex w-full items-center gap-2.5 px-4 py-2.5 font-semibold hover:bg-emerald-50 text-left"
          >
            <Pin className="h-4 w-4 text-emerald-700" /> {isPinned ? 'Lepas Sematkan' : 'Sematkan Chat'}
          </button>
          <button
            type="button"
            onClick={async () => {
              setMenuOpen(false);
              const act = await onToggleFlag(thread.id, 'mute');
              onToast(act ? 'Notifikasi obrolan dibisukan.' : 'Notifikasi obrolan diaktifkan.');
            }}
            className="flex w-full items-center gap-2.5 px-4 py-2.5 font-semibold hover:bg-emerald-50 text-left"
          >
            <BellOff className="h-4 w-4 text-emerald-700" /> {isMuted ? 'Bunyikan Notifikasi' : 'Bisukan Chat'}
          </button>
          <button
            type="button"
            onClick={async () => {
              setMenuOpen(false);
              const act = await onToggleFlag(thread.id, 'archive');
              onToast(act ? 'Chat dipindahkan ke Diarsipkan.' : 'Chat dikeluarkan dari Arsip.');
              if (act) onBack();
            }}
            className="flex w-full items-center gap-2.5 px-4 py-2.5 font-semibold hover:bg-emerald-50 text-left"
          >
            <Archive className="h-4 w-4 text-emerald-700" /> {isArchived ? 'Keluarkan dari Arsip' : 'Arsipkan Chat'}
          </button>
          <button
            type="button"
            onClick={async () => {
              setMenuOpen(false);
              const act = await onToggleFlag(thread.id, 'lock');
              onToast(act ? 'Chat dipindahkan ke Chat Terkunci.' : 'Chat dikeluarkan dari Chat Terkunci.');
              if (act) onBack();
            }}
            className="flex w-full items-center gap-2.5 px-4 py-2.5 font-semibold hover:bg-emerald-50 text-left"
          >
            <Lock className="h-4 w-4 text-emerald-700" /> {isLocked ? 'Buka Kunci Chat' : 'Kunci Chat'}
          </button>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onDeleteThread(thread.id);
              onBack();
              onToast('Obrolan dihapus dari daftar.');
            }}
            className="flex w-full items-center gap-2.5 px-4 py-2.5 font-semibold text-rose-600 hover:bg-rose-50 text-left"
          >
            <Trash2 className="h-4 w-4" /> Hapus Chat
          </button>
        </div>
      )}

      {/* GENVARMART Seller Quick Bar */}
      {thread.kind === 'seller' && (
        <div className="flex items-center justify-between gap-2 border-b border-emerald-200 bg-emerald-50 px-3 py-2 shrink-0 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-900 shrink-0">
            <ShoppingBag className="h-4 w-4 text-emerald-700" />
            <span className="max-w-[140px] truncate">{thread.productTitle || 'Produk GENVARMART'}</span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onSendMessage(thread.id, 'Halo Kak, apakah stok masih tersedia dan boleh minta foto asli produk?', 'text')}
              className="rounded-full bg-white border border-emerald-300 px-2.5 py-1 text-[10px] font-bold text-emerald-800"
            >
              Tanya Produk
            </button>
            <button
              type="button"
              onClick={() => {
                const nego = Math.round((thread.productPrice || 100000) * 0.9);
                onSendMessage(thread.id, `Apakah boleh nego harga jadi Rp ${nego.toLocaleString('id-ID')}?`, 'text');
              }}
              className="rounded-full bg-white border border-emerald-300 px-2.5 py-1 text-[10px] font-bold text-emerald-800"
            >
              Nego Harga
            </button>
            {onGoToOrders && (
              <button
                type="button"
                onClick={() => onGoToOrders(thread.productId)}
                className="rounded-full bg-emerald-700 px-2.5 py-1 text-[10px] font-extrabold text-white"
              >
                Lanjut Pesanan
              </button>
            )}
          </div>
        </div>
      )}

      {/* Messages List */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2.5">
        {thread.messages.length === 0 && (
          <div className="py-16 text-center space-y-2">
            <p className="text-sm font-bold text-emerald-900">Belum ada pesan di ruang ini</p>
            <p className="text-xs text-slate-500">Kirim sapaan, stiker, foto, atau mulai panggilan sekarang!</p>
          </div>
        )}

        {thread.messages.map((m) => {
          const isMe = m.senderHandle === meHandle;
          const isStarred = Boolean(m.starredBy?.includes(meHandle));
          const sticker = m.stickerId ? CURATED_STICKERS.find((s) => s.id === m.stickerId) : null;
          const gif = m.gifId ? CURATED_GIFS.find((g) => g.id === m.gifId) : null;
          const safeMedia = validateSafeMediaUrl(m.mediaUrl);

          return (
            <div key={m.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
              <button
                type="button"
                onClick={() => setSelectedMsg(selectedMsg?.id === m.id ? null : m)}
                className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-left text-sm shadow-xs transition active:scale-[0.99] ${
                  m.deletedForAll
                    ? 'bg-slate-100 text-slate-400 italic border border-slate-200'
                    : isMe
                    ? 'bg-emerald-700 text-white rounded-br-sm'
                    : 'bg-white text-slate-900 border border-emerald-100 rounded-bl-sm'
                }`}
              >
                {m.forwarded && !m.deletedForAll && (
                  <p className={`mb-1 flex items-center gap-1 text-[10px] italic ${isMe ? 'text-emerald-200' : 'text-slate-400'}`}>
                    <Forward className="h-3 w-3" /> Diteruskan
                  </p>
                )}

                {!isMe && thread.kind === 'group' && (
                  <p className="mb-0.5 text-[10px] font-extrabold text-emerald-700">{m.senderName}</p>
                )}

                {m.replyTo && !m.deletedForAll && (
                  <div
                    className={`mb-1.5 rounded-xl border-l-4 px-2.5 py-1 text-[11px] ${
                      isMe ? 'border-emerald-300 bg-emerald-800/70 text-emerald-100' : 'border-emerald-500 bg-emerald-50 text-slate-600'
                    }`}
                  >
                    <p className="font-bold">{m.replyTo.senderName}</p>
                    <p className="truncate">{m.replyTo.text}</p>
                  </div>
                )}

                {!m.deletedForAll && m.type === 'image' && safeMedia && (
                  <img
                    src={safeMedia}
                    alt="Foto obrolan"
                    onClick={(e) => {
                      e.stopPropagation();
                      setZoomMediaUrl(safeMedia);
                    }}
                    className="mb-1.5 max-h-60 w-full rounded-xl object-cover cursor-zoom-in"
                  />
                )}

                {!m.deletedForAll && m.type === 'video' && safeMedia && (
                  <video src={safeMedia} controls playsInline className="mb-1.5 max-h-60 w-full rounded-xl bg-black" />
                )}

                {!m.deletedForAll && m.type === 'voice' && safeMedia && (
                  <div className="mb-1 flex items-center gap-2">
                    <Mic className="h-4 w-4 shrink-0" />
                    <audio src={safeMedia} controls className="h-8 max-w-[200px]" />
                  </div>
                )}

                {!m.deletedForAll && m.type === 'document' && m.document && (
                  <a
                    href={validateSafeMediaUrl(m.document.dataUrl) || '#'}
                    download={m.document.name}
                    onClick={(e) => e.stopPropagation()}
                    className={`mb-1 flex items-center gap-2 rounded-xl p-2 ${isMe ? 'bg-emerald-800/80 text-white' : 'bg-slate-100 text-slate-900'}`}
                  >
                    <FileText className="h-5 w-5 shrink-0" />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold">{m.document.name}</p>
                      <p className="text-[10px] opacity-80">{m.document.sizeLabel} · Ketuk unduh</p>
                    </div>
                  </a>
                )}

                {!m.deletedForAll && m.type === 'location' && m.location && (
                  <a
                    href={`https://www.google.com/maps?q=${m.location.lat},${m.location.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className={`mb-1 flex items-center gap-2 rounded-xl p-2 ${isMe ? 'bg-emerald-800/80 text-white' : 'bg-emerald-50 text-emerald-950'}`}
                  >
                    <MapPin className="h-5 w-5 shrink-0 text-rose-400" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold">{m.location.label}</p>
                      <p className="text-[10px] opacity-80">Lihat di peta</p>
                    </div>
                  </a>
                )}

                {!m.deletedForAll && m.type === 'contact' && m.contact && (
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenDmByHandle(m.contact!.handle);
                    }}
                    className={`mb-1 flex items-center gap-2 rounded-xl p-2 cursor-pointer ${isMe ? 'bg-emerald-800/80 text-white' : 'bg-emerald-50 text-slate-900'}`}
                  >
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-bold text-white"
                      style={{ backgroundColor: m.contact.accentColor }}
                    >
                      {m.contact.name.slice(0, 1).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold">{m.contact.name}</p>
                      <p className="text-[10px] opacity-80">{m.contact.handle} · Ketuk chat</p>
                    </div>
                  </div>
                )}

                {!m.deletedForAll && m.type === 'product' && m.product && (
                  <div className={`mb-1.5 rounded-xl p-2.5 space-y-1 ${isMe ? 'bg-emerald-800/80 text-white' : 'bg-emerald-50 text-emerald-950 border border-emerald-200'}`}>
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide opacity-85">
                      <ShoppingBag className="h-3.5 w-3.5" />
                      <span>Produk GENVARMART</span>
                    </div>
                    <p className="text-xs font-extrabold">{m.product.title}</p>
                    <p className="text-sm font-black">Rp {m.product.price.toLocaleString('id-ID')}</p>
                  </div>
                )}

                {!m.deletedForAll && sticker && (
                  <div
                    className="mb-1 rounded-2xl px-4 py-3 text-center text-white font-display shadow-inner"
                    style={{ backgroundColor: sticker.color }}
                  >
                    <p className="text-base font-extrabold">{sticker.label}</p>
                    <p className="text-[11px] opacity-90">{sticker.sub}</p>
                  </div>
                )}

                {!m.deletedForAll && gif && (
                  <div
                    className="mb-1 rounded-2xl px-5 py-4 text-center text-white font-display shadow-inner"
                    style={{ background: `linear-gradient(135deg, ${gif.from}, ${gif.to})` }}
                  >
                    <p className={`text-base font-extrabold ${gif.anim}`}>{gif.label}</p>
                    <p className="text-[10px] uppercase tracking-wider opacity-85">GIF GENVAR</p>
                  </div>
                )}

                <p className="leading-relaxed whitespace-pre-wrap break-words">{m.text}</p>

                <div className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${isMe ? 'text-emerald-100' : 'text-slate-400'}`}>
                  {isStarred && <Star className="h-3 w-3 fill-amber-400 text-amber-400" />}
                  <span>{m.timestamp}</span>
                  {renderTick(m)}
                </div>
              </button>

              {/* Emoji Reactions Bar */}
              {m.reactions && m.reactions.length > 0 && (
                <div className="mt-0.5 flex flex-wrap gap-1 px-1">
                  {m.reactions.map((r, i) => (
                    <span
                      key={`${m.id}-r-${i}`}
                      className="rounded-full border border-emerald-200 bg-white px-2 py-0.5 text-[11px] shadow-xs"
                    >
                      {r.emoji}
                    </span>
                  ))}
                </div>
              )}

              {/* Quick Action Bar on Tap */}
              {selectedMsg?.id === m.id && !m.deletedForAll && (
                <div className="mt-1 flex flex-wrap items-center gap-1 rounded-2xl border border-emerald-200 bg-white p-1.5 shadow-lg">
                  {['👍', '❤️', '😂', '🙏', '🔥'].map((emo) => (
                    <button
                      key={emo}
                      type="button"
                      onClick={() => {
                        onMutateMessage(thread.id, m.id, { type: 'react', emoji: emo });
                        setSelectedMsg(null);
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-base hover:bg-emerald-50"
                    >
                      {emo}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setReplyTo({ id: m.id, senderName: m.senderName, text: m.text.slice(0, 60) });
                      setSelectedMsg(null);
                    }}
                    className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold hover:bg-emerald-50"
                  >
                    <Reply className="h-3.5 w-3.5" /> Balas
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setForwardMsg(m);
                      setSelectedMsg(null);
                    }}
                    className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold hover:bg-emerald-50"
                  >
                    <Forward className="h-3.5 w-3.5" /> Teruskan
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard?.writeText(m.text);
                      onToast('Pesan disalin.');
                      setSelectedMsg(null);
                    }}
                    className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold hover:bg-emerald-50"
                  >
                    <Copy className="h-3.5 w-3.5" /> Salin
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onMutateMessage(thread.id, m.id, { type: 'star' });
                      onToast(isStarred ? 'Bintang dilepas.' : 'Ditambahkan ke Pesan Berbintang.');
                      setSelectedMsg(null);
                    }}
                    className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold hover:bg-emerald-50"
                  >
                    <Star className="h-3.5 w-3.5 text-amber-500" /> Bintang
                  </button>
                  {(isMe || thread.admins.includes(meHandle)) && (
                    <button
                      type="button"
                      onClick={() => {
                        onMutateMessage(thread.id, m.id, { type: 'delete' });
                        setSelectedMsg(null);
                      }}
                      className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Hapus
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
        <div ref={endRef} />
      </div>

      {/* `@mention` autocomplete */}
      {mentionMatches.length > 0 && (
        <div className="border-t border-emerald-100 bg-white px-3 py-2 flex gap-2 overflow-x-auto no-scrollbar shrink-0">
          {mentionMatches.map((u) => (
            <button
              key={u.handle}
              type="button"
              onClick={() => {
                setDraft((prev) => prev.replace(/@[a-zA-Z0-9._-]*$/, `${u.handle} `));
              }}
              className="flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-900"
            >
              <span>{u.handle}</span>
            </button>
          ))}
        </div>
      )}

      {/* Reply Preview */}
      {replyTo && (
        <div className="flex items-center justify-between border-t border-emerald-200 bg-emerald-50 px-3 py-2 shrink-0">
          <div className="min-w-0 border-l-4 border-emerald-600 pl-2.5">
            <p className="text-[11px] font-extrabold text-emerald-800">Membalas {replyTo.senderName}</p>
            <p className="truncate text-xs text-slate-600">{replyTo.text}</p>
          </div>
          <button type="button" onClick={() => setReplyTo(null)} aria-label="Batal balas" className="p-1.5">
            <X className="h-4 w-4 text-slate-500" />
          </button>
        </div>
      )}

      {/* Emoji / Sticker / GIF Tray */}
      {emojiPanel && (
        <div className="border-t border-emerald-100 bg-white p-3 space-y-2.5 shrink-0 max-h-56 overflow-y-auto">
          <div className="flex items-center gap-2">
            {(['emoji', 'sticker', 'gif'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setEmojiPanel(tab)}
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  emojiPanel === tab ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                {tab === 'emoji' ? 'Emoji' : tab === 'sticker' ? 'Stiker' : 'GIF'}
              </button>
            ))}
            <button type="button" onClick={() => setEmojiPanel(null)} className="ml-auto p-1">
              <X className="h-4 w-4 text-slate-500" />
            </button>
          </div>

          {emojiPanel === 'emoji' && (
            <div className="grid grid-cols-10 gap-1">
              {QUICK_EMOJIS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setDraft((d) => d + em)}
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-xl hover:bg-emerald-50"
                >
                  {em}
                </button>
              ))}
            </div>
          )}

          {emojiPanel === 'sticker' && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CURATED_STICKERS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    onSendMessage(thread.id, s.label, 'sticker', { stickerId: s.id });
                    setEmojiPanel(null);
                  }}
                  className="rounded-2xl p-3 text-center text-white font-display"
                  style={{ backgroundColor: s.color }}
                >
                  <p className="text-xs font-extrabold">{s.label}</p>
                  <p className="text-[10px] opacity-85">{s.sub}</p>
                </button>
              ))}
            </div>
          )}

          {emojiPanel === 'gif' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {CURATED_GIFS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => {
                    onSendMessage(thread.id, g.label, 'gif', { gifId: g.id });
                    setEmojiPanel(null);
                  }}
                  className="rounded-2xl p-3 text-center text-white font-display"
                  style={{ background: `linear-gradient(135deg, ${g.from}, ${g.to})` }}
                >
                  <p className={`text-xs font-extrabold ${g.anim}`}>{g.label}</p>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Attachments Grid Sheet */}
      {attachOpen && (
        <div className="border-t border-emerald-100 bg-white p-3 grid grid-cols-4 gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              imageInputRef.current?.setAttribute('capture', 'environment');
              imageInputRef.current?.click();
            }}
            className="flex flex-col items-center gap-1 text-[11px] font-bold text-slate-700"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-600 text-white"><Camera className="h-5 w-5" /></span>
            Kamera
          </button>
          <button
            type="button"
            onClick={() => {
              imageInputRef.current?.removeAttribute('capture');
              imageInputRef.current?.click();
            }}
            className="flex flex-col items-center gap-1 text-[11px] font-bold text-slate-700"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-600 text-white"><ImageIcon className="h-5 w-5" /></span>
            Foto
          </button>
          <button
            type="button"
            onClick={() => videoInputRef.current?.click()}
            className="flex flex-col items-center gap-1 text-[11px] font-bold text-slate-700"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-purple-600 text-white"><Video className="h-5 w-5" /></span>
            Video
          </button>
          <button
            type="button"
            onClick={() => docInputRef.current?.click()}
            className="flex flex-col items-center gap-1 text-[11px] font-bold text-slate-700"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-600 text-white"><FileText className="h-5 w-5" /></span>
            Dokumen
          </button>
          <button
            type="button"
            onClick={handleShareLocation}
            className="flex flex-col items-center gap-1 text-[11px] font-bold text-slate-700"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-600 text-white"><MapPin className="h-5 w-5" /></span>
            Lokasi
          </button>
          <button
            type="button"
            onClick={() => {
              setAttachOpen(false);
              setContactPickerOpen(true);
            }}
            className="flex flex-col items-center gap-1 text-[11px] font-bold text-slate-700"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-600 text-white"><UserIcon className="h-5 w-5" /></span>
            Kontak
          </button>
          <button
            type="button"
            onClick={() => {
              setAttachOpen(false);
              setProductPickerOpen(true);
            }}
            className="flex flex-col items-center gap-1 text-[11px] font-bold text-slate-700"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-800 text-white"><ShoppingBag className="h-5 w-5" /></span>
            Produk
          </button>
          <button
            type="button"
            onClick={() => setAttachOpen(false)}
            className="flex flex-col items-center gap-1 text-[11px] font-bold text-slate-500"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100"><X className="h-5 w-5" /></span>
            Tutup
          </button>
        </div>
      )}

      {/* Composer */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-1.5 border-t border-emerald-100 bg-white px-2.5 py-2.5 shrink-0 pb-[max(0.65rem,env(safe-area-inset-bottom))]"
      >
        <button
          type="button"
          onClick={() => {
            setAttachOpen(false);
            setEmojiPanel(emojiPanel ? null : 'emoji');
          }}
          aria-label="Emoji, stiker, atau GIF"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-emerald-700 hover:bg-emerald-50"
        >
          <Smile className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => {
            setEmojiPanel(null);
            setAttachOpen((v) => !v);
          }}
          aria-label="Lampirkan file"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-emerald-700 hover:bg-emerald-50"
        >
          <Paperclip className="h-5 w-5" />
        </button>

        {recording ? (
          <div className="flex-1 flex items-center justify-between rounded-full bg-rose-50 border border-rose-200 px-4 py-2 text-xs font-extrabold text-rose-700">
            <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-rose-600 animate-ping" /> Merekam suara... {recordSec} dtk</span>
            <span>Lepas kirim</span>
          </div>
        ) : (
          <input
            type="text"
            value={draft}
            onChange={(e) => handleDraftChange(e.target.value)}
            placeholder="Tulis pesan... (ketik @ untuk mention)"
            className="min-w-0 flex-1 rounded-full bg-slate-100 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
          />
        )}

        {draft.trim().length > 0 ? (
          <button
            type="submit"
            aria-label="Kirim pesan"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-white hover:bg-emerald-600 shadow-sm"
          >
            <Send className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onMouseDown={() => void startVoiceRecord()}
            onMouseUp={stopVoiceRecord}
            onMouseLeave={stopVoiceRecord}
            onTouchStart={() => void startVoiceRecord()}
            onTouchEnd={stopVoiceRecord}
            aria-label="Tahan untuk rekam pesan suara"
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full shadow-sm transition ${
              recording ? 'bg-rose-600 text-white scale-110' : 'bg-emerald-700 text-white hover:bg-emerald-600'
            }`}
          >
            <Mic className="h-5 w-5" />
          </button>
        )}
      </form>

      {/* Forward Picker Modal */}
      {forwardMsg && (
        <div className="fixed inset-0 z-[80] flex items-end bg-black/55" role="dialog" aria-modal="true">
          <div className="mx-auto w-full max-w-md rounded-t-3xl bg-white p-5 max-h-[70vh] overflow-y-auto space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-extrabold">Teruskan Pesan ke...</h3>
              <button type="button" onClick={() => setForwardMsg(null)}><X className="h-5 w-5" /></button>
            </div>
            <div className="divide-y divide-slate-100">
              {allThreads.filter((t) => t.id !== thread.id).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    onSendMessage(t.id, forwardMsg.text, forwardMsg.type, {
                      forwarded: true,
                      mediaUrl: forwardMsg.mediaUrl,
                      stickerId: forwardMsg.stickerId,
                      gifId: forwardMsg.gifId,
                    });
                    setForwardMsg(null);
                    onToast(`Pesan diteruskan ke ${t.name}.`);
                  }}
                  className="flex w-full items-center gap-3 py-2.5 text-left hover:bg-emerald-50 rounded-xl px-2"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full font-bold text-white" style={{ backgroundColor: t.avatarColor }}>
                    {t.name.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="text-sm font-bold">{t.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Share Contact Picker */}
      {contactPickerOpen && (
        <div className="fixed inset-0 z-[80] flex items-end bg-black/55" role="dialog" aria-modal="true">
          <div className="mx-auto w-full max-w-md rounded-t-3xl bg-white p-5 max-h-[70vh] overflow-y-auto space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-extrabold">Kirim Kontak Teman</h3>
              <button type="button" onClick={() => setContactPickerOpen(false)}><X className="h-5 w-5" /></button>
            </div>
            <div className="divide-y divide-slate-100">
              {allUsers.filter((u) => u.handle !== meHandle).map((u) => (
                <button
                  key={u.handle}
                  type="button"
                  onClick={() => {
                    onSendMessage(thread.id, `Kontak: ${u.name} (${u.handle})`, 'contact', {
                      contact: { handle: u.handle, name: u.name, accentColor: u.avatarColor },
                    });
                    setContactPickerOpen(false);
                  }}
                  className="flex w-full items-center gap-3 py-2.5 text-left hover:bg-emerald-50 rounded-xl px-2"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full font-bold text-white" style={{ backgroundColor: u.avatarColor }}>
                    {u.name.slice(0, 1).toUpperCase()}
                  </span>
                  <div>
                    <p className="text-sm font-bold">{u.name}</p>
                    <p className="text-xs text-slate-500">{u.handle}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Share Product Picker (GENVARMART) */}
      {productPickerOpen && (
        <div className="fixed inset-0 z-[80] flex items-end bg-black/55" role="dialog" aria-modal="true">
          <div className="mx-auto w-full max-w-md rounded-t-3xl bg-white p-5 max-h-[70vh] overflow-y-auto space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-extrabold">Kirim Foto &amp; Info Produk</h3>
              <button type="button" onClick={() => setProductPickerOpen(false)}><X className="h-5 w-5" /></button>
            </div>
            <div className="divide-y divide-slate-100">
              {products.slice(0, 10).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    onSendMessage(thread.id, `Tanya produk: ${p.title}`, 'product', {
                      product: {
                        productId: p.id,
                        title: p.title,
                        price: p.price,
                        seller: p.seller,
                        imageUrl: p.imageUrl,
                      },
                    });
                    setProductPickerOpen(false);
                  }}
                  className="flex w-full items-center justify-between gap-3 py-2.5 text-left hover:bg-emerald-50 rounded-xl px-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{p.title}</p>
                    <p className="text-xs font-extrabold text-emerald-700">Rp {p.price.toLocaleString('id-ID')}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-700 px-3 py-1 text-[10px] font-bold text-white">Kirim</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Image Zoom */}
      {zoomMediaUrl && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/90 p-4" onClick={() => setZoomMediaUrl(null)}>
          <button type="button" aria-label="Tutup foto" className="absolute right-4 top-4 rounded-full bg-white/15 p-2 text-white">
            <X className="h-6 w-6" />
          </button>
          <img src={zoomMediaUrl} alt="Foto diperbesar" className="max-h-[90vh] max-w-full rounded-2xl object-contain" />
        </div>
      )}
    </div>
  );
};
