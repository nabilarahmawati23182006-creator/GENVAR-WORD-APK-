import React, { useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Edit3,
  Search,
  ShoppingBag,
  Store,
} from 'lucide-react';
import { SHOP_SEARCH_SUGGESTIONS } from '../data/seedData';
import { LiveDeviceCameraModal } from './LiveDeviceCameraModal';
import { soundEngine } from '../utils/soundEngine';

interface ShopSearchOverlayProps {
  isOpen: boolean;
  initialQuery?: string;
  onClose: () => void;
  onSelectQuery: (query: string) => void;
  onOpenToast: (msg: string) => void;
}

/**
 * PDF 1 Ref 1: Full-screen white Shop Search page with:
 * - Back arrow, gray rounded search bar with Camera icon, crimson 'Cari' button
 * - 'Anda mungkin suka' 2-column suggestion grid with square/round thumbnails
 * - Centered 'Tanggapan' button with edit icon at the bottom
 */
export const ShopSearchOverlay: React.FC<ShopSearchOverlayProps> = ({
  isOpen,
  initialQuery = '',
  onClose,
  onSelectQuery,
  onOpenToast,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [camOpen, setCamOpen] = useState(false);

  if (!isOpen) return null;

  const runSearch = (term: string) => {
    soundEngine.playClick();
    onSelectQuery(term);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex flex-col bg-white text-slate-900"
      role="dialog"
      aria-modal="true"
      aria-label="Pencarian Toko GENVAR WORD"
    >
      {/* Top Bar */}
      <header className="mx-auto flex w-full max-w-4xl items-center gap-2 px-3 py-3 border-b border-slate-100 shrink-0">
        <button
          type="button"
          onClick={onClose}
          aria-label="Kembali ke Toko"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full hover:bg-slate-100"
        >
          <ArrowLeft className="h-5 w-5 text-slate-900" />
        </button>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runSearch(query.trim());
          }}
          className="flex flex-1 items-center gap-2 rounded-full bg-slate-100 pl-3.5 pr-2 py-2"
        >
          <Search className="h-4 w-4 text-slate-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="termos mini air panas"
            className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            autoFocus
          />
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setCamOpen(true);
            }}
            aria-label="Cari produk dengan kamera"
            className="p-1 text-slate-500 hover:text-rose-600"
          >
            <Camera className="h-4 w-4" />
          </button>
        </form>

        <button
          type="button"
          onClick={() => runSearch(query.trim())}
          className="shrink-0 px-2 text-sm font-extrabold text-rose-600 hover:text-rose-500"
        >
          Cari
        </button>
      </header>

      {/* Body: Anda mungkin suka 2-column grid */}
      <div className="mx-auto w-full max-w-4xl flex-1 overflow-y-auto px-4 py-4">
        <h3 className="mb-3 text-sm font-extrabold text-slate-950">Anda mungkin suka</h3>

        <div className="grid grid-cols-2 gap-3">
          {SHOP_SEARCH_SUGGESTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => runSearch(item.query)}
              className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50/60 p-2 text-left hover:border-emerald-200 hover:bg-emerald-50/40 transition"
            >
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center text-white shadow-xs ${
                  item.isStore ? 'rounded-full' : 'rounded-lg'
                }`}
                style={{ backgroundColor: item.accentColor }}
              >
                {item.isStore ? (
                  <Store className="h-4 w-4" />
                ) : (
                  <ShoppingBag className="h-4 w-4" />
                )}
              </span>
              <span className="line-clamp-2 text-xs font-semibold text-slate-800 leading-snug">
                {item.label}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenToast('Terima kasih! Masukan saran pencarian Toko berhasil dikirim.');
            }}
            className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>Tanggapan</span>
          </button>
        </div>
      </div>
      <LiveDeviceCameraModal
        isOpen={camOpen}
        context="shop_search"
        onClose={() => setCamOpen(false)}
        onCapture={(res) => {
          const term = res.aiQuery || res.aiText || query.trim();
          if (term) {
            setQuery(term);
            onOpenToast(`Kamera AI menemukan: "${term}"`);
            runSearch(term);
          }
        }}
        onOpenToast={onOpenToast}
      />
    </div>
  );
};
