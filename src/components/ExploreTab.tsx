import React, { useMemo, useState } from 'react';
import {
  Archive,
  ArrowLeft,
  ChevronRight,
  Film,
  Gamepad2,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { EXTENDED_I18N } from '../utils/featureHelpers';
import {
  INITIAL_EXPLORER_CABINETS,
  WX_STORAGE_KEYS,
  buildSeedContentsForCabinet,
  buildSeedPollForCabinet,
  readJsonStorage,
  writeJsonStorage,
  type CabinetContentItem,
  type CabinetPoll,
  type CabinetReportItem,
  type CapabilityStatus,
  type ExplorerAuditLog,
  type ExplorerCabinet,
  type ExplorerRole,
} from '../data/worldExplorerData';
import type { AppLanguage, FeedPost } from '../types';
import { renderExplorerIcon } from './WorldExplorerIcons';
import { WorldExplorerCabinetView } from './WorldExplorerCabinetView';
import {
  CabinetContentComposerModal,
  CabinetFormModal,
  WorldExplorerAdminModal,
} from './WorldExplorerModals';
import { GenvarGameView } from './GenvarGameView';
import { GenvarCinemaView } from './cinema/GenvarCinemaView';

interface ExploreTabProps {
  posts: FeedPost[];
  language: AppLanguage;
  followedHandles?: string[];
  onToggleFollow?: (handle: string, name?: string) => void;
  onBackToHome?: () => void;
  onOpenToast: (msg: string) => void;
}

type GridFilter = 'semua' | 'publik' | 'draft' | 'arsip' | 'kustom';

export const ExploreTab: React.FC<ExploreTabProps> = ({
  posts,
  language,
  followedHandles = [],
  onToggleFollow,
  onBackToHome,
  onOpenToast,
}) => {
  const t = EXTENDED_I18N[language];

  // Persistent World Explorer state (strictly isolated under gw_wx_* keys)
  const [customCabinets, setCustomCabinets] = useState<ExplorerCabinet[]>(() =>
    readJsonStorage<ExplorerCabinet[]>(WX_STORAGE_KEYS.customCabinets, [])
  );
  const [cabinetOverrides, setCabinetOverrides] = useState<Record<string, Partial<ExplorerCabinet>>>(() =>
    readJsonStorage<Record<string, Partial<ExplorerCabinet>>>(WX_STORAGE_KEYS.overrides, {})
  );
  const [userContentsByCab, setUserContentsByCab] = useState<Record<string, CabinetContentItem[]>>(() =>
    readJsonStorage<Record<string, CabinetContentItem[]>>(WX_STORAGE_KEYS.contents, {})
  );
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    readJsonStorage<string[]>(WX_STORAGE_KEYS.saved, [])
  );
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [searchHistory, setSearchHistory] = useState<string[]>(() =>
    readJsonStorage<string[]>(WX_STORAGE_KEYS.searchHistory, [])
  );
  const [pollsByCab, setPollsByCab] = useState<Record<string, CabinetPoll>>(() =>
    readJsonStorage<Record<string, CabinetPoll>>(WX_STORAGE_KEYS.polls, {})
  );
  const [reports, setReports] = useState<CabinetReportItem[]>(() =>
    readJsonStorage<CabinetReportItem[]>(WX_STORAGE_KEYS.reports, [])
  );
  const [auditLogs, setAuditLogs] = useState<ExplorerAuditLog[]>(() =>
    readJsonStorage<ExplorerAuditLog[]>(WX_STORAGE_KEYS.audit, [])
  );
  const [capOverrides, setCapOverrides] = useState<Record<string, CapabilityStatus>>(() =>
    readJsonStorage<Record<string, CapabilityStatus>>(WX_STORAGE_KEYS.capOverrides, {})
  );

  const [query, setQuery] = useState('');
  const [gridFilter, setGridFilter] = useState<GridFilter>('semua');
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [selectedCabinetId, setSelectedCabinetId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingCabinet, setEditingCabinet] = useState<ExplorerCabinet | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [gameHubOpen, setGameHubOpen] = useState(false);
  const [cinemaHubOpen, setCinemaHubOpen] = useState(false);
  const [activeRole, setActiveRole] = useState<ExplorerRole>('Super Admin');

  const logAudit = (action: string, target: string) => {
    const entry: ExplorerAuditLog = {
      id: `aud-${Date.now()}`,
      action,
      target,
      actorRole: activeRole,
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    };
    setAuditLogs((prev) => {
      const next = [entry, ...prev].slice(0, 60);
      writeJsonStorage(WX_STORAGE_KEYS.audit, next);
      return next;
    });
  };

  const recordSearch = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setSearchHistory((prev) => {
      const next = [clean, ...prev.filter((t) => t.toLowerCase() !== clean.toLowerCase())].slice(0, 8);
      writeJsonStorage(WX_STORAGE_KEYS.searchHistory, next);
      return next;
    });
  };

  const allCabinets = useMemo<ExplorerCabinet[]>(() => {
    const mergedPrimary = INITIAL_EXPLORER_CABINETS.map((cab) =>
      cabinetOverrides[cab.id] ? { ...cab, ...cabinetOverrides[cab.id] } : cab
    );
    const mergedCustom = customCabinets.map((cab) =>
      cabinetOverrides[cab.id] ? { ...cab, ...cabinetOverrides[cab.id] } : cab
    );
    return [...mergedPrimary, ...mergedCustom];
  }, [customCabinets, cabinetOverrides]);

  const filteredCabinets = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allCabinets.filter((c) => {
      if (gridFilter === 'publik' && (c.visibility !== 'publik' || c.publishStatus === 'arsip')) return false;
      if (gridFilter === 'draft' && c.publishStatus !== 'draft' && c.publishStatus !== 'pratinjau') return false;
      if (gridFilter === 'arsip' && c.publishStatus !== 'arsip') return false;
      if (gridFilter === 'kustom' && !c.isCustom) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.parentCategory.toLowerCase().includes(q) ||
        c.keywords.some((k) => k.toLowerCase().includes(q)) ||
        c.subcategories.some((s) => s.toLowerCase().includes(q)) ||
        c.trendingTopics.some((t) => t.toLowerCase().includes(q)) ||
        c.featuredCreators.some((cr) => cr.name.toLowerCase().includes(q))
      );
    });
  }, [allCabinets, gridFilter, query]);

  const selectedCabinet = useMemo(
    () => allCabinets.find((c) => c.id === selectedCabinetId) || null,
    [allCabinets, selectedCabinetId]
  );

  const handleOpenCabinet = (cat: ExplorerCabinet) => {
    setOpeningId(cat.id);
    setTimeout(() => {
      setSelectedCabinetId(cat.id);
      setOpeningId(null);
    }, 360);
  };

  const handleSaveCabinet = (saved: ExplorerCabinet, mode: 'create' | 'edit') => {
    if (mode === 'create') {
      const next = [...customCabinets, saved];
      setCustomCabinets(next);
      writeJsonStorage(WX_STORAGE_KEYS.customCabinets, next);
      logAudit('Tambah Lemari', saved.name);
      onOpenToast(`Lemari "${saved.name}" berhasil ditambahkan (${saved.publishStatus}).`);
    } else if (saved.isCustom) {
      const next = customCabinets.map((c) => (c.id === saved.id ? saved : c));
      setCustomCabinets(next);
      writeJsonStorage(WX_STORAGE_KEYS.customCabinets, next);
      logAudit('Edit Lemari Kustom', saved.name);
      onOpenToast(`Perubahan lemari "${saved.name}" tersimpan.`);
    } else {
      const nextOverrides = { ...cabinetOverrides, [saved.id]: saved };
      setCabinetOverrides(nextOverrides);
      writeJsonStorage(WX_STORAGE_KEYS.overrides, nextOverrides);
      logAudit('Edit Lemari Utama', saved.name);
      onOpenToast(`Pengaturan lemari "${saved.name}" diperbarui.`);
    }
    setFormOpen(false);
    setEditingCabinet(null);
    if (saved.publishStatus === 'pratinjau') {
      setSelectedCabinetId(saved.id);
    }
  };

  const handleDeleteCustomCabinet = (cabinetId: string) => {
    const target = customCabinets.find((c) => c.id === cabinetId);
    const next = customCabinets.filter((c) => c.id !== cabinetId);
    setCustomCabinets(next);
    writeJsonStorage(WX_STORAGE_KEYS.customCabinets, next);
    logAudit('Hapus Lemari', target?.name || cabinetId);
    setFormOpen(false);
    setEditingCabinet(null);
    if (selectedCabinetId === cabinetId) setSelectedCabinetId(null);
    onOpenToast(`Lemari "${target?.name || cabinetId}" telah dihapus.`);
  };

  const handleArchiveToggle = (cab: ExplorerCabinet) => {
    const nextStatus = cab.publishStatus === 'arsip' ? 'terbit' : 'arsip';
    handleSaveCabinet({ ...cab, publishStatus: nextStatus }, 'edit');
  };

  const handleSetCapStatus = (capId: string, status: CapabilityStatus) => {
    const next = { ...capOverrides, [capId]: status };
    setCapOverrides(next);
    writeJsonStorage(WX_STORAGE_KEYS.capOverrides, next);
    logAudit(`Ubah Status Kapabilitas → ${status}`, capId);
  };

  const handleCreateContent = (item: CabinetContentItem) => {
    const prevList = userContentsByCab[item.cabinetId] || [];
    const next = { ...userContentsByCab, [item.cabinetId]: [item, ...prevList] };
    setUserContentsByCab(next);
    writeJsonStorage(WX_STORAGE_KEYS.contents, next);
    logAudit('Terbit Konten Baru', `${item.title} (${item.cabinetId})`);
    setComposerOpen(false);
    onOpenToast(`Konten "${item.title}" dipublikasikan ke lemari.`);
  };

  const handleToggleSave = (id: string, title: string) => {
    setSavedIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((x) => x !== id) : [id, ...prev];
      writeJsonStorage(WX_STORAGE_KEYS.saved, next);
      onOpenToast(exists ? `Dihapus dari tersimpan: ${title}` : `Disimpan ke koleksi: ${title}`);
      return next;
    });
  };

  const handleToggleLike = (id: string) => {
    setLikedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleAddComment = (cabinetId: string, contentId: string, text: string, replyTo?: string) => {
    const currentCab = allCabinets.find((c) => c.id === cabinetId);
    if (!currentCab) return;
    const baseList = userContentsByCab[cabinetId] || buildSeedContentsForCabinet(currentCab);
    const updated = baseList.map((item) =>
      item.id === contentId
        ? {
            ...item,
            comments: [
              ...item.comments,
              {
                id: `cm-${Date.now()}`,
                author: 'Pengguna GENVAR',
                text,
                createdAt: 'Baru saja',
                replyTo,
              },
            ],
          }
        : item
    );
    const next = { ...userContentsByCab, [cabinetId]: updated };
    setUserContentsByCab(next);
    writeJsonStorage(WX_STORAGE_KEYS.contents, next);
    onOpenToast('Komentar berhasil ditambahkan.');
  };

  const handleVotePoll = (cabinet: ExplorerCabinet, optionId: string) => {
    const current = pollsByCab[cabinet.id] || buildSeedPollForCabinet(cabinet);
    const nextPoll: CabinetPoll = {
      ...current,
      votedOptionId: optionId,
      options: current.options.map((opt) => {
        if (opt.id === optionId && current.votedOptionId !== optionId) {
          return { ...opt, votes: opt.votes + 1 };
        }
        if (opt.id === current.votedOptionId && current.votedOptionId !== optionId) {
          return { ...opt, votes: Math.max(0, opt.votes - 1) };
        }
        return opt;
      }),
    };
    const next = { ...pollsByCab, [cabinet.id]: nextPoll };
    setPollsByCab(next);
    writeJsonStorage(WX_STORAGE_KEYS.polls, next);
    onOpenToast('Suara polling Anda tersimpan.');
  };

  const handleReportContent = (cabinetId: string, targetTitle: string, reason: string) => {
    const rep: CabinetReportItem = {
      id: `rep-${Date.now()}`,
      cabinetId,
      targetTitle,
      reason,
      reporter: 'Pengguna Lokal',
      status: 'Menunggu',
      createdAt: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    };
    const next = [rep, ...reports];
    setReports(next);
    writeJsonStorage(WX_STORAGE_KEYS.reports, next);
    logAudit('Laporan Konten', targetTitle);
    onOpenToast('Laporan dikirim ke antrean moderasi Admin Control Center.');
  };

  // Global search result summary when searching inside grid view
  const globalMatchSummary = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    const subMatches: { cab: ExplorerCabinet; sub: string }[] = [];
    for (const cab of allCabinets) {
      for (const s of cab.subcategories) {
        if (s.toLowerCase().includes(q) && subMatches.length < 8) {
          subMatches.push({ cab, sub: s });
        }
      }
    }
    return subMatches;
  }, [allCabinets, query]);

  if (gameHubOpen) {
    return (
      <GenvarGameView
        onBack={() => setGameHubOpen(false)}
        onOpenToast={onOpenToast}
      />
    );
  }

  if (cinemaHubOpen) {
    return (
      <GenvarCinemaView
        onBack={() => setCinemaHubOpen(false)}
        onOpenToast={onOpenToast}
      />
    );
  }

  if (selectedCabinet) {
    const relatedFeedPosts = posts.filter((p) =>
      p.category.toLowerCase().includes(selectedCabinet.name.toLowerCase().split(' ')[0])
    );
    const mergedContents =
      userContentsByCab[selectedCabinet.id] || buildSeedContentsForCabinet(selectedCabinet);
    const cabPoll = pollsByCab[selectedCabinet.id] || buildSeedPollForCabinet(selectedCabinet);

    return (
      <>
        <WorldExplorerCabinetView
          cabinet={selectedCabinet}
          relatedFeedPosts={relatedFeedPosts}
          contents={mergedContents}
          poll={cabPoll}
          savedIds={savedIds}
          likedIds={likedIds}
          followedHandles={followedHandles}
          capOverrides={capOverrides}
          searchHistory={searchHistory}
          onRecordSearch={recordSearch}
          onBack={() => setSelectedCabinetId(null)}
          onEditCabinet={() => {
            setEditingCabinet(selectedCabinet);
            setFormOpen(true);
          }}
          onArchiveCabinet={() => handleArchiveToggle(selectedCabinet)}
          onOpenComposer={() => setComposerOpen(true)}
          onToggleSave={handleToggleSave}
          onToggleLike={handleToggleLike}
          onAddComment={(contentId, text, replyTo) =>
            handleAddComment(selectedCabinet.id, contentId, text, replyTo)
          }
          onVotePoll={(optId) => handleVotePoll(selectedCabinet, optId)}
          onReportContent={(title, reason) =>
            handleReportContent(selectedCabinet.id, title, reason)
          }
          onToggleFollow={onToggleFollow}
          onOpenToast={onOpenToast}
        />

        {composerOpen && (
          <CabinetContentComposerModal
            cabinet={selectedCabinet}
            onClose={() => setComposerOpen(false)}
            onSubmit={handleCreateContent}
          />
        )}

        {formOpen && (
          <CabinetFormModal
            existingCabinets={allCabinets}
            editingCabinet={editingCabinet}
            onClose={() => {
              setFormOpen(false);
              setEditingCabinet(null);
            }}
            onSave={handleSaveCabinet}
            onDelete={handleDeleteCustomCabinet}
          />
        )}
      </>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-[#061310] text-white px-4 sm:px-6 pt-5 pb-28 lg:pb-10">
      <div className="mx-auto max-w-[1680px] space-y-5">
        <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              {onBackToHome && (
                <button
                  type="button"
                  onClick={onBackToHome}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-emerald-400/35 bg-white/10 px-3 sm:px-3.5 text-[11px] sm:text-xs font-bold text-emerald-200 hover:bg-white/15 transition"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Kembali ke Beranda</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setEditingCabinet(null);
                  setFormOpen(true);
                }}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 sm:px-4 text-[11px] sm:text-xs font-extrabold text-white shadow-lg shadow-emerald-950/50 hover:bg-emerald-500 transition"
              >
                <Plus className="h-4 w-4" />
                <span>Tambah Lemari</span>
              </button>
              <button
                type="button"
                onClick={() => setGameHubOpen(true)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#00ff88]/70 bg-[#051f15] px-3.5 sm:px-4 text-[11px] sm:text-xs font-black text-[#00ff88] shadow-lg shadow-emerald-950/60 hover:bg-[#0a3122] transition"
              >
                <Gamepad2 className="h-4 w-4" />
                <span>GENVARGAME</span>
              </button>
              <button
                type="button"
                onClick={() => setAdminOpen(true)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-sky-400/35 bg-sky-500/15 px-3 sm:px-3.5 text-[11px] sm:text-xs font-bold text-sky-200 hover:bg-sky-500/25 transition"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>Admin Control</span>
              </button>
            </div>

            <div>
              <p className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Grid 9 Titik · Rak Digital Interaktif · {allCabinets.length} Lemari Aktif</span>
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                {t.exploreTitle}
              </h1>
              <p className="mt-1 text-sm text-slate-300">
                {t.exploreSubtitle}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2 w-full lg:w-96">
            <div className="relative w-full">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && query.trim()) recordSearch(query.trim());
                }}
                placeholder="Cari kategori, subkategori, kreator..."
                className="min-h-[44px] w-full rounded-xl border border-emerald-500/30 bg-[#0b1f1a] pl-10 pr-4 text-sm text-white placeholder:text-slate-400 focus:border-emerald-400 focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'semua', label: 'Semua' },
                  { id: 'publik', label: 'Publik' },
                  { id: 'kustom', label: `Kustom (${customCabinets.length})` },
                  { id: 'draft', label: 'Draft' },
                  { id: 'arsip', label: 'Arsip' },
                ] as { id: GridFilter; label: string }[]
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setGridFilter(f.id)}
                  className={`rounded-full border px-3 py-1 text-[11px] font-bold transition ${
                    gridFilter === f.id
                      ? 'border-emerald-400 bg-emerald-600 text-white'
                      : 'border-white/15 bg-[#0b1f1a] text-slate-300 hover:border-emerald-400/50'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </header>

        {/* Quick Global Subcategory Hits */}
        {globalMatchSummary && globalMatchSummary.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-emerald-500/25 bg-[#0b1f1a] px-4 py-2.5 text-xs">
            <span className="font-bold text-emerald-300">Subkategori cocok:</span>
            {globalMatchSummary.map((m) => (
              <button
                key={`${m.cab.id}-${m.sub}`}
                type="button"
                onClick={() => handleOpenCabinet(m.cab)}
                className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-slate-100 hover:bg-emerald-500/20"
              >
                {m.sub} <span className="text-emerald-300">· {m.cab.name}</span>
              </button>
            ))}
          </div>
        )}

        {/* Featured GENVAR CINEMA & GENVARGAME Entry Banners inside Jelajahi */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setCinemaHubOpen(true)}
            className="group flex w-full flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-emerald-400/45 bg-gradient-to-br from-[#07111f] via-[#062238] to-[#063a2f] px-4 py-3.5 sm:px-5 sm:py-4 text-left shadow-lg hover:border-emerald-300 transition active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-sky-400/50 bg-sky-500/20 text-emerald-300 transition-transform group-hover:scale-105">
                <Film className="h-6 w-6" />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-base sm:text-lg font-black tracking-tight text-white">
                    GENVAR <span className="text-emerald-300">CINEMA</span>
                  </span>
                  <span className="rounded-full border border-sky-400/50 bg-sky-500/15 px-2 py-0.5 text-[10px] font-extrabold text-sky-200">
                    17+ TONTONAN LEGAL
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-200/85">
                  Film klasik, kartun, edukasi anak &amp; series dari Internet Archive &amp; Wikimedia — langsung putar tanpa kosong.
                </p>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-emerald-400 px-4 py-2 text-xs font-black text-[#041510] group-hover:bg-emerald-300 transition">
              <span>Tonton Sekarang</span>
              <ChevronRight className="h-4 w-4" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => setGameHubOpen(true)}
            className="group flex w-full flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#00ff88]/45 bg-[#04150f] px-4 py-3.5 sm:px-5 sm:py-4 text-left shadow-lg hover:border-[#00ff88] hover:bg-[#061f16] transition active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00ff88]"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#00ff88]/60 bg-[#00ff88]/15 text-[#00ff88] transition-transform group-hover:scale-105">
                <Gamepad2 className="h-6 w-6" />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-base sm:text-lg font-black tracking-tight text-white">
                    GENVAR<span className="text-[#00ff88]">GAME</span>
                  </span>
                  <span className="rounded-full border border-[#00ff88]/50 bg-[#00ff88]/15 px-2 py-0.5 text-[10px] font-extrabold text-[#66ffb5]">
                    5.000+ GAME ASLI
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-emerald-100/80">
                  Main ribuan game HTML5 asli dari GameMonetize langsung fullscreen di dalam GENVAR WORD — ringan &amp; tanpa keluar aplikasi.
                </p>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#00ff88] px-4 py-2 text-xs font-black text-[#03140c] group-hover:bg-[#33ff9f] transition">
              <span>Buka GENVARGAME</span>
              <ChevronRight className="h-4 w-4" />
            </span>
          </button>
        </div>

        {/* Interactive Cabinet Shelf Grid (matching user reference screenshots) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {filteredCabinets.map((cat) => {
            const isOpening = openingId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleOpenCabinet(cat)}
                className="group relative h-44 w-full overflow-hidden rounded-2xl border border-emerald-400/25 bg-[#04120e] text-left shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                style={{ perspective: '900px' }}
              >
                {/* Interior shelf revealed as doors swing open */}
                <div className="absolute inset-0 flex flex-col items-center justify-center p-3 text-center bg-gradient-to-b from-emerald-900/50 to-slate-950">
                  <div style={{ color: cat.accentColor }}>{renderExplorerIcon(cat.iconKey)}</div>
                  <div className="mt-2 text-xs font-bold text-white">{cat.name}</div>
                  <div className="text-[11px] text-emerald-300">Membuka...</div>
                </div>

                {/* Left Cabinet Door */}
                <div
                  className="absolute inset-y-0 left-0 w-1/2 border-r border-black/45 transition-transform duration-400 ease-out"
                  style={{
                    background: `linear-gradient(135deg, ${cat.doorColor}, #071914)`,
                    transformOrigin: 'left center',
                    transform: isOpening ? 'rotateY(-110deg)' : 'rotateY(0deg)',
                  }}
                >
                  <span className="absolute inset-2 right-1 rounded-lg border border-white/10 pointer-events-none" />
                  <span className="absolute right-2 bottom-3 h-4 w-1 rounded-full bg-amber-300/85 shadow" />
                </div>

                {/* Right Cabinet Door */}
                <div
                  className="absolute inset-y-0 right-0 w-1/2 border-l border-black/45 transition-transform duration-400 ease-out"
                  style={{
                    background: `linear-gradient(225deg, ${cat.doorColor}, #071914)`,
                    transformOrigin: 'right center',
                    transform: isOpening ? 'rotateY(110deg)' : 'rotateY(0deg)',
                  }}
                >
                  <span className="absolute inset-2 left-1 rounded-lg border border-white/10 pointer-events-none" />
                  <span className="absolute left-2 bottom-3 h-4 w-1 rounded-full bg-amber-300/85 shadow" />
                </div>

                {/* Status Corner Badge for Draft/Archive/Custom */}
                {(cat.publishStatus !== 'terbit' || cat.isCustom) && (
                  <span className="absolute right-2 top-2 z-20 inline-flex items-center gap-0.5 rounded-md bg-black/60 px-1.5 py-0.5 text-[9px] font-bold uppercase text-amber-200 border border-white/15">
                    {cat.publishStatus === 'arsip' && <Archive className="h-2.5 w-2.5" />}
                    {cat.publishStatus !== 'terbit' ? cat.publishStatus : 'Kustom'}
                  </span>
                )}

                {/* Cabinet Faceplate */}
                <div
                  className={`relative z-10 flex h-full flex-col items-center justify-center p-3 pb-6 text-center transition-opacity duration-200 ${
                    isOpening ? 'opacity-0' : 'opacity-100'
                  }`}
                >
                  <div
                    className="mb-2.5 flex h-12 w-12 items-center justify-center rounded-xl bg-black/45 border border-white/20 shadow-md transition-transform group-hover:scale-110"
                    style={{ color: cat.accentColor }}
                  >
                    {renderExplorerIcon(cat.iconKey)}
                  </div>
                  <div className="font-display text-sm font-bold text-white leading-tight drop-shadow">
                    {cat.name}
                  </div>
                  <div className="mt-1 text-[11px] font-medium text-emerald-100/85">
                    {cat.topicCountLabel}
                  </div>
                </div>
              </button>
            );
          })}

          {/* End-of-grid + Tambah Lemari slot matching cabinet style */}
          <button
            type="button"
            onClick={() => {
              setEditingCabinet(null);
              setFormOpen(true);
            }}
            className="group flex h-44 w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-emerald-400/45 bg-[#0b1f1a]/80 p-4 text-center text-emerald-200 hover:border-emerald-300 hover:bg-emerald-950/50 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300 transition-transform group-hover:scale-110">
              <Plus className="h-6 w-6" />
            </span>
            <span className="font-display text-sm font-extrabold text-white">+ Tambah Lemari</span>
            <span className="text-[11px] text-emerald-200/80">Buat kategori & dunia baru</span>
          </button>
        </div>

        {filteredCabinets.length === 0 && (
          <div className="rounded-3xl border border-white/10 bg-[#0b1f1a] p-8 text-center space-y-2">
            <p className="font-display text-base font-bold text-white">Tidak ada lemari yang cocok</p>
            <p className="text-xs text-slate-400">
              Coba kata kunci lain, ubah filter status, atau buat lemari baru menggunakan tombol + Tambah Lemari.
            </p>
          </div>
        )}
      </div>

      {formOpen && (
        <CabinetFormModal
          existingCabinets={allCabinets}
          editingCabinet={editingCabinet}
          onClose={() => {
            setFormOpen(false);
            setEditingCabinet(null);
          }}
          onSave={handleSaveCabinet}
          onDelete={handleDeleteCustomCabinet}
        />
      )}

      {adminOpen && (
        <WorldExplorerAdminModal
          cabinets={allCabinets}
          activeRole={activeRole}
          onChangeRole={setActiveRole}
          capOverrides={capOverrides}
          onSetCapStatus={handleSetCapStatus}
          reports={reports}
          onUpdateReportStatus={(id, status) => {
            const next = reports.map((r) => (r.id === id ? { ...r, status } : r));
            setReports(next);
            writeJsonStorage(WX_STORAGE_KEYS.reports, next);
            logAudit(`Update Laporan → ${status}`, id);
          }}
          auditLogs={auditLogs}
          onClose={() => setAdminOpen(false)}
          onEditCabinet={(cab) => {
            setAdminOpen(false);
            setEditingCabinet(cab);
            setFormOpen(true);
          }}
        />
      )}
    </div>
  );
};
