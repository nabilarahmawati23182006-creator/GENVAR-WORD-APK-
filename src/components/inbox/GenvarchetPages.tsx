import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  AtSign,
  Camera,
  Globe,
  Heart,
  Image as ImageIcon,
  Landmark,
  MessageCircle,
  Phone,
  PhoneIncoming,
  PhoneMissed,
  PhoneOutgoing,
  Radio,
  Search,
  Send,
  Share2,
  Video,
} from 'lucide-react';
import { compressImageFile, formatCallDuration, formatLastSeen, formatShortTime } from '../../utils/inboxHelpers';
import type { DirectoryUser, InboxCallRecord, PublicAspirationPost } from '../../types/inbox';

/* ── Genvarchet 1: Kamera Chat (Foto/Video cepat kirim ke teman / status) ── */
export const Genvarchet1CameraView: React.FC<{
  isOpen: boolean;
  users: DirectoryUser[];
  meHandle: string;
  onClose: () => void;
  onSendPhotoToFriend: (peerHandle: string, dataUrl: string, caption: string) => Promise<void>;
  onPostStory: (input: { kind: 'image' | 'text'; text: string; imageUrl?: string }) => Promise<void>;
  onToast: (msg: string) => void;
}> = ({ isOpen, users, meHandle, onClose, onSendPhotoToFriend, onPostStory, onToast }) => {
  const [preview, setPreview] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [selectedPeer, setSelectedPeer] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const friends = users.filter((u) => u.handle !== meHandle);

  const handleFile = async (file: File) => {
    try {
      const compressed = await compressImageFile(file, 800, 0.72);
      setPreview(compressed);
    } catch {
      onToast('Gagal memproses foto kamera.');
    }
  };

  return (
    <div role="dialog" aria-modal="true" aria-label="Genvarchet 1 Kamera Chat" className="fixed inset-0 z-[72] flex flex-col bg-slate-950 text-white">
      <header className="flex items-center justify-between px-4 py-3 bg-emerald-950 border-b border-emerald-800/50">
        <button type="button" onClick={onClose} className="flex items-center gap-2 text-sm font-bold">
          <ArrowLeft className="h-5 w-5" /> <span>Genvarchet 1 · Kamera Chat</span>
        </button>
        <Camera className="h-5 w-5 text-emerald-400" />
      </header>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void handleFile(f);
          e.target.value = '';
        }}
      />

      <div className="flex-1 flex flex-col items-center justify-center p-4 gap-4 overflow-y-auto">
        {preview ? (
          <img src={preview} alt="Pratinjau kamera chat" className="max-h-[45vh] rounded-3xl object-contain border border-emerald-500/40" />
        ) : (
          <div className="flex w-full max-w-sm flex-col items-center justify-center gap-4 rounded-3xl border-2 border-dashed border-emerald-500/40 bg-emerald-950/40 p-10 text-center">
            <Camera className="h-14 w-14 text-emerald-400" />
            <p className="text-sm font-bold">Ambil foto cepat atau pilih dari galeri</p>
            <p className="text-xs text-emerald-200/70">Gambar otomatis dikompres agar hemat kuota &amp; ringan di Redmi A5.</p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  fileRef.current?.setAttribute('capture', 'environment');
                  fileRef.current?.click();
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950"
              >
                <Camera className="h-4 w-4" /> Buka Kamera
              </button>
              <button
                type="button"
                onClick={() => {
                  fileRef.current?.removeAttribute('capture');
                  fileRef.current?.click();
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/20 px-4 py-2.5 text-xs font-extrabold"
              >
                <ImageIcon className="h-4 w-4" /> Galeri
              </button>
            </div>
          </div>
        )}

        <div className="w-full max-w-sm space-y-2.5">
          <input
            type="text"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Tambahkan keterangan singkat..."
            className="w-full rounded-full bg-white/10 border border-white/15 px-4 py-2.5 text-sm text-white placeholder:text-white/50 focus:outline-none"
          />
          <select
            value={selectedPeer}
            onChange={(e) => setSelectedPeer(e.target.value)}
            className="w-full rounded-full bg-emerald-950 border border-emerald-700 px-4 py-2.5 text-xs font-bold text-white"
          >
            <option value="">Pilih teman penerima...</option>
            {friends.map((u) => (
              <option key={u.handle} value={u.handle}>{u.name} ({u.handle})</option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={!preview || !selectedPeer}
              onClick={async () => {
                if (!preview || !selectedPeer) return;
                await onSendPhotoToFriend(selectedPeer, preview, caption.trim() || 'Foto dari Genvarchet 1');
                setPreview(null);
                setCaption('');
                onClose();
              }}
              className="min-h-[44px] rounded-full bg-emerald-500 text-xs font-extrabold text-slate-950 disabled:opacity-40"
            >
              Kirim ke Teman
            </button>
            <button
              type="button"
              disabled={!preview && !caption.trim()}
              onClick={async () => {
                await onPostStory({
                  kind: preview ? 'image' : 'text',
                  text: caption.trim() || 'Momen baru!',
                  imageUrl: preview || undefined,
                });
                setPreview(null);
                setCaption('');
                onClose();
              }}
              className="min-h-[44px] rounded-full bg-white text-xs font-extrabold text-emerald-900 disabled:opacity-40"
            >
              Jadikan Cerita
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ── Genvarchet 2: Telepon & Kontak Cepat ── */
export const Genvarchet2CallsView: React.FC<{
  isOpen: boolean;
  users: DirectoryUser[];
  calls: InboxCallRecord[];
  meHandle: string;
  onClose: () => void;
  onStartCall: (user: DirectoryUser, type: 'suara' | 'video') => void;
  onOpenChat: (handle: string) => void;
}> = ({ isOpen, users, calls, meHandle, onClose, onStartCall, onOpenChat }) => {
  const [q, setQ] = useState('');
  if (!isOpen) return null;

  const contacts = users.filter(
    (u) => u.handle !== meHandle && (!q.trim() || u.name.toLowerCase().includes(q.toLowerCase()) || u.handle.toLowerCase().includes(q.toLowerCase()))
  );

  return (
    <div role="dialog" aria-modal="true" aria-label="Genvarchet 2 Telepon dan Kontak" className="fixed inset-0 z-[72] flex flex-col bg-white text-slate-900">
      <header className="flex items-center justify-between border-b border-emerald-100 bg-emerald-700 px-3 py-3 text-white">
        <button type="button" onClick={onClose} className="flex items-center gap-2 text-sm font-extrabold">
          <ArrowLeft className="h-5 w-5" /> <span>Genvarchet 2 · Telepon</span>
        </button>
        <Phone className="h-5 w-5" />
      </header>

      <div className="p-3 border-b border-slate-100">
        <div className="relative">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari teman untuk ditelepon..."
            className="w-full rounded-full bg-slate-100 pl-10 pr-4 py-2 text-sm focus:outline-none"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-5">
        <section className="space-y-2">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">Riwayat Panggilan Terbaru</h3>
          {calls.length === 0 ? (
            <p className="rounded-2xl bg-slate-50 p-4 text-center text-xs text-slate-500">Belum ada riwayat panggilan.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {calls.slice(0, 12).map((c) => {
                const peerHandle = c.fromHandle === meHandle ? c.toHandle : c.fromHandle;
                const peerName = c.fromHandle === meHandle ? c.toName : c.fromName;
                const peerUser = users.find((u) => u.handle === peerHandle) || {
                  handle: peerHandle,
                  name: peerName,
                  bio: '',
                  location: '',
                  avatarColor: c.accentColor,
                  online: false,
                  lastSeen: c.createdAt,
                };
                return (
                  <div key={c.id} className="flex items-center justify-between py-2.5">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold text-white" style={{ backgroundColor: c.accentColor }}>
                        {peerName.slice(0, 1).toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold">{peerName}</p>
                        <p className={`flex items-center gap-1 text-[11px] ${c.status === 'terlewat' || c.status === 'ditolak' || c.status === 'offline' ? 'text-rose-600' : 'text-slate-500'}`}>
                          {c.status === 'terlewat' ? <PhoneMissed className="h-3 w-3" /> : c.fromHandle === meHandle ? <PhoneOutgoing className="h-3 w-3" /> : <PhoneIncoming className="h-3 w-3" />}
                          <span>{c.status} · {formatShortTime(c.createdAt)}{c.durationSec > 0 ? ` · ${formatCallDuration(c.durationSec)}` : ''}</span>
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => { onClose(); onStartCall(peerUser, c.type); }}
                      aria-label={`Panggil ulang ${peerName}`}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-50 text-emerald-700"
                    >
                      {c.type === 'video' ? <Video className="h-4 w-4" /> : <Phone className="h-4 w-4" />}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="space-y-2">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">Daftar Kontak ({contacts.length})</h3>
          <div className="divide-y divide-slate-100">
            {contacts.map((u) => (
              <div key={u.handle} className="flex items-center justify-between py-2.5">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold text-white" style={{ backgroundColor: u.avatarColor }}>
                    {u.name.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{u.name}</p>
                    <p className="text-[11px] text-slate-500">{formatLastSeen(u.lastSeen, u.online)}</p>
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <button type="button" onClick={() => { onClose(); onOpenChat(u.handle); }} className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-700" aria-label={`Chat ${u.name}`}><MessageCircle className="h-4 w-4" /></button>
                  <button type="button" onClick={() => { onClose(); onStartCall(u, 'suara'); }} className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-50 text-emerald-700" aria-label={`Telepon ${u.name}`}><Phone className="h-4 w-4" /></button>
                  <button type="button" onClick={() => { onClose(); onStartCall(u, 'video'); }} className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-700 text-white" aria-label={`Video call ${u.name}`}><Video className="h-4 w-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

/* ── Genvarchet 3 & Pusat Komunikasi Publik (Dunia / Channel / Aspirasi Nyata) ── */
export const PublicWorldView: React.FC<{
  isOpen: boolean;
  title?: string;
  posts: PublicAspirationPost[];
  meHandle: string;
  onClose: () => void;
  onCreatePost: (input: { title: string; body: string; channel?: string }) => Promise<void>;
  onLikePost: (postId: string) => void;
  onCommentPost: (postId: string, text: string) => Promise<boolean>;
  onToast: (msg: string) => void;
}> = ({ isOpen, title = 'Pusat Komunikasi Publik', posts, meHandle, onClose, onCreatePost, onLikePost, onCommentPost, onToast }) => {
  const [composerTitle, setComposerTitle] = useState('');
  const [composerBody, setComposerBody] = useState('');
  const [channel, setChannel] = useState('Aspirasi Warga');
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [joinedChannels, setJoinedChannels] = useState<string[]>(['Aspirasi Daerah', 'Forum Presiden & Warga']);

  if (!isOpen) return null;

  const submitPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!composerBody.trim()) return;
    await onCreatePost({ title: composerTitle.trim() || 'Aspirasi Masyarakat', body: composerBody.trim(), channel });
    setComposerTitle('');
    setComposerBody('');
  };

  return (
    <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-[72] flex flex-col bg-slate-50 text-slate-900">
      <header className="flex items-center justify-between bg-emerald-800 px-3 py-3 text-white shrink-0">
        <button type="button" onClick={onClose} className="flex items-center gap-2 text-sm font-extrabold">
          <ArrowLeft className="h-5 w-5" /> <span>{title}</span>
        </button>
        {title.includes('Genvarchet 3') ? <Globe className="h-5 w-5 text-emerald-300" /> : <Landmark className="h-5 w-5 text-emerald-300" />}
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 max-w-2xl mx-auto w-full">
        {/* Channels join strip */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {['Aspirasi Daerah', 'Forum Presiden & Warga', 'Komunitas UMKM', 'Ruang Live'].map((ch) => {
            const joined = joinedChannels.includes(ch);
            return (
              <button
                key={ch}
                type="button"
                onClick={() => {
                  setJoinedChannels((prev) => joined ? prev.filter((x) => x !== ch) : [...prev, ch]);
                  onToast(joined ? `Keluar dari channel ${ch}.` : `Berhasil gabung channel ${ch}!`);
                }}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold border ${
                  joined ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-white text-emerald-800 border-emerald-200'
                }`}
              >
                {ch} {joined ? '✓' : '+ Gabung'}
              </button>
            );
          })}
        </div>

        {/* Write aspiration form */}
        <form onSubmit={submitPost} className="rounded-2xl bg-white border border-emerald-100 p-4 space-y-2.5 shadow-xs">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">Tulis Aspirasi / Diskusi Publik</h3>
          <p className="text-[11px] text-slate-500">Dilindungi moderasi kata kasar otomatis agar ruang publik tetap sopan.</p>
          <input
            type="text"
            value={composerTitle}
            onChange={(e) => setComposerTitle(e.target.value)}
            placeholder="Judul singkat aspirasi..."
            className="w-full rounded-xl bg-slate-100 px-3 py-2 text-sm focus:outline-none"
          />
          <textarea
            value={composerBody}
            onChange={(e) => setComposerBody(e.target.value)}
            rows={2}
            placeholder="Sampaikan usulan untuk Presiden, Pejabat, atau masyarakat..."
            className="w-full rounded-xl bg-slate-100 px-3 py-2 text-sm focus:outline-none resize-none"
          />
          <div className="flex items-center justify-between gap-2">
            <select value={channel} onChange={(e) => setChannel(e.target.value)} className="rounded-xl bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 text-xs font-bold text-emerald-900">
              <option>Aspirasi Warga</option>
              <option>Forum Presiden &amp; Warga</option>
              <option>Komunitas UMKM</option>
            </select>
            <button type="submit" className="rounded-full bg-emerald-700 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-600">
              Kirim Aspirasi
            </button>
          </div>
        </form>

        {/* Live & Aspiration Posts */}
        {posts.map((post) => {
          const liked = post.likes.includes(meHandle);
          return (
            <article key={post.id} className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3 shadow-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-extrabold text-slate-900">{post.authorName}</span>
                    {post.isLive && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-bold text-white">
                        <Radio className="h-3 w-3 animate-pulse" /> LIVE
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-emerald-700 font-semibold">{post.roleLabel} · {post.channel}</p>
                </div>
                <span className="text-[10px] text-slate-400">{formatShortTime(post.createdAt)}</span>
              </div>
              <h4 className="text-sm font-extrabold text-slate-950">{post.title}</h4>
              <p className="text-xs leading-relaxed text-slate-700">{post.body}</p>
              <div className="flex items-center gap-4 pt-1 border-t border-slate-100 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => onLikePost(post.id)}
                  className={`inline-flex items-center gap-1 ${liked ? 'text-rose-600' : 'text-slate-600'}`}
                >
                  <Heart className={`h-4 w-4 ${liked ? 'fill-rose-600' : ''}`} /> {post.likes.length}
                </button>
                <span className="inline-flex items-center gap-1 text-slate-600">
                  <MessageCircle className="h-4 w-4" /> {post.comments.length}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard?.writeText(`${post.title} — ${post.body}`);
                    onToast('Aspirasi disalin untuk dibagikan!');
                  }}
                  className="inline-flex items-center gap-1 text-slate-600 ml-auto"
                >
                  <Share2 className="h-4 w-4" /> Bagikan
                </button>
              </div>

              {/* Comments */}
              {post.comments.length > 0 && (
                <div className="space-y-1.5 rounded-xl bg-slate-50 p-2.5">
                  {post.comments.map((c) => (
                    <p key={c.id} className="text-xs text-slate-700">
                      <span className="font-extrabold text-emerald-800">{c.authorName}:</span> {c.text}
                    </p>
                  ))}
                </div>
              )}

              <div className="flex gap-2">
                <input
                  type="text"
                  value={commentDrafts[post.id] || ''}
                  onChange={(e) => setCommentDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))}
                  placeholder="Tulis komentar sopan..."
                  className="flex-1 rounded-full bg-slate-100 px-3 py-1.5 text-xs focus:outline-none"
                />
                <button
                  type="button"
                  onClick={async () => {
                    const txt = (commentDrafts[post.id] || '').trim();
                    if (!txt) return;
                    const ok = await onCommentPost(post.id, txt);
                    if (ok) setCommentDrafts((prev) => ({ ...prev, [post.id]: '' }));
                  }}
                  className="rounded-full bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};

/* ── Genvarchet 4: Mention & Username (@teman) ── */
export const Genvarchet4MentionView: React.FC<{
  isOpen: boolean;
  users: DirectoryUser[];
  meHandle: string;
  onClose: () => void;
  onMentionAndChat: (user: DirectoryUser) => void;
  onStartCall: (user: DirectoryUser, type: 'suara' | 'video') => void;
}> = ({ isOpen, users, meHandle, onClose, onMentionAndChat, onStartCall }) => {
  const [q, setQ] = useState('');
  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase().replace(/^@/, '');
    return users
      .filter((u) => u.handle !== meHandle)
      .filter((u) => !query || u.handle.toLowerCase().includes(query) || u.name.toLowerCase().includes(query));
  }, [users, meHandle, q]);

  if (!isOpen) return null;

  return (
    <div role="dialog" aria-modal="true" aria-label="Genvarchet 4 Mention dan Username" className="fixed inset-0 z-[72] flex flex-col bg-white text-slate-900">
      <header className="flex items-center justify-between bg-emerald-700 px-3 py-3 text-white">
        <button type="button" onClick={onClose} className="flex items-center gap-2 text-sm font-extrabold">
          <ArrowLeft className="h-5 w-5" /> <span>Genvarchet 4 · Mention @teman</span>
        </button>
        <AtSign className="h-5 w-5" />
      </header>
      <div className="p-3 border-b border-slate-100">
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Cari @username teman..."
          className="w-full rounded-full bg-slate-100 px-4 py-2.5 text-sm focus:outline-none"
        />
      </div>
      <div className="flex-1 overflow-y-auto px-4 divide-y divide-slate-100">
        {filtered.map((u) => (
          <div key={u.handle} className="flex items-center justify-between gap-3 py-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-extrabold text-white" style={{ backgroundColor: u.avatarColor }}>
                {u.name.slice(0, 1).toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold">{u.handle}</p>
                <p className="truncate text-xs text-slate-500">{u.name} · {formatLastSeen(u.lastSeen, u.online)}</p>
              </div>
            </div>
            <div className="flex gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => { onClose(); onStartCall(u, 'suara'); }}
                aria-label={`Telepon ${u.name}`}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-50 text-emerald-700"
              >
                <Phone className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => { onClose(); onMentionAndChat(u); }}
                className="rounded-full bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white"
              >
                Tag &amp; Chat
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
