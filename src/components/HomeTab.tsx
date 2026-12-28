import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Bookmark,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clapperboard,
  Disc3,
  ExternalLink,
  Film,
  Flag,
  Gift,
  Globe,
  Heart,
  Landmark,
  LayoutGrid,
  ListMusic,
  MapPin,
  MessageCircle,
  MoreVertical,
  Music2,
  Newspaper,
  Pause,
  Play,
  Plus,
  Radio,
  Search,
  Share2,
  Trophy,
  Tv,
  UserPlus,
  Users,
  Video,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { HOME_FEED_TABS } from '../data/seedData';
import { MUSIC_LIBRARY } from '../data/liveGifts1000';
import { buildGoogleMapsSearchUrl } from '../data/worldCountriesAZ';
import { AddToStoryModal } from './AddToStoryModal';
import { BadgeIcon } from './BadgeIcon';
import { GnMonogram, GoldCoinSvg, RobotMascot } from './BrandAssets';
import { CityPickerModal } from './CityPickerModal';
import { CommentSheetModal } from './CommentSheetModal';
import { CreatorProfileSheet } from './CreatorProfileSheet';
import { DraggableFab } from './DraggableFab';
import { GenvarBrowserView } from './GenvarBrowserView';
import { GenvarCartoonView } from './GenvarCartoonView';
import { GenvarLongVideoView } from './GenvarLongVideoView';
import { GenvarNewsView } from './GenvarNewsView';
import { GenvarTvModal } from './GenvarTvModal';
import { LocalCityFeed } from './LocalCityFeed';
import { MusicDetailModal } from './MusicDetailModal';
import { PublicCommsHubModal } from './PublicCommsModals';
import { ShareSheetModal } from './ShareSheetModal';
import { TrendingSearchModal } from './TrendingSearchModal';
import { HashtagPlaceSearchView } from './HashtagPlaceSearchView';
import { GenvarLiveSuite } from './GenvarLiveSuite';
import { MiniDramaHubView } from './MiniDramaHubView';
import { GenvarCinemaView } from './cinema/GenvarCinemaView';
import { EXTENDED_I18N } from '../utils/featureHelpers';
import { formatCompactNumber, formatRupiah } from '../utils/genvarLogic';
import { soundEngine } from '../utils/soundEngine';
import type {
  AppLanguage,
  BadgeItem,
  ChatThread,
  FeedPost,
  HomeFeedTab,
  NotificationItem,
  StudioPrefill,
  UserProfile,
} from '../types';

interface HomeTabProps {
  posts: FeedPost[];
  badges: BadgeItem[];
  notifications: NotificationItem[];
  contacts: ChatThread[];
  balance: number;
  language: AppLanguage;
  isMuted: boolean;
  selectedCity: string;
  savedSoundIds: string[];
  followedHandles?: string[];
  requestedFeedTab?: HomeFeedTab | null;
  onConsumeRequestedFeedTab?: () => void;
  onToggleFollow?: (handle: string, displayName?: string) => void;
  onOpenStudioLive?: () => void;
  onOpenStudioWithPrefill?: (prefill: StudioPrefill) => void;
  onPublishDramaFeedPost?: (post: FeedPost) => void;
  onBalanceChange?: (delta: number) => void;
  userProfile?: UserProfile;
  onChangeCity: (city: string) => void;
  onToggleSaveSound: (trackTitle: string) => void;
  onUseSoundInStudio: (trackTitle: string) => void;
  onSendPostToContacts: (contactIds: string[], post: FeedPost) => void;
  onOpenAiCopilot: () => void;
  onEarnSearchPoints: (amount: number) => void;
  onToggleLike: (postId: string) => void;
  onToggleSave: (postId: string) => void;
  onAddComment: (
    postId: string,
    text: string,
    opts?: {
      replyToId?: string;
      mediaUrl?: string;
      stickerLabel?: string;
      voiceNoteUrl?: string;
      voiceNoteDuration?: string;
    }
  ) => void;
  onSharePost: (post: FeedPost) => void;
  onOpenCoinModal: () => void;
  onOpenLeaderboard: () => void;
  onOpenExplore?: () => void;
  onOpenCreatorChat?: (creator: { author: string; handle: string }) => void;
  onToggleMute: () => void;
  onMarkNotificationsRead: () => void;
  onVerticalFeedChange?: (isVertical: boolean) => void;
  onOpenToast: (msg: string) => void;
}

type LyricsMode = 'ringkasan' | 'lirik' | 'dengarkan';

const LIVE_ROOMS = [
  { id: 'lv-1', host: 'GENVAR Official', handle: '@genvar.official', title: 'Puncak Perayaan & Bagi Koin Emas Live!', viewers: '18,4 rb', cat: 'Hiburan', grad: ['#064e3b', '#1e3a8a'] },
  { id: 'lv-2', host: 'Sukabumi Kuliner Live', handle: '@sukabumi.eats', title: 'Keliling Pasar Malam & UMKM Lokal', viewers: '4,2 rb', cat: 'Kuliner', grad: ['#9f1239', '#b45309'] },
  { id: 'lv-3', host: 'Studio Musik Nusantara', handle: '@musik.nusantara', title: 'Akustik Malam Request Lagu Kamu', viewers: '7,9 rb', cat: 'Musik', grad: ['#312e81', '#0f766e'] },
  { id: 'lv-4', host: 'GENVARMART Flash Live', handle: '@genvarmart.id', title: 'Gratis Ongkir & Diskon 90% Live Drop', viewers: '12,1 rb', cat: 'Belanja', grad: ['#b91c1c', '#1e293b'] },
];

const MINI_DRAMAS = [
  { id: 'md-1', title: 'Cinta di Kota Sukabumi', eps: '24 Ep', views: '8,2 jt', tag: 'Romantis', grad: ['#881337', '#1e1b4b'] },
  { id: 'md-2', title: 'Jejak Pendiri GENVAR', eps: '16 Ep', views: '5,9 jt', tag: 'Inspirasi', grad: ['#064e3b', '#0f172a'] },
  { id: 'md-3', title: 'Misteri Menara Bandung', eps: '20 Ep', views: '4,4 jt', tag: 'Misteri', grad: ['#1e3a8a', '#312e81'] },
  { id: 'md-4', title: 'Anak Kampung Jadi Bos', eps: '30 Ep', views: '11,3 jt', tag: 'Komedi', grad: ['#b45309', '#7f1d1d'] },
];

const COMMUNITIES = [
  { id: 'cm-1', name: 'Kreator Nusantara Official', members: '148 rb', desc: 'Diskusi editing, kamera HP, & kolaborasi video.', grad: ['#059669', '#0284c7'] },
  { id: 'cm-2', name: 'Warga Sukabumi & Jawa Barat', members: '62 rb', desc: 'Info kuliner, wisata, dan agenda lokal terbaru.', grad: ['#e11d48', '#b45309'] },
  { id: 'cm-3', name: 'UMKM & Seller GENVARMART', members: '94 rb', desc: 'Tips jualan laris, gratis ongkir, & live shopping.', grad: ['#1d4ed8', '#0f766e'] },
  { id: 'cm-4', name: 'Komunitas Kartun & Animasi Dunia', members: '51 rb', desc: 'Karya animator Indonesia, Jepang, & global.', grad: ['#7c3aed', '#0f172a'] },
];

