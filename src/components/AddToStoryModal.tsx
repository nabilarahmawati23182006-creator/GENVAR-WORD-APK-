import React, { useRef, useState } from 'react';
import {
  Camera,
  Check,
  ChevronDown,
  Image as ImageIcon,
  Sparkles,
  Type,
  X,
} from 'lucide-react';
import { LiveDeviceCameraModal } from './LiveDeviceCameraModal';
import { soundEngine } from '../utils/soundEngine';

interface AddToStoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPublishedStory: (summary: string) => void;
  onOpenToast: (msg: string) => void;
}

const STORY_TABS = ['Semua', 'Foto', 'Video'] as const;

const SAMPLE_MEDIA = [
  { id: 'sm-1', kind: 'foto', label: 'Malam Kota', gradient: ['#064e3b', '#1e3a8a'] },
  { id: 'sm-2', kind: 'foto', label: 'Kopi Pagi', gradient: ['#92400e', '#7f1d1d'] },
  { id: 'sm-3', kind: 'video', label: 'Vlog 15d', gradient: ['#0f766e', '#0f172a'] },
  { id: 'sm-4', kind: 'foto', label: 'Senja Lokal', gradient: ['#be123c', '#312e81'] },
  { id: 'sm-5', kind: 'video', label: 'Maju Halus', gradient: ['#059669', '#0284c7'] },
];

/**
 * PDF 2 Ref 7: Full-screen dark "Tambahkan ke Story" page with:
 * - X close, centered "Tambahkan ke Story"
 * - Two large top cards: "Whee / Foto Cerita" and "Aa Teks"
 * - "Terbaru v" dropdown, "Pilih lebih dari satu" toggle, 3 tabs (Semua, Foto, Video)
 * - Live Camera square tile in grid + selectable media tiles + real file upload
 * - Bottom permission bar with "Pilih foto" (gray) and "Ubah" (crimson)
 */
