import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  ExternalLink,
  Hash,
  MapPin,
  MoreHorizontal,
  Music2,
  Play,
  Radio,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  HASHTAG_DIRECTORY,
  NEARBY_GPS_PLACES,
  type GpsPlaceItem,
  type HashtagEntry,
} from '../data/liveGifts1000';
import { buildGoogleMapsSearchUrl } from '../data/worldCountriesAZ';
import { soundEngine } from '../utils/soundEngine';
import type { FeedPost } from '../types';

export type DiscoveryTabKey = 'Tanya' | 'Video' | 'LIVE' | 'Foto' | 'Suara' | 'Tempat' | 'Tagar';

interface HashtagPlaceSearchViewProps {
  isOpen: boolean;
  initialQuery: string;
  initialTab?: DiscoveryTabKey;
  posts: FeedPost[];
  onClose: () => void;
  onCreateWithTag: (tag: string) => void;
  onCreateWithLocation: (location: string) => void;
  onOpenAiCopilot: () => void;
  onOpenToast: (msg: string) => void;
}

const TABS: DiscoveryTabKey[] = ['Tanya', 'Video', 'LIVE', 'Foto', 'Suara', 'Tempat', 'Tagar'];

export const HashtagPlaceSearchView: React.FC<HashtagPlaceSearchViewProps> = ({
  isOpen,
  initialQuery,
  initialTab = 'Tagar',
  posts,
  onClose,
  onCreateWithTag,
  onCreateWithLocation,
  onOpenAiCopilot,
  onOpenToast,
}) => {
  const [query, setQuery] = useState(initialQuery || 'GENVAR');
  const [activeTab, setActiveTab] = useState<DiscoveryTabKey>(initialTab);
  const [selectedPlace, setSelectedPlace] = useState<GpsPlaceItem | null>(null);
  const [selectedTag, setSelectedTag] = useState<HashtagEntry | null>(null);

  const normalizedQ = query.trim().toLowerCase().replace(/^#/, '');

  const filteredHashtags = useMemo(() => {
    if (!normalizedQ) return HASHTAG_DIRECTORY;
    const matched = HASHTAG_DIRECTORY.filter(
      (h) => h.tag.toLowerCase().includes(normalizedQ) || h.category.toLowerCase().includes(normalizedQ)
    );
    return matched.length > 0 ? matched : HASHTAG_DIRECTORY;
  }, [normalizedQ]);

  const filteredPlaces = useMemo(() => {
    if (!normalizedQ) return NEARBY_GPS_PLACES;
    const matched = NEARBY_GPS_PLACES.filter(
      (p) =>
        p.name.toLowerCase().includes(normalizedQ) ||
        p.category.toLowerCase().includes(normalizedQ) ||
        p.city.toLowerCase().includes(normalizedQ)
    );
    return matched.length > 0 ? matched : NEARBY_GPS_PLACES.slice(0, 1);
  }, [normalizedQ]);

  const matchingPosts = useMemo(() => {
    if (!normalizedQ) return posts.slice(0, 8);
    const list = posts.filter(
      (p) =>
        p.caption.toLowerCase().includes(normalizedQ) ||
        p.author.toLowerCase().includes(normalizedQ) ||
        p.location.toLowerCase().includes(normalizedQ) ||
        p.hashtags?.some((t) => t.toLowerCase().includes(normalizedQ))
    );
    return list.length > 0 ? list : posts.slice(0, 6);
  }, [posts, normalizedQ]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[64] flex flex-col bg-white text-slate-900"
      role="dialog"
      aria-modal="true"
      aria-label="Pencarian Tagar dan Tempat GENVAR WORD"
    >
      {/* Top Search Header */}
      <header className="shrink-0 border-b border-slate-100 bg-white">
        <div className="mx-auto flex w-full max-w-3xl items-center gap-2 px-3 py-2.5">
          <button
            type="button"
            onClick={onClose}
            aria-label="Kembali"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full hover:bg-slate-100"
          >
            <ArrowLeft className="h-5 w-5 text-slate-800" />
          </button>

          <div className="flex flex-1 items-center gap-2 rounded-full bg-slate-100 pl-3.5 pr-2 py-2">
            <Search className="h-4 w-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari tagar, tempat, video, atau LIVE..."
              className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm font-bold text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Hapus teks pencarian"
                className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-slate-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => onOpenToast('Filter pencarian lanjutan & riwayat aktif.')}
            aria-label="Menu lainnya"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full hover:bg-slate-100"
          >
            <MoreHorizontal className="h-5 w-5 text-slate-700" />
          </button>
        </div>

        {/* Scrollable Horizontal Tabs: Tanya | Video | LIVE | Foto | Suara | Tempat | Tagar */}
        <nav className="mx-auto flex w-full max-w-3xl items-center gap-5 overflow-x-auto px-4 scrollbar-hide">
          {TABS.map((tab) => {
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setActiveTab(tab);
                  setSelectedPlace(null);
                  setSelectedTag(null);
                }}
                className={`relative shrink-0 pb-2.5 pt-1 text-xs sm:text-sm transition ${
                  active ? 'font-extrabold text-[#047857]' : 'font-semibold text-slate-500 hover:text-slate-800'
                }`}
              >
                {tab}
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-[3px] rounded-full bg-[#059669]" />
                )}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Body */}
      <div className="mx-auto w-full max-w-3xl flex-1 overflow-y-auto px-4 py-3 pb-16">
        {/* ── TAB TAGAR (Hashtag Directory) ── */}
        {activeTab === 'Tagar' && !selectedTag && (
          <div className="divide-y divide-slate-100">
            {filteredHashtags.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between gap-3 py-3"
              >
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSelectedTag(entry);
                  }}
                  className="flex flex-1 items-center gap-3 text-left min-w-0"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 text-[#047857]">
                    <Hash className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-extrabold text-slate-900">
                      #{entry.tag}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {entry.postsLabel} · <span className="text-[#059669] font-semibold">{entry.viewsLabel}</span>
                    </p>
                  </div>
                </button>

                {/* Emerald Gradient Quick Camera Record Button */}
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onCreateWithTag(`#${entry.tag}`);
                  }}
                  aria-label={`Rekam dengan tagar #${entry.tag}`}
                  className="flex h-9 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-[#059669] to-[#10b981] text-white shadow-sm hover:brightness-110 transition"
                >
                  <Camera className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Selected Tag Detail Gallery */}
        {activeTab === 'Tagar' && selectedTag && (
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
              <div>
                <button
                  type="button"
                  onClick={() => setSelectedTag(null)}
                  className="mb-1 inline-flex items-center gap-1 text-[11px] font-bold text-[#059669]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke daftar tagar
                </button>
                <h3 className="text-lg font-black text-slate-900">#{selectedTag.tag}</h3>
                <p className="text-xs text-slate-500">
                  {selectedTag.postsLabel} · {selectedTag.viewsLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onCreateWithTag(`#${selectedTag.tag}`)}
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#047857] to-[#10b981] px-4 py-2 text-xs font-extrabold text-white shadow-md"
              >
                <Camera className="h-4 w-4" />
                <span>Pakai Tagar</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {matchingPosts.map((p) => (
                <div
                  key={p.id}
                  className="relative aspect-[3/4] overflow-hidden rounded-2xl p-3 text-white flex flex-col justify-end"
                  style={{
                    background: `linear-gradient(155deg, ${p.gradient[0]}, ${p.gradient[1]}, ${p.gradient[2]})`,
                  }}
                >
                  <p className="line-clamp-2 text-[11px] font-extrabold leading-snug">{p.caption}</p>
                  <p className="mt-1 text-[10px] text-white/80">
                    {p.author} · {p.viewCount}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── TAB TEMPAT (GPS Place Cards) ── */}
        {activeTab === 'Tempat' && !selectedPlace && (
          <div className="space-y-2.5">
            {filteredPlaces.map((place) => (
              <button
                key={place.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSelectedPlace(place);
                }}
                className="flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-white p-3 text-left shadow-xs hover:border-emerald-200 transition"
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="truncate text-sm font-extrabold text-slate-900">
                    {place.name}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {place.category} · <span className="font-bold text-[#059669]">{place.distanceLabel}</span>
                  </p>
                  <p className="text-[11px] text-slate-400">{place.postsCount}</p>
                </div>

                {/* Rounded Thumbnail with Emerald Location Badge */}
                <div
                  className="relative flex h-16 w-20 shrink-0 items-center justify-center rounded-xl text-2xl text-white shadow-sm overflow-hidden"
                  style={{
                    background: `linear-gradient(135deg, ${place.gradient[0]}, ${place.gradient[1]})`,
                  }}
                >
                  <span>{place.icon}</span>
                  <span className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#059669] shadow">
                    <MapPin className="h-3 w-3" />
                  </span>
                </div>
              </button>
            ))}

            <p className="py-6 text-center text-xs font-medium text-slate-400">
              Tidak ada hasil lainnya
            </p>
          </div>
        )}

        {/* Selected Place Detail View */}
        {activeTab === 'Tempat' && selectedPlace && (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => setSelectedPlace(null)}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#059669]"
            >
              <ArrowLeft className="h-4 w-4" /> Kembali ke daftar tempat
            </button>

            <div
              className="rounded-3xl p-5 text-white shadow-lg"
              style={{
                background: `linear-gradient(135deg, ${selectedPlace.gradient[0]}, ${selectedPlace.gradient[1]})`,
              }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold">
                    <MapPin className="h-3 w-3" /> {selectedPlace.distanceLabel} dari Anda
                  </span>
                  <h3 className="mt-2 text-lg font-black">{selectedPlace.name}</h3>
                  <p className="text-xs text-white/85">{selectedPlace.category}</p>
                  <p className="mt-1 text-[11px] text-white/75">{selectedPlace.address}</p>
                </div>
                <span className="text-4xl">{selectedPlace.icon}</span>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onCreateWithLocation(selectedPlace.name)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-extrabold text-[#047857] shadow"
                >
                  <Camera className="h-4 w-4" />
                  <span>Gunakan Lokasi Ini</span>
                </button>
                <a
                  href={buildGoogleMapsSearchUrl(`${selectedPlace.name} ${selectedPlace.city}`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/40 bg-black/25 px-4 py-2 text-xs font-bold text-white"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Buka Google Maps</span>
                </a>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-extrabold text-slate-900">Galeri Konten di Lokasi Ini</h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {matchingPosts.slice(0, 6).map((p) => (
                  <div
                    key={p.id}
                    className="aspect-[3/4] rounded-2xl p-3 text-white flex flex-col justify-end"
                    style={{
                      background: `linear-gradient(155deg, ${p.gradient[0]}, ${p.gradient[1]}, ${p.gradient[2]})`,
                    }}
                  >
                    <p className="line-clamp-2 text-[11px] font-bold">{p.caption}</p>
                    <p className="mt-1 text-[10px] text-white/80">{p.viewCount}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── TAB TANYA ── */}
        {activeTab === 'Tanya' && (
          <div className="space-y-4 py-4">
            <div className="rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-5">
              <div className="flex items-center gap-2 text-[#047857]">
                <Sparkles className="h-5 w-5" />
                <h3 className="text-sm font-black">Tanya seputar &ldquo;{query || 'GENVAR'}&rdquo;</h3>
              </div>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Temukan ringkasan cepat tentang kreator, tagar viral, lokasi Sukabumi & global, hingga produk unggulan GENVARMART.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAiCopilot();
                }}
                className="mt-3 rounded-full bg-gradient-to-r from-[#047857] to-[#10b981] px-4 py-2 text-xs font-extrabold text-white"
              >
                Buka Asisten Cerdas
              </button>
            </div>
          </div>
        )}

        {/* ── TAB VIDEO / FOTO / LIVE / SUARA ── */}
        {(activeTab === 'Video' || activeTab === 'Foto' || activeTab === 'LIVE' || activeTab === 'Suara') && (
          <div className="space-y-3">
            {activeTab === 'Suara' ? (
              <div className="divide-y divide-slate-100">
                {['Aku tersungkur merindu', 'Cahaya Hijau Emerald', 'Senja di Pelabuhan Ratu', 'Remix JJ 2026'].map(
                  (track) => (
                    <div key={track} className="flex items-center justify-between py-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#059669]">
                          <Music2 className="h-5 w-5" />
                        </span>
                        <div>
                          <p className="text-xs sm:text-sm font-extrabold text-slate-900">{track}</p>
                          <p className="text-[11px] text-slate-500">Audio trending · Siap dipakai</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onCreateWithTag(`#suara`)}
                        className="rounded-full bg-[#059669] px-3 py-1.5 text-[11px] font-bold text-white"
                      >
                        Pakai
                      </button>
                    </div>
                  )
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {matchingPosts.map((p) => (
                  <div
                    key={p.id}
                    className="relative aspect-[3/4] overflow-hidden rounded-2xl p-3 text-white flex flex-col justify-between"
                    style={{
                      background: `linear-gradient(155deg, ${p.gradient[0]}, ${p.gradient[1]}, ${p.gradient[2]})`,
                    }}
                  >
                    <span className="inline-flex w-fit items-center gap-1 rounded-full bg-black/40 px-2 py-0.5 text-[10px] font-bold">
                      {activeTab === 'LIVE' ? (
                        <>
                          <Radio className="h-3 w-3 text-emerald-300" /> LIVE
                        </>
                      ) : (
                        <>
                          <Play className="h-3 w-3" /> {p.viewCount}
                        </>
                      )}
                    </span>
                    <div>
                      <p className="line-clamp-2 text-[11px] font-extrabold">{p.caption}</p>
                      <p className="mt-0.5 text-[10px] text-white/80">{p.author}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
