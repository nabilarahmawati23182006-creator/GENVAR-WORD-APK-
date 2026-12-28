import type { Express, Request, Response } from 'express';
import { GameWorldStore } from './gameWorldStore';
import { validateSafeHttpsUrl, type GameLicenseStatus } from '../src/utils/gameWorldConfig';

const VALID_LICENSES: GameLicenseStatus[] = [
  'resmi_embed',
  'tautan_resmi',
  'info_resmi_non_rom',
  'menunggu_izin',
];

function extractHandle(req: Request): string {
  const fromQuery = typeof req.query.handle === 'string' ? req.query.handle : '';
  const fromBody = typeof req.body?.handle === 'string' ? req.body.handle : '';
  return (fromBody || fromQuery || '@kreator.genvar').trim();
}

export function attachGameWorldRoutes(app: Express) {
  const store = new GameWorldStore();

  app.get('/api/game-world/bootstrap', (req: Request, res: Response) => {
    const handle = extractHandle(req);
    return res.json(store.getBootstrap(handle));
  });

  app.post('/api/game-world/favorites/toggle', (req: Request, res: Response) => {
    const { gameId, title, thumb, category, url, sourceId, embedAllowed } = req.body || {};
    if (typeof gameId !== 'string' || !gameId.trim() || typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({ error: 'Data game favorit tidak lengkap.' });
    }
    const result = store.toggleFavorite(extractHandle(req), {
      gameId: gameId.trim(),
      title: title.trim(),
      thumb: typeof thumb === 'string' ? thumb : '',
      category: typeof category === 'string' ? category : 'Arcade',
      url: typeof url === 'string' ? url : '',
      sourceId: typeof sourceId === 'string' ? sourceId : 'gamemonetize',
      embedAllowed: Boolean(embedAllowed),
    });
    return res.json(result);
  });

  app.post('/api/game-world/history', (req: Request, res: Response) => {
    const { gameId, title, thumb, category, url, sourceId, embedAllowed } = req.body || {};
    if (typeof gameId !== 'string' || !gameId.trim() || typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({ error: 'Data riwayat game tidak lengkap.' });
    }
    const history = store.recordPlay(extractHandle(req), {
      gameId: gameId.trim(),
      title: title.trim(),
      thumb: typeof thumb === 'string' ? thumb : '',
      category: typeof category === 'string' ? category : 'Arcade',
      url: typeof url === 'string' ? url : '',
      sourceId: typeof sourceId === 'string' ? sourceId : 'gamemonetize',
      embedAllowed: Boolean(embedAllowed),
    });
    return res.json({ history });
  });

  app.post('/api/game-world/reports', (req: Request, res: Response) => {
    const { gameId, gameTitle, reason } = req.body || {};
    if (
      typeof gameId !== 'string' ||
      !gameId.trim() ||
      typeof gameTitle !== 'string' ||
      !gameTitle.trim() ||
      typeof reason !== 'string' ||
      reason.trim().length < 5
    ) {
      return res.status(400).json({ error: 'Isi alasan laporan minimal 5 karakter.' });
    }
    const report = store.addReport({
      gameId: gameId.trim(),
      gameTitle: gameTitle.trim(),
      reason: reason.trim(),
      reporterHandle: extractHandle(req),
    });
    return res.status(201).json({ report });
  });

  app.patch('/api/game-world/reports/:id/resolve', (req: Request, res: Response) => {
    const updated = store.resolveReport(req.params.id);
    if (!updated) return res.status(404).json({ error: 'Laporan tidak ditemukan.' });
    return res.json({ report: updated });
  });

  app.post('/api/game-world/check-source/:id', async (req: Request, res: Response) => {
    try {
      const result = await store.checkSourceLink(req.params.id);
      if (!result) return res.status(404).json({ error: 'Sumber game tidak ditemukan.' });
      return res.json(result);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal memeriksa link sumber.';
      return res.status(500).json({ error: msg });
    }
  });

  app.post('/api/game-world/check-all-sources', async (_req: Request, res: Response) => {
    try {
      const result = await store.checkAllSources();
      return res.json(result);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal memeriksa semua sumber.';
      return res.status(500).json({ error: msg });
    }
  });

  app.post('/api/game-world/check-url', async (req: Request, res: Response) => {
    const { url, gameId } = req.body || {};
    const valid = validateSafeHttpsUrl(url);
    if (!valid.valid || !valid.normalized) {
      return res.status(400).json({ error: valid.error || 'URL tidak aman.' });
    }
    const check = await store.checkSingleGameOrUrl(
      valid.normalized,
      typeof gameId === 'string' && gameId.trim() ? gameId.trim() : undefined
    );
    return res.json({ check });
  });

  // Admin: Custom Games CRUD
  app.post('/api/game-world/admin/games', (req: Request, res: Response) => {
    const body = req.body || {};
    const licenseStatus: GameLicenseStatus = VALID_LICENSES.includes(body.licenseStatus)
      ? body.licenseStatus
      : 'tautan_resmi';
    const result = store.addGame({
      title: String(body.title || ''),
      description: typeof body.description === 'string' ? body.description : undefined,
      instructions: typeof body.instructions === 'string' ? body.instructions : undefined,
      url: String(body.url || ''),
      thumb: typeof body.thumb === 'string' ? body.thumb : undefined,
      category: String(body.category || 'Arcade'),
      subCategory: typeof body.subCategory === 'string' ? body.subCategory : undefined,
      tags: Array.isArray(body.tags) ? body.tags : [],
      sourceId: String(body.sourceId || 'gamemonetize'),
      publisher: typeof body.publisher === 'string' ? body.publisher : undefined,
      licenseStatus,
      embedAllowed: Boolean(body.embedAllowed),
      recommended: Boolean(body.recommended),
    });
    if (result.ok === false) {
      return res.status(400).json({ error: result.error });
    }
    return res.status(201).json({ game: result.game });
  });

  app.patch('/api/game-world/admin/games/:id', (req: Request, res: Response) => {
    const body = req.body || {};
    const patch: Record<string, unknown> = {};
    for (const key of [
      'title',
      'description',
      'instructions',
      'url',
      'thumb',
      'category',
      'publisher',
      'embedAllowed',
      'recommended',
      'enabled',
      'availability',
    ]) {
      if (key in body) patch[key] = body[key];
    }
    if ('licenseStatus' in body && VALID_LICENSES.includes(body.licenseStatus)) {
      patch.licenseStatus = body.licenseStatus;
    }
    const result = store.updateGame(req.params.id, patch);
    if (result.ok === false) {
      return res.status(result.error === 'Game tidak ditemukan.' ? 404 : 400).json({ error: result.error });
    }
    return res.json({ game: result.game });
  });

  app.delete('/api/game-world/admin/games/:id', (req: Request, res: Response) => {
    const deleted = store.deleteGame(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Game tidak ditemukan.' });
    return res.json({ deleted: true, id: req.params.id });
  });

  // Admin: Categories & Sources
  app.post('/api/game-world/admin/categories', (req: Request, res: Response) => {
    const { name, query, description } = req.body || {};
    const result = store.addCategory({
      name: String(name || ''),
      query: String(query || name || ''),
      description: typeof description === 'string' ? description : undefined,
    });
    if (result.ok === false) return res.status(400).json({ error: result.error });
    return res.status(201).json({ category: result.category });
  });

  app.post('/api/game-world/admin/sources', (req: Request, res: Response) => {
    const { name, url, category, mode, apiNote, licenseNote } = req.body || {};
    const result = store.addSource({
      name: String(name || ''),
      url: String(url || ''),
      category: String(category || 'Katalog Eksternal'),
      mode: mode === 'sdk_embed_ready' ? 'sdk_embed_ready' : 'external_catalog',
      apiNote: typeof apiNote === 'string' ? apiNote : undefined,
      licenseNote: typeof licenseNote === 'string' ? licenseNote : undefined,
    });
    if (result.ok === false) return res.status(400).json({ error: result.error });
    return res.status(201).json({ source: result.source });
  });
}