export const AddToStoryModal: React.FC<AddToStoryModalProps> = ({
  isOpen,
  onClose,
  onPublishedStory,
  onOpenToast,
}) => {
  const [tab, setTab] = useState<(typeof STORY_TABS)[number]>('Semua');
  const [multiSelect, setMultiSelect] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [textModeOpen, setTextModeOpen] = useState(false);
  const [storyText, setStoryText] = useState('');
  const [showPermBar, setShowPermBar] = useState(true);
  const [uploadedUrls, setUploadedUrls] = useState<{ id: string; url: string; kind: 'foto' | 'video' }[]>([]);
  const [liveCamOpen, setLiveCamOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const toggleItem = (id: string) => {
    soundEngine.playClick();
    if (!multiSelect) {
      onPublishedStory('Story berhasil dibagikan ke pengikut Anda!');
      onClose();
      return;
    }
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const mapped = files.map((file, i) => ({
      id: `up-${Date.now()}-${i}`,
      url: URL.createObjectURL(file),
      kind: (file.type.startsWith('video') ? 'video' : 'foto') as 'foto' | 'video',
    }));
    setUploadedUrls((prev) => [...mapped, ...prev]);
    onOpenToast(`${files.length} media ditambahkan ke galeri Story.`);
  };

  const filteredSamples = SAMPLE_MEDIA.filter(
    (m) => tab === 'Semua' || (tab === 'Foto' ? m.kind === 'foto' : m.kind === 'video')
  );
  const filteredUploads = uploadedUrls.filter(
    (m) => tab === 'Semua' || (tab === 'Foto' ? m.kind === 'foto' : m.kind === 'video')
  );

  return (
    <div
      className="fixed inset-0 z-[65] flex flex-col bg-black text-white"
      role="dialog"
      aria-modal="true"
      aria-label="Tambahkan ke Story"
    >
      <input
        ref={fileRef}
        type="file"
        multiple
        accept="image/*,video/*"
        className="hidden"
        onChange={handleUpload}
      />

      {/* Top Bar */}
      <header className="relative flex items-center justify-center px-4 py-3.5 shrink-0">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup Tambahkan ke Story"
          className="absolute left-3.5 flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/10"
        >
          <X className="h-5 w-5" />
        </button>
        <h2 className="font-display text-sm sm:text-base font-extrabold">Tambahkan ke Story</h2>
      </header>

      {/* Two Large Top Action Cards: Whee / Foto Cerita & Aa Teks */}
      <div className="mx-auto grid w-full max-w-2xl grid-cols-2 gap-3 px-4 pb-4 shrink-0">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onPublishedStory('Foto Cerita Whee siap dibagikan!');
            onClose();
          }}
          className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-white/10 bg-zinc-900 py-5 hover:border-emerald-400/50 transition"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 via-sky-500 to-rose-500">
            <Sparkles className="h-5 w-5 text-white" />
          </span>
          <span className="text-xs font-extrabold">Whee</span>
          <span className="text-[10px] text-white/60">Foto Cerita</span>
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setTextModeOpen(true);
          }}
          className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-white/10 bg-zinc-900 py-5 hover:border-sky-400/50 transition"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-800 text-white font-display text-lg font-black">
            <Type className="h-5 w-5" />
          </span>
          <span className="text-xs font-extrabold">Aa</span>
          <span className="text-[10px] text-white/60">Teks</span>
        </button>
      </div>

      {/* Filter Row */}
      <div className="mx-auto w-full max-w-2xl px-4 space-y-2.5 shrink-0">
        <div className="flex items-center justify-between text-xs font-bold">
          <button
            type="button"
            onClick={() => onOpenToast('Mengurutkan media dari terbaru.')}
            className="inline-flex items-center gap-1 text-white"
          >
            <span>Terbaru</span>
            <ChevronDown className="h-4 w-4 text-white/70" />
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setMultiSelect((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 text-white/85"
          >
            <span
              className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                multiSelect ? 'border-rose-500 bg-rose-500' : 'border-white/50'
              }`}
            >
              {multiSelect && <Check className="h-2.5 w-2.5 text-white stroke-[3]" />}
            </span>
            <span>Pilih lebih dari satu</span>
          </button>
        </div>

        {/* Underline Tabs: Semua | Foto | Video */}
        <div className="grid grid-cols-3 border-b border-white/10 text-xs font-bold">
          {STORY_TABS.map((t) => {
            const active = tab === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`relative pb-2.5 transition ${
                  active ? 'text-white' : 'text-white/50 hover:text-white/80'
                }`}
              >
                {t}
                {active && (
                  <span className="absolute bottom-0 left-1/4 right-1/4 h-0.5 rounded-full bg-white" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3-Column Dark Media Grid */}
      <div className="mx-auto w-full max-w-2xl flex-1 overflow-y-auto px-1 pt-1 pb-28">
        <div className="grid grid-cols-3 gap-1">
          {/* Tile 1: Live Camera */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setLiveCamOpen(true);
            }}
            className="relative flex aspect-[3/4] flex-col items-center justify-center gap-2 bg-zinc-900 hover:bg-zinc-800 transition"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/50">
              <Camera className="h-5 w-5 text-white" />
            </span>
            <span className="text-[10px] font-semibold text-white/75">Kamera</span>
          </button>

          {/* Uploaded Real Media */}
          {filteredUploads.map((m) => {
            const selected = selectedIds.has(m.id);
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => toggleItem(m.id)}
                className="relative aspect-[3/4] overflow-hidden bg-zinc-900"
              >
                {m.kind === 'video' ? (
                  <video src={m.url} className="h-full w-full object-cover" muted />
                ) : (
                  <img src={m.url} alt="Media Story" className="h-full w-full object-cover" />
                )}
                {multiSelect && (
                  <span
                    className={`absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full border ${
                      selected ? 'border-rose-500 bg-rose-500 text-white' : 'border-white bg-black/40'
                    }`}
                  >
                    {selected && <Check className="h-3 w-3 stroke-[3]" />}
                  </span>
                )}
              </button>
            );
          })}

          {/* Curated Media Placeholders */}
          {filteredSamples.map((m) => {
            const selected = selectedIds.has(m.id);
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => toggleItem(m.id)}
                className="relative flex aspect-[3/4] flex-col items-center justify-end p-2 text-left"
                style={{
                  background: `linear-gradient(155deg, ${m.gradient[0]}, ${m.gradient[1]})`,
                }}
              >
                <span className="absolute left-2 top-2 rounded bg-black/50 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white/90">
                  {m.kind}
                </span>
                {multiSelect && (
                  <span
                    className={`absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full border ${
                      selected ? 'border-rose-500 bg-rose-500 text-white' : 'border-white bg-black/40'
                    }`}
                  >
                    {selected && <Check className="h-3 w-3 stroke-[3]" />}
                  </span>
                )}
                <span className="w-full text-[10px] font-bold text-white drop-shadow">
                  {m.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Permission Bar */}
      {showPermBar && (
        <div className="fixed inset-x-0 bottom-0 z-10 border-t border-white/10 bg-zinc-950/95 px-4 pb-5 pt-3">
          <div className="mx-auto max-w-2xl space-y-2.5">
            <div className="flex items-center justify-between text-xs text-white/80">
              <span>Untuk mengakses semua foto, ubah pengaturan Anda.</span>
              <button type="button" onClick={() => setShowPermBar(false)}>
                <X className="h-4 w-4 text-white/60" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full bg-zinc-800 text-xs font-bold text-white hover:bg-zinc-700"
              >
                <ImageIcon className="h-4 w-4" />
                <span>Pilih foto</span>
              </button>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="min-h-[42px] rounded-full bg-rose-600 text-xs font-bold text-white hover:bg-rose-500"
              >
                Ubah
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Multi-select publish CTA */}
      {multiSelect && selectedIds.size > 0 && (
        <div className="fixed right-4 bottom-28 z-20">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onPublishedStory(`${selectedIds.size} item berhasil dibagikan ke Story!`);
              onClose();
            }}
            className="rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-xl hover:bg-emerald-500"
          >
            Bagikan ({selectedIds.size})
          </button>
        </div>
      )}

      {/* Aa Text Story Modal */}
      {textModeOpen && (
        <div className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-gradient-to-br from-emerald-950 via-slate-950 to-indigo-950 p-6 space-y-5">
          <button
            type="button"
            onClick={() => setTextModeOpen(false)}
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white"
          >
            <X className="h-5 w-5" />
          </button>
          <textarea
            rows={4}
            value={storyText}
            onChange={(e) => setStoryText(e.target.value)}
            placeholder="Tulis Story teks Anda..."
            className="w-full max-w-md resize-none rounded-3xl bg-white/10 p-6 text-center font-display text-2xl font-extrabold text-white placeholder:text-white/45 focus:outline-none focus:ring-2 focus:ring-emerald-400"
          />
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onPublishedStory(`Story teks "${storyText.trim() || 'Maju Halus 2026!'}" diterbitkan!`);
              setTextModeOpen(false);
              setStoryText('');
              onClose();
            }}
            className="min-h-[46px] rounded-full bg-white px-8 text-sm font-extrabold text-slate-950 shadow-xl hover:bg-emerald-100"
          >
            Bagikan ke Story
          </button>
        </div>
      )}
      <LiveDeviceCameraModal
        isOpen={liveCamOpen}
        context="story"
        onClose={() => setLiveCamOpen(false)}
        onCapture={(res) => {
          const item = {
            id: `cam-${Date.now()}`,
            url: res.dataUrl,
            kind: (res.kind === 'video' ? 'video' : 'foto') as 'foto' | 'video',
          };
          setUploadedUrls((prev) => [item, ...prev]);
          onPublishedStory(
            res.aiText
              ? `Story kamera diterbitkan: "${res.aiText}"`
              : 'Foto/Video dari kamera langsung berhasil ditambahkan ke Story!'
          );
        }}
        onOpenToast={onOpenToast}
      />
    </div>
  );
};
