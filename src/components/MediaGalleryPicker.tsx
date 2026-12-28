import React, { useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Image as ImageIcon,
  Plus,
  X,
} from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

export interface SelectedMediaItem {
  id: string;
  url: string;
  kind: 'foto' | 'video';
  name: string;
}

interface MediaGalleryPickerProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (items: SelectedMediaItem[]) => void;
  onOpenToast: (msg: string) => void;
}

/**
 * Ref 16: Media Gallery Picker (Semua, Video, Foto)
 * Clean white screen, X + 'Terbaru v' dropdown, 'Pilih' toggle,
 * permission bar with red 'Ubah' button, '+ Tambah lagi' real file input,
 * and bottom bar 'Anda dapat memilih hingga 35 foto' + 'Berikutnya'.
 */
export const MediaGalleryPicker: React.FC<MediaGalleryPickerProps> = ({
  isOpen,
  onClose,
  onConfirm,
  onOpenToast,
}) => {
  const [filter, setFilter] = useState<'semua' | 'video' | 'foto'>('semua');
  const [multiSelect, setMultiSelect] = useState(true);
  const [showPermBar, setShowPermBar] = useState(true);
  const [items, setItems] = useState<SelectedMediaItem[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const filtered = items.filter((item) =>
    filter === 'semua' ? true : item.kind === filter
  );

  const handleFilesAdded = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const added: SelectedMediaItem[] = files.slice(0, 35 - items.length).map((file, idx) => ({
      id: `media-${Date.now()}-${idx}`,
      url: URL.createObjectURL(file),
      kind: file.type.startsWith('video/') ? 'video' : 'foto',
      name: file.name,
    }));
    setItems((prev) => [...added, ...prev]);
    setSelectedIds((prev) => [...prev, ...added.map((a) => a.id)].slice(0, 35));
    soundEngine.playClick();
    onOpenToast(`${added.length} media ditambahkan ke galeri.`);
  };

  const toggleItem = (id: string) => {
    soundEngine.playClick();
    if (!multiSelect) {
      setSelectedIds([id]);
      return;
    }
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : prev.length < 35
          ? [...prev, id]
          : prev
    );
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Pemilih Galeri Media"
    >
      <div className="flex h-full sm:h-[820px] w-full sm:max-w-[460px] flex-col bg-white text-slate-900 sm:rounded-3xl shadow-2xl overflow-hidden">
        {/* Top Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onClose();
              }}
              aria-label="Tutup galeri"
              className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-slate-100 text-slate-900"
            >
              <X className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => onOpenToast('Menampilkan album media terbaru.')}
              className="flex items-center gap-1 text-sm font-extrabold text-slate-900"
            >
              <span>Terbaru</span>
              <ChevronDown className="h-4 w-4 text-slate-600" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setMultiSelect((v) => !v);
            }}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-900"
          >
            <span
              className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                multiSelect ? 'bg-slate-900 border-slate-900 text-white' : 'border-slate-400'
              }`}
            >
              {multiSelect && <Check className="h-3 w-3" />}
            </span>
            <span>Pilih</span>
          </button>
        </div>

        {/* 3 Filter Tabs */}
        <div className="grid grid-cols-3 border-b border-slate-100 shrink-0">
          {[
            { id: 'semua' as const, label: 'Semua' },
            { id: 'video' as const, label: 'Video' },
            { id: 'foto' as const, label: 'Foto' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setFilter(tab.id);
              }}
              className={`relative py-3 text-xs font-bold transition ${
                filter === tab.id ? 'text-slate-950' : 'text-slate-400 hover:text-slate-700'
              }`}
            >
              {tab.label}
              {filter === tab.id && (
                <span className="absolute bottom-0 left-1/4 right-1/4 h-0.5 rounded-full bg-slate-950" />
              )}
            </button>
          ))}
        </div>

        {/* Permission Notice Bar */}
        {showPermBar && (
          <div className="flex items-center justify-between gap-2 bg-slate-50 px-3.5 py-2.5 border-b border-slate-100 shrink-0">
            <span className="flex items-center gap-2 min-w-0">
              <ImageIcon className="h-4 w-4 text-slate-500 shrink-0" />
              <span className="truncate text-[11px] font-medium text-slate-700">
                Untuk mengakses semua foto, ubah pengaturan Anda.
              </span>
            </span>
            <span className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="rounded-full bg-rose-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-rose-500"
              >
                Ubah
              </button>
              <button
                type="button"
                onClick={() => setShowPermBar(false)}
                aria-label="Tutup pemberitahuan"
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/*,video/*"
          multiple
          onChange={handleFilesAdded}
          className="hidden"
        />

        {/* Media Grid */}
        <div className="flex-1 overflow-y-auto p-1">
          <div className="grid grid-cols-3 gap-1">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="aspect-square flex flex-col items-center justify-center gap-1.5 bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 transition"
            >
              <Plus className="h-6 w-6" />
              <span className="text-[11px] font-bold">Tambah lagi</span>
            </button>

            {filtered.map((item) => {
              const selectedIdx = selectedIds.indexOf(item.id);
              const isSelected = selectedIdx !== -1;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  className="relative aspect-square overflow-hidden bg-slate-200"
                >
                  {item.kind === 'video' ? (
                    <video src={item.url} className="h-full w-full object-cover" muted />
                  ) : (
                    <img src={item.url} alt={item.name} className="h-full w-full object-cover" />
                  )}
                  <span
                    className={`absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-extrabold ${
                      isSelected
                        ? 'bg-emerald-600 text-white'
                        : 'border border-white bg-black/35 text-transparent'
                    }`}
                  >
                    {isSelected ? selectedIdx + 1 : ''}
                  </span>
                </button>
              );
            })}
          </div>

          {filtered.length === 0 && (
            <p className="py-16 text-center text-xs text-slate-400">
              Tidak ada foto atau video yang tersedia
            </p>
          )}
        </div>

        {/* Bottom Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-slate-100 bg-white px-4 py-3 shrink-0">
          <span className="text-[11px] font-medium text-slate-500">
            Anda dapat memilih hingga 35 foto
            {selectedIds.length > 0 ? ` (${selectedIds.length} dipilih)` : ''}
          </span>
          <button
            type="button"
            disabled={selectedIds.length === 0}
            onClick={() => {
              const chosen = items.filter((i) => selectedIds.includes(i.id));
              soundEngine.playClick();
              onConfirm(chosen);
              onClose();
            }}
            className="rounded-full bg-rose-600 px-5 py-2 text-xs font-bold text-white transition disabled:bg-rose-300 hover:bg-rose-500"
          >
            Berikutnya
          </button>
        </div>
      </div>
    </div>
  );
};
