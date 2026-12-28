import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import {
  CARTOON_ANIME_ITEMS,
  EXTRA_GAME_CATEGORIES,
  INITIAL_GAME_SOURCES,
  NOSTALGIA_WORLD_ITEMS,
  VEHICLE_WORLD_GROUPS,
  isDuplicateGame,
  validateSafeHttpsUrl,
  type GameAvailabilityStatus,
  type GameCatalogEntry,
  type GameFavoriteEntry,
  type GameHistoryEntry,
  type GameLicenseStatus,
  type GameLinkCheckEntry,
  type GameReportEntry,
  type GameSourceEntry,
  type GameSourceMode,
} from '../src/utils/gameWorldConfig';

export interface GameCategoryRecord {
  id: string;
  name: string;
  group: 'vehicle' | 'nostalgia' | 'kartun' | 'anime' | 'extra' | 'custom';
  query: string;
  description?: string;
}

export interface GameLicenseRecord {
  id: GameLicenseStatus;
  label: string;
  description: string;
  allowsIframe: boolean;
  allowsExternalLink: boolean;
}

export interface GameWorldDatabase {
  games: GameCatalogEntry[];
  game_categories: GameCategoryRecord[];
  game_sources: GameSourceEntry[];
  game_licenses: GameLicenseRecord[];
  game_favorites: Record<string, GameFavoriteEntry[]>;
  game_history: Record<string, GameHistoryEntry[]>;
  game_reports: GameReportEntry[];
  game_link_checks: GameLinkCheckEntry[];
}

