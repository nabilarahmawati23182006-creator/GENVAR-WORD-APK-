import type { Express, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  CINEMA_CATEGORIES,
  CINEMA_LEGAL_SOURCES,
  filterCinemaItems,
  formatLicenseLabel,
  isAllowedOpenLicense,
  isSafeMediaUrl,
  VERIFIED_IA_SEED_CATALOG,
  type CinemaCategory,
  type CinemaComment,
  type CinemaEpisode,
  type CinemaItem,
  type CinemaWatchProgress,
} from '../src/utils/genvarCinema';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '..', 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'cinema-store.json');

interface CinemaUserData {
  favorites: string[];
  likedIds: string[];
  history: { itemId: string; watchedAt: string }[];
  watchedEpisodes: Record<string, string[]>; // itemId -> episodeIds[]
  progress: Record<string, CinemaWatchProgress>; // itemId -> latest progress
}

interface CinemaStoreData {
  adminItems: CinemaItem[];
  comments: Record<string, CinemaComment[]>;
  users: Record<string, CinemaUserData>;
}

const DEFAULT_USER_DATA: CinemaUserData = {
  favorites: [],
  likedIds: [],
  history: [],
  watchedEpisodes: {},
  progress: {},
};

function readStore(): CinemaStoreData {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      return { adminItems: [], comments: {}, users: {} };
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<CinemaStoreData>;
    return {
      adminItems: Array.isArray(parsed.adminItems) ? parsed.adminItems : [],
      comments: parsed.comments && typeof parsed.comments === 'object' ? parsed.comments : {},
      users: parsed.users && typeof parsed.users === 'object' ? parsed.users : {},
    };
  } catch {
    return { adminItems: [], comments: {}, users: {} };
  }
}

function writeStore(data: CinemaStoreData) {
  try {
    if (!STORE_PATH.startsWith(DATA_DIR + path.sep)) {
      throw new Error('Lokasi penyimpanan di luar folder data yang diizinkan.');
    }
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpPath = `${STORE_PATH}.tmp`;
    if (!tmpPath.startsWith(DATA_DIR + path.sep)) {
      throw new Error('Lokasi file sementara tidak valid.');
    }
    fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(tmpPath, STORE_PATH);
  } catch (err) {
    console.error('[cinemaStore] write error:', err instanceof Error ? err.message : err);
  }
}

function getHandle(req: Request): string {
  const q = typeof req.query.handle === 'string' ? req.query.handle : '';
  const b = typeof req.body?.handle === 'string' ? req.body.handle : '';
  return (b || q || '@kreator.genvar').trim().slice(0, 64);
}

function getUser(store: CinemaStoreData, handle: string): CinemaUserData {
  if (!store.users[handle]) {
    store.users[handle] = {
      favorites: [],
      likedIds: [],
      history: [],
      watchedEpisodes: {},
      progress: {},
    };
  }
  return store.users[handle] || { ...DEFAULT_USER_DATA };
}

function isValidCategory(v: unknown): v is CinemaCategory {
  return typeof v === 'string' && CINEMA_CATEGORIES.includes(v as CinemaCategory);
}

