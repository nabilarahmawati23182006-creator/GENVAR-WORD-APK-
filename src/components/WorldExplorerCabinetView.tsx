import React, { useMemo, useState } from 'react';
import {
  Archive,
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Edit3,
  Flag,
  Heart,
  Layers,
  MessageSquare,
  Plus,
  Search,
  Send,
  Settings,
  Share2,
  ShieldAlert,
  Sparkles,
  Users,
  Wrench,
} from 'lucide-react';
import {
  CAPABILITY_GROUPS,
  buildCapabilitiesForCabinet,
  getCapabilityCounts,
  paginateItems,
  type CabinetContentItem,
  type CabinetPoll,
  type CapabilityStatus,
  type ExplorerCabinet,
} from '../data/worldExplorerData';
import type { FeedPost } from '../types';
import { STATUS_BADGE_MAP, renderExplorerIcon } from './WorldExplorerIcons';

interface WorldExplorerCabinetViewProps {
  cabinet: ExplorerCabinet;
  relatedFeedPosts: FeedPost[];
  contents: CabinetContentItem[];
  poll: CabinetPoll;
  savedIds: string[];
  likedIds: string[];
  followedHandles: string[];
  capOverrides: Record<string, CapabilityStatus>;
  searchHistory: string[];
  onRecordSearch: (term: string) => void;
  onBack: () => void;
  onEditCabinet: () => void;
  onArchiveCabinet: () => void;
  onOpenComposer: () => void;
  onToggleSave: (id: string, title: string) => void;
  onToggleLike: (id: string) => void;
  onAddComment: (contentId: string, text: string, replyTo?: string) => void;
  onVotePoll: (optionId: string) => void;
  onReportContent: (title: string, reason: string) => void;
  onToggleFollow?: (handle: string, name?: string) => void;
  onOpenToast: (msg: string) => void;
}

type InnerTab = 'ringkasan' | 'konten' | 'komunitas' | 'kapabilitas' | 'tersimpan';