export interface GameWorldBootstrapPayload {
  games: GameCatalogEntry[];
  categories: GameCategoryRecord[];
  sources: GameSourceEntry[];
  licenses: GameLicenseRecord[];
  favorites: GameFavoriteEntry[];
  history: GameHistoryEntry[];
  reports: GameReportEntry[];
  linkChecks: GameLinkCheckEntry[];
  stats: {
    totalCustomGames: number;
    enabledCustomGames: number;
    totalSources: number;
    onlineSources: number;
    openReports: number;
    topPlayed: { gameId: string; title: string; sourceId: string; playCount: number }[];
  };
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.resolve(DATA_DIR, 'game-world-store.json');

const DEFAULT_LICENSES: GameLicenseRecord[] = [
  {
    id: 'resmi_embed',
    label: 'Embed Resmi',
    description: 'Diizinkan untuk dimainkan langsung via iframe resmi di dalam GENVAR WORD.',
    allowsIframe: true,
    allowsExternalLink: true,
  },
  {
    id: 'tautan_resmi',
    label: 'Tautan Resmi',
    description: 'Katalog resmi pihak ketiga. Dibuka aman ke situs HTTPS resmi tanpa iframe palsu.',
    allowsIframe: false,
    allowsExternalLink: true,
  },
  {
    id: 'info_resmi_non_rom',
    label: 'Info Resmi (Non-ROM)',
    description: 'Informasi game berlisensi resmi tanpa file ROM atau unduhan bajakan.',
    allowsIframe: false,
    allowsExternalLink: true,
  },
  {
    id: 'menunggu_izin',
    label: 'Menunggu Izin',
    description: 'Menunggu persetujuan SDK/API resmi publisher sebelum iframe dapat diaktifkan.',
    allowsIframe: false,
    allowsExternalLink: true,
  },
];

function buildDefaultCategories(): GameCategoryRecord[] {
  const categories: GameCategoryRecord[] = [];
  for (const grp of VEHICLE_WORLD_GROUPS) {
    categories.push({
      id: grp.id,
      name: grp.title,
      group: 'vehicle',
      query: grp.items[0]?.query || 'vehicle',
      description: grp.subtitle,
    });
  }
  for (const item of NOSTALGIA_WORLD_ITEMS) {
    categories.push({
      id: item.id,
      name: item.title,
      group: 'nostalgia',
      query: item.safeCatalogQuery,
      description: item.publisher,
    });
  }
  for (const item of CARTOON_ANIME_ITEMS) {
    categories.push({
      id: item.id,
      name: item.title,
      group: item.group === 'kartun' ? 'kartun' : 'anime',
      query: item.safeCatalogQuery,
      description: item.publisher,
    });
  }
  for (const extra of EXTRA_GAME_CATEGORIES) {
    categories.push({
      id: extra.id,
      name: extra.label,
      group: 'extra',
      query: extra.query,
    });
  }
  return categories;
}

function normalizeHandle(raw: unknown): string {
  const str = typeof raw === 'string' && raw.trim() ? raw.trim().toLowerCase() : '@kreator.genvar';
  return str.startsWith('@') ? str : `@${str}`;
}

export async function checkUrlHealth(url: string): Promise<{
  status: GameAvailabilityStatus;
  httpStatus: number | null;
  checkedAt: string;
  error?: string;
}> {
  const checkedAt = new Date().toISOString();
  const initialCheck = validateSafeHttpsUrl(url);
  if (!initialCheck.valid || !initialCheck.normalized) {
    return {
      status: 'offline',
      httpStatus: null,
      checkedAt,
      error: initialCheck.error || 'URL tidak aman.',
    };
  }

  const runProbe = async (method: 'HEAD' | 'GET') => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);
    try {
      const resp = await fetch(initialCheck.normalized!, {
        method,
        redirect: 'follow',
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; GENVARWORD-LinkChecker/1.0)',
          Accept: 'text/html,application/json;q=0.9,*/*;q=0.8',
        },
      });
      // Re-validate final redirected URL to prevent redirect-based SSRF
      if (resp.url) {
        const finalCheck = validateSafeHttpsUrl(resp.url);
        if (!finalCheck.valid) {
          return {
            status: 'terbatas' as GameAvailabilityStatus,
            httpStatus: resp.status,
            error: 'Redirect menuju alamat tidak diizinkan.',
          };
        }
      }
      if (resp.status >= 200 && resp.status < 400) {
        return { status: 'online' as GameAvailabilityStatus, httpStatus: resp.status };
      }
      // Many game portals return 403/405/429 to automated bot HEAD requests while remaining live for real browsers.
      if (resp.status === 403 || resp.status === 405 || resp.status === 429) {
        return {
          status: 'terbatas' as GameAvailabilityStatus,
          httpStatus: resp.status,
          error: `Situs membatasi pengecekan otomatis (HTTP ${resp.status}), tetap dapat dicoba di browser.`,
        };
      }
      return {
        status: 'offline' as GameAvailabilityStatus,
        httpStatus: resp.status,
        error: `Respons server HTTP ${resp.status}.`,
      };
    } finally {
      clearTimeout(timeoutId);
    }
  };

  try {
    let result = await runProbe('HEAD');
    if (result.httpStatus === 405 || result.httpStatus === 403 || result.httpStatus === 400) {
      result = await runProbe('GET');
    }
    return { ...result, checkedAt };
  } catch (err) {
    const msg =
      err instanceof Error
        ? err.name === 'AbortError'
          ? 'Waktu koneksi habis (timeout 6 detik).'
          : err.message
        : 'Gagal menghubungi host.';
    return { status: 'offline', httpStatus: null, checkedAt, error: msg };
  }
}

export class GameWorldStore {
  private db: GameWorldDatabase;

  constructor() {
    this.ensurePathSafe();
    this.db = this.load();
  }

  private ensurePathSafe() {
    const resolved = path.resolve(DB_PATH);
    if (!resolved.startsWith(DATA_DIR + path.sep)) {
      throw new Error('Unsafe database path');
    }
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  }

