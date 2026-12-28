import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronRight,
  Clock,
  Copy,
  Download,
  Flag,
  ImagePlus,
  LayoutGrid,
  Link2,
  Mail,
  MessageSquare,
  MoreHorizontal,
  PlusSquare,
  Repeat2,
  Scissors,
  Search,
  Send,
  Share2,
  Smile,
  Smartphone,
  Sparkles,
  ThumbsDown,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';
import type { ChatThread, FeedPost } from '../types';

interface ShareSheetModalProps {
  post: FeedPost | null;
  contacts: ChatThread[];
  onClose: () => void;
  onAddToStory: () => void;
  onSendToContacts: (contactIds: string[], post: FeedPost) => void;
  onOpenToast: (msg: string) => void;
}

/**
 * PDF 2 Refs 2 & 3:
 * - Bottom sheet "Kirim ke" with quick contact avatars + Undang teman,
 *   Social row (Posting ulang, Salin Tautan, WhatsApp, Status, Facebook, SMS, Email, Lainnya),
 *   Bottom tools (Laporkan, Tidak tertarik, Unduh, Tambahkan ke Story, Duet, Stitch, Buat grup, Atur sebagai wallpaper, Buat stiker, Bagikan sebagai GIF),
 *   Dismissible playback speed hint bar.
 * - Full-screen "Kirim ke" Contact Search Modal triggered by Search icon.
 */
