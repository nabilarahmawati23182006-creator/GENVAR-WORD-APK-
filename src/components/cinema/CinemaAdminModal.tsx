import React, { useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import {
  CINEMA_CATEGORIES,
  type CinemaCategory,
  type CinemaItem,
} from '../../utils/genvarCinema';

interface CinemaAdminModalProps {
  adminItems: CinemaItem[];
  onClose: () => void;
  onSaveItem: (payload: Partial<CinemaItem>, editingId?: string) => Promise<void>;
  onDeleteItem: (id: string) => Promise<void>;
}

export const CinemaAdminModal: React.FC<CinemaAdminModalProps> = ({
  adminItems,
  onClose,
  onSaveItem,
  onDeleteItem,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [synopsis, setSynopsis] = useState('');
  const [posterUrl, setPosterUrl] = useState('');
  const [streamUrl, setStreamUrl] = useState('');
  const [genre, setGenre] = useState('Mini Drama');
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [durationSec, setDurationSec] = useState('300');
  const [ageRating, setAgeRating] = useState<CinemaItem['ageRating']>('SU');
  const [credit, setCredit] = useState('Admin GENVAR WORD');
  const [selectedCats, setSelectedCats] = useState<CinemaCategory[]>(['Untukmu', 'Mini Drama', 'Kreator GENVAR']);
  const [epLines, setEpLines] = useState('');
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setSynopsis('');
    setPosterUrl('');
    setStreamUrl('');
    setGenre('Mini Drama');
    setYear(String(new Date().getFullYear()));
    setDurationSec('300');
    setAgeRating('SU');
    setCredit('Admin GENVAR WORD');
    setSelectedCats(['Untukmu', 'Mini Drama', 'Kreator GENVAR']);
    setEpLines('');
  };

  const startEdit = (item: CinemaItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setSynopsis(item.synopsis);
    setPosterUrl(item.posterUrl);
    setStreamUrl(item.streamUrl);
    setGenre(item.genre);
    setYear(String(item.year));
    setDurationSec(String(item.durationSec));
    setAgeRating(item.ageRating);
    setCredit(item.credit);
    setSelectedCats(item.categories);
    setEpLines(
      (item.episodes || [])
        .map((ep) => `${ep.title}|${ep.streamUrl}|${ep.durationSec}`)
        .join('\n')
    );
  };

  const toggleCat = (cat: CinemaCategory) => {
    setSelectedCats((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !streamUrl.trim() || saving) return;
    setSaving(true);
    try {
      const episodes = epLines
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line, i) => {
          const [epTitle, epUrl, epDur] = line.split('|').map((s) => s.trim());
          return {
            id: `ep-${Date.now().toString(36)}-${i + 1}`,
            number: i + 1,
            title: epTitle || `Episode ${i + 1}`,
            streamUrl: epUrl || streamUrl.trim(),
            durationSec: Number(epDur) || 180,
          };
        });

      await onSaveItem(
        {
          title: title.trim(),
          synopsis: synopsis.trim(),
          posterUrl: posterUrl.trim(),
          streamUrl: streamUrl.trim(),
          genre: genre.trim(),
          year: Number(year) || new Date().getFullYear(),
          durationSec: Number(durationSec) || 300,
          ageRating,
          credit: credit.trim(),
          categories: selectedCats,
          episodes,
        },
        editingId || undefined
      );
      resetForm();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[65] flex items-center justify-center bg-black/75 p-3"
      role="dialog"
      aria-modal="true"
      aria-label="Admin GENVAR Cinema"
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-white/15 bg-[#07111f] text-white p-4 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
          <div>
            <h2 className="font-display text-base font-black text-emerald-300">
              Admin GENVAR Cinema
            </h2>
            <p className="text-[11px] text-slate-300">
              Tambah/edit/hapus Mini Drama, Series &amp; konten Kreator GENVAR (HTTPS legal)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel admin cinema"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-2.5 text-xs">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Judul film / Mini Drama / Series *"
            className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-white"
          />
          <input
            type="url"
            required
            value={streamUrl}
            onChange={(e) => setStreamUrl(e.target.value)}
            placeholder="URL Video MP4/WebM (wajib HTTPS publik) *"
            className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-white"
          />
          <input
            type="url"
            value={posterUrl}
            onChange={(e) => setPosterUrl(e.target.value)}
            placeholder="URL Poster Gambar (HTTPS opsional)"
            className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-white"
          />
          <textarea
            rows={2}
            value={synopsis}
            onChange={(e) => setSynopsis(e.target.value)}
            placeholder="Sinopsis singkat..."
            className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-white"
          />
          <div className="grid grid-cols-3 gap-2">
            <input
              type="text"
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              placeholder="Genre"
              className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-white"
            />
            <input
              type="number"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              placeholder="Tahun"
              className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-white"
            />
            <select
              value={ageRating}
              onChange={(e) => setAgeRating(e.target.value as CinemaItem['ageRating'])}
              className="rounded-xl border border-white/15 bg-black/40 px-2 py-2 text-white"
            >
              <option value="SU">SU</option>
              <option value="7+">7+</option>
              <option value="13+">13+</option>
              <option value="17+">17+</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              value={durationSec}
              onChange={(e) => setDurationSec(e.target.value)}
              placeholder="Durasi (detik)"
              className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-white"
            />
            <input
              type="text"
              value={credit}
              onChange={(e) => setCredit(e.target.value)}
              placeholder="Kredit / Kreator"
              className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-white"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CINEMA_CATEGORIES.filter((c) => c !== 'Untukmu').map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => toggleCat(cat)}
                className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                  selectedCats.includes(cat) ? 'bg-emerald-600 text-white' : 'bg-white/10 text-slate-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <textarea
            rows={2}
            value={epLines}
            onChange={(e) => setEpLines(e.target.value)}
            placeholder="Episode opsional (1 baris per ep): Judul Ep|https://.../ep.mp4|300"
            className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-[11px] text-white"
          />

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 font-extrabold text-white hover:bg-emerald-500 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              <span>{editingId ? 'Simpan Perubahan' : 'Tambahkan Tontonan'}</span>
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-white/15 bg-white/5 px-3 text-slate-200"
              >
                Batal Edit
              </button>
            )}
          </div>
        </form>

        {/* Existing Admin Items */}
        <div className="border-t border-white/10 pt-3 space-y-2">
          <p className="text-[11px] font-bold text-slate-300">
            Konten Upload Admin ({adminItems.length})
          </p>
          {adminItems.length === 0 ? (
            <p className="text-[11px] text-slate-400">
              Belum ada upload tambahan. Gunakan formulir di atas untuk menambah Mini Drama atau Series orisinal.
            </p>
          ) : (
            adminItems.map((it) => (
              <div
                key={it.id}
                className="flex items-center justify-between gap-2 rounded-xl bg-white/5 px-3 py-2 text-xs"
              >
                <div className="min-w-0">
                  <p className="truncate font-bold">{it.title}</p>
                  <p className="truncate text-[10px] text-slate-400">
                    {it.genre} · {it.ageRating} · {it.episodes?.length || 1} Ep
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEdit(it)}
                    aria-label={`Edit ${it.title}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-600/25 text-sky-200"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteItem(it.id)}
                    aria-label={`Hapus ${it.title}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-600/25 text-rose-200"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
