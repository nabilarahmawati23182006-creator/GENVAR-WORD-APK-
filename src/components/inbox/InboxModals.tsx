import React, { useMemo, useRef, useState } from 'react';
import {
  Archive,
  ArrowLeft,
  BellOff,
  Camera,
  Check,
  CheckCircle2,
  Eye,
  Fingerprint,
  HelpCircle,
  Image as ImageIcon,
  Lock,
  MessageCircle,
  Phone,
  Pin,
  Search,
  Send,
  Shield,
  SlidersHorizontal,
  Star,
  Trash2,
  UserPlus,
  Users,
  Video,
  X,
} from 'lucide-react';
import { compressImageFile, formatLastSeen, validateSafeMediaUrl } from '../../utils/inboxHelpers';
import type {
  DirectoryUser,
  FriendRequestItem,
  InboxActivityNotif,
  InboxStory,
  InboxThread,
  InboxUserPrefs,
} from '../../types/inbox';

/* ── 1. Fullscreen Story Viewer (with seen mark & direct reply into chat!) ── */
export const StoryViewerModal: React.FC<{
  story: InboxStory | null;
  meHandle: string;
  onClose: () => void;
  onReply: (story: InboxStory, text: string) => Promise<void>;
  onOpenChat: (handle: string) => void;
}> = ({ story, meHandle, onClose, onReply, onOpenChat }) => {
  const [replyText, setReplyText] = useState('');
  const [sending, setSending] = useState(false);
  if (!story) return null;

  const isMine = story.authorHandle === meHandle;
  const safeImg = validateSafeMediaUrl(story.imageUrl);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || sending) return;
    setSending(true);
    await onReply(story, replyText.trim());
    setSending(false);
    setReplyText('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Cerita dari ${story.authorName}`}
      className="fixed inset-0 z-[85] flex flex-col justify-between text-white"
      style={{ backgroundColor: story.bgColor || '#065f46' }}
    >
      {/* Top progress bar & author */}
      <div className="p-4 pt-5 space-y-3 bg-gradient-to-b from-black/45 to-transparent">
        <div className="h-1 w-full overflow-hidden rounded-full bg-white/30">
          <div className="h-full w-full bg-white animate-pulse" />
        </div>
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenChat(story.authorHandle);
            }}
            className="flex items-center gap-2.5 text-left"
          >
            <span
              className="flex h-10 w-10 items-center justify-center rounded-full font-display font-extrabold text-white ring-2 ring-white"
              style={{ backgroundColor: story.avatarColor }}
            >
              {story.authorName.slice(0, 1).toUpperCase()}
            </span>
            <div>
              <p className="text-sm font-extrabold">{story.authorName}</p>
              <p className="flex items-center gap-1 text-[11px] text-white/80">
                <Eye className="h-3 w-3" /> {story.viewedBy.length} ditonton
              </p>
            </div>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup cerita"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-black/30 hover:bg-black/50"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
      </div>

      {/* Main Story Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center gap-4">
        {story.kind === 'image' && safeImg && (
          <img src={safeImg} alt="Foto cerita" className="max-h-[58vh] rounded-3xl object-contain shadow-2xl" />
        )}
        {story.text && (
          <p className="max-w-md font-display text-2xl sm:text-3xl font-extrabold leading-snug drop-shadow">
            {story.text}
          </p>
        )}
      </div>

      {/* Reply Bar */}
      <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))] bg-gradient-to-t from-black/50 to-transparent">
        {isMine ? (
          <div className="rounded-2xl bg-black/35 px-4 py-3 text-center text-xs font-semibold">
            Cerita Anda · Dilihat oleh {Math.max(0, story.viewedBy.length - 1)} teman
          </div>
        ) : (
          <form onSubmit={handleSend} className="mx-auto flex max-w-md items-center gap-2">
            <input
              type="text"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder={`Balas cerita ${story.authorName.split(' ')[0]}...`}
              className="flex-1 rounded-full bg-white/95 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={sending}
              aria-label="Kirim balasan cerita"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-slate-950 font-bold hover:bg-emerald-400"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

/* ── 2. Create Story Composer (Photo from Camera/Gallery + Text) ── */
export const CreateStoryModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (input: { kind: 'text' | 'image'; text: string; imageUrl?: string; bgColor?: string }) => Promise<void>;
  onToast: (msg: string) => void;
}> = ({ isOpen, onClose, onSubmit, onToast }) => {
  const [text, setText] = useState('');
  const [bgColor, setBgColor] = useState('#065f46');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const handleFile = async (file: File) => {
    try {
      const compressed = await compressImageFile(file, 720, 0.72);
      setImageUrl(compressed);
      onToast('Foto cerita dikompres otomatis agar ringan.');
    } catch {
      onToast('Gagal membaca foto.');
    }
  };

  const handlePublish = async () => {
    if (!imageUrl && !text.trim()) {
      onToast('Tulis teks atau pilih foto cerita terlebih dahulu.');
      return;
    }
    setSubmitting(true);
    await onSubmit({
      kind: imageUrl ? 'image' : 'text',
      text: text.trim(),
      imageUrl: imageUrl || undefined,
      bgColor,
    });
    setSubmitting(false);
    setText('');
    setImageUrl(null);
    onClose();
  };

  return (
    <div role="dialog" aria-modal="true" aria-label="Buat Cerita Baru" className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-5 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-extrabold text-slate-950">Buat Cerita / Status Baru</h3>
          <button type="button" onClick={onClose} aria-label="Tutup"><X className="h-5 w-5 text-slate-500" /></button>
        </div>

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

        <div
          className="relative flex min-h-[200px] flex-col items-center justify-center overflow-hidden rounded-2xl p-4 text-white"
          style={{ backgroundColor: bgColor }}
        >
          {imageUrl && (
            <>
              <img src={imageUrl} alt="Pratinjau cerita" className="mb-2 max-h-44 rounded-xl object-contain" />
              <button
                type="button"
                onClick={() => setImageUrl(null)}
                className="absolute right-2 top-2 rounded-full bg-black/50 p-1 text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </>
          )}
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={180}
            rows={imageUrl ? 2 : 4}
            placeholder="Tulis kabar seru hari ini..."
            className="w-full resize-none bg-transparent text-center font-display text-lg font-extrabold text-white placeholder:text-white/60 focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {['#065f46', '#047857', '#0369a1', '#b45309', '#be123c', '#0f172a'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setBgColor(c)}
                aria-label={`Warna ${c}`}
                className={`h-7 w-7 rounded-full border-2 ${bgColor === c ? 'border-slate-900 scale-110' : 'border-white'}`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                fileRef.current?.setAttribute('capture', 'environment');
                fileRef.current?.click();
              }}
              className="flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-bold text-emerald-800"
            >
              <Camera className="h-3.5 w-3.5" /> Kamera
            </button>
            <button
              type="button"
              onClick={() => {
                fileRef.current?.removeAttribute('capture');
                fileRef.current?.click();
              }}
              className="flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-bold text-emerald-800"
            >
              <ImageIcon className="h-3.5 w-3.5" /> Galeri
            </button>
          </div>
        </div>

        <button
          type="button"
          disabled={submitting}
          onClick={() => void handlePublish()}
          className="w-full min-h-[46px] rounded-full bg-emerald-700 text-sm font-extrabold text-white hover:bg-emerald-600"
        >
          {submitting ? 'Membagikan...' : 'Bagikan Cerita Sekarang'}
        </button>
      </div>
    </div>
  );
};

