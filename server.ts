import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { attachInboxRealtime } from './server/inboxRouter';
import { attachAccountRoutes } from './server/accountRouter';
import { attachGameWorldRoutes } from './server/gameWorldRouter';
import { attachCinemaRoutes } from './server/cinemaRouter';
import {
  buildCategoryCounts,
  buildCollectionCounts,
  buildGameMonetizeRssUrl,
  filterAndPaginateGames,
  normalizeGameMonetizeList,
  normalizePopularity,
  type GamePopularity,
  type GenvarGameItem,
} from './src/utils/genvarGame';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const LANG_SYSTEM_HINT: Record<string, string> = {
  id: 'Jawab selalu dalam Bahasa Indonesia yang modern, ramah, padat, dan praktis tanpa emoji teks.',
  su: 'Jawab selalu dalam Basa Sunda anu sopan, ramah, sarta praktis tanpa emoji teks.',
  jv: 'Jawab selalu dalam Basa Jawa ngoko/krama alus ingkang ramah lan praktis tanpa emoji teks.',
  en: 'Reply in clear, friendly, concise English without text emojis.',
};

function parseDataUrl(dataUrl: unknown): { mimeType: string; data: string } | null {
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:')) return null;
  const match = dataUrl.match(/^data:([a-zA-Z0-9/+.-]+);base64,(.+)$/);
  if (!match) return null;
  const mimeType = match[1];
  const data = match[2];
  if (!mimeType.startsWith('image/') && !mimeType.startsWith('video/')) return null;
  if (!data || data.length < 16) return null;
  return { mimeType, data };
}

