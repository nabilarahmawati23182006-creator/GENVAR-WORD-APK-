import React, { useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Calendar,
  Camera,
  CheckCheck,
  Delete,
  FileText,
  Image as ImageIcon,
  Link2,
  Lock,
  MapPin,
  MessageSquarePlus,
  Mic,
  MoreVertical,
  Paperclip,
  Pencil,
  Phone,
  PhoneCall,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Smile,
  Sparkles,
  UserRound,
  Users,
  Video,
  X,
} from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';
import { LiveDeviceCameraModal, type CapturedCameraResult } from './LiveDeviceCameraModal';

interface Genvarchet2ModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenAiCopilot: () => void;
  onOpenToast: (msg: string) => void;
}

type G2Tab = 'chat' | 'pembaruan' | 'komunitas' | 'panggilan';

interface G2Msg {
  id: string;
  me: boolean;
  text: string;
  time: string;
}

const CONTACTS = [
  { id: 'c1', name: 'Nabila', color: '#059669' },
  { id: 'c2', name: 'Raka', color: '#0284c7' },
  { id: 'c3', name: 'Dewi', color: '#be123c' },
  { id: 'c4', name: 'Khalif', color: '#0f766e' },
  { id: 'c5', name: 'Sari', color: '#7c3aed' },
  { id: 'c6', name: 'Dimas', color: '#d97706' },
];

const STICKER_PACK = [
  { id: 'st-1', label: 'Senyum', icon: Smile, tone: 'text-emerald-600 bg-emerald-50' },
  { id: 'st-2', label: 'Keren', icon: Sparkles, tone: 'text-amber-600 bg-amber-50' },
  { id: 'st-3', label: 'Mantap', icon: CheckCheck, tone: 'text-sky-600 bg-sky-50' },
  { id: 'st-4', label: 'Aman', icon: ShieldCheck, tone: 'text-teal-700 bg-teal-50' },
  { id: 'st-5', label: 'Panggilan', icon: PhoneCall, tone: 'text-emerald-700 bg-emerald-100' },
  { id: 'st-6', label: 'Acara', icon: Calendar, tone: 'text-rose-600 bg-rose-50' },
  { id: 'st-7', label: 'Lokasi', icon: MapPin, tone: 'text-blue-600 bg-blue-50' },
  { id: 'st-8', label: 'Komunitas', icon: Users, tone: 'text-purple-600 bg-purple-50' },
];

const ATTACHMENT_ITEMS = [
  { id: 'galeri', label: 'Galeri', icon: ImageIcon, tone: 'bg-sky-100 text-sky-700' },
  { id: 'kamera', label: 'Kamera', icon: Camera, tone: 'bg-rose-100 text-rose-600' },
  { id: 'lokasi', label: 'Lokasi', icon: MapPin, tone: 'bg-emerald-100 text-emerald-700' },
  { id: 'kontak', label: 'Kontak', icon: UserRound, tone: 'bg-blue-100 text-blue-700' },
  { id: 'dokumen', label: 'Dokumen', icon: FileText, tone: 'bg-indigo-100 text-indigo-700' },
  { id: 'polling', label: 'Polling', icon: BarChart3, tone: 'bg-amber-100 text-amber-700' },
  { id: 'acara', label: 'Acara', icon: Calendar, tone: 'bg-pink-100 text-pink-600' },
  { id: 'gambar-ai', label: 'Gambar AI', icon: Sparkles, tone: 'bg-teal-100 text-teal-700' },
];

