import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronUp,
  AlertTriangle,
  ArrowLeft,
  Car,
  ChevronDown,
  Gamepad2,
  Globe,
  Heart,
  History,
  Info,
  Loader2,
  Maximize2,
  Minimize2,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Tv,
  X,
} from 'lucide-react';
import { useGameWorld } from '../hooks/useGameWorld';
import {
  GameDetailModal,
  ExternalLinkConfirmModal,
  type GameDetailTarget,
} from './game/GameDetailAndLinkModals';
import {
  CartoonAnimeWorldSection,
  FavoritesAndHistorySection,
  GameSourcesSection,
  NostalgiaWorldSection,
  VehicleWorldSection,
} from './game/GameWorldSections';
import { GameAdminPanel } from './game/GameAdminPanel';
import {
  GAME_COLLECTIONS,
  GAME_COLLECTION_GROUPS,
  buildCategoryCounts,
  buildCollectionCounts,
  buildGameMonetizeRssUrl,
  filterAndPaginateGames,
  mergeUniqueGames,
  normalizeGameMonetizeList,
  type GamePopularity,
  type GamesApiResponse,
  type GenvarGameItem,
} from '../utils/genvarGame';

interface GenvarGameViewProps {
  onBack: () => void;
  onOpenToast?: (msg: string) => void;
  userHandle?: string;
}

type GameHubTab = 'katalog' | 'sumber' | 'vehicle' | 'nostalgia' | 'kartun' | 'favorit' | 'admin';

const HUB_TABS: { id: GameHubTab; label: string; icon: React.ReactNode }[] = [
  { id: 'katalog', label: 'Katalog', icon: <Gamepad2 className="h-3.5 w-3.5" /> },
  { id: 'sumber', label: '7 Sumber', icon: <Globe className="h-3.5 w-3.5" /> },
  { id: 'vehicle', label: 'Vehicle', icon: <Car className="h-3.5 w-3.5" /> },
  { id: 'nostalgia', label: 'Nostalgia', icon: <History className="h-3.5 w-3.5" /> },
  { id: 'kartun', label: 'Kartun & Anime', icon: <Tv className="h-3.5 w-3.5" /> },
  { id: 'favorit', label: 'Favorit', icon: <Heart className="h-3.5 w-3.5" /> },
  { id: 'admin', label: 'Admin', icon: <ShieldCheck className="h-3.5 w-3.5" /> },
];

const POPULARITY_OPTIONS: { id: GamePopularity; label: string }[] = [
  { id: 'newest', label: 'Terbaru' },
  { id: 'mostplayed', label: 'Terpopuler' },
  { id: 'hotgames', label: 'Sedang Hot' },
  { id: 'bestgames', label: 'Terbaik' },
];

const PAGE_SIZE = 100;
const PLAYER_LOAD_TIMEOUT_MS = 20000;

interface GameCardProps {
  game: GenvarGameItem;
  isFavorite: boolean;
  onPlay: (game: GenvarGameItem) => void;
  onDetail: (game: GenvarGameItem) => void;
  onToggleFavorite: (game: GenvarGameItem) => void;
}

