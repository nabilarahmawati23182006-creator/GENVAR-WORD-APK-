import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  ChevronRight,
  Clapperboard,
  Clock,
  Database,
  Filter,
  Globe,
  Lock,
  Pause,
  Play,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Subtitles,
  Trophy,
  Volume2,
  X,
} from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';
import type { FeedPost } from '../types';
import {
  CARTOON_30_GENRES,
  CARTOON_COUNTRIES_FULL,
  CARTOON_ERAS,
  CARTOON_LANGUAGES,
  CARTOON_WORLD_21_DB_TABLES,
  CartoonCatalogItem,
  CartoonEraId,
  INITIAL_CARTOON_CATALOG,
} from '../data/cartoonWorldData';
import { GenvarAnimationStudioModal } from './GenvarAnimationStudioModal';

interface GenvarCartoonViewProps {
  userPosts?: FeedPost[];
  onOpenToast: (msg: string) => void;
}

type CartoonTab = 'beranda' | 'era' | 'legendaris' | 'kids' | 'watchlist' | 'admin';

const STORAGE = {
  catalog: 'gw_cw_catalog_v1',
  watchlist: 'gw_cw_watchlist_v1',
  history: 'gw_cw_history_v1',
  poll: 'gw_cw_poll_v1',
  kidsMode: 'gw_cw_kids_mode_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, val: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore storage quota errors
  }
}

const licenseBadge = (status: CartoonCatalogItem['licenseStatus']) => {
  switch (status) {
    case 'original_genvar':
      return { label: 'Original GENVAR', cls: 'bg-emerald-500/25 text-emerald-200 border-emerald-400/40' };
    case 'domain_publik':
      return { label: 'Domain Publik', cls: 'bg-sky-500/25 text-sky-200 border-sky-400/40' };
    case 'mitra_berlisensi':
      return { label: 'Mitra Berlisensi', cls: 'bg-teal-500/25 text-teal-200 border-teal-400/40' };
    default:
      return { label: 'Metadata Katalog', cls: 'bg-amber-500/20 text-amber-200 border-amber-400/40' };
  }
};

/**
 * GENVAR CARTOON WORLD — The Ultimate Global Cartoon & Animation Universe
 * Integrated directly with GENVAR Animation Studio (Publish to Cartoon World)
 */