export const WorldExplorerCabinetView: React.FC<WorldExplorerCabinetViewProps> = ({
  cabinet,
  relatedFeedPosts,
  contents,
  poll,
  savedIds,
  likedIds,
  followedHandles,
  capOverrides,
  searchHistory,
  onRecordSearch,
  onBack,
  onEditCabinet,
  onArchiveCabinet,
  onOpenComposer,
  onToggleSave,
  onToggleLike,
  onAddComment,
  onVotePoll,
  onReportContent,
  onToggleFollow,
  onOpenToast,
}) => {
  const [innerTab, setInnerTab] = useState<InnerTab>('ringkasan');
  const [selectedSub, setSelectedSub] = useState<string>('Semua');
  const [internalQuery, setInternalQuery] = useState('');
  const [sortBy, setSortBy] = useState<'relevansi' | 'terbaru' | 'populer'>('relevansi');
  const [openCommentId, setOpenCommentId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  const [replyAuthor, setReplyAuthor] = useState<string | undefined>(undefined);

  // 700 Capability Registry browsing state (NEVER renders all 700 at once!)
  const [capGroupId, setCapGroupId] = useState<number>(1);
  const [capStatusFilter, setCapStatusFilter] = useState<CapabilityStatus | 'SEMUA'>('SEMUA');
  const [capQuery, setCapQuery] = useState('');
  const [capPage, setCapPage] = useState(1);

  const allCaps = useMemo(
    () => buildCapabilitiesForCabinet(cabinet, capOverrides),
    [cabinet, capOverrides]
  );
  const capCounts = useMemo(() => getCapabilityCounts(allCaps), [allCaps]);

  const filteredCaps = useMemo(() => {
    const q = capQuery.trim().toLowerCase();
    return allCaps.filter((c) => {
      if (!q && capGroupId > 0 && c.groupId !== capGroupId) return false;
      if (capStatusFilter !== 'SEMUA' && c.status !== capStatusFilter) return false;
      if (q && !c.name.toLowerCase().includes(q) && !c.description.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [allCaps, capGroupId, capStatusFilter, capQuery]);

  const pagedCaps = paginateItems(filteredCaps, capPage, 10);

  const filteredContents = useMemo(() => {
    const q = internalQuery.trim().toLowerCase();
    const list = contents.filter((item) => {
      if (selectedSub !== 'Semua' && item.subcategory !== selectedSub) return false;
      if (
        q &&
        !item.title.toLowerCase().includes(q) &&
        !item.summary.toLowerCase().includes(q) &&
        !item.subcategory.toLowerCase().includes(q) &&
        !item.authorName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
    if (sortBy === 'populer') {
      return [...list].sort((a, b) => b.likes - a.likes);
    }
    if (sortBy === 'terbaru') {
      return [...list].sort((a, b) => (b.isUserCreated ? 1 : 0) - (a.isUserCreated ? 1 : 0));
    }
    return list;
  }, [contents, selectedSub, internalQuery, sortBy]);

  const savedContents = useMemo(
    () => contents.filter((c) => savedIds.includes(c.id)),
    [contents, savedIds]
  );

  const totalPollVotes = poll.options.reduce((sum, o) => sum + o.votes, 0);

  return (
    <div className="min-h-[100dvh] bg-[#061310] text-white px-4 sm:px-6 pt-5 pb-28 lg:pb-12">
      <div className="mx-auto max-w-6xl space-y-5">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-emerald-400/35 bg-white/10 px-4 text-xs sm:text-sm font-bold text-emerald-200 hover:bg-white/15 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Rak Lemari</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenComposer}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 text-xs font-extrabold text-white hover:bg-emerald-500 transition shadow"
            >
              <Plus className="h-4 w-4" />
              <span>Buat Konten</span>
            </button>
            <button
              type="button"
              onClick={onEditCabinet}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 text-xs font-bold text-slate-200 hover:bg-white/10 transition"
            >
              <Edit3 className="h-3.5 w-3.5" />
              <span>Edit Lemari</span>
            </button>
            <button
              type="button"
              onClick={onArchiveCabinet}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-amber-400/30 bg-amber-500/10 px-3 text-xs font-bold text-amber-200 hover:bg-amber-500/20 transition"
            >
              <Archive className="h-3.5 w-3.5" />
              <span>{cabinet.publishStatus === 'arsip' ? 'Aktifkan' : 'Arsipkan'}</span>
            </button>
          </div>
        </div>

        {/* Cabinet Hero Header */}
        <section
          className="relative overflow-hidden rounded-3xl border border-white/15 p-5 sm:p-7 shadow-2xl"
          style={{
            background: `linear-gradient(135deg, ${cabinet.doorColor} 0%, #071914 78%)`,
          }}
        >
          {cabinet.coverUrl && (
            <img
              src={cabinet.coverUrl}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15"
            />
          )}
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div
                className="flex h-14 w-14 sm:h-16 sm:w-16 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-black/35 shadow-lg"
                style={{ color: cabinet.accentColor }}
              >
                {renderExplorerIcon(cabinet.iconKey, 'h-7 w-7')}
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-emerald-200">
                  {cabinet.parentCategory} · {cabinet.language} · {cabinet.visibility === 'publik' ? 'Publik' : 'Privat'} · Status:{' '}
                  <span className="uppercase">{cabinet.publishStatus}</span>
                </p>
                <h1 className="mt-0.5 font-display text-2xl sm:text-3xl font-extrabold text-white">
                  {cabinet.name}
                </h1>
                <p className="mt-1.5 max-w-2xl text-sm text-slate-100/90 leading-relaxed">
                  {cabinet.description}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap sm:flex-col items-start sm:items-end gap-1.5 text-right shrink-0">
              <div className="rounded-xl border border-white/15 bg-black/35 px-3 py-1.5 text-[11px]">
                <span className="font-bold text-emerald-300 tabular-nums">{capCounts.AKTIF}</span>
                <span className="text-slate-300"> aktif · </span>
                <span className="font-bold text-white tabular-nums">{capCounts.total}</span>
                <span className="text-slate-300"> terdaftar</span>
              </div>
              <span className="text-[11px] text-emerald-100/80">
                {cabinet.subcategories.length} subkategori · {cabinet.topicCountLabel}
              </span>
            </div>
          </div>

          {cabinet.notice && (
            <div className="relative z-10 mt-4 flex items-start gap-2 rounded-2xl border border-amber-300/35 bg-black/35 px-3.5 py-2.5 text-xs text-amber-100">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-amber-300" />
              <span>{cabinet.notice}</span>
            </div>
          )}
        </section>

        {/* Internal Search + Sort */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-400" />
            <input
              type="search"
              value={internalQuery}
              onChange={(e) => setInternalQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && internalQuery.trim()) {
                  onRecordSearch(internalQuery.trim());
                }
              }}
              placeholder={`Cari konten, subkategori, atau kreator di ${cabinet.name}...`}
              className="min-h-[44px] w-full rounded-xl border border-emerald-500/30 bg-[#0b1f1a] pl-10 pr-4 text-sm text-white placeholder:text-slate-400 focus:border-emerald-400 focus:outline-none"
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'relevansi' | 'terbaru' | 'populer')}
            aria-label="Urutkan hasil"
            className="min-h-[44px] rounded-xl border border-emerald-500/30 bg-[#0b1f1a] pl-3.5 pr-7 text-xs font-bold text-white focus:border-emerald-400 focus:outline-none"
          >
            <option value="relevansi">Urut: Relevansi</option>
            <option value="terbaru">Urut: Terbaru</option>
            <option value="populer">Urut: Populer</option>
          </select>
        </div>

        {searchHistory.length > 0 && !internalQuery && (
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
            <span>Terakhir dicari:</span>
            {searchHistory.slice(0, 5).map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => setInternalQuery(term)}
                className="rounded-lg bg-white/5 px-2.5 py-1 text-emerald-200 hover:bg-white/10"
              >
                {term}
              </button>
            ))}
          </div>
        )}

        {/* Subcategory Horizontal Scroll Strip */}
        <div className="flex gap-2 overflow-x-auto pb-1 gw-no-scrollbar" role="tablist" aria-label="Subkategori">
          {['Semua', ...cabinet.subcategories].map((sub) => (
            <button
              key={sub}
              type="button"
              role="tab"
              aria-selected={selectedSub === sub}
              onClick={() => setSelectedSub(sub)}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                selectedSub === sub
                  ? 'border-emerald-400 bg-emerald-600 text-white'
                  : 'border-white/15 bg-[#0b1f1a] text-slate-300 hover:border-emerald-400/50 hover:text-white'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>

        {/* Inner World Navigation Tabs */}
        <nav className="flex gap-1.5 overflow-x-auto border-b border-white/10 pb-2 gw-no-scrollbar">
          {[
            { id: 'ringkasan' as InnerTab, label: 'Ringkasan Dunia', icon: Sparkles },
            { id: 'konten' as InnerTab, label: `Konten (${filteredContents.length})`, icon: Layers },
            { id: 'komunitas' as InnerTab, label: 'Komunitas', icon: Users },
            { id: 'kapabilitas' as InnerTab, label: `Kapabilitas (${capCounts.total})`, icon: CheckCircle2 },
            { id: 'tersimpan' as InnerTab, label: `Tersimpan (${savedContents.length})`, icon: Bookmark },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setInnerTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  innerTab === tab.id
                    ? 'bg-emerald-600 text-white shadow'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* TAB 1: RINGKASAN DUNIA */}
        {innerTab === 'ringkasan' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <section className="space-y-3">
                <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-emerald-400" />
                  <span>Topik Unggulan & Tren</span>
                </h2>
                <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#0b1f1a]">
                  {cabinet.trendingTopics.map((topic, idx) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => {
                        setInternalQuery(topic.split(' ')[0]);
                        setInnerTab('konten');
                        onRecordSearch(topic);
                      }}
                      className="flex min-h-[54px] w-full items-center justify-between px-4 py-3 text-left hover:bg-white/5 transition"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs font-bold text-emerald-400 tabular-nums">
                          0{idx + 1}
                        </span>
                        <span className="text-sm font-semibold text-white">{topic}</span>
                      </div>
                      <span className="text-[11px] text-slate-400">Telusuri</span>
                    </button>
                  ))}
                </div>
              </section>

              <section className="space-y-3">
                <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
                  <Users className="h-4 w-4 text-emerald-400" />
                  <span>Kreator Terkait</span>
                </h2>
                <div className="space-y-2.5">
                  {cabinet.featuredCreators.map((cr) => {
                    const isFollowing = followedHandles.includes(cr.handle.toLowerCase());
                    return (
                      <div
                        key={cr.handle}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#0b1f1a] p-4"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-800 text-emerald-200">
                            <Users className="h-5 w-5" />
                          </div>
                          <div>
                            <div className="text-sm font-bold text-white">{cr.name}</div>
                            <div className="text-xs text-slate-400">
                              {cr.handle} · {cr.followers} pengikut
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (onToggleFollow) {
                              onToggleFollow(cr.handle, cr.name);
                            } else {
                              onOpenToast(`Mengikuti ${cr.name}`);
                            }
                          }}
                          className={`min-h-[38px] rounded-xl px-4 text-xs font-bold transition ${
                            isFollowing
                              ? 'border border-emerald-400/40 bg-white/15 text-emerald-300'
                              : 'bg-emerald-600 text-white hover:bg-emerald-500'
                          }`}
                        >
                          {isFollowing ? 'Mengikuti' : 'Ikuti'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>

            {/* Category-Specific Tools */}
            <section className="space-y-3">
              <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
                <Wrench className="h-4 w-4 text-emerald-400" />
                <span>Alat Khusus {cabinet.name}</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {cabinet.specialTools.map((tool) => (
                  <div
                    key={tool.id}
                    className="rounded-2xl border border-white/10 bg-[#0b1f1a] p-4 flex items-start justify-between gap-3"
                  >
                    <div>
                      <h3 className="text-sm font-bold text-white">{tool.label}</h3>
                      <p className="mt-1 text-xs text-slate-300">{tool.desc}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-lg border px-2 py-0.5 text-[10px] font-bold ${STATUS_BADGE_MAP[tool.status].cls}`}
                    >
                      {STATUS_BADGE_MAP[tool.status].label}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* Related Live Feed Posts */}
            {relatedFeedPosts.length > 0 && (
              <section className="space-y-3">
                <h2 className="font-display text-lg font-bold text-white">Tayangan Feed Terkait</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {relatedFeedPosts.map((rp) => (
                    <div key={rp.id} className="rounded-2xl border border-white/10 bg-[#0b1f1a] p-4">
                      <p className="text-xs font-semibold text-emerald-300">
                        {rp.author} · {rp.viewCount}
                      </p>
                      <p className="mt-1 text-sm text-white">{rp.caption}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* TAB 2: KONTEN & KREATOR */}
        {innerTab === 'konten' && (
          <div className="space-y-4">
            {filteredContents.length === 0 ? (
              <div className="rounded-3xl border border-white/10 bg-[#0b1f1a] p-8 text-center space-y-2">
                <p className="font-display text-base font-bold text-white">Tidak ada konten yang cocok</p>
                <p className="text-xs text-slate-400">
                  Ubah kata kunci pencarian, pilih subkategori lain, atau buat konten baru di lemari ini.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setInternalQuery('');
                    setSelectedSub('Semua');
                  }}
                  className="mt-2 rounded-xl bg-white/10 px-4 py-2 text-xs font-bold text-emerald-200"
                >
                  Reset Filter
                </button>
              </div>
            ) : (
              filteredContents.map((item) => {
                const isSaved = savedIds.includes(item.id);
                const isLiked = likedIds.includes(item.id);
                const showComments = openCommentId === item.id;

                return (
                  <article
                    key={item.id}
                    className="rounded-2xl border border-white/10 bg-[#0b1f1a] p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-emerald-500/20 px-2 py-0.5 font-bold uppercase text-emerald-200">
                          {item.type}
                        </span>
                        <span className="rounded-md bg-white/10 px-2 py-0.5 font-semibold text-slate-200">
                          {item.subcategory}
                        </span>
                        {item.verificationLabel && (
                          <span
                            className={`rounded-md border px-2 py-0.5 font-bold ${
                              item.verificationLabel === 'Fakta' || item.verificationLabel === 'Resmi'
                                ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                                : item.verificationLabel === 'Rumor'
                                ? 'border-rose-400/40 bg-rose-500/15 text-rose-200'
                                : 'border-amber-400/40 bg-amber-500/15 text-amber-200'
                            }`}
                          >
                            {item.verificationLabel}
                          </span>
                        )}
                      </div>
                      <span className="text-slate-400">{item.createdAt} · {item.viewsLabel}</span>
                    </div>

                    <div>
                      <h3 className="font-display text-lg font-extrabold text-white">{item.title}</h3>
                      <p className="mt-1 text-sm text-slate-300 leading-relaxed">{item.summary}</p>
                      <p className="mt-2 text-xs text-emerald-200/80">
                        Oleh <strong>{item.authorName}</strong> ({item.authorHandle})
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-white/10">
                      <button
                        type="button"
                        onClick={() => onToggleLike(item.id)}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                          isLiked ? 'bg-rose-500/20 text-rose-300' : 'bg-white/5 text-slate-200 hover:bg-white/10'
                        }`}
                      >
                        <Heart className={`h-3.5 w-3.5 ${isLiked ? 'fill-rose-400' : ''}`} />
                        <span className="tabular-nums">{item.likes + (isLiked ? 1 : 0)}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenCommentId(showComments ? null : item.id);
                          setReplyAuthor(undefined);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-white/5 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-white/10"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        <span>{item.comments.length} Komentar</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleSave(item.id, item.title)}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                          isSaved ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/5 text-slate-200 hover:bg-white/10'
                        }`}
                      >
                        <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-emerald-300' : ''}`} />
                        <span>{isSaved ? 'Tersimpan' : 'Simpan'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenToast(`Tautan "${item.title}" siap dibagikan.`)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-white/5 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-white/10"
                      >
                        <Share2 className="h-3.5 w-3.5" />
                        <span>Bagikan</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onReportContent(item.title, 'Perlu verifikasi / moderasi komunitas')}
                        className="ml-auto inline-flex items-center gap-1 rounded-xl bg-white/5 px-2.5 py-1.5 text-[11px] font-semibold text-slate-400 hover:text-rose-300"
                      >
                        <Flag className="h-3 w-3" />
                        <span>Laporkan</span>
                      </button>
                    </div>

                    {showComments && (
                      <div className="rounded-2xl bg-black/30 p-3.5 space-y-2.5 border border-white/10">
                        {item.comments.length === 0 ? (
                          <p className="text-xs text-slate-400">Belum ada komentar. Jadilah yang pertama berdiskusi.</p>
                        ) : (
                          item.comments.map((cm) => (
                            <div key={cm.id} className="text-xs space-y-0.5 border-b border-white/5 pb-2 last:border-b-0 last:pb-0">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-emerald-300">
                                  {cm.author}
                                  {cm.replyTo && <span className="text-slate-400 font-normal"> membalas @{cm.replyTo}</span>}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setReplyAuthor(cm.author)}
                                  className="text-[11px] text-sky-300 hover:underline"
                                >
                                  Balas
                                </button>
                              </div>
                              <p className="text-slate-200">{cm.text}</p>
                            </div>
                          ))
                        )}
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (!commentText.trim()) return;
                            onAddComment(item.id, commentText.trim(), replyAuthor);
                            setCommentText('');
                            setReplyAuthor(undefined);
                          }}
                          className="flex gap-2"
                        >
                          <input
                            type="text"
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                            placeholder={replyAuthor ? `Balas ${replyAuthor}...` : 'Tulis komentar komunitas...'}
                            className="min-h-[38px] flex-1 rounded-xl border border-white/15 bg-[#04120e] px-3 text-xs text-white focus:border-emerald-400 focus:outline-none"
                          />
                          <button
                            type="submit"
                            aria-label="Kirim komentar"
                            className="flex h-[38px] w-[38px] items-center justify-center rounded-xl bg-emerald-600 text-white hover:bg-emerald-500"
                          >
                            <Send className="h-3.5 w-3.5" />
                          </button>
                        </form>
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </div>
        )}

        {/* TAB 3: KOMUNITAS */}
        {innerTab === 'komunitas' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <section className="rounded-2xl border border-white/10 bg-[#0b1f1a] p-5 space-y-3">
              <h2 className="font-display text-base font-extrabold text-white">Polling Komunitas {cabinet.name}</h2>
              <p className="text-sm text-slate-200">{poll.question}</p>
              <div className="space-y-2">
                {poll.options.map((opt) => {
                  const pct = totalPollVotes > 0 ? Math.round((opt.votes / totalPollVotes) * 100) : 0;
                  const voted = poll.votedOptionId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onVotePoll(opt.id)}
                      className={`relative w-full overflow-hidden rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                        voted ? 'border-emerald-400 bg-emerald-500/20 text-white' : 'border-white/15 bg-black/25 text-slate-200 hover:border-emerald-400/50'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0 bg-emerald-500/20 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                      <span className="relative flex items-center justify-between gap-2">
                        <span>{opt.label}</span>
                        <span className="tabular-nums text-emerald-300">{pct}% ({opt.votes})</span>
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-slate-400">
                Total {totalPollVotes} suara · Tersimpan lokal pada perangkat ini.
              </p>
            </section>

            <section className="rounded-2xl border border-white/10 bg-[#0b1f1a] p-5 space-y-3">
              <h2 className="font-display text-base font-extrabold text-white">Aksi Komunitas & Event</h2>
              <p className="text-xs text-slate-300">
                Bagikan diskusi, buat agenda event lokal, atau tulis panduan baru langsung ke lemari {cabinet.name}.
              </p>
              <button
                type="button"
                onClick={onOpenComposer}
                className="w-full min-h-[42px] rounded-xl bg-emerald-600 text-xs font-extrabold text-white hover:bg-emerald-500"
              >
                + Mulai Diskusi / Buat Event
              </button>
              <div className="rounded-xl border border-sky-400/25 bg-sky-500/10 p-3 text-xs text-sky-100">
                Ruang Live & Event terhubung penuh ke server berada pada status <strong>Belum Terhubung</strong> sampai layanan streaming komunitas diaktifkan.
              </div>
            </section>
          </div>
        )}

        {/* TAB 4: 700 KAPABILITAS REGISTRY (14 × 50, PAGINATED HONESTLY) */}
        {innerTab === 'kapabilitas' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-2xl border border-emerald-400/30 bg-[#0b1f1a] p-3.5">
                <p className="text-[11px] text-emerald-300">Aktif (Teruji Lokal)</p>
                <p className="font-display text-2xl font-black text-emerald-300 tabular-nums">{capCounts.AKTIF}</p>
              </div>
              <div className="rounded-2xl border border-amber-400/30 bg-[#0b1f1a] p-3.5">
                <p className="text-[11px] text-amber-300">Dalam Pengembangan</p>
                <p className="font-display text-2xl font-black text-amber-300 tabular-nums">{capCounts.DALAM_PENGEMBANGAN}</p>
              </div>
              <div className="rounded-2xl border border-sky-400/30 bg-[#0b1f1a] p-3.5">
                <p className="text-[11px] text-sky-300">Belum Terhubung</p>
                <p className="font-display text-2xl font-black text-sky-300 tabular-nums">{capCounts.BELUM_TERHUBUNG}</p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-[#0b1f1a] p-3.5">
                <p className="text-[11px] text-slate-300">Total Registri (14×50)</p>
                <p className="font-display text-2xl font-black text-white tabular-nums">{capCounts.total}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-400" />
                <input
                  type="search"
                  value={capQuery}
                  onChange={(e) => {
                    setCapQuery(e.target.value);
                    setCapPage(1);
                  }}
                  placeholder="Cari di antara 700 kapabilitas..."
                  className="min-h-[40px] w-full rounded-xl border border-white/15 bg-[#0b1f1a] pl-9 pr-3 text-xs text-white focus:border-emerald-400 focus:outline-none"
                />
              </div>
              <select
                value={capStatusFilter}
                onChange={(e) => {
                  setCapStatusFilter(e.target.value as CapabilityStatus | 'SEMUA');
                  setCapPage(1);
                }}
                aria-label="Filter status kapabilitas"
                className="min-h-[40px] rounded-xl border border-white/15 bg-[#0b1f1a] pl-3.5 pr-7 text-xs text-white focus:border-emerald-400 focus:outline-none"
              >
                <option value="SEMUA">Semua Status</option>
                <option value="AKTIF">Aktif</option>
                <option value="DALAM_PENGEMBANGAN">Dalam Pengembangan</option>
                <option value="BELUM_TERHUBUNG">Belum Terhubung</option>
                <option value="DINONAKTIFKAN">Dinonaktifkan</option>
              </select>
            </div>

            {/* 14 Group Selector */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 gw-no-scrollbar">
              {CAPABILITY_GROUPS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => {
                    setCapGroupId(g.id);
                    setCapQuery('');
                    setCapPage(1);
                  }}
                  className={`shrink-0 rounded-xl border px-3 py-1.5 text-[11px] font-bold transition ${
                    capGroupId === g.id && !capQuery
                      ? 'border-emerald-400 bg-emerald-600 text-white'
                      : 'border-white/10 bg-[#0b1f1a] text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {g.id}. {g.name}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              {pagedCaps.items.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-[#0b1f1a] p-6 text-center text-xs text-slate-400">
                  Tidak ada kapabilitas yang cocok dengan filter saat ini.
                </div>
              ) : (
                pagedCaps.items.map((cap) => (
                  <div
                    key={cap.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#0b1f1a] px-4 py-3"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[10px] text-emerald-400">{cap.id}</span>
                        <h3 className="text-xs sm:text-sm font-bold text-white">{cap.name}</h3>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-300">{cap.description}</p>
                      <p className="mt-1 text-[10px] text-slate-400">
                        {cap.groupName} · Akses: {cap.accessRole} · Backend: {cap.backendNeed}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 self-start sm:self-center rounded-lg border px-2.5 py-1 text-[10px] font-bold ${STATUS_BADGE_MAP[cap.status].cls}`}
                    >
                      {STATUS_BADGE_MAP[cap.status].label}
                    </span>
                  </div>
                ))
              )}
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between text-xs text-slate-300 pt-1">
              <span>
                Menampilkan halaman {pagedCaps.page} dari {pagedCaps.totalPages} ({pagedCaps.totalItems} item)
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={pagedCaps.page <= 1}
                  onClick={() => setCapPage((p) => Math.max(1, p - 1))}
                  className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-1.5 font-semibold disabled:opacity-40"
                >
                  Sebelumnya
                </button>
                <button
                  type="button"
                  disabled={pagedCaps.page >= pagedCaps.totalPages}
                  onClick={() => setCapPage((p) => Math.min(pagedCaps.totalPages, p + 1))}
                  className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-1.5 font-semibold disabled:opacity-40"
                >
                  Berikutnya
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: TERSIMPAN & PENGATURAN */}
        {innerTab === 'tersimpan' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <section className="rounded-2xl border border-white/10 bg-[#0b1f1a] p-5 space-y-3">
              <h2 className="font-display text-base font-extrabold text-white flex items-center gap-2">
                <Bookmark className="h-4 w-4 text-emerald-400" />
                <span>Koleksi Tersimpan ({savedContents.length})</span>
              </h2>
              {savedContents.length === 0 ? (
                <p className="text-xs text-slate-400">
                  Belum ada konten yang disimpan dari lemari ini. Tekan tombol Simpan pada tab Konten.
                </p>
              ) : (
                <div className="space-y-2">
                  {savedContents.map((sc) => (
                    <div key={sc.id} className="flex items-center justify-between gap-2 rounded-xl bg-black/25 px-3 py-2.5 text-xs">
                      <span className="font-semibold text-white truncate">{sc.title}</span>
                      <button
                        type="button"
                        onClick={() => onToggleSave(sc.id, sc.title)}
                        className="shrink-0 text-rose-300 hover:underline"
                      >
                        Hapus
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-white/10 bg-[#0b1f1a] p-5 space-y-3">
              <h2 className="font-display text-base font-extrabold text-white flex items-center gap-2">
                <Settings className="h-4 w-4 text-emerald-400" />
                <span>Pengaturan Lemari</span>
              </h2>
              <dl className="space-y-1.5 text-xs">
                <div className="flex justify-between gap-2"><dt className="text-slate-400">Pengelola</dt><dd className="font-semibold text-white">{cabinet.manager}</dd></div>
                <div className="flex justify-between gap-2"><dt className="text-slate-400">Hak Akses</dt><dd className="font-semibold text-white">{cabinet.accessScope}</dd></div>
                <div className="flex justify-between gap-2"><dt className="text-slate-400">Visibilitas</dt><dd className="font-semibold text-emerald-300 capitalize">{cabinet.visibility}</dd></div>
                <div className="flex justify-between gap-2"><dt className="text-slate-400">Status</dt><dd className="font-semibold text-amber-200 uppercase">{cabinet.publishStatus}</dd></div>
                <div className="flex justify-between gap-2"><dt className="text-slate-400">Kata Kunci</dt><dd className="text-slate-200 truncate">{cabinet.keywords.join(', ')}</dd></div>
              </dl>
              <button
                type="button"
                onClick={onEditCabinet}
                className="w-full min-h-[40px] rounded-xl border border-emerald-400/40 bg-emerald-500/15 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25"
              >
                Edit Metadata & Status Publikasi
              </button>
            </section>
          </div>
        )}
      </div>
    </div>
  );
};