/* ── 3. Tambah Teman & Permintaan Pertemanan Modal ── */
export const FriendsModal: React.FC<{
  isOpen: boolean;
  meHandle: string;
  users: DirectoryUser[];
  friendRequests: FriendRequestItem[];
  onClose: () => void;
  onSendRequest: (toHandle: string) => Promise<boolean>;
  onRespondRequest: (reqId: string, accept: boolean) => Promise<boolean>;
  onStartChat: (handle: string) => void;
  onStartCall: (user: DirectoryUser, type: 'suara' | 'video') => void;
}> = ({ isOpen, meHandle, users, friendRequests, onClose, onSendRequest, onRespondRequest, onStartChat, onStartCall }) => {
  const [tab, setTab] = useState<'cari' | 'masuk' | 'keluar'>('cari');
  const [q, setQ] = useState('');

  const incoming = useMemo(
    () => friendRequests.filter((r) => r.toHandle === meHandle && r.status === 'pending'),
    [friendRequests, meHandle]
  );
  const outgoing = useMemo(
    () => friendRequests.filter((r) => r.fromHandle === meHandle && r.status === 'pending'),
    [friendRequests, meHandle]
  );
  const filteredUsers = useMemo(() => {
    const query = q.trim().toLowerCase();
    return users
      .filter((u) => u.handle !== meHandle)
      .filter((u) => !query || u.name.toLowerCase().includes(query) || u.handle.toLowerCase().includes(query));
  }, [users, meHandle, q]);

  if (!isOpen) return null;

  return (
    <div role="dialog" aria-modal="true" aria-label="Cari dan Tambah Teman" className="fixed inset-0 z-[75] flex flex-col bg-white text-slate-900">
      <header className="flex items-center gap-3 border-b border-emerald-100 px-3 py-3 shrink-0">
        <button type="button" onClick={onClose} aria-label="Kembali" className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-slate-100">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h2 className="font-display text-base font-extrabold">Teman &amp; Kontak GENVAR WORD</h2>
      </header>

      <div className="p-4 space-y-3 border-b border-slate-100 shrink-0">
        <div className="relative">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari nama atau @username teman..."
            className="w-full rounded-full bg-slate-100 pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
          />
        </div>
        <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-emerald-50 p-1">
          {[
            { id: 'cari' as const, label: 'Cari Teman' },
            { id: 'masuk' as const, label: `Masuk (${incoming.length})` },
            { id: 'keluar' as const, label: `Keluar (${outgoing.length})` },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-lg py-2 text-xs font-extrabold ${tab === item.id ? 'bg-emerald-700 text-white' : 'text-emerald-900'}`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3 divide-y divide-slate-100">
        {tab === 'cari' && filteredUsers.map((u) => {
          const alreadySent = outgoing.some((r) => r.toHandle === u.handle);
          return (
            <div key={u.handle} className="flex items-center justify-between gap-3 py-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative shrink-0">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full font-display text-base font-extrabold text-white" style={{ backgroundColor: u.avatarColor }}>
                    {u.name.slice(0, 1).toUpperCase()}
                  </span>
                  {u.online && <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white" />}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-extrabold text-slate-900">{u.name}</p>
                  <p className="truncate text-xs text-slate-500">{u.handle} · {formatLastSeen(u.lastSeen, u.online)}</p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onStartChat(u.handle);
                  }}
                  aria-label={`Chat ${u.name}`}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                >
                  <MessageCircle className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onStartCall(u, 'suara');
                  }}
                  aria-label={`Telepon ${u.name}`}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                >
                  <Phone className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onStartCall(u, 'video');
                  }}
                  aria-label={`Video call ${u.name}`}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                >
                  <Video className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={alreadySent}
                  onClick={() => void onSendRequest(u.handle)}
                  className={`rounded-full px-3 py-1.5 text-[11px] font-extrabold ${
                    alreadySent ? 'bg-slate-100 text-slate-500' : 'bg-emerald-700 text-white hover:bg-emerald-600'
                  }`}
                >
                  {alreadySent ? 'Diminta' : '+ Tambah'}
                </button>
              </div>
            </div>
          );
        })}

        {tab === 'masuk' && (
          incoming.length === 0 ? (
            <p className="py-16 text-center text-sm text-slate-500">Belum ada permintaan pertemanan masuk.</p>
          ) : (
            incoming.map((r) => (
              <div key={r.id} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <p className="text-sm font-extrabold">{r.fromHandle}</p>
                  <p className="text-xs text-slate-500">Ingin berteman dengan Anda</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => void onRespondRequest(r.id, false)}
                    className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700"
                  >
                    Tolak
                  </button>
                  <button
                    type="button"
                    onClick={() => void onRespondRequest(r.id, true)}
                    className="rounded-full bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    Terima
                  </button>
                </div>
              </div>
            ))
          )
        )}

        {tab === 'keluar' && (
          outgoing.length === 0 ? (
            <p className="py-16 text-center text-sm text-slate-500">Belum ada permintaan terkirim.</p>
          ) : (
            outgoing.map((r) => (
              <div key={r.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-extrabold">{r.toHandle}</p>
                  <p className="text-xs text-amber-600 font-semibold">Menunggu konfirmasi</p>
                </div>
              </div>
            ))
          )
        )}
      </div>
    </div>
  );
};

/* ── 4. Create Group & Group Info Modal ── */
export const GroupManagerModal: React.FC<{
  mode: 'create' | 'info' | null;
  thread?: InboxThread | null;
  meHandle: string;
  users: DirectoryUser[];
  onClose: () => void;
  onCreateGroup: (input: { name: string; description?: string; memberHandles: string[] }) => Promise<void>;
  onGroupAction: (
    threadId: string,
    action: { type: 'add_member' | 'remove_member' | 'toggle_admin' | 'rename' | 'leave'; targetHandle?: string; name?: string }
  ) => Promise<void>;
  onStartGroupCall: (thread: InboxThread) => void;
}> = ({ mode, thread, meHandle, users, onClose, onCreateGroup, onGroupAction, onStartGroupCall }) => {
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [addingHandle, setAddingHandle] = useState('');

  if (!mode) return null;

  const isAdmin = Boolean(thread?.admins.includes(meHandle));

  const handleCreate = async () => {
    if (!name.trim()) return;
    await onCreateGroup({ name: name.trim(), description: desc.trim(), memberHandles: selected });
    setName('');
    setDesc('');
    setSelected([]);
    onClose();
  };

  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-[78] flex items-end sm:items-center justify-center bg-black/55 sm:p-4">
      <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white p-5 max-h-[85vh] overflow-y-auto space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-extrabold">
            {mode === 'create' ? 'Buat Grup Baru' : thread?.name || 'Info Grup'}
          </h3>
          <button type="button" onClick={onClose} aria-label="Tutup"><X className="h-5 w-5" /></button>
        </div>

        {mode === 'create' ? (
          <>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nama grup (mis. Keluarga Besar / Tim Proyek)"
              className="w-full rounded-xl bg-slate-100 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
            />
            <input
              type="text"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="Deskripsi singkat grup (opsional)"
              className="w-full rounded-xl bg-slate-100 px-4 py-2.5 text-sm focus:outline-none"
            />
            <div className="space-y-1.5">
              <p className="text-xs font-bold text-slate-600">Pilih anggota ({selected.length} dipilih)</p>
              <div className="max-h-52 overflow-y-auto divide-y divide-slate-100 rounded-2xl border border-slate-100 px-2">
                {users.filter((u) => u.handle !== meHandle).map((u) => {
                  const checked = selected.includes(u.handle);
                  return (
                    <button
                      key={u.handle}
                      type="button"
                      onClick={() =>
                        setSelected((prev) =>
                          prev.includes(u.handle) ? prev.filter((h) => h !== u.handle) : [...prev, u.handle]
                        )
                      }
                      className="flex w-full items-center justify-between py-2.5 px-2 text-left"
                    >
                      <span className="text-sm font-bold">{u.name} <span className="text-xs font-normal text-slate-400">{u.handle}</span></span>
                      <span className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${checked ? 'border-emerald-700 bg-emerald-700 text-white' : 'border-slate-300'}`}>
                        {checked && <Check className="h-3 w-3" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
            <button
              type="button"
              onClick={() => void handleCreate()}
              className="w-full min-h-[46px] rounded-full bg-emerald-700 text-sm font-extrabold text-white hover:bg-emerald-600"
            >
              Buat Grup Sekarang
            </button>
          </>
        ) : thread ? (
          <>
            <p className="text-xs text-slate-600">{thread.description || 'Grup diskusi GENVAR WORD'}</p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onStartGroupCall(thread);
              }}
              className="flex w-full items-center justify-center gap-2 min-h-[44px] rounded-full bg-emerald-700 text-xs font-extrabold text-white hover:bg-emerald-600"
            >
              <Video className="h-4 w-4" /> Mulai Video Call Grup (4+ Peserta)
            </button>

            <div className="space-y-2">
              <p className="text-xs font-extrabold text-slate-800">Anggota ({thread.participants.length})</p>
              <div className="divide-y divide-slate-100 rounded-2xl border border-slate-100 px-3">
                {thread.participants.map((h) => {
                  const u = users.find((x) => x.handle === h);
                  const memberIsAdmin = thread.admins.includes(h);
                  return (
                    <div key={h} className="flex items-center justify-between gap-2 py-2.5">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold">{u?.name || h}</p>
                        <p className="text-[11px] text-slate-500">
                          {h} {memberIsAdmin && <span className="font-bold text-emerald-700">· Admin</span>}
                        </p>
                      </div>
                      {isAdmin && h !== meHandle && (
                        <div className="flex gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => void onGroupAction(thread.id, { type: 'toggle_admin', targetHandle: h })}
                            className="rounded-lg bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-800"
                          >
                            {memberIsAdmin ? 'Cabut Admin' : 'Jadikan Admin'}
                          </button>
                          <button
                            type="button"
                            onClick={() => void onGroupAction(thread.id, { type: 'remove_member', targetHandle: h })}
                            className="rounded-lg bg-rose-50 px-2 py-1 text-[10px] font-bold text-rose-600"
                          >
                            Keluarkan
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-2">
              <select
                value={addingHandle}
                onChange={(e) => setAddingHandle(e.target.value)}
                className="flex-1 rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold"
              >
                <option value="">+ Tambah anggota baru...</option>
                {users.filter((u) => !thread.participants.includes(u.handle)).map((u) => (
                  <option key={u.handle} value={u.handle}>{u.name} ({u.handle})</option>
                ))}
              </select>
              <button
                type="button"
                disabled={!addingHandle}
                onClick={() => {
                  void onGroupAction(thread.id, { type: 'add_member', targetHandle: addingHandle });
                  setAddingHandle('');
                }}
                className="rounded-xl bg-emerald-700 px-3 py-2 text-xs font-bold text-white disabled:opacity-40"
              >
                Tambah
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                void onGroupAction(thread.id, { type: 'leave' });
                onClose();
              }}
              className="w-full min-h-[42px] rounded-full border border-rose-200 bg-rose-50 text-xs font-extrabold text-rose-600"
            >
              Keluar dari Grup
            </button>
          </>
        ) : null}
      </div>
    </div>
  );
};

/* ── 5. Followers & Activity Modal ── */
export const FollowersModal: React.FC<{
  isOpen: boolean;
  users: DirectoryUser[];
  followingHandles: string[];
  activities: InboxActivityNotif[];
  onClose: () => void;
  onToggleFollow: (handle: string) => void;
  onOpenChat: (handle: string) => void;
  onOpenProfile: (user: DirectoryUser) => void;
}> = ({ isOpen, users, followingHandles, activities, onClose, onToggleFollow, onOpenChat, onOpenProfile }) => {
  if (!isOpen) return null;
  const followers = activities.filter((a) => a.kind === 'follow');

  return (
    <div role="dialog" aria-modal="true" aria-label="Pengikut Baru" className="fixed inset-0 z-[75] flex flex-col bg-white text-slate-900">
      <header className="flex items-center gap-3 border-b border-slate-100 px-3 py-3">
        <button type="button" onClick={onClose} aria-label="Kembali" className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-slate-100"><ArrowLeft className="h-5 w-5" /></button>
        <h2 className="font-display text-base font-extrabold">Pengikut Baru</h2>
      </header>
      <div className="flex-1 overflow-y-auto px-4 divide-y divide-slate-100">
        {followers.length === 0 ? (
          <p className="py-16 text-center text-sm text-slate-500">Belum ada pengikut baru saat ini.</p>
        ) : (
          followers.map((f) => {
            const isFollowing = followingHandles.includes(f.actorHandle);
            const u = users.find((x) => x.handle === f.actorHandle) || {
              handle: f.actorHandle,
              name: f.actorName,
              bio: 'Pengguna GENVAR WORD',
              location: 'Indonesia',
              avatarColor: f.actorColor,
              online: true,
              lastSeen: Date.now(),
            };
            return (
              <div key={f.id} className="flex items-center justify-between gap-3 py-3">
                <button type="button" onClick={() => onOpenProfile(u)} className="flex items-center gap-3 min-w-0 text-left">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full font-display font-extrabold text-white" style={{ backgroundColor: f.actorColor }}>
                    {f.actorName.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold">{f.actorName}</p>
                    <p className="text-xs text-slate-500">{f.actorHandle} · {f.timeLabel}</p>
                  </div>
                </button>
                <div className="flex gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleFollow(f.actorHandle)}
                    className={`rounded-full px-3 py-1.5 text-xs font-bold ${isFollowing ? 'bg-slate-100 text-slate-700' : 'bg-emerald-700 text-white'}`}
                  >
                    {isFollowing ? 'Mengikuti' : 'Ikuti Balik'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenChat(f.actorHandle);
                    }}
                    className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-bold text-emerald-800"
                  >
                    Chat
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

/* ── 6. Locked Chat PIN / Biometric Sheet ── */
export const LockedChatsModal: React.FC<{
  isOpen: boolean;
  hasPin: boolean;
  lockedThreads: InboxThread[];
  onClose: () => void;
  onSetPin: (pin: string) => Promise<boolean>;
  onVerifyPin: (pin: string) => Promise<boolean>;
  onUnlockThread: (threadId: string) => Promise<boolean>;
  onOpenThread: (threadId: string) => void;
  onToast: (msg: string) => void;
}> = ({ isOpen, hasPin, lockedThreads, onClose, onSetPin, onVerifyPin, onUnlockThread, onOpenThread, onToast }) => {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!isOpen) return null;

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{4,6}$/.test(pinInput)) {
      setPinError('Masukkan PIN 4 sampai 6 angka.');
      return;
    }
    setBusy(true);
    setPinError('');
    if (!hasPin) {
      const ok = await onSetPin(pinInput);
      if (ok) {
        setUnlocked(true);
        setPinInput('');
        onToast('PIN Chat Terkunci berhasil dibuat & disimpan aman di server.');
      }
    } else {
      const ok = await onVerifyPin(pinInput);
      if (ok) {
        setUnlocked(true);
        setPinInput('');
      } else {
        setPinError('PIN salah. Silakan coba lagi.');
      }
    }
    setBusy(false);
  };

  const handleBiometric = async () => {
    if (!window.PublicKeyCredential) {
      onToast('Sensor sidik jari browser tidak tersedia di perangkat ini. Gunakan PIN 4–6 angka.');
      return;
    }
    if (!hasPin) {
      onToast('Buat PIN 4–6 angka terlebih dahulu sebagai pengaman utama.');
      return;
    }
    onToast('Verifikasi sidik jari perangkat tidak dikonfigurasi di domain ini. Gunakan PIN untuk membuka.');
  };

  return (
    <div role="dialog" aria-modal="true" aria-label="Chat Terkunci" className="fixed inset-0 z-[78] flex flex-col justify-end bg-black/60">
      <button type="button" className="flex-1 w-full" aria-label="Tutup" onClick={onClose} />
      <div className="mx-auto w-full max-w-md rounded-t-3xl bg-white p-6 pb-8 space-y-4 shadow-2xl">
        {unlocked ? (
          <>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-emerald-700">
                <CheckCircle2 className="h-5 w-5" />
                <h3 className="font-display text-base font-extrabold text-slate-950">Chat Terkunci Terbuka</h3>
              </div>
              <button type="button" onClick={onClose}><X className="h-5 w-5" /></button>
            </div>
            {lockedThreads.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                Belum ada chat terkunci. Buka ruang chat mana saja lalu pilih menu titik tiga &rarr; Kunci Chat.
              </p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {lockedThreads.map((th) => (
                  <div key={th.id} className="flex items-center justify-between gap-2 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-3">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenThread(th.id);
                      }}
                      className="flex items-center gap-3 min-w-0 text-left"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold text-white" style={{ backgroundColor: th.avatarColor }}>
                        {th.name.slice(0, 1).toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold">{th.name}</p>
                        <p className="truncate text-xs text-slate-500">{th.lastMessage?.text || th.handleOrLabel}</p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => void onUnlockThread(th.id)}
                      className="shrink-0 rounded-full bg-white border border-emerald-200 px-2.5 py-1 text-[10px] font-bold text-emerald-800"
                    >
                      Buka Kunci
                    </button>
                  </div>
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={() => {
                setUnlocked(false);
                onClose();
                onToast('Chat Terkunci kembali diamankan.');
              }}
              className="w-full min-h-[42px] rounded-full border border-slate-200 text-xs font-extrabold text-slate-700"
            >
              Kunci Kembali
            </button>
          </>
        ) : (
          <form onSubmit={handlePinSubmit} className="flex flex-col items-center text-center space-y-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <Lock className="h-7 w-7" />
            </span>
            <div>
              <h3 className="font-display text-lg font-extrabold text-slate-950">
                {hasPin ? 'Masukkan PIN Chat Terkunci' : 'Buat PIN Chat Terkunci'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {hasPin ? 'PIN diverifikasi aman oleh server.' : 'Buat 4–6 angka untuk melindungi chat rahasia Anda.'}
              </p>
            </div>
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
              placeholder="••••"
              className="w-44 rounded-2xl bg-slate-100 px-4 py-3 text-center font-mono text-2xl tracking-[0.4em] focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            {pinError && <p className="text-xs font-bold text-rose-600">{pinError}</p>}
            <button
              type="submit"
              disabled={busy}
              className="w-full min-h-[46px] rounded-full bg-emerald-700 text-sm font-extrabold text-white hover:bg-emerald-600"
            >
              {busy ? 'Memeriksa...' : hasPin ? 'Buka Chat Terkunci' : 'Simpan PIN & Buka'}
            </button>
            <button
              type="button"
              onClick={() => void handleBiometric()}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700"
            >
              <Fingerprint className="h-4 w-4" /> Gunakan Sidik Jari Perangkat
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

/* ── 7. Long-Press Friend / Profile Preview Sheet ── */
export const ProfileActionSheet: React.FC<{
  user: DirectoryUser | null;
  isBlocked: boolean;
  onClose: () => void;
  onChat: (handle: string) => void;
  onVoiceCall: (user: DirectoryUser) => void;
  onVideoCall: (user: DirectoryUser) => void;
  onToggleBlock: (handle: string) => void;
}> = ({ user, isBlocked, onClose, onChat, onVoiceCall, onVideoCall, onToggleBlock }) => {
  if (!user) return null;
  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-[80] flex flex-col justify-end bg-black/55">
      <button type="button" className="flex-1 w-full" aria-label="Tutup profil" onClick={onClose} />
      <div className="mx-auto w-full max-w-md rounded-t-3xl bg-white p-6 pb-8 space-y-4 shadow-2xl text-center">
        <div className="relative mx-auto w-fit">
          <span className="flex h-20 w-20 items-center justify-center rounded-full font-display text-3xl font-extrabold text-white" style={{ backgroundColor: user.avatarColor }}>
            {user.name.slice(0, 1).toUpperCase()}
          </span>
          {user.online && <span className="absolute bottom-1 right-1 h-4 w-4 rounded-full bg-emerald-500 ring-2 ring-white" />}
        </div>
        <div>
          <h3 className="font-display text-lg font-extrabold">{user.name}</h3>
          <p className="text-xs font-semibold text-emerald-700">{user.handle} · {formatLastSeen(user.lastSeen, user.online)}</p>
          <p className="mt-1 text-xs text-slate-500">{user.bio}</p>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onChat(user.handle);
            }}
            className="flex flex-col items-center gap-1.5 rounded-2xl bg-emerald-700 py-3 text-xs font-bold text-white"
          >
            <MessageCircle className="h-5 w-5" /> Chat
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onVoiceCall(user);
            }}
            className="flex flex-col items-center gap-1.5 rounded-2xl bg-emerald-50 border border-emerald-200 py-3 text-xs font-bold text-emerald-800"
          >
            <Phone className="h-5 w-5" /> Telepon
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onVideoCall(user);
            }}
            className="flex flex-col items-center gap-1.5 rounded-2xl bg-emerald-50 border border-emerald-200 py-3 text-xs font-bold text-emerald-800"
          >
            <Video className="h-5 w-5" /> Video Call
          </button>
        </div>
        <button
          type="button"
          onClick={() => onToggleBlock(user.handle)}
          className="w-full min-h-[42px] rounded-full border border-rose-200 text-xs font-bold text-rose-600 hover:bg-rose-50"
        >
          {isBlocked ? 'Buka Blokir Akun Ini' : 'Blokir Akun'}
        </button>
      </div>
    </div>
  );
};

/* ── 8. Menu Titik Tiga (`...`) Panel (Grup, Bintang, Pengaturan, Privasi, Blokir, Bantuan) ── */
export const MoreMenuModal: React.FC<{
  isOpen: boolean;
  prefs: InboxUserPrefs | null;
  starredMessages: { threadId: string; threadName: string; text: string; senderName: string; timestamp: string }[];
  users: DirectoryUser[];
  onClose: () => void;
  onOpenCreateGroup: () => void;
  onOpenPrivacyStatus: () => void;
  onUpdatePrefs: (patch: Partial<Pick<InboxUserPrefs, 'soundEnabled' | 'readReceipts' | 'dataSaver'>>) => void;
  onToggleBlock: (handle: string) => void;
  onJumpThread: (threadId: string) => void;
}> = ({ isOpen, prefs, starredMessages, users, onClose, onOpenCreateGroup, onOpenPrivacyStatus, onUpdatePrefs, onToggleBlock, onJumpThread }) => {
  const [sub, setSub] = useState<'menu' | 'bintang' | 'pengaturan' | 'blokir' | 'bantuan'>('menu');

  if (!isOpen) return null;

  return (
    <div role="dialog" aria-modal="true" aria-label="Menu Kotak Masuk" className="fixed inset-0 z-[78] flex flex-col justify-end bg-black/55">
      <button type="button" className="flex-1 w-full" aria-label="Tutup menu" onClick={() => { setSub('menu'); onClose(); }} />
      <div className="mx-auto w-full max-w-md rounded-t-3xl bg-white p-5 pb-8 max-h-[82vh] overflow-y-auto space-y-3 shadow-2xl">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            {sub !== 'menu' && (
              <button type="button" onClick={() => setSub('menu')} className="p-1"><ArrowLeft className="h-4 w-4" /></button>
            )}
            <h3 className="font-display text-base font-extrabold">
              {sub === 'menu' ? 'Menu Kotak Masuk' : sub === 'bintang' ? 'Pesan Berbintang' : sub === 'pengaturan' ? 'Pengaturan Chat' : sub === 'blokir' ? 'Akun Diblokir' : 'Bantuan Kotak Masuk'}
            </h3>
          </div>
          <button type="button" onClick={() => { setSub('menu'); onClose(); }}><X className="h-5 w-5" /></button>
        </div>

        {sub === 'menu' && (
          <div className="divide-y divide-slate-100">
            <button type="button" onClick={() => { onClose(); onOpenCreateGroup(); }} className="flex w-full items-center gap-3 py-3 text-left font-bold text-sm hover:bg-emerald-50 rounded-xl px-2">
              <Users className="h-5 w-5 text-emerald-700" /> Buat Grup Baru
            </button>
            <button type="button" onClick={() => setSub('bintang')} className="flex w-full items-center justify-between py-3 text-left font-bold text-sm hover:bg-emerald-50 rounded-xl px-2">
              <span className="flex items-center gap-3"><Star className="h-5 w-5 text-amber-500" /> Pesan Berbintang</span>
              <span className="text-xs text-slate-400">{starredMessages.length}</span>
            </button>
            <button type="button" onClick={() => setSub('pengaturan')} className="flex w-full items-center gap-3 py-3 text-left font-bold text-sm hover:bg-emerald-50 rounded-xl px-2">
              <SlidersHorizontal className="h-5 w-5 text-emerald-700" /> Pengaturan Chat
            </button>
            <button type="button" onClick={() => { onClose(); onOpenPrivacyStatus(); }} className="flex w-full items-center gap-3 py-3 text-left font-bold text-sm hover:bg-emerald-50 rounded-xl px-2">
              <Shield className="h-5 w-5 text-emerald-700" /> Privasi &amp; Status Aktif
            </button>
            <button type="button" onClick={() => setSub('blokir')} className="flex w-full items-center justify-between py-3 text-left font-bold text-sm hover:bg-emerald-50 rounded-xl px-2">
              <span className="flex items-center gap-3"><UserPlus className="h-5 w-5 text-rose-500" /> Blokir Akun</span>
              <span className="text-xs text-slate-400">{prefs?.blockedHandles.length || 0}</span>
            </button>
            <button type="button" onClick={() => setSub('bantuan')} className="flex w-full items-center gap-3 py-3 text-left font-bold text-sm hover:bg-emerald-50 rounded-xl px-2">
              <HelpCircle className="h-5 w-5 text-sky-600" /> Bantuan &amp; Tips Hemat Kuota
            </button>
          </div>
        )}

        {sub === 'bintang' && (
          starredMessages.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500">Belum ada pesan berbintang. Ketuk pesan di ruang chat lalu pilih Bintang.</p>
          ) : (
            <div className="space-y-2">
              {starredMessages.map((sm, idx) => (
                <button
                  key={`${sm.threadId}-${idx}`}
                  type="button"
                  onClick={() => { onClose(); onJumpThread(sm.threadId); }}
                  className="w-full rounded-2xl border border-amber-100 bg-amber-50/60 p-3 text-left"
                >
                  <p className="text-[11px] font-bold text-emerald-800">{sm.threadName} · {sm.senderName}</p>
                  <p className="text-xs text-slate-800 mt-0.5">{sm.text}</p>
                </button>
              ))}
            </div>
          )
        )}

        {sub === 'pengaturan' && (
          <div className="space-y-3">
            {[
              { key: 'soundEnabled' as const, label: 'Suara Notifikasi & Dering', val: prefs?.soundEnabled ?? true },
              { key: 'readReceipts' as const, label: 'Centang Biru Dibaca', val: prefs?.readReceipts ?? true },
              { key: 'dataSaver' as const, label: 'Hemat Kuota Redmi A5 (Kompres Foto)', val: prefs?.dataSaver ?? true },
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => onUpdatePrefs({ [item.key]: !item.val })}
                className="flex w-full items-center justify-between rounded-2xl border border-slate-100 p-3"
              >
                <span className="text-sm font-bold text-slate-800">{item.label}</span>
                <span className={`rounded-full px-3 py-1 text-[11px] font-extrabold ${item.val ? 'bg-emerald-700 text-white' : 'bg-slate-200 text-slate-600'}`}>
                  {item.val ? 'Aktif' : 'Mati'}
                </span>
              </button>
            ))}
          </div>
        )}

        {sub === 'blokir' && (
          (prefs?.blockedHandles.length || 0) === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500">Tidak ada akun yang diblokir.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {prefs!.blockedHandles.map((h) => {
                const u = users.find((x) => x.handle === h);
                return (
                  <div key={h} className="flex items-center justify-between py-2.5">
                    <span className="text-sm font-bold">{u?.name || h}</span>
                    <button
                      type="button"
                      onClick={() => onToggleBlock(h)}
                      className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-800"
                    >
                      Buka Blokir
                    </button>
                  </div>
                );
              })}
            </div>
          )
        )}

        {sub === 'bantuan' && (
          <div className="space-y-2 text-xs leading-relaxed text-slate-700">
            <p><strong>Realtime Server:</strong> Pesan tersimpan di server GENVAR WORD sehingga tetap ada saat aplikasi ditutup dan dibuka kembali.</p>
            <p><strong>Telepon &amp; Video Call:</strong> Memakai WebRTC dengan sinyal server. Pastikan izin kamera &amp; mikrofon browser aktif.</p>
            <p><strong>Hemat Kuota Redmi A5:</strong> Foto yang Anda kirim otomatis dikompres sebelum diunggah agar cepat &amp; ringan.</p>
            <p><strong>Kelola Chat:</strong> Geser kiri atau tekan lama baris obrolan untuk Arsip, Bisukan, Sematkan, Kunci, atau Hapus.</p>
          </div>
        )}
      </div>
    </div>
  );
};