export const GenvarCartoonView: React.FC<GenvarCartoonViewProps> = ({
  userPosts = [],
  onOpenToast,
}) => {
  const [activeTab, setActiveTab] = useState<CartoonTab>('beranda');
  const [country, setCountry] = useState<string>('all');
  const [selectedEra, setSelectedEra] = useState<'all' | CartoonEraId>('all');
  const [selectedGenre, setSelectedGenre] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'populer' | 'terbaru' | 'klasik'>('populer');
  const [showGenreDrawer, setShowGenreDrawer] = useState(false);

  const [catalog, setCatalog] = useState<CartoonCatalogItem[]>(() =>
    readStorage(STORAGE.catalog, INITIAL_CARTOON_CATALOG)
  );
  const [watchlist, setWatchlist] = useState<string[]>(() =>
    readStorage(STORAGE.watchlist, ['cw-orig-1', 'cw-orig-4'])
  );
  const [history, setHistory] = useState<{ itemId: string; epTitle: string; progressSec: number; watchedAt: string }[]>(() =>
    readStorage(STORAGE.history, [])
  );
  const [pollVotes, setPollVotes] = useState<Record<string, number>>(() =>
    readStorage(STORAGE.poll, { 'Tim Penyelamat Super': 142, 'Sahabat Rimba Nusantara': 118, 'Robot Kecil Osaka': 96 })
  );
  const [votedTitle, setVotedTitle] = useState<string | null>(null);

  // Kids Mode & Parental Controls
  const [kidsMode, setKidsMode] = useState<boolean>(() => readStorage(STORAGE.kidsMode, false));
  const [kidsMaxAge, setKidsMaxAge] = useState<'SU' | '3+' | '7+'>('7+');
  const [kidsDailyLimitMin, setKidsDailyLimitMin] = useState(45);

  // Studio Modal
  const [showStudio, setShowStudio] = useState(false);

  // Detail Modal & Professional Player Modal
  const [detailItem, setDetailItem] = useState<CartoonCatalogItem | null>(null);
  const [playerState, setPlayerState] = useState<{
    item: CartoonCatalogItem;
    epIndex: number;
    mediaUrl?: string;
    mediaType?: 'image' | 'video';
  } | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [subLang, setSubLang] = useState<string>('Bahasa Indonesia');
  const [audioLang, setAudioLang] = useState<string>('Bahasa Indonesia');
  const [showCC, setShowCC] = useState(true);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [skipIntroToast, setSkipIntroToast] = useState(false);
  const [playerSec, setPlayerSec] = useState(0);

  // Admin quick add form
  const [adminTitle, setAdminTitle] = useState('');
  const [adminCountry, setAdminCountry] = useState('ID');
  const [adminYear, setAdminYear] = useState('2026');
  const [adminStudio, setAdminStudio] = useState('');
  const [adminGenre, setAdminGenre] = useState(CARTOON_30_GENRES[0]);
  const [adminLicense, setAdminLicense] = useState<CartoonCatalogItem['licenseStatus']>('original_genvar');

  useEffect(() => writeStorage(STORAGE.catalog, catalog), [catalog]);
  useEffect(() => writeStorage(STORAGE.watchlist, watchlist), [watchlist]);
  useEffect(() => writeStorage(STORAGE.history, history), [history]);
  useEffect(() => writeStorage(STORAGE.poll, pollVotes), [pollVotes]);
  useEffect(() => writeStorage(STORAGE.kidsMode, kidsMode), [kidsMode]);

  useEffect(() => {
    if (!playerState || !isPlaying) return;
    const t = window.setInterval(() => setPlayerSec((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [playerState, isPlaying]);

  const postedCartoons = useMemo(
    () =>
      userPosts.filter(
        (p) =>
          p.tab === 'kartun' ||
          p.category.toLowerCase().includes('kartun') ||
          p.category.toLowerCase().includes('animasi')
      ),
    [userPosts]
  );

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = catalog.filter((item) => {
      if (kidsMode && !item.isKidsSafe) return false;
      if (activeTab === 'kids') {
        if (!item.isKidsSafe) return false;
        if (kidsMaxAge === 'SU' && item.ageRating !== 'SU') return false;
        if (kidsMaxAge === '3+' && item.ageRating === '7+') return false;
      }
      if (country !== 'all' && item.country !== country) return false;
      if (selectedEra !== 'all' && item.era !== selectedEra) return false;
      if (selectedGenre !== 'all' && !item.genres.includes(selectedGenre)) return false;
      if (q) {
        const hay = `${item.title} ${item.studio} ${item.genres.join(' ')} ${item.characters.join(' ')} ${item.year}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'terbaru') return b.year - a.year;
      if (sortBy === 'klasik') return a.year - b.year;
      return b.popularity - a.popularity;
    });
  }, [catalog, kidsMode, activeTab, kidsMaxAge, country, selectedEra, selectedGenre, searchQuery, sortBy]);

  const liveItems = useMemo(() => filteredCatalog.filter((c) => c.format === 'live'), [filteredCatalog]);
  const playableItems = useMemo(
    () => filteredCatalog.filter((c) => c.licenseStatus !== 'metadata_katalog'),
    [filteredCatalog]
  );
  const legendaryItems = useMemo(() => catalog.filter((c) => c.isLegendary), [catalog]);
  const watchlistItems = useMemo(
    () => catalog.filter((c) => watchlist.includes(c.id)),
    [catalog, watchlist]
  );

  const toggleWatchlist = (id: string, title: string) => {
    soundEngine.playClick();
    setWatchlist((prev) => {
      const exists = prev.includes(id);
      onOpenToast(exists ? `Dihapus dari Watchlist: ${title}` : `Ditambahkan ke Watchlist: ${title}`);
      return exists ? prev.filter((x) => x !== id) : [...prev, id];
    });
  };

  const openPlayer = (item: CartoonCatalogItem, epIndex = 0) => {
    if (item.licenseStatus === 'metadata_katalog' || item.episodes.length === 0) {
      onOpenToast(`"${item.title}" hanya metadata katalog — hak tayang resmi belum tersedia.`);
      setDetailItem(item);
      return;
    }
    soundEngine.playClick();
    const ep = item.episodes[epIndex] || item.episodes[0];
    setSubLang(item.subtitles[0] || 'Bahasa Indonesia');
    setAudioLang(item.languages[0] || 'Bahasa Indonesia');
    setPlayerSec(0);
    setIsPlaying(true);
    setPlayerState({ item, epIndex, mediaUrl: item.mediaPreviewDataUrl, mediaType: item.mediaPreviewDataUrl ? 'image' : undefined });
    setHistory((prev) => [
      { itemId: item.id, epTitle: ep.title, progressSec: 0, watchedAt: 'Baru saja' },
      ...prev.filter((h) => h.itemId !== item.id).slice(0, 14),
    ]);
  };

  const handlePublishFromStudio = (newItem: CartoonCatalogItem) => {
    setCatalog((prev) => [newItem, ...prev]);
    setActiveTab('beranda');
    setCountry('all');
    setSelectedEra('all');
    setSelectedGenre('all');
  };

  const handleAdminAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminTitle.trim()) return;
    soundEngine.playCoinChime();
    const cMeta = CARTOON_COUNTRIES_FULL.find((c) => c.id === adminCountry) || CARTOON_COUNTRIES_FULL[1];
    const yr = Number(adminYear) || 2026;
    const era: CartoonEraId = yr < 1940 ? 'hitam-putih' : yr < 1970 ? '1930s-1960s' : yr < 2000 ? '1970s-1990s' : yr < 2010 ? '2000s' : yr < 2020 ? '2010s' : '2020s-2026';
    const created: CartoonCatalogItem = {
      id: `adm-${Date.now()}`,
      title: adminTitle.trim(),
      country: cMeta.id,
      flag: cMeta.flag,
      era,
      year: yr,
      studio: adminStudio.trim() || 'Mitra Studio Resmi',
      format: 'serial',
      genres: [adminGenre],
      characters: ['Karakter Utama'],
      ageRating: 'SU',
      isKidsSafe: true,
      access: 'Gratis',
      licenseStatus: adminLicense,
      rightsHolder: adminStudio.trim() || 'Diverifikasi Admin',
      licenseNote: adminLicense === 'metadata_katalog' ? 'Metadata katalog saja — belum terhubung lisensi tayang.' : 'Ditambahkan melalui Panel Admin Cartoon World.',
      languages: ['Bahasa Indonesia'],
      subtitles: ['Bahasa Indonesia', 'English'],
      synopsis: `Katalog animasi baru ditambahkan oleh Admin (${yr}).`,
      grad: ['#065f46', '#0284c7'],
      seasonsCount: 1,
      popularity: 85,
      episodes:
        adminLicense === 'metadata_katalog'
          ? []
          : [{ id: `ep-${Date.now()}`, season: 1, number: 1, title: 'Episode 1', duration: '18:00', playable: true, synopsis: 'Episode perdana.' }],
    };
    setCatalog((prev) => [created, ...prev]);
    setAdminTitle('');
    setAdminStudio('');
    onOpenToast(`Katalog "${created.title}" berhasil ditambahkan tanpa mengubah kode.`);
  };

  return (
    <div className="min-h-screen bg-[#070b0d] text-white pb-28">
      <div className="mx-auto max-w-6xl px-3 sm:px-4 pt-3 space-y-4">
        {/* HEADER */}
        <header className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-700 shadow-lg">
              <Sparkles className="h-5 w-5 text-white" />
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-sm sm:text-lg font-extrabold tracking-tight truncate">
                GENVAR CARTOON WORLD
              </h2>
              <p className="text-[10px] sm:text-xs text-emerald-300 truncate">
                Jelajahi Dunia Animasi dari Masa ke Masa · Klasik, Jadul, Anime, Modern &amp; Studio
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setKidsMode((v) => !v);
                onOpenToast(kidsMode ? 'Mode Anak dinonaktifkan.' : 'Mode Anak aktif — konten dewasa disaring.');
              }}
              className={`rounded-full px-3 py-1.5 text-[11px] font-bold border transition ${
                kidsMode
                  ? 'bg-amber-400 text-slate-950 border-amber-300'
                  : 'bg-white/10 text-white border-white/15 hover:bg-white/20'
              }`}
            >
              {kidsMode ? 'Kids ON' : 'Mode Anak'}
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playCoinChime();
                setShowStudio(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 px-3.5 py-1.5 text-[11px] font-black text-slate-950 shadow hover:brightness-110 transition"
            >
              <Clapperboard className="h-3.5 w-3.5" />
              <span>Animation Studio</span>
            </button>
          </div>
        </header>

        {/* SUB-NAVIGATION TABS */}
        <nav className="flex items-center gap-1.5 overflow-x-auto gw-no-scrollbar pb-0.5">
          {[
            { id: 'beranda' as CartoonTab, label: 'Beranda Dunia' },
            { id: 'era' as CartoonTab, label: 'Era & Negara' },
            { id: 'legendaris' as CartoonTab, label: 'Legendaris & Film' },
            { id: 'kids' as CartoonTab, label: 'GENVAR Kids' },
            { id: 'watchlist' as CartoonTab, label: `Watchlist (${watchlist.length})` },
            { id: 'admin' as CartoonTab, label: 'Admin & DB' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setActiveTab(t.id);
              }}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                activeTab === t.id
                  ? 'bg-emerald-500 text-slate-950 shadow'
                  : 'bg-white/10 text-white/80 hover:bg-white/20'
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        {/* SEARCH + 30 GENRE FILTER + SORT */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="h-3.5 w-3.5 text-white/45 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul, karakter, studio, negara, tahun..."
              className="w-full rounded-full border border-white/15 bg-white/5 pl-9 pr-8 py-2 text-xs text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/50 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setShowGenreDrawer(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-950/50 px-3 py-2 text-xs font-bold text-emerald-200 hover:bg-emerald-900/60"
          >
            <Filter className="h-3.5 w-3.5" />
            <span>{selectedGenre === 'all' ? '30 Genre' : selectedGenre}</span>
          </button>
          <select
            aria-label="Urutkan katalog"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'populer' | 'terbaru' | 'klasik')}
            className="rounded-full border border-white/15 bg-slate-900 px-3 py-2 text-xs font-bold text-white"
          >
            <option value="populer">Terpopuler</option>
            <option value="terbaru">Terbaru</option>
            <option value="klasik">Klasik / Jadul</option>
          </select>
        </div>

        {/* COUNTRY FILTER CHIPS */}
        <div className="flex items-center gap-2 overflow-x-auto gw-no-scrollbar pb-1">
          {CARTOON_COUNTRIES_FULL.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setCountry(c.id);
              }}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                country === c.id
                  ? 'bg-emerald-500 text-slate-950 shadow'
                  : 'bg-white/10 text-white/80 hover:bg-white/20'
              }`}
            >
              <span>{c.flag}</span>
              <span>{c.label}</span>
            </button>
          ))}
        </div>

        {/* ================= TAB: BERANDA DUNIA ================= */}
        {activeTab === 'beranda' && (
          <div className="space-y-5">
            {/* Hero Feature Banner */}
            <section className="rounded-3xl border border-emerald-400/30 bg-gradient-to-br from-emerald-900/90 via-[#071916] to-sky-950/90 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
              <div className="space-y-1.5 max-w-xl">
                <span className="inline-block rounded-full bg-emerald-400/20 border border-emerald-300/30 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-200">
                  Dari Kenangan Masa Kecil hingga Animasi Masa Depan
                </span>
                <h3 className="font-display text-lg sm:text-2xl font-black text-white leading-tight">
                  Tim Penyelamat Super &amp; GENVAR Animation Studio
                </h3>
                <p className="text-xs text-white/75 leading-relaxed">
                  Tonton animasi original &amp; mitra berlisensi, jelajahi katalog sejarah dunia (1930-an–2026), atau ciptakan kartun 2D/3D Anda sendiri langsung dari browser.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openPlayer(catalog[0], 0)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-4 py-2 text-xs font-black text-slate-950 hover:bg-emerald-400"
                >
                  <Play className="h-4 w-4 fill-slate-950" /> Tonton Sekarang
                </button>
                <button
                  type="button"
                  onClick={() => setShowStudio(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20"
                >
                  <Clapperboard className="h-4 w-4" /> Buat Kartun
                </button>
              </div>
            </section>

            {/* User Posted Cartoons Sync */}
            {postedCartoons.length > 0 && (
              <section className="space-y-2.5 rounded-2xl border border-emerald-400/30 bg-emerald-950/30 p-3">
                <h3 className="text-xs font-extrabold text-emerald-300">
                  Karya Kartun Terbaru dari Pengguna ({postedCartoons.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {postedCartoons.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center gap-3 rounded-xl bg-black/50 border border-white/10 p-2 text-left"
                    >
                      <div
                        className="relative flex h-14 w-20 shrink-0 items-center justify-center rounded-lg overflow-hidden"
                        style={{ background: `linear-gradient(135deg, ${p.gradient[0]}, ${p.gradient[1]})` }}
                      >
                        <Play className="h-4 w-4 text-white fill-white/85" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-1 text-xs font-bold text-white">{p.caption}</p>
                        <p className="text-[10px] text-emerald-300">{p.author} · Sinkron Langsung</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Siaran Langsung */}
            {liveItems.length > 0 && (
              <section className="space-y-2.5">
                <h3 className="text-xs font-extrabold text-white/90">Siaran Langsung</h3>
                <div className="flex gap-3 overflow-x-auto gw-no-scrollbar pb-1">
                  {liveItems.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => openPlayer(c, 0)}
                      className="w-44 shrink-0 text-left space-y-1.5"
                    >
                      <div
                        className="relative aspect-video rounded-xl p-2.5 flex flex-col justify-between overflow-hidden"
                        style={{ background: `linear-gradient(135deg, ${c.grad[0]}, ${c.grad[1]})` }}
                      >
                        <div className="flex items-center justify-between">
                          <span className="rounded bg-rose-600 px-1.5 py-0.5 text-[9px] font-extrabold text-white">
                            LIVE
                          </span>
                          <span className="text-sm">{c.flag}</span>
                        </div>
                        <span className="text-[11px] font-black text-white drop-shadow">{c.channelBadge || 'GENVAR Kids'}</span>
                      </div>
                      <p className="truncate text-xs font-bold text-white">{c.title}</p>
                      <p className="truncate text-[10px] text-emerald-300">{c.liveTime || 'Sedang Tayang'}</p>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Playable Originals & Licensed Series */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold text-white/90">
                  Original GENVAR, Mitra Berlisensi &amp; Domain Publik ({playableItems.length})
                </h3>
                <ChevronRight className="h-4 w-4 text-white/40" />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {playableItems.map((item) => {
                  const lb = licenseBadge(item.licenseStatus);
                  return (
                    <div
                      key={item.id}
                      className="group flex flex-col rounded-2xl border border-white/10 bg-white/5 overflow-hidden hover:border-emerald-400/50 transition"
                    >
                      <button
                        type="button"
                        onClick={() => setDetailItem(item)}
                        className="relative h-36 p-2.5 flex flex-col justify-between text-left"
                        style={{ background: `linear-gradient(155deg, ${item.grad[0]}, ${item.grad[1]})` }}
                      >
                        {item.mediaPreviewDataUrl && (
                          <img src={item.mediaPreviewDataUrl} alt={item.title} className="absolute inset-0 h-full w-full object-cover opacity-50" />
                        )}
                        <div className="relative flex items-center justify-between w-full">
                          <span className="text-sm">{item.flag}</span>
                          <span className={`rounded-full border px-1.5 py-0.5 text-[8px] font-bold ${lb.cls}`}>
                            {item.access}
                          </span>
                        </div>
                        <div className="relative">
                          <p className="text-xs font-extrabold leading-tight text-white drop-shadow line-clamp-2">{item.title}</p>
                          <p className="text-[9px] text-white/80 mt-0.5">{item.year} · {item.ageRating}</p>
                        </div>
                      </button>
                      <div className="p-2 flex items-center justify-between gap-1 bg-slate-950/60">
                        <button
                          type="button"
                          onClick={() => openPlayer(item, 0)}
                          className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-emerald-500"
                        >
                          <Play className="h-3 w-3 fill-white" /> Putar
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleWatchlist(item.id, item.title)}
                          aria-label="Watchlist"
                          className={`p-1 rounded-full ${watchlist.includes(item.id) ? 'text-emerald-400' : 'text-white/50 hover:text-white'}`}
                        >
                          <Bookmark className={`h-3.5 w-3.5 ${watchlist.includes(item.id) ? 'fill-current' : ''}`} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Community Poll */}
            {!kidsMode && (
              <section className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Trophy className="h-4 w-4 text-amber-400" />
                  <h3 className="text-xs font-extrabold text-white">Polling Komunitas: Kartun Favorit Minggu Ini</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {Object.entries(pollVotes).map(([title, votes]) => (
                    <button
                      key={title}
                      type="button"
                      onClick={() => {
                        if (votedTitle) {
                          onOpenToast('Anda sudah memberikan suara pada polling minggu ini.');
                          return;
                        }
                        soundEngine.playCoinChime();
                        setVotedTitle(title);
                        setPollVotes((prev) => ({ ...prev, [title]: (prev[title] || 0) + 1 }));
                        onOpenToast(`Terima kasih! Suara untuk "${title}" tercatat.`);
                      }}
                      className={`rounded-xl border p-3 text-left transition ${
                        votedTitle === title
                          ? 'border-emerald-400 bg-emerald-950/50'
                          : 'border-white/10 bg-black/40 hover:border-emerald-400/50'
                      }`}
                    >
                      <p className="text-xs font-bold text-white truncate">{title}</p>
                      <p className="text-[11px] font-black text-emerald-300 mt-1">{votes} suara</p>
                    </button>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* ================= TAB: ERA & NEGARA ================= */}
        {activeTab === 'era' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 overflow-x-auto gw-no-scrollbar">
              <button
                type="button"
                onClick={() => setSelectedEra('all')}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${selectedEra === 'all' ? 'bg-emerald-500 text-slate-950' : 'bg-white/10 text-white'}`}
              >
                Semua Era
              </button>
              {CARTOON_ERAS.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => setSelectedEra(e.id)}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${selectedEra === e.id ? 'bg-emerald-500 text-slate-950' : 'bg-white/10 text-white'}`}
                >
                  {e.label} ({e.years})
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredCatalog.map((item) => {
                const lb = licenseBadge(item.licenseStatus);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setDetailItem(item)}
                    className="flex gap-3 rounded-2xl border border-white/10 bg-white/5 p-3 text-left hover:border-emerald-400/50 transition"
                  >
                    <div
                      className="h-20 w-16 shrink-0 rounded-xl flex items-end p-1.5"
                      style={{ background: `linear-gradient(155deg, ${item.grad[0]}, ${item.grad[1]})` }}
                    >
                      <span className="text-sm">{item.flag}</span>
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="text-xs font-extrabold text-white truncate">{item.title}</p>
                      <p className="text-[10px] text-white/60">{item.studio} · {item.year}</p>
                      <span className={`inline-block rounded-full border px-2 py-0.5 text-[9px] font-bold ${lb.cls}`}>
                        {lb.label}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= TAB: LEGENDARIS & FILM ================= */}
        {activeTab === 'legendaris' && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-amber-400/35 bg-amber-950/30 p-3.5 text-xs text-amber-100 flex items-start gap-2">
              <ShieldCheck className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
              <p>
                <strong>Pemisahan Lisensi &amp; Hak Cipta:</strong> Daftar <em>Legendary Cartoon Collection</em> berikut adalah metadata katalog sejarah. Judul tanpa lisensi aktif ditandai <strong>Belum Tersedia untuk Ditonton</strong> dan tidak menyediakan pemutar ilegal.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {legendaryItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setDetailItem(item)}
                  className="rounded-2xl border border-white/10 bg-white/5 p-3.5 text-left space-y-2 hover:border-amber-400/50 transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-white truncate">{item.flag} {item.title}</p>
                      <p className="text-[10px] text-white/60">{item.studio} · {item.year}</p>
                    </div>
                    <span className="shrink-0 rounded-full border border-amber-400/40 bg-amber-500/20 px-2 py-0.5 text-[9px] font-bold text-amber-200">
                      Metadata
                    </span>
                  </div>
                  <p className="text-[11px] text-white/70 line-clamp-2">{item.synopsis}</p>
                  <p className="text-[10px] text-amber-300 font-semibold">
                    Pemegang hak: {item.rightsHolder}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB: GENVAR KIDS ================= */}
        {activeTab === 'kids' && (
          <div className="space-y-4">
            <section className="rounded-2xl border border-emerald-400/35 bg-gradient-to-r from-emerald-950/70 to-teal-950/60 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Lock className="h-4 w-4 text-emerald-300" />
                  <h3 className="text-sm font-extrabold text-white">GENVAR Kids Cartoon · Kontrol Orang Tua</h3>
                </div>
                <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                  Bebas Iklan Dewasa
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <label className="inline-flex items-center gap-2">
                  <span>Filter Usia:</span>
                  <select value={kidsMaxAge} onChange={(e) => setKidsMaxAge(e.target.value as 'SU' | '3+' | '7+')} className="rounded-lg bg-slate-900 border border-white/15 px-2.5 py-1 text-white">
                    <option value="SU">Semua Umur (SU)</option>
                    <option value="3+">Usia 3+</option>
                    <option value="7+">Usia 7+</option>
                  </select>
                </label>
                <label className="inline-flex items-center gap-2">
                  <span>Batas Tonton: <strong>{kidsDailyLimitMin} mnt/hari</strong></span>
                  <input type="range" min={15} max={120} step={15} value={kidsDailyLimitMin} onChange={(e) => setKidsDailyLimitMin(Number(e.target.value))} className="w-24 accent-emerald-400" />
                </label>
              </div>
            </section>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {filteredCatalog.filter((c) => c.licenseStatus !== 'metadata_katalog').map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openPlayer(item, 0)}
                  className="rounded-2xl border border-emerald-400/25 p-3 text-left h-36 flex flex-col justify-between"
                  style={{ background: `linear-gradient(155deg, ${item.grad[0]}, ${item.grad[1]})` }}
                >
                  <div className="flex justify-between w-full">
                    <span className="text-sm">{item.flag}</span>
                    <span className="rounded-full bg-black/50 px-2 py-0.5 text-[9px] font-bold text-white">{item.ageRating}</span>
                  </div>
                  <div>
                    <p className="text-xs font-extrabold text-white drop-shadow">{item.title}</p>
                    <p className="text-[9px] text-white/85">{item.genres[0]}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB: WATCHLIST & RIWAYAT ================= */}
        {activeTab === 'watchlist' && (
          <div className="space-y-4">
            <section className="space-y-2.5">
              <h3 className="text-xs font-extrabold text-emerald-300">Watchlist Saya ({watchlistItems.length})</h3>
              {watchlistItems.length === 0 ? (
                <p className="text-xs text-white/50">Belum ada kartun tersimpan.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {watchlistItems.map((it) => (
                    <div key={it.id} className="flex items-center justify-between gap-2 rounded-2xl border border-white/10 bg-white/5 p-3">
                      <button type="button" onClick={() => setDetailItem(it)} className="text-left min-w-0 flex-1">
                        <p className="text-xs font-extrabold text-white truncate">{it.flag} {it.title}</p>
                        <p className="text-[10px] text-white/60">{it.studio} · {it.year}</p>
                      </button>
                      <button type="button" onClick={() => toggleWatchlist(it.id, it.title)} className="text-[10px] font-bold text-rose-300 hover:underline">
                        Hapus
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="space-y-2.5">
              <h3 className="text-xs font-extrabold text-emerald-300">Lanjutkan Menonton ({history.length})</h3>
              {history.length === 0 ? (
                <p className="text-xs text-white/50">Riwayat tontonan akan otomatis muncul saat Anda memutar kartun berlisensi.</p>
              ) : (
                <div className="space-y-2">
                  {history.map((h) => {
                    const it = catalog.find((c) => c.id === h.itemId);
                    if (!it) return null;
                    return (
                      <button
                        key={h.itemId}
                        type="button"
                        onClick={() => openPlayer(it, 0)}
                        className="w-full flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-left hover:border-emerald-400/50"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate">{it.title} — {h.epTitle}</p>
                          <p className="text-[10px] text-white/50">{h.watchedAt}</p>
                        </div>
                        <Play className="h-4 w-4 text-emerald-400 shrink-0" />
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}

        {/* ================= TAB: ADMIN & 21 DB TABLES ================= */}
        {activeTab === 'admin' && (
          <div className="space-y-4">
            <form onSubmit={handleAdminAdd} className="rounded-2xl border border-emerald-500/30 bg-white/5 p-4 space-y-3 text-xs">
              <h3 className="font-extrabold text-emerald-300 flex items-center gap-1.5">
                <Plus className="h-4 w-4" /> Panel Admin: Tambah Katalog Kartun Dinamis
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                <input value={adminTitle} onChange={(e) => setAdminTitle(e.target.value)} placeholder="Judul kartun..." className="rounded-xl bg-black/40 border border-white/15 px-3 py-2 text-white" />
                <input value={adminStudio} onChange={(e) => setAdminStudio(e.target.value)} placeholder="Nama studio..." className="rounded-xl bg-black/40 border border-white/15 px-3 py-2 text-white" />
                <input value={adminYear} onChange={(e) => setAdminYear(e.target.value)} placeholder="Tahun rilis" className="rounded-xl bg-black/40 border border-white/15 px-3 py-2 text-white" />
                <select value={adminCountry} onChange={(e) => setAdminCountry(e.target.value)} className="rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white">
                  {CARTOON_COUNTRIES_FULL.filter((c) => c.id !== 'all').map((c) => (
                    <option key={c.id} value={c.id}>{c.flag} {c.label}</option>
                  ))}
                </select>
                <select value={adminGenre} onChange={(e) => setAdminGenre(e.target.value)} className="rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white">
                  {CARTOON_30_GENRES.map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
                <select value={adminLicense} onChange={(e) => setAdminLicense(e.target.value as CartoonCatalogItem['licenseStatus'])} className="rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white">
                  <option value="original_genvar">Original GENVAR</option>
                  <option value="mitra_berlisensi">Mitra Berlisensi</option>
                  <option value="domain_publik">Domain Publik</option>
                  <option value="metadata_katalog">Metadata Katalog Saja</option>
                </select>
              </div>
              <button type="submit" className="rounded-full bg-emerald-600 px-5 py-2 font-extrabold text-white hover:bg-emerald-500">
                Tambahkan ke Katalog
              </button>
            </form>

            <section className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-2.5">
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4 text-emerald-400" />
                <h3 className="text-xs font-extrabold text-white">
                  Struktur {CARTOON_WORLD_21_DB_TABLES.length} Tabel Database Cartoon World
                </h3>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                {CARTOON_WORLD_21_DB_TABLES.map((tb, i) => (
                  <div key={tb} className="rounded-xl bg-black/40 border border-white/10 px-3 py-1.5 text-[11px]">
                    <span className="text-emerald-400 font-black mr-1">{i + 1}.</span>
                    <span className="text-white font-semibold">{tb}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>

      {/* ================= GENRE 30 DRAWER ================= */}
      {showGenreDrawer && (
        <div className="fixed inset-0 z-[65] flex items-center justify-center bg-black/75 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-xl rounded-3xl border border-emerald-500/30 bg-zinc-950 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-extrabold">Pilih 30 Genre Animasi Dunia</h3>
              <button type="button" onClick={() => setShowGenreDrawer(false)}><X className="h-5 w-5 text-white/70" /></button>
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-72 overflow-y-auto">
              <button
                type="button"
                onClick={() => { setSelectedGenre('all'); setShowGenreDrawer(false); }}
                className={`rounded-full px-3 py-1 text-xs font-bold ${selectedGenre === 'all' ? 'bg-emerald-500 text-slate-950' : 'bg-white/10 text-white'}`}
              >
                Semua Genre
              </button>
              {CARTOON_30_GENRES.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => { setSelectedGenre(g); setShowGenreDrawer(false); }}
                  className={`rounded-full px-3 py-1 text-xs font-bold ${selectedGenre === g ? 'bg-emerald-500 text-slate-950' : 'bg-white/10 text-white hover:bg-white/20'}`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================= DETAIL MODAL ================= */}
      {detailItem && (
        <div className="fixed inset-0 z-[68] flex items-center justify-center bg-black/80 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-lg max-h-[88vh] overflow-y-auto rounded-3xl border border-emerald-400/35 bg-zinc-950 shadow-2xl">
            <div
              className="p-4 flex items-start justify-between gap-2"
              style={{ background: `linear-gradient(135deg, ${detailItem.grad[0]}, ${detailItem.grad[1]})` }}
            >
              <div>
                <span className="inline-block rounded-full bg-black/45 px-2.5 py-0.5 text-[10px] font-bold text-white mb-1">
                  {detailItem.flag} {detailItem.year} · Rating {detailItem.ageRating} · {detailItem.access}
                </span>
                <h3 className="font-display text-lg font-black text-white drop-shadow">{detailItem.title}</h3>
                <p className="text-xs text-white/90">{detailItem.studio}</p>
              </div>
              <button type="button" onClick={() => setDetailItem(null)} className="rounded-full bg-black/30 p-1.5 text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-4 space-y-3 text-xs">
              <p className="text-white/85 leading-relaxed">{detailItem.synopsis}</p>
              <div className="flex flex-wrap gap-1.5">
                {detailItem.genres.map((g) => (
                  <span key={g} className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold text-emerald-200">{g}</span>
                ))}
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3 space-y-1">
                <p className="font-bold text-white">Status Hak Tayang: {licenseBadge(detailItem.licenseStatus).label}</p>
                <p className="text-[11px] text-white/70">Pemegang Hak: {detailItem.rightsHolder}</p>
                <p className="text-[11px] text-amber-200">{detailItem.licenseNote}</p>
              </div>
              <div className="flex items-center gap-2">
                {detailItem.licenseStatus !== 'metadata_katalog' && detailItem.episodes.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      const it = detailItem;
                      setDetailItem(null);
                      openPlayer(it, 0);
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-emerald-500 py-2 font-black text-slate-950"
                  >
                    <Play className="h-4 w-4 fill-slate-950" /> Putar Episode 1
                  </button>
                ) : (
                  <div className="flex-1 rounded-full bg-amber-500/20 border border-amber-400/35 py-2 text-center font-bold text-amber-200">
                    Belum Tersedia untuk Ditonton (Metadata Saja)
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => toggleWatchlist(detailItem.id, detailItem.title)}
                  className="rounded-full border border-white/20 px-4 py-2 font-bold text-white"
                >
                  {watchlist.includes(detailItem.id) ? 'Disimpan' : 'Watchlist'}
                </button>
              </div>
              {detailItem.episodes.length > 0 && (
                <div className="space-y-1.5 pt-2">
                  <p className="font-extrabold text-emerald-300">Daftar Episode ({detailItem.episodes.length})</p>
                  {detailItem.episodes.map((ep, idx) => (
                    <button
                      key={ep.id}
                      type="button"
                      onClick={() => {
                        const it = detailItem;
                        setDetailItem(null);
                        openPlayer(it, idx);
                      }}
                      className="w-full flex items-center justify-between rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-left hover:bg-white/10"
                    >
                      <span className="font-bold text-white">S{ep.season}E{ep.number} · {ep.title}</span>
                      <span className="text-[10px] text-emerald-300">{ep.duration}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= PROFESSIONAL CARTOON PLAYER ================= */}
      {playerState && (
        <div className="fixed inset-0 z-[72] flex items-center justify-center bg-black/90 p-3" role="dialog" aria-modal="true">
          <div className="w-full max-w-2xl overflow-hidden rounded-3xl border border-emerald-400/35 bg-zinc-950 shadow-2xl">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10">
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-extrabold text-white">
                  {playerState.item.title}
                </p>
                <p className="truncate text-[10px] text-emerald-300">
                  {playerState.item.episodes[playerState.epIndex]?.title || 'Pratinjau Resmi'} · {playbackRate}x
                </p>
              </div>
              <button type="button" onClick={() => setPlayerState(null)} aria-label="Tutup pemutar">
                <X className="h-5 w-5 text-white/75" />
              </button>
            </div>
            <div
              className="relative aspect-video flex flex-col items-center justify-center gap-2 overflow-hidden"
              style={{ background: `linear-gradient(135deg, ${playerState.item.grad[0]}, ${playerState.item.grad[1]})` }}
            >
              {playerState.mediaUrl && (
                <img src={playerState.mediaUrl} alt={playerState.item.title} className="absolute inset-0 h-full w-full object-contain bg-black/50" />
              )}
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="relative flex h-14 w-14 items-center justify-center rounded-full bg-black/55 border border-white/30 text-white hover:scale-105 transition"
              >
                {isPlaying ? <Pause className="h-7 w-7" /> : <Play className="h-7 w-7 fill-white ml-0.5" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSkipIntroToast(true);
                  setPlayerSec((s) => s + 30);
                  window.setTimeout(() => setSkipIntroToast(false), 1800);
                }}
                className="absolute right-3 bottom-12 rounded-full bg-black/70 border border-white/25 px-3 py-1 text-[10px] font-bold text-white hover:bg-emerald-600"
              >
                Skip Intro +30d
              </button>
              {showCC && (
                <p className="absolute bottom-3 inset-x-4 text-center">
                  <span className="inline-block rounded bg-black/75 px-2.5 py-1 text-[11px] font-semibold text-white">
                    [Subtitle {subLang}] {playerState.item.episodes[playerState.epIndex]?.synopsis || playerState.item.synopsis}
                  </span>
                </p>
              )}
              {skipIntroToast && (
                <span className="absolute top-3 left-3 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-bold">
                  Intro dilewati
                </span>
              )}
            </div>
            <div className="p-3 flex flex-wrap items-center justify-between gap-2 text-[11px] bg-zinc-950 border-t border-white/10">
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" onClick={() => setShowCC((v) => !v)} className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-bold ${showCC ? 'bg-emerald-600 text-white' : 'bg-white/10 text-white/70'}`}>
                  <Subtitles className="h-3.5 w-3.5" /> CC
                </button>
                <select value={subLang} onChange={(e) => setSubLang(e.target.value)} className="rounded-lg bg-white/10 px-2 py-1 text-white">
                  {CARTOON_LANGUAGES.map((l) => <option key={l} value={l} className="bg-slate-900">{l}</option>)}
                </select>
                <select value={audioLang} onChange={(e) => setAudioLang(e.target.value)} className="rounded-lg bg-white/10 px-2 py-1 text-white">
                  {playerState.item.languages.map((l) => <option key={l} value={l} className="bg-slate-900">Audio: {l}</option>)}
                </select>
                <select value={playbackRate} onChange={(e) => setPlaybackRate(Number(e.target.value))} className="rounded-lg bg-white/10 px-2 py-1 text-white">
                  {[0.75, 1, 1.25, 1.5, 2].map((r) => <option key={r} value={r} className="bg-slate-900">{r}x</option>)}
                </select>
              </div>
              <span className="inline-flex items-center gap-1 text-emerald-300 font-bold">
                <Clock className="h-3.5 w-3.5" /> {Math.floor(playerSec / 60)}:{String(playerSec % 60).padStart(2, '0')}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ================= GENVAR ANIMATION STUDIO MODAL ================= */}
      <GenvarAnimationStudioModal
        isOpen={showStudio}
        onClose={() => setShowStudio(false)}
        onPublishToCartoonWorld={handlePublishFromStudio}
        onOpenToast={onOpenToast}
      />
    </div>
  );
};
