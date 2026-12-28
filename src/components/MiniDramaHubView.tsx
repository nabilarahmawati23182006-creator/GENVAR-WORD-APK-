import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Clapperboard,
  ExternalLink,
  Heart,
  ListVideo,
  MessageCircle,
  Pause,
  Play,
  Plus,
  Radio,
  RefreshCw,
  Search,
  Send,
  Share2,
  SkipForward,
  Sparkles,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import {
  DRAMA_FILTER_CONFIG,
  MINI_DRAMA_PORTALS,
  loadCreatorDramaSeries,
  saveCreatorDramaSeries,
  type DramaPortalLink,
} from '../data/miniDramaData';
import { DramaCreatorStudio } from './DramaCreatorStudio';
import { soundEngine } from '../utils/soundEngine';
import type {
  DramaEpisode,
  DramaFilterKey,
  DramaSeries,
  FeedPost,
  UserProfile,
} from '../types';

type MiniDramaTab = 'semua' | 'wattpad' | 'pinedrama' | 'webtoon' | 'serial';

interface MiniDramaHubViewProps {
  user?: UserProfile;
  userPosts: FeedPost[];
  onPublishDramaFeedPost?: (post: FeedPost) => void;
  onOpenLiveForDrama?: (title: string) => void;
  onOpenToast: (msg: string) => void;
}

const DEFAULT_USER: UserProfile = {
  name: 'Kreator Nusantara',
  handle: '@kreator.genvar',
  bio: '',
  location: 'Sukabumi',
  followers: 18420,
  following: 264,
  totalLikes: 342900,
  activeBadgeId: 'badge-021',
  avatarColor: '#059669',
  bannerGradient: ['#064e3b', '#1e3a8a', '#881337'],
};

