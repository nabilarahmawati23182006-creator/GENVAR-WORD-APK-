import React, { useMemo, useRef, useState } from 'react';
import { ExternalLink, Globe, MapPin, Search, X } from 'lucide-react';
import { ALL_INDONESIAN_REGIONS_AZ, POPULAR_CITIES } from '../data/seedData';
import {
  WORLD_COUNTRIES_BY_LETTER,
  buildGoogleMapsSearchUrl,
} from '../data/worldCountriesAZ';
import { soundEngine } from '../utils/soundEngine';

interface CityPickerModalProps {
  isOpen: boolean;
  currentCity: string;
  onSelectCity: (city: string) => void;
  onClose: () => void;
  onOpenToast: (msg: string) => void;
}

/**
 * Full-screen "Wilayah & Negara Dunia A–Z" picker with direct Google Maps links.
 */
export const CityPickerModal: React.FC<CityPickerModalProps> = ({
  isOpen,
  currentCity,
  onSelectCity,
  onClose,
  onOpenToast,
}) => {
  const [mode, setMode] = useState<'indonesia' | 'dunia'>('indonesia');
  const [query, setQuery] = useState('');
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const filteredIdGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ALL_INDONESIAN_REGIONS_AZ;
    return ALL_INDONESIAN_REGIONS_AZ.map((g) => ({
      letter: g.letter,
      cities: g.cities.filter(
        (c) => c.name.toLowerCase().includes(q) || c.province.toLowerCase().includes(q)
      ),
    })).filter((g) => g.cities.length > 0);
  }, [query]);

  const filteredWorldGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return WORLD_COUNTRIES_BY_LETTER;
    return WORLD_COUNTRIES_BY_LETTER.map((g) => ({
      letter: g.letter,
      countries: g.countries.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.capital.toLowerCase().includes(q) ||
          c.region.toLowerCase().includes(q)
      ),
    })).filter((g) => g.countries.length > 0);
  }, [query]);

  if (!isOpen) return null;

  const choose = (name: string) => {
    soundEngine.playClick();
    onSelectCity(name);
    onClose();
  };

  const letters =
    mode === 'indonesia'
      ? ALL_INDONESIAN_REGIONS_AZ.map((g) => g.letter)
      : WORLD_COUNTRIES_BY_LETTER.map((g) => g.letter);

  return (
    <div
      className="fixed inset-0 z-[60] flex flex-col bg-white text-slate-900"
      role="dialog"
      aria-modal="true"
      aria-label="Wilayah Indonesia dan Negara Dunia A-Z"
    >
      <header className="relative flex items-center justify-center border-b border-slate-100 px-4 py-3.5 shrink-0">
        <h2 className="font-display text-base font-extrabold text-slate-950">
          {mode === 'indonesia' ? 'Wilayah Indonesia A–Z' : 'Negara Dunia A–Z'}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup pemilih wilayah"
          className="absolute right-3.5 flex h-9 w-9 items-center justify-center rounded-full hover:bg-slate-100"
        >
          <X className="h-5 w-5" />
        </button>
      </header>

      <div className="mx-auto w-full max-w-2xl px-4 pt-3 pb-2 space-y-3 shrink-0">
        {/* Dual Switch Tabs */}
        <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setMode('indonesia');
              setQuery('');
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-extrabold transition ${
              mode === 'indonesia'
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <MapPin className="h-3.5 w-3.5" />
            <span>Indonesia A–Z</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setMode('dunia');
              setQuery('');
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-extrabold transition ${
              mode === 'dunia'
                ? 'bg-sky-700 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Globe className="h-3.5 w-3.5" />
            <span>Negara Dunia A–Z</span>
          </button>
        </div>

        <div className="flex items-center gap-2 rounded-xl bg-slate-100 px-3.5 py-2.5">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              mode === 'indonesia'
                ? 'Cari kota / kabupaten di Indonesia...'
                : 'Cari negara, ibu kota, atau benua (A–Z)...'
            }
            className="flex-1 bg-transparent text-xs focus:outline-none"
          />
          {query && (
            <button type="button" onClick={() => setQuery('')}>
              <X className="h-3.5 w-3.5 text-slate-400" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenToast(`Lokasi aktif saat ini: ${currentCity}.`);
              onClose();
            }}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 py-2 text-xs font-extrabold text-slate-900 hover:bg-emerald-50 hover:border-emerald-300 transition"
          >
            <MapPin className="h-3.5 w-3.5 text-emerald-700" />
            <span className="truncate">Aktif: {currentCity}</span>
          </button>
          <a
            href={buildGoogleMapsSearchUrl(currentCity)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-sky-500 transition"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Buka Google Maps</span>
          </a>
        </div>

        {mode === 'indonesia' && !query && (
          <div className="space-y-1.5">
            <p className="text-[11px] font-bold text-slate-400">Wilayah populer</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {POPULAR_CITIES.map((city) => {
                const active = currentCity === city;
                return (
                  <button
                    key={city}
                    type="button"
                    onClick={() => choose(city)}
                    className={`rounded-xl py-2 text-xs font-bold transition ${
                      active
                        ? 'bg-emerald-700 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                    }`}
                  >
                    {city}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Scrollable A-Z Directory + Right Quick-Jump Rail */}
      <div className="relative mx-auto flex w-full max-w-2xl flex-1 overflow-hidden">
        <div className="flex-1 overflow-y-auto px-4 pb-10 pr-8">
          {mode === 'indonesia'
            ? filteredIdGroups.map((group) => (
                <div
                  key={group.letter}
                  ref={(el) => {
                    sectionRefs.current[group.letter] = el;
                  }}
                  className="mb-4"
                >
                  <p className="sticky top-0 bg-white py-1 text-xs font-extrabold text-emerald-700">
                    {group.letter}
                  </p>
                  <div className="divide-y divide-slate-100">
                    {group.cities.map((c) => {
                      const active = currentCity === c.name;
                      return (
                        <div
                          key={`${group.letter}-${c.name}`}
                          className="flex items-center justify-between gap-2 py-2.5 px-1 rounded-lg hover:bg-slate-50"
                        >
                          <button
                            type="button"
                            onClick={() => choose(c.name)}
                            className="flex-1 text-left min-w-0"
                          >
                            <p className={`text-sm font-bold truncate ${active ? 'text-emerald-700' : 'text-slate-900'}`}>
                              {c.name}
                            </p>
                            <p className="text-[11px] text-slate-400 truncate">{c.province}</p>
                          </button>
                          <a
                            href={buildGoogleMapsSearchUrl(`${c.name}, ${c.province}, Indonesia`)}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-[10px] font-bold text-sky-700 hover:bg-sky-100"
                          >
                            <MapPin className="h-3 w-3" />
                            <span>Maps</span>
                          </a>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
            : filteredWorldGroups.map((group) => (
                <div
                  key={group.letter}
                  ref={(el) => {
                    sectionRefs.current[group.letter] = el;
                  }}
                  className="mb-4"
                >
                  <p className="sticky top-0 bg-white py-1 text-xs font-extrabold text-sky-700">
                    {group.letter}
                  </p>
                  <div className="divide-y divide-slate-100">
                    {group.countries.map((c) => {
                      const active = currentCity === c.name;
                      return (
                        <div
                          key={c.code}
                          className="flex items-center justify-between gap-2 py-2.5 px-1 rounded-lg hover:bg-slate-50"
                        >
                          <button
                            type="button"
                            onClick={() => choose(c.name)}
                            className="flex flex-1 items-center gap-3 text-left min-w-0"
                          >
                            <span className="text-2xl leading-none shrink-0" aria-hidden="true">
                              {c.flag}
                            </span>
                            <div className="min-w-0">
                              <p className={`text-sm font-bold truncate ${active ? 'text-sky-700' : 'text-slate-900'}`}>
                                {c.name}
                              </p>
                              <p className="text-[11px] text-slate-400 truncate">
                                {c.capital} · {c.region}
                              </p>
                            </div>
                          </button>
                          <a
                            href={buildGoogleMapsSearchUrl(c.name)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-[10px] font-bold text-sky-700 hover:bg-sky-100"
                          >
                            <MapPin className="h-3 w-3" />
                            <span>Maps</span>
                          </a>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
        </div>

        {/* Right Edge A-Z Index Rail */}
        <div className="flex flex-col items-center justify-center gap-0.5 pr-1.5 text-[10px] font-extrabold text-slate-400 shrink-0 overflow-y-auto">
          {letters.map((letter) => (
            <button
              key={letter}
              type="button"
              onClick={() => {
                sectionRefs.current[letter]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="px-1 py-0.5 hover:text-emerald-700"
            >
              {letter}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