  private createDefaultDb(): GameWorldDatabase {
    return {
      games: [],
      game_categories: buildDefaultCategories(),
      game_sources: INITIAL_GAME_SOURCES.map((s) => ({ ...s })),
      game_licenses: DEFAULT_LICENSES.map((l) => ({ ...l })),
      game_favorites: {},
      game_history: {},
      game_reports: [],
      game_link_checks: [],
    };
  }

  private load(): GameWorldDatabase {
    try {
      if (!fs.existsSync(DB_PATH)) {
        const fresh = this.createDefaultDb();
        this.save(fresh);
        return fresh;
      }
      const raw = fs.readFileSync(DB_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<GameWorldDatabase>;
      const defaults = this.createDefaultDb();

      // Ensure all default 7 sources + GameMonetize remain present
      const existingSources = Array.isArray(parsed.game_sources) ? parsed.game_sources : [];
      const mergedSources: GameSourceEntry[] = defaults.game_sources.map((defSrc) => {
        const prev = existingSources.find((s) => s.id === defSrc.id);
        return prev ? { ...defSrc, ...prev, url: defSrc.url, embedAllowed: defSrc.embedAllowed } : defSrc;
      });
      for (const s of existingSources) {
        if (!mergedSources.some((m) => m.id === s.id)) {
          mergedSources.push(s);
        }
      }

      return {
        games: Array.isArray(parsed.games) ? parsed.games : [],
        game_categories:
          Array.isArray(parsed.game_categories) && parsed.game_categories.length > 0
            ? parsed.game_categories
            : defaults.game_categories,
        game_sources: mergedSources,
        game_licenses:
          Array.isArray(parsed.game_licenses) && parsed.game_licenses.length > 0
            ? parsed.game_licenses
            : defaults.game_licenses,
        game_favorites: parsed.game_favorites && typeof parsed.game_favorites === 'object' ? parsed.game_favorites : {},
        game_history: parsed.game_history && typeof parsed.game_history === 'object' ? parsed.game_history : {},
        game_reports: Array.isArray(parsed.game_reports) ? parsed.game_reports : [],
        game_link_checks: Array.isArray(parsed.game_link_checks) ? parsed.game_link_checks.slice(0, 120) : [],
      };
    } catch (err) {
      console.error('[GameWorldStore] load error, resetting to defaults:', err);
      return this.createDefaultDb();
    }
  }

  private save(nextDb?: GameWorldDatabase) {
    const target = nextDb ?? this.db;
    this.ensurePathSafe();
    const tmpPath = `${DB_PATH}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(target, null, 2), 'utf-8');
    fs.renameSync(tmpPath, DB_PATH);
  }

  getBootstrap(rawHandle?: string): GameWorldBootstrapPayload {
    const handle = normalizeHandle(rawHandle);
    const favorites = this.db.game_favorites[handle] || [];
    const history = this.db.game_history[handle] || [];

    const playMap = new Map<string, { gameId: string; title: string; sourceId: string; playCount: number }>();
    for (const userList of Object.values(this.db.game_history)) {
      for (const h of userList) {
        const prev = playMap.get(h.gameId);
        if (prev) {
          prev.playCount += h.playCount;
        } else {
          playMap.set(h.gameId, {
            gameId: h.gameId,
            title: h.title,
            sourceId: h.sourceId,
            playCount: h.playCount,
          });
        }
      }
    }
    for (const g of this.db.games) {
      if (g.playCount > 0 && !playMap.has(g.id)) {
        playMap.set(g.id, { gameId: g.id, title: g.title, sourceId: g.sourceId, playCount: g.playCount });
      }
    }
    const topPlayed = Array.from(playMap.values())
      .sort((a, b) => b.playCount - a.playCount)
      .slice(0, 10);

    return {
      games: this.db.games,
      categories: this.db.game_categories,
      sources: this.db.game_sources,
      licenses: this.db.game_licenses,
      favorites,
      history,
      reports: this.db.game_reports,
      linkChecks: this.db.game_link_checks.slice(0, 40),
      stats: {
        totalCustomGames: this.db.games.length,
        enabledCustomGames: this.db.games.filter((g) => g.enabled).length,
        totalSources: this.db.game_sources.length,
        onlineSources: this.db.game_sources.filter((s) => s.status === 'online').length,
        openReports: this.db.game_reports.filter((r) => !r.resolved).length,
        topPlayed,
      },
    };
  }

  toggleFavorite(rawHandle: string, payload: Omit<GameFavoriteEntry, 'addedAt'>): { added: boolean; favorites: GameFavoriteEntry[] } {
    const handle = normalizeHandle(rawHandle);
    const list = this.db.game_favorites[handle] ? [...this.db.game_favorites[handle]] : [];
    const idx = list.findIndex((f) => f.gameId === payload.gameId);
    let added = false;
    if (idx >= 0) {
      list.splice(idx, 1);
    } else {
      list.unshift({
        gameId: payload.gameId.slice(0, 120),
        title: payload.title.slice(0, 160),
        thumb: payload.thumb.slice(0, 400),
        category: payload.category.slice(0, 80),
        url: payload.url.slice(0, 500),
        sourceId: payload.sourceId.slice(0, 60),
        embedAllowed: Boolean(payload.embedAllowed),
        addedAt: Date.now(),
      });
      added = true;
    }
    this.db.game_favorites[handle] = list.slice(0, 200);
    this.save();
    return { added, favorites: this.db.game_favorites[handle] };
  }

  recordPlay(rawHandle: string, payload: Omit<GameHistoryEntry, 'playCount' | 'lastPlayedAt'>): GameHistoryEntry[] {
    const handle = normalizeHandle(rawHandle);
    const list = this.db.game_history[handle] ? [...this.db.game_history[handle]] : [];
    const idx = list.findIndex((h) => h.gameId === payload.gameId);
    if (idx >= 0) {
      const existing = list[idx];
      list.splice(idx, 1);
      list.unshift({
        ...existing,
        playCount: existing.playCount + 1,
        lastPlayedAt: Date.now(),
      });
    } else {
      list.unshift({
        gameId: payload.gameId.slice(0, 120),
        title: payload.title.slice(0, 160),
        thumb: payload.thumb.slice(0, 400),
        category: payload.category.slice(0, 80),
        url: payload.url.slice(0, 500),
        sourceId: payload.sourceId.slice(0, 60),
        embedAllowed: Boolean(payload.embedAllowed),
        playCount: 1,
        lastPlayedAt: Date.now(),
      });
    }
    this.db.game_history[handle] = list.slice(0, 100);

    const custom = this.db.games.find((g) => g.id === payload.gameId);
    if (custom) {
      custom.playCount = (custom.playCount || 0) + 1;
      custom.updatedAt = Date.now();
    }
    this.save();
    return this.db.game_history[handle];
  }

  addReport(input: {
    gameId: string;
    gameTitle: string;
    reason: string;
    reporterHandle?: string;
  }): GameReportEntry {
    const entry: GameReportEntry = {
      id: `rep-${crypto.randomBytes(4).toString('hex')}`,
      gameId: input.gameId.slice(0, 120),
      gameTitle: input.gameTitle.slice(0, 160),
      reason: input.reason.trim().slice(0, 500),
      reporterHandle: normalizeHandle(input.reporterHandle),
      createdAt: Date.now(),
      resolved: false,
    };
    this.db.game_reports.unshift(entry);
    this.db.game_reports = this.db.game_reports.slice(0, 200);
    this.save();
    return entry;
  }

  resolveReport(id: string): GameReportEntry | null {
    const target = this.db.game_reports.find((r) => r.id === id);
    if (!target) return null;
    target.resolved = true;
    this.save();
    return target;
  }

  addGame(input: {
    title: string;
    description?: string;
    instructions?: string;
    url: string;
    thumb?: string;
    category: string;
    subCategory?: string;
    tags?: string[];
    sourceId: string;
    publisher?: string;
    licenseStatus: GameLicenseStatus;
    embedAllowed?: boolean;
    devices?: ('Android' | 'Tablet' | 'Laptop' | 'Desktop')[];
    recommended?: boolean;
  }): { ok: true; game: GameCatalogEntry } | { ok: false; error: string } {
    const title = (input.title || '').trim();
    if (title.length < 2) {
      return { ok: false, error: 'Nama game minimal 2 karakter.' };
    }
    const urlCheck = validateSafeHttpsUrl(input.url);
    if (!urlCheck.valid || !urlCheck.normalized) {
      return { ok: false, error: urlCheck.error || 'URL game tidak valid.' };
    }
    let thumbUrl = '';
    if (input.thumb && input.thumb.trim()) {
      const thumbCheck = validateSafeHttpsUrl(input.thumb);
      if (!thumbCheck.valid || !thumbCheck.normalized) {
        return { ok: false, error: `URL cover tidak valid: ${thumbCheck.error}` };
      }
      thumbUrl = thumbCheck.normalized;
    }
    if (isDuplicateGame(this.db.games, { title, url: urlCheck.normalized })) {
      return { ok: false, error: 'Game duplikat: judul atau URL tersebut sudah terdaftar.' };
    }

    const allowedEmbed = Boolean(input.embedAllowed && input.licenseStatus === 'resmi_embed');
    const now = Date.now();
    const game: GameCatalogEntry = {
      id: `gw-${crypto.randomBytes(4).toString('hex')}`,
      title: title.slice(0, 120),
      description: (input.description || 'Game tambahan terverifikasi admin GENVAR WORD.').trim().slice(0, 600),
      instructions: (input.instructions || 'Ikuti petunjuk di dalam game.').trim().slice(0, 300),
      url: urlCheck.normalized,
      thumb: thumbUrl,
      category: (input.category || 'Arcade').trim().slice(0, 60),
      subCategory: input.subCategory?.trim().slice(0, 60),
      tags: Array.isArray(input.tags)
        ? input.tags.map((t) => String(t).trim().slice(0, 30)).filter(Boolean).slice(0, 12)
        : [],
      sourceId: (input.sourceId || 'gamemonetize').trim().slice(0, 60),
      publisher: (input.publisher || 'Publisher Resmi').trim().slice(0, 100),
      licenseStatus: input.licenseStatus,
      embedAllowed: allowedEmbed,
      availability: 'belum_dicek',
      devices:
        Array.isArray(input.devices) && input.devices.length > 0
          ? input.devices
          : ['Android', 'Tablet', 'Laptop', 'Desktop'],
      recommended: Boolean(input.recommended),
      enabled: true,
      playCount: 0,
      createdAt: now,
      updatedAt: now,
      isCustom: true,
    };
    this.db.games.unshift(game);
    this.save();
    return { ok: true, game };
  }

  updateGame(
    id: string,
    patch: Partial<{
      title: string;
      description: string;
      instructions: string;
      url: string;
      thumb: string;
      category: string;
      publisher: string;
      licenseStatus: GameLicenseStatus;
      embedAllowed: boolean;
      recommended: boolean;
      enabled: boolean;
      availability: GameAvailabilityStatus;
    }>
  ): { ok: true; game: GameCatalogEntry } | { ok: false; error: string } {
    const idx = this.db.games.findIndex((g) => g.id === id);
    if (idx < 0) return { ok: false, error: 'Game tidak ditemukan.' };
    const current = this.db.games[idx];
    const nextTitle = typeof patch.title === 'string' ? patch.title.trim() : current.title;
    if (nextTitle.length < 2) return { ok: false, error: 'Nama game minimal 2 karakter.' };

    let nextUrl = current.url;
    if (typeof patch.url === 'string' && patch.url.trim() !== current.url) {
      const check = validateSafeHttpsUrl(patch.url);
      if (!check.valid || !check.normalized) {
        return { ok: false, error: check.error || 'URL game tidak valid.' };
      }
      nextUrl = check.normalized;
    }

    let nextThumb = current.thumb;
    if (typeof patch.thumb === 'string') {
      if (!patch.thumb.trim()) {
        nextThumb = '';
      } else {
        const check = validateSafeHttpsUrl(patch.thumb);
        if (!check.valid || !check.normalized) {
          return { ok: false, error: `URL cover tidak valid: ${check.error}` };
        }
        nextThumb = check.normalized;
      }
    }

    if (isDuplicateGame(this.db.games, { title: nextTitle, url: nextUrl }, id)) {
      return { ok: false, error: 'Judul atau URL sudah dipakai game lain.' };
    }

    const nextLicense = patch.licenseStatus || current.licenseStatus;
    const nextEmbed =
      typeof patch.embedAllowed === 'boolean'
        ? patch.embedAllowed && nextLicense === 'resmi_embed'
        : current.embedAllowed && nextLicense === 'resmi_embed';

    const updated: GameCatalogEntry = {
      ...current,
      title: nextTitle.slice(0, 120),
      description:
        typeof patch.description === 'string' ? patch.description.trim().slice(0, 600) : current.description,
      instructions:
        typeof patch.instructions === 'string' ? patch.instructions.trim().slice(0, 300) : current.instructions,
      url: nextUrl,
      thumb: nextThumb,
      category: typeof patch.category === 'string' ? patch.category.trim().slice(0, 60) : current.category,
      publisher: typeof patch.publisher === 'string' ? patch.publisher.trim().slice(0, 100) : current.publisher,
      licenseStatus: nextLicense,
      embedAllowed: nextEmbed,
      recommended: typeof patch.recommended === 'boolean' ? patch.recommended : current.recommended,
      enabled: typeof patch.enabled === 'boolean' ? patch.enabled : current.enabled,
      availability: patch.availability || current.availability,
      updatedAt: Date.now(),
    };
    this.db.games[idx] = updated;
    this.save();
    return { ok: true, game: updated };
  }

  deleteGame(id: string): boolean {
    const before = this.db.games.length;
    this.db.games = this.db.games.filter((g) => g.id !== id);
    if (this.db.games.length === before) return false;
    this.save();
    return true;
  }

  addCategory(input: { name: string; query: string; description?: string }): { ok: true; category: GameCategoryRecord } | { ok: false; error: string } {
    const name = (input.name || '').trim();
    const query = (input.query || name).trim();
    if (name.length < 2) return { ok: false, error: 'Nama kategori minimal 2 karakter.' };
    if (this.db.game_categories.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
      return { ok: false, error: 'Kategori sudah tersedia.' };
    }
    const category: GameCategoryRecord = {
      id: `cat-custom-${crypto.randomBytes(3).toString('hex')}`,
      name: name.slice(0, 60),
      group: 'custom',
      query: query.slice(0, 60),
      description: input.description?.trim().slice(0, 200),
    };
    this.db.game_categories.push(category);
    this.save();
    return { ok: true, category };
  }

  addSource(input: {
    name: string;
    url: string;
    category: string;
    mode?: GameSourceMode;
    apiNote?: string;
    licenseNote?: string;
  }): { ok: true; source: GameSourceEntry } | { ok: false; error: string } {
    const name = (input.name || '').trim();
    if (name.length < 2) return { ok: false, error: 'Nama sumber minimal 2 karakter.' };
    const urlCheck = validateSafeHttpsUrl(input.url);
    if (!urlCheck.valid || !urlCheck.normalized) {
      return { ok: false, error: urlCheck.error || 'URL sumber tidak valid.' };
    }
    const normUrl = urlCheck.normalized.toLowerCase().replace(/\/+$/, '');
    if (
      this.db.game_sources.some(
        (s) => s.name.toLowerCase() === name.toLowerCase() || s.url.toLowerCase().replace(/\/+$/, '') === normUrl
      )
    ) {
      return { ok: false, error: 'Sumber game dengan nama atau URL tersebut sudah ada.' };
    }
    const source: GameSourceEntry = {
      id: `src-${crypto.randomBytes(3).toString('hex')}`,
      name: name.slice(0, 60),
      url: urlCheck.normalized,
      category: (input.category || 'Katalog Eksternal').trim().slice(0, 80),
      mode: input.mode === 'sdk_embed_ready' ? 'sdk_embed_ready' : 'external_catalog',
      embedAllowed: false,
      hasApiOrRss: false,
      apiNote: (input.apiNote || 'Tautan katalog eksternal HTTPS terverifikasi admin.').trim().slice(0, 240),
      licenseNote: (input.licenseNote || 'Hak cipta milik pemilik sumber asli.').trim().slice(0, 240),
      accentColor: '#10b981',
      shortCode: name.slice(0, 2).toUpperCase(),
      status: 'belum_dicek',
      isDefault: false,
    };
    this.db.game_sources.push(source);
    this.save();
    return { ok: true, source };
  }

  async checkSourceLink(sourceId: string): Promise<{ source: GameSourceEntry; check: GameLinkCheckEntry } | null> {
    const src = this.db.game_sources.find((s) => s.id === sourceId);
    if (!src) return null;
    const probe = await checkUrlHealth(src.url);
    src.status = probe.status;
    src.httpStatus = probe.httpStatus;
    src.lastCheckedAt = probe.checkedAt;

    const entry: GameLinkCheckEntry = {
      id: `chk-${crypto.randomBytes(4).toString('hex')}`,
      targetType: 'source',
      targetId: src.id,
      url: src.url,
      status: probe.status,
      httpStatus: probe.httpStatus,
      checkedAt: probe.checkedAt,
      error: probe.error,
    };
    this.db.game_link_checks.unshift(entry);
    this.db.game_link_checks = this.db.game_link_checks.slice(0, 120);
    this.save();
    return { source: src, check: entry };
  }

  async checkAllSources(): Promise<{ sources: GameSourceEntry[]; checks: GameLinkCheckEntry[] }> {
    const checks: GameLinkCheckEntry[] = [];
    for (const src of this.db.game_sources) {
      const probe = await checkUrlHealth(src.url);
      src.status = probe.status;
      src.httpStatus = probe.httpStatus;
      src.lastCheckedAt = probe.checkedAt;
      const entry: GameLinkCheckEntry = {
        id: `chk-${crypto.randomBytes(4).toString('hex')}`,
        targetType: 'source',
        targetId: src.id,
        url: src.url,
        status: probe.status,
        httpStatus: probe.httpStatus,
        checkedAt: probe.checkedAt,
        error: probe.error,
      };
      checks.push(entry);
      this.db.game_link_checks.unshift(entry);
    }
    this.db.game_link_checks = this.db.game_link_checks.slice(0, 120);
    this.save();
    return { sources: this.db.game_sources, checks };
  }

  async checkSingleGameOrUrl(url: string, gameId?: string): Promise<GameLinkCheckEntry> {
    const probe = await checkUrlHealth(url);
    const entry: GameLinkCheckEntry = {
      id: `chk-${crypto.randomBytes(4).toString('hex')}`,
      targetType: 'game',
      targetId: gameId || 'custom-url',
      url,
      status: probe.status,
      httpStatus: probe.httpStatus,
      checkedAt: probe.checkedAt,
      error: probe.error,
    };
    if (gameId) {
      const game = this.db.games.find((g) => g.id === gameId);
      if (game) {
        game.availability = probe.status;
        game.updatedAt = Date.now();
      }
    }
    this.db.game_link_checks.unshift(entry);
    this.db.game_link_checks = this.db.game_link_checks.slice(0, 120);
    this.save();
    return entry;
  }
}