const GameCard: React.FC<GameCardProps> = React.memo(
  ({ game, isFavorite, onPlay, onDetail, onToggleFavorite }) => {
    const [imgFailed, setImgFailed] = useState(false);

    return (
      <div
        className="group flex flex-col overflow-hidden rounded-2xl border border-emerald-500/25 bg-[#071611] text-left transition-colors hover:border-[#00ff88]/70"
        style={{ contentVisibility: 'auto', containIntrinsicSize: '200px 235px' }}
      >
        <button
          type="button"
          onClick={() => onPlay(game)}
          className="relative aspect-[4/3] w-full overflow-hidden bg-[#030d09] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00ff88]"
        >
          {game.thumb && !imgFailed ? (
            <img
              src={game.thumb}
              alt={game.title}
              loading="lazy"
              decoding="async"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-emerald-500/60">
              <Gamepad2 className="h-8 w-8" />
              <span className="text-[10px] font-semibold">Game HTML5</span>
            </div>
          )}
        </button>
        <div className="flex flex-1 flex-col justify-between gap-2 p-2.5">
          <button
            type="button"
            onClick={() => onPlay(game)}
            className="text-left focus:outline-none"
          >
            <h3 className="line-clamp-2 text-xs sm:text-[13px] font-bold leading-snug text-white group-hover:text-[#00ff88]">
              {game.title}
            </h3>
          </button>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-1.5">
              <span className="truncate rounded-md border border-[#00ff88]/30 bg-[#00ff88]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#66ffb5]">
                {game.category}
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 text-[10px] font-semibold text-emerald-300/80">
                <span>Main</span>
                <span className="h-1.5 w-1.5 rounded-full bg-[#00ff88]" aria-hidden="true" />
              </span>
            </div>
            <div className="flex items-center justify-between gap-1.5 pt-0.5">
              <button
                type="button"
                onClick={() => onDetail(game)}
                className="flex-1 rounded-lg border border-white/15 bg-white/5 py-1 text-[10px] font-bold text-emerald-100 hover:border-[#00ff88]/60 hover:text-white transition"
              >
                Detail
              </button>
              <button
                type="button"
                onClick={() => onToggleFavorite(game)}
                aria-label={isFavorite ? `Hapus ${game.title} dari favorit` : `Simpan ${game.title} ke favorit`}
                className={`flex h-6 w-7 shrink-0 items-center justify-center rounded-lg border transition ${
                  isFavorite
                    ? 'border-rose-400/60 bg-rose-500/20 text-rose-300'
                    : 'border-white/15 bg-white/5 text-slate-300 hover:border-rose-400/60 hover:text-rose-200'
                }`}
              >
                <Heart className={`h-3 w-3 ${isFavorite ? 'fill-current' : ''}`} />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }
);
GameCard.displayName = 'GameCard';

export const GenvarGameView: React.FC<GenvarGameViewProps> = ({
  onBack,
  onOpenToast,
  userHandle = '@kreator.genvar',
}) => {
  const world = useGameWorld(userHandle);
  const [hubTab, setHubTab] = useState<GameHubTab>('katalog');
  const [popularity, setPopularity] = useState<GamePopularity>('newest');
  const [category, setCategory] = useState<string>('All');
  const [collection, setCollection] = useState<string>('');
  const [collectionsExpanded, setCollectionsExpanded] = useState<boolean>(true);
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilterLabel, setActiveFilterLabel] = useState<string | null>(null);
  const [detailTarget, setDetailTarget] = useState<GameDetailTarget | null>(null);
  const [externalModal, setExternalModal] = useState<{
    title: string;
    url: string;
    sourceName: string;
    licenseNote?: string;
  } | null>(null);

  const [games, setGames] = useState<GenvarGameItem[]>([]);
  const [categories, setCategories] = useState<{ name: string; count: number }[]>([]);
  const [collectionCounts, setCollectionCounts] = useState<Record<string, number>>({});
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [dataSourceLabel, setDataSourceLabel] = useState<'server-proxy' | 'direct-rss'>('server-proxy');

  // Fullscreen in-app game player state
  const [activeGame, setActiveGame] = useState<GenvarGameItem | null>(null);
  const [iframeLoading, setIframeLoading] = useState(false);
  const [iframeTimedOut, setIframeTimedOut] = useState(false);
  const [iframeReloadKey, setIframeReloadKey] = useState(0);
  const [infoOpen, setInfoOpen] = useState(false);
  const [isBrowserFullscreen, setIsBrowserFullscreen] = useState(false);

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const playerContainerRef = useRef<HTMLDivElement | null>(null);
  const resultsTopRef = useRef<HTMLDivElement | null>(null);
  const requestTokenRef = useRef(0);
  const directCacheRef = useRef<Record<string, GenvarGameItem[]>>({});

  // Debounce search input so low-end phones never stutter while typing.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearchQuery(searchInput.trim());
    }, 280);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  // Listen to native fullscreen changes (e.g. user presses Esc on desktop).
  useEffect(() => {
    const onFsChange = () => {
      setIsBrowserFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Lock body scroll while playing fullscreen.
  useEffect(() => {
    if (!activeGame) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [activeGame]);

  // Timeout notice if an embedded game host is slow/unreachable.
  useEffect(() => {
    if (!activeGame || !iframeLoading) return;
    const timer = window.setTimeout(() => {
      setIframeTimedOut(true);
    }, PLAYER_LOAD_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [activeGame, iframeLoading, iframeReloadKey]);

  const fetchGamesPage = useCallback(
    async (opts: {
      targetPage: number;
      append: boolean;
      targetPopularity: GamePopularity;
      targetCategory: string;
      targetCollection: string;
      targetQuery: string;
    }) => {
      const token = ++requestTokenRef.current;
      if (opts.append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
        setErrorMsg(null);
      }

      const qs = new URLSearchParams({
        page: String(opts.targetPage),
        amount: String(PAGE_SIZE),
        popularity: opts.targetPopularity,
        category: opts.targetCategory,
        collection: opts.targetCollection,
        q: opts.targetQuery,
      });

      try {
        const resp = await fetch(`/api/games?${qs.toString()}`);
        if (!resp.ok) {
          throw new Error(`HTTP ${resp.status}`);
        }
        const data = (await resp.json()) as GamesApiResponse;
        if (token !== requestTokenRef.current) return;

        setDataSourceLabel('server-proxy');
        setCategories(Array.isArray(data.categories) ? data.categories : []);
        if (data.collectionCounts && typeof data.collectionCounts === 'object') {
          setCollectionCounts(data.collectionCounts);
        }
        setTotal(data.total);
        setTotalPages(data.totalPages);
        setPage(data.page);
        setHasMore(Boolean(data.hasMore));
        setGames((prev) => (opts.append ? mergeUniqueGames(prev, data.games) : data.games));
        setErrorMsg(null);
      } catch (proxyErr) {
        // Fallback directly to the official GameMonetize RSS feed if the local proxy route fails.
        try {
          let rawList = directCacheRef.current[opts.targetPopularity];
          if (!rawList) {
            const directUrl = buildGameMonetizeRssUrl({
              page: 1,
              category: 'All',
              popularity: opts.targetPopularity,
              amount: 'All',
            });
            const directResp = await fetch(directUrl);
            if (!directResp.ok) throw new Error(`RSS HTTP ${directResp.status}`);
            const json = await directResp.json();
            rawList = normalizeGameMonetizeList(json);
            directCacheRef.current[opts.targetPopularity] = rawList;
          }
          if (token !== requestTokenRef.current) return;

          const sliced = filterAndPaginateGames(rawList, {
            category: opts.targetCategory,
            collection: opts.targetCollection,
            query: opts.targetQuery,
            page: opts.targetPage,
            amount: PAGE_SIZE,
          });
          setDataSourceLabel('direct-rss');
          setCategories(buildCategoryCounts(rawList));
          setCollectionCounts(buildCollectionCounts(rawList));
          setTotal(sliced.total);
          setTotalPages(sliced.totalPages);
          setPage(sliced.page);
          setHasMore(sliced.hasMore);
          setGames((prev) => (opts.append ? mergeUniqueGames(prev, sliced.games) : sliced.games));
          setErrorMsg(null);
        } catch (fallbackErr) {
          if (token !== requestTokenRef.current) return;
          const detail =
            fallbackErr instanceof Error
              ? fallbackErr.message
              : proxyErr instanceof Error
                ? proxyErr.message
                : 'Koneksi gagal';
          setErrorMsg(`Tidak dapat memuat game asli dari GameMonetize (${detail}).`);
        }
      } finally {
        if (token === requestTokenRef.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    []
  );

  // Fetch page 1 whenever filters or search change.
  useEffect(() => {
    fetchGamesPage({
      targetPage: 1,
      append: false,
      targetPopularity: popularity,
      targetCategory: category,
      targetCollection: collection,
      targetQuery: searchQuery,
    });
  }, [popularity, category, collection, searchQuery, fetchGamesPage]);

  const handleLoadNextPage = useCallback(() => {
    if (loading || loadingMore || !hasMore) return;
    fetchGamesPage({
      targetPage: page + 1,
      append: true,
      targetPopularity: popularity,
      targetCategory: category,
      targetCollection: collection,
      targetQuery: searchQuery,
    });
  }, [loading, loadingMore, hasMore, page, popularity, category, collection, searchQuery, fetchGamesPage]);

  // Smooth infinite scroll (page=2, page=3, ...) when sentinel enters viewport.
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasMore || loading || loadingMore || activeGame) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          handleLoadNextPage();
        }
      },
      { rootMargin: '450px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, loading, loadingMore, activeGame, handleLoadNextPage]);

  const customMetaMap = useMemo(() => {
    const map = new Map<
      string,
      {
        sourceId: string;
        publisher: string;
        licenseStatus: 'resmi_embed' | 'tautan_resmi' | 'info_resmi_non_rom' | 'menunggu_izin';
        availability: 'online' | 'terbatas' | 'offline' | 'belum_dicek';
        embedAllowed: boolean;
        devices: ('Android' | 'Tablet' | 'Laptop' | 'Desktop')[];
      }
    >();
    for (const g of world.customGames) {
      map.set(g.id, {
        sourceId: g.sourceId,
        publisher: g.publisher,
        licenseStatus: g.licenseStatus,
        availability: g.availability,
        embedAllowed: g.embedAllowed,
        devices: g.devices,
      });
    }
    return map;
  }, [world.customGames]);

  const handlePlayGame = useCallback(
    (game: GenvarGameItem) => {
      const meta = customMetaMap.get(game.id);
      const sourceId = meta?.sourceId || 'gamemonetize';
      const embedAllowed = meta ? meta.embedAllowed : true;

      void world.recordPlay({
        gameId: game.id,
        title: game.title,
        thumb: game.thumb,
        category: game.category,
        url: game.url,
        sourceId,
        embedAllowed,
      });

      if (!embedAllowed) {
        const srcName = world.sources.find((s) => s.id === sourceId)?.name || sourceId;
        setExternalModal({
          title: game.title,
          url: game.url,
          sourceName: srcName,
          licenseNote: 'Sumber eksternal resmi tanpa iframe bebas.',
        });
        return;
      }

      setActiveGame(game);
      setIframeLoading(true);
      setIframeTimedOut(false);
      setInfoOpen(false);
      setIframeReloadKey((k) => k + 1);
    },
    [customMetaMap, world]
  );

  const handleOpenDetail = useCallback(
    (game: GenvarGameItem) => {
      const meta = customMetaMap.get(game.id);
      const sourceId = meta?.sourceId || 'gamemonetize';
      const sourceName = world.sources.find((s) => s.id === sourceId)?.name || 'GameMonetize';
      setDetailTarget({
        id: game.id,
        title: game.title,
        description: game.description,
        instructions: game.instructions,
        thumb: game.thumb,
        category: game.category,
        url: game.url,
        sourceId,
        sourceName,
        publisher: meta?.publisher || sourceName,
        licenseStatus: meta?.licenseStatus || 'resmi_embed',
        availability: meta?.availability || 'online',
        embedAllowed: meta ? meta.embedAllowed : true,
        devices: meta?.devices || ['Android', 'Tablet', 'Laptop', 'Desktop'],
      });
    },
    [customMetaMap, world.sources]
  );

  const handleToggleFavoriteGame = useCallback(
    async (game: GenvarGameItem) => {
      const meta = customMetaMap.get(game.id);
      const sourceId = meta?.sourceId || 'gamemonetize';
      const added = await world.toggleFavorite({
        gameId: game.id,
        title: game.title,
        thumb: game.thumb,
        category: game.category,
        url: game.url,
        sourceId,
        embedAllowed: meta ? meta.embedAllowed : true,
      });
      onOpenToast?.(added ? `Disimpan ke Favorit: ${game.title}` : `Dihapus dari Favorit: ${game.title}`);
    },
    [customMetaMap, onOpenToast, world]
  );

  const handleSelectWorldQuery = useCallback((query: string, label: string) => {
    setHubTab('katalog');
    setCollection('');
    setCategory('All');
    setSearchInput(query);
    setSearchQuery(query);
    setActiveFilterLabel(label);
    window.setTimeout(() => {
      resultsTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  }, []);

  const displayedGames = useMemo(() => {
    const enabledCustom = world.customGames
      .filter((g) => g.enabled)
      .filter((g) => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
          g.title.toLowerCase().includes(q) ||
          g.category.toLowerCase().includes(q) ||
          g.description.toLowerCase().includes(q)
        );
      })
      .map<GenvarGameItem>((g) => ({
        id: g.id,
        title: g.title,
        description: g.description,
        instructions: g.instructions,
        url: g.url,
        thumb: g.thumb,
        category: g.category,
        tags: g.tags,
        width: 1280,
        height: 720,
      }));
    if (enabledCustom.length === 0 || page !== 1 || collection) return games;
    return mergeUniqueGames(enabledCustom, games);
  }, [world.customGames, searchQuery, games, page, collection]);

  const handleCloseGame = useCallback(() => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    setActiveGame(null);
    setIframeLoading(false);
    setIframeTimedOut(false);
    setInfoOpen(false);
  }, []);

  const handleReloadGame = useCallback(() => {
    setIframeLoading(true);
    setIframeTimedOut(false);
    setIframeReloadKey((k) => k + 1);
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    const container = playerContainerRef.current;
    if (!container) return;
    if (!document.fullscreenElement) {
      container.requestFullscreen?.().catch(() => {
        onOpenToast?.('Perangkat ini sudah menampilkan mode layar penuh di dalam GENVAR WORD.');
      });
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, [onOpenToast]);

  const totalFormatted = useMemo(() => total.toLocaleString('id-ID'), [total]);
  const activeCollectionDef = useMemo(
    () => GAME_COLLECTIONS.find((c) => c.id === collection) || null,
    [collection]
  );

  const handleSelectCollection = useCallback(
    (colId: string) => {
      const nextCol = collection === colId ? '' : colId;
      setCollection(nextCol);
      setCategory('All');
      setSearchInput('');
      setSearchQuery('');
      if (nextCol) {
        window.setTimeout(() => {
          resultsTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 80);
      }
    },
    [collection]
  );

  const handleResetFilters = useCallback(() => {
    setCollection('');
    setCategory('All');
    setSearchInput('');
    setSearchQuery('');
    setActiveFilterLabel(null);
  }, []);

  return (
    <div className="min-h-[100dvh] bg-[#030b08] text-white px-3 sm:px-6 pt-4 pb-28 lg:pb-12">
      <div className="mx-auto max-w-[1680px] space-y-4">
        {/* Top Bar */}
        <header className="space-y-3 rounded-2xl border border-[#00ff88]/25 bg-[#061510] p-3.5 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={onBack}
                className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-[#00ff88]/40 bg-[#0a2118] px-3.5 text-xs font-bold text-[#66ffb5] hover:bg-[#0f2f22] active:scale-95 transition"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Kembali</span>
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#00ff88]/15 border border-[#00ff88]/50 text-[#00ff88]">
                    <Gamepad2 className="h-4 w-4" />
                  </span>
                  <h1 className="font-display truncate text-xl sm:text-2xl font-black tracking-tight text-white">
                    GENVAR<span className="text-[#00ff88]">GAME</span>
                  </h1>
                </div>
                <p className="mt-0.5 text-[11px] sm:text-xs text-emerald-200/80">
                  {loading
                    ? 'Memuat katalog game asli dari GameMonetize...'
                    : `${totalFormatted} game HTML5 asli siap main fullscreen di dalam GENVAR WORD`}
                </p>
              </div>
            </div>

            {/* Popularity Switcher */}
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Urutkan game">
              {POPULARITY_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPopularity(opt.id)}
                  className={`min-h-[34px] rounded-full border px-3 text-[11px] font-bold transition ${
                    popularity === opt.id
                      ? 'border-[#00ff88] bg-[#00ff88] text-[#03140c]'
                      : 'border-emerald-500/30 bg-[#04100b] text-emerald-100 hover:border-[#00ff88]/60'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Search Input */}
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#00ff88]" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => {
                  const val = e.target.value;
                  setSearchInput(val);
                  if (val.trim()) {
                    setCollection('');
                    setCategory('All');
                  }
                }}
                placeholder="Cari: gta, downhill, mario, tom, masak, cacing..."
                aria-label="Cari game GENVARGAME"
                className="min-h-[44px] w-full rounded-xl border border-[#00ff88]/30 bg-[#030b08] pl-10 pr-10 text-sm text-white placeholder:text-slate-400 focus:border-[#00ff88] focus:outline-none"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('');
                    setSearchQuery('');
                  }}
                  aria-label="Hapus pencarian"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-300 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <div className="flex items-center gap-2 text-[11px] font-semibold text-emerald-200/80 px-1 shrink-0">
              <Sparkles className="h-3.5 w-3.5 text-[#00ff88]" />
              <span>
                Hal. {page}/{totalPages} · {games.length} dimuat
              </span>
            </div>
          </div>

          {/* Hub Navigation Tabs */}
          <nav className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none" aria-label="Navigasi GENVAR GAME WORLD">
            {HUB_TABS.map((tab) => {
              const active = hubTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setHubTab(tab.id)}
                  className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[11px] font-extrabold transition ${
                    active
                      ? 'border-[#00ff88] bg-[#00ff88] text-[#03140c] shadow-[0_0_12px_rgba(0,255,136,0.25)]'
                      : 'border-emerald-500/25 bg-[#04100b] text-emerald-100 hover:border-[#00ff88]/60 hover:text-[#66ffb5]'
                  }`}
                >
                  {tab.icon}
                  <span>
                    {tab.label}
                    {tab.id === 'favorit' && world.favorites.length > 0 ? ` (${world.favorites.length})` : ''}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Horizontally Scrollable Real Category Pills (Katalog only) */}
          {hubTab === 'katalog' && (
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              <button
                type="button"
                onClick={() => {
                  setCategory('All');
                  setCollection('');
                  setActiveFilterLabel(null);
                }}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-bold transition ${
                  category === 'All' && !collection
                    ? 'border-[#00ff88] bg-[#00ff88]/20 text-[#66ffb5]'
                    : 'border-white/10 bg-[#04100b] text-slate-300 hover:border-[#00ff88]/40'
                }`}
              >
                Semua ({categories.reduce((acc, c) => acc + c.count, 0).toLocaleString('id-ID')})
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => {
                    setCategory(cat.name);
                    setCollection('');
                    setActiveFilterLabel(null);
                  }}
                  className={`shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-bold transition ${
                    category === cat.name && !collection
                      ? 'border-[#00ff88] bg-[#00ff88]/20 text-[#66ffb5]'
                      : 'border-white/10 bg-[#04100b] text-slate-300 hover:border-[#00ff88]/40'
                  }`}
                >
                  {cat.name} ({cat.count})
                </button>
              ))}
            </div>
          )}
        </header>

        {/* Sub-hub Views */}
        {hubTab === 'sumber' && (
          <GameSourcesSection
            sources={world.sources}
            checkingSourceId={world.checkingSourceId}
            checkingAll={world.checkingAll}
            onCheckSource={(id) => {
              void world.checkSource(id).then((chk) => {
                onOpenToast?.(`Status dicek: ${chk.status}${chk.httpStatus ? ` (HTTP ${chk.httpStatus})` : ''}`);
              });
            }}
            onCheckAll={() => {
              void world.checkAllSources().then((list) => {
                const online = list.filter((s) => s.status === 'online').length;
                onOpenToast?.(`Pengecekan selesai: ${online}/${list.length} sumber online.`);
              });
            }}
            onOpenExternal={(payload) => setExternalModal(payload)}
            onOpenInternalCatalog={() => setHubTab('katalog')}
          />
        )}

        {hubTab === 'vehicle' && (
          <VehicleWorldSection onSelectQuery={handleSelectWorldQuery} />
        )}

        {hubTab === 'nostalgia' && (
          <NostalgiaWorldSection
            onSelectQuery={handleSelectWorldQuery}
            onOpenExternal={(payload) => setExternalModal(payload)}
          />
        )}

        {hubTab === 'kartun' && (
          <CartoonAnimeWorldSection
            onSelectQuery={handleSelectWorldQuery}
            onOpenExternal={(payload) => setExternalModal(payload)}
          />
        )}

        {hubTab === 'favorit' && (
          <FavoritesAndHistorySection
            favorites={world.favorites}
            history={world.history}
            onPlayItem={(item) => {
              handlePlayGame({
                id: item.id,
                title: item.title,
                thumb: item.thumb,
                category: item.category,
                url: item.url,
                description: '',
                instructions: '',
                tags: [],
                width: 1280,
                height: 720,
              });
            }}
            onRemoveFavorite={(fav) => {
              void world.toggleFavorite({
                gameId: fav.gameId,
                title: fav.title,
                thumb: fav.thumb,
                category: fav.category,
                url: fav.url,
                sourceId: fav.sourceId,
                embedAllowed: fav.embedAllowed,
              });
            }}
          />
        )}

        {hubTab === 'admin' && (
          <GameAdminPanel
            customGames={world.customGames}
            sources={world.sources}
            reports={world.reports}
            linkChecks={world.linkChecks}
            stats={world.stats}
            checkingAll={world.checkingAll}
            onAddGame={world.addCustomGame}
            onUpdateGame={world.updateCustomGame}
            onDeleteGame={world.deleteCustomGame}
            onAddSource={world.addSource}
            onCheckAllSources={world.checkAllSources}
            onCheckUrl={world.checkUrl}
            onResolveReport={world.resolveReport}
            onOpenToast={onOpenToast}
          />
        )}

        {hubTab === 'katalog' && (
          <>
        {/* Special Curated Collections Panel at Top of Catalog */}
        <section
          aria-label="Koleksi Khusus GENVARGAME"
          className="rounded-2xl border border-[#00ff88]/30 bg-[#05120d] p-3.5 sm:p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className="h-4 w-4 shrink-0 text-[#00ff88]" />
              <h2 className="font-display text-sm sm:text-base font-black text-white">
                Koleksi Khusus Pilihan
              </h2>
              {collectionCounts['game-cewek'] ? (
                <span className="hidden sm:inline-block rounded-full border border-[#00ff88]/40 bg-[#00ff88]/10 px-2 py-0.5 text-[10px] font-bold text-[#66ffb5]">
                  Game Cewek ({collectionCounts['game-cewek'] >= 200 ? '200+' : collectionCounts['game-cewek']})
                </span>
              ) : null}
            </div>
            <div className="flex items-center gap-1.5">
              {(collection || category !== 'All' || searchQuery) && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex min-h-[30px] items-center gap-1 rounded-full border border-emerald-400/40 bg-[#0a2118] px-2.5 text-[11px] font-bold text-emerald-100 hover:bg-[#113627]"
                >
                  <X className="h-3 w-3" />
                  <span>Semua Game</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setCollectionsExpanded((v) => !v)}
                aria-expanded={collectionsExpanded}
                className="inline-flex min-h-[30px] items-center gap-1 rounded-full border border-white/15 bg-black/30 px-2.5 text-[11px] font-bold text-emerald-200 hover:border-[#00ff88]/50"
              >
                <span>{collectionsExpanded ? 'Ringkas' : 'Lihat 23 Koleksi'}</span>
                {collectionsExpanded ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>

          {collectionsExpanded && (
            <div className="space-y-3">
              {GAME_COLLECTION_GROUPS.map((group) => {
                const groupCols = GAME_COLLECTIONS.filter((c) => c.group === group.id);
                const groupCount =
                  group.id === 'cewek' ? collectionCounts['game-cewek'] : undefined;
                return (
                  <div key={group.id} className="space-y-1.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-1 px-0.5">
                      <h3 className="text-[11px] sm:text-xs font-extrabold tracking-wide text-[#66ffb5]">
                        {group.title}
                        {typeof groupCount === 'number' && groupCount > 0 && (
                          <span className="ml-1.5 text-emerald-200/85">
                            ({groupCount >= 200 ? '200+' : groupCount} game)
                          </span>
                        )}
                      </h3>
                      <span className="hidden md:inline text-[10px] text-slate-400">
                        {group.subtitle}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {groupCols.map((col) => {
                        const isActive = collection === col.id;
                        const count = collectionCounts[col.id];
                        const countText =
                          typeof count === 'number'
                            ? col.isGroupParent && count >= 200
                              ? '200+'
                              : count.toLocaleString('id-ID')
                            : '...';
                        return (
                          <button
                            key={col.id}
                            type="button"
                            onClick={() => handleSelectCollection(col.id)}
                            className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3 text-[11px] font-bold transition active:scale-95 ${
                              isActive
                                ? 'border-[#00ff88] bg-[#00ff88] text-[#03140c] shadow-[0_0_12px_rgba(0,255,136,0.3)]'
                                : col.isGroupParent
                                  ? 'border-[#00ff88]/55 bg-[#00ff88]/15 text-[#8effc8] hover:bg-[#00ff88]/25'
                                  : 'border-emerald-500/25 bg-[#071a13] text-emerald-50 hover:border-[#00ff88]/65 hover:text-[#66ffb5]'
                            }`}
                          >
                            <span>{col.label}</span>
                            <span
                              className={`text-[10px] tabular-nums ${
                                isActive ? 'text-[#03140c]/80' : 'text-emerald-300/75'
                              }`}
                            >
                              ({countText})
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Active Collection / Search Summary Bar */}
        <div ref={resultsTopRef} className="scroll-mt-3 flex flex-wrap items-center justify-between gap-2 px-0.5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-emerald-100">
            <span>
              {activeCollectionDef
                ? `Koleksi: ${activeCollectionDef.label}`
                : activeFilterLabel
                  ? `Pilihan: ${activeFilterLabel}`
                  : searchQuery
                    ? `Hasil pencarian: "${searchQuery}"`
                    : category !== 'All'
                      ? `Kategori: ${category}`
                      : 'Semua Game Asli'}
            </span>
            <span className="rounded-full border border-[#00ff88]/35 bg-[#071611] px-2 py-0.5 text-[10px] text-[#66ffb5] tabular-nums">
              {loading ? '...' : `${totalFormatted} game`}
            </span>
          </div>
          {(activeCollectionDef || searchQuery || category !== 'All') && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-[11px] font-bold text-[#00ff88] hover:underline"
            >
              Tampilkan semua 5.000+ game
            </button>
          )}
        </div>

        {/* Honest Error Banner */}
        {errorMsg && (
          <div
            role="alert"
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-rose-500/45 bg-rose-950/50 px-4 py-3.5 text-sm text-rose-100"
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="h-5 w-5 shrink-0 text-rose-300 mt-0.5" />
              <div>
                <p className="font-bold">Katalog gagal dimuat</p>
                <p className="text-xs text-rose-200/90 mt-0.5">{errorMsg}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                fetchGamesPage({
                  targetPage: page > 1 && games.length > 0 ? page + 1 : 1,
                  append: games.length > 0 && page > 1,
                  targetPopularity: popularity,
                  targetCategory: category,
                  targetCollection: collection,
                  targetQuery: searchQuery,
                })
              }
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Coba Lagi</span>
            </button>
          </div>
        )}

        {/* Loading Skeleton Grid */}
        {loading && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                className="overflow-hidden rounded-2xl border border-emerald-500/15 bg-[#071611] animate-pulse"
              >
                <div className="aspect-[4/3] w-full bg-[#0c241b]" />
                <div className="p-2.5 space-y-2">
                  <div className="h-3 w-4/5 rounded bg-[#0c241b]" />
                  <div className="h-2.5 w-1/2 rounded bg-[#0c241b]" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Real Games Grid */}
        {!loading && displayedGames.length > 0 && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
              {displayedGames.map((game) => (
                <GameCard
                  key={game.id}
                  game={game}
                  isFavorite={world.favoriteIds.has(game.id)}
                  onPlay={handlePlayGame}
                  onDetail={handleOpenDetail}
                  onToggleFavorite={(g) => void handleToggleFavoriteGame(g)}
                />
              ))}
            </div>

            {/* Infinite Scroll Sentinel + Manual Backup Trigger */}
            <div
              ref={sentinelRef}
              className="flex flex-col items-center justify-center gap-2.5 pt-4 pb-2 text-center"
            >
              {loadingMore && (
                <div className="inline-flex items-center gap-2 rounded-full border border-[#00ff88]/40 bg-[#071611] px-4 py-2 text-xs font-bold text-[#66ffb5]">
                  <Loader2 className="h-4 w-4 animate-spin text-[#00ff88]" />
                  <span>Memuat halaman {page + 1}...</span>
                </div>
              )}

              {!loadingMore && hasMore && (
                <button
                  type="button"
                  onClick={handleLoadNextPage}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#00ff88]/50 bg-[#082017] px-5 text-xs font-extrabold text-[#66ffb5] hover:bg-[#0e3022] active:scale-95 transition"
                >
                  <ChevronDown className="h-4 w-4" />
                  <span>
                    Muat Halaman {page + 1} ({(total - games.length).toLocaleString('id-ID')} game lagi)
                  </span>
                </button>
              )}

              {!hasMore && (
                <p className="text-xs font-semibold text-emerald-300/70">
                  Semua {totalFormatted} game pada filter ini sudah ditampilkan.
                </p>
              )}

              <p className="text-[10px] text-slate-400">
                Sumber resmi: GameMonetize RSS JSON (
                {dataSourceLabel === 'server-proxy' ? 'Cache server ringan' : 'Koneksi langsung'}).
              </p>
            </div>
          </>
        )}

        {/* Empty State */}
        {!loading && !errorMsg && displayedGames.length === 0 && (
          <div className="rounded-2xl border border-emerald-500/20 bg-[#071611] p-10 text-center space-y-2">
            <Gamepad2 className="mx-auto h-10 w-10 text-emerald-500/50" />
            <p className="font-display text-base font-bold text-white">Game tidak ditemukan</p>
            <p className="text-xs text-slate-300">
              Coba kata kunci lain atau ubah kategori ke Semua.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#00ff88] px-4 py-2 text-xs font-extrabold text-[#03140c]"
            >
              Reset Filter
            </button>
          </div>
        )}
          </>
        )}
      </div>

      {/* Game Detail Modal */}
      {detailTarget && (
        <GameDetailModal
          game={detailTarget}
          isFavorite={world.favoriteIds.has(detailTarget.id)}
          onClose={() => setDetailTarget(null)}
          onPlay={() => {
            const target = detailTarget;
            setDetailTarget(null);
            handlePlayGame({
              id: target.id,
              title: target.title,
              description: target.description,
              instructions: target.instructions,
              thumb: target.thumb,
              category: target.category,
              url: target.url,
              tags: [],
              width: 1280,
              height: 720,
            });
          }}
          onToggleFavorite={() => {
            void world
              .toggleFavorite({
                gameId: detailTarget.id,
                title: detailTarget.title,
                thumb: detailTarget.thumb,
                category: detailTarget.category,
                url: detailTarget.url,
                sourceId: detailTarget.sourceId,
                embedAllowed: detailTarget.embedAllowed,
              })
              .then((added) => {
                onOpenToast?.(
                  added
                    ? `Disimpan ke Favorit: ${detailTarget.title}`
                    : `Dihapus dari Favorit: ${detailTarget.title}`
                );
              });
          }}
          onSubmitReport={async (reason) => {
            await world.submitReport(detailTarget.id, detailTarget.title, reason);
            onOpenToast?.('Laporan terkirim ke antrean Admin.');
          }}
          onCheckAvailability={async () => {
            const chk = await world.checkUrl(
              detailTarget.url,
              customMetaMap.has(detailTarget.id) ? detailTarget.id : undefined
            );
            setDetailTarget((prev) => (prev ? { ...prev, availability: chk.status } : prev));
            onOpenToast?.(`Status link: ${chk.status}${chk.httpStatus ? ` (HTTP ${chk.httpStatus})` : ''}`);
          }}
        />
      )}

      {/* Safe External HTTPS Link Confirmation Modal */}
      {externalModal && (
        <ExternalLinkConfirmModal
          title={externalModal.title}
          url={externalModal.url}
          sourceName={externalModal.sourceName}
          licenseNote={externalModal.licenseNote}
          onClose={() => setExternalModal(null)}
        />
      )}

      {/* Fullscreen In-App Game Player Overlay */}
      {activeGame && (
        <div
          ref={playerContainerRef}
          role="dialog"
          aria-modal="true"
          aria-label={`Memainkan ${activeGame.title}`}
          className="fixed inset-0 z-[120] flex flex-col bg-[#020806] text-white"
        >
          {/* Compact Slim Top Controls Bar */}
          <div className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-[#00ff88]/25 bg-[#04120d] px-2.5 sm:px-4">
            <button
              type="button"
              onClick={handleCloseGame}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-[#00ff88]/50 bg-[#0a2319] px-3 text-xs font-extrabold text-[#66ffb5] hover:bg-[#103425] active:scale-95"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Kembali</span>
            </button>

            <div className="flex min-w-0 flex-1 items-center justify-center gap-2 px-1">
              <span className="truncate text-xs sm:text-sm font-bold text-white">
                {activeGame.title}
              </span>
              <span className="hidden sm:inline-block shrink-0 rounded-md border border-[#00ff88]/35 bg-[#00ff88]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#66ffb5]">
                {activeGame.category}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setInfoOpen((v) => !v)}
                aria-label="Info dan kontrol game"
                className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${
                  infoOpen
                    ? 'border-[#00ff88] bg-[#00ff88] text-[#03140c]'
                    : 'border-white/20 bg-white/5 text-slate-100 hover:bg-white/15'
                }`}
              >
                <Info className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleReloadGame}
                aria-label="Muat ulang game"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/5 text-slate-100 hover:bg-white/15"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleToggleFullscreen}
                aria-label={isBrowserFullscreen ? 'Keluar layar penuh' : 'Layar penuh perangkat'}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#00ff88]/40 bg-[#0a2319] text-[#66ffb5] hover:bg-[#103425]"
              >
                {isBrowserFullscreen ? (
                  <Minimize2 className="h-4 w-4" />
                ) : (
                  <Maximize2 className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {/* Info / Instructions Drawer */}
          {infoOpen && (
            <div className="shrink-0 border-b border-emerald-500/25 bg-[#071812] px-4 py-3 text-xs space-y-1.5 max-h-40 overflow-y-auto">
              <div className="flex items-center justify-between gap-2">
                <p className="font-bold text-[#00ff88]">Petunjuk &amp; Deskripsi Game</p>
                <button
                  type="button"
                  onClick={() => setInfoOpen(false)}
                  className="text-slate-300 hover:text-white"
                  aria-label="Tutup info game"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {activeGame.instructions && (
                <p className="text-emerald-50">
                  <span className="font-bold text-emerald-300">Kontrol:</span>{' '}
                  {activeGame.instructions}
                </p>
              )}
              {activeGame.description && (
                <p className="text-slate-300 leading-relaxed">{activeGame.description}</p>
              )}
            </div>
          )}

          {/* Game Iframe Stage */}
          <div className="relative flex-1 bg-black overflow-hidden">
            {iframeLoading && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#020806] px-6 text-center">
                <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-[#00ff88]/50 bg-[#061812]">
                  <Loader2 className="h-8 w-8 animate-spin text-[#00ff88]" />
                </div>
                <div className="space-y-1 max-w-sm">
                  <p className="font-display text-sm sm:text-base font-extrabold text-white">
                    Memuat {activeGame.title}...
                  </p>
                  <p className="text-xs text-emerald-200/80">
                    {iframeTimedOut
                      ? 'Game membutuhkan waktu lebih lama dari biasanya atau server game sedang sibuk.'
                      : 'Menyiapkan game asli di dalam layar penuh GENVAR WORD.'}
                  </p>
                </div>
                {iframeTimedOut && (
                  <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleReloadGame}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#00ff88] px-4 py-2 text-xs font-extrabold text-[#03140c]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Muat Ulang</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCloseGame}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold text-white"
                    >
                      <span>Pilih Game Lain</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            <iframe
              key={`${activeGame.id}-${iframeReloadKey}`}
              src={activeGame.url}
              title={activeGame.title}
              allow="autoplay; fullscreen; gamepad; accelerometer; gyroscope; clipboard-read; clipboard-write"
              sandbox="allow-scripts allow-same-origin allow-forms allow-pointer-lock allow-orientation-lock allow-modals"
              referrerPolicy="no-referrer-when-downgrade"
              onLoad={() => {
                setIframeLoading(false);
                setIframeTimedOut(false);
              }}
              onError={() => {
                setIframeTimedOut(true);
              }}
              className="h-full w-full border-0 bg-black"
            />
          </div>
        </div>
      )}
    </div>
  );
};
