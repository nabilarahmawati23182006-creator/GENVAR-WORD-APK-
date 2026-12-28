import React, { useMemo, useState } from 'react';
import {
  Flame,
  Heart,
  MapPin,
  Percent,
  Radio,
  Search,
  ShoppingBag,
  Utensils,
} from 'lucide-react';
import { LOCAL_CITY_CARDS } from '../data/seedData';
import { soundEngine } from '../utils/soundEngine';

interface LocalCityFeedProps {
  city: string;
  onOpenCityPicker: () => void;
  onOpenToast: (msg: string) => void;
}

const LOCAL_FILTERS = [
  { id: 'all', label: 'Semua', icon: MapPin },
  { id: 'Pesanan GO', label: 'Pesanan GO', icon: ShoppingBag },
  { id: 'Promo', label: 'Promo', icon: Percent },
  { id: 'Must Eat', label: 'Must Eat', icon: Utensils },
  { id: 'LIVE', label: 'LIVE', icon: Radio },
] as const;

/**
 * PDF 2 Ref 9: Full-screen responsive Local City Feed (e.g., Sukabumi) with:
 * - Search bar "Jelajahi makanan dan tempat di dekatmu" + dark 'Cari' button
 * - Capsule filter pills (Pesanan GO, Promo, Must Eat, LIVE)
 * - Dismissible guide card "Cara menjelajahi kotamu" with crimson 'Paham' button
 * - 3-column local content card grid
 */
export const LocalCityFeed: React.FC<LocalCityFeedProps> = ({
  city,
  onOpenCityPicker,
  onOpenToast,
}) => {
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [showGuide, setShowGuide] = useState(true);
  const [likedIds, setLikedIds] = useState<Set<string>>(() => new Set());

  const cards = useMemo(() => {
    const q = query.trim().toLowerCase();
    return LOCAL_CITY_CARDS.filter((c) => {
      const fOk = activeFilter === 'all' || c.filter === activeFilter;
      const qOk =
        !q || c.title.toLowerCase().includes(q) || c.creator.toLowerCase().includes(q) || c.tag.toLowerCase().includes(q);
      return fOk && qOk;
    });
  }, [query, activeFilter]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-28">
      <div className="mx-auto max-w-5xl px-3 sm:px-6 pt-3 space-y-3">
        {/* Local Search Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            soundEngine.playClick();
            onOpenToast(`Mencari tempat di ${city}: "${query || 'Semua rekomendasi'}"`);
          }}
          className="flex items-center gap-2 rounded-full border border-slate-200 bg-white pl-3.5 pr-1.5 py-1.5 shadow-xs"
        >
          <Search className="h-4 w-4 text-slate-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Jelajahi makanan dan tempat di dekat ${city}`}
            className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="submit"
            className="shrink-0 rounded-full bg-slate-950 px-4 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
          >
            Cari
          </button>
        </form>

        {/* Capsule Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {LOCAL_FILTERS.map((f) => {
            const Icon = f.icon;
            const active = activeFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setActiveFilter(f.id);
                }}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                  active
                    ? 'border-emerald-700 bg-emerald-700 text-white shadow-xs'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{f.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={onOpenCityPicker}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
          >
            <MapPin className="h-3.5 w-3.5" />
            <span>Ubah Kota / Negara</span>
          </button>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(city)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-800 hover:bg-sky-100"
          >
            <MapPin className="h-3.5 w-3.5 text-rose-600" />
            <span>Google Maps {city}</span>
          </a>
        </div>

        {/* Dismissible Onboarding Guide Card */}
        {showGuide && (
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-extrabold text-slate-950">
                Cara menjelajahi kotamu
              </h3>
              <span className="text-[11px] font-bold text-emerald-700">{city}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="flex items-start gap-2.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                  <Search className="h-3.5 w-3.5" />
                </span>
                <div>
                  <p className="font-bold text-slate-900">Cari</p>
                  <p className="text-[11px] text-slate-500">Temukan tempat, layanan, dan acara terdekat</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                  <ShoppingBag className="h-3.5 w-3.5" />
                </span>
                <div>
                  <p className="font-bold text-slate-900">Pesanan GO</p>
                  <p className="text-[11px] text-slate-500">Lihat pesanan, pemesanan, dan tiketmu</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                  <Percent className="h-3.5 w-3.5" />
                </span>
                <div>
                  <p className="font-bold text-slate-900">Promo</p>
                  <p className="text-[11px] text-slate-500">Lihat diskon eksklusif makan, hotel, dan aktivitas</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                  <Flame className="h-3.5 w-3.5" />
                </span>
                <div>
                  <p className="font-bold text-slate-900">Must Eat</p>
                  <p className="text-[11px] text-slate-500">Jelajahi tempat makan favorit warga setempat</p>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setShowGuide(false);
                }}
                className="rounded-full bg-rose-600 px-6 py-1.5 text-xs font-extrabold text-white hover:bg-rose-500 transition"
              >
                Paham
              </button>
            </div>
          </div>
        )}

        {/* 3-Column Local Content Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3.5">
          {cards.map((card) => {
            const isLiked = likedIds.has(card.id);
            return (
              <article
                key={card.id}
                className="overflow-hidden rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => onOpenToast(`Membuka "${card.title}" di ${city}`)}
                  className="relative aspect-[3/4] w-full p-2.5 flex flex-col justify-between text-left"
                  style={{
                    background: `linear-gradient(155deg, ${card.gradient[0]}, ${card.gradient[1]}, ${card.gradient[2]})`,
                  }}
                >
                  <span className="inline-flex w-fit items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[9px] font-bold text-white backdrop-blur-xs">
                    {card.tag}
                  </span>
                  <div className="space-y-1">
                    {card.priceLabel && (
                      <span className="inline-block rounded bg-emerald-500/90 px-1.5 py-0.5 text-[9px] font-extrabold text-slate-950">
                        {card.priceLabel}
                      </span>
                    )}
                    <p className="line-clamp-2 text-[11px] sm:text-xs font-extrabold text-white leading-snug drop-shadow">
                      {card.title}
                    </p>
                  </div>
                </button>
                <div className="flex items-center justify-between px-2.5 py-2 text-[10px]">
                  <span className="truncate font-semibold text-slate-600">{card.creator}</span>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setLikedIds((prev) => {
                        const next = new Set(prev);
                        if (next.has(card.id)) next.delete(card.id);
                        else next.add(card.id);
                        return next;
                      });
                    }}
                    className="inline-flex items-center gap-0.5 text-slate-500 hover:text-rose-600 shrink-0"
                  >
                    <Heart
                      className={`h-3 w-3 ${isLiked ? 'fill-rose-500 text-rose-500' : ''}`}
                    />
                    <span className="tabular-nums font-bold">
                      {card.likes + (isLiked ? 1 : 0)}
                    </span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};