export const ShareSheetModal: React.FC<ShareSheetModalProps> = ({
  post,
  contacts,
  onClose,
  onAddToStory,
  onSendToContacts,
  onOpenToast,
}) => {
  const [contactSearchOpen, setContactSearchOpen] = useState(false);
  const [contactQ, setContactQ] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [showHint, setShowHint] = useState(true);

  const groupedContacts = useMemo(() => {
    const q = contactQ.trim().toLowerCase();
    const list = contacts
      .filter((c) => !q || c.name.toLowerCase().includes(q) || c.handleOrPhone.toLowerCase().includes(q))
      .sort((a, b) => a.name.localeCompare(b.name));
    const map = new Map<string, ChatThread[]>();
    for (const c of list) {
      const letter = c.name.slice(0, 1).toUpperCase();
      if (!map.has(letter)) map.set(letter, []);
      map.get(letter)!.push(c);
    }
    return Array.from(map.entries());
  }, [contacts, contactQ]);

  if (!post) return null;

  const toggleSelect = (id: string) => {
    soundEngine.playClick();
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const socialItems = [
    { id: 'repost', label: 'Posting ulang', icon: Repeat2, bg: 'bg-amber-400', fg: 'text-slate-950' },
    { id: 'copy', label: 'Salin Tautan', icon: Link2, bg: 'bg-sky-500', fg: 'text-white' },
    { id: 'wa', label: 'WhatsApp', icon: MessageSquare, bg: 'bg-emerald-500', fg: 'text-white' },
    { id: 'status', label: 'Status', icon: Sparkles, bg: 'bg-emerald-600', fg: 'text-white' },
    { id: 'fb', label: 'Facebook', icon: Share2, bg: 'bg-blue-600', fg: 'text-white' },
    { id: 'sms', label: 'SMS', icon: Smartphone, bg: 'bg-green-500', fg: 'text-white' },
    { id: 'email', label: 'Email', icon: Mail, bg: 'bg-sky-600', fg: 'text-white' },
    { id: 'more', label: 'Lainnya', icon: MoreHorizontal, bg: 'bg-slate-200', fg: 'text-slate-700' },
  ];

  const toolItems = [
    { id: 'report', label: 'Laporkan', icon: Flag },
    { id: 'not-interested', label: 'Tidak tertarik', icon: ThumbsDown },
    { id: 'download', label: 'Unduh', icon: Download },
    { id: 'story', label: 'Tambahkan ke Story', icon: PlusSquare },
    { id: 'duet', label: 'Duet', icon: LayoutGrid },
    { id: 'stitch', label: 'Stitch', icon: Scissors },
    { id: 'group', label: 'Buat grup', icon: Users },
    { id: 'wallpaper', label: 'Atur sebagai wallpaper', icon: ImagePlus },
    { id: 'sticker', label: 'Buat stiker', icon: Smile },
    { id: 'gif', label: 'Bagikan sebagai GIF', icon: Copy },
  ];

  // Ref 3: Full-screen Contact Search Modal
  if (contactSearchOpen) {
    return (
      <div
        className="fixed inset-0 z-[60] flex flex-col bg-white text-slate-900"
        role="dialog"
        aria-modal="true"
        aria-label="Cari Kontak Kirim ke"
      >
        <header className="relative flex items-center justify-center border-b border-slate-100 px-4 py-3.5 shrink-0">
          <h2 className="font-display text-base font-extrabold text-slate-950">Kirim ke</h2>
          <button
            type="button"
            onClick={() => setContactSearchOpen(false)}
            aria-label="Tutup pencarian kontak"
            className="absolute right-3.5 flex h-9 w-9 items-center justify-center rounded-full hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="px-4 py-3 space-y-3 shrink-0">
          <div className="flex items-center gap-2 rounded-xl bg-slate-100 px-3.5 py-2.5">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={contactQ}
              onChange={(e) => setContactQ(e.target.value)}
              placeholder="Cari"
              className="flex-1 bg-transparent text-xs focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => onOpenToast('Membuka rekomendasi teman dari kontak.')}
            className="flex w-full items-center justify-between py-2 text-left hover:bg-slate-50 rounded-xl px-1"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-500 text-white">
                <UserPlus className="h-5 w-5" />
              </span>
              <span className="text-sm font-bold text-slate-900">Temukan teman</span>
            </div>
            <ChevronRight className="h-4 w-4 text-slate-400" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 pb-24">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Mengikuti
          </p>
          {groupedContacts.map(([letter, list]) => (
            <div key={letter} className="mb-3">
              <p className="mb-1 text-xs font-extrabold text-slate-400">{letter}</p>
              <div className="space-y-1">
                {list.map((c) => {
                  const selected = selectedIds.has(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => toggleSelect(c.id)}
                      className="flex w-full items-center justify-between gap-3 rounded-xl px-1 py-2 text-left hover:bg-slate-50"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="relative shrink-0">
                          <span
                            className="flex h-11 w-11 items-center justify-center rounded-full font-display text-sm font-extrabold text-white"
                            style={{ backgroundColor: c.accentColor }}
                          >
                            {c.name.slice(0, 1).toUpperCase()}
                          </span>
                          {c.online && (
                            <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-slate-900">{c.name}</p>
                          <p className="truncate text-xs text-slate-500">{c.handleOrPhone}</p>
                        </div>
                      </div>
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition ${
                          selected
                            ? 'border-rose-600 bg-rose-600 text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {selected && <Check className="h-3 w-3 stroke-[3]" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {selectedIds.size > 0 && (
          <div className="fixed inset-x-0 bottom-0 border-t border-slate-200 bg-white p-4">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onSendToContacts(Array.from(selectedIds), post);
                setContactSearchOpen(false);
                onClose();
              }}
              className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full bg-rose-600 text-sm font-extrabold text-white hover:bg-rose-500"
            >
              <Send className="h-4 w-4" />
              <span>Kirim ke {selectedIds.size} kontak</span>
            </button>
          </div>
        )}
      </div>
    );
  }

  // Ref 2: Bottom Sheet 'Kirim ke'
  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-end bg-black/55 gw-feed-sheet-fade"
      role="dialog"
      aria-modal="true"
      aria-label="Bagikan Kirim ke"
    >
      <button
        type="button"
        aria-label="Tutup lembar bagikan"
        className="flex-1 w-full"
        onClick={onClose}
      />

      <div className="mx-auto w-full max-w-xl rounded-t-3xl bg-white text-slate-900 shadow-2xl pb-6 pt-3 gw-feed-sheet-up">
        {/* Header */}
        <div className="relative flex items-center justify-center px-4 pb-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setContactSearchOpen(true);
            }}
            aria-label="Cari kontak untuk mengirim"
            className="absolute left-3.5 flex h-8 w-8 items-center justify-center rounded-full text-slate-700 hover:bg-slate-100"
          >
            <Search className="h-4.5 w-4.5 h-[18px] w-[18px]" />
          </button>
          <h3 className="font-display text-sm font-extrabold text-slate-950">Kirim ke</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup bagikan"
            className="absolute right-3.5 flex h-8 w-8 items-center justify-center rounded-full text-slate-700 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Quick Contacts Row */}
        <div className="flex items-start gap-3 overflow-x-auto no-scrollbar px-4 pb-3">
          {contacts.slice(0, 4).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onSendToContacts([c.id], post);
                onClose();
              }}
              className="flex w-16 shrink-0 flex-col items-center gap-1"
            >
              <span
                className="flex h-12 w-12 items-center justify-center rounded-full font-display text-base font-extrabold text-white shadow-xs"
                style={{ backgroundColor: c.accentColor }}
              >
                {c.name.slice(0, 1).toUpperCase()}
              </span>
              <span className="w-full truncate text-center text-[10px] font-medium text-slate-700">
                {c.name.split(' ')[0]}
              </span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setContactSearchOpen(true);
            }}
            className="flex w-16 shrink-0 flex-col items-center gap-1"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-500 text-white shadow-xs">
              <UserPlus className="h-5 w-5" />
            </span>
            <span className="text-center text-[10px] font-medium text-slate-700 leading-tight">
              Undang teman
            </span>
          </button>
        </div>

        {/* Social Media Icons Row */}
        <div className="flex items-start gap-3.5 overflow-x-auto no-scrollbar border-t border-slate-100 px-4 py-3.5">
          {socialItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onOpenToast(`Berhasil memilih ${item.label} untuk postingan ini.`);
                  onClose();
                }}
                className="flex w-14 shrink-0 flex-col items-center gap-1.5"
              >
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-full ${item.bg} ${item.fg} shadow-xs`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <span className="text-center text-[10px] leading-tight text-slate-700">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Bottom Tools Row */}
        <div className="flex items-start gap-3 overflow-x-auto no-scrollbar border-t border-slate-100 px-4 py-3.5">
          {toolItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={async () => {
                  soundEngine.playClick();
                  if (item.id === 'story') {
                    onClose();
                    onAddToStory();
                  } else if (item.id === 'repost' || item.id === 'more' || item.id === 'share') {
                    const shareUrl = `${window.location.origin}/?post=${encodeURIComponent(post.id)}`;
                    if (typeof navigator.share === 'function') {
                      try {
                        await navigator.share({
                          title: `GENVAR WORD — ${post.author}`,
                          text: post.caption,
                          url: shareUrl,
                        });
                        onOpenToast('Tautan dibagikan melalui sistem perangkat.');
                      } catch {
                        // user cancelled native share
                      }
                    } else {
                      try {
                        await navigator.clipboard?.writeText(shareUrl);
                        onOpenToast('Tautan postingan disalin ke papan klip.');
                      } catch {
                        onOpenToast(`Fitur "${item.label}" dijalankan.`);
                      }
                    }
                    onClose();
                  } else {
                    onOpenToast(`Fitur "${item.label}" dijalankan.`);
                    onClose();
                  }
                }}
                className="flex w-14 shrink-0 flex-col items-center gap-1.5"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-800 hover:bg-emerald-50 hover:text-emerald-800 transition">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="text-center text-[10px] leading-tight text-slate-700">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Native Web Share Sheet Action */}
        <div className="px-4 pb-2">
          <button
            type="button"
            onClick={async () => {
              soundEngine.playClick();
              const shareUrl = `${window.location.origin}/?post=${encodeURIComponent(post.id)}`;
              if (typeof navigator.share === 'function') {
                try {
                  await navigator.share({
                    title: `GENVAR WORD — ${post.author}`,
                    text: post.caption,
                    url: shareUrl,
                  });
                  onOpenToast('Postingan dibagikan via menu berbagi perangkat.');
                  onClose();
                } catch {
                  // cancelled by user
                }
              } else {
                try {
                  await navigator.clipboard?.writeText(shareUrl);
                  onOpenToast('Tautan postingan disalin (Web Share tidak tersedia di peramban ini).');
                } catch {
                  onOpenToast('Salin tautan manual dari bilah alamat.');
                }
                onClose();
              }
            }}
            className="w-full min-h-[40px] inline-flex items-center justify-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 text-xs font-extrabold text-emerald-800 hover:bg-emerald-100 active:scale-[0.99] transition"
          >
            <Share2 className="h-4 w-4" />
            <span>{typeof navigator !== 'undefined' && typeof navigator.share === 'function' ? 'Bagikan via Perangkat (Native Share)' : 'Salin Tautan Postingan'}</span>
          </button>
        </div>

        {/* Dismissible Tip Bar */}
        {showHint && (
          <div className="mx-4 mt-1 flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 text-[10px] text-slate-600">
            <Clock className="h-3.5 w-3.5 shrink-0 text-slate-500" />
            <p className="flex-1 leading-snug">
              Tekan dan tahan postingan untuk menemukan pengaturan kecepatan pemutaran dan kontrol lainnya.
            </p>
            <button
              type="button"
              onClick={() => setShowHint(false)}
              aria-label="Tutup tips"
              className="text-slate-400 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