export const MiniDramaHubView: React.FC<MiniDramaHubViewProps> = ({
  user = DEFAULT_USER,
  userPosts,
  onPublishDramaFeedPost,
  onOpenLiveForDrama,
  onOpenToast,
}) => {
  const [activeTab, setActiveTab] = useState<MiniDramaTab>('semua');
  const [searchQ, setSearchQ] = useState('');
  const [seriesList, setSeriesList] = useState<DramaSeries[]>(() => loadCreatorDramaSeries());
  const [followedSeriesIds, setFollowedSeriesIds] = useState<string[]>(['ser-sukabumi-love']);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [likedIds, setLikedIds] = useState<string[]>([]);

  // In-App External Portal Viewer (Wattpad / PineDrama / WEBTOON)
  const [activePortal, setActivePortal] = useState<DramaPortalLink | null>(null);
  const [iframeKey, setIframeKey] = useState(0);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [portalComments, setPortalComments] = useState<Record<string, { author: string; text: string }[]>>({
    wattpad: [{ author: 'Siti A.', text: 'Rekomendasi cerita drakor terbaik banget!' }],
    pinedrama: [{ author: 'Raka P.', text: 'Episode vertikalnya bikin nagih nonstop!' }],
    webtoon: [{ author: 'Nabila R.', text: 'The Tiger Next Door wajib baca, gemes parah!' }],
  });
  const [commentInput, setCommentInput] = useState('');

  // Serial Drama Player (Auto-Next 3s + Episode Drawer)
  const [playerSeries, setPlayerSeries] = useState<DramaSeries | null>(null);
  const [playerEpIdx, setPlayerEpIdx] = useState(0);
  const [isPlayingEp, setIsPlayingEp] = useState(true);
  const [epProgress, setEpProgress] = useState(0);
  const [autoNextCountdown, setAutoNextCountdown] = useState<number | null>(null);
  const [episodeDrawerOpen, setEpisodeDrawerOpen] = useState(false);

  // Drama Creator Studio modal
  const [creatorOpen, setCreatorOpen] = useState(false);
  const [creatorPrefill, setCreatorPrefill] = useState<{
    seriesId?: string;
    script?: string;
    filter?: DramaFilterKey;
  }>({});

  const normalizedQ = searchQ.trim().toLowerCase();

  const filteredPortals = useMemo(() => {
    return MINI_DRAMA_PORTALS.filter((p) => {
      if (activeTab !== 'semua' && activeTab !== p.id) return false;
      if (!normalizedQ) return true;
      return (
        p.title.toLowerCase().includes(normalizedQ) ||
        p.subtitle.toLowerCase().includes(normalizedQ) ||
        p.description.toLowerCase().includes(normalizedQ)
      );
    });
  }, [activeTab, normalizedQ]);

  const filteredSeries = useMemo(() => {
    if (activeTab !== 'semua' && activeTab !== 'serial') return [];
    if (!normalizedQ) return seriesList;
    return seriesList.filter(
      (s) =>
        s.title.toLowerCase().includes(normalizedQ) ||
        s.creator.toLowerCase().includes(normalizedQ) ||
        s.genre.toLowerCase().includes(normalizedQ) ||
        s.synopsis.toLowerCase().includes(normalizedQ)
    );
  }, [activeTab, normalizedQ, seriesList]);

  // Simulated episode playback progress & 3-second Auto-Next countdown
  useEffect(() => {
    if (!playerSeries || !isPlayingEp || episodeDrawerOpen) return;
    const t = window.setInterval(() => {
      setEpProgress((p) => {
        if (p >= 100) {
          const hasNext = playerEpIdx + 1 < playerSeries.episodes.length;
          if (hasNext) {
            setAutoNextCountdown((c) => (c === null ? 3 : c));
          } else {
            setIsPlayingEp(false);
          }
          return 100;
        }
        return p + 5;
      });
    }, 500);
    return () => window.clearInterval(t);
  }, [playerSeries, isPlayingEp, playerEpIdx, episodeDrawerOpen]);

  // 3-second countdown tick
  useEffect(() => {
    if (autoNextCountdown === null || !playerSeries) return;
    if (autoNextCountdown <= 0) {
      setAutoNextCountdown(null);
      setPlayerEpIdx((idx) => Math.min(playerSeries.episodes.length - 1, idx + 1));
      setEpProgress(0);
      setIsPlayingEp(true);
      onOpenToast(`Memutar Episode ${playerEpIdx + 2} otomatis!`);
      return;
    }
    const timer = window.setTimeout(() => setAutoNextCountdown((c) => (c !== null ? c - 1 : null)), 1000);
    return () => window.clearTimeout(timer);
  }, [autoNextCountdown, playerSeries, playerEpIdx, onOpenToast]);

  const toggleLike = (id: string) => {
    soundEngine.playClick();
    setLikedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleFav = (id: string) => {
    soundEngine.playClick();
    const exists = favoriteIds.includes(id);
    setFavoriteIds((prev) => (exists ? prev.filter((x) => x !== id) : [...prev, id]));
    onOpenToast(exists ? 'Dihapus dari Favorit Mini Drama.' : 'Disimpan ke Favorit Mini Drama!');
  };

  const toggleFollowSeries = (id: string) => {
    soundEngine.playClick();
    const exists = followedSeriesIds.includes(id);
    setFollowedSeriesIds((prev) => (exists ? prev.filter((x) => x !== id) : [...prev, id]));
    onOpenToast(exists ? 'Berhenti mengikuti serial.' : 'Anda mengikuti serial ini! Notifikasi episode baru aktif.');
  };

  const openDramaPlayer = (series: DramaSeries, startIdx = 0) => {
    soundEngine.playClick();
    setPlayerSeries(series);
    setPlayerEpIdx(startIdx);
    setEpProgress(0);
    setAutoNextCountdown(null);
    setIsPlayingEp(true);
    setEpisodeDrawerOpen(false);
  };

  const handlePublishedDrama = (series: DramaSeries, _ep: DramaEpisode, feedPost?: FeedPost) => {
    const refreshed = loadCreatorDramaSeries();
    setSeriesList(refreshed);
    saveCreatorDramaSeries(refreshed);
    if (feedPost && onPublishDramaFeedPost) {
      onPublishDramaFeedPost(feedPost);
    }
    setActiveTab('serial');
    openDramaPlayer(series, series.episodes.length - 1);
  };

  const activeEpisode = playerSeries ? playerSeries.episodes[playerEpIdx] || playerSeries.episodes[0] : null;
  const currentPortalComments = activePortal ? portalComments[activePortal.id] || [] : [];

  return (
    <div className="mx-auto w-full max-w-5xl px-3 sm:px-5 pt-3 pb-10 space-y-4">
      {/* ── Clean White & Emerald Mini Drama Header (PDF Blueprint 1) ── */}
      <section className="overflow-hidden rounded-3xl border border-emerald-200 bg-white text-slate-900 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#047857] to-[#10b981] text-white shadow">
              <Clapperboard className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h2 className="truncate text-sm sm:text-base font-black tracking-tight text-slate-900">
                GENVAR WORD – MINI DRAMA
              </h2>
              <p className="truncate text-[11px] font-semibold text-[#059669]">
                Portal Drakor, PineDrama, WEBTOON &amp; Studio Serial Kreator
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setCreatorPrefill({});
              setCreatorOpen(true);
            }}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#047857] via-[#059669] to-[#10b981] px-4 py-2 text-xs font-extrabold text-white shadow-md hover:brightness-110 transition"
          >
            <Plus className="h-4 w-4" />
            <span>Buat Serial Drama</span>
          </button>
        </div>

        {/* Search Input */}
        <div className="px-4 pt-3">
          <div className="flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2">
            <Search className="h-4 w-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              placeholder="Cari judul drama, Wattpad Drakor, PineDrama, atau kreator..."
              className="flex-1 bg-transparent text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            {searchQ && (
              <button type="button" onClick={() => setSearchQ('')} className="text-slate-400">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Horizontal Tab Navigation with Emerald Active Underline */}
        <nav className="mt-2 flex items-center gap-5 overflow-x-auto border-b border-slate-100 px-4 scrollbar-hide">
          {(
            [
              ['semua', 'Semua'],
              ['wattpad', 'Cerita Drakor'],
              ['pinedrama', 'PineDrama'],
              ['webtoon', 'Komik Drama'],
              ['serial', 'Serial Kreator'],
            ] as const
          ).map(([key, label]) => {
            const active = activeTab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setActiveTab(key);
                }}
                className={`relative shrink-0 pb-2.5 pt-2 text-xs sm:text-sm transition ${
                  active ? 'font-extrabold text-[#047857]' : 'font-semibold text-slate-500 hover:text-slate-800'
                }`}
              >
                {label}
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-[3px] rounded-full bg-[#059669]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* ── 3 Featured Portal Cards (Emerald Frame #059669) ── */}
        {filteredPortals.length > 0 && (
          <div className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#047857]">
                Portal Resmi Terintegrasi
              </h3>
              <span className="text-[11px] font-semibold text-slate-400">
                Terbuka langsung di dalam aplikasi
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {filteredPortals.map((portal) => {
                const isFav = favoriteIds.includes(portal.id);
                return (
                  <article
                    key={portal.id}
                    className="flex flex-col overflow-hidden rounded-2xl border-2 border-[#059669]/40 bg-white shadow-sm hover:border-[#059669] hover:shadow-md transition"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setActivePortal(portal);
                      }}
                      className="relative flex flex-col justify-between p-4 text-left text-white min-h-[132px]"
                      style={{
                        background: `linear-gradient(135deg, ${portal.gradient[0]}, ${portal.gradient[1]}, ${portal.gradient[2]})`,
                      }}
                    >
                      <div className="flex items-center justify-between gap-2 w-full">
                        <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-black tracking-wide">
                          {portal.badge}
                        </span>
                        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-sm font-black text-[#047857] shadow">
                          {portal.iconText}
                        </span>
                      </div>
                      <div className="mt-3">
                        <p className="text-[10px] font-bold text-emerald-200">{portal.categoryLabel}</p>
                        <h4 className="text-sm font-black leading-snug">{portal.title}</h4>
                        <p className="text-[11px] text-white/85">{portal.subtitle}</p>
                      </div>
                    </button>

                    <div className="flex flex-1 flex-col justify-between gap-3 p-3.5">
                      <p className="text-[11px] leading-relaxed text-slate-600 line-clamp-2">
                        {portal.description}
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            setActivePortal(portal);
                          }}
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#047857] to-[#10b981] py-2 text-xs font-extrabold text-white shadow-sm hover:brightness-110"
                        >
                          <Play className="h-3.5 w-3.5" />
                          <span>Buka di Mini Drama</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleFav(portal.id)}
                          aria-label={`Favorit ${portal.title}`}
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition ${
                            isFav
                              ? 'border-[#059669] bg-emerald-50 text-[#059669]'
                              : 'border-slate-200 text-slate-500 hover:border-emerald-300'
                          }`}
                        >
                          <Bookmark className={`h-4 w-4 ${isFav ? 'fill-[#059669]' : ''}`} />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Serial Drama Kreator Catalog (PDF Blueprint 2) ── */}
        {filteredSeries.length > 0 && (
          <div className="border-t border-slate-100 bg-emerald-50/40 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#047857]">
                  Serial Drama Kreator (Auto-Next Episode)
                </h3>
                <p className="text-[11px] text-slate-500">
                  Lengkap dengan Laci Episode, Teleprompter Kamera &amp; Dukungan LIVE
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCreatorPrefill({});
                  setCreatorOpen(true);
                }}
                className="text-xs font-extrabold text-[#059669] hover:underline"
              >
                + Rekam Episode Baru
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {filteredSeries.map((ser) => {
                const isFollowed = followedSeriesIds.includes(ser.id);
                return (
                  <div
                    key={ser.id}
                    className="overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-sm hover:shadow-md transition"
                  >
                    <button
                      type="button"
                      onClick={() => openDramaPlayer(ser, 0)}
                      className="relative flex aspect-[16/10] w-full flex-col justify-between p-3.5 text-left text-white"
                      style={{
                        background: `linear-gradient(145deg, ${ser.posterGradient[0]}, ${ser.posterGradient[1]}, ${ser.posterGradient[2]})`,
                      }}
                    >
                      <div className="flex items-center justify-between w-full gap-2">
                        <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-black">
                          {ser.genre}
                        </span>
                        <div className="flex items-center gap-1">
                          {ser.linkedLive && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-[#059669] px-2 py-0.5 text-[9px] font-black">
                              <Radio className="h-2.5 w-2.5" /> LIVE
                            </span>
                          )}
                          <span className="rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-bold">
                            {ser.episodes.length} Ep
                          </span>
                        </div>
                      </div>
                      <div>
                        <p className="text-sm font-black leading-snug">{ser.title}</p>
                        <p className="text-[11px] text-white/80">oleh {ser.creator}</p>
                      </div>
                    </button>

                    <div className="p-3 space-y-2.5">
                      <p className="line-clamp-2 text-[11px] text-slate-600">{ser.synopsis}</p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openDramaPlayer(ser, 0)}
                          className="flex flex-1 items-center justify-center gap-1 rounded-full bg-[#059669] py-1.5 text-[11px] font-extrabold text-white hover:bg-[#047857]"
                        >
                          <Play className="h-3 w-3" />
                          <span>Tonton Ep 1</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleFollowSeries(ser.id)}
                          className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-[11px] font-bold ${
                            isFollowed
                              ? 'border-[#059669] bg-emerald-50 text-[#047857]'
                              : 'border-slate-200 text-slate-600'
                          }`}
                        >
                          {isFollowed ? <UserCheck className="h-3 w-3" /> : <UserPlus className="h-3 w-3" />}
                          <span>{isFollowed ? 'Diikuti' : 'Ikuti'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* User-posted Mini Drama Feed Posts */}
      {userPosts.length > 0 && (
        <div className="rounded-3xl border border-emerald-400/25 bg-black/40 p-4 space-y-2">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-300">
            Postingan Mini Drama Terbaru dari Komunitas
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {userPosts.slice(0, 4).map((p) => (
              <div
                key={p.id}
                className="rounded-2xl border border-white/10 bg-white/5 p-3 text-white"
              >
                <p className="text-xs font-extrabold line-clamp-2">{p.caption}</p>
                <p className="mt-1 text-[10px] text-emerald-200">
                  {p.author} · {p.postedAt}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════
          FULL-SCREEN IN-APP MINI DRAMA VIEWER (Wattpad / PineDrama / WEBTOON)
          ════════════════════════════════════════════════════════════════ */}
      {activePortal && (
        <div className="fixed inset-0 z-[72] flex flex-col bg-white text-slate-900">
          {/* Top Control Bar (White-Emerald) */}
          <header className="flex items-center justify-between gap-2 border-b border-emerald-200 bg-white px-3 py-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setActivePortal(null);
                setCommentsOpen(false);
              }}
              aria-label="Kembali ke katalog Mini Drama"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-[#047857] hover:bg-emerald-100"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>

            <div className="min-w-0 flex-1 text-center">
              <p className="truncate text-xs sm:text-sm font-black text-slate-900">
                {activePortal.title}
              </p>
              <p className="truncate text-[10px] font-semibold text-[#059669]">
                In-App Mini Drama Viewer · GENVAR WORD
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setIframeKey((k) => k + 1);
                  onOpenToast('Memuat ulang halaman Mini Drama...');
                }}
                aria-label="Muat ulang"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-[#047857]"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
              <a
                href={activePortal.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Buka langsung tautan resmi"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#059669] text-white hover:bg-[#047857]"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </header>

          {/* Embedded In-App Viewport + Friendly Fallback Banner */}
          <div className="relative flex-1 bg-slate-50 overflow-hidden">
            <iframe
              key={`${activePortal.id}-${iframeKey}`}
              src={activePortal.url}
              title={activePortal.title}
              className="h-full w-full border-0 bg-white"
              sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex w-[92%] max-w-md items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-white/95 px-3 py-2 text-[11px] shadow-lg backdrop-blur-md">
              <span className="truncate font-semibold text-slate-600">
                Jika halaman diblokir browser situs asal:
              </span>
              <a
                href={activePortal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#059669] px-3 py-1 font-extrabold text-white"
              >
                <span>Buka Penuh</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          {/* Bottom GENVAR WORD Interaction Bar: Like | Komentar Komunitas | Favorit | Bagikan */}
          <footer className="flex items-center justify-around border-t border-slate-200 bg-white px-3 py-2.5 shrink-0">
            <button
              type="button"
              onClick={() => toggleLike(activePortal.id)}
              className={`flex flex-col items-center gap-0.5 text-[10px] font-bold ${
                likedIds.includes(activePortal.id) ? 'text-[#059669]' : 'text-slate-600'
              }`}
            >
              <Heart className={`h-5 w-5 ${likedIds.includes(activePortal.id) ? 'fill-[#059669]' : ''}`} />
              <span>Suka</span>
            </button>

            <button
              type="button"
              onClick={() => setCommentsOpen(true)}
              className="flex flex-col items-center gap-0.5 text-[10px] font-bold text-slate-600 hover:text-[#047857]"
            >
              <MessageCircle className="h-5 w-5" />
              <span>Komentar ({currentPortalComments.length})</span>
            </button>

            <button
              type="button"
              onClick={() => toggleFav(activePortal.id)}
              className={`flex flex-col items-center gap-0.5 text-[10px] font-bold ${
                favoriteIds.includes(activePortal.id) ? 'text-[#059669]' : 'text-slate-600'
              }`}
            >
              <Bookmark className={`h-5 w-5 ${favoriteIds.includes(activePortal.id) ? 'fill-[#059669]' : ''}`} />
              <span>Favorit</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onOpenToast(`"${activePortal.title}" dibagikan ke Beranda & Story Anda!`);
              }}
              className="flex flex-col items-center gap-0.5 text-[10px] font-bold text-slate-600 hover:text-[#047857]"
            >
              <Share2 className="h-5 w-5" />
              <span>Bagikan</span>
            </button>
          </footer>

          {/* Community Comments Drawer */}
          {commentsOpen && (
            <div className="fixed inset-0 z-[74] flex items-end justify-center bg-black/45">
              <div className="flex max-h-[60dvh] w-full max-w-lg flex-col rounded-t-3xl bg-white p-4 text-slate-900 shadow-2xl">
                <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2">
                  <h4 className="text-sm font-black">Komentar Komunitas — {activePortal.tabLabel}</h4>
                  <button type="button" onClick={() => setCommentsOpen(false)}>
                    <X className="h-5 w-5 text-slate-500" />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto space-y-2.5 pb-3">
                  {currentPortalComments.map((c, idx) => (
                    <div key={idx} className="rounded-xl bg-slate-50 px-3 py-2 text-xs">
                      <span className="font-extrabold text-[#047857]">{c.author}: </span>
                      <span className="text-slate-700">{c.text}</span>
                    </div>
                  ))}
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const clean = commentInput.trim();
                    if (!clean) return;
                    setPortalComments((prev) => ({
                      ...prev,
                      [activePortal.id]: [
                        ...(prev[activePortal.id] || []),
                        { author: user.name, text: clean },
                      ],
                    }));
                    setCommentInput('');
                  }}
                  className="flex items-center gap-2 pt-2 border-t border-slate-100"
                >
                  <input
                    type="text"
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                    placeholder="Tulis pendapat atau review episode..."
                    className="flex-1 rounded-full bg-slate-100 px-3.5 py-2 text-xs focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-[#059669] text-white"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════
          SERIAL DRAMA PLAYER (Auto-Next 3s + Laci Daftar Episode + LIVE)
          ════════════════════════════════════════════════════════════════ */}
      {playerSeries && activeEpisode && (
        <div className="fixed inset-0 z-[72] flex flex-col bg-[#021710] text-white overflow-hidden">
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(155deg, ${activeEpisode.gradient[0]}, ${activeEpisode.gradient[1]}, ${activeEpisode.gradient[2]})`,
              filter: DRAMA_FILTER_CONFIG[activeEpisode.filterKey].css,
            }}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-transparent to-black/85" />

          {/* Header */}
          <header className="relative z-10 flex items-center justify-between px-4 pt-3">
            <button
              type="button"
              onClick={() => {
                setPlayerSeries(null);
                setAutoNextCountdown(null);
              }}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-black/45 backdrop-blur-md"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="text-center min-w-0 px-2">
              <p className="truncate text-xs font-black">{playerSeries.title}</p>
              <p className="text-[10px] font-bold text-emerald-300">
                Episode {activeEpisode.number} dari {playerSeries.episodes.length} · {activeEpisode.duration}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsPlayingEp((p) => !p)}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-black/45 backdrop-blur-md"
            >
              {isPlayingEp ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
          </header>

          {/* Center Dialog Script & Scene Showcase */}
          <div className="relative z-10 my-auto flex flex-col items-center px-6 text-center space-y-4">
            <span className="rounded-full bg-white/20 px-3 py-1 text-[10px] font-black uppercase tracking-wider backdrop-blur-md">
              {activeEpisode.filterKey} · {activeEpisode.scenes[0] || 'Adegan 1'}
            </span>
            <h3 className="text-xl sm:text-2xl font-black leading-tight drop-shadow">
              Ep {activeEpisode.number}: {activeEpisode.title}
            </h3>
            <p className="max-w-md rounded-2xl bg-black/45 p-4 text-xs sm:text-sm leading-relaxed text-white/95 backdrop-blur-md whitespace-pre-line">
              {activeEpisode.script}
            </p>

            {/* 3-Second Auto-Next Countdown Overlay */}
            {autoNextCountdown !== null && (
              <div className="rounded-2xl border border-emerald-300 bg-[#047857]/95 px-5 py-3 shadow-2xl space-y-2">
                <p className="text-xs font-black">
                  Melanjutkan otomatis ke Episode {playerEpIdx + 2} dalam {autoNextCountdown} detik...
                </p>
                <div className="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAutoNextCountdown(null);
                      setIsPlayingEp(false);
                    }}
                    className="rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAutoNextCountdown(null);
                      setPlayerEpIdx((idx) => Math.min(playerSeries.episodes.length - 1, idx + 1));
                      setEpProgress(0);
                      setIsPlayingEp(true);
                    }}
                    className="rounded-full bg-white px-3 py-1 text-[11px] font-black text-[#047857]"
                  >
                    Putar Sekarang
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Progress + Daftar Episode (Emerald) + Controls */}
          <div className="relative z-10 mt-auto px-4 pb-5 space-y-3">
            {/* Progress Bar */}
            <div className="space-y-1">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/20">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#059669] to-[#10b981] transition-all"
                  style={{ width: `${epProgress}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] font-semibold text-white/75">
                <span>♪ {activeEpisode.musicTitle}</span>
                <span>{epProgress}%</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setEpisodeDrawerOpen(true)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#059669] px-4 py-2.5 text-xs font-black text-white shadow-lg hover:bg-[#047857]"
              >
                <ListVideo className="h-4 w-4" />
                <span>Daftar Episode ({playerSeries.episodes.length})</span>
              </button>

              {playerEpIdx + 1 < playerSeries.episodes.length && (
                <button
                  type="button"
                  onClick={() => {
                    setAutoNextCountdown(null);
                    setPlayerEpIdx((i) => i + 1);
                    setEpProgress(0);
                    setIsPlayingEp(true);
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3.5 py-2.5 text-xs font-bold backdrop-blur-md"
                >
                  <SkipForward className="h-4 w-4" />
                  <span>Berikutnya</span>
                </button>
              )}

              {onOpenLiveForDrama && (
                <button
                  type="button"
                  onClick={() => {
                    const t = playerSeries.title;
                    setPlayerSeries(null);
                    onOpenLiveForDrama(t);
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-emerald-300/60 bg-black/45 px-3 py-2.5 text-xs font-bold text-emerald-200"
                >
                  <Radio className="h-3.5 w-3.5" />
                  <span>LIVE</span>
                </button>
              )}
            </div>
          </div>

          {/* ── Laci Daftar Episode & Ikuti Serial (Clean White-Emerald Drawer) ── */}
          {episodeDrawerOpen && (
            <div className="fixed inset-0 z-[75] flex items-end justify-center bg-black/55">
              <div className="flex max-h-[78dvh] w-full max-w-lg flex-col rounded-t-3xl bg-white p-5 text-slate-900 shadow-2xl">
                <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-200" />
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className="h-16 w-12 shrink-0 rounded-xl shadow"
                      style={{
                        background: `linear-gradient(155deg, ${playerSeries.posterGradient[0]}, ${playerSeries.posterGradient[1]}, ${playerSeries.posterGradient[2]})`,
                      }}
                    />
                    <div className="min-w-0">
                      <h4 className="truncate text-sm font-black text-slate-900">
                        {playerSeries.title}
                      </h4>
                      <p className="text-[11px] font-semibold text-[#059669]">
                        {playerSeries.creator} · {playerSeries.genre}
                      </p>
                      <p className="mt-1 line-clamp-2 text-[11px] text-slate-500">
                        {playerSeries.synopsis}
                      </p>
                    </div>
                  </div>
                  <button type="button" onClick={() => setEpisodeDrawerOpen(false)}>
                    <X className="h-5 w-5 text-slate-500" />
                  </button>
                </div>

                {/* Actions: Ikuti Serial & Buat Drama Serupa */}
                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleFollowSeries(playerSeries.id)}
                    className={`flex flex-1 items-center justify-center gap-1.5 rounded-full py-2 text-xs font-extrabold transition ${
                      followedSeriesIds.includes(playerSeries.id)
                        ? 'border border-[#059669] bg-emerald-50 text-[#047857]'
                        : 'bg-[#059669] text-white'
                    }`}
                  >
                    {followedSeriesIds.includes(playerSeries.id) ? (
                      <>
                        <UserCheck className="h-3.5 w-3.5" />
                        <span>Mengikuti Serial</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="h-3.5 w-3.5" />
                        <span>Ikuti Serial</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const ep = activeEpisode;
                      setEpisodeDrawerOpen(false);
                      setPlayerSeries(null);
                      setCreatorPrefill({
                        script: ep.script,
                        filter: ep.filterKey,
                      });
                      setCreatorOpen(true);
                    }}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-emerald-300 bg-white py-2 text-xs font-extrabold text-[#047857] hover:bg-emerald-50"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Buat Drama Serupa</span>
                  </button>
                </div>

                {/* Episode Grid */}
                <div className="mt-4 flex-1 overflow-y-auto space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                    Pilih Episode
                  </p>
                  <div className="grid grid-cols-1 gap-2">
                    {playerSeries.episodes.map((ep, idx) => {
                      const isCurrent = idx === playerEpIdx;
                      return (
                        <button
                          key={ep.id}
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            setPlayerEpIdx(idx);
                            setEpProgress(0);
                            setAutoNextCountdown(null);
                            setIsPlayingEp(true);
                            setEpisodeDrawerOpen(false);
                          }}
                          className={`flex items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left transition ${
                            isCurrent
                              ? 'border-[#059669] bg-emerald-50/80'
                              : 'border-slate-100 hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-black ${
                                isCurrent ? 'bg-[#059669] text-white' : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {ep.number}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-xs font-extrabold text-slate-900">
                                {ep.title}
                              </p>
                              <p className="text-[10px] text-slate-500">
                                {ep.duration} · {ep.views} tayangan · {ep.postedAt}
                              </p>
                            </div>
                          </div>
                          {isCurrent && (
                            <span className="text-[10px] font-black text-[#059669]">Diputar</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Drama Creator Studio Modal ── */}
      {creatorOpen && (
        <DramaCreatorStudio
          user={user}
          initialSeriesId={creatorPrefill.seriesId}
          initialScript={creatorPrefill.script}
          initialFilter={creatorPrefill.filter}
          onClose={() => setCreatorOpen(false)}
          onPublishDrama={handlePublishedDrama}
          onOpenToast={onOpenToast}
        />
      )}
    </div>
  );
};
