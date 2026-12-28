import React, { useMemo, useState } from 'react';
import { Check, ChevronLeft, Globe, Languages, Search } from 'lucide-react';
import {
  filterLanguages,
  findLanguageEntry,
  getUiDict,
  INTERNATIONAL_LANGUAGES,
  REGIONAL_LANGUAGES,
  type LanguageEntry,
} from '../../data/languages';
import type { FullAccountSettings } from '../../types/account';
import { soundEngine } from '../../utils/soundEngine';

interface LanguageCenterModalProps {
  isOpen: boolean;
  settings: FullAccountSettings;
  onClose: () => void;
  onSave: (patch: Partial<FullAccountSettings>) => Promise<void> | void;
  onToast: (msg: string) => void;
}

export const LanguageCenterModal: React.FC<LanguageCenterModalProps> = ({
  isOpen,
  settings,
  onClose,
  onSave,
  onToast,
}) => {
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<'all' | 'internasional' | 'daerah'>('all');
  const [activeTarget, setActiveTarget] = useState<'language' | 'contentLanguage' | 'subtitleLanguage' | 'audioLanguage' | 'notificationLanguage'>('language');

  const list = useMemo(() => filterLanguages(query, scope), [query, scope]);
  const selectedCode = settings[activeTarget] || 'id';
  const activeEntry = findLanguageEntry(settings.language || 'id');
  const dict = getUiDict(settings.language || 'id');

  if (!isOpen) return null;

  const targetTabs: { id: typeof activeTarget; label: string }[] = [
    { id: 'language', label: 'Aplikasi' },
    { id: 'contentLanguage', label: 'Konten' },
    { id: 'subtitleLanguage', label: 'Subtitle' },
    { id: 'audioLanguage', label: 'Audio' },
    { id: 'notificationLanguage', label: 'Notifikasi' },
  ];

  const handleSelect = async (lang: LanguageEntry) => {
    soundEngine.playClick();
    await onSave({ [activeTarget]: lang.code });
    const nextDict = getUiDict(activeTarget === 'language' ? lang.code : settings.language);
    onToast(`${nextDict.appliedToast}: ${lang.nativeName} (${lang.indonesianName})`);
  };

  return (
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center bg-black/60 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Pusat Bahasa Global"
    >
      <div className="flex h-full sm:max-h-[90dvh] w-full sm:max-w-[540px] flex-col bg-slate-50 text-slate-900 sm:rounded-3xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between bg-white px-4 py-3.5 border-b border-slate-200 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            aria-label={dict.back}
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-slate-100"
          >
            <ChevronLeft className="h-5 w-5 text-slate-800" />
          </button>
          <div className="text-center">
            <h2 className="font-display text-sm font-extrabold text-slate-950">Pusat Bahasa Global</h2>
            <p className="text-[11px] text-slate-500">
              {INTERNATIONAL_LANGUAGES.length} Internasional · {REGIONAL_LANGUAGES.length} Bahasa Daerah
            </p>
          </div>
          <Globe className="h-5 w-5 text-emerald-700" />
        </div>

        {/* Live Translated Preview Card */}
        <div
          dir={activeEntry.rtl ? 'rtl' : 'ltr'}
          className="mx-4 mt-3 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-700 to-teal-700 p-3.5 text-white shadow-sm shrink-0"
        >
          <div className="flex items-center justify-between gap-2 text-[10px] font-bold text-emerald-100">
            <span>Pratinjau Langsung · {activeEntry.nativeName}</span>
            <span className="rounded-md bg-white/15 px-2 py-0.5">
              {activeEntry.translationStatus === 'penuh'
                ? 'Terjemahan Penuh'
                : activeEntry.translationStatus === 'dasar'
                ? 'Terjemahan Dasar + Fallback ID'
                : 'Fallback ke Bahasa Indonesia'}
            </span>
          </div>
          <p className="mt-1.5 text-xs font-semibold leading-snug">{dict.welcomeSample}</p>
        </div>

        {/* Target selectors (App / Content / Subtitle / Audio / Notification) */}
        <div className="px-4 pt-3 shrink-0 space-y-2.5">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {targetTabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setActiveTarget(t.id);
                }}
                className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold border transition ${
                  activeTarget === t.id
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300'
                }`}
              >
                {t.label}: {findLanguageEntry(settings[t.id] || 'id').code.toUpperCase()}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between rounded-xl bg-white border border-slate-200 px-3 py-2">
            <span className="flex items-center gap-2 text-xs font-semibold text-slate-800">
              <Languages className="h-4 w-4 text-emerald-700" />
              Terjemahan otomatis konten &amp; komentar
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={settings.autoTranslate}
              onClick={() => void onSave({ autoTranslate: !settings.autoTranslate })}
              className={`h-6 w-11 rounded-full transition p-0.5 ${
                settings.autoTranslate ? 'bg-emerald-700' : 'bg-slate-300'
              }`}
            >
              <span
                className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  settings.autoTranslate ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Search & Scope Filter */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={dict.searchLanguage}
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs font-medium text-slate-900 focus:border-emerald-600 focus:outline-none"
              />
            </div>
            <div className="flex rounded-xl border border-slate-200 bg-white p-0.5 text-[11px] font-bold">
              {[
                { id: 'all' as const, label: 'Semua' },
                { id: 'internasional' as const, label: 'Dunia' },
                { id: 'daerah' as const, label: 'Daerah' },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setScope(s.id)}
                  className={`rounded-lg px-2 py-1.5 transition ${
                    scope === s.id ? 'bg-emerald-700 text-white' : 'text-slate-600'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Scrollable Language List */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
          {list.length === 0 ? (
            <p className="py-10 text-center text-xs text-slate-500">
              Tidak ada bahasa yang cocok dengan pencarian &ldquo;{query}&rdquo;.
            </p>
          ) : (
            list.map((lang) => {
              const selected = lang.code === selectedCode;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => void handleSelect(lang)}
                  className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition ${
                    selected
                      ? 'border-emerald-600 bg-emerald-50 shadow-xs'
                      : 'border-slate-200 bg-white hover:border-emerald-300'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    {lang.flagEmoji ? (
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-lg" aria-hidden="true">
                        {lang.flagEmoji}
                      </span>
                    ) : (
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 border border-emerald-200 text-[10px] font-extrabold text-emerald-800">
                        {lang.regionLabel}
                      </span>
                    )}
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-bold text-slate-900">
                        {lang.nativeName}{' '}
                        <span className="text-xs font-medium text-slate-500">
                          · {lang.indonesianName}
                        </span>
                      </span>
                      <span className="block truncate text-[11px] text-slate-500">
                        {lang.code.toUpperCase()} · {lang.regionDetail}
                      </span>
                    </span>
                  </span>
                  <span className="flex items-center gap-2 shrink-0">
                    {lang.translationStatus !== 'penuh' && (
                      <span className="text-[10px] font-semibold text-slate-400">
                        {lang.translationStatus === 'dasar' ? 'Dasar' : 'Fallback ID'}
                      </span>
                    )}
                    {selected && (
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-700 text-white">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