function handleGeminiError(routeLabel: string, err: unknown, res: express.Response) {
  const rawMessage = err instanceof Error ? err.message : '';
  console.error(`[${routeLabel}] error:`, rawMessage);
  if (/\b401\b|\b403\b/.test(rawMessage) || /unauth|invalid.*key|api key|permission_denied/i.test(rawMessage)) {
    return res.status(401).json({
      error: 'Kunci API Gemini belum valid atau belum diaktifkan. Periksa panel Settings > Secrets.',
    });
  }
  if (/\b429\b/.test(rawMessage) || /resource_exhausted|quota/i.test(rawMessage)) {
    return res.status(429).json({
      error: 'Batas penggunaan AI sementara tercapai. Silakan coba lagi beberapa saat.',
    });
  }
  return res.status(500).json({
    error: 'Layanan GENVAR AI sedang mengalami kendala. Silakan coba lagi sebentar.',
  });
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(self), microphone=(self), geolocation=(self)');
    next();
  });
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    return res.json({
      ok: true,
      app: 'GENVAR WORD',
      shortName: 'GENVAR76',
      packageId: 'com.aistudio.genvarworld.vqyphb',
      version: '1.0.0',
      uptimeSec: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
      paymentsMode: process.env.MIDTRANS_IS_PRODUCTION === 'true' ? 'production' : 'sandbox',
      paymentsConfigured: Boolean(
        (process.env.MIDTRANS_SERVER_KEY && process.env.MIDTRANS_CLIENT_KEY) ||
          (process.env.XENDIT_SECRET_KEY && process.env.XENDIT_WEBHOOK_TOKEN)
      ),
    });
  });

  // In-memory cache of the real GameMonetize RSS catalog (5,000+ HTML5 games)
  // so low-end phones (e.g., Redmi A5) only download ~25KB per page while scrolling.
  const GAMES_CACHE_TTL_MS = 15 * 60 * 1000;
  const gamesCache = new Map<
    GamePopularity,
    {
      fetchedAt: number;
      games: GenvarGameItem[];
      categories: { name: string; count: number }[];
      collectionCounts: Record<string, number>;
      sourceUrl: string;
    }
  >();

  async function fetchGameCatalog(popularity: GamePopularity) {
    const cached = gamesCache.get(popularity);
    if (cached && Date.now() - cached.fetchedAt < GAMES_CACHE_TTL_MS) {
      return cached;
    }
    const sourceUrl = buildGameMonetizeRssUrl({
      page: 1,
      category: 'All',
      popularity,
      amount: 'All',
    });
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);
    try {
      const resp = await fetch(sourceUrl, {
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
          'User-Agent': 'Mozilla/5.0 (compatible; GENVARWORD/1.0)',
        },
        redirect: 'follow',
      });
      if (!resp.ok) {
        throw new Error(`GameMonetize HTTP ${resp.status}`);
      }
      const raw = await resp.json();
      const games = normalizeGameMonetizeList(raw);
      if (games.length === 0) {
        throw new Error('Katalog GameMonetize kosong');
      }
      const entry = {
        fetchedAt: Date.now(),
        games,
        categories: buildCategoryCounts(games),
        collectionCounts: buildCollectionCounts(games),
        sourceUrl,
      };
      gamesCache.set(popularity, entry);
      return entry;
    } catch (err) {
      // Serve stale cache only if we already fetched real data earlier.
      if (cached && cached.games.length > 0) {
        return cached;
      }
      throw err;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  app.get('/api/games', async (req, res) => {
    try {
      const popularity = normalizePopularity(req.query.popularity);
      const category = typeof req.query.category === 'string' ? req.query.category.trim() : 'All';
      const collection = typeof req.query.collection === 'string' ? req.query.collection.trim() : '';
      const query = typeof req.query.q === 'string' ? req.query.q.trim() : '';
      const page = Number.parseInt(String(req.query.page ?? '1'), 10) || 1;
      const amount = Number.parseInt(String(req.query.amount ?? '100'), 10) || 100;

      const catalog = await fetchGameCatalog(popularity);
      const sliced = filterAndPaginateGames(catalog.games, {
        category,
        collection,
        query,
        page,
        amount,
      });

      res.setHeader('Cache-Control', 'public, max-age=120');
      return res.json({
        page: sliced.page,
        amount: sliced.amount,
        total: sliced.total,
        totalPages: sliced.totalPages,
        hasMore: sliced.hasMore,
        popularity,
        category,
        collection,
        query,
        sourceUrl: buildGameMonetizeRssUrl({
          page: sliced.page,
          category: category || 'All',
          popularity,
          amount: sliced.amount,
        }),
        cachedAt: new Date(catalog.fetchedAt).toISOString(),
        categories: catalog.categories,
        collectionCounts: catalog.collectionCounts,
        games: sliced.games,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal menghubungi server game.';
      console.error('[/api/games] error:', msg);
      return res.status(502).json({
        error: `Gagal memuat katalog game asli dari GameMonetize: ${msg}`,
      });
    }
  });

  app.get('/api/ai/status', (_req, res) => {
    return res.json({
      configured: Boolean(process.env.GEMINI_API_KEY),
      model: 'gemini-helium',
      visionReady: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  app.get('/api/integrations/status', (_req, res) => {
    const geminiReady = Boolean(process.env.GEMINI_API_KEY);
    const livekitReady = Boolean(
      process.env.LIVEKIT_URL && process.env.LIVEKIT_API_KEY && process.env.LIVEKIT_API_SECRET
    );
    const agoraReady = Boolean(process.env.AGORA_APP_ID && process.env.AGORA_APP_CERTIFICATE);
    const muxReady = Boolean(process.env.MUX_TOKEN_ID && process.env.MUX_TOKEN_SECRET);
    const midtransReady = Boolean(
      process.env.MIDTRANS_SERVER_KEY && process.env.MIDTRANS_CLIENT_KEY
    );
    const xenditReady = Boolean(
      process.env.XENDIT_SECRET_KEY && process.env.XENDIT_WEBHOOK_TOKEN
    );

    return res.json({
      ai: {
        configured: geminiReady,
        gemini: geminiReady,
        openaiOptional: Boolean(process.env.OPENAI_API_KEY),
      },
      liveStreaming: {
        configured: livekitReady || agoraReady || muxReady,
        livekit: livekitReady,
        agora: agoraReady,
        mux: muxReady,
      },
      payments: {
        configured: midtransReady || xenditReady,
        midtrans: midtransReady,
        xendit: xenditReady,
        mode: process.env.MIDTRANS_IS_PRODUCTION === 'true' ? 'production' : 'sandbox',
      },
      cinema: {
        internetArchive: true,
        wikimediaCommons: true,
        pixabay: Boolean(process.env.PIXABAY_API_KEY?.trim()),
        pexels: Boolean(process.env.PEXELS_API_KEY?.trim()),
      },
    });
  });

  app.post('/api/copilot', async (req, res) => {
    try {
      const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
      const language = typeof req.body?.language === 'string' ? req.body.language : 'id';
      const parsedImage = parseDataUrl(req.body?.imageDataUrl);

      if ((!prompt || prompt.length < 2) && !parsedImage) {
        return res.status(400).json({ error: 'Masukkan pertanyaan atau lampirkan foto kamera terlebih dahulu.' });
      }
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({
          error: 'Kunci API Gemini belum tersedia di lingkungan server. Periksa panel Settings > Secrets.',
        });
      }

      const langHint = LANG_SYSTEM_HINT[language] || LANG_SYSTEM_HINT.id;
      const systemInstruction = [
        'Anda adalah GENVAR AI Co-Pilot, robot asisten pintar resmi di aplikasi super-app GENVAR WORD dari PT GENVAR WORD.',
        'Bantu kreator membuat ide konten viral, caption otomatis yang menarik, analisa foto kamera langsung, rekomendasi tren harian Nusantara, dan strategi jualan Toko UMKM.',
        'DILARANG menggunakan emoji teks biasa dalam jawaban. Gunakan poin ringkas yang rapi dan siap langsung dipakai.',
        langHint,
      ].join(' ');

      const inputPayload = parsedImage
        ? [
            {
              type: 'image' as const,
              mime_type: parsedImage.mimeType,
              data: parsedImage.data,
            },
            {
              type: 'text' as const,
              text: prompt || 'Analisa foto ini dan buatkan saran caption menarik untuk postingan GENVAR WORD.',
            },
          ]
        : prompt;

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: inputPayload,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const replyText = interaction.output_text?.trim();
      if (!replyText) {
        return res.status(502).json({ error: 'Respons asisten kosong. Silakan coba ulangi pertanyaan Anda.' });
      }

      return res.json({ reply: replyText });
    } catch (err: unknown) {
      return handleGeminiError('/api/copilot', err, res);
    }
  });

  app.post('/api/ai/vision', async (req, res) => {
    try {
      const parsedImage = parseDataUrl(req.body?.imageDataUrl);
      const mode = typeof req.body?.mode === 'string' ? req.body.mode : 'caption';
      const language = typeof req.body?.language === 'string' ? req.body.language : 'id';
      const userPrompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';

      if (!parsedImage) {
        return res.status(400).json({ error: 'Gambar kamera tidak valid atau kosong.' });
      }
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({
          error: 'Kunci API Gemini belum tersedia di server. Periksa panel Settings > Secrets.',
        });
      }

      const langHint = LANG_SYSTEM_HINT[language] || LANG_SYSTEM_HINT.id;

      if (mode === 'shop_search') {
        const interaction = await ai.interactions.create({
          model: 'gemini-helium',
          input: [
            {
              type: 'image',
              mime_type: parsedImage.mimeType,
              data: parsedImage.data,
            },
            {
              type: 'text',
              text: userPrompt || 'Identifikasi objek atau produk utama pada foto ini untuk pencarian toko online. Kembalikan 1-3 kata kunci pencarian pendek saja dalam field query, dan penjelasan singkat di description.',
            },
          ],
          system_instruction: `Anda adalah AI Pencarian Visual Toko GENVARMART. Fokus mengenali jenis produk nyata di foto. DILARANG pakai emoji. ${langHint}`,
          generation_config: { thinking_level: 'low' },
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                query: { type: 'string', description: '1-3 kata kunci nama produk untuk kolom pencarian toko' },
                description: { type: 'string', description: 'Ringkasan 1 kalimat tentang produk yang terlihat' },
              },
              required: ['query', 'description'],
            },
          },
          store: false,
        });
        const raw = interaction.output_text?.trim() || '{}';
        const parsed = JSON.parse(raw) as { query?: string; description?: string };
        return res.json({
          mode,
          query: (parsed.query || '').trim(),
          reply: (parsed.description || parsed.query || '').trim(),
        });
      }

      if (mode === 'caption') {
        const interaction = await ai.interactions.create({
          model: 'gemini-helium',
          input: [
            {
              type: 'image',
              mime_type: parsedImage.mimeType,
              data: parsedImage.data,
            },
            {
              type: 'text',
              text: userPrompt || 'Buatkan 1 caption media sosial yang menarik, singkat, dan 4 tagar relevan berdasarkan foto kamera ini.',
            },
          ],
          system_instruction: `Anda adalah AI Kreator GENVAR WORD. Buat caption profesional & natural tanpa emoji teks. ${langHint}`,
          generation_config: { thinking_level: 'low' },
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                caption: { type: 'string', description: '1 kalimat atau paragraf pendek caption tanpa emoji' },
                hashtags: { type: 'string', description: '3-5 tagar dipisah spasi diawali tanda #' },
              },
              required: ['caption', 'hashtags'],
            },
          },
          store: false,
        });
        const raw = interaction.output_text?.trim() || '{}';
        const parsed = JSON.parse(raw) as { caption?: string; hashtags?: string };
        return res.json({
          mode,
          caption: (parsed.caption || '').trim(),
          hashtags: (parsed.hashtags || '#genvarword #kreatornusantara').trim(),
          reply: (parsed.caption || '').trim(),
        });
      }

      const modePrompts: Record<string, string> = {
        profile_bio: 'Analisa foto profil ini dan berikan 1 saran kalimat bio singkat yang profesional dan berkarisma.',
        chat_reply: 'Deskripsikan foto ini secara singkat dalam 1 kalimat ramah yang siap dikirim bersama foto di obrolan.',
        story: 'Buatkan 1 kalimat pendek yang keren untuk teks Story dari foto kamera ini.',
      };

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: [
          {
            type: 'image',
            mime_type: parsedImage.mimeType,
            data: parsedImage.data,
          },
          {
            type: 'text',
            text: userPrompt || modePrompts[mode] || 'Analisa foto kamera ini secara ringkas.',
          },
        ],
        system_instruction: `Anda adalah asisten visual pintar GENVAR WORD. Jawaban singkat, jelas, tanpa emoji teks. ${langHint}`,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const replyText = interaction.output_text?.trim();
      if (!replyText) {
        return res.status(502).json({ error: 'Respons AI kosong. Silakan coba lagi.' });
      }
      return res.json({ mode, reply: replyText });
    } catch (err: unknown) {
      return handleGeminiError('/api/ai/vision', err, res);
    }
  });

  const httpServer = http.createServer(app);
  attachInboxRealtime(app, httpServer);
  attachAccountRoutes(app);
  attachGameWorldRoutes(app);
  attachCinemaRoutes(app);

  const servePublicMeta = (filename: string, contentType: string, cacheControl: string) => {
    return (_req: express.Request, res: express.Response, next: express.NextFunction) => {
      const candidate = isProduction
        ? path.resolve(__dirname, 'dist', filename)
        : path.resolve(__dirname, 'public', filename);
      if (fs.existsSync(candidate)) {
        res.setHeader('Content-Type', contentType);
        res.setHeader('Cache-Control', cacheControl);
        return res.sendFile(candidate);
      }
      return next();
    };
  };

  app.get('/sw.js', servePublicMeta('sw.js', 'application/javascript; charset=utf-8', 'no-cache, no-store, must-revalidate'));
  app.get('/manifest.json', servePublicMeta('manifest.json', 'application/manifest+json; charset=utf-8', 'public, max-age=300'));

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`GENVAR WORD server listening on http://localhost:${PORT} (WebSocket /ws/chat ready)`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
