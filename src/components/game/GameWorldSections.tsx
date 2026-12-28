import React from 'react';
import {
  Bike,
  Bus,
  Car,
  CheckCircle2,
  Clock,
  ExternalLink,
  Gamepad2,
  Hammer,
  Heart,
  Loader2,
  Play,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  Trash2,
  Truck,
  Tv,
  AlertTriangle,
} from 'lucide-react';
import {
  CARTOON_ANIME_ITEMS,
  EXTRA_GAME_CATEGORIES,
  NOSTALGIA_WORLD_ITEMS,
  VEHICLE_WORLD_GROUPS,
  getAvailabilityLabel,
  getLicenseBadgeLabel,
  type GameFavoriteEntry,
  type GameHistoryEntry,
  type GameSourceEntry,
} from '../../utils/gameWorldConfig';

interface SourcesGridProps {
  sources: GameSourceEntry[];
  checkingSourceId: string | null;
  checkingAll: boolean;
  onCheckSource: (id: string) => void;
  onCheckAll: () => void;
  onOpenExternal: (payload: { title: string; url: string; sourceName: string; licenseNote?: string }) => void;
  onOpenInternalCatalog: () => void;
}

function statusPillClasses(status: GameSourceEntry['status']) {
  if (status === 'online') return 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200';
  if (status === 'terbatas') return 'border-amber-400/50 bg-amber-500/15 text-amber-200';
  if (status === 'offline') return 'border-rose-400/50 bg-rose-500/15 text-rose-200';
  return 'border-slate-500/40 bg-slate-800/70 text-slate-200';
}