export function attachCinemaRoutes(app: Express) {
  const CACHE_TTL_MS = 30 * 60 * 1000;
  let iaLiveCache: { fetchedAt: number; items: CinemaItem[] } = {
    fetchedAt: 0,
    items: [],
  };
  let wikimediaCache: { fetchedAt: number; items: CinemaItem[] } = {
    fetchedAt: 0,
    items: [],
  };

  async function fetchLiveInternetArchiveExtras(): Promise<CinemaItem[]> {
    if (iaLiveCache.items.length > 0 && Date.now() - iaLiveCache.fetchedAt < CACHE_TTL_MS) {
      return iaLiveCache.items;
    }
    const existingIds = new Set(VERIFIED_IA_SEED_CATALOG.map((i) => i.id));
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    try {
      const q = encodeURIComponent(
        'collection:(animationandcartoons OR feature_films) AND mediatype:movies AND (licenseurl:*publicdomain* OR licenseurl:*creativecommons*) AND NOT title:*Sex* AND NOT title:*Reefer* AND NOT title:*Cocaine* AND NOT title:*Madness*'
      );
      const url = `https://archive.org/advancedsearch.php?q=${q}&fl[]=identifier&fl[]=title&fl[]=year&fl[]=licenseurl&fl[]=description&fl[]=creator&rows=12&sort[]=downloads+desc&output=json`;
      const resp = await fetch(url, {
        signal: controller.signal,
        headers: { Accept: 'application/json', 'User-Agent': 'GENVARWORD/1.0' },
      });
      if (!resp.ok) throw new Error(`IA HTTP ${resp.status}`);
      const json = (await resp.json()) as {
        response?: {
          docs?: {
            identifier?: string;
            title?: string;
            year?: string | number;
            licenseurl?: string;
            description?: string | string[];
            creator?: string | string[];
          }[];
        };
      };
      const docs = json?.response?.docs || [];
      const candidates = docs
        .filter((d) => d.identifier && !existingIds.has(`ia-${d.identifier}`) && isAllowedOpenLicense(d.licenseurl))
        .slice(0, 6);

      const extras: CinemaItem[] = [];
      for (const doc of candidates) {
        try {
          const metaResp = await fetch(`https://archive.org/metadata/${encodeURIComponent(doc.identifier!)}`, {
            signal: controller.signal,
            headers: { Accept: 'application/json', 'User-Agent': 'GENVARWORD/1.0' },
          });
          if (!metaResp.ok) continue;
          const meta = (await metaResp.json()) as {
            metadata?: { title?: string; year?: string; licenseurl?: string; description?: string; creator?: string; collection?: string | string[] };
            files?: { name?: string; size?: string; length?: string }[];
          };
          const licenseUrl = meta?.metadata?.licenseurl || doc.licenseurl || '';
          if (!isAllowedOpenLicense(licenseUrl)) continue;
          const files = meta?.files || [];
          const mp4 =
            files.find((f) => typeof f.name === 'string' && f.name.endsWith('_512kb.mp4')) ||
            files.find((f) => typeof f.name === 'string' && f.name.endsWith('.mp4') && Number(f.size || 0) > 100000);
          if (!mp4 || !mp4.name) continue;
          const streamUrl = `https://archive.org/download/${encodeURIComponent(doc.identifier!)}/${encodeURIComponent(mp4.name).replace(/%2F/g, '/')}`;
          if (!isSafeMediaUrl(streamUrl)) continue;
          const colStr = Array.isArray(meta?.metadata?.collection)
            ? meta.metadata.collection.join(' ')
            : String(meta?.metadata?.collection || '');
          const isCartoon = colStr.toLowerCase().includes('animation');
          const rawDesc = meta?.metadata?.description || (Array.isArray(doc.description) ? doc.description.join(' ') : doc.description) || '';
          const cleanDesc = String(rawDesc).replace(/<[^>]+>/g, '').trim().slice(0, 220) || 'Arsip video klasik berlisensi terbuka dari Internet Archive.';
          const rawCreator = meta?.metadata?.creator || (Array.isArray(doc.creator) ? doc.creator.join(', ') : doc.creator) || 'Internet Archive Contributor';
          const parsedDur = Number(mp4.length) || 600;
          extras.push({
            id: `ia-${doc.identifier}`,
            title: String(meta?.metadata?.title || doc.title || doc.identifier).slice(0, 90),
            synopsis: cleanDesc,
            posterUrl: `https://archive.org/services/img/${encodeURIComponent(doc.identifier!)}`,
            streamUrl,
            year: Number(meta?.metadata?.year || doc.year) || 1950,
            durationSec: Math.round(parsedDur),
            sizeMb: Math.round((Number(mp4.size || 0) / 1048576) * 10) / 10,
            genre: isCartoon ? 'Animasi Klasik' : 'Film Klasik',
            ageRating: 'SU',
            categories: isCartoon
              ? ['Untukmu', 'Kartun', 'Anak & Keluarga']
              : ['Untukmu', 'Film', 'Video Panjang'],
            sourceId: isCartoon ? 'internet_archive_cartoon' : 'internet_archive_film',
            sourceName: isCartoon ? 'Internet Archive Animation & Cartoons' : 'Internet Archive Feature Films',
            sourcePageUrl: `https://archive.org/details/${encodeURIComponent(doc.identifier!)}`,
            licenseUrl,
            licenseLabel: formatLicenseLabel(licenseUrl),
            credit: `${String(rawCreator).slice(0, 60)} via Internet Archive`,
            likes: 420,
            views: 3100,
          });
        } catch {
          // Skip individual item failure gracefully
        }
      }
      if (extras.length > 0) {
        iaLiveCache = { fetchedAt: Date.now(), items: extras };
      }
      return iaLiveCache.items;
    } catch {
      return iaLiveCache.items;
    } finally {
      clearTimeout(timer);
    }
  }

  async function fetchWikimediaCommonsVideos(): Promise<CinemaItem[]> {
    if (wikimediaCache.items.length > 0 && Date.now() - wikimediaCache.fetchedAt < CACHE_TTL_MS) {
      return wikimediaCache.items;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    try {
      const api =
        'https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=filetype:video+big+buck+bunny+OR+music+OR+nature&gsrlimit=6&prop=imageinfo&iiprop=url|extmetadata|mime|size&format=json';
      const resp = await fetch(api, {
        signal: controller.signal,
        headers: { 'User-Agent': 'GENVARWORD/1.0 (https://genvarword.id)' },
      });
      if (!resp.ok) return wikimediaCache.items;
      const json = (await resp.json()) as {
        query?: {
          pages?: Record<
            string,
            {
              pageid?: number;
              title?: string;
              imageinfo?: {
                url?: string;
                descriptionurl?: string;
                mime?: string;
                size?: number;
                extmetadata?: {
                  LicenseShortName?: { value?: string };
                  LicenseUrl?: { value?: string };
                  Artist?: { value?: string };
                  ImageDescription?: { value?: string };
                };
              }[];
            }
          >;
        };
      };
      const pages = Object.values(json?.query?.pages || {});
      const items: CinemaItem[] = [];
      for (const p of pages) {
        const info = p.imageinfo?.[0];
        if (!info?.url || !isSafeMediaUrl(info.url)) continue;
        // Prefer browser-native webm/mp4
        if (info.mime !== 'video/webm' && info.mime !== 'video/mp4') continue;
        const licenseName = info.extmetadata?.LicenseShortName?.value || '';
        const licenseUrl = info.extmetadata?.LicenseUrl?.value || '';
        if (!isAllowedOpenLicense(licenseUrl || licenseName)) continue;
        const cleanTitle = (p.title || 'Wikimedia Video').replace(/^File:/, '').replace(/\.[^.]+$/, '').replace(/_/g, ' ');
        const artist = (info.extmetadata?.Artist?.value || 'Wikimedia Commons Contributor').replace(/<[^>]+>/g, '').trim();
        const desc = (info.extmetadata?.ImageDescription?.value || 'Video bebas lisensi dari Wikimedia Commons.').replace(/<[^>]+>/g, '').trim().slice(0, 200);
        items.push({
          id: `wm-${p.pageid || items.length}`,
          title: cleanTitle.slice(0, 80),
          synopsis: desc,
          posterUrl: 'https://archive.org/services/img/ElephantsDream',
          streamUrl: info.url,
          year: 2024,
          durationSec: 240,
          sizeMb: Math.round((Number(info.size || 0) / 1048576) * 10) / 10,
          genre: 'Video Bebas Lisensi',
          ageRating: 'SU',
          categories: ['Untukmu', 'Edukasi', 'Musik'],
          sourceId: 'wikimedia_commons',
          sourceName: 'Wikimedia Commons Video',
          sourcePageUrl: info.descriptionurl || 'https://commons.wikimedia.org/wiki/Commons:Video',
          licenseUrl: licenseUrl || 'https://creativecommons.org/licenses/by/3.0/',
          licenseLabel: licenseName || formatLicenseLabel(licenseUrl),
          credit: `${artist.slice(0, 60)} via Wikimedia Commons`,
          likes: 310,
          views: 2100,
        });
      }
      if (items.length > 0) {
        wikimediaCache = { fetchedAt: Date.now(), items: items.slice(0, 4) };
      }
      return wikimediaCache.items;
    } catch {
      return wikimediaCache.items;
    } finally {
      clearTimeout(timer);
    }
  }

  function buildSourcesStatus() {
    const pixabayConnected = Boolean(process.env.PIXABAY_API_KEY?.trim());
    const pexelsConnected = Boolean(process.env.PEXELS_API_KEY?.trim());
    return CINEMA_LEGAL_SOURCES.map((s) => {
      if (s.id === 'pixabay') {
        return { ...s, status: pixabayConnected ? 'aktif' : 'belum_terhubung' };
      }
      if (s.id === 'pexels') {
        return { ...s, status: pexelsConnected ? 'aktif' : 'belum_terhubung' };
      }
      return { ...s, status: s.defaultStatus };
    });
  }

  app.get('/api/cinema/status', (_req: Request, res: Response) => {
    return res.json({
      sources: buildSourcesStatus(),
      pixabayConnected: Boolean(process.env.PIXABAY_API_KEY?.trim()),
      pexelsConnected: Boolean(process.env.PEXELS_API_KEY?.trim()),
      internetArchiveCachedCount: VERIFIED_IA_SEED_CATALOG.length + iaLiveCache.items.length,
      wikimediaCachedCount: wikimediaCache.items.length,
    });
  });

  app.get('/api/cinema/catalog', async (req: Request, res: Response) => {
    const category = typeof req.query.category === 'string' ? req.query.category : 'Untukmu';
    const query = typeof req.query.q === 'string' ? req.query.q : '';
    const refresh = req.query.refresh === '1';
    const handle = getHandle(req);
    const store = readStore();
    const user = getUser(store, handle);

    // Kick off live cache enrichment without failing if upstream is slow
    if (refresh || iaLiveCache.items.length === 0) {
      await Promise.allSettled([fetchLiveInternetArchiveExtras(), fetchWikimediaCommonsVideos()]);
    }

    const combined: CinemaItem[] = [
      ...store.adminItems,
      ...VERIFIED_IA_SEED_CATALOG,
      ...iaLiveCache.items,
      ...wikimediaCache.items,
    ];

    const filtered = filterCinemaItems(combined, { category, query });

    res.setHeader('Cache-Control', 'public, max-age=120');
    return res.json({
      total: combined.length,
      filteredTotal: filtered.length,
      category,
      query,
      cachedAt: new Date(iaLiveCache.fetchedAt || Date.now()).toISOString(),
      sources: buildSourcesStatus(),
      items: filtered,
      allItems: combined,
      userState: user,
      comments: store.comments,
    });
  });

  // Optional Pixabay Videos API (returns clean Belum Terhubung when key empty)
  app.get('/api/cinema/pixabay', async (req: Request, res: Response) => {
    const key = process.env.PIXABAY_API_KEY?.trim();
    if (!key) {
      return res.json({
        connected: false,
        status: 'Belum Terhubung',
        message: 'PIXABAY_API_KEY belum diisi di Settings > Secrets.',
        items: [],
      });
    }
    try {
      const q = typeof req.query.q === 'string' ? req.query.q.trim() : 'nature';
      const r = await fetch(`https://pixabay.com/api/videos/?key=${encodeURIComponent(key)}&q=${encodeURIComponent(q)}&per_page=8`);
      if (!r.ok) throw new Error(`Pixabay HTTP ${r.status}`);
      const d = (await r.json()) as {
        hits?: { id: number; tags?: string; duration?: number; user?: string; pageURL?: string; videos?: { medium?: { url?: string }; small?: { url?: string; thumbnail?: string } } }[];
      };
      const items: CinemaItem[] = (d.hits || [])
        .filter((h) => h.videos?.medium?.url && isSafeMediaUrl(h.videos.medium.url))
        .map((h) => ({
          id: `pxb-${h.id}`,
          title: (h.tags || 'Pixabay Video').split(',')[0].trim(),
          synopsis: `Video bebas royalti Pixabay (${h.tags || 'umum'}).`,
          posterUrl: h.videos?.small?.thumbnail || 'https://archive.org/services/img/ElephantsDream',
          streamUrl: h.videos!.medium!.url!,
          lowQualityUrl: h.videos?.small?.url,
          year: new Date().getFullYear(),
          durationSec: h.duration || 20,
          genre: 'Stok Video',
          ageRating: 'SU',
          categories: ['Untukmu', 'Edukasi', 'Musik'],
          sourceId: 'pixabay',
          sourceName: 'Pixabay Videos API',
          sourcePageUrl: h.pageURL || 'https://pixabay.com/videos/',
          licenseUrl: 'https://pixabay.com/service/license-summary/',
          licenseLabel: 'Pixabay Content License',
          credit: `${h.user || 'Kreator Pixabay'} via Pixabay`,
          likes: 0,
          views: 0,
        }));
      return res.json({ connected: true, status: 'Aktif', items });
    } catch {
      return res.status(502).json({
        connected: true,
        status: 'Gangguan Sementara',
        error: 'Gagal mengambil video dari Pixabay API.',
        items: [],
      });
    }
  });

  // Optional Pexels Videos API (returns clean Belum Terhubung when key empty)
  app.get('/api/cinema/pexels', async (req: Request, res: Response) => {
    const key = process.env.PEXELS_API_KEY?.trim();
    if (!key) {
      return res.json({
        connected: false,
        status: 'Belum Terhubung',
        message: 'PEXELS_API_KEY belum diisi di Settings > Secrets.',
        items: [],
      });
    }
    try {
      const q = typeof req.query.q === 'string' ? req.query.q.trim() : 'ocean';
      const r = await fetch(`https://api.pexels.com/videos/search?query=${encodeURIComponent(q)}&per_page=8`, {
        headers: { Authorization: key },
      });
      if (!r.ok) throw new Error(`Pexels HTTP ${r.status}`);
      const d = (await r.json()) as {
        videos?: { id: number; duration?: number; image?: string; url?: string; user?: { name?: string }; video_files?: { link?: string; file_type?: string; quality?: string }[] }[];
      };
      const items: CinemaItem[] = (d.videos || [])
        .map((v) => {
          const mp4 = v.video_files?.find((f) => f.file_type === 'video/mp4' && f.link && isSafeMediaUrl(f.link));
          if (!mp4?.link) return null;
          return {
            id: `pxl-${v.id}`,
            title: `Pexels Video #${v.id}`,
            synopsis: `Video HD resmi dari Pexels oleh ${v.user?.name || 'kreator Pexels'}.`,
            posterUrl: v.image || 'https://archive.org/services/img/ElephantsDream',
            streamUrl: mp4.link,
            year: new Date().getFullYear(),
            durationSec: v.duration || 20,
            genre: 'Stok Video HD',
            ageRating: 'SU',
            categories: ['Untukmu', 'Edukasi', 'Musik'],
            sourceId: 'pexels',
            sourceName: 'Pexels Videos API',
            sourcePageUrl: v.url || 'https://www.pexels.com/videos/',
            licenseUrl: 'https://www.pexels.com/license/',
            licenseLabel: 'Pexels License (Kredit Kreator)',
            credit: `${v.user?.name || 'Kreator Pexels'} via Pexels`,
            likes: 0,
            views: 0,
          } as CinemaItem;
        })
        .filter((x): x is CinemaItem => Boolean(x));
      return res.json({ connected: true, status: 'Aktif', items });
    } catch {
      return res.status(502).json({
        connected: true,
        status: 'Gangguan Sementara',
        error: 'Gagal mengambil video dari Pexels API.',
        items: [],
      });
    }
  });

  // User interactions: Favorite, Like, Watch Progress, Watched Episode, Comment
  app.post('/api/cinema/favorite/toggle', (req: Request, res: Response) => {
    const itemId = typeof req.body?.itemId === 'string' ? req.body.itemId.trim() : '';
    if (!itemId) return res.status(400).json({ error: 'ID tontonan wajib diisi.' });
    const store = readStore();
    const user = getUser(store, getHandle(req));
    const exists = user.favorites.includes(itemId);
    user.favorites = exists ? user.favorites.filter((id) => id !== itemId) : [itemId, ...user.favorites];
    writeStore(store);
    return res.json({ favorited: !exists, favorites: user.favorites });
  });

  app.post('/api/cinema/like/toggle', (req: Request, res: Response) => {
    const itemId = typeof req.body?.itemId === 'string' ? req.body.itemId.trim() : '';
    if (!itemId) return res.status(400).json({ error: 'ID tontonan wajib diisi.' });
    const store = readStore();
    const user = getUser(store, getHandle(req));
    const exists = user.likedIds.includes(itemId);
    user.likedIds = exists ? user.likedIds.filter((id) => id !== itemId) : [itemId, ...user.likedIds];
    writeStore(store);
    return res.json({ liked: !exists, likedIds: user.likedIds });
  });

  app.post('/api/cinema/progress', (req: Request, res: Response) => {
    const { itemId, episodeId, positionSec, durationSec } = req.body || {};
    if (typeof itemId !== 'string' || !itemId.trim()) {
      return res.status(400).json({ error: 'ID tontonan wajib diisi.' });
    }
    const store = readStore();
    const user = getUser(store, getHandle(req));
    const cleanPos = Math.max(0, Number(positionSec) || 0);
    const cleanDur = Math.max(1, Number(durationSec) || 1);
    const entry: CinemaWatchProgress = {
      itemId: itemId.trim(),
      episodeId: typeof episodeId === 'string' ? episodeId : undefined,
      positionSec: Math.round(cleanPos),
      durationSec: Math.round(cleanDur),
      updatedAt: new Date().toISOString(),
    };
    user.progress[entry.itemId] = entry;
    user.history = [
      { itemId: entry.itemId, watchedAt: entry.updatedAt },
      ...user.history.filter((h) => h.itemId !== entry.itemId),
    ].slice(0, 40);
    writeStore(store);
    return res.json({ progress: user.progress, history: user.history });
  });

  app.post('/api/cinema/episode/watched', (req: Request, res: Response) => {
    const { itemId, episodeId, watched } = req.body || {};
    if (typeof itemId !== 'string' || typeof episodeId !== 'string') {
      return res.status(400).json({ error: 'itemId dan episodeId wajib diisi.' });
    }
    const store = readStore();
    const user = getUser(store, getHandle(req));
    const list = new Set(user.watchedEpisodes[itemId] || []);
    if (watched === false) list.delete(episodeId);
    else list.add(episodeId);
    user.watchedEpisodes[itemId] = Array.from(list);
    writeStore(store);
    return res.json({ watchedEpisodes: user.watchedEpisodes });
  });

  app.post('/api/cinema/comments', (req: Request, res: Response) => {
    const { itemId, text, author } = req.body || {};
    if (typeof itemId !== 'string' || typeof text !== 'string' || text.trim().length < 2) {
      return res.status(400).json({ error: 'Tulis komentar minimal 2 karakter.' });
    }
    const store = readStore();
    const comment: CinemaComment = {
      id: `cmt-${Date.now().toString(36)}`,
      author: typeof author === 'string' && author.trim() ? author.trim().slice(0, 40) : 'Pengguna GENVAR',
      handle: getHandle(req),
      text: text.trim().slice(0, 400),
      createdAt: new Date().toISOString(),
    };
    const existing = store.comments[itemId] || [];
    store.comments[itemId] = [comment, ...existing].slice(0, 100);
    writeStore(store);
    return res.status(201).json({ comment, comments: store.comments[itemId] });
  });

  // Admin CRUD for Mini Drama, Series, & Kreator GENVAR titles
  app.post('/api/cinema/admin/items', (req: Request, res: Response) => {
    const body = req.body || {};
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const streamUrl = typeof body.streamUrl === 'string' ? body.streamUrl.trim() : '';
    const posterUrl = typeof body.posterUrl === 'string' ? body.posterUrl.trim() : '';
    if (!title || !isSafeMediaUrl(streamUrl)) {
      return res.status(400).json({ error: 'Judul dan URL video HTTPS yang valid wajib diisi.' });
    }
    const categories = Array.isArray(body.categories)
      ? (body.categories.filter(isValidCategory) as CinemaCategory[])
      : (['Untukmu', 'Mini Drama', 'Kreator GENVAR'] as CinemaCategory[]);
    if (!categories.includes('Untukmu')) categories.unshift('Untukmu');

    const episodes: CinemaEpisode[] = Array.isArray(body.episodes)
      ? body.episodes
          .filter((ep: CinemaEpisode) => ep?.title && isSafeMediaUrl(ep?.streamUrl))
          .map((ep: CinemaEpisode, idx: number) => ({
            id: ep.id || `ep-${Date.now().toString(36)}-${idx + 1}`,
            number: Number(ep.number) || idx + 1,
            title: String(ep.title).slice(0, 90),
            durationSec: Math.max(10, Number(ep.durationSec) || 180),
            streamUrl: ep.streamUrl.trim(),
            subtitleUrl: isSafeMediaUrl(ep.subtitleUrl) ? ep.subtitleUrl!.trim() : undefined,
            synopsis: typeof ep.synopsis === 'string' ? ep.synopsis.slice(0, 220) : undefined,
          }))
      : [];

    const item: CinemaItem = {
      id: `gv-adm-${Date.now().toString(36)}`,
      title: title.slice(0, 90),
      synopsis: typeof body.synopsis === 'string' ? body.synopsis.trim().slice(0, 500) : 'Konten orisinal upload Admin/Kreator GENVAR WORD.',
      posterUrl: isSafeMediaUrl(posterUrl) ? posterUrl : 'https://archive.org/services/img/ElephantsDream',
      streamUrl,
      subtitleUrl: isSafeMediaUrl(body.subtitleUrl) ? body.subtitleUrl.trim() : undefined,
      year: Number(body.year) || new Date().getFullYear(),
      durationSec: Math.max(10, Number(body.durationSec) || 300),
      genre: typeof body.genre === 'string' && body.genre.trim() ? body.genre.trim().slice(0, 40) : 'Mini Drama',
      ageRating: ['SU', '7+', '13+', '17+'].includes(body.ageRating) ? body.ageRating : 'SU',
      categories,
      sourceId: 'genvar_creator',
      sourceName: 'Admin & Kreator GENVAR WORD',
      sourcePageUrl: streamUrl,
      licenseUrl: typeof body.licenseUrl === 'string' && body.licenseUrl.trim() ? body.licenseUrl.trim() : 'https://creativecommons.org/licenses/by/4.0/',
      licenseLabel: typeof body.licenseLabel === 'string' && body.licenseLabel.trim() ? body.licenseLabel.trim().slice(0, 60) : 'Karya Resmi GENVAR WORD',
      credit: typeof body.credit === 'string' && body.credit.trim() ? body.credit.trim().slice(0, 90) : 'Admin GENVAR WORD',
      isSeries: episodes.length > 0 || Boolean(body.isSeries),
      episodes: episodes.length > 0 ? episodes : undefined,
      isAdminManaged: true,
      likes: 0,
      views: 0,
    };
    const store = readStore();
    store.adminItems = [item, ...store.adminItems];
    writeStore(store);
    return res.status(201).json({ item });
  });

  app.put('/api/cinema/admin/items/:id', (req: Request, res: Response) => {
    const store = readStore();
    const idx = store.adminItems.findIndex((i) => i.id === req.params.id);
    if (idx < 0) return res.status(404).json({ error: 'Item admin tidak ditemukan.' });
    const prev = store.adminItems[idx];
    const body = req.body || {};
    const nextStream = typeof body.streamUrl === 'string' && body.streamUrl.trim() ? body.streamUrl.trim() : prev.streamUrl;
    if (!isSafeMediaUrl(nextStream)) {
      return res.status(400).json({ error: 'URL video harus HTTPS publik yang valid.' });
    }
    const nextPoster = typeof body.posterUrl === 'string' && isSafeMediaUrl(body.posterUrl) ? body.posterUrl.trim() : prev.posterUrl;
    const nextCats = Array.isArray(body.categories)
      ? (body.categories.filter(isValidCategory) as CinemaCategory[])
      : prev.categories;
    const nextEpisodes = Array.isArray(body.episodes)
      ? body.episodes
          .filter((ep: CinemaEpisode) => ep?.title && isSafeMediaUrl(ep?.streamUrl))
          .map((ep: CinemaEpisode, i: number) => ({
            id: ep.id || `ep-${i + 1}`,
            number: Number(ep.number) || i + 1,
            title: String(ep.title).slice(0, 90),
            durationSec: Math.max(10, Number(ep.durationSec) || 180),
            streamUrl: ep.streamUrl.trim(),
            subtitleUrl: isSafeMediaUrl(ep.subtitleUrl) ? ep.subtitleUrl!.trim() : undefined,
            synopsis: typeof ep.synopsis === 'string' ? ep.synopsis.slice(0, 220) : undefined,
          }))
      : prev.episodes;
    const updated: CinemaItem = {
      ...prev,
      title: typeof body.title === 'string' && body.title.trim() ? body.title.trim().slice(0, 90) : prev.title,
      synopsis: typeof body.synopsis === 'string' ? body.synopsis.trim().slice(0, 500) : prev.synopsis,
      posterUrl: nextPoster,
      streamUrl: nextStream,
      year: Number(body.year) || prev.year,
      durationSec: Math.max(10, Number(body.durationSec) || prev.durationSec),
      genre: typeof body.genre === 'string' && body.genre.trim() ? body.genre.trim().slice(0, 40) : prev.genre,
      ageRating: ['SU', '7+', '13+', '17+'].includes(body.ageRating) ? body.ageRating : prev.ageRating,
      categories: nextCats.includes('Untukmu') ? nextCats : ['Untukmu', ...nextCats],
      credit: typeof body.credit === 'string' && body.credit.trim() ? body.credit.trim().slice(0, 90) : prev.credit,
      episodes: nextEpisodes,
      isSeries: Boolean(nextEpisodes && nextEpisodes.length > 0),
    };
    store.adminItems[idx] = updated;
    writeStore(store);
    return res.json({ item: updated });
  });

  app.delete('/api/cinema/admin/items/:id', (req: Request, res: Response) => {
    const store = readStore();
    const before = store.adminItems.length;
    store.adminItems = store.adminItems.filter((i) => i.id !== req.params.id);
    if (store.adminItems.length === before) {
      return res.status(404).json({ error: 'Item admin tidak ditemukan.' });
    }
    writeStore(store);
    return res.json({ deleted: true, id: req.params.id });
  });
}
