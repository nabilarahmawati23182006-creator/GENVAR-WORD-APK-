import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Clock,
  Film,
  History,
  Play,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import {
  buildCinemaRecommendations,
  CINEMA_CATEGORIES,
  CINEMA_LEGAL_SOURCES,
  filterCinemaItems,
  formatCinemaDuration,
  VERIFIED_IA_SEED_CATALOG,
  type CinemaCategory,
  type CinemaComment,
  type CinemaEpisode,
  type CinemaItem,
  type CinemaWatchProgress,
} from '../../utils/genvarCinema';
import { CinemaVideoPlayer } from './CinemaVideoPlayer';
import { CinemaDetailModal } from './CinemaDetailModal';
import { CinemaAdminModal } from './CinemaAdminModal';
import { soundEngine } from '../../utils/soundEngine';

interface GenvarCinemaViewProps {
  userHandle?: string;
  userName?: string;
  onBack: () => void;
  onOpenToast: (msg: string) => void;
}

interface SourceWithStatus {
  id: string;
  name: string;
  url: string;
  licenseSummary: string;
  status: string;
}

export const GenvarCinemaView: React.FC<GenvarCinemaViewProps> = ({
  userHandle = '@kreator.genvar',
  userName = 'Pengguna GENVAR',
  onBack,
  onOpenToast,
}) => {
  // Start IMMEDIATELY populated with 17 verified playable legal titles (no blank screen!)
  const [allItems, setAllItems] = useState<CinemaItem[]>(VERIFIED_IA_SEED_CATALOG);
  const [sources, setSources] = useState<SourceWithStatus[]>(
    CINEMA_LEGAL_SOURCES.map((s) => ({
      id: s.id,
      name: s.name,
      url: s.url,
      licenseSummary: s.licenseSummary,
      status: s.defaultStatus,
    }))
  );
  const [favorites, setFavorites] = useState<string[]>([]);
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [watchedEpisodes, setWatchedEpisodes] = useState<Record<string, string[]>>({});
  const [progressMap, setProgressMap] = useState<Record<string, CinemaWatchProgress>>({});
  const [history, setHistory] = useState<{ itemId: string; watchedAt: string }[]>([]);
  const [commentsMap, setCommentsMap] = useState<Record<string, CinemaComment[]>>({});

  const [category, setCategory] = useState<CinemaCategory>('Untukmu');
  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState<'katalog' | 'favorit' | 'riwayat'>('katalog');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showSourcesPanel, setShowSourcesPanel] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);

  const [selectedItem, setSelectedItem] = useState<CinemaItem | null>(null);
  const [playingTarget, setPlayingTarget] = useState<{
    item: CinemaItem;
    episode: CinemaEpisode | null;
  } | null>(null);

  const fetchCatalog = useCallback(
    async (refresh = false) => {
      setLoading(true);
      setErrorMsg(null);
      try {
        const res = await fetch(
          `/api/cinema/catalog?handle=${encodeURIComponent(userHandle)}${refresh ? '&refresh=1' : ''}`
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (Array.isArray(data.allItems) && data.allItems.length > 0) {
          setAllItems(data.allItems);
        }
        if (Array.isArray(data.sources)) setSources(data.sources);
        if (data.userState) {
          setFavorites(data.userState.favorites || []);
          setLikedIds(data.userState.likedIds || []);
          setWatchedEpisodes(data.userState.watchedEpisodes || {});
          setProgressMap(data.userState.progress || {});
          setHistory(data.userState.history || []);
        }
        if (data.comments) setCommentsMap(data.comments);
      } catch {
        setErrorMsg('Koneksi lambat — menampilkan katalog arsip legal yang sudah tersimpan.');
      } finally {
        setLoading(false);
      }
    },
    [userHandle]
  );

  useEffect(() => {
    fetchCatalog(false);
  }, [fetchCatalog]);

  const displayedItems = useMemo(() => {
    if (viewMode === 'favorit') {
      return allItems.filter((i) => favorites.includes(i.id));
    }
    if (viewMode === 'riwayat') {
      const order = new Map(history.map((h, idx) => [h.itemId, idx]));
      return allItems
        .filter((i) => order.has(i.id))
        .sort((a, b) => (order.get(a.id) ?? 999) - (order.get(b.id) ?? 999));
    }
    return filterCinemaItems(allItems, { category, query });
  }, [allItems, category, query, viewMode, favorites, history]);

  const continueWatchingItems = useMemo(() => {
    return Object.values(progressMap)
      .filter((p) => p.positionSec > 5 && p.positionSec < p.durationSec - 10)
      .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))
      .map((p) => ({
        progress: p,
        item: allItems.find((i) => i.id === p.itemId),
      }))
      .filter((x): x is { progress: CinemaWatchProgress; item: CinemaItem } => Boolean(x.item))
      .slice(0, 6);
  }, [progressMap, allItems]);

  const heroItem = allItems[0] || VERIFIED_IA_SEED_CATALOG[0];
  const adminItems = useMemo(() => allItems.filter((i) => i.isAdminManaged), [allItems]);

  const handleToggleFavorite = async (itemId: string) => {
    soundEngine.playClick();
    try {
      const res = await fetch('/api/cinema/favorite/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ handle: userHandle, itemId }),
      });
      const data = await res.json();
      if (Array.isArray(data.favorites)) setFavorites(data.favorites);
      onOpenToast(data.favorited ? 'Ditambahkan ke Favorit Cinema.' : 'Dihapus dari Favorit Cinema.');
    } catch {
      onOpenToast('Gagal memperbarui favorit.');
    }
  };

  const handleToggleLike = async (itemId: string) => {
    soundEngine.playClick();
    try {
      const res = await fetch('/api/cinema/like/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ handle: userHandle, itemId }),
      });
      const data = await res.json();
      if (Array.isArray(data.likedIds)) setLikedIds(data.likedIds);
      onOpenToast(data.liked ? 'Tontonan disukai.' : 'Suka dibatalkan.');
    } catch {
      onOpenToast('Gagal menyimpan suka.');
    }
  };

  const handleSaveProgress = useCallback(
    async (itemId: string, posSec: number, durSec: number, episodeId?: string) => {
      setProgressMap((prev) => ({
        ...prev,
        [itemId]: {
          itemId,
          episodeId,
          positionSec: Math.round(posSec),
          durationSec: Math.round(durSec),
          updatedAt: new Date().toISOString(),
        },
      }));
      try {
        const res = await fetch('/api/cinema/progress', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            handle: userHandle,
            itemId,
            episodeId,
            positionSec: posSec,
            durationSec: durSec,
          }),
        });
        const data = await res.json();
        if (data.history) setHistory(data.history);
      } catch {
        // silent retry on next tick
      }
    },
    [userHandle]
  );

  const handleToggleWatchedEpisode = async (itemId: string, episodeId: string, watched: boolean) => {
    try {
      const res = await fetch('/api/cinema/episode/watched', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ handle: userHandle, itemId, episodeId, watched }),
      });
      const data = await res.json();
      if (data.watchedEpisodes) setWatchedEpisodes(data.watchedEpisodes);
    } catch {
      // ignore
    }
  };

  const handleAddComment = async (itemId: string, text: string) => {
    const res = await fetch('/api/cinema/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ handle: userHandle, author: userName, itemId, text }),
    });
    const data = await res.json();
    if (res.ok && Array.isArray(data.comments)) {
      setCommentsMap((prev) => ({ ...prev, [itemId]: data.comments }));
      onOpenToast('Komentar terkirim.');
    } else {
      onOpenToast(data.error || 'Gagal mengirim komentar.');
    }
  };

  const handleShare = async (item: CinemaItem) => {
    soundEngine.playClick();
    const text = `Tonton "${item.title}" (${item.licenseLabel}) di GENVAR CINEMA!`;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: item.title, text, url: item.sourcePageUrl });
        return;
      } catch {
        // user cancelled
      }
    }
    try {
      await navigator.clipboard?.writeText(`${text} ${item.sourcePageUrl}`);
      onOpenToast('Tautan tontonan legal disalin.');
    } catch {
      onOpenToast('Salin tautan manual dari detail tontonan.');
    }
  };

  const handleAdminSave = async (payload: Partial<CinemaItem>, editingId?: string) => {
    const url = editingId ? `/api/cinema/admin/items/${editingId}` : '/api/cinema/admin/items';
    const method = editingId ? 'PUT' : 'POST';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      onOpenToast(data.error || 'Gagal menyimpan tontonan admin.');
      return;
    }
    onOpenToast(editingId ? 'Tontonan berhasil diperbarui.' : 'Tontonan baru ditambahkan.');
    fetchCatalog(false);
  };

  const handleAdminDelete = async (id: string) => {
    const res = await fetch(`/api/cinema/admin/items/${id}`, { method: 'DELETE' });
    if (res.ok) {
      onOpenToast('Tontonan dihapus.');
      fetchCatalog(false);
    } else {
      onOpenToast('Gagal menghapus tontonan.');
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#07111f] text-white pb-24">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#07111f]/95 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-3 sm:px-5 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onBack}
              aria-label="Kembali dari GENVAR Cinema"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 hover:bg-white/10"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-display text-sm sm:text-base font-black tracking-wide bg-gradient-to-r from-emerald-400 via-white to-sky-400 bg-clip-text text-transparent">
                GENVAR CINEMA
              </h1>
              <p className="truncate text-[10px] text-emerald-300/90">
                {allItems.length} judul legal siap putar · Bebas Royalti &amp; Domain Publik
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowSourcesPanel((v) => !v)}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-2.5 text-[10px] font-bold text-emerald-200 hover:bg-emerald-500/25"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sumber Legal</span>
            </button>
            <button
              type="button"
              onClick={() => setAdminOpen(true)}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-white/15 bg-white/5 px-2.5 text-[10px] font-bold text-slate-200 hover:bg-white/10"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Admin</span>
            </button>
            <button
              type="button"
              onClick={() => fetchCatalog(true)}
              aria-label="Muat ulang katalog cinema"
              className="flex h-[34px] w-[34px] items-center justify-center rounded-xl border border-white/15 bg-white/5 hover:bg-white/10"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-emerald-400' : ''}`} />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-3 sm:px-5 pt-3 space-y-4">
        {/* Legal Sources Status Drawer */}
        {showSourcesPanel && (
          <section className="rounded-2xl border border-emerald-500/30 bg-[#0b192d] p-3.5 space-y-2">
            <h2 className="text-xs font-black text-emerald-300">
              Daftar 6 Sumber Video Resmi &amp; Status API
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {sources.map((s) => (
                <div key={s.id} className="rounded-xl border border-white/10 bg-black/30 p-2.5 text-[11px] space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="truncate text-white">{s.name}</strong>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-extrabold ${
                        s.status === 'aktif'
                          ? 'bg-emerald-500/25 text-emerald-200'
                          : s.status === 'internal'
                          ? 'bg-sky-500/25 text-sky-200'
                          : 'bg-amber-500/25 text-amber-200'
                      }`}
                    >
                      {s.status === 'aktif'
                        ? 'Aktif'
                        : s.status === 'internal'
                        ? 'Internal'
                        : 'Belum Terhubung'}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-300 leading-snug">{s.licenseSummary}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {errorMsg && (
          <div className="flex items-center justify-between gap-2 rounded-2xl border border-amber-400/30 bg-amber-500/15 px-3.5 py-2.5 text-xs text-amber-100">
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={() => fetchCatalog(true)}
              className="rounded-lg bg-amber-500 px-2.5 py-1 text-[10px] font-extrabold text-slate-950"
            >
              Coba Lagi
            </button>
          </div>
        )}

        {/* Hero Banner */}
        <section className="relative overflow-hidden rounded-3xl border border-emerald-400/30 bg-[#0b192d] shadow-2xl">
          <img
            src={heroItem.posterUrl}
            alt={heroItem.title}
            className="h-52 sm:h-64 w-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#07111f] via-[#07111f]/75 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-end p-4 sm:p-6 max-w-xl space-y-2">
            <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-extrabold">
              <span className="rounded bg-emerald-600 px-2 py-0.5 text-white">SIAP NONTON</span>
              <span className="rounded bg-white/15 px-2 py-0.5">{heroItem.licenseLabel}</span>
              <span className="rounded bg-sky-600/80 px-2 py-0.5">{formatCinemaDuration(heroItem.durationSec)}</span>
            </div>
            <h2 className="font-display text-lg sm:text-2xl font-black leading-tight text-white">
              {heroItem.title}
            </h2>
            <p className="line-clamp-2 text-xs text-slate-200">{heroItem.synopsis}</p>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setPlayingTarget({ item: heroItem, episode: heroItem.episodes?.[0] || null });
                }}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-emerald-600 px-5 text-xs font-extrabold text-white hover:bg-emerald-500 active:scale-95 transition"
              >
                <Play className="h-4 w-4 fill-white" />
                <span>Putar Sekarang</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedItem(heroItem)}
                className="min-h-[40px] rounded-full border border-white/25 bg-white/10 px-4 text-xs font-bold text-white hover:bg-white/20"
              >
                Detail &amp; Kredit
              </button>
            </div>
          </div>
        </section>

        {/* Search + View Tabs (Katalog / Favorit / Riwayat) */}
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (viewMode !== 'katalog') setViewMode('katalog');
              }}
              placeholder="Cari judul film, kartun, edukasi, atau kreator..."
              className="min-h-[42px] w-full rounded-2xl border border-white/15 bg-[#0b192d] pl-10 pr-4 text-xs text-white placeholder:text-slate-400 focus:border-emerald-400 focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-white/10 bg-[#0b192d] p-1 shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('katalog')}
              className={`inline-flex min-h-[34px] items-center justify-center gap-1 rounded-xl px-3 text-[11px] font-bold ${
                viewMode === 'katalog' ? 'bg-emerald-600 text-white' : 'text-slate-300'
              }`}
            >
              <Film className="h-3.5 w-3.5" />
              <span>Katalog</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('favorit')}
              className={`inline-flex min-h-[34px] items-center justify-center gap-1 rounded-xl px-3 text-[11px] font-bold ${
                viewMode === 'favorit' ? 'bg-amber-600 text-white' : 'text-slate-300'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span>Favorit ({favorites.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('riwayat')}
              className={`inline-flex min-h-[34px] items-center justify-center gap-1 rounded-xl px-3 text-[11px] font-bold ${
                viewMode === 'riwayat' ? 'bg-sky-600 text-white' : 'text-slate-300'
              }`}
            >
              <History className="h-3.5 w-3.5" />
              <span>Riwayat</span>
            </button>
          </div>
        </div>

        {/* 10 Category Pills */}
        {viewMode === 'katalog' && (
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {CINEMA_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setCategory(cat);
                }}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-[11px] font-bold transition ${
                  category === cat
                    ? 'bg-emerald-600 text-white shadow-[0_0_10px_rgba(16,185,129,0.4)]'
                    : 'border border-white/10 bg-[#0b192d] text-slate-300 hover:bg-white/10'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* Continue Watching Rail */}
        {continueWatchingItems.length > 0 && viewMode === 'katalog' && !query && (
          <section className="space-y-2">
            <h3 className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-emerald-300">
              <Clock className="h-3.5 w-3.5" />
              <span>Lanjut Nonton</span>
            </h3>
            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {continueWatchingItems.map(({ item, progress }) => {
                const pct = Math.min(100, Math.round((progress.positionSec / progress.durationSec) * 100));
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      setPlayingTarget({
                        item,
                        episode: item.episodes?.find((e) => e.id === progress.episodeId) || item.episodes?.[0] || null,
                      })
                    }
                    className="w-44 shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-[#0b192d] text-left hover:border-emerald-400/50 transition"
                  >
                    <div className="relative aspect-video bg-black">
                      <img src={item.posterUrl} alt={item.title} loading="lazy" className="h-full w-full object-cover" />
                      <div className="absolute inset-x-0 bottom-0 h-1 bg-white/20">
                        <div className="h-full bg-emerald-500" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                    <p className="truncate px-2.5 py-2 text-[11px] font-bold">{item.title}</p>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Poster Grid */}
        {displayedItems.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#0b192d] p-8 text-center space-y-2">
            <Film className="mx-auto h-8 w-8 text-slate-400" />
            <p className="text-sm font-bold text-white">
              {viewMode === 'favorit'
                ? 'Belum ada tontonan favorit.'
                : viewMode === 'riwayat'
                ? 'Belum ada riwayat tontonan.'
                : 'Tidak ada tontonan cocok dengan pencarian/kategori ini.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory('Untukmu');
                setQuery('');
                setViewMode('katalog');
              }}
              className="rounded-full bg-emerald-600 px-4 py-1.5 text-xs font-bold text-white"
            >
              Tampilkan Semua Tontonan
            </button>
          </div>
        ) : (
          <section className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {displayedItems.map((item) => {
              const isFav = favorites.includes(item.id);
              return (
                <article
                  key={item.id}
                  className="group overflow-hidden rounded-2xl border border-white/10 bg-[#0b192d] flex flex-col hover:border-emerald-400/50 transition"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedItem(item)}
                    className="relative aspect-[3/4] w-full overflow-hidden bg-black text-left"
                  >
                    <img
                      src={item.posterUrl}
                      alt={item.title}
                      loading="lazy"
                      className="h-full w-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/25" />
                    <span className="absolute top-2 left-2 rounded bg-emerald-600/90 px-1.5 py-0.5 text-[9px] font-black text-white">
                      {item.ageRating}
                    </span>
                    {isFav && (
                      <Bookmark className="absolute top-2 right-2 h-4 w-4 fill-amber-400 text-amber-400 drop-shadow" />
                    )}
                    <span className="absolute bottom-2 left-2 rounded bg-black/75 px-1.5 py-0.5 text-[9px] font-bold text-emerald-200">
                      {formatCinemaDuration(item.durationSec)}
                    </span>
                    {item.isSeries && (
                      <span className="absolute bottom-2 right-2 rounded bg-sky-600/90 px-1.5 py-0.5 text-[9px] font-bold text-white">
                        {item.episodes?.length || 1} Ep
                      </span>
                    )}
                  </button>
                  <div className="p-2.5 flex-1 flex flex-col justify-between gap-1.5">
                    <div>
                      <h4 className="line-clamp-2 text-[11px] sm:text-xs font-extrabold leading-tight text-white">
                        {item.title}
                      </h4>
                      <p className="mt-0.5 truncate text-[10px] text-emerald-300/90">
                        {item.licenseLabel.split(' (')[0]} · {item.year}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setPlayingTarget({ item, episode: item.episodes?.[0] || null });
                      }}
                      className="w-full min-h-[32px] inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-600/25 border border-emerald-400/35 text-[10px] font-extrabold text-emerald-200 hover:bg-emerald-600 hover:text-white transition"
                    >
                      <Play className="h-3 w-3 fill-current" />
                      <span>Putar</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </main>

      {/* Detail Modal */}
      {selectedItem && (
        <CinemaDetailModal
          item={selectedItem}
          recommendations={buildCinemaRecommendations(allItems, selectedItem.id, 4)}
          comments={commentsMap[selectedItem.id] || []}
          isFavorited={favorites.includes(selectedItem.id)}
          isLiked={likedIds.includes(selectedItem.id)}
          watchedEpisodeIds={watchedEpisodes[selectedItem.id] || []}
          progress={progressMap[selectedItem.id]}
          onClose={() => setSelectedItem(null)}
          onPlay={(it, ep) => {
            setSelectedItem(null);
            setPlayingTarget({ item: it, episode: ep || null });
          }}
          onToggleFavorite={handleToggleFavorite}
          onToggleLike={handleToggleLike}
          onShare={handleShare}
          onAddComment={handleAddComment}
          onSelectRecommendation={(rec) => setSelectedItem(rec)}
        />
      )}

      {/* Long-Form Video Player */}
      {playingTarget && (
        <CinemaVideoPlayer
          item={playingTarget.item}
          episode={playingTarget.episode}
          resumePositionSec={progressMap[playingTarget.item.id]?.positionSec || 0}
          watchedEpisodeIds={watchedEpisodes[playingTarget.item.id] || []}
          onClose={() => setPlayingTarget(null)}
          onSaveProgress={(pos, dur, epId) =>
            handleSaveProgress(playingTarget.item.id, pos, dur, epId)
          }
          onToggleWatchedEpisode={(epId, watched) =>
            handleToggleWatchedEpisode(playingTarget.item.id, epId, watched)
          }
          onSelectEpisode={(ep) =>
            setPlayingTarget({ item: playingTarget.item, episode: ep })
          }
          onToast={onOpenToast}
        />
      )}

      {/* Admin CRUD Modal */}
      {adminOpen && (
        <CinemaAdminModal
          adminItems={adminItems}
          onClose={() => setAdminOpen(false)}
          onSaveItem={handleAdminSave}
          onDeleteItem={handleAdminDelete}
        />
      )}
    </div>
  );
};