export const GameSourcesSection: React.FC<SourcesGridProps> = ({
  sources,
  checkingSourceId,
  checkingAll,
  onCheckSource,
  onCheckAll,
  onOpenExternal,
  onOpenInternalCatalog,
}) => {
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#00ff88]/30 bg-[#061510] p-4">
        <div className="space-y-0.5">
          <h2 className="font-display text-base sm:text-lg font-black text-white">
            7 Sumber Resmi Utama + GameMonetize Aktif
          </h2>
          <p className="text-xs text-emerald-100/80">
            Hanya GameMonetize yang menyediakan iframe embed bebas. Sumber lain dibuka aman via HTTPS resmi tanpa iframe palsu.
          </p>
        </div>
        <button
          type="button"
          disabled={checkingAll}
          onClick={onCheckAll}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#00ff88] px-4 text-xs font-black text-[#03140c] hover:bg-[#33ff9f] disabled:opacity-60"
        >
          {checkingAll ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
          <span>{checkingAll ? 'Memeriksa 8 Sumber...' : 'Periksa Semua Link'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {sources.map((src) => {
          const isChecking = checkingSourceId === src.id || checkingAll;
          return (
            <div
              key={src.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-emerald-500/25 bg-[#071611] p-4 hover:border-[#00ff88]/60 transition"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-black text-black shadow"
                      style={{ backgroundColor: src.accentColor }}
                    >
                      {src.shortCode}
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-display text-sm font-black text-white leading-tight break-words">{src.name}</h3>
                      <p className="text-[10px] text-emerald-200/80 leading-tight mt-0.5">{src.category}</p>
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                  <span className={`shrink-0 rounded-md border px-1.5 py-0.5 ${statusPillClasses(src.status)}`}>
                    {getAvailabilityLabel(src.status)}
                    {src.httpStatus ? ` ${src.httpStatus}` : ''}
                  </span>
                  <span
                    className={`rounded-md border px-1.5 py-0.5 ${
                      src.embedAllowed
                        ? 'border-[#00ff88]/45 bg-[#00ff88]/15 text-[#8effc8]'
                        : 'border-sky-400/35 bg-sky-500/15 text-sky-200'
                    }`}
                  >
                    {src.embedAllowed
                      ? 'Iframe Embed Aktif'
                      : src.mode === 'sdk_embed_ready'
                        ? 'Partner SDK (Butuh Izin)'
                        : 'Tautan Katalog Eksternal'}
                  </span>
                  {src.hasApiOrRss && (
                    <span className="rounded-md border border-white/15 bg-white/5 px-1.5 py-0.5 text-slate-200">
                      API/RSS
                    </span>
                  )}
                </div>

                <p className="text-[11px] leading-relaxed text-slate-300">{src.apiNote}</p>
                {src.lastCheckedAt && (
                  <p className="text-[10px] text-emerald-300/65">
                    Dicek: {new Date(src.lastCheckedAt).toLocaleString('id-ID')}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 pt-1">
                {src.embedAllowed ? (
                  <button
                    type="button"
                    onClick={onOpenInternalCatalog}
                    className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#00ff88] px-3 text-xs font-black text-[#03140c] hover:bg-[#33ff9f]"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>BUKA KATALOG</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      onOpenExternal({
                        title: src.name,
                        url: src.url,
                        sourceName: src.name,
                        licenseNote: src.licenseNote,
                      })
                    }
                    className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#00ff88]/50 bg-[#0b261c] px-3 text-xs font-black text-[#8effc8] hover:bg-[#11392a]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>BUKA</span>
                  </button>
                )}
                <button
                  type="button"
                  disabled={isChecking}
                  onClick={() => onCheckSource(src.id)}
                  title="Periksa status HTTPS sumber ini"
                  className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl border border-white/15 bg-black/30 text-emerald-200 hover:border-[#00ff88]/60 disabled:opacity-50"
                >
                  {isChecking ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

interface FilterTriggerProps {
  onSelectQuery: (query: string, label: string) => void;
}

function vehicleIcon(id: string) {
  switch (id) {
    case 'bus-world':
      return <Bus className="h-5 w-5" />;
    case 'beko-world':
      return <Hammer className="h-5 w-5" />;
    case 'motorcycle-world':
      return <Bike className="h-5 w-5" />;
    case 'car-world':
      return <Car className="h-5 w-5" />;
    case 'truck-world':
      return <Truck className="h-5 w-5" />;
    default:
      return <Sparkles className="h-5 w-5" />;
  }
}

export const VehicleWorldSection: React.FC<FilterTriggerProps> = ({ onSelectQuery }) => {
  return (
    <section className="space-y-4">
      <div className="rounded-2xl border border-[#00ff88]/30 bg-[#061510] p-4">
        <h2 className="font-display text-base sm:text-lg font-black text-white">
          GENVAR Vehicle World
        </h2>
        <p className="mt-0.5 text-xs text-emerald-100/80">
          Pilih jenis Bus, Beko/Alat Berat, Motor, Mobil, Truk, atau transportasi lainnya untuk langsung menyaring game HTML5 asli yang siap dimainkan.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {VEHICLE_WORLD_GROUPS.map((grp) => (
          <div
            key={grp.id}
            className="rounded-2xl border border-emerald-500/25 bg-[#071611] p-4 space-y-3"
          >
            <div className="flex items-start gap-3">
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-black"
                style={{ backgroundColor: grp.accent }}
              >
                {vehicleIcon(grp.id)}
              </span>
              <div className="min-w-0">
                <h3 className="font-display text-sm sm:text-base font-black text-white">
                  {grp.title}
                </h3>
                <p className="text-[11px] text-emerald-100/75 leading-snug">{grp.subtitle}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {grp.items.map((item) => (
                <button
                  key={`${grp.id}-${item.label}`}
                  type="button"
                  onClick={() => onSelectQuery(item.query, item.label)}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-emerald-500/30 bg-[#0b2118] px-3 text-[11px] font-bold text-emerald-50 hover:border-[#00ff88] hover:bg-[#00ff88] hover:text-[#03140c] transition active:scale-95"
                >
                  <Search className="h-3 w-3 opacity-70" />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* 19 Extra Categories */}
      <div className="rounded-2xl border border-emerald-500/25 bg-[#061510] p-4 space-y-2.5">
        <h3 className="font-display text-sm font-black text-[#66ffb5]">
          19 Kategori Tambahan GENVAR GAME
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {EXTRA_GAME_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectQuery(cat.query, cat.label)}
              className="min-h-[32px] rounded-full border border-white/15 bg-[#091e16] px-3 text-[11px] font-bold text-emerald-100 hover:border-[#00ff88] hover:text-[#00ff88]"
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

interface LicensedWorldProps {
  onSelectQuery: (query: string, label: string) => void;
  onOpenExternal: (payload: { title: string; url: string; sourceName: string; licenseNote?: string }) => void;
}

export const NostalgiaWorldSection: React.FC<LicensedWorldProps> = ({
  onSelectQuery,
  onOpenExternal,
}) => {
  return (
    <section className="space-y-4">
      <div className="rounded-2xl border border-amber-500/35 bg-[#12160c] p-4 space-y-1">
        <div className="flex items-center gap-2 text-amber-300">
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <h2 className="font-display text-base sm:text-lg font-black text-white">
            GENVAR Nostalgia World (Legal &amp; Non-ROM)
          </h2>
        </div>
        <p className="text-xs text-amber-100/85">
          GENVAR WORD tidak menyediakan file ROM atau game bajakan. Setiap judul berlisensi menampilkan informasi resmi publisher dan tombol untuk mencari game HTML5 legal sejenis yang siap dimainkan.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {NOSTALGIA_WORLD_ITEMS.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between gap-3 rounded-2xl border border-emerald-500/25 bg-[#071611] p-4"
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="rounded-md border border-emerald-400/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-[#66ffb5]">
                  {item.yearOrEra}
                </span>
                <span
                  className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${
                    item.licenseStatus === 'tautan_resmi'
                      ? 'border-sky-400/40 bg-sky-500/15 text-sky-200'
                      : 'border-amber-400/40 bg-amber-500/15 text-amber-200'
                  }`}
                >
                  {getLicenseBadgeLabel(item.licenseStatus)}
                </span>
              </div>
              <h3 className="font-display text-sm sm:text-base font-black text-white">
                {item.title}
              </h3>
              <p className="text-[11px] font-semibold text-emerald-300/80">{item.publisher}</p>
              <p className="text-xs text-slate-300 leading-relaxed">{item.description}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onSelectQuery(item.safeCatalogQuery, `${item.title} (HTML5 Legal)`)}
                className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#00ff88] px-3 text-[11px] font-black text-[#03140c] hover:bg-[#33ff9f]"
              >
                <Gamepad2 className="h-3.5 w-3.5" />
                <span>Mainkan Sejenis</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onOpenExternal({
                    title: item.title,
                    url: item.officialUrl,
                    sourceName: item.officialLabel,
                    licenseNote: `Hak cipta milik ${item.publisher}. Tanpa file ROM ilegal.`,
                  })
                }
                className="inline-flex min-h-[36px] items-center justify-center gap-1 rounded-xl border border-white/20 bg-white/5 px-3 text-[11px] font-bold text-white hover:border-[#00ff88]/60"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Info Resmi</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export const CartoonAnimeWorldSection: React.FC<LicensedWorldProps> = ({
  onSelectQuery,
  onOpenExternal,
}) => {
  const kartun = CARTOON_ANIME_ITEMS.filter((i) => i.group === 'kartun');
  const anime = CARTOON_ANIME_ITEMS.filter((i) => i.group === 'anime');

  const renderGroup = (title: string, subtitle: string, list: typeof kartun) => (
    <div className="space-y-2.5">
      <div className="px-0.5">
        <h3 className="font-display text-sm sm:text-base font-black text-[#66ffb5]">{title}</h3>
        <p className="text-[11px] text-emerald-100/75">{subtitle}</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {list.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between gap-2.5 rounded-2xl border border-emerald-500/25 bg-[#071611] p-3.5"
          >
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-display text-sm font-black text-white">{item.title}</h4>
                <span className="rounded-md border border-amber-400/35 bg-amber-500/10 px-1.5 py-0.5 text-[9px] font-bold text-amber-200">
                  {getLicenseBadgeLabel(item.licenseStatus)}
                </span>
              </div>
              <p className="text-[10px] font-semibold text-emerald-300/80">{item.publisher}</p>
              <p className="text-[11px] text-slate-300 leading-relaxed">{item.description}</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onSelectQuery(item.safeCatalogQuery, `${item.title} (HTML5)`)}
                className="inline-flex min-h-[34px] flex-1 items-center justify-center gap-1 rounded-xl bg-[#00ff88] px-2.5 text-[11px] font-black text-[#03140c]"
              >
                <Gamepad2 className="h-3 w-3" />
                <span>Cari Game Serupa</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onOpenExternal({
                    title: item.title,
                    url: item.officialUrl,
                    sourceName: item.officialLabel,
                    licenseNote: `Karakter dan merek dagang milik ${item.publisher}.`,
                  })
                }
                className="inline-flex min-h-[34px] items-center justify-center gap-1 rounded-xl border border-white/20 bg-white/5 px-2.5 text-[11px] font-bold text-white"
              >
                <ExternalLink className="h-3 w-3" />
                <span>Resmi</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <section className="space-y-5">
      <div className="rounded-2xl border border-[#00ff88]/30 bg-[#061510] p-4 flex items-start gap-3">
        <Tv className="h-5 w-5 shrink-0 text-[#00ff88] mt-0.5" />
        <div className="space-y-0.5">
          <h2 className="font-display text-base sm:text-lg font-black text-white">
            GENVAR Cartoon &amp; Anime World
          </h2>
          <p className="text-xs text-emerald-100/80">
            Menampilkan 10 tema Kartun dan 8 tema Anime lengkap dengan penghormatan lisensi resmi &amp; pencarian game HTML5 legal.
          </p>
        </div>
      </div>

      {renderGroup('Dunia Kartun (10)', 'Doraemon, SpongeBob, Ben 10, Tom & Jerry, Mickey Mouse, Disney, Cartoon Network, Nickelodeon, Gumball & Scooby-Doo', kartun)}
      {renderGroup('Dunia Anime (8)', 'Naruto, Dragon Ball, One Piece, Pokémon, Sonic, Anime RPG, Anime Adventure & Anime Fighting', anime)}
    </section>
  );
};

interface FavoritesHistoryProps {
  favorites: GameFavoriteEntry[];
  history: GameHistoryEntry[];
  onPlayItem: (item: {
    id: string;
    title: string;
    thumb: string;
    category: string;
    url: string;
    sourceId: string;
    embedAllowed: boolean;
  }) => void;
  onRemoveFavorite: (item: GameFavoriteEntry) => void;
}

export const FavoritesAndHistorySection: React.FC<FavoritesHistoryProps> = ({
  favorites,
  history,
  onPlayItem,
  onRemoveFavorite,
}) => {
  return (
    <section className="space-y-5">
      {/* Favorites */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 px-0.5">
          <Heart className="h-4 w-4 text-rose-400 fill-current" />
          <h2 className="font-display text-base font-black text-white">
            Game Favorit ({favorites.length})
          </h2>
        </div>

        {favorites.length === 0 ? (
          <div className="rounded-2xl border border-emerald-500/20 bg-[#071611] p-6 text-center text-xs text-emerald-100/75">
            Belum ada game favorit. Tekan ikon hati pada kartu game untuk menyimpannya di sini.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {favorites.map((fav) => (
              <div
                key={fav.gameId}
                className="flex items-center gap-3 rounded-2xl border border-emerald-500/25 bg-[#071611] p-2.5"
              >
                <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-[#030d09]">
                  {fav.thumb ? (
                    <img src={fav.thumb} alt={fav.title} className="h-full w-full object-cover" loading="lazy" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-emerald-500/60">
                      <Gamepad2 className="h-6 w-6" />
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="truncate text-xs font-bold text-white">{fav.title}</p>
                  <p className="text-[10px] text-emerald-300/80">{fav.category}</p>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        onPlayItem({
                          id: fav.gameId,
                          title: fav.title,
                          thumb: fav.thumb,
                          category: fav.category,
                          url: fav.url,
                          sourceId: fav.sourceId,
                          embedAllowed: fav.embedAllowed,
                        })
                      }
                      className="rounded-lg bg-[#00ff88] px-2.5 py-1 text-[10px] font-black text-[#03140c]"
                    >
                      Main
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveFavorite(fav)}
                      aria-label={`Hapus ${fav.title} dari favorit`}
                      className="rounded-lg border border-white/15 bg-white/5 p-1 text-rose-300 hover:bg-rose-500/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* History */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 px-0.5">
          <Clock className="h-4 w-4 text-[#00ff88]" />
          <h2 className="font-display text-base font-black text-white">
            Riwayat Bermain ({history.length})
          </h2>
        </div>

        {history.length === 0 ? (
          <div className="rounded-2xl border border-emerald-500/20 bg-[#071611] p-6 text-center text-xs text-emerald-100/75">
            Riwayat bermain masih kosong. Mulai mainkan game dari katalog untuk mencatat progres di sini.
          </div>
        ) : (
          <div className="space-y-2">
            {history.map((h) => (
              <div
                key={h.gameId}
                className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-500/20 bg-[#071611] p-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-[#030d09]">
                    {h.thumb ? (
                      <img src={h.thumb} alt={h.title} className="h-full w-full object-cover" loading="lazy" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-emerald-500/60">
                        <Gamepad2 className="h-5 w-5" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-white">{h.title}</p>
                    <p className="text-[10px] text-emerald-200/75">
                      {h.category} · Dimainkan {h.playCount}× · {new Date(h.lastPlayedAt).toLocaleString('id-ID')}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onPlayItem({
                      id: h.gameId,
                      title: h.title,
                      thumb: h.thumb,
                      category: h.category,
                      url: h.url,
                      sourceId: h.sourceId,
                      embedAllowed: h.embedAllowed,
                    })
                  }
                  className="shrink-0 rounded-full border border-[#00ff88]/50 bg-[#0a2319] px-3 py-1.5 text-[11px] font-bold text-[#66ffb5] hover:bg-[#00ff88] hover:text-[#03140c]"
                >
                  Main Lagi
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Extra quick status indicator */}
      <div className="flex items-start gap-2 rounded-xl border border-emerald-500/20 bg-[#05120d] px-3.5 py-2.5 text-[11px] text-emerald-100/80">
        {favorites.length + history.length > 0 ? (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00ff88] mt-0.5" />
        ) : (
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-300 mt-0.5" />
        )}
        <span>Favorit &amp; riwayat tersimpan permanen di database server GENVAR WORD.</span>
      </div>
    </section>
  );
};