export const Genvarchet2Modal: React.FC<Genvarchet2ModalProps> = ({
  isOpen,
  onClose,
  onOpenAiCopilot,
  onOpenToast,
}) => {
  const [tab, setTab] = useState<G2Tab>('chat');
  const [activeContact, setActiveContact] = useState<{ id: string; name: string; color: string } | null>(null);
  const [callMenuOpen, setCallMenuOpen] = useState(false);
  const [stickerOpen, setStickerOpen] = useState(false);
  const [attachOpen, setAttachOpen] = useState(false);
  const [stickerTab, setStickerTab] = useState<'ekspresi' | 'gif' | 'avatar' | 'stiker'>('ekspresi');
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState<G2Msg[]>([
    { id: 'm-1', me: false, text: 'Halo! Selamat terhubung di Genvarchet2.', time: '09:10' },
    { id: 'm-2', me: true, text: 'Pesan kita terenkripsi end-to-end dengan aman!', time: '09:11' },
  ]);
  const [camCtx, setCamCtx] = useState<null | 'chat' | 'story'>(null);

  if (!isOpen) return null;

  const handleSend = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!draft.trim()) return;
    soundEngine.playClick();
    setMessages((prev) => [
      ...prev,
      { id: `m-${Date.now()}`, me: true, text: draft.trim(), time: 'Baru saja' },
    ]);
    setDraft('');
  };

  // Individual Chat Room (PDF 3 Refs 5, 6, 7)
  if (activeContact) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col bg-[#efeae2] text-slate-900">
        <header className="relative flex items-center justify-between bg-emerald-800 px-3 py-2.5 text-white shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => {
                setActiveContact(null);
                setCallMenuOpen(false);
                setStickerOpen(false);
                setAttachOpen(false);
              }}
              aria-label="Kembali"
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/15"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-display text-sm font-extrabold text-white ring-1 ring-white/40"
              style={{ backgroundColor: activeContact.color }}
            >
              {activeContact.name.slice(0, 1)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold">{activeContact.name}</p>
              <p className="text-[10px] text-emerald-200">Online · Terenkripsi</p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setCallMenuOpen((v) => !v)}
              aria-label="Menu panggilan cepat"
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/15"
            >
              <Phone className="h-4.5 w-4.5 h-[18px] w-[18px]" />
            </button>
            <button
              type="button"
              onClick={() => onOpenToast('Opsi ruang obrolan dibuka.')}
              aria-label="Lainnya"
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/15"
            >
              <MoreVertical className="h-4.5 w-4.5 h-[18px] w-[18px]" />
            </button>
          </div>

          {/* Call Dropdown Card */}
          {callMenuOpen && (
            <div className="absolute right-3 top-14 z-30 w-52 rounded-2xl border border-slate-200 bg-white p-1.5 text-slate-900 shadow-2xl">
              {[
                { label: 'Telepon suara', icon: Phone },
                { label: 'Telepon video', icon: Video },
                { label: 'Kirim tautan menelepon', icon: Link2 },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      setCallMenuOpen(false);
                      onOpenToast(`${item.label} dengan ${activeContact.name} dimulai.`);
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-bold hover:bg-emerald-50"
                  >
                    <Icon className="h-4 w-4 text-emerald-700" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </header>

        {/* Wallpaper Chat Area */}
        <div
          className="flex-1 overflow-y-auto px-4 py-4 space-y-3"
          style={{
            backgroundImage: 'radial-gradient(rgba(6,78,59,0.07) 1px, transparent 1px)',
            backgroundSize: '18px 18px',
          }}
        >
          <div className="flex justify-center">
            <span className="rounded-lg bg-white/90 px-3 py-0.5 text-[10px] font-bold text-slate-600 shadow-xs">
              Hari ini
            </span>
          </div>
          <div className="mx-auto max-w-xs rounded-xl bg-amber-100/95 px-3 py-2 text-center text-[10px] font-medium text-amber-900 shadow-xs">
            <Lock className="inline h-3 w-3 mr-1 -mt-0.5" />
            Pesan dan telepon terenkripsi secara end-to-end. Hanya orang di obrolan ini yang bisa membacanya.
          </div>

          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.me ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[78%] rounded-2xl px-3.5 py-2 text-sm shadow-xs ${
                  m.me ? 'bg-[#d9fdd3] text-slate-900 rounded-br-sm' : 'bg-white text-slate-900 rounded-bl-sm'
                }`}
              >
                <p>{m.text}</p>
                <p className="mt-0.5 flex items-center justify-end gap-1 text-[9px] text-slate-500">
                  <span>{m.time}</span>
                  {m.me && <CheckCheck className="h-3 w-3 text-sky-600" />}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSend} className="flex items-center gap-2 bg-[#efeae2] px-2.5 py-2 shrink-0">
          <div className="flex flex-1 items-center gap-1.5 rounded-full bg-white px-2.5 py-1.5 shadow-xs">
            <button
              type="button"
              onClick={() => {
                setStickerOpen((v) => !v);
                setAttachOpen(false);
              }}
              aria-label="Laci stiker dan ekspresi"
              className="p-1 text-slate-500 hover:text-emerald-700"
            >
              <Smile className="h-5 w-5" />
            </button>
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ketik pesan"
              className="min-w-0 flex-1 bg-transparent text-sm focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                setAttachOpen((v) => !v);
                setStickerOpen(false);
              }}
              aria-label="Lampirkan file"
              className="p-1 text-slate-500 hover:text-emerald-700"
            >
              <Paperclip className="h-4.5 w-4.5 h-[18px] w-[18px]" />
            </button>
            <button
              type="button"
              onClick={() => setCamCtx('chat')}
              aria-label="Kamera"
              className="p-1 text-slate-500 hover:text-emerald-700"
            >
              <Camera className="h-4.5 w-4.5 h-[18px] w-[18px]" />
            </button>
          </div>

          <button
            type={draft.trim() ? 'submit' : 'button'}
            onClick={() => {
              if (!draft.trim()) onOpenToast('Pesan suara siap direkam.');
            }}
            aria-label={draft.trim() ? 'Kirim pesan' : 'Rekam suara'}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-white shadow-md hover:bg-emerald-600"
          >
            {draft.trim() ? <Send className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
          </button>
        </form>

        {/* SVG Sticker / GIF / Avatar Drawer (Ref 6) */}
        {stickerOpen && (
          <div className="bg-white border-t border-slate-200 p-3 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {(['ekspresi', 'gif', 'avatar', 'stiker'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStickerTab(st)}
                    className={`rounded-full px-3 py-1 text-[11px] font-bold capitalize ${
                      stickerTab === st ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setDraft((d) => d.slice(0, -1))}
                aria-label="Hapus karakter"
                className="p-1.5 text-slate-500"
              >
                <Delete className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2.5">
              {STICKER_PACK.map((s) => {
                const Icon = s.icon;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setMessages((prev) => [
                        ...prev,
                        { id: `st-${Date.now()}`, me: true, text: `[Stiker ${s.label}]`, time: 'Baru saja' },
                      ]);
                      setStickerOpen(false);
                      soundEngine.playClick();
                    }}
                    className={`flex flex-col items-center gap-1 rounded-2xl py-2.5 ${s.tone}`}
                  >
                    <Icon className="h-6 w-6" />
                    <span className="text-[10px] font-bold">{s.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 8-Item Attachment Sheet + Gallery Preview (Ref 7) */}
        {attachOpen && (
          <div className="bg-white border-t border-slate-200 p-4 space-y-3 rounded-t-3xl shadow-xl">
            <div className="grid grid-cols-4 gap-3">
              {ATTACHMENT_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setAttachOpen(false);
                      if (item.id === 'gambar-ai') {
                        onOpenAiCopilot();
                      } else if (item.id === 'kamera') {
                        setCamCtx('chat');
                      } else {
                        onOpenToast(`Membuka lampiran ${item.label}.`);
                      }
                    }}
                    className="flex flex-col items-center gap-1.5"
                  >
                    <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${item.tone}`}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-[10px] font-bold text-slate-700">{item.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-4 gap-1.5 pt-1">
              {['from-emerald-600 to-teal-400', 'from-sky-600 to-blue-400', 'from-rose-600 to-amber-400', 'from-slate-800 to-emerald-700'].map((g, i) => (
                <div key={i} className={`h-14 rounded-xl bg-gradient-to-br ${g}`} />
              ))}
            </div>
          </div>
        )}

        <LiveDeviceCameraModal
          isOpen={camCtx === 'chat'}
          context="chat"
          initialMode="photo"
          onClose={() => setCamCtx(null)}
          onOpenToast={onOpenToast}
          onCapture={(res: CapturedCameraResult) => {
            setCamCtx(null);
            const label = res.kind === 'video' ? '[Video Kamera Langsung]' : '[Foto Kamera Langsung]';
            setMessages((prev) => [
              ...prev,
              {
                id: `cam-${Date.now()}`,
                me: true,
                text: res.aiText ? `${label} ${res.aiText}` : label,
                time: 'Baru saja',
              },
            ]);
            onOpenToast('Media kamera langsung terkirim.');
          }}
        />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-white text-slate-900">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-slate-100 px-4 py-3 shrink-0">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            aria-label="Kembali ke Kotak Masuk"
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-slate-100"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h2 className="font-display text-lg font-extrabold text-emerald-700">
            {tab === 'chat'
              ? 'Genvarchet2'
              : tab === 'pembaruan'
              ? 'Pembaruan'
              : tab === 'komunitas'
              ? 'Komunitas'
              : 'Panggilan'}
          </h2>
        </div>
        <div className="flex items-center gap-1">
          {tab === 'chat' ? (
            <button
              type="button"
              onClick={() => setCamCtx('story')}
              aria-label="Kamera"
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-emerald-50 text-slate-800"
            >
              <Camera className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onOpenToast('Pencarian dibuka.')}
              aria-label="Cari"
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-emerald-50 text-slate-800"
            >
              <Search className="h-5 w-5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onOpenToast('Menu pengaturan Genvarchet2.')}
            aria-label="Menu"
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-slate-100"
          >
            <MoreVertical className="h-5 w-5" />
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-4 py-3 space-y-5 relative">
        {tab === 'chat' && (
          <>
            <button
              type="button"
              onClick={onOpenAiCopilot}
              className="flex w-full items-center gap-2.5 rounded-full bg-slate-100 px-4 py-2.5 text-left text-sm text-slate-500 hover:bg-emerald-50"
            >
              <Search className="h-4 w-4 text-emerald-700" />
              <span>Tanya GENVAR AI atau cari</span>
            </button>

            <section className="text-center space-y-3 py-2">
              <h3 className="font-display text-base font-extrabold text-slate-900">Mulai mengobrol</h3>
              <p className="text-xs text-slate-500">
                Mengobrol dengan 103 kontak GENVAR atau undang teman ke Genvarchet2.
              </p>
              <div className="flex items-center gap-3 overflow-x-auto no-scrollbar py-2 justify-start sm:justify-center">
                {CONTACTS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setActiveContact(c)}
                    className="flex flex-col items-center gap-1.5 shrink-0"
                  >
                    <span
                      className="flex h-12 w-12 items-center justify-center rounded-full font-display text-base font-extrabold text-white shadow-sm"
                      style={{ backgroundColor: c.color }}
                    >
                      {c.name.slice(0, 1)}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-700">{c.name}</span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onOpenToast('Tautan undangan teman berhasil disalin.')}
                className="rounded-full border border-emerald-200 bg-emerald-50 px-5 py-1.5 text-xs font-extrabold text-emerald-800"
              >
                Undang teman
              </button>
            </section>

            {/* Quick Thread List */}
            <div className="divide-y divide-slate-100">
              {CONTACTS.slice(0, 3).map((c, i) => (
                <button
                  key={`th-${c.id}`}
                  type="button"
                  onClick={() => setActiveContact(c)}
                  className="flex w-full items-center justify-between py-3 text-left"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-11 w-11 items-center justify-center rounded-full font-display text-sm font-extrabold text-white"
                      style={{ backgroundColor: c.color }}
                    >
                      {c.name.slice(0, 1)}
                    </span>
                    <div>
                      <p className="text-sm font-bold">{c.name}</p>
                      <p className="text-xs text-slate-500">
                        {i === 0
                          ? 'Halo! Bagaimana persiapan acara?'
                          : i === 1
                          ? 'Dokumen PDF sudah dikirim.'
                          : 'Siap, ketemu di sesi live nanti ya!'}
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] text-emerald-700 font-semibold">09:1{i}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {tab === 'pembaruan' && (
          <div className="space-y-5">
            <section className="space-y-3">
              <h3 className="text-sm font-extrabold text-slate-900">Status</h3>
              <button
                type="button"
                onClick={() => onOpenToast('Tambah status foto atau video.')}
                className="flex items-center gap-3 w-full text-left"
              >
                <span className="relative flex h-13 w-13 h-[52px] w-[52px] items-center justify-center rounded-full bg-emerald-700 font-display text-lg font-extrabold text-white">
                  K
                  <Plus className="absolute -bottom-0.5 -right-0.5 h-5 w-5 rounded-full bg-emerald-500 p-0.5 text-white ring-2 ring-white" />
                </span>
                <div>
                  <p className="text-sm font-bold">Tambah status</p>
                  <p className="text-xs text-slate-500">Foto terakhir yang Anda ambil?</p>
                </div>
              </button>
              <p className="text-xs font-semibold text-slate-400">Pembaruan yang disembunyikan</p>
            </section>
            <section className="space-y-3 border-t border-slate-100 pt-4">
              <h3 className="text-sm font-extrabold text-slate-900">Saluran</h3>
              <p className="text-xs text-slate-500">
                Dapatkan berita terbaru tentang topik yang Anda minati.
              </p>
              {['PT GENVAR WORD Official', 'Info UMKM Nusantara', 'Teknologi & AI 2026'].map((ch) => (
                <div key={ch} className="flex items-center justify-between rounded-2xl border border-slate-100 p-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                      <Sparkles className="h-5 w-5" />
                    </span>
                    <span className="text-xs font-bold">{ch}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenToast(`Mengikuti saluran ${ch}`)}
                    className="rounded-full bg-emerald-50 px-3.5 py-1 text-[11px] font-bold text-emerald-800"
                  >
                    Ikuti
                  </button>
                </div>
              ))}
            </section>
          </div>
        )}

        {tab === 'komunitas' && (
          <div className="flex flex-col items-center justify-center text-center py-10 px-4 space-y-4">
            <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-emerald-100 text-emerald-700 shadow-inner">
              <Users className="h-12 w-12" />
            </div>
            <h3 className="font-display text-lg font-extrabold text-slate-900">
              Tetap terhubung dengan komunitas
            </h3>
            <p className="max-w-xs text-xs leading-relaxed text-slate-500">
              Komunitas menyatukan anggota dalam grup berdasarkan topik dan memudahkan untuk menerima pengumuman admin.
            </p>
            <button
              type="button"
              onClick={() => onOpenToast('Formulir buat komunitas baru dibuka.')}
              className="w-full max-w-xs rounded-full bg-emerald-700 py-3 text-xs font-extrabold text-white shadow hover:bg-emerald-600"
            >
              Mulai komunitas Anda
            </button>
            <p className="text-[11px] text-slate-400">
              Ketuk tab Chat untuk membuat komunitas baru.
            </p>
          </div>
        )}

        {tab === 'panggilan' && (
          <div className="flex flex-col items-center justify-center text-center py-10 px-4 space-y-4">
            <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
              <PhoneCall className="h-11 w-11" />
              <span className="absolute -right-1 -top-1 flex h-8 w-8 items-center justify-center rounded-full bg-white shadow ring-1 ring-emerald-200">
                <Lock className="h-4 w-4 text-emerald-700" />
              </span>
            </div>
            <h3 className="font-display text-lg font-extrabold text-slate-900">
              Telepon secara privat
            </h3>
            <p className="max-w-xs text-xs leading-relaxed text-slate-500">
              Terus terhubung dengan menelepon video dan suara secara aman ke berbagai perangkat.
            </p>
            <button
              type="button"
              onClick={() => setActiveContact(CONTACTS[0])}
              className="rounded-full bg-emerald-700 px-6 py-2.5 text-xs font-extrabold text-white shadow"
            >
              Mulai menelepon
            </button>
          </div>
        )}
      </main>

      {/* Floating Contextual Actions */}
      {tab === 'chat' && (
        <div className="fixed bottom-20 right-4 z-20 flex flex-col items-end gap-2.5">
          <button
            type="button"
            onClick={onOpenAiCopilot}
            aria-label="Tanya GENVAR AI"
            className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-emerald-700 shadow-lg ring-1 ring-emerald-200"
          >
            <Sparkles className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setActiveContact(CONTACTS[0])}
            className="inline-flex items-center gap-2 rounded-2xl bg-emerald-700 px-4 py-3 text-xs font-extrabold text-white shadow-xl"
          >
            <MessageSquarePlus className="h-4 w-4" />
            <span>Kirim pesan</span>
          </button>
        </div>
      )}

      {tab === 'pembaruan' && (
        <div className="fixed bottom-20 right-4 z-20 flex flex-col items-center gap-2.5">
          <button
            type="button"
            onClick={() => onOpenToast('Tulis status teks baru.')}
            aria-label="Status teks"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800 shadow-md"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setCamCtx('story')}
            aria-label="Status kamera"
            className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-700 text-white shadow-xl"
          >
            <Camera className="h-5 w-5" />
          </button>
        </div>
      )}

      {/* Bottom 4-Tab Bar */}
      <nav
        aria-label="Navigasi Genvarchet 2"
        className="grid grid-cols-4 border-t border-slate-100 bg-white px-2 py-2 shrink-0"
      >
        {[
          { id: 'chat' as G2Tab, label: 'Chat', icon: MessageSquarePlus },
          { id: 'pembaruan' as G2Tab, label: 'Pembaruan', icon: Sparkles },
          { id: 'komunitas' as G2Tab, label: 'Komunitas', icon: Users },
          { id: 'panggilan' as G2Tab, label: 'Panggilan', icon: Phone },
        ].map((nav) => {
          const Icon = nav.icon;
          const active = tab === nav.id;
          return (
            <button
              key={nav.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setTab(nav.id);
              }}
              className="flex flex-col items-center gap-1"
            >
              <span
                className={`flex h-7 w-12 items-center justify-center rounded-full transition ${
                  active ? 'bg-emerald-100 text-emerald-800' : 'text-slate-500'
                }`}
              >
                <Icon className="h-4.5 w-4.5 h-[18px] w-[18px]" />
              </span>
              <span className={`text-[10px] font-bold ${active ? 'text-emerald-900' : 'text-slate-500'}`}>
                {nav.label}
              </span>
            </button>
          );
        })}
      </nav>

      <LiveDeviceCameraModal
        isOpen={camCtx === 'story'}
        context="story"
        title="Kamera Status Genvarchet2"
        initialMode="photo"
        onClose={() => setCamCtx(null)}
        onOpenToast={onOpenToast}
        onCapture={(res: CapturedCameraResult) => {
          setCamCtx(null);
          onOpenToast(
            res.kind === 'video'
              ? 'Status video kamera langsung siap tayang!'
              : 'Status foto kamera langsung siap tayang!'
          );
        }}
      />
    </div>
  );
};
