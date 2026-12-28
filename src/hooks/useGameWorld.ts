import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_GAME_SOURCES,
  type GameCatalogEntry,
  type GameFavoriteEntry,
  type GameHistoryEntry,
  type GameLicenseStatus,
  type GameLinkCheckEntry,
  type GameReportEntry,
  type GameSourceEntry,
  type GameSourceMode,
} from '../utils/gameWorldConfig';

export interface GameCategoryRecord {
  id: string;
  name: string;
  group: 'vehicle' | 'nostalgia' | 'kartun' | 'anime' | 'extra' | 'custom';
  query: string;
  description?: string;
}

export interface GameWorldStats {
  totalCustomGames: number;
  enabledCustomGames: number;
  totalSources: number;
  onlineSources: number;
  openReports: number;
  topPlayed: { gameId: string; title: string; sourceId: string; playCount: number }[];
}

export interface GamePlayableInput {
  gameId: string;
  title: string;
  thumb: string;
  category: string;
  url: string;
  sourceId: string;
  embedAllowed: boolean;
}

export function useGameWorld(userHandle = '@kreator.genvar') {
  const [customGames, setCustomGames] = useState<GameCatalogEntry[]>([]);
  const [categories, setCategories] = useState<GameCategoryRecord[]>([]);
  const [sources, setSources] = useState<GameSourceEntry[]>(INITIAL_GAME_SOURCES);
  const [favorites, setFavorites] = useState<GameFavoriteEntry[]>([]);
  const [history, setHistory] = useState<GameHistoryEntry[]>([]);
  const [reports, setReports] = useState<GameReportEntry[]>([]);
  const [linkChecks, setLinkChecks] = useState<GameLinkCheckEntry[]>([]);
  const [stats, setStats] = useState<GameWorldStats>({
    totalCustomGames: 0,
    enabledCustomGames: 0,
    totalSources: INITIAL_GAME_SOURCES.length,
    onlineSources: 1,
    openReports: 0,
    topPlayed: [],
  });
  const [loading, setLoading] = useState(true);
  const [checkingSourceId, setCheckingSourceId] = useState<string | null>(null);
  const [checkingAll, setCheckingAll] = useState(false);

  const loadBootstrap = useCallback(async () => {
    try {
      const resp = await fetch(`/api/game-world/bootstrap?handle=${encodeURIComponent(userHandle)}`);
      if (!resp.ok) return;
      const data = await resp.json();
      setCustomGames(Array.isArray(data.games) ? data.games : []);
      setCategories(Array.isArray(data.categories) ? data.categories : []);
      setSources(Array.isArray(data.sources) && data.sources.length > 0 ? data.sources : INITIAL_GAME_SOURCES);
      setFavorites(Array.isArray(data.favorites) ? data.favorites : []);
      setHistory(Array.isArray(data.history) ? data.history : []);
      setReports(Array.isArray(data.reports) ? data.reports : []);
      setLinkChecks(Array.isArray(data.linkChecks) ? data.linkChecks : []);
      if (data.stats) setStats(data.stats);
    } catch {
      // Keep local defaults silently if network temporarily unavailable
    } finally {
      setLoading(false);
    }
  }, [userHandle]);

  useEffect(() => {
    loadBootstrap();
  }, [loadBootstrap]);

  const favoriteIds = useMemo(() => new Set(favorites.map((f) => f.gameId)), [favorites]);

  const toggleFavorite = useCallback(
    async (item: GamePlayableInput): Promise<boolean> => {
      const resp = await fetch('/api/game-world/favorites/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ handle: userHandle, ...item }),
      });
      if (!resp.ok) return false;
      const data = await resp.json();
      setFavorites(Array.isArray(data.favorites) ? data.favorites : []);
      return Boolean(data.added);
    },
    [userHandle]
  );

  const recordPlay = useCallback(
    async (item: GamePlayableInput) => {
      try {
        const resp = await fetch('/api/game-world/history', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ handle: userHandle, ...item }),
        });
        if (!resp.ok) return;
        const data = await resp.json();
        setHistory(Array.isArray(data.history) ? data.history : []);
      } catch {
        // Non-blocking history recording
      }
    },
    [userHandle]
  );

  const submitReport = useCallback(
    async (gameId: string, gameTitle: string, reason: string) => {
      const resp = await fetch('/api/game-world/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ handle: userHandle, gameId, gameTitle, reason }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Gagal mengirim laporan.');
      setReports((prev) => [data.report, ...prev]);
      setStats((prev) => ({ ...prev, openReports: prev.openReports + 1 }));
      return data.report as GameReportEntry;
    },
    [userHandle]
  );

  const resolveReport = useCallback(async (id: string) => {
    const resp = await fetch(`/api/game-world/reports/${encodeURIComponent(id)}/resolve`, {
      method: 'PATCH',
    });
    if (!resp.ok) return;
    setReports((prev) => prev.map((r) => (r.id === id ? { ...r, resolved: true } : r)));
    setStats((prev) => ({ ...prev, openReports: Math.max(0, prev.openReports - 1) }));
  }, []);

  const checkSource = useCallback(async (sourceId: string) => {
    setCheckingSourceId(sourceId);
    try {
      const resp = await fetch(`/api/game-world/check-source/${encodeURIComponent(sourceId)}`, {
        method: 'POST',
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Gagal memeriksa sumber.');
      setSources((prev) => prev.map((s) => (s.id === sourceId ? data.source : s)));
      setLinkChecks((prev) => [data.check, ...prev].slice(0, 40));
      return data.check as GameLinkCheckEntry;
    } finally {
      setCheckingSourceId(null);
    }
  }, []);

  const checkAllSources = useCallback(async () => {
    setCheckingAll(true);
    try {
      const resp = await fetch('/api/game-world/check-all-sources', { method: 'POST' });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Gagal memeriksa semua sumber.');
      setSources(data.sources);
      setLinkChecks((prev) => [...data.checks, ...prev].slice(0, 40));
      setStats((prev) => ({
        ...prev,
        onlineSources: (data.sources as GameSourceEntry[]).filter((s) => s.status === 'online').length,
      }));
      return data.sources as GameSourceEntry[];
    } finally {
      setCheckingAll(false);
    }
  }, []);

  const checkUrl = useCallback(async (url: string, gameId?: string) => {
    const resp = await fetch('/api/game-world/check-url', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url, gameId }),
    });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error || 'Gagal memeriksa URL.');
    setLinkChecks((prev) => [data.check, ...prev].slice(0, 40));
    if (gameId) {
      setCustomGames((prev) =>
        prev.map((g) => (g.id === gameId ? { ...g, availability: data.check.status } : g))
      );
    }
    return data.check as GameLinkCheckEntry;
  }, []);

  const addCustomGame = useCallback(
    async (payload: {
      title: string;
      description?: string;
      instructions?: string;
      url: string;
      thumb?: string;
      category: string;
      sourceId: string;
      publisher?: string;
      licenseStatus: GameLicenseStatus;
      embedAllowed?: boolean;
      recommended?: boolean;
    }) => {
      const resp = await fetch('/api/game-world/admin/games', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Gagal menambah game.');
      setCustomGames((prev) => [data.game, ...prev]);
      setStats((prev) => ({
        ...prev,
        totalCustomGames: prev.totalCustomGames + 1,
        enabledCustomGames: prev.enabledCustomGames + 1,
      }));
      return data.game as GameCatalogEntry;
    },
    []
  );

  const updateCustomGame = useCallback(
    async (id: string, patch: Partial<GameCatalogEntry>) => {
      const resp = await fetch(`/api/game-world/admin/games/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Gagal memperbarui game.');
      setCustomGames((prev) => {
        const next = prev.map((g) => (g.id === id ? data.game : g));
        setStats((s) => ({
          ...s,
          enabledCustomGames: next.filter((x) => x.enabled).length,
        }));
        return next;
      });
      return data.game as GameCatalogEntry;
    },
    []
  );

  const deleteCustomGame = useCallback(async (id: string) => {
    const resp = await fetch(`/api/game-world/admin/games/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (!resp.ok) {
      const data = await resp.json().catch(() => ({}));
      throw new Error(data.error || 'Gagal menghapus game.');
    }
    setCustomGames((prev) => {
      const next = prev.filter((g) => g.id !== id);
      setStats((s) => ({
        ...s,
        totalCustomGames: next.length,
        enabledCustomGames: next.filter((x) => x.enabled).length,
      }));
      return next;
    });
  }, []);

  const addSource = useCallback(
    async (payload: {
      name: string;
      url: string;
      category: string;
      mode?: GameSourceMode;
      apiNote?: string;
      licenseNote?: string;
    }) => {
      const resp = await fetch('/api/game-world/admin/sources', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Gagal menambah sumber.');
      setSources((prev) => [...prev, data.source]);
      setStats((prev) => ({ ...prev, totalSources: prev.totalSources + 1 }));
      return data.source as GameSourceEntry;
    },
    []
  );

  const addCategory = useCallback(async (name: string, query: string, description?: string) => {
    const resp = await fetch('/api/game-world/admin/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, query, description }),
    });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error || 'Gagal menambah kategori.');
    setCategories((prev) => [...prev, data.category]);
    return data.category as GameCategoryRecord;
  }, []);

  return {
    customGames,
    categories,
    sources,
    favorites,
    favoriteIds,
    history,
    reports,
    linkChecks,
    stats,
    loading,
    checkingSourceId,
    checkingAll,
    reload: loadBootstrap,
    toggleFavorite,
    recordPlay,
    submitReport,
    resolveReport,
    checkSource,
    checkAllSources,
    checkUrl,
    addCustomGame,
    updateCustomGame,
    deleteCustomGame,
    addSource,
    addCategory,
  };
}