/* ── 9. Thread Swipe / Long-Press Quick Action Sheet ── */
export const ThreadActionsSheet: React.FC<{
  thread: InboxThread | null;
  meHandle: string;
  onClose: () => void;
  onToggleFlag: (threadId: string, flag: 'pin' | 'mute' | 'archive' | 'lock') => Promise<void>;
  onDelete: (threadId: string) => void;
}> = ({ thread, meHandle, onClose, onToggleFlag, onDelete }) => {
  if (!thread) return null;
  const isPinned = Boolean(thread.pinnedBy?.includes(meHandle));
  const isMuted = Boolean(thread.mutedBy?.includes(meHandle));
  const isArchived = Boolean(thread.archivedBy?.includes(meHandle));
  const isLocked = Boolean(thread.lockedBy?.includes(meHandle));

  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-[80] flex flex-col justify-end bg-black/55">
      <button type="button" className="flex-1 w-full" aria-label="Tutup aksi" onClick={onClose} />
      <div className="mx-auto w-full max-w-md rounded-t-3xl bg-white p-5 pb-8 space-y-2 shadow-2xl">
        <h3 className="font-display text-sm font-extrabold text-slate-900 pb-2 border-b border-slate-100">{thread.name}</h3>
        <button type="button" onClick={() => { void onToggleFlag(thread.id, 'pin'); onClose(); }} className="flex w-full items-center gap-3 py-2.5 px-2 text-sm font-bold hover:bg-emerald-50 rounded-xl">
          <Pin className="h-4 w-4 text-emerald-700" /> {isPinned ? 'Lepas Sematkan' : 'Sematkan'}
        </button>
        <button type="button" onClick={() => { void onToggleFlag(thread.id, 'mute'); onClose(); }} className="flex w-full items-center gap-3 py-2.5 px-2 text-sm font-bold hover:bg-emerald-50 rounded-xl">
          <BellOff className="h-4 w-4 text-emerald-700" /> {isMuted ? 'Bunyikan' : 'Bisukan'}
        </button>
        <button type="button" onClick={() => { void onToggleFlag(thread.id, 'archive'); onClose(); }} className="flex w-full items-center gap-3 py-2.5 px-2 text-sm font-bold hover:bg-emerald-50 rounded-xl">
          <Archive className="h-4 w-4 text-emerald-700" /> {isArchived ? 'Keluarkan dari Arsip' : 'Arsipkan'}
        </button>
        <button type="button" onClick={() => { void onToggleFlag(thread.id, 'lock'); onClose(); }} className="flex w-full items-center gap-3 py-2.5 px-2 text-sm font-bold hover:bg-emerald-50 rounded-xl">
          <Lock className="h-4 w-4 text-emerald-700" /> {isLocked ? 'Buka Kunci Chat' : 'Kunci Chat'}
        </button>
        <button type="button" onClick={() => { onDelete(thread.id); onClose(); }} className="flex w-full items-center gap-3 py-2.5 px-2 text-sm font-bold text-rose-600 hover:bg-rose-50 rounded-xl">
          <Trash2 className="h-4 w-4" /> Hapus Chat
        </button>
      </div>
    </div>
  );
};
