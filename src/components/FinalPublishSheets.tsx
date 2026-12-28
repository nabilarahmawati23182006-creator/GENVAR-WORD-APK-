import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  ChevronRight,
  Download,
  ExternalLink,
  Eye,
  Film,
  Globe2,
  Info,
  Languages,
  LayoutTemplate,
  Link2,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Repeat2,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { NEARBY_GPS_PLACES, type GpsPlaceItem } from '../data/liveGifts1000';
import { buildGoogleMapsSearchUrl } from '../data/worldCountriesAZ';
import { soundEngine } from '../utils/soundEngine';

const EmeraldSwitch: React.FC<{ checked: boolean; onChange: (v: boolean) => void; label: string }> = ({
  checked,
  onChange,
  label,
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={() => {
      soundEngine.playClick();
      onChange(!checked);
    }}
    className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
      checked ? 'bg-gradient-to-r from-[#059669] to-[#10b981]' : 'bg-slate-200'
    }`}
  >
    <span
      className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
        checked ? 'left-[22px]' : 'left-0.5'
      }`}
    />
  </button>
);

/* ── Layar 1 Final: Tambahkan Lokasi GPS (Multi-Select & Search) ── */
export const LocationPickerModal: React.FC<{
  isOpen: boolean;
  selectedLocations: string[];
  onClose: () => void;
  onSave: (locations: string[]) => void;
  onOpenToast?: (msg: string) => void;
}> = ({ isOpen, selectedLocations, onClose, onSave, onOpenToast }) => {
  const [query, setQuery] = useState('');
  const [multiMode, setMultiMode] = useState(selectedLocations.length > 1);
  const [picked, setPicked] = useState<string[]>(selectedLocations);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return NEARBY_GPS_PLACES;
    return NEARBY_GPS_PLACES.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.address.toLowerCase().includes(q)
    );
  }, [query]);

  if (!isOpen) return null;

  const togglePlace = (place: GpsPlaceItem) => {
    soundEngine.playClick();
    if (multiMode) {
      setPicked((prev) =>
        prev.includes(place.name) ? prev.filter((x) => x !== place.name) : [...prev, place.name]
      );
    } else {
      onSave([place.name]);
      onOpenToast?.(`Lokasi "${place.name}" ditambahkan!`);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex flex-col bg-white text-slate-900"
      role="dialog"
      aria-modal="true"
      aria-label="Tambahkan lokasi"
    >
      {/* Header */}
      <header className="flex items-center justify-between border-b border-slate-100 px-3 py-3 shrink-0">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup pemilih lokasi"
          className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-slate-100"
        >
          <X className="h-5 w-5 text-slate-800" />
        </button>
        <h2 className="text-sm font-extrabold text-slate-900">Tambahkan lokasi</h2>
        {multiMode ? (
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onSave(picked);
              onOpenToast?.(`${picked.length} lokasi dipasang ke postingan.`);
              onClose();
            }}
            className="rounded-full bg-[#059669] px-3 py-1.5 text-xs font-extrabold text-white"
          >
            Selesai ({picked.length})
          </button>
        ) : (
          <span className="w-9" />
        )}
      </header>

      {/* Search bar + Multi-select toggle */}
      <div className="space-y-2.5 border-b border-slate-100 px-4 py-3 shrink-0">
        <div className="flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2.5">
          <Search className="h-4 w-4 text-slate-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari lokasi"
            className="flex-1 bg-transparent text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-slate-400 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setMultiMode((v) => !v);
          }}
          className={`inline-flex items-center gap-2 text-xs font-extrabold transition ${
            multiMode ? 'text-[#047857]' : 'text-[#059669]'
          }`}
        >
          <span
            className={`flex h-4 w-4 items-center justify-center rounded border ${
              multiMode ? 'border-[#059669] bg-[#059669] text-white' : 'border-[#059669] text-transparent'
            }`}
          >
            <Check className="h-3 w-3" />
          </span>
          <span>Pilih lebih dari satu</span>
        </button>
      </div>

      {/* Nearby Places List */}
      <div className="flex-1 overflow-y-auto px-4 py-2 pb-10">
        {filtered.map((place) => {
          const isPicked = picked.includes(place.name);
          return (
            <div
              key={place.id}
              className="flex items-center gap-3 border-b border-slate-100 py-3"
            >
              <button
                type="button"
                onClick={() => togglePlace(place)}
                className="flex flex-1 items-center gap-3 text-left min-w-0"
              >
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg text-white shadow-xs"
                  style={{ background: `linear-gradient(135deg, ${place.gradient[0]}, ${place.gradient[1]})` }}
                >
                  {place.icon}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs sm:text-sm font-extrabold text-slate-900">
                    {place.name}
                  </p>
                  <p className="truncate text-[11px] text-slate-500">
                    <span className="font-semibold text-[#059669]">{place.distanceLabel}</span> · {place.address}
                  </p>
                </div>
                {multiMode && (
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                      isPicked ? 'border-[#059669] bg-[#059669] text-white' : 'border-slate-300'
                    }`}
                  >
                    {isPicked && <Check className="h-3 w-3" />}
                  </span>
                )}
              </button>
              <a
                href={buildGoogleMapsSearchUrl(`${place.name} ${place.city}`)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Buka ${place.name} di Google Maps`}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 text-[#047857] hover:bg-emerald-100"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="py-12 text-center text-xs text-slate-500">
            Lokasi tidak ditemukan. Coba kata kunci lain seperti <span className="font-bold text-[#059669]">Pelabuhan Ratu</span> atau <span className="font-bold text-[#059669]">Cicatih</span>.
          </div>
        )}
      </div>
    </div>
  );
};

/* ── Layar 2 Final: Siapa yang Dapat Melihat Postingan Ini ── */
export const PrivacyBottomSheet: React.FC<{
  isOpen: boolean;
  value: 'Semua orang' | 'Teman' | 'Hanya Anda';
  onClose: () => void;
  onChange: (v: 'Semua orang' | 'Teman' | 'Hanya Anda') => void;
}> = ({ isOpen, value, onClose, onChange }) => {
  if (!isOpen) return null;

  const options: {
    key: 'Semua orang' | 'Teman' | 'Hanya Anda';
    title: string;
    subtitle: string;
    icon: React.FC<{ className?: string }>;
  }[] = [
    {
      key: 'Semua orang',
      title: 'Semua orang',
      subtitle: 'Tampil di Beranda Saran, Global & Pencarian GENVAR WORD',
      icon: Globe2,
    },
    {
      key: 'Teman',
      title: 'Teman',
      subtitle: 'Pengikut yang Anda ikuti balik · 480 teman',
      icon: Users,
    },
    {
      key: 'Hanya Anda',
      title: 'Hanya Anda',
      subtitle: 'Hanya tersimpan di tab pribadi profil Anda',
      icon: Lock,
    },
  ];

  return (
    <div className="fixed inset-0 z-[72] flex items-end justify-center bg-black/50 backdrop-blur-[2px]">
      <div className="w-full max-w-lg rounded-t-3xl bg-white px-5 pb-7 pt-4 text-slate-900 shadow-2xl">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-200" />
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-slate-900">Siapa yang dapat melihat postingan ini</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup privasi"
            className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-slate-100"
          >
            <X className="h-4 w-4 text-slate-600" />
          </button>
        </div>

        <div className="space-y-1.5">
          {options.map((opt) => {
            const Icon = opt.icon;
            const active = value === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onChange(opt.key);
                  onClose();
                }}
                className={`flex w-full items-center gap-3 rounded-2xl border px-3.5 py-3 text-left transition ${
                  active ? 'border-[#059669] bg-emerald-50/70' : 'border-slate-100 hover:bg-slate-50'
                }`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    active ? 'bg-[#059669] text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm font-extrabold text-slate-900">{opt.title}</p>
                  <p className="text-[11px] text-slate-500">{opt.subtitle}</p>
                </div>
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                    active ? 'border-[#059669]' : 'border-slate-300'
                  }`}
                >
                  {active && <span className="h-2.5 w-2.5 rounded-full bg-[#059669]" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ── Layar 3 Final: Menu Tautkan (LIVE Events, Produk & Efek) ── */
export const LinkEventSheet: React.FC<{
  isOpen: boolean;
  linkedValue: string;
  onClose: () => void;
  onSelect: (label: string) => void;
}> = ({ isOpen, linkedValue, onClose, onSelect }) => {
  if (!isOpen) return null;

  const links = [
    {
      label: 'LIVE Events — Siaran Spesial Hari Ini',
      subtitle: 'Posting link langsung ke jadwal LIVE Anda',
      icon: Calendar,
      tag: 'LIVE',
    },
    {
      label: 'Produk GENVARMART — Promo Diskon Ongkir',
      subtitle: 'Tautkan keranjang kuning / produk toko Anda',
      icon: Link2,
      tag: 'TOKO',
    },
    {
      label: 'Efek AR — Emerald Glow HD',
      subtitle: 'Ajak penonton memakai efek & template ini',
      icon: Sparkles,
      tag: 'EFEK',
    },
    {
      label: 'Tidak ada tautan tambahan',
      subtitle: 'Lepaskan tautan dari postingan',
      icon: X,
      tag: '',
    },
  ];

  return (
    <div className="fixed inset-0 z-[72] flex items-end justify-center bg-black/50 backdrop-blur-[2px]">
      <div className="w-full max-w-lg rounded-t-3xl bg-white px-5 pb-7 pt-4 text-slate-900 shadow-2xl">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-200" />
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-slate-900">Tautkan</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup menu tautkan"
            className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-slate-100"
          >
            <X className="h-4 w-4 text-slate-600" />
          </button>
        </div>

        <div className="space-y-2">
          {links.map((item) => {
            const Icon = item.icon;
            const active = linkedValue === item.label;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onSelect(item.tag ? item.label : '');
                  onClose();
                }}
                className={`flex w-full items-center gap-3 rounded-2xl border px-3.5 py-3 text-left transition ${
                  active ? 'border-[#059669] bg-emerald-50/70' : 'border-slate-100 hover:bg-slate-50'
                }`}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#059669] to-[#10b981] text-white">
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm font-extrabold text-slate-900">{item.label}</p>
                  <p className="text-[11px] text-slate-500">{item.subtitle}</p>
                </div>
                {item.tag && (
                  <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-black text-[#047857]">
                    {item.tag}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ── Layar 4, 5, 6 Final: Laci Lainnya (Privasi, Bahasa, Hak Cipta, HD, Templat, Simpan, Usia 18+) ── */
export interface MorePublishOptions {
  allowComments: boolean;
  allowReuse: boolean;
  videoLanguage: string;
  contentDisclosure: string;
  isAiGenerated: boolean;
  autoCopyrightCheck: boolean;
  visualSearchEnabled: boolean;
  isHighQualityHd: boolean;
  isTemplate: boolean;
  saveToDevice: boolean;
  downloadWithWatermark: boolean;
  ageRestricted18: boolean;
}

export const MoreOptionsDrawer: React.FC<{
  isOpen: boolean;
  options: MorePublishOptions;
  onChange: (patch: Partial<MorePublishOptions>) => void;
  onClose: () => void;
  onOpenToast?: (msg: string) => void;
}> = ({ isOpen, options, onChange, onClose, onOpenToast }) => {
  if (!isOpen) return null;

  const languages = ['Bahasa Indonesia', 'Basa Sunda', 'Basa Jawa', 'English'];

  return (
    <div className="fixed inset-0 z-[72] flex items-end justify-center bg-black/50 backdrop-blur-[2px]">
      <div className="flex max-h-[84dvh] w-full max-w-lg flex-col rounded-t-3xl bg-white text-slate-900 shadow-2xl">
        <div className="shrink-0 px-5 pb-3 pt-4 border-b border-slate-100">
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-200" />
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900">Lainnya</h3>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup pengaturan lainnya"
              className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-slate-100"
            >
              <X className="h-4 w-4 text-slate-600" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {/* Layar 4: Pengaturan Privasi & Bahasa */}
          <section className="space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Pengaturan privasi</p>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <MessageCircle className="h-5 w-5 text-slate-700 shrink-0" />
                <span className="text-xs sm:text-sm font-bold text-slate-900">Izinkan komentar</span>
              </div>
              <EmeraldSwitch
                checked={options.allowComments}
                onChange={(v) => onChange({ allowComments: v })}
                label="Izinkan komentar"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <Repeat2 className="h-5 w-5 text-slate-700 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs sm:text-sm font-bold text-slate-900">Izinkan penggunaan ulang konten</p>
                  <p className="text-[11px] text-slate-500">Duet, Stitch, stiker, dan tambahkan ke Story</p>
                </div>
              </div>
              <EmeraldSwitch
                checked={options.allowReuse}
                onChange={(v) => onChange({ allowReuse: v })}
                label="Izinkan penggunaan ulang konten"
              />
            </div>
          </section>

          <section className="space-y-3 border-t border-slate-100 pt-4">
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Pengaturan lanjutan</p>
            <button
              type="button"
              onClick={() => {
                const idx = languages.indexOf(options.videoLanguage);
                const next = languages[(idx + 1) % languages.length];
                onChange({ videoLanguage: next });
                onOpenToast?.(`Bahasa video diubah ke ${next}.`);
              }}
              className="flex w-full items-center justify-between gap-3 py-1 text-left"
            >
              <div className="flex items-start gap-3 min-w-0">
                <Languages className="h-5 w-5 text-slate-700 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs sm:text-sm font-bold text-slate-900">Pilih bahasa video</p>
                  <p className="text-[11px] text-slate-500">Digunakan untuk terjemahan dan subtitel otomatis</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#059669] shrink-0">
                {options.videoLanguage}
                <ChevronRight className="h-4 w-4" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                const next =
                  options.contentDisclosure === 'Konten organik'
                    ? 'Promosi merek sendiri'
                    : options.contentDisclosure === 'Promosi merek sendiri'
                    ? 'Konten bersponsor'
                    : 'Konten organik';
                onChange({ contentDisclosure: next });
                onOpenToast?.(`Pengungkapan konten: ${next}`);
              }}
              className="flex w-full items-center justify-between gap-3 py-1 text-left"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Info className="h-5 w-5 text-slate-700 shrink-0" />
                <div>
                  <p className="text-xs sm:text-sm font-bold text-slate-900">Pengungkapan konten dan iklan</p>
                  <p className="text-[11px] text-slate-500">{options.contentDisclosure}</p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
            </button>
          </section>

          {/* Layar 5: Hak Cipta, Pencarian Visual & HD */}
          <section className="space-y-3 border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <Sparkles className="h-5 w-5 text-[#059669] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs sm:text-sm font-bold text-slate-900">Konten yang dihasilkan AI</p>
                  <p className="text-[11px] text-slate-500">Tambahkan label ini untuk memberi tahu penonton</p>
                </div>
              </div>
              <EmeraldSwitch
                checked={options.isAiGenerated}
                onChange={(v) => onChange({ isAiGenerated: v })}
                label="Konten yang dihasilkan AI"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <ShieldCheck className="h-5 w-5 text-[#059669] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs sm:text-sm font-bold text-slate-900">Periksa otomatis hak cipta suara</p>
                  <p className="text-[11px] text-slate-500">Audio diperiksa otomatis sebelum tayang</p>
                </div>
              </div>
              <EmeraldSwitch
                checked={options.autoCopyrightCheck}
                onChange={(v) => onChange({ autoCopyrightCheck: v })}
                label="Periksa otomatis hak cipta suara"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <Eye className="h-5 w-5 text-slate-700 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs sm:text-sm font-bold text-slate-900">Izinkan pencarian visual</p>
                  <p className="text-[11px] text-slate-500">Orang lain dapat menemukan produk serupa</p>
                </div>
              </div>
              <EmeraldSwitch
                checked={options.visualSearchEnabled}
                onChange={(v) => onChange({ visualSearchEnabled: v })}
                label="Izinkan pencarian visual"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <Film className="h-5 w-5 text-[#059669] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs sm:text-sm font-bold text-slate-900">HD – Izinkan unggahan berkualitas tinggi</p>
                  <p className="text-[11px] text-slate-500">Video hingga 1080p/4K tetap tajam dan mulus</p>
                </div>
              </div>
              <EmeraldSwitch
                checked={options.isHighQualityHd}
                onChange={(v) => onChange({ isHighQualityHd: v })}
                label="Izinkan unggahan berkualitas tinggi HD"
              />
            </div>
          </section>

          {/* Layar 6: Templat, Simpan & Usia */}
          <section className="space-y-3 border-t border-slate-100 pt-4 pb-2">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <LayoutTemplate className="h-5 w-5 text-slate-700 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs sm:text-sm font-bold text-slate-900">Posting sebagai templat</p>
                  <p className="text-[11px] text-slate-500">Izinkan kreator lain menggunakan format klip ini</p>
                </div>
              </div>
              <EmeraldSwitch
                checked={options.isTemplate}
                onChange={(v) => onChange({ isTemplate: v })}
                label="Posting sebagai templat"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <Download className="h-5 w-5 text-slate-700 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs sm:text-sm font-bold text-slate-900">Simpan ke perangkat</p>
                  <p className="text-[11px] text-slate-500">Simpan salinan video otomatis ke galeri HP</p>
                </div>
              </div>
              <EmeraldSwitch
                checked={options.saveToDevice}
                onChange={(v) => onChange({ saveToDevice: v })}
                label="Simpan ke perangkat"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <MapPin className="h-5 w-5 text-slate-700 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs sm:text-sm font-bold text-slate-900">Unduh postingan dengan tanda air</p>
                  <p className="text-[11px] text-slate-500">Sertakan logo resmi GENVAR WORD saat diunduh</p>
                </div>
              </div>
              <EmeraldSwitch
                checked={options.downloadWithWatermark}
                onChange={(v) => onChange({ downloadWithWatermark: v })}
                label="Unduh postingan dengan tanda air"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <ShieldAlert className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs sm:text-sm font-bold text-slate-900">Kontrol penonton (18 tahun ke atas)</p>
                  <p className="text-[11px] text-slate-500">Batasi postingan untuk pengguna dewasa 18+</p>
                </div>
              </div>
              <EmeraldSwitch
                checked={options.ageRestricted18}
                onChange={(v) => onChange({ ageRestricted18: v })}
                label="Kontrol penonton 18 tahun ke atas"
              />
            </div>
          </section>
        </div>

        <div className="border-t border-slate-100 px-5 py-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-full bg-gradient-to-r from-[#047857] via-[#059669] to-[#10b981] py-3 text-xs sm:text-sm font-extrabold text-white shadow-md"
          >
            Simpan Pengaturan
          </button>
        </div>
      </div>
    </div>
  );
};

/* ── Layar 7 Final: Modal "Dapatkan info terbaru melalui email Anda?" di atas Bottom Nav ── */
export const EmailUpdatesModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onEnable: () => void;
}> = ({ isOpen, onClose, onEnable }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-x-0 bottom-[78px] sm:bottom-[86px] z-[65] flex justify-center px-4 pointer-events-none"
      role="dialog"
      aria-label="Dapatkan info terbaru melalui email Anda?"
    >
      <div className="pointer-events-auto relative w-full max-w-sm rounded-3xl border border-emerald-200 bg-white p-5 text-center text-slate-900 shadow-2xl shadow-emerald-950/35">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Emerald-Gold Envelope Icon */}
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#047857] via-[#059669] to-amber-400 text-white shadow-lg shadow-emerald-700/30">
          <Mail className="h-7 w-7" />
        </div>

        <h3 className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
          Dapatkan info terbaru melalui email Anda?
        </h3>
        <p className="mt-1.5 text-[11px] sm:text-xs text-slate-500 leading-relaxed">
          Anda juga akan dikirim konten yang sedang tren, komentar terbaru, tips kreator, dan banyak lagi. Anda dapat berhenti berlangganan kapan saja.
        </p>

        <button
          type="button"
          onClick={() => {
            soundEngine.playCoinChime();
            onEnable();
          }}
          className="mt-4 w-full rounded-full bg-gradient-to-r from-[#047857] via-[#059669] to-[#10b981] py-3 text-xs sm:text-sm font-extrabold text-white shadow-md hover:brightness-110 transition"
        >
          Dapatkan info terbaru
        </button>
      </div>
    </div>
  );
};
