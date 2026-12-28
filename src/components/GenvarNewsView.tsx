import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Bookmark,
  CheckCircle2,
  ChevronRight,
  Clock,
  Copy,
  FileEdit,
  Filter,
  Globe,
  Languages,
  MapPin,
  Mic,
  Moon,
  Newspaper,
  Play,
  Radio,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  Sun,
  Video,
  X,
} from 'lucide-react';
import {
  INITIAL_NEWS_ARTICLES,
  NEWS_17_REGIONS,
  NEWS_30_CATEGORIES,
  NEWSROOM_9_ROLES,
  type NewsArticle,
} from '../data/genvarNewsData';
import { soundEngine } from '../utils/soundEngine';

interface GenvarNewsViewProps {
  selectedCity: string;
  onOpenAiCopilot: () => void;
  onOpenToast: (msg: string) => void;
}

const BOOKMARKS_KEY = 'gw_news_bookmarks_v1';
const HISTORY_KEY = 'gw_news_history_v1';

const SUB_TABS = ['Mode AI', 'Semua', 'Berita', 'Video', 'Teknologi', 'Ekonomi', 'Olahraga', 'Global'] as const;

function loadStringArray(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const GenvarNewsView: React.FC<GenvarNewsViewProps> = ({
  selectedCity,
  onOpenToast,
}) => {
  const [articles, setArticles] = useState<NewsArticle[]>(INITIAL_NEWS_ARTICLES);
  const [subTab, setSubTab] = useState<(typeof SUB_TABS)[number]>('Berita');
  const [regionId, setRegionId] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua Kategori');
  const [categoryDrawerOpen, setCategoryDrawerOpen] = useState(false);
  const [sortMode, setSortMode] = useState<'Terbaru' | 'Terpopuler' | 'Relevansi'>('Terbaru');
  const [formatFilter, setFormatFilter] = useState<'Semua' | 'artikel' | 'video'>('Semua');
  const [query, setQuery] = useState('');
  const [voiceActive, setVoiceActive] = useState(false);

  // Reader, Video Player, AI Assistant & Newsroom
  const [activeArticle, setActiveArticle] = useState<NewsArticle | null>(null);
  const [readerDark, setReaderDark] = useState(false);
  const [fontScale, setFontScale] = useState<'sm' | 'md' | 'lg'>('md');
  const [readerComments, setReaderComments] = useState<Record<string, { author: string; text: string }[]>>({});
  const [commentInput, setCommentInput] = useState('');

  // Video News Player state
  const [videoArticle, setVideoArticle] = useState<NewsArticle | null>(null);
  const [videoSpeed, setVideoSpeed] = useState<number>(1);
  const [videoSubtitles, setVideoSubtitles] = useState(true);
  const [videoPip, setVideoPip] = useState(false);

  // AI News Assistant panel (local-data helper)
  const [aiPanelOpen, setAiPanelOpen] = useState(false);
  const [aiTab, setAiTab] = useState<'ringkasan' | 'glosarium' | 'kronologi' | 'fakta-opini' | 'terjemah'>('ringkasan');

  // Redaksi Digital (9 Peran) Drawer
  const [newsroomOpen, setNewsroomOpen] = useState(false);
  const [activeRole, setActiveRole] = useState<(typeof NEWSROOM_9_ROLES)[number]>('Pemimpin Redaksi');
  const [draftTitle, setDraftTitle] = useState('');
  const [draftCategory, setDraftCategory] = useState<string>('Berita utama');
  const [draftRegion, setDraftRegion] = useState<string>('ID');
  const [draftBody, setDraftBody] = useState('');
  const [draftBreaking, setDraftBreaking] = useState(false);

  // Personalization: Bookmarks & History
  const [bookmarks, setBookmarks] = useState<string[]>(() => loadStringArray(BOOKMARKS_KEY));
  const [readHistory, setReadHistory] = useState<string[]>(() => loadStringArray(HISTORY_KEY));
  const [savedViewOpen, setSavedViewOpen] = useState<'bookmarks' | 'history' | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
    } catch {
      // ignore quota
    }
  }, [bookmarks]);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(readHistory));
    } catch {
      // ignore quota
    }
  }, [readHistory]);

  const toggleBookmark = (id: string) => {
    soundEngine.playClick();
    const exists = bookmarks.includes(id);
    setBookmarks((prev) => (exists ? prev.filter((x) => x !== id) : [id, ...prev]));
    onOpenToast(exists ? 'Artikel dihapus dari Tersimpan.' : 'Artikel disimpan ke Bookmark!');
  };

  const openArticleReader = (art: NewsArticle) => {
    soundEngine.playClick();
    setActiveArticle(art);
    setReadHistory((prev) => [art.id, ...prev.filter((x) => x !== art.id)].slice(0, 20));
  };

  const breakingArticle = useMemo(
    () => articles.find((a) => a.isBreaking && a.verificationStatus === 'Terverifikasi'),
    [articles]
  );

  const headlineVideos = useMemo(
    () => articles.filter((a) => a.isHeadline || a.format === 'video').slice(0, 5),
    [articles]
  );

  const filteredArticles = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = articles.filter((a) => {
      if (regionId !== 'all' && a.regionId !== regionId) return false;
      if (formatFilter !== 'Semua' && a.format !== formatFilter) return false;
      if (selectedCategory !== 'Semua Kategori' && !a.categories.includes(selectedCategory)) {
        return false;
      }
      if (subTab === 'Video' && a.format !== 'video') return false;
      if (subTab === 'Teknologi' && !a.categories.some((c) => /teknologi|ai/i.test(c))) return false;
      if (subTab === 'Ekonomi' && !a.categories.some((c) => /ekonomi|umkm/i.test(c))) return false;
      if (subTab === 'Olahraga' && !a.categories.includes('Olahraga')) return false;
      if (subTab === 'Global' && !a.categories.includes('Internasional')) return false;
      if (q) {
        return (
          a.title.toLowerCase().includes(q) ||
          a.source.toLowerCase().includes(q) ||
          a.regionLabel.toLowerCase().includes(q) ||
          a.categories.some((c) => c.toLowerCase().includes(q)) ||
          a.lead.toLowerCase().includes(q)
        );
      }
      return true;
    });

    if (sortMode === 'Terpopuler') return [...base].sort((a, b) => b.views - a.views);
    if (sortMode === 'Terbaru') return [...base].sort((a, b) => b.timestampMs - a.timestampMs);
    return base;
  }, [articles, regionId, formatFilter, selectedCategory, subTab, query, sortMode]);

  const handlePublishNewsroomDraft = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = draftTitle.trim();
    const cleanBody = draftBody.trim();
    if (!cleanTitle || !cleanBody) {
      onOpenToast('Mohon isi judul dan isi berita terlebih dahulu.');
      return;
    }
    const region = NEWS_17_REGIONS.find((r) => r.id === draftRegion) || NEWS_17_REGIONS[1];
    const verified =
      activeRole === 'Pemimpin Redaksi' ||
      activeRole === 'Editor' ||
      activeRole === 'Pemeriksa Fakta' ||
      activeRole === 'Super Admin';

    const newArticle: NewsArticle = {
      id: `art-red-${Date.now()}`,
      title: cleanTitle,
      subheadline: `Diterbitkan melalui Sistem Redaksi Digital oleh ${activeRole}.`,
      regionId: region.id,
      regionLabel: region.label,
      flag: region.flag,
      source: `Redaksi GENVAR (${activeRole})`,
      reporter: activeRole,
      categories: [draftCategory, 'Berita utama'],
      format: 'artikel',
      publishedAt: 'Baru saja',
      updatedAt: 'Baru diterbitkan',
      timestampMs: Date.now(),
      views: 1,
      location: selectedCity,
      isHeadline: true,
      isBreaking: draftBreaking && verified,
      isSimulation: true,
      verificationStatus: verified ? 'Terverifikasi' : 'Menunggu Cek Fakta',
      lead: cleanBody.slice(0, 160),
      body: cleanBody.split('\n').filter(Boolean),
      context: `Ditulis pada sesi Redaksi Digital dengan peran ${activeRole}.`,
      facts: [
        verified
          ? `Status: Disetujui & diverifikasi oleh ${activeRole}.`
          : 'Status: Menunggu verifikasi Pemeriksa Fakta / Editor.',
      ],
      opinionNote: 'Bagian opini dipisahkan otomatis dari fakta terverifikasi.',
      quote: { text: 'Akurasi dan transparansi sumber adalah prioritas redaksi.', speaker: activeRole },
      timeline: ['Draf dibuat di Sistem Redaksi Digital', verified ? 'Disetujui & Tayang' : 'Masuk antrean cek fakta'],
      glossary: [{ term: activeRole, meaning: 'Peran dalam alur kerja 9 peran Redaksi Digital GENVAR.' }],
      englishSummary: cleanTitle,
      gradient: ['#047857', '#065f46'],
    };

    setArticles((prev) => [newArticle, ...prev]);
    setDraftTitle('');
    setDraftBody('');
    setDraftBreaking(false);
    setNewsroomOpen(false);
    soundEngine.playCoinChime();
    onOpenToast(
      verified
        ? 'Artikel diverifikasi & tayang di Berita Utama!'
        : 'Draf tersimpan — menunggu persetujuan Pemeriksa Fakta.'
    );
  };

  const aiFocusArticle = activeArticle || filteredArticles[0] || articles[0];

  const bodySizeClass =
    fontScale === 'sm' ? 'text-xs leading-relaxed' : fontScale === 'lg' ? 'text-base leading-loose' : 'text-sm leading-relaxed';

  return (
    <div className="min-h-screen bg-white text-slate-900 pb-28">
      <div className="mx-auto max-w-4xl px-3 sm:px-6 pt-3 space-y-4">
        {/* ── 1. Clean White & Emerald Header ── */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#047857] to-[#10b981] text-white shadow-sm">
              <Newspaper className="h-4 w-4" />
            </span>
            <div>
              <h1 className="font-display text-base sm:text-lg font-black tracking-tight text-slate-900">
                <span className="text-[#047857]">GENVAR</span> Berita Dunia
              </h1>
              <p className="text-[10px] font-semibold text-[#059669]">
                17 Wilayah · 30 Kategori · Redaksi Digital 9 Peran
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSavedViewOpen('bookmarks')}
              aria-label="Artikel tersimpan"
              className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-bold text-[#047857] hover:bg-emerald-100"
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Tersimpan ({bookmarks.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setNewsroomOpen(true);
              }}
              className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#047857] to-[#10b981] px-3 py-1.5 text-[11px] font-extrabold text-white shadow-xs hover:brightness-110"
            >
              <FileEdit className="h-3.5 w-3.5" />
              <span>Redaksi</span>
            </button>
          </div>
        </div>

        {/* Verified Breaking News Banner */}
        {breakingArticle && (
          <button
            type="button"
            onClick={() => openArticleReader(breakingArticle)}
            className="flex w-full items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/80 px-3 py-2 text-left hover:bg-emerald-100/70 transition"
          >
            <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#059669] px-2 py-0.5 text-[9px] font-black text-white">
              <Radio className="h-2.5 w-2.5 animate-pulse" /> BREAKING
            </span>
            <p className="flex-1 truncate text-xs font-bold text-[#047857]">
              {breakingArticle.title}
            </p>
            <ChevronRight className="h-4 w-4 shrink-0 text-[#059669]" />
          </button>
        )}

        {/* Search Input (Text + Voice) */}
        <div className="flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-4 py-2.5 shadow-sm focus-within:border-[#059669]">
          <Search className="h-4 w-4 text-slate-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari berita Indonesia, dunia, topik, atau sumber..."
            className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm focus:outline-none"
          />
          {query && (
            <button type="button" onClick={() => setQuery('')} aria-label="Hapus pencarian">
              <X className="h-4 w-4 text-slate-400" />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setVoiceActive((v) => !v);
              onOpenToast(voiceActive ? 'Pencarian suara dihentikan.' : 'Mendengarkan kata kunci berita...');
            }}
            aria-label="Cari berita dengan suara"
            className={`rounded-full p-1 transition ${voiceActive ? 'bg-[#059669] text-white' : 'text-[#059669] hover:bg-emerald-50'}`}
          >
            <Mic className="h-4 w-4" />
          </button>
        </div>

        {/* 17 Regions / Countries Chips */}
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-0.5">
          {NEWS_17_REGIONS.map((reg) => {
            const active = regionId === reg.id;
            return (
              <button
                key={reg.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setRegionId(reg.id);
                }}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                  active
                    ? 'bg-[#059669] text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-[#047857]'
                }`}
              >
                <span>{reg.flag}</span>
                <span>{reg.label}</span>
              </button>
            );
          })}
        </div>

        {/* Sub-Tabs: Mode AI | Semua | Berita | Video | Teknologi | Ekonomi | Olahraga | Global */}
        <div className="flex items-center gap-4 overflow-x-auto border-b border-slate-100 scrollbar-hide">
          {SUB_TABS.map((t) => {
            const active = subTab === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  if (t === 'Mode AI') {
                    setAiPanelOpen(true);
                    return;
                  }
                  setSubTab(t);
                }}
                className={`relative shrink-0 whitespace-nowrap pb-2.5 text-xs font-extrabold transition ${
                  active ? 'text-[#047857]' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <span className="inline-flex items-center gap-1">
                  {t === 'Mode AI' && <Sparkles className="h-3.5 w-3.5 text-[#059669]" />}
                  <span>{t}</span>
                </span>
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-[3px] rounded-full bg-[#059669]" />
                )}
              </button>
            );
          })}
        </div>

        {/* Multi-Filter Controls: 30 Kategori, Format, Urutan */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCategoryDrawerOpen(true)}
              className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 font-extrabold text-[#047857]"
            >
              <Filter className="h-3 w-3" />
              <span>{selectedCategory === 'Semua Kategori' ? '30 Kategori' : selectedCategory}</span>
            </button>
            {(['Semua', 'artikel', 'video'] as const).map((fm) => (
              <button
                key={fm}
                type="button"
                onClick={() => setFormatFilter(fm)}
                className={`rounded-full px-2.5 py-1 font-bold ${
                  formatFilter === fm ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {fm === 'Semua' ? 'Semua Format' : fm === 'artikel' ? 'Artikel' : 'Video'}
              </button>
            ))}
          </div>
          <select
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as 'Terbaru' | 'Terpopuler' | 'Relevansi')}
            className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 focus:border-[#059669] focus:outline-none"
          >
            <option value="Terbaru">Urut: Terbaru</option>
            <option value="Terpopuler">Urut: Terpopuler</option>
            <option value="Relevansi">Urut: Relevansi</option>
          </select>
        </div>

        {/* ── 2. Carousel Berita Utama Video ── */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-black text-slate-950">Berita utama (Video)</h2>
            <span className="inline-flex items-center gap-0.5 text-xs font-bold text-[#059669]">
              <span>Indonesia &amp; Global</span>
              <ChevronRight className="h-4 w-4" />
            </span>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-hide">
            {headlineVideos.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setVideoArticle(item);
                }}
                className="w-60 shrink-0 overflow-hidden rounded-2xl border border-emerald-100 bg-white text-left shadow-xs hover:border-[#059669] hover:shadow-md transition"
              >
                <div
                  className="relative aspect-video p-2.5 flex items-end justify-between"
                  style={{ background: `linear-gradient(145deg, ${item.gradient[0]}, ${item.gradient[1]})` }}
                >
                  <span className="inline-flex items-center gap-1 rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-bold text-white">
                    <Play className="h-2.5 w-2.5 fill-white" />
                    <span>{item.duration || '08:00'}</span>
                  </span>
                  <span className="rounded-full bg-white/90 px-1.5 py-0.5 text-xs shadow">
                    {item.flag}
                  </span>
                </div>
                <div className="p-2.5 space-y-1">
                  <p className="line-clamp-2 text-xs font-extrabold text-slate-900 leading-snug">
                    {item.title}
                  </p>
                  <p className="text-[10px] text-slate-500 truncate">
                    {item.source} · {item.publishedAt}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* ── 3. Daftar Artikel Redaksi Terstruktur ── */}
        <section className="divide-y divide-slate-100 border-t border-slate-100">
          {filteredArticles.map((news) => {
            const isSaved = bookmarks.includes(news.id);
            return (
              <article
                key={news.id}
                className="flex w-full items-start justify-between gap-3 py-3.5 px-1 hover:bg-emerald-50/40 rounded-xl transition"
              >
                <button
                  type="button"
                  onClick={() => openArticleReader(news)}
                  className="min-w-0 flex-1 text-left space-y-1"
                >
                  <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold text-slate-600">
                    <span>{news.flag}</span>
                    <span className="text-[#047857]">{news.source}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[9px] font-black ${
                        news.verificationStatus === 'Terverifikasi'
                          ? 'bg-emerald-100 text-[#047857]'
                          : news.verificationStatus === 'Opini'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {news.verificationStatus}
                    </span>
                    {news.isSimulation && (
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold text-slate-500">
                        Simulasi
                      </span>
                    )}
                  </div>
                  <h3 className="line-clamp-2 text-sm font-black text-slate-950 leading-snug">
                    {news.title}
                  </h3>
                  <p className="line-clamp-1 text-[11px] text-slate-500">{news.subheadline}</p>
                  <p className="text-[10px] text-slate-400">
                    {news.publishedAt} · {news.views.toLocaleString('id-ID')} dibaca · {news.categories[1] || news.categories[0]}
                  </p>
                </button>

                <div className="flex flex-col items-end gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => (news.format === 'video' ? setVideoArticle(news) : openArticleReader(news))}
                    className="relative flex h-20 w-24 items-center justify-center rounded-xl text-white/95 shadow-xs overflow-hidden"
                    style={{ background: `linear-gradient(135deg, ${news.gradient[0]}, ${news.gradient[1]})` }}
                  >
                    {news.format === 'video' ? <Video className="h-6 w-6" /> : <Newspaper className="h-6 w-6" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleBookmark(news.id)}
                    aria-label="Simpan berita"
                    className={`inline-flex items-center gap-0.5 text-[10px] font-bold ${
                      isSaved ? 'text-[#059669]' : 'text-slate-400 hover:text-[#059669]'
                    }`}
                  >
                    <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-[#059669]' : ''}`} />
                    <span>{isSaved ? 'Tersimpan' : 'Simpan'}</span>
                  </button>
                </div>
              </article>
            );
          })}

          {filteredArticles.length === 0 && (
            <div className="py-12 text-center text-xs text-slate-500 space-y-2">
              <p>Belum ada artikel untuk kombinasi filter tersebut.</p>
              <button
                type="button"
                onClick={() => {
                  setRegionId('all');
                  setSelectedCategory('Semua Kategori');
                  setFormatFilter('Semua');
                  setQuery('');
                  setSubTab('Semua');
                }}
                className="rounded-full bg-[#059669] px-4 py-1.5 text-xs font-extrabold text-white"
              >
                Reset Filter
              </button>
            </div>
          )}
        </section>

        {/* Transparency & Portal Banner */}
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#047857]">
            <ShieldCheck className="h-4 w-4" />
            <span>Standar Redaksi, Transparansi &amp; Verifikasi Fakta</span>
          </div>
          <p className="text-[11px] text-slate-600 leading-relaxed">
            Seluruh contoh artikel bawaan ditandai sebagai <strong>Materi Simulasi</strong> untuk menjaga kejujuran informasi. Berita nyata terhubung melalui alur verifikasi 9 peran Redaksi Digital, pemisahan fakta-opini, serta dukungan koreksi terbuka.
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-1 text-[10px] font-bold text-[#047857]">
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 border border-emerald-200">
              <Globe className="h-3 w-3" /> berita.genvarword.id
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 border border-emerald-200">
              <Bell className="h-3 w-3" /> Breaking News Terverifikasi
            </span>
          </div>
        </div>

        {/* Automatic Local News */}
        <section className="space-y-2 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-[#059669]" />
            <h3 className="font-display text-sm font-black text-slate-950">Berita sekitar Anda — {selectedCity}</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="rounded-2xl bg-gradient-to-br from-[#047857] to-[#022c22] p-3.5 text-white space-y-1">
              <span className="text-[10px] font-bold text-emerald-200">Lokal · Simulasi</span>
              <p className="text-xs font-extrabold leading-snug">
                Agenda Komunitas &amp; UMKM {selectedCity} Pekan Ini
              </p>
            </div>
            <div className="rounded-2xl bg-gradient-to-br from-[#065f46] to-[#0f172a] p-3.5 text-white space-y-1">
              <span className="text-[10px] font-bold text-emerald-300">Warga · Simulasi</span>
              <p className="text-xs font-extrabold leading-snug">
                Rangkuman Informasi Pelayanan Publik {selectedCity}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* ── 30 Categories Drawer ── */}
      {categoryDrawerOpen && (
        <div className="fixed inset-0 z-[72] flex items-end justify-center bg-black/50">
          <div className="flex max-h-[76dvh] w-full max-w-lg flex-col rounded-t-3xl bg-white p-5 text-slate-900 shadow-2xl">
            <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-sm font-black">30 Kategori Berita Lengkap</h3>
              <button type="button" onClick={() => setCategoryDrawerOpen(false)}>
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('Semua Kategori');
                  setCategoryDrawerOpen(false);
                }}
                className={`rounded-xl px-3 py-2 text-left text-xs font-extrabold ${
                  selectedCategory === 'Semua Kategori'
                    ? 'bg-[#059669] text-white'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                Semua Kategori
              </button>
              {NEWS_30_CATEGORIES.map((cat, idx) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSelectedCategory(cat);
                    setCategoryDrawerOpen(false);
                  }}
                  className={`rounded-xl px-3 py-2 text-left text-xs font-bold transition ${
                    selectedCategory === cat
                      ? 'bg-[#059669] text-white'
                      : 'bg-slate-50 border border-slate-100 text-slate-800 hover:border-emerald-300'
                  }`}
                >
                  <span className="opacity-60 mr-1">{idx + 1}.</span>
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Professional Article Reader Modal ── */}
      {activeArticle && (
        <div
          className={`fixed inset-0 z-[74] flex flex-col overflow-hidden ${
            readerDark ? 'bg-[#06140f] text-slate-100' : 'bg-white text-slate-900'
          }`}
          role="dialog"
          aria-modal="true"
        >
          <header
            className={`flex items-center justify-between gap-2 border-b px-3 py-2.5 shrink-0 ${
              readerDark ? 'border-white/10 bg-[#04100c]' : 'border-slate-100 bg-white'
            }`}
          >
            <button
              type="button"
              onClick={() => setActiveArticle(null)}
              aria-label="Tutup artikel"
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-emerald-500/15"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-1.5">
              {(['sm', 'md', 'lg'] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setFontScale(sz)}
                  className={`rounded-lg px-2 py-1 text-[11px] font-black ${
                    fontScale === sz ? 'bg-[#059669] text-white' : 'bg-slate-200/60 text-slate-700'
                  }`}
                >
                  {sz === 'sm' ? 'A-' : sz === 'md' ? 'A' : 'A+'}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setReaderDark((v) => !v)}
                aria-label="Mode gelap atau terang"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/15 text-[#059669]"
              >
                {readerDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => setAiPanelOpen(true)}
                className="inline-flex items-center gap-1 rounded-full bg-[#059669] px-2.5 py-1 text-[11px] font-extrabold text-white"
              >
                <Sparkles className="h-3 w-3" /> Ringkas AI
              </button>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto px-4 py-5 max-w-2xl mx-auto w-full space-y-5 pb-20">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
              <span className="rounded-full bg-[#059669] px-2.5 py-0.5 text-white">
                {activeArticle.categories[0]}
              </span>
              <span className="text-[#059669]">
                {activeArticle.flag} {activeArticle.source}
              </span>
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[#047857]">
                {activeArticle.verificationStatus}
              </span>
              {activeArticle.isSimulation && (
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-amber-800">
                  Materi Simulasi
                </span>
              )}
            </div>

            <div className="space-y-2">
              <h2 className="text-xl sm:text-2xl font-black leading-snug">{activeArticle.title}</h2>
              <p className="text-sm font-medium opacity-75">{activeArticle.subheadline}</p>
              <p className="flex items-center gap-2 text-[11px] opacity-60">
                <Clock className="h-3.5 w-3.5" />
                <span>
                  {activeArticle.reporter} · {activeArticle.location} · {activeArticle.updatedAt}
                </span>
              </p>
            </div>

            <div
              className="aspect-video w-full rounded-2xl p-4 flex items-end text-white shadow-md"
              style={{
                background: `linear-gradient(135deg, ${activeArticle.gradient[0]}, ${activeArticle.gradient[1]})`,
              }}
            >
              <p className="text-[11px] font-semibold bg-black/50 rounded-lg px-2.5 py-1">
                Ilustrasi visual · {activeArticle.source}
              </p>
            </div>

            {/* Lead & Body */}
            <p className={`${bodySizeClass} font-bold`}>{activeArticle.lead}</p>
            <div className="space-y-3">
              {activeArticle.body.map((para, i) => (
                <p key={i} className={`${bodySizeClass} opacity-90`}>
                  {para}
                </p>
              ))}
            </div>

            {/* Verified Quote */}
            <blockquote className="rounded-2xl border-l-4 border-[#059669] bg-emerald-500/10 p-4 space-y-1">
              <p className="text-sm italic font-semibold">&ldquo;{activeArticle.quote.text}&rdquo;</p>
              <footer className="text-[11px] font-bold text-[#059669]">— {activeArticle.quote.speaker}</footer>
            </blockquote>

            {/* Strict Fact vs Opinion Separation Box */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-500/10 p-3.5 space-y-1.5">
                <p className="inline-flex items-center gap-1 text-xs font-black text-[#047857]">
                  <CheckCircle2 className="h-4 w-4" /> Fakta &amp; Status Verifikasi
                </p>
                <ul className="space-y-1 text-xs opacity-90">
                  {activeArticle.facts.map((f, i) => (
                    <li key={i}>• {f}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-amber-200 bg-amber-500/10 p-3.5 space-y-1.5">
                <p className="text-xs font-black text-amber-700">Catatan Opini / Konteks</p>
                <p className="text-xs opacity-90">{activeArticle.opinionNote}</p>
              </div>
            </div>

            {/* Share / Copy / Bookmark row */}
            <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-200/50">
              <button
                type="button"
                onClick={() => toggleBookmark(activeArticle.id)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#059669] px-4 py-2 text-xs font-extrabold text-white"
              >
                <Bookmark className="h-3.5 w-3.5" />
                <span>{bookmarks.includes(activeArticle.id) ? 'Tersimpan' : 'Simpan'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard?.writeText(activeArticle.title);
                  onOpenToast('Judul & tautan simulasi disalin!');
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 px-4 py-2 text-xs font-bold text-[#047857]"
              >
                <Copy className="h-3.5 w-3.5" /> Salin Tautan
              </button>
              <button
                type="button"
                onClick={() => onOpenToast('Artikel siap dibagikan ke Beranda & Komunitas!')}
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 px-4 py-2 text-xs font-bold text-[#047857]"
              >
                <Share2 className="h-3.5 w-3.5" /> Bagikan
              </button>
            </div>

            {/* Moderated Comments */}
            <section className="space-y-2.5 pt-3 border-t border-slate-200/50">
              <h4 className="text-xs font-black uppercase tracking-wider text-[#059669]">
                Komentar Pembaca (Termoderasi)
              </h4>
              <div className="space-y-2">
                {(readerComments[activeArticle.id] || []).map((c, i) => (
                  <div key={i} className="rounded-xl bg-emerald-500/10 px-3 py-2 text-xs">
                    <span className="font-extrabold text-[#059669]">{c.author}: </span>
                    <span>{c.text}</span>
                  </div>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const clean = commentInput.trim();
                  if (!clean) return;
                  setReaderComments((prev) => ({
                    ...prev,
                    [activeArticle.id]: [...(prev[activeArticle.id] || []), { author: 'Pembaca', text: clean }],
                  }));
                  setCommentInput('');
                  onOpenToast('Komentar terkirim melalui filter moderasi.');
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder="Tulis tanggapan yang sopan..."
                  className="flex-1 rounded-full border border-slate-300 bg-transparent px-3.5 py-2 text-xs focus:border-[#059669] focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-full bg-[#059669] px-4 py-2 text-xs font-extrabold text-white"
                >
                  Kirim
                </button>
              </form>
            </section>
          </div>
        </div>
      )}

      {/* ── GENVAR Video News Player Modal (Subtitle, Speed, PiP) ── */}
      {videoArticle && (
        <div className="fixed inset-0 z-[75] flex items-center justify-center bg-black/85 p-4" role="dialog" aria-modal="true">
          <div className={`w-full overflow-hidden rounded-3xl border border-emerald-400/40 bg-[#021710] text-white shadow-2xl ${videoPip ? 'max-w-xs' : 'max-w-2xl'}`}>
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
              <span className="truncate text-xs font-black text-emerald-300">
                {videoArticle.flag} GENVAR Video News
              </span>
              <button type="button" onClick={() => setVideoArticle(null)}>
                <X className="h-5 w-5 text-white/75" />
              </button>
            </div>
            <div
              className="relative flex aspect-video flex-col items-center justify-center p-5 text-center"
              style={{
                background: `linear-gradient(145deg, ${videoArticle.gradient[0]}, ${videoArticle.gradient[1]})`,
              }}
            >
              <Play className="h-12 w-12 fill-white/85 text-white" />
              <p className="mt-2 text-sm font-black line-clamp-2">{videoArticle.title}</p>
              {videoSubtitles && (
                <p className="mt-3 max-w-md rounded-lg bg-black/70 px-3 py-1 text-[11px] font-semibold">
                  {videoArticle.lead.slice(0, 95)}...
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-[11px]">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setVideoSubtitles((s) => !s)}
                  className={`rounded-full px-2.5 py-1 font-bold ${
                    videoSubtitles ? 'bg-[#059669] text-white' : 'bg-white/15'
                  }`}
                >
                  CC {videoSubtitles ? 'ON' : 'OFF'}
                </button>
                <button
                  type="button"
                  onClick={() => setVideoSpeed((sp) => (sp === 1 ? 1.25 : sp === 1.25 ? 1.5 : sp === 1.5 ? 2 : 1))}
                  className="rounded-full bg-white/15 px-2.5 py-1 font-bold"
                >
                  {videoSpeed}x
                </button>
                <button
                  type="button"
                  onClick={() => setVideoPip((p) => !p)}
                  className="rounded-full bg-white/15 px-2.5 py-1 font-bold"
                >
                  {videoPip ? 'Layar Penuh' : 'PiP'}
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  const art = videoArticle;
                  setVideoArticle(null);
                  openArticleReader(art);
                }}
                className="font-extrabold text-emerald-300 hover:underline"
              >
                Baca Artikel Lengkap →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Mode AI News Assistant Drawer (Local helper — zero external API) ── */}
      {aiPanelOpen && aiFocusArticle && (
        <div className="fixed inset-0 z-[76] flex items-end justify-center bg-black/50">
          <div className="flex max-h-[75dvh] w-full max-w-lg flex-col rounded-t-3xl bg-white p-5 text-slate-900 shadow-2xl">
            <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="inline-flex items-center gap-1.5 text-sm font-black text-[#047857]">
                <Sparkles className="h-4 w-4" /> AI News Assistant (Ringkasan Lokal)
              </span>
              <button type="button" onClick={() => setAiPanelOpen(false)}>
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-2 scrollbar-hide">
              {(
                [
                  ['ringkasan', 'Ringkasan'],
                  ['fakta-opini', 'Fakta vs Opini'],
                  ['glosarium', 'Istilah'],
                  ['kronologi', 'Kronologi'],
                  ['terjemah', 'Terjemahan EN'],
                ] as const
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setAiTab(k)}
                  className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-extrabold ${
                    aiTab === k ? 'bg-[#059669] text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto py-3 text-xs sm:text-sm space-y-2.5">
              <p className="text-[11px] font-bold text-[#059669] line-clamp-1">{aiFocusArticle.title}</p>
              {aiTab === 'ringkasan' && <p className="leading-relaxed text-slate-700">{aiFocusArticle.lead}</p>}
              {aiTab === 'fakta-opini' && (
                <div className="space-y-2">
                  <div className="rounded-xl bg-emerald-50 p-3 text-xs">
                    <p className="font-black text-[#047857] mb-1">Fakta:</p>
                    {aiFocusArticle.facts.map((f, i) => <p key={i}>• {f}</p>)}
                  </div>
                  <div className="rounded-xl bg-amber-50 p-3 text-xs">
                    <p className="font-black text-amber-800 mb-1">Opini / Analisis:</p>
                    <p>{aiFocusArticle.opinionNote}</p>
                  </div>
                </div>
              )}
              {aiTab === 'glosarium' &&
                aiFocusArticle.glossary.map((g, i) => (
                  <div key={i} className="rounded-xl bg-slate-50 p-3 text-xs">
                    <p className="font-black text-[#047857]">{g.term}</p>
                    <p className="text-slate-600">{g.meaning}</p>
                  </div>
                ))}
              {aiTab === 'kronologi' &&
                aiFocusArticle.timeline.map((t, i) => (
                  <div key={i} className="rounded-xl border-l-2 border-[#059669] bg-emerald-50/40 px-3 py-2 text-xs font-semibold">
                    {t}
                  </div>
                ))}
              {aiTab === 'terjemah' && (
                <div className="rounded-xl bg-slate-50 p-3 text-xs space-y-1">
                  <span className="inline-flex items-center gap-1 font-black text-[#047857]">
                    <Languages className="h-3.5 w-3.5" /> English Summary
                  </span>
                  <p className="text-slate-700 leading-relaxed">{aiFocusArticle.englishSummary}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Sistem Redaksi Digital (9 Peran) Drawer ── */}
      {newsroomOpen && (
        <div className="fixed inset-0 z-[76] flex items-center justify-center bg-black/60 p-4">
          <div className="flex max-h-[90dvh] w-full max-w-xl flex-col overflow-hidden rounded-3xl bg-white text-slate-900 shadow-2xl">
            <header className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
              <div>
                <h3 className="text-sm font-black">Sistem Redaksi Digital (9 Peran)</h3>
                <p className="text-[11px] text-[#059669] font-semibold">
                  Tulis draf, verifikasi fakta &amp; terbitkan ke Berita Utama
                </p>
              </div>
              <button type="button" onClick={() => setNewsroomOpen(false)}>
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </header>

            <form onSubmit={handlePublishNewsroomDraft} className="flex-1 overflow-y-auto p-5 space-y-3">
              <div className="space-y-1">
                <label className="text-[11px] font-extrabold text-slate-700">Peran Redaksi Aktif</label>
                <div className="flex flex-wrap gap-1.5">
                  {NEWSROOM_9_ROLES.map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setActiveRole(r)}
                      className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                        activeRole === r ? 'bg-[#059669] text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <input
                type="text"
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                placeholder="Judul berita / laporan redaksi..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs sm:text-sm font-bold focus:border-[#059669] focus:outline-none"
              />

              <div className="grid grid-cols-2 gap-2">
                <select
                  value={draftCategory}
                  onChange={(e) => setDraftCategory(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold"
                >
                  {NEWS_30_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <select
                  value={draftRegion}
                  onChange={(e) => setDraftRegion(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold"
                >
                  {NEWS_17_REGIONS.filter((r) => r.id !== 'all').map((r) => (
                    <option key={r.id} value={r.id}>{r.flag} {r.label}</option>
                  ))}
                </select>
              </div>

              <textarea
                value={draftBody}
                onChange={(e) => setDraftBody(e.target.value)}
                rows={4}
                placeholder="Tulis teras berita, fakta utama, dan kutipan narasumber..."
                className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs focus:border-[#059669] focus:outline-none"
              />

              <label className="flex items-center gap-2 text-xs font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={draftBreaking}
                  onChange={(e) => setDraftBreaking(e.target.checked)}
                  className="accent-[#059669]"
                />
                <span>Tandai sebagai Breaking News (aktif setelah verifikasi)</span>
              </label>

              <button
                type="submit"
                className="w-full rounded-full bg-gradient-to-r from-[#047857] to-[#10b981] py-3 text-xs sm:text-sm font-black text-white shadow-lg"
              >
                Terbitkan melalui Redaksi ({activeRole})
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── Bookmarks & Read History Drawer ── */}
      {savedViewOpen && (
        <div className="fixed inset-0 z-[76] flex items-end justify-center bg-black/50">
          <div className="flex max-h-[70dvh] w-full max-w-lg flex-col rounded-t-3xl bg-white p-5 text-slate-900 shadow-2xl">
            <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="flex gap-3 text-xs font-black">
                <button
                  type="button"
                  onClick={() => setSavedViewOpen('bookmarks')}
                  className={savedViewOpen === 'bookmarks' ? 'text-[#059669] border-b-2 border-[#059669] pb-1' : 'text-slate-400'}
                >
                  Tersimpan ({bookmarks.length})
                </button>
                <button
                  type="button"
                  onClick={() => setSavedViewOpen('history')}
                  className={savedViewOpen === 'history' ? 'text-[#059669] border-b-2 border-[#059669] pb-1' : 'text-slate-400'}
                >
                  Riwayat Baca ({readHistory.length})
                </button>
              </div>
              <button type="button" onClick={() => setSavedViewOpen(null)}>
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-2">
              {(savedViewOpen === 'bookmarks' ? bookmarks : readHistory)
                .map((id) => articles.find((a) => a.id === id))
                .filter((a): a is NewsArticle => Boolean(a))
                .map((art) => (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => {
                      setSavedViewOpen(null);
                      openArticleReader(art);
                    }}
                    className="w-full rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5 text-left hover:border-emerald-200"
                  >
                    <p className="text-xs font-extrabold text-slate-900 line-clamp-1">{art.title}</p>
                    <p className="text-[10px] text-[#059669]">{art.flag} {art.source}</p>
                  </button>
                ))}
              {(savedViewOpen === 'bookmarks' ? bookmarks : readHistory).length === 0 && (
                <p className="py-10 text-center text-xs text-slate-400">Belum ada artikel di daftar ini.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