export const HomeTab: React.FC<HomeTabProps> = ({
  posts,
  badges,
  notifications,
  contacts,
  balance,
  language,
  isMuted,
  selectedCity,
  savedSoundIds,
  followedHandles = [],
  requestedFeedTab,
  onConsumeRequestedFeedTab,
  onToggleFollow,
  onOpenStudioLive,
  onOpenStudioWithPrefill,
  onPublishDramaFeedPost,
  onBalanceChange,
  userProfile,
  onChangeCity,
  onToggleSaveSound,
  onUseSoundInStudio,
  onSendPostToContacts,
  onOpenAiCopilot,
  onEarnSearchPoints,
  onToggleLike,
  onToggleSave,
  onAddComment,
  onSharePost,
  onOpenCoinModal,
  onOpenLeaderboard,
  onOpenExplore,
  onOpenCreatorChat,
  onToggleMute,
  onMarkNotificationsRead,
  onVerticalFeedChange,
  onOpenToast,
}) => {
  const t = EXTENDED_I18N[language];
  const [activeFeedTab, setActiveFeedTab] = useState<HomeFeedTab>('saran');
  const [lyricsModes, setLyricsModes] = useState<Record<string, LyricsMode>>({});
  const [playingPostId, setPlayingPostId] = useState<string | null>(null);
  const [commentPostId, setCommentPostId] = useState<string | null>(null);
  const [sharePost, setSharePost] = useState<FeedPost | null>(null);
  const [storyModalOpen, setStoryModalOpen] = useState(false);
  const [musicDetail, setMusicDetail] = useState<{
    title: string;
    artist: string;
    audioUrl?: string;
  } | null>(null);
  const [selectedCreator, setSelectedCreator] = useState<{
    author: string;
    handle: string;
    accentColor: string;
    badgeId?: string;
    location?: string;
  } | null>(null);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const feedAudioRef = useRef<HTMLAudioElement | null>(null);
  const [cityPickerOpen, setCityPickerOpen] = useState(false);
  const [trendingSearchOpen, setTrendingSearchOpen] = useState(false);
  const [searchQ, setSearchQ] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [tvModalOpen, setTvModalOpen] = useState(false);
  const [cinemaOpen, setCinemaOpen] = useState(false);
  const [publicHubOpen, setPublicHubOpen] = useState(false);
  const [headerMenuOpen, setHeaderMenuOpen] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [joinedCommunities, setJoinedCommunities] = useState<Set<string>>(() => new Set(['cm-1']));
  const [activeLiveRoom, setActiveLiveRoom] = useState<(typeof LIVE_ROOMS)[number] | null>(null);
  const [discoveryQuery, setDiscoveryQuery] = useState<string | null>(null);
  const [activeDrama, setActiveDrama] = useState<(typeof MINI_DRAMAS)[number] | null>(null);
  const [dramaEpisode, setDramaEpisode] = useState(1);
  const sliderRef = useRef<HTMLElement | null>(null);

  // === Live Social Feed state (strictly scoped to Saran & Mengikuti) ===
  const isLiveSocialFeed =
    activeFeedTab === 'saran' ||
    activeFeedTab === 'untuk-anda' ||
    activeFeedTab === 'mengikuti';
  const [activePostId, setActivePostId] = useState<string | null>(null);
  const [pausedVideoIds, setPausedVideoIds] = useState<Set<string>>(() => new Set());
  const [expandedCaptionIds, setExpandedCaptionIds] = useState<Set<string>>(() => new Set());
  const [hiddenPostIds, setHiddenPostIds] = useState<Set<string>>(() => new Set());
  const [mutedHandles, setMutedHandles] = useState<Set<string>>(() => new Set());
  const [postMenuId, setPostMenuId] = useState<string | null>(null);
  const [heartBurst, setHeartBurst] = useState<{ postId: string; seq: number } | null>(null);
  const [avatarRipple, setAvatarRipple] = useState<{ postId: string; seq: number } | null>(null);
  const [commentBurst, setCommentBurst] = useState<{ postId: string; seq: number } | null>(null);
  const [saveBurst, setSaveBurst] = useState<{ postId: string; seq: number } | null>(null);
  const [shareBurst, setShareBurst] = useState<{ postId: string; seq: number } | null>(null);
  const cardRefs = useRef<Record<string, HTMLElement | null>>({});
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const lastTapRef = useRef<Record<string, number>>({});
  const feedScrollLockRef = useRef(false);

  React.useEffect(() => {
    if (requestedFeedTab) {
      setActiveFeedTab(requestedFeedTab);
      onConsumeRequestedFeedTab?.();
    }
  }, [requestedFeedTab, onConsumeRequestedFeedTab]);

  const updateSliderArrows = () => {
    const el = sliderRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  React.useEffect(() => {
    updateSliderArrows();
    window.addEventListener('resize', updateSliderArrows);
    return () => window.removeEventListener('resize', updateSliderArrows);
  }, []);

  const scrollChannelSlider = (delta: number) => {
    soundEngine.playClick();
    sliderRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
    window.setTimeout(updateSliderArrows, 280);
  };

  const badgeMap = useMemo(() => new Map(badges.map((b) => [b.id, b])), [badges]);
  const unreadNotifs = notifications.filter((n) => !n.read).length;

  const uniqueCreators = useMemo(() => {
    const seen = new Map<string, { handle: string; author: string; accentColor: string }>();
    for (const p of posts) {
      if (!seen.has(p.handle)) {
        seen.set(p.handle, { handle: p.handle, author: p.author, accentColor: p.accentColor });
      }
    }
    return Array.from(seen.values());
  }, [posts]);

  const followedSet = useMemo(() => new Set(followedHandles), [followedHandles]);

  const visiblePosts = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    if (q) {
      return posts.filter(
        (p) =>
          p.caption.toLowerCase().includes(q) ||
          p.author.toLowerCase().includes(q) ||
          (p.songTitle || '').toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }
    if (activeFeedTab === 'saran' || activeFeedTab === 'untuk-anda') {
      return posts.filter(
        (p) => !hiddenPostIds.has(p.id) && !mutedHandles.has(p.handle)
      );
    }
    if (activeFeedTab === 'mengikuti') {
      return posts.filter(
        (p) => followedSet.has(p.handle) && !hiddenPostIds.has(p.id)
      );
    }
    const list = posts.filter((p) => p.tab === activeFeedTab);
    return list.length > 0 ? list : posts.slice(0, 3);
  }, [posts, activeFeedTab, searchQ, followedSet, hiddenPostIds, mutedHandles]);

  // Keep activePostId aligned with visible posts on Saran / Mengikuti
  React.useEffect(() => {
    if (!isLiveSocialFeed || visiblePosts.length === 0) return;
    if (!activePostId || !visiblePosts.some((p) => p.id === activePostId)) {
      setActivePostId(visiblePosts[0].id);
    }
  }, [isLiveSocialFeed, visiblePosts, activePostId]);

  // Smart IntersectionObserver to detect dominant visible post on Saran / Mengikuti
  React.useEffect(() => {
    if (!isLiveSocialFeed || typeof IntersectionObserver === 'undefined') return;
    const ratios = new Map<string, number>();
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const pid = (entry.target as HTMLElement).dataset.postId;
          if (!pid) continue;
          ratios.set(pid, entry.intersectionRatio);
        }
        let bestId: string | null = null;
        let bestRatio = 0.45;
        ratios.forEach((ratio, pid) => {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = pid;
          }
        });
        if (bestId) setActivePostId(bestId);
      },
      { threshold: [0, 0.25, 0.5, 0.65, 0.85, 1] }
    );

    for (const p of visiblePosts) {
      const el = cardRefs.current[p.id];
      if (el) obs.observe(el);
    }
    return () => obs.disconnect();
  }, [isLiveSocialFeed, visiblePosts]);

  // Smart Autoplay & Pause + Sync Attached Music Track (honors CapCut original volume & autoplay policy)
  React.useEffect(() => {
    const audioEl = feedAudioRef.current;
    if (!isLiveSocialFeed) {
      if (audioEl) audioEl.pause();
      return;
    }
    const syncMedia = () => {
      const tabHidden = typeof document !== 'undefined' && document.hidden;
      const activePost = visiblePosts.find((p) => p.id === activePostId) || visiblePosts[0];
      for (const p of visiblePosts) {
        const vid = videoRefs.current[p.id];
        if (!vid) continue;
        const shouldPlay =
          !tabHidden && p.id === (activePost?.id ?? activePostId) && !pausedVideoIds.has(p.id);
        const origVol = p.soundVolume?.original ?? 100;
        vid.muted = isMuted || origVol <= 0;
        vid.volume = Math.max(0, Math.min(1, origVol / 100));
        if (shouldPlay) {
          vid.play().then(() => {
            setAutoplayBlocked(false);
          }).catch(() => {
            if (!isMuted && origVol > 0) setAutoplayBlocked(true);
          });
        } else {
          vid.pause();
        }
      }

      if (!audioEl) return;
      const hasCustomVideo = Boolean(
        activePost?.mediaUrl &&
          (activePost.mediaKind === 'video' ||
            activePost.mediaUrl.startsWith('data:video/') ||
            (activePost.mediaUrl.startsWith('blob:') && activePost.mediaKind !== 'image'))
      );
      const isPureOriginal =
        !activePost?.musicAudioUrl &&
        (!activePost?.musicTitle || activePost.musicTitle.toLowerCase().includes('suara asli'));
      const musicVol = activePost?.soundVolume?.music ?? (hasCustomVideo && isPureOriginal ? 0 : 80);
      const shouldPlayMusic =
        Boolean(activePost) &&
        !tabHidden &&
        !isMuted &&
        musicVol > 0 &&
        !pausedVideoIds.has(activePost!.id) &&
        !musicDetail &&
        !cinemaOpen &&
        Boolean(activePost?.musicAudioUrl);

      if (shouldPlayMusic && activePost?.musicAudioUrl) {
        if (audioEl.src !== activePost.musicAudioUrl) {
          audioEl.src = activePost.musicAudioUrl;
          audioEl.currentTime = activePost.musicTrim?.startSec ?? 0;
        }
        audioEl.volume = Math.max(0, Math.min(1, musicVol / 100));
        audioEl.play().then(() => {
          setAutoplayBlocked(false);
        }).catch(() => {
          setAutoplayBlocked(true);
        });
      } else {
        audioEl.pause();
      }
    };
    syncMedia();
    document.addEventListener('visibilitychange', syncMedia);
    return () => {
      document.removeEventListener('visibilitychange', syncMedia);
      if (audioEl) audioEl.pause();
    };
  }, [isLiveSocialFeed, visiblePosts, activePostId, pausedVideoIds, isMuted, musicDetail, cinemaOpen]);

  const scrollToFeedStep = (dir: 1 | -1) => {
    if (!isLiveSocialFeed || visiblePosts.length === 0 || feedScrollLockRef.current) return;
    const idx = Math.max(
      0,
      visiblePosts.findIndex((p) => p.id === activePostId)
    );
    const nextIdx = Math.max(0, Math.min(visiblePosts.length - 1, idx + dir));
    const nextPost = visiblePosts[nextIdx];
    if (!nextPost) return;
    const el = cardRefs.current[nextPost.id];
    if (el) {
      feedScrollLockRef.current = true;
      setActivePostId(nextPost.id);
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      window.setTimeout(() => {
        feedScrollLockRef.current = false;
      }, 360);
    }
  };

  // Keyboard navigation on Laptop/Desktop (ArrowUp/ArrowDown, Space Play/Pause, M Mute)
  React.useEffect(() => {
    if (!isLiveSocialFeed) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (commentPostId || sharePost || musicDetail || trendingSearchOpen || tvModalOpen || publicHubOpen) {
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        scrollToFeedStep(1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        scrollToFeedStep(-1);
      } else if (e.key === 'm' || e.key === 'M') {
        onToggleMute();
      } else if (e.key === ' ' && activePostId && videoRefs.current[activePostId]) {
        e.preventDefault();
        setPausedVideoIds((prev) => {
          const next = new Set(prev);
          if (next.has(activePostId)) next.delete(activePostId);
          else next.add(activePostId);
          return next;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const activeCommentPost = useMemo(
    () => posts.find((p) => p.id === commentPostId) || null,
    [posts, commentPostId]
  );

  const isVerticalFeed = !['lokal', 'video-panjang', 'kartun', 'berita', 'browser', 'live', 'mini-drama', 'komunitas', 'teman'].includes(activeFeedTab);

  React.useEffect(() => {
    onVerticalFeedChange?.(isVerticalFeed);
  }, [isVerticalFeed, onVerticalFeedChange]);

  const handleCardTap = (post: FeedPost, isRealVideo: boolean) => {
    const now = Date.now();
    const prev = lastTapRef.current[post.id] || 0;
    lastTapRef.current[post.id] = now;
    if (now - prev < 280) {
      // Double-tap -> heart burst + like (never unlike on double-tap)
      soundEngine.playCoinChime();
      setHeartBurst({ postId: post.id, seq: now });
      if (!post.liked) {
        onToggleLike(post.id);
      }
      window.setTimeout(() => {
        setHeartBurst((cur) => (cur && cur.seq === now ? null : cur));
      }, 720);
      return;
    }
    if (isRealVideo) {
      setPausedVideoIds((old) => {
        const next = new Set(old);
        if (next.has(post.id)) next.delete(post.id);
        else next.add(post.id);
        return next;
      });
    }
  };

  const renderFeedCards = (feedList: FeedPost[]) => (
    <div
      className={`relative space-y-5 sm:py-3 ${
        isLiveSocialFeed ? 'snap-y snap-mandatory scroll-smooth' : ''
      }`}
    >
      {/* Top-Left Reward Gift Badge */}
      <button
        type="button"
        onClick={() => {
          soundEngine.playCoinChime();
          onOpenCoinModal();
        }}
        aria-label="Dapatkan Reward Koin Emas"
        className="sticky top-[104px] left-3 ml-3 sm:ml-4 z-20 inline-flex items-center gap-1.5 rounded-2xl border border-amber-300/60 bg-gradient-to-r from-rose-700/95 via-amber-600/95 to-emerald-700/95 px-2.5 py-1.5 text-white shadow-xl backdrop-blur-md hover:scale-105 transition"
      >
        <Gift className="h-4 w-4 text-amber-200" />
        <span className="text-[10px] font-extrabold leading-tight">Dapatkan Reward</span>
      </button>

      {/* Smooth Desktop/Tablet Up & Down Scroll Controls (only on Saran / Mengikuti) */}
      {isLiveSocialFeed && feedList.length > 1 && (
        <div className="hidden md:flex fixed right-4 top-1/2 -translate-y-1/2 z-20 flex-col gap-2">
          <button
            type="button"
            onClick={() => scrollToFeedStep(-1)}
            aria-label="Postingan sebelumnya"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white shadow-lg backdrop-blur-md hover:bg-emerald-700 hover:scale-105 active:scale-95 transition"
          >
            <ChevronUp className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => scrollToFeedStep(1)}
            aria-label="Postingan berikutnya"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white shadow-lg backdrop-blur-md hover:bg-emerald-700 hover:scale-105 active:scale-95 transition"
          >
            <ChevronDown className="h-5 w-5" />
          </button>
        </div>
      )}

      {/* Active Recommendation Filter Reset Bar */}
      {isLiveSocialFeed && (hiddenPostIds.size > 0 || mutedHandles.size > 0) && (
        <div className="mx-auto max-w-[460px] md:max-w-[520px] xl:max-w-[600px] px-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setHiddenPostIds(new Set());
              setMutedHandles(new Set());
              onOpenToast('Rekomendasi feed direset.');
            }}
            className="w-full rounded-full border border-emerald-400/35 bg-emerald-950/60 py-1.5 text-[11px] font-bold text-emerald-200 hover:bg-emerald-900/70 transition"
          >
            {hiddenPostIds.size + mutedHandles.size} filter aktif · Ketuk untuk reset rekomendasi
          </button>
        </div>
      )}

      {feedList.map((post, idx) => {
        const badge = badgeMap.get(post.authorBadgeId) || badges[0];
        const isLyricsPost = Boolean(post.lyrics && post.lyrics.length > 0 && post.songTitle);
        const mode: LyricsMode = lyricsModes[post.id] || 'lirik';
        const isPlaying = playingPostId === post.id;
        const isFollowed = followedSet.has(post.handle);
        const isRealVideo = Boolean(
          post.mediaUrl &&
            (post.mediaKind === 'video' ||
              post.mediaUrl.startsWith('data:video/') ||
              (post.mediaUrl.startsWith('blob:') && post.mediaKind !== 'image'))
        );
        const isActiveCard = !isLiveSocialFeed || activePostId === post.id || (!activePostId && idx === 0);
        const isVideoPaused = pausedVideoIds.has(post.id);
        const isCaptionExpanded = expandedCaptionIds.has(post.id);
        const showBurst = heartBurst?.postId === post.id;

        return (
          <article
            key={post.id}
            data-post-id={post.id}
            ref={(el) => {
              cardRefs.current[post.id] = el;
            }}
            onClick={(e) => {
              if (!isLiveSocialFeed) return;
              const tgt = e.target as HTMLElement;
              if (tgt.closest('button, a, video, input, textarea')) return;
              handleCardTap(post, isRealVideo);
            }}
            className={`relative mx-auto w-full max-w-[460px] md:max-w-[520px] xl:max-w-[600px] 2xl:max-w-[720px] sm:rounded-3xl overflow-hidden shadow-2xl border transition-all duration-300 ${
              isLiveSocialFeed ? 'snap-center snap-always scroll-mt-[104px]' : ''
            } ${
              isActiveCard
                ? 'border-emerald-400/30 shadow-[0_0_40px_rgba(16,185,129,0.12)]'
                : 'border-white/10 opacity-95'
            } ${isLyricsPost ? 'min-h-[78dvh] bg-black' : 'min-h-[76dvh]'}`}
            style={
              isLyricsPost
                ? {
                    background:
                      'radial-gradient(circle at 20% 15%, rgba(6,78,59,0.45), #000000 45%, rgba(30,58,138,0.22) 95%)',
                  }
                : {
                    background: `linear-gradient(155deg, ${post.gradient[0]}, ${post.gradient[1]}, ${post.gradient[2]})`,
                  }
            }
          >
            {/* Background Media or Robot Mascots */}
            {post.mediaUrl ? (
              isRealVideo ? (
                <video
                  ref={(el) => {
                    videoRefs.current[post.id] = el;
                  }}
                  src={post.mediaUrl}
                  playsInline
                  loop
                  preload="metadata"
                  muted={isMuted}
                  onClick={() => handleCardTap(post, true)}
                  className="absolute inset-0 h-full w-full object-cover cursor-pointer"
                  style={{ filter: post.filterCss || 'none' }}
                />
              ) : (
                <img
                  src={post.mediaUrl}
                  alt={post.caption}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover"
                  style={{ filter: post.filterCss || 'none' }}
                />
              )
            ) : !isLyricsPost ? (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center -translate-y-12 opacity-90">
                <div className="flex items-end gap-4">
                  <RobotMascot variant="emerald" size={88} />
                  <RobotMascot variant="blue" size={84} />
                </div>
              </div>
            ) : null}

            {/* Animated Double-Tap Floating Heart Burst */}
            {showBurst && (
              <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
                <Heart
                  className="h-24 w-24 text-rose-500 fill-rose-500 drop-shadow-[0_0_24px_rgba(244,63,94,0.85)] animate-ping"
                  style={{ animationDuration: '650ms', animationIterationCount: 1 }}
                />
              </div>
            )}

            {/* Real Video Paused Play Icon Overlay */}
            {isLiveSocialFeed && isRealVideo && isVideoPaused && (
              <button
                type="button"
                aria-label="Lanjutkan pemutaran video"
                onClick={() => handleCardTap(post, true)}
                className="absolute inset-0 z-10 flex items-center justify-center bg-black/20"
              >
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-black/55 border border-white/30 text-white backdrop-blur-sm">
                  <Play className="h-8 w-8 fill-white ml-1" />
                </span>
              </button>
            )}

            {/* Dark bottom scrim */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/25" />

            {/* Format Badge + Top-Right Mute/Play Controls for Live Feed */}
            <div className="absolute left-4 top-4 z-20 flex items-center gap-1.5">
              <span className="rounded-full bg-black/55 border border-white/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-200 backdrop-blur-sm">
                {post.category}
              </span>
              {post.tab === 'live' && (
                <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[9px] font-black text-white animate-pulse">
                  LIVE
                </span>
              )}
              {isLiveSocialFeed && isRealVideo && isActiveCard && (
                <span className="rounded-full bg-emerald-600/85 px-2 py-0.5 text-[9px] font-bold text-white">
                  {isVideoPaused ? 'Dijeda' : 'Diputar'}
                </span>
              )}
            </div>

            {isLiveSocialFeed && (isRealVideo || isLyricsPost) && (
              <div className="absolute right-3.5 top-4 z-20 flex items-center gap-1.5">
                {isRealVideo && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setPausedVideoIds((old) => {
                        const next = new Set(old);
                        if (next.has(post.id)) next.delete(post.id);
                        else next.add(post.id);
                        return next;
                      });
                    }}
                    aria-label={isVideoPaused ? 'Putar video' : 'Jeda video'}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-black/55 border border-white/15 text-white backdrop-blur-sm hover:bg-black/80"
                  >
                    {isVideoPaused ? <Play className="h-3.5 w-3.5 fill-white ml-0.5" /> : <Pause className="h-3.5 w-3.5" />}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onToggleMute();
                  }}
                  aria-label={isMuted ? 'Nyalakan suara' : 'Bisukan suara'}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-black/55 border border-white/15 text-white backdrop-blur-sm hover:bg-black/80"
                >
                  {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                </button>
              </div>
            )}

            {/* Lyrics Mode Content */}
            {isLyricsPost ? (
              <div className="relative z-10 flex min-h-[80vh] flex-col px-5 pt-16 pb-28 pr-16">
                <div className="flex items-center gap-3">
                  <div
                    className="rounded-full p-[2px] shadow-[0_0_24px_rgba(16,185,129,0.45)]"
                    style={{ background: 'linear-gradient(90deg, #10b981, #e11d48, #38bdf8)' }}
                  >
                    <div className="rounded-full bg-black/95 px-4 py-1.5">
                      <h2 className="font-display text-sm sm:text-base font-extrabold text-white tracking-tight">
                        {post.songTitle}
                      </h2>
                    </div>
                  </div>
                </div>
                <p className="mt-3 pl-1 font-serif text-sm italic text-amber-200/95">
                  {post.artistName}
                </p>
                <div className="mt-3 flex items-center gap-2">
                  {(
                    [
                      { id: 'ringkasan', label: 'Ringkasan' },
                      { id: 'lirik', label: 'Lirik' },
                      { id: 'dengarkan', label: 'Dengarkan' },
                    ] as const
                  ).map((pill) => {
                    const active = mode === pill.id;
                    return (
                      <button
                        key={pill.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setLyricsModes((prev) => ({ ...prev, [post.id]: pill.id }));
                          if (pill.id === 'dengarkan') {
                            setPlayingPostId((cur) => (cur === post.id ? null : post.id));
                          }
                        }}
                        className={`rounded-full border px-3.5 py-1 text-xs font-bold transition ${
                          active
                            ? 'border-amber-300 bg-white/15 text-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.35)]'
                            : 'border-white/50 bg-transparent text-white hover:border-white'
                        }`}
                      >
                        {pill.label}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-6 flex-1">
                  {mode === 'ringkasan' ? (
                    <div className="rounded-2xl border border-emerald-400/30 bg-emerald-950/45 p-4 backdrop-blur-xs space-y-2">
                      <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                        Ringkasan Audio
                      </p>
                      <p className="text-sm leading-relaxed text-white/95">
                        {post.lyricsSummary}
                      </p>
                    </div>
                  ) : mode === 'dengarkan' ? (
                    <div className="rounded-2xl border border-sky-400/35 bg-slate-950/75 p-5 space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-extrabold text-white">{post.songTitle}</p>
                          <p className="text-xs text-sky-300">{post.artistName}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            setPlayingPostId((cur) => (cur === post.id ? null : post.id));
                          }}
                          aria-label={isPlaying ? 'Jeda lagu' : 'Putar lagu'}
                          className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-600 text-white hover:bg-emerald-500"
                        >
                          {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
                        </button>
                      </div>
                      <div className="flex items-end gap-1.5 h-12">
                        {Array.from({ length: 18 }, (_, i) => (
                          <span
                            key={i}
                            className={`flex-1 rounded-full bg-gradient-to-t from-emerald-500 via-sky-400 to-rose-400 transition-all duration-300 ${
                              isPlaying ? 'animate-pulse' : ''
                            }`}
                            style={{
                              height: isPlaying
                                ? `${30 + ((i * 23) % 70)}%`
                                : `${20 + ((i * 11) % 35)}%`,
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1.5 pb-32 text-[15px] sm:text-base font-extrabold leading-snug text-white tracking-tight">
                      {post.lyrics?.map((line, i) =>
                        line === '' ? (
                          <div key={i} className="h-3" />
                        ) : (
                          <p key={i} className="drop-shadow-[0_1px_6px_rgba(0,0,0,0.8)]">
                            {line}
                          </p>
                        )
                      )}
                    </div>
                  )}
                </div>
              </div>
            ) : null}

            {/* Bottom-Left Creator Caption + Hashtags + Music + Playlist Bar */}
            <div className="absolute bottom-4 left-4 right-16 z-20 space-y-1.5">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSelectedCreator({
                      author: post.author,
                      handle: post.handle,
                      accentColor: post.accentColor,
                      badgeId: post.authorBadgeId,
                      location: post.location,
                    });
                  }}
                  className="font-display text-sm font-extrabold text-white drop-shadow hover:text-emerald-200 hover:underline text-left"
                >
                  {post.author}
                </button>
                {badge && <BadgeIcon badge={badge} size={14} />}
                {isFollowed && (
                  <span className="rounded-full bg-emerald-600/90 px-2 py-0.5 text-[9px] font-bold text-white">
                    Diikuti
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!isLiveSocialFeed) return;
                  setExpandedCaptionIds((old) => {
                    const next = new Set(old);
                    if (next.has(post.id)) next.delete(post.id);
                    else next.add(post.id);
                    return next;
                  });
                }}
                className="text-left block w-full"
              >
                <p
                  className={`text-xs leading-relaxed text-white/90 drop-shadow ${
                    isCaptionExpanded ? '' : 'line-clamp-2'
                  }`}
                >
                  {post.caption}
                </p>
                {isLiveSocialFeed && post.caption.length > 85 && (
                  <span className="text-[10px] font-bold text-emerald-300">
                    {isCaptionExpanded ? 'Ringkas' : 'Selengkapnya'}
                  </span>
                )}
              </button>
              {post.hashtags && post.hashtags.length > 0 && (
                <div className="flex flex-wrap gap-x-1.5 gap-y-0.5">
                  {post.hashtags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setDiscoveryQuery(tag.replace(/^#/, ''));
                      }}
                      className="text-[11px] font-bold text-emerald-200 hover:underline drop-shadow"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              )}
              {/* Clickable Music Name Row */}
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    const lookupTrack = MUSIC_LIBRARY.find((m) =>
                      post.musicTitle.toLowerCase().includes(m.title.toLowerCase())
                    );
                    setMusicDetail({
                      title: post.songTitle || post.musicTitle.split('—')[0].split(' - ')[0].trim(),
                      artist: post.artistName || post.author,
                      audioUrl: post.musicAudioUrl || lookupTrack?.audioUrl,
                    });
                  }}
                  className="inline-flex max-w-[230px] items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-bold text-emerald-100 backdrop-blur-sm hover:bg-black/65"
                >
                  <Music2 className="h-3 w-3 text-emerald-300 shrink-0" />
                  <span className="truncate">{post.musicTitle || 'Suara Asli'}</span>
                </button>
                {autoplayBlocked && isActiveCard && !isMuted && (
                  <button
                    type="button"
                    onClick={() => {
                      setAutoplayBlocked(false);
                      const vid = videoRefs.current[post.id];
                      if (vid) {
                        vid.muted = false;
                        vid.play().catch(() => {});
                      }
                      if (feedAudioRef.current && post.musicAudioUrl) {
                        feedAudioRef.current.src = post.musicAudioUrl;
                        feedAudioRef.current.play().catch(() => {});
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-1 text-[10px] font-extrabold text-white shadow"
                  >
                    <Volume2 className="h-3 w-3" />
                    <span>Ketuk untuk suara</span>
                  </button>
                )}
              </div>
              {post.playlistTitle && (
                <button
                  type="button"
                  onClick={() => onOpenToast(`Membuka ${post.playlistTitle}`)}
                  className="mt-1 flex w-full items-center justify-between rounded-lg bg-black/55 px-2.5 py-1.5 text-[11px] font-semibold text-white/95 backdrop-blur-sm hover:bg-black/75"
                >
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <ListMusic className="h-3.5 w-3.5 text-emerald-300 shrink-0" />
                    <span className="truncate">{post.playlistTitle}</span>
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 text-white/70 shrink-0" />
                </button>
              )}
            </div>

            {/* Right Vertical Interaction Stack */}
            <div className="absolute bottom-5 right-2.5 z-20 flex flex-col items-center gap-3.5">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    if (isLiveSocialFeed) {
                      setPostMenuId((cur) => (cur === post.id ? null : post.id));
                    } else {
                      onOpenToast('Terima kasih, laporan konten diteruskan ke tim moderasi.');
                    }
                  }}
                  aria-label="Opsi konten dan laporan"
                  className="flex flex-col items-center text-white/80 hover:text-white active:scale-95 transition"
                >
                  <Flag className="h-[18px] w-[18px] drop-shadow" />
                </button>
                {postMenuId === post.id && (
                  <div className="absolute right-8 bottom-0 z-30 w-52 rounded-2xl border border-emerald-400/30 bg-[#071512]/95 p-1.5 text-left text-xs text-white shadow-2xl backdrop-blur-lg space-y-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setHiddenPostIds((old) => new Set(old).add(post.id));
                        setPostMenuId(null);
                        onOpenToast('Postingan disembunyikan dari Saran.');
                      }}
                      className="w-full rounded-xl px-3 py-1.5 text-left hover:bg-white/10"
                    >
                      Tidak tertarik
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMutedHandles((old) => new Set(old).add(post.handle));
                        setPostMenuId(null);
                        onOpenToast(`Akun ${post.author} tidak direkomendasikan sementara.`);
                      }}
                      className="w-full rounded-xl px-3 py-1.5 text-left hover:bg-white/10"
                    >
                      Jangan rekomendasikan akun
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPostMenuId(null);
                        onOpenToast('Terima kasih, laporan konten diteruskan ke tim moderasi.');
                      }}
                      className="w-full rounded-xl px-3 py-1.5 text-left text-rose-300 hover:bg-rose-500/15"
                    >
                      Laporkan konten
                    </button>
                  </div>
                )}
              </div>

              <div className="relative">
                {isLiveSocialFeed && avatarRipple?.postId === post.id && (
                  <span
                    key={avatarRipple.seq}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-full border-2 border-emerald-400 gw-feed-avatar-ripple"
                  />
                )}
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    if (isLiveSocialFeed) {
                      setAvatarRipple({ postId: post.id, seq: Date.now() });
                    }
                    setSelectedCreator({
                      author: post.author,
                      handle: post.handle,
                      accentColor: post.accentColor,
                      badgeId: post.authorBadgeId,
                      location: post.location,
                    });
                  }}
                  aria-label={`Lihat profil ${post.author}`}
                  className={`flex h-10 w-10 items-center justify-center rounded-full border-2 border-white font-display text-sm font-extrabold text-white shadow-md ${
                    isLiveSocialFeed ? 'transition-transform active:scale-90 cursor-pointer' : ''
                  }`}
                  style={{ backgroundColor: post.accentColor }}
                >
                  {post.author.slice(0, 1).toUpperCase()}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    if (isLiveSocialFeed) {
                      setAvatarRipple({ postId: post.id, seq: Date.now() });
                    }
                    if (onToggleFollow) {
                      onToggleFollow(post.handle, post.author);
                    } else {
                      onOpenToast(isFollowed ? `Berhenti mengikuti ${post.author}` : `Mengikuti ${post.author}`);
                    }
                  }}
                  aria-label={isFollowed ? `Berhenti mengikuti ${post.author}` : `Ikuti ${post.author}`}
                  className={`absolute -bottom-2 left-1/2 -translate-x-1/2 flex h-[18px] w-[18px] items-center justify-center rounded-full text-white shadow transition ${
                    isFollowed ? 'bg-emerald-600 scale-105' : 'bg-rose-600 hover:scale-110 active:scale-90'
                  }`}
                >
                  {isFollowed ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onToggleLike(post.id);
                }}
                aria-label={`Suka postingan ${post.author}`}
                className="flex flex-col items-center gap-0.5 pt-1 text-white"
              >
                <Heart
                  className={`h-6 w-6 drop-shadow transition ${
                    post.liked ? 'fill-rose-500 text-rose-500 scale-110' : 'text-white'
                  }`}
                />
                <span className="text-[10px] font-bold tabular-nums">
                  {formatCompactNumber(post.likes)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  if (isLiveSocialFeed) {
                    setCommentBurst({ postId: post.id, seq: Date.now() });
                  }
                  setCommentPostId(post.id);
                }}
                aria-label={`Komentar pada ${post.author}`}
                className="flex flex-col items-center gap-0.5 text-white active:scale-90 transition-transform"
              >
                <MessageCircle
                  key={isLiveSocialFeed && commentBurst?.postId === post.id ? commentBurst.seq : 'c'}
                  className={`h-6 w-6 drop-shadow ${
                    isLiveSocialFeed && commentBurst?.postId === post.id ? 'gw-feed-icon-pop text-emerald-200' : ''
                  }`}
                />
                <span className="text-[10px] font-bold tabular-nums">
                  {post.comments.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  if (isLiveSocialFeed && !post.saved) {
                    setSaveBurst({ postId: post.id, seq: Date.now() });
                  }
                  onToggleSave(post.id);
                }}
                aria-label={post.saved ? 'Hapus dari tersimpan' : 'Simpan postingan'}
                className="relative flex flex-col items-center gap-0.5 text-white active:scale-90 transition-transform"
              >
                {isLiveSocialFeed && saveBurst?.postId === post.id && (
                  <span
                    key={`sp-${saveBurst.seq}`}
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-1 h-8 w-8 rounded-full border-2 border-amber-300/90 gw-feed-sparkle"
                  />
                )}
                <Bookmark
                  key={isLiveSocialFeed && saveBurst?.postId === post.id ? saveBurst.seq : 'b'}
                  className={`h-6 w-6 drop-shadow transition ${
                    post.saved ? 'fill-amber-400 text-amber-400' : 'text-white'
                  } ${isLiveSocialFeed && saveBurst?.postId === post.id ? 'gw-feed-icon-pop' : ''}`}
                />
                <span className="text-[10px] font-bold tabular-nums">
                  {formatCompactNumber(post.saves)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  if (isLiveSocialFeed) {
                    setShareBurst({ postId: post.id, seq: Date.now() });
                  }
                  onSharePost(post);
                  setSharePost(post);
                }}
                aria-label="Bagikan postingan"
                className="flex flex-col items-center gap-0.5 text-white active:scale-90 transition-transform"
              >
                <Share2
                  key={isLiveSocialFeed && shareBurst?.postId === post.id ? shareBurst.seq : 's'}
                  className={`h-6 w-6 drop-shadow ${
                    isLiveSocialFeed && shareBurst?.postId === post.id ? 'gw-feed-icon-pop text-sky-300' : ''
                  }`}
                />
                <span className="text-[10px] font-bold tabular-nums">
                  {formatCompactNumber(post.shares)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  const lookupTrack = MUSIC_LIBRARY.find((m) =>
                    post.musicTitle.toLowerCase().includes(m.title.toLowerCase())
                  );
                  setMusicDetail({
                    title: post.songTitle || post.musicTitle.split('—')[0].split(' - ')[0].trim(),
                    artist: post.artistName || post.author,
                    audioUrl: post.musicAudioUrl || lookupTrack?.audioUrl,
                  });
                }}
                aria-label="Buka detail musik dan audio"
                className={`flex h-9 w-9 items-center justify-center rounded-full border-2 border-white/60 bg-gradient-to-tr from-emerald-800 via-slate-900 to-rose-700 transition-transform active:scale-90 ${
                  isActiveCard && (isPlaying || (isRealVideo && !isVideoPaused))
                    ? 'animate-spin gw-feed-disc-spin'
                    : ''
                }`}
                style={{ animationDuration: '9s' }}
              >
                <Disc3 className="h-[18px] w-[18px] text-emerald-200" />
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-[100dvh] bg-[#020605] text-white pb-24 lg:pb-10">
      {/* Clean 2-Row Beranda Header */}
      <header className="sticky top-0 z-30 bg-gradient-to-b from-black via-black/95 to-black/85 backdrop-blur-md border-b border-white/[0.08]">
        {/* Row 1: Ultra-Clean Brand + 3 Balanced Icons */}
        <div className="mx-auto max-w-7xl 2xl:max-w-[1680px] px-3 sm:px-5 h-[48px] sm:h-[52px] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0 shrink-0">
            <GnMonogram size={36} idSuffix="homehdr" className="shrink-0" />
            <span className="font-display text-base sm:text-xl font-black tracking-wide bg-gradient-to-r from-emerald-400 via-rose-500 to-sky-400 bg-clip-text text-transparent whitespace-nowrap">
              GENVAR WORD
            </span>
          </div>

          <div className="relative flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setHeaderMenuOpen(false);
                setTrendingSearchOpen(true);
              }}
              aria-label="Buka pencarian instan"
              className="flex h-9 w-9 items-center justify-center rounded-full text-white hover:bg-white/10 active:scale-95 transition"
            >
              <Search className="h-[19px] w-[19px]" />
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setHeaderMenuOpen(false);
                onOpenLeaderboard();
              }}
              aria-label="Papan Peringkat Dunia"
              className="flex h-9 w-9 items-center justify-center rounded-full text-amber-400 hover:bg-white/10 active:scale-95 transition"
            >
              <Trophy className="h-[19px] w-[19px]" />
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setHeaderMenuOpen((v) => !v);
              }}
              aria-label="Menu cepat lainnya"
              aria-expanded={headerMenuOpen}
              className="relative flex h-9 w-9 items-center justify-center rounded-full text-white hover:bg-white/10 active:scale-95 transition"
            >
              <MoreVertical className="h-[19px] w-[19px]" />
              {unreadNotifs > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-black"
                />
              )}
            </button>

            {headerMenuOpen && (
              <>
                <button
                  type="button"
                  aria-label="Tutup menu cepat"
                  onClick={() => setHeaderMenuOpen(false)}
                  className="fixed inset-0 z-40 cursor-default"
                />
                <div
                  role="menu"
                  aria-label="Menu cepat Beranda"
                  className="absolute right-0 top-11 z-50 w-60 rounded-2xl border border-emerald-400/30 bg-[#071512]/98 p-1.5 text-white shadow-2xl shadow-black/75 backdrop-blur-xl"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      soundEngine.playClick();
                      setHeaderMenuOpen(false);
                      setNotifOpen(true);
                      onMarkNotificationsRead();
                    }}
                    className="flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-bold hover:bg-white/10 transition"
                  >
                    <span className="flex items-center gap-2.5">
                      <Bell className="h-4 w-4 text-rose-400" />
                      <span>Notifikasi</span>
                    </span>
                    {unreadNotifs > 0 && (
                      <span className="rounded-full bg-rose-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                        {unreadNotifs}
                      </span>
                    )}
                  </button>

                  {onOpenExplore && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        soundEngine.playClick();
                        setHeaderMenuOpen(false);
                        onOpenExplore();
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-bold hover:bg-white/10 transition"
                    >
                      <LayoutGrid className="h-4 w-4 text-emerald-400" />
                      <span>Grid 9 Titik (2 Juta Modul)</span>
                    </button>
                  )}

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setHeaderMenuOpen(false);
                      onToggleMute();
                    }}
                    className="flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-bold hover:bg-white/10 transition"
                  >
                    <span className="flex items-center gap-2.5">
                      {isMuted ? (
                        <VolumeX className="h-4 w-4 text-rose-300" />
                      ) : (
                        <Volume2 className="h-4 w-4 text-sky-400" />
                      )}
                      <span>Pengaturan Suara</span>
                    </span>
                    <span className="text-[10px] font-semibold text-white/60">
                      {isMuted ? 'Bisu' : 'Aktif'}
                    </span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Row 2: Smooth Horizontal Channel Slider (← ... →) */}
        <div className="relative mx-auto max-w-7xl 2xl:max-w-[1680px] h-[42px] sm:h-[44px] flex items-center border-t border-white/[0.06]">
          <button
            type="button"
            onClick={() => scrollChannelSlider(-260)}
            aria-label="Geser kanal ke kiri"
            className={`absolute left-0 top-0 bottom-0 z-10 flex w-11 sm:w-12 items-center justify-start pl-2.5 bg-gradient-to-r from-black from-55% via-black/90 to-transparent transition-opacity ${
              canScrollLeft ? 'opacity-100 text-white hover:text-emerald-300' : 'opacity-45 text-white/60'
            }`}
          >
            <ArrowLeft className="h-4 w-4" />
          </button>

          <nav
            ref={sliderRef}
            onScroll={updateSliderArrows}
            aria-label="Kanal Beranda Lengkap"
            className="flex h-full w-full items-center gap-3.5 sm:gap-5 overflow-x-auto scroll-smooth gw-no-scrollbar px-11 sm:px-12"
          >
            {HOME_FEED_TABS.map((tab) => {
              const active = activeFeedTab === tab.id;
              const isLocal = tab.id === 'lokal';
              const displayLabel = isLocal
                ? selectedCity
                : tab.id === 'browser'
                  ? 'Link & Browser'
                  : tab.id === 'kartun'
                    ? 'Kartun'
                    : (t.feedTabs[tab.id] || tab.label);
              const ChannelIcon =
                tab.id === 'video-panjang'
                  ? Film
                  : tab.id === 'kartun'
                    ? Clapperboard
                    : tab.id === 'berita'
                      ? Newspaper
                      : tab.id === 'browser'
                        ? Globe
                        : null;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    if (isLocal && active) {
                      setCityPickerOpen(true);
                    } else {
                      setActiveFeedTab(tab.id);
                    }
                  }}
                  className={`relative shrink-0 whitespace-nowrap py-1.5 text-xs sm:text-[13px] font-bold transition ${
                    active ? 'text-white' : 'text-white/70 hover:text-white'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    {tab.id === 'live' && (
                      <span className="inline-block h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse" />
                    )}
                    {ChannelIcon && (
                      <ChannelIcon
                        className={`h-3.5 w-3.5 ${active ? 'text-emerald-300' : 'text-white/65'}`}
                      />
                    )}
                    <span>{displayLabel}</span>
                    {isLocal && <ChevronDown className="h-3.5 w-3.5 text-white/75" />}
                    {tab.id === 'mengikuti' && followedHandles.length > 0 && (
                      <span className="rounded-full bg-emerald-500/30 px-1.5 py-0 text-[9px] font-extrabold text-emerald-200">
                        {followedHandles.length}
                      </span>
                    )}
                    {tab.id === 'teman' && (
                      <span className="h-1.5 w-1.5 rounded-full bg-rose-500 -mt-2" aria-hidden="true" />
                    )}
                  </span>
                  {active && (
                    <span
                      key={`ind-${tab.id}`}
                      className="absolute bottom-0 left-1/2 h-0.5 w-7 -translate-x-1/2 rounded-full bg-gradient-to-r from-emerald-400 via-white to-sky-400 shadow-[0_0_8px_rgba(52,211,153,0.8)] gw-feed-tab-indicator"
                    />
                  )}
                </button>
              );
            })}

            <span aria-hidden="true" className="h-4 w-px shrink-0 bg-white/15" />

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setCinemaOpen(true);
              }}
              className="shrink-0 whitespace-nowrap py-1.5 inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-bold text-sky-300 hover:text-sky-200 transition"
            >
              <Film className="h-3.5 w-3.5" />
              <span>Cinema</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setTvModalOpen(true);
              }}
              className="shrink-0 whitespace-nowrap py-1.5 inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-bold text-rose-300 hover:text-rose-200 transition"
            >
              <Tv className="h-3.5 w-3.5" />
              <span>GJTV.HD</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setPublicHubOpen(true);
              }}
              className="shrink-0 whitespace-nowrap py-1.5 inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-bold text-emerald-300 hover:text-emerald-200 transition pr-2"
            >
              <Landmark className="h-3.5 w-3.5" />
              <span>Pusat Komunikasi Publik</span>
            </button>
          </nav>

          <button
            type="button"
            onClick={() => scrollChannelSlider(260)}
            aria-label="Geser kanal ke kanan"
            className={`absolute right-0 top-0 bottom-0 z-10 flex w-11 sm:w-12 items-center justify-end pr-2.5 bg-gradient-to-l from-black from-55% via-black/90 to-transparent transition-opacity ${
              canScrollRight ? 'opacity-100 text-white hover:text-emerald-300' : 'opacity-45 text-white/60'
            }`}
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {searchQ && (
          <div className="mx-auto max-w-6xl px-3 sm:px-5 pb-2 pt-1 flex items-center justify-between gap-2 text-xs">
            <span className="truncate text-emerald-200">
              Hasil pencarian: <strong>{searchQ}</strong>
            </span>
            <button
              type="button"
              onClick={() => setSearchQ('')}
              className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-white/20"
            >
              <X className="h-3 w-3" />
              <span>Hapus</span>
            </button>
          </div>
        )}
      </header>

      {/* Main Content Switcher */}
      <div className="mx-auto max-w-7xl 2xl:max-w-[1680px] px-0 sm:px-4">
        {activeFeedTab === 'lokal' ? (
          <LocalCityFeed
            city={selectedCity}
            onOpenCityPicker={() => setCityPickerOpen(true)}
            onOpenToast={onOpenToast}
          />
        ) : activeFeedTab === 'browser' ? (
          <GenvarBrowserView onOpenToast={onOpenToast} />
        ) : activeFeedTab === 'berita' ? (
          <GenvarNewsView
            selectedCity={selectedCity}
            onOpenAiCopilot={onOpenAiCopilot}
            onOpenToast={onOpenToast}
          />
        ) : activeFeedTab === 'kartun' ? (
          <GenvarCartoonView userPosts={posts} onOpenToast={onOpenToast} />
        ) : activeFeedTab === 'video-panjang' ? (
          <GenvarLongVideoView
            userPosts={posts}
            onOpenSearch={() => setTrendingSearchOpen(true)}
            onOpenToast={onOpenToast}
          />
        ) : activeFeedTab === 'live' ? (
          /* Dedicated LIVE Streaming Hub (Blueprint Gambar 5 — Emerald & White) */
          <div className="mx-auto max-w-5xl px-3 sm:px-5 pt-4 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-emerald-400/35 bg-gradient-to-r from-[#022c22] via-[#047857] to-[#10b981] p-4 shadow-xl">
              <div>
                <h2 className="font-display text-base sm:text-lg font-black flex items-center gap-2 text-white">
                  <Radio className="h-5 w-5 text-emerald-200 animate-pulse" />
                  <span>GENVAR LIVE Streaming</span>
                </h2>
                <p className="text-xs text-emerald-50/85">Siaran langsung real-time, Obrolan Suara 9 Kursi, Battle PK &amp; 1.000 Hadiah Virtual.</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onOpenStudioWithPrefill?.({ mode: 'live' });
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-extrabold text-[#047857] shadow-lg hover:bg-emerald-50"
                >
                  <Video className="h-4 w-4" />
                  <span>Siarkan LIVE</span>
                </button>
              </div>
            </div>

            {/* Featured Fullscreen-style LIVE Preview Card (Gambar 5: Belanja LIVE + Ketuk untuk menonton LIVE) */}
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setActiveLiveRoom(LIVE_ROOMS[0]);
              }}
              className="relative flex w-full flex-col justify-between overflow-hidden rounded-3xl border border-emerald-400/40 p-5 text-left text-white shadow-2xl min-h-[210px]"
              style={{ background: 'linear-gradient(135deg, #022c22, #047857, #10b981)' }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-black/40 px-2.5 py-1 text-[10px] font-black">
                  <Radio className="h-3 w-3 text-emerald-300 animate-pulse" /> LIVE · 18,4 rb penonton
                </span>
                <span className="rounded-full bg-[#059669] border border-white/40 px-3 py-1 text-[10px] font-black shadow">
                  Belanja LIVE
                </span>
              </div>
              <div className="my-3 text-center">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-black/35 px-4 py-1.5 text-xs font-extrabold backdrop-blur-md">
                  Ketuk untuk menonton LIVE
                </span>
              </div>
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="text-sm sm:text-base font-black">{LIVE_ROOMS[0].title}</p>
                  <p className="text-[11px] text-emerald-100">{LIVE_ROOMS[0].host} · Liga C4 Top 10%</p>
                </div>
                <span className="rounded-full bg-white/20 px-3 py-1 text-[10px] font-bold">
                  1.000 Hadiah →
                </span>
              </div>
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {LIVE_ROOMS.map((room) => (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setActiveLiveRoom(room);
                  }}
                  className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 text-left hover:border-emerald-400/70 transition"
                >
                  <div
                    className="relative aspect-[4/5] p-3 flex flex-col justify-between"
                    style={{ background: `linear-gradient(155deg, ${room.grad[0]}, ${room.grad[1]})` }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="rounded bg-[#059669] px-2 py-0.5 text-[9px] font-black text-white">LIVE</span>
                      <span className="rounded-full bg-black/60 px-2 py-0.5 text-[9px] font-bold">{room.viewers} penonton</span>
                    </div>
                    <div className="space-y-1">
                      <span className="inline-block rounded-full bg-emerald-500/35 px-2 py-0.5 text-[9px] font-bold">{room.cat}</span>
                      <p className="text-xs font-extrabold leading-snug line-clamp-2">{room.title}</p>
                      <p className="text-[10px] text-white/75">{room.host}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {posts.filter((p) => p.tab === 'live').length > 0 && (
              <div className="pt-2 space-y-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-300">Siaran LIVE Komunitas</h3>
                {renderFeedCards(posts.filter((p) => p.tab === 'live'))}
              </div>
            )}
          </div>
        ) : activeFeedTab === 'mini-drama' ? (
          <MiniDramaHubView
            user={userProfile}
            userPosts={posts.filter((p) => p.tab === 'mini-drama' || p.category === 'Mini Drama')}
            onPublishDramaFeedPost={onPublishDramaFeedPost}
            onOpenLiveForDrama={(title) => {
              onOpenStudioWithPrefill?.({ mode: 'live', tag: `#${title.replace(/\s+/g, '').toLowerCase()}` });
              onOpenToast(`Membuka GENVAR LIVE untuk bedah serial "${title}"!`);
            }}
            onOpenToast={onOpenToast}
          />
        ) : activeFeedTab === 'komunitas' ? (
          /* Dedicated Komunitas Hub */
          <div className="mx-auto max-w-5xl px-3 sm:px-5 pt-4 space-y-4">
            <div className="rounded-3xl border border-sky-400/30 bg-gradient-to-r from-sky-950/90 via-black to-emerald-950/90 p-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base sm:text-lg font-black">Komunitas GENVAR WORD</h2>
                <p className="text-xs text-white/70">Gabung grup hobi, warga lokal, UMKM, &amp; kreator dunia.</p>
              </div>
              <a
                href={buildGoogleMapsSearchUrl(selectedCity)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-500"
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>Peta {selectedCity}</span>
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {COMMUNITIES.map((cm) => {
                const joined = joinedCommunities.has(cm.id);
                return (
                  <div
                    key={cm.id}
                    className="rounded-2xl border border-white/10 bg-white/5 p-4 flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <span
                        className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-white"
                        style={{ background: `linear-gradient(135deg, ${cm.grad[0]}, ${cm.grad[1]})` }}
                      >
                        <Users className="h-4 w-4" />
                      </span>
                      <p className="font-display text-sm font-extrabold text-white">{cm.name}</p>
                      <p className="text-[11px] text-emerald-300 font-bold">{cm.members} anggota</p>
                      <p className="text-xs text-white/70">{cm.desc}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setJoinedCommunities((prev) => {
                          const next = new Set(prev);
                          if (next.has(cm.id)) next.delete(cm.id);
                          else next.add(cm.id);
                          return next;
                        });
                        onOpenToast(joined ? `Keluar dari ${cm.name}` : `Berhasil bergabung ke ${cm.name}!`);
                      }}
                      className={`shrink-0 rounded-full px-3.5 py-1.5 text-[11px] font-extrabold transition ${
                        joined ? 'bg-emerald-600/30 border border-emerald-400/50 text-emerald-200' : 'bg-white text-slate-950 hover:bg-emerald-100'
                      }`}
                    >
                      {joined ? 'Tergabung' : 'Gabung'}
                    </button>
                  </div>
                );
              })}
            </div>

            {posts.filter((p) => p.tab === 'komunitas').length > 0 && (
              <div className="space-y-2 pt-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-sky-300">Diskusi &amp; Postingan Komunitas</h3>
                {renderFeedCards(posts.filter((p) => p.tab === 'komunitas'))}
              </div>
            )}
          </div>
        ) : activeFeedTab === 'teman' ? (
          /* Synced Teman & Mengikuti Directory */
          <div className="mx-auto max-w-4xl px-3 sm:px-5 pt-4 space-y-4">
            <div className="rounded-3xl border border-emerald-400/25 bg-white/5 p-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-black">Teman &amp; Kreator Terhubung</h2>
                <p className="text-xs text-white/70">
                  Anda sedang mengikuti <strong className="text-emerald-300">{followedHandles.length}</strong> kreator · tersinkron di Beranda, Jelajahi, Kotak Masuk &amp; Profil.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveFeedTab('mengikuti')}
                className="rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-500"
              >
                Lihat Feed Mengikuti
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {uniqueCreators.map((cr) => {
                const isFollowed = followedSet.has(cr.handle);
                return (
                  <div
                    key={cr.handle}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-display text-sm font-black text-white border border-white/30"
                        style={{ backgroundColor: cr.accentColor }}
                      >
                        {cr.author.slice(0, 1).toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs sm:text-sm font-extrabold">{cr.author}</p>
                        <p className="truncate text-[11px] text-white/60">{cr.handle}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onToggleFollow?.(cr.handle, cr.author);
                      }}
                      className={`shrink-0 inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[11px] font-bold transition ${
                        isFollowed
                          ? 'border border-emerald-400/50 bg-emerald-600/25 text-emerald-200'
                          : 'bg-rose-600 text-white hover:bg-rose-500'
                      }`}
                    >
                      {isFollowed ? <Check className="h-3 w-3" /> : <UserPlus className="h-3 w-3" />}
                      <span>{isFollowed ? 'Mengikuti' : 'Ikuti'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ) : activeFeedTab === 'mengikuti' && visiblePosts.length === 0 ? (
          <div className="mx-auto max-w-xl px-4 py-12 text-center space-y-4">
            <Users className="mx-auto h-10 w-10 text-emerald-400" />
            <h3 className="font-display text-lg font-black">Belum Ada Postingan yang Diikuti</h3>
            <p className="text-xs text-white/70">
              Ketuk ikon <strong>+</strong> pada foto profil kreator di Beranda atau pilih kreator di bawah agar otomatis muncul di tab Mengikuti.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {uniqueCreators.slice(0, 4).map((cr) => (
                <button
                  key={cr.handle}
                  type="button"
                  onClick={() => onToggleFollow?.(cr.handle, cr.author)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-500"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Ikuti {cr.author}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          renderFeedCards(visiblePosts)
        )}
      </div>

      {/* Draggable Floating Gold Coin Pill (drag anywhere with finger or mouse) */}
      <DraggableFab
        storageKey="gw_fab_coin_pos"
        defaultPos={{
          x: typeof window !== 'undefined' ? Math.max(16, window.innerWidth - 118) : 240,
          y: typeof window !== 'undefined' ? Math.max(130, window.innerHeight - 172) : 440,
        }}
        ariaLabel="Buka hujan koin emas dan tarik dana"
        onClick={() => {
          soundEngine.playCoinChime();
          onOpenCoinModal();
        }}
        className="z-30 flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-600/95 to-yellow-500/95 p-1.5 pr-3 text-slate-950 shadow-2xl ring-2 ring-amber-200/70 hover:brightness-105"
      >
        <GoldCoinSvg size={28} />
        <span className="font-mono text-[11px] font-extrabold tabular-nums pointer-events-none">
          {formatCompactNumber(balance)}
        </span>
      </DraggableFab>

      {/* Active Live Room Overlay — Full GenvarLiveSuite Viewer with 1,000 Gifts */}
      {activeLiveRoom && (
        <GenvarLiveSuite
          user={
            userProfile || {
              name: 'Kreator Nusantara',
              handle: '@kreator.genvar',
              bio: '',
              location: selectedCity,
              followers: 18420,
              following: 264,
              totalLikes: 342900,
              activeBadgeId: 'badge-021',
              avatarColor: '#059669',
              bannerGradient: ['#064e3b', '#1e3a8a', '#881337'],
            }
          }
          balance={balance}
          initialMode="viewer"
          viewerHost={{
            name: activeLiveRoom.host,
            handle: activeLiveRoom.handle,
            title: activeLiveRoom.title,
            viewers: 1842,
            location: selectedCity,
            gradient: [activeLiveRoom.grad[0], activeLiveRoom.grad[1], '#022c22'],
          }}
          onClose={() => setActiveLiveRoom(null)}
          onSwitchMainTab={(m) => {
            setActiveLiveRoom(null);
            onOpenStudioWithPrefill?.({ mode: m });
          }}
          onBalanceChange={onBalanceChange || (() => {})}
          onOpenCoinModal={onOpenCoinModal}
          onOpenToast={onOpenToast}
        />
      )}

      {/* Active Mini Drama Player Overlay */}
      {activeDrama && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-md overflow-hidden rounded-3xl border border-emerald-400/35 bg-zinc-950 shadow-2xl">
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
              <span className="font-display text-sm font-extrabold truncate">{activeDrama.title}</span>
              <button type="button" onClick={() => setActiveDrama(null)} aria-label="Tutup mini drama">
                <X className="h-5 w-5 text-white/75" />
              </button>
            </div>
            <div
              className="aspect-video flex flex-col items-center justify-center gap-2 p-6 text-center"
              style={{ background: `linear-gradient(145deg, ${activeDrama.grad[0]}, ${activeDrama.grad[1]})` }}
            >
              <Play className="h-12 w-12 text-white fill-white/80" />
              <p className="text-sm font-black">Episode {dramaEpisode}</p>
              <p className="text-[11px] text-white/75">{activeDrama.tag} · {activeDrama.views} tayangan</p>
            </div>
            <div className="p-3 flex gap-2 overflow-x-auto gw-no-scrollbar">
              {[1, 2, 3, 4, 5, 6].map((ep) => (
                <button
                  key={ep}
                  type="button"
                  onClick={() => setDramaEpisode(ep)}
                  className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-extrabold ${
                    dramaEpisode === ep ? 'bg-emerald-600 text-white' : 'bg-white/10 text-white/80 hover:bg-white/20'
                  }`}
                >
                  Ep {ep}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <CommentSheetModal
        post={activeCommentPost}
        badges={badges}
        onClose={() => setCommentPostId(null)}
        onAddComment={onAddComment}
        onOpenToast={onOpenToast}
      />
      <ShareSheetModal
        post={sharePost}
        contacts={contacts}
        onClose={() => setSharePost(null)}
        onAddToStory={() => setStoryModalOpen(true)}
        onSendToContacts={onSendPostToContacts}
        onOpenToast={onOpenToast}
      />
      <AddToStoryModal
        isOpen={storyModalOpen}
        onClose={() => setStoryModalOpen(false)}
        onPublishedStory={(msg) => onOpenToast(msg)}
        onOpenToast={onOpenToast}
      />
      <MusicDetailModal
        isOpen={Boolean(musicDetail)}
        trackTitle={musicDetail?.title || 'Hangout Vibes'}
        artistName={musicDetail?.artist || 'Dhalius Music'}
        audioUrl={musicDetail?.audioUrl}
        isSaved={Boolean(musicDetail && savedSoundIds.includes(musicDetail.title))}
        onToggleSave={() => {
          if (musicDetail) onToggleSaveSound(musicDetail.title);
        }}
        onUseSound={(title) => {
          setMusicDetail(null);
          onUseSoundInStudio(title);
        }}
        onClose={() => setMusicDetail(null)}
        onOpenToast={onOpenToast}
      />
      <CreatorProfileSheet
        creator={selectedCreator}
        posts={posts}
        badges={badges}
        isFollowed={Boolean(selectedCreator && followedSet.has(selectedCreator.handle))}
        onToggleFollow={(handle, name) => {
          if (onToggleFollow) onToggleFollow(handle, name);
          else onOpenToast(`Mengikuti ${name}`);
        }}
        onOpenChat={(creator) => {
          setSelectedCreator(null);
          if (onOpenCreatorChat) onOpenCreatorChat(creator);
          else onOpenToast(`Membuka pesan untuk ${creator.author}`);
        }}
        onSelectPost={(postId) => {
          setSelectedCreator(null);
          setActiveFeedTab('saran');
          setActivePostId(postId);
          window.setTimeout(() => {
            cardRefs.current[postId]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 120);
        }}
        onClose={() => setSelectedCreator(null)}
      />
      <audio
        ref={feedAudioRef}
        loop
        onTimeUpdate={(e) => {
          const activePost = visiblePosts.find((p) => p.id === activePostId);
          const trim = activePost?.musicTrim;
          if (trim && trim.endSec > trim.startSec && e.currentTarget.currentTime >= trim.endSec) {
            e.currentTarget.currentTime = trim.startSec;
          }
        }}
        className="hidden"
      />
      <TrendingSearchModal
        isOpen={trendingSearchOpen}
        onClose={() => setTrendingSearchOpen(false)}
        onSubmitSearch={(q) => {
          setSearchQ(q);
          setDiscoveryQuery(q);
        }}
        onOpenAiCopilot={onOpenAiCopilot}
        onEarnPoints={onEarnSearchPoints}
        onOpenToast={onOpenToast}
      />
      <HashtagPlaceSearchView
        isOpen={discoveryQuery !== null}
        initialQuery={discoveryQuery || 'GENVAR'}
        initialTab="Tagar"
        posts={posts}
        onClose={() => setDiscoveryQuery(null)}
        onCreateWithTag={(tag) => {
          setDiscoveryQuery(null);
          onOpenStudioWithPrefill?.({ tag, mode: 'kamera' });
          onOpenToast(`Studio siap merekam dengan tagar ${tag}!`);
        }}
        onCreateWithLocation={(loc) => {
          setDiscoveryQuery(null);
          onOpenStudioWithPrefill?.({ location: loc, mode: 'kamera' });
          onOpenToast(`Studio siap merekam di lokasi "${loc}"!`);
        }}
        onOpenAiCopilot={onOpenAiCopilot}
        onOpenToast={onOpenToast}
      />
      <CityPickerModal
        isOpen={cityPickerOpen}
        currentCity={selectedCity}
        onSelectCity={(city) => {
          onChangeCity(city);
          setActiveFeedTab('lokal');
          onOpenToast(`Menampilkan wilayah & peta ${city}.`);
        }}
        onClose={() => setCityPickerOpen(false)}
        onOpenToast={onOpenToast}
      />

      {notifOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-end bg-black/65"
          role="dialog"
          aria-modal="true"
          aria-label="Notifikasi Real-Time"
        >
          <button
            type="button"
            aria-label="Tutup notifikasi"
            className="flex-1 w-full"
            onClick={() => setNotifOpen(false)}
          />
          <div className="mx-auto w-full max-w-lg rounded-t-3xl bg-white text-slate-900 p-4 pb-6 shadow-2xl max-h-[65vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-display text-sm font-extrabold">Notifikasi Terbaru</h3>
              <span className="text-[11px] font-bold text-emerald-700">
                Saldo: {formatRupiah(balance)}
              </span>
            </div>
            <div className="divide-y divide-slate-100">
              {notifications.map((n) => (
                <div key={n.id} className="py-3 space-y-0.5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-slate-900">{n.title}</p>
                    <span className="text-[10px] text-slate-400">{n.time}</span>
                  </div>
                  <p className="text-xs text-slate-600">{n.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <GenvarTvModal isOpen={tvModalOpen} onClose={() => setTvModalOpen(false)} />
      {cinemaOpen && (
        <div
          className="fixed inset-0 z-[55] overflow-y-auto bg-[#07111f]"
          role="dialog"
          aria-modal="true"
          aria-label="GENVAR Cinema"
        >
          <GenvarCinemaView
            onBack={() => setCinemaOpen(false)}
            onOpenToast={onOpenToast}
          />
        </div>
      )}
      <PublicCommsHubModal
        isOpen={publicHubOpen}
        onClose={() => setPublicHubOpen(false)}
        onOpenToast={onOpenToast}
      />
      {/* Suppress unused import warning on ExternalLink */}
      <span className="hidden" aria-hidden="true"><ExternalLink className="h-0 w-0" /></span>
    </div>
  );
};
