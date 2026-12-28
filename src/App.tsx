/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  INITIAL_CALL_LOGS,
  INITIAL_CHAT_THREADS,
  INITIAL_FEED_POSTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PRODUCTS,
} from './data/seedData';
import {
  generate400Badges,
  getSmartChatReply,
  UI_LABELS_BY_LANG,
} from './utils/genvarLogic';
import { SplashScreen } from './components/SplashScreen';
import { LoginScreen } from './components/LoginScreen';
import { DorrSmokeOverlay } from './components/CanvasEffects';
import { HomeTab } from './components/HomeTab';
import { ExploreTab } from './components/ExploreTab';
import { ShopTab } from './components/ShopTab';
import { StudioTab } from './components/StudioTab';
import { ChatTab } from './components/ChatTab';
import { CallOverlay } from './components/inbox/CallOverlay';
import { useInboxRealtime } from './hooks/useInboxRealtime';
import { useWebRtcCall } from './hooks/useWebRtcCall';
import { useAccountStore } from './hooks/useAccountStore';
import { useSmartSwipeNav } from './hooks/useSmartSwipeNav';
import { ProfileTab } from './components/ProfileTab';
import { GenvarNeonBottomNav } from './components/GenvarNeonBottomNav';
import { GenvarAdaptiveSidebar } from './components/GenvarAdaptiveSidebar';
import { CoinWithdrawModal } from './components/CoinWithdrawModal';
import { AiCopilotModal } from './components/AiCopilotModal';
import { LeaderboardModal } from './components/LeaderboardModal';
import { OnboardingFlowModal } from './components/OnboardingFlowModal';
import { RobotMascot } from './components/BrandAssets';
import { DraggableFab } from './components/DraggableFab';
import { EmailUpdatesModal } from './components/FinalPublishSheets';
import { MobileInstallPill, OfflineIndicator } from './components/PWAInstallBanner';
import { soundEngine } from './utils/soundEngine';
import { EXTENDED_I18N } from './utils/featureHelpers';
import { useDisplayEngine } from './utils/displayEngine';
import type {
  AppPhase,
  AppSettings,
  CallLog,
  CartItem,
  ChatThread,
  FeedPost,
  HomeFeedTab,
  MainTab,
  NotificationItem,
  ProductItem,
  StudioPrefill,
  UserAccountRecord,
  UserProfile,
  WithdrawalRecord,
} from './types';

const STORAGE_KEY = 'genvar_word_state_v1';

const DEFAULT_USER: UserProfile = {
  name: 'Kreator Nusantara',
  handle: '@kreator.genvar',
  bio: 'Berkarya bersama ekosistem GENVAR WORD dari PT GENVAR WORD. Selamat Ulang Tahun 23 Desember 2026: Maju Halus!',
  location: 'Bandung, Jawa Barat',
  followers: 18420,
  following: 264,
  totalLikes: 342900,
  activeBadgeId: 'badge-021',
  avatarColor: '#059669',
  bannerGradient: ['#064e3b', '#1e3a8a', '#881337'],
};

const DEFAULT_SETTINGS: AppSettings = {
  language: 'id',
  privateAccount: false,
  showActivityStatus: true,
  allowMessagesFromEveryone: true,
  reducedMotion: false,
  themeMode: 'emerald-dark',
  savedPattern: [],
  fingerprintEnabled: true,
  faceIdEnabled: true,
};

interface PersistedState {
  user: UserProfile;
  balance: number;
  withdrawals: WithdrawalRecord[];
  posts: FeedPost[];
  products: ProductItem[];
  cart: CartItem[];
  threads: ChatThread[];
  callLogs: CallLog[];
  settings: AppSettings;
  soundMuted?: boolean;
  accounts?: UserAccountRecord[];
  followedHandles?: string[];
}

function loadPersisted(): Partial<PersistedState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<PersistedState>;
  } catch {
    return {};
  }
}

export default function App() {
  const badges = useMemo(() => generate400Badges(), []);

  const initial = useMemo(() => loadPersisted(), []);

  const SESSION_KEY = 'gw_session_active';

  const initialPhase = useMemo<AppPhase>(() => {
    if (typeof window === 'undefined') return 'login';
    const params = new URLSearchParams(window.location.search);
    if (params.get('splash') === '1') return 'splash';
    if (params.get('home') === '1') return 'home';
    try {
      if (localStorage.getItem(SESSION_KEY) === '1') return 'home';
    } catch {
      // ignore storage errors
    }
    return 'login';
  }, []);

  const { display, togglePresentation, exitPresentation } = useDisplayEngine();
  const [phase, setPhase] = useState<AppPhase>(initialPhase);
  const [activeTab, setActiveTab] = useState<MainTab>('beranda');
  const [coinModalOpen, setCoinModalOpen] = useState(false);
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [soundMuted, setSoundMuted] = useState<boolean>(!!initial.soundMuted);
  const [selectedCity, setSelectedCity] = useState<string>('Sukabumi');
  const [savedSoundIds, setSavedSoundIds] = useState<string[]>([]);
  const [homeIsVertical, setHomeIsVertical] = useState<boolean>(true);
  const [homeFeedTarget, setHomeFeedTarget] = useState<HomeFeedTab | null>(null);
  const [studioPrefill, setStudioPrefill] = useState<StudioPrefill | null>(null);
  const [emailPromptOpen, setEmailPromptOpen] = useState(false);
  const [privatePostBanner, setPrivatePostBanner] = useState(false);
  const [followedHandles, setFollowedHandles] = useState<string[]>(
    initial.followedHandles || ['@genvarword.official']
  );
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [accounts, setAccounts] = useState<UserAccountRecord[]>(
    initial.accounts && initial.accounts.length > 0
      ? initial.accounts
      : [
          {
            id: 'acc-1',
            name: (initial.user || DEFAULT_USER).name,
            handle: (initial.user || DEFAULT_USER).handle,
            avatarColor: '#059669',
            activeBadgeId: (initial.user || DEFAULT_USER).activeBadgeId,
          },
          {
            id: 'acc-2',
            name: 'Nabila Rahmawati',
            handle: '@nabila.rahmawati91',
            avatarColor: '#e11d48',
            activeBadgeId: 'badge-042',
          },
        ]
  );

  const [user, setUser] = useState<UserProfile>(initial.user || DEFAULT_USER);
  const [balance, setBalance] = useState<number>(
    typeof initial.balance === 'number' ? initial.balance : 2_750_000
  );
  const [withdrawals, setWithdrawals] = useState<WithdrawalRecord[]>(
    initial.withdrawals || []
  );
  const [posts, setPosts] = useState<FeedPost[]>(
    initial.posts && initial.posts.length > 0 ? initial.posts : INITIAL_FEED_POSTS
  );
  const [products, setProducts] = useState<ProductItem[]>(
    initial.products && initial.products.length > 0 ? initial.products : INITIAL_PRODUCTS
  );
  const [cart, setCart] = useState<CartItem[]>(initial.cart || []);
  const [threads, setThreads] = useState<ChatThread[]>(
    initial.threads && initial.threads.length > 0 ? initial.threads : INITIAL_CHAT_THREADS
  );
  const [callLogs, setCallLogs] = useState<CallLog[]>(
    initial.callLogs && initial.callLogs.length > 0 ? initial.callLogs : INITIAL_CALL_LOGS
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [settings, setSettings] = useState<AppSettings>(initial.settings || DEFAULT_SETTINGS);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  const inbox = useInboxRealtime({
    handle: user.handle,
    name: user.name,
    avatarColor: user.avatarColor,
    onIncomingToast: showToast,
  });

  const rtc = useWebRtcCall({
    meHandle: inbox.meHandle,
    meName: user.name,
    sendSignal: inbox.sendSignal,
    registerSignalListener: inbox.registerSignalListener,
    onToast: showToast,
  });

  const account = useAccountStore(user.handle, user.name);

  // Hydrate permanently saved profile photo, banner & metadata from server account store
  useEffect(() => {
    const p = account.data?.profile;
    if (!p) return;
    setUser((prev) => {
      const nextAvatar = p.avatarUrl || prev.avatarUrl;
      const nextBanner = p.bannerUrl || prev.bannerUrl;
      const nextBio = p.bio || prev.bio;
      const nextLocation = p.location || prev.location;
      if (
        nextAvatar === prev.avatarUrl &&
        nextBanner === prev.bannerUrl &&
        nextBio === prev.bio &&
        nextLocation === prev.location
      ) {
        return prev;
      }
      return {
        ...prev,
        avatarUrl: nextAvatar,
        bannerUrl: nextBanner,
        bio: nextBio,
        location: nextLocation,
      };
    });
  }, [account.data?.profile?.avatarUrl, account.data?.profile?.bannerUrl, account.data?.profile?.bio, account.data?.profile?.location]);

  // Sync theme, font scale, contrast, and language metadata to root element
  useEffect(() => {
    const s = account.data?.settings;
    if (!s) return;
    const root = document.documentElement;
    root.dataset.theme = s.themePreference;
    root.dataset.contrast = s.highContrast ? 'high' : 'normal';
    root.dataset.gwReducedMotion = String(Boolean(s.reducedMotion ?? settings.reducedMotion));
    root.lang = s.language || 'id';
    const scaleMap = { kecil: '14.5px', normal: '16px', besar: '17.5px' };
    root.style.fontSize = scaleMap[s.fontScale] || '16px';
  }, [account.data?.settings?.themePreference, account.data?.settings?.fontScale, account.data?.settings?.highContrast, account.data?.settings?.language, account.data?.settings?.reducedMotion, settings.reducedMotion]);

  // Smooth finger swipe order: Beranda -> Toko -> Kotak Masuk -> Profil (and back)
  const SWIPE_TABS: MainTab[] = ['beranda', 'toko', 'pesan', 'profil'];
  const swipeNav = useSmartSwipeNav({
    enabled: phase === 'home' && activeTab !== 'studio',
    reducedMotion: Boolean(account.data?.settings?.reducedMotion ?? settings.reducedMotion),
    onSwipeLeft: () => {
      const idx = SWIPE_TABS.indexOf(activeTab);
      if (idx >= 0 && idx < SWIPE_TABS.length - 1) setActiveTab(SWIPE_TABS[idx + 1]);
    },
    onSwipeRight: () => {
      const idx = SWIPE_TABS.indexOf(activeTab);
      if (idx > 0) setActiveTab(SWIPE_TABS[idx - 1]);
    },
  });

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 2800);
    return () => clearTimeout(t);
  }, [toastMsg]);

  useEffect(() => {
    soundEngine.setMuted(soundMuted);
  }, [soundMuted]);

  const handleToggleMute = useCallback(() => {
    setSoundMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      if (!next) {
        soundEngine.playClick();
      }
      return next;
    });
  }, []);

  // Persist to localStorage
  useEffect(() => {
    try {
      const payload: PersistedState = {
        user,
        balance,
        withdrawals,
        posts,
        products,
        cart,
        threads,
        callLogs,
        settings,
        soundMuted,
        accounts,
        followedHandles,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota exceeded
    }
  }, [user, balance, withdrawals, posts, products, cart, threads, callLogs, settings, soundMuted, accounts, followedHandles]);

  // Expose state attribute for visual checks
  useEffect(() => {
    document.body.dataset.state = `${phase}:${activeTab}`;
  }, [phase, activeTab]);

  // Keyboard navigation shortcuts for Laptop, Desktop, Smart TV & Projectors
  useEffect(() => {
    if (phase !== 'home') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === 'escape' && display.isPresentation) {
        void exitPresentation();
      } else if (k === 'p') {
        void togglePresentation();
      } else if (k === '1') {
        setActiveTab('beranda');
      } else if (k === '2') {
        setActiveTab('jelajahi');
      } else if (k === '3') {
        setActiveTab('toko');
      } else if (k === '4') {
        setActiveTab('pesan');
      } else if (k === '5') {
        setActiveTab('profil');
      } else if (k === 'c') {
        setActiveTab('studio');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, display.isPresentation, exitPresentation, togglePresentation]);

  const labels = UI_LABELS_BY_LANG[settings.language];
  const extLabels = EXTENDED_I18N[settings.language];

  const handleAuthSuccess = useCallback(
    (provider: string) => {
      soundEngine.playDorrExplosion();
      try {
        localStorage.setItem(SESSION_KEY, '1');
      } catch {
        // ignore storage errors
      }
      setUser((prev) => ({ ...prev, provider }));
      setPhase('home');
      showToast(`Berhasil masuk melalui ${provider || 'GENVAR WORD'}!`);
    },
    [showToast]
  );

  const handleDorrComplete = useCallback(() => {
    try {
      localStorage.setItem(SESSION_KEY, '1');
    } catch {
      // ignore storage errors
    }
    setPhase('home');
    showToast(`Berhasil masuk melalui ${user.provider || 'GENVAR WORD'}!`);
  }, [showToast, user.provider]);

  const handleToggleLike = useCallback((postId: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              liked: !p.liked,
              likes: p.liked ? Math.max(0, p.likes - 1) : p.likes + 1,
            }
          : p
      )
    );
  }, []);

  const handleToggleSave = useCallback(
    (postId: string) => {
      let nextSaved = false;
      setPosts((prev) =>
        prev.map((p) => {
          if (p.id !== postId) return p;
          nextSaved = !p.saved;
          return {
            ...p,
            saved: nextSaved,
            saves: p.saved ? Math.max(0, p.saves - 1) : p.saves + 1,
          };
        })
      );
      showToast(nextSaved ? 'Disimpan ke daftar tersimpan.' : 'Dihapus dari tersimpan.');
    },
    [showToast]
  );

  const handleAddComment = useCallback(
    (
      postId: string,
      text: string,
      opts?: {
        replyToId?: string;
        mediaUrl?: string;
        stickerLabel?: string;
        voiceNoteUrl?: string;
        voiceNoteDuration?: string;
      }
    ) => {
      setPosts((prev) =>
        prev.map((p) => {
          if (p.id !== postId) return p;
          if (opts?.replyToId) {
            return {
              ...p,
              comments: p.comments.map((c) =>
                c.id === opts.replyToId
                  ? {
                      ...c,
                      replies: [
                        ...(c.replies || []),
                        {
                          id: `rep-${Date.now()}`,
                          author: user.name,
                          handle: user.handle,
                          text,
                          timestamp: 'Baru saja',
                          likes: 0,
                          badgeId: user.activeBadgeId,
                        },
                      ],
                    }
                  : c
              ),
            };
          }
          return {
            ...p,
            comments: [
              ...p.comments,
              {
                id: `cmt-${Date.now()}`,
                author: user.name,
                handle: user.handle,
                text,
                timestamp: 'Baru saja',
                likes: 0,
                badgeId: user.activeBadgeId,
                mediaUrl: opts?.mediaUrl,
                stickerLabel: opts?.stickerLabel,
                voiceNoteUrl: opts?.voiceNoteUrl,
                voiceNoteDuration: opts?.voiceNoteDuration,
              },
            ],
          };
        })
      );
      showToast(opts?.replyToId ? 'Balasan berhasil dikirim.' : 'Komentar berhasil dikirim.');
    },
    [showToast, user.activeBadgeId, user.handle, user.name]
  );

  const handleBalanceAdd = useCallback((delta: number) => {
    if (delta > 0) {
      soundEngine.playCoinChime();
    }
    setBalance((prev) => prev + delta);
  }, []);

  const handleWithdrawSubmit = useCallback(
    (record: WithdrawalRecord) => {
      setBalance((prev) => Math.max(0, prev - record.amount));
      setWithdrawals((prev) => [record, ...prev]);
      showToast(`Pencairan ${record.methodName} berhasil!`);
    },
    [showToast]
  );

  const handleAddToCart = useCallback(
    (product: ProductItem) => {
      setCart((prev) => {
        const existing = prev.find((c) => c.product.id === product.id);
        if (existing) {
          return prev.map((c) =>
            c.product.id === product.id ? { ...c, qty: c.qty + 1 } : c
          );
        }
        return [...prev, { product, qty: 1 }];
      });
      showToast(`"${product.title}" ditambahkan ke keranjang.`);
    },
    [showToast]
  );

  const handleUpdateCartQty = useCallback((productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.product.id === productId ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0)
    );
  }, []);

  const handleRemoveFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((c) => c.product.id !== productId));
  }, []);

  const handleCheckout = useCallback(
    (paymentMethod: 'saldo' | 'transfer', total: number): boolean => {
      if (paymentMethod === 'saldo' && total > balance) {
        showToast('Saldo koin tidak mencukupi. Pilih Transfer Bank atau tambah koin.');
        return false;
      }
      if (paymentMethod === 'saldo') {
        setBalance((prev) => Math.max(0, prev - total));
      }
      setCart([]);
      showToast(
        paymentMethod === 'saldo'
          ? 'Pembayaran berhasil dengan Saldo Koin GENVAR WORD!'
          : 'Instruksi Transfer Bank telah dibuat. Pesanan sedang diproses!'
      );
      return true;
    },
    [balance, showToast]
  );

  const handleAddProduct = useCallback((product: ProductItem) => {
    setProducts((prev) => [product, ...prev]);
  }, []);

  const handleToggleFollow = useCallback(
    (handle: string, displayName?: string) => {
      const normalized = handle.startsWith('@') ? handle.toLowerCase() : `@${handle.toLowerCase()}`;
      setFollowedHandles((prev) => {
        const exists = prev.includes(normalized);
        const next = exists ? prev.filter((h) => h !== normalized) : [...prev, normalized];
        setUser((u) => ({
          ...u,
          following: Math.max(0, u.following + (exists ? -1 : 1)),
        }));
        showToast(
          exists
            ? `Berhenti mengikuti ${displayName || normalized}`
            : `Otomatis mengikuti ${displayName || normalized}`
        );
        return next;
      });
    },
    [showToast]
  );

  const handlePublishPost = useCallback(
    (newPost: FeedPost) => {
      setPosts((prev) => [newPost, ...prev]);
      setHomeFeedTarget('saran');
      setActiveTab('beranda');
      setPrivatePostBanner(newPost.privacy === 'Hanya Anda');
      showToast(
        newPost.privacy === 'Hanya Anda'
          ? 'Video pribadi tersimpan! Lihat di profil Anda.'
          : 'Video HD berhasil tayang di Beranda Saran!'
      );
    },
    [showToast]
  );

  const handleOpenStudioWithPrefill = useCallback((prefill: StudioPrefill) => {
    setStudioPrefill(prefill);
    setActiveTab('studio');
  }, []);

  const handleSendMessage = useCallback(
    (
      threadId: string,
      text: string,
      type: 'text' | 'voice' | 'image' | 'sticker',
      extra?: { voiceDuration?: string; imageUrl?: string; stickerId?: string }
    ) => {
      const nowStr = new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      });
      const userMsg = {
        id: `m-${Date.now()}`,
        sender: 'me' as const,
        text,
        timestamp: nowStr,
        type,
        voiceDuration: extra?.voiceDuration,
        imageUrl: extra?.imageUrl,
        stickerId: extra?.stickerId,
      };
      setThreads((prev) =>
        prev.map((t) =>
          t.id === threadId ? { ...t, messages: [...t.messages, userMsg] } : t
        )
      );

      // Smart responsive Indonesian auto-reply
      const thread = threads.find((t) => t.id === threadId);
      const replyName = thread?.name || 'Tim GENVAR';
      setTimeout(() => {
        const replyMsg = {
          id: `mr-${Date.now()}`,
          sender: 'other' as const,
          text: getSmartChatReply(text, replyName),
          timestamp: new Date().toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
          }),
          type: 'text' as const,
        };
        setThreads((prev) =>
          prev.map((t) =>
            t.id === threadId ? { ...t, messages: [...t.messages, replyMsg] } : t
          )
        );
      }, 650);
    },
    [threads]
  );

  const handleStartCallLog = useCallback((name: string, type: 'suara' | 'video') => {
    setCallLogs((prev) => [
      {
        id: `call-${Date.now()}`,
        name,
        type,
        direction: 'keluar',
        timestamp: 'Baru saja',
        duration: 'Berlangsung',
        accentColor: '#10b981',
      },
      ...prev,
    ]);
  }, []);

  const isHandlingPopStateRef = useRef(false);
  const openModalStateRef = useRef({
    coinModalOpen: false,
    copilotOpen: false,
    leaderboardOpen: false,
    onboardingOpen: false,
    emailPromptOpen: false,
  });
  useEffect(() => {
    openModalStateRef.current = {
      coinModalOpen,
      copilotOpen,
      leaderboardOpen,
      onboardingOpen,
      emailPromptOpen,
    };
  }, [coinModalOpen, copilotOpen, leaderboardOpen, onboardingOpen, emailPromptOpen]);

  // Android Back Button & Browser History support:
  // closes open modals first, then walks back across tabs before exiting the app.
  useEffect(() => {
    if (typeof window === 'undefined' || phase !== 'home') return;
    const validTabs: MainTab[] = ['beranda', 'jelajahi', 'toko', 'studio', 'pesan', 'profil'];

    const currentState = window.history.state as { gwTab?: string } | null;
    if (!currentState || !currentState.gwTab) {
      window.history.replaceState({ gwTab: activeTab }, '');
    }

    const onPopState = (ev: PopStateEvent) => {
      const m = openModalStateRef.current;
      if (m.onboardingOpen) {
        setOnboardingOpen(false);
        window.history.pushState({ gwTab: activeTab }, '');
        return;
      }
      if (m.copilotOpen) {
        setCopilotOpen(false);
        window.history.pushState({ gwTab: activeTab }, '');
        return;
      }
      if (m.leaderboardOpen) {
        setLeaderboardOpen(false);
        window.history.pushState({ gwTab: activeTab }, '');
        return;
      }
      if (m.coinModalOpen) {
        setCoinModalOpen(false);
        window.history.pushState({ gwTab: activeTab }, '');
        return;
      }
      if (m.emailPromptOpen) {
        setEmailPromptOpen(false);
        window.history.pushState({ gwTab: activeTab }, '');
        return;
      }

      const targetTab = (ev.state as { gwTab?: string } | null)?.gwTab;
      if (targetTab && validTabs.includes(targetTab as MainTab)) {
        isHandlingPopStateRef.current = true;
        setActiveTab(targetTab as MainTab);
      } else if (activeTab !== 'beranda') {
        isHandlingPopStateRef.current = true;
        setActiveTab('beranda');
      }
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [phase, activeTab]);

  useEffect(() => {
    if (typeof window === 'undefined' || phase !== 'home') return;
    if (isHandlingPopStateRef.current) {
      isHandlingPopStateRef.current = false;
      return;
    }
    const currentState = window.history.state as { gwTab?: string } | null;
    if (currentState?.gwTab !== activeTab) {
      window.history.pushState({ gwTab: activeTab }, '');
    }
  }, [activeTab, phase]);

  if (phase === 'splash') {
    return (
      <>
        <OfflineIndicator />
        <SplashScreen onFinish={() => setPhase('login')} />
      </>
    );
  }

  if (phase === 'login' || phase === 'dorr') {
    return (
      <>
        <OfflineIndicator />
        <LoginScreen
          language={settings.language}
          savedPattern={settings.savedPattern}
          isMuted={soundMuted}
          onToggleMute={handleToggleMute}
          onAuthSuccess={handleAuthSuccess}
        />
        {phase === 'dorr' && <DorrSmokeOverlay onComplete={handleDorrComplete} />}
      </>
    );
  }

  const totalUnreadChat = inbox.totalUnreadBadge;

  const handleSharePost = (post: FeedPost) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === post.id ? { ...p, shares: p.shares + 1 } : p))
    );
    showToast(`Tautan postingan ${post.author} siap dibagikan!`);
  };

  const handleSwitchAccount = (account: UserAccountRecord) => {
    setUser((prev) => ({
      ...prev,
      name: account.name,
      handle: account.handle,
      avatarColor: account.avatarColor,
      activeBadgeId: account.activeBadgeId,
    }));
    showToast(`Beralih ke akun ${account.handle.replace(/^@/, '')}`);
  };

  const handleCompleteOnboarding = (payload: { name: string; birthDate: string }) => {
    const cleanHandle = `@${payload.name.toLowerCase().replace(/[^a-z0-9]+/g, '.')}`.replace(/\.$/, '');
    const newAcc: UserAccountRecord = {
      id: `acc-${Date.now()}`,
      name: payload.name,
      handle: cleanHandle,
      birthDate: payload.birthDate,
      avatarColor: '#059669',
      activeBadgeId: 'badge-021',
    };
    setAccounts((prev) => [newAcc, ...prev]);
    handleSwitchAccount(newAcc);
    setOnboardingOpen(false);
    setActiveTab('profil');
    showToast(`Akun baru ${newAcc.name} berhasil dibuat!`);
  };

  return (
    <div className="relative min-h-[100dvh] w-full bg-[#020605] transition-[padding] duration-300">
      <OfflineIndicator />
      <MobileInstallPill onInstalledToast={showToast} />
      {/* Adaptive Desktop / Ultrawide / Smart TV Sidebar Rail */}
      {!display.isPresentation && (
        <GenvarAdaptiveSidebar
          activeTab={activeTab}
          unreadCount={totalUnreadChat}
          display={display}
          labels={{
            beranda: labels.nav.beranda,
            toko: labels.nav.toko,
            kotakMasuk: 'Kotak Masuk',
            profil: labels.nav.profil,
          }}
          onSelectTab={(tab) => setActiveTab(tab)}
          onOpenAiCopilot={() => setCopilotOpen(true)}
          onOpenCoinModal={() => {
            soundEngine.playCoinChime();
            setCoinModalOpen(true);
          }}
          onOpenLeaderboard={() => setLeaderboardOpen(true)}
          onTogglePresentation={() => {
            void togglePresentation();
          }}
        />
      )}

      {/* Tampilan Otomatis runs seamlessly without floating "Keluar Presentasi" text */}

      {/* Active Tab Content */}
      <main
        className="gw-stage-shell min-h-[100dvh] w-full transition-[padding] duration-300"
        style={{
          paddingLeft: display.navMode === 'sidebar' && !display.isPresentation ? 'var(--gw-sidebar-w)' : undefined,
          ...swipeNav.dragStyle,
        }}
        {...swipeNav.handlers}
      >
        {activeTab === 'beranda' && (
          <HomeTab
            posts={posts}
            badges={badges}
            notifications={notifications}
            contacts={threads}
            balance={balance}
            language={settings.language}
            isMuted={soundMuted}
            selectedCity={selectedCity}
            savedSoundIds={savedSoundIds}
            followedHandles={followedHandles}
            requestedFeedTab={homeFeedTarget}
            onConsumeRequestedFeedTab={() => setHomeFeedTarget(null)}
            onToggleFollow={handleToggleFollow}
            onChangeCity={(city) => {
              setSelectedCity(city);
              setUser((prev) => ({ ...prev, location: city }));
            }}
            onToggleSaveSound={(title) => {
              setSavedSoundIds((prev) =>
                prev.includes(title) ? prev.filter((x) => x !== title) : [...prev, title]
              );
            }}
            onUseSoundInStudio={(title) => {
              handleOpenStudioWithPrefill({ soundTitle: title, mode: 'kamera' });
              showToast(`Suara "${title}" siap digunakan di Studio Kamera!`);
            }}
            onOpenStudioWithPrefill={handleOpenStudioWithPrefill}
            onPublishDramaFeedPost={handlePublishPost}
            onBalanceChange={handleBalanceAdd}
            userProfile={user}
            onSendPostToContacts={(contactIds, post) => {
              contactIds.forEach((cid) =>
                handleSendMessage(
                  cid,
                  `Lihat postingan dari ${post.author}: "${post.caption.slice(0, 60)}..."`,
                  'text'
                )
              );
              showToast(`Postingan dikirim ke ${contactIds.length} kontak!`);
            }}
            onOpenAiCopilot={() => setCopilotOpen(true)}
            onEarnSearchPoints={(pts) => {
              setBalance((prev) => prev + pts);
              showToast(`+${pts} poin misi pencarian ditambahkan ke saldo koin Anda!`);
            }}
            onToggleLike={handleToggleLike}
            onToggleSave={handleToggleSave}
            onAddComment={handleAddComment}
            onSharePost={handleSharePost}
            onOpenCoinModal={() => {
              soundEngine.playCoinChime();
              setCoinModalOpen(true);
            }}
            onOpenLeaderboard={() => setLeaderboardOpen(true)}
            onOpenExplore={() => setActiveTab('jelajahi')}
            onOpenCreatorChat={(creator) => {
              setThreads((prev) => {
                if (prev.some((t) => t.handleOrPhone === creator.handle)) return prev;
                return [
                  {
                    id: `thr-${Date.now()}`,
                    section: 'masuk',
                    name: creator.author,
                    handleOrPhone: creator.handle,
                    accentColor: '#059669',
                    online: true,
                    unread: 0,
                    messages: [],
                  },
                  ...prev,
                ];
              });
              setActiveTab('pesan');
              showToast(`Membuka obrolan dengan ${creator.author}.`);
            }}
            onOpenStudioLive={() => handleOpenStudioWithPrefill({ mode: 'live' })}
            onToggleMute={handleToggleMute}
            onMarkNotificationsRead={() =>
              setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
            }
            onVerticalFeedChange={setHomeIsVertical}
            onOpenToast={showToast}
          />
        )}

        {activeTab === 'jelajahi' && (
          <ExploreTab
            posts={posts}
            language={settings.language}
            followedHandles={followedHandles}
            onToggleFollow={handleToggleFollow}
            onBackToHome={() => setActiveTab('beranda')}
            onOpenToast={showToast}
          />
        )}

        {activeTab === 'toko' && (
          <ShopTab
            products={products}
            cart={cart}
            badges={badges}
            user={user}
            balance={balance}
            language={settings.language}
            onAddToCart={handleAddToCart}
            onUpdateCartQty={handleUpdateCartQty}
            onCheckout={(method, total) =>
              handleCheckout(method === 'saldo' ? 'saldo' : 'transfer', total)
            }
            onAddProduct={handleAddProduct}
            onOpenToast={showToast}
          />
        )}

        {activeTab === 'studio' && (
          <StudioTab
            user={user}
            language={settings.language}
            balance={balance}
            initialPrefill={studioPrefill}
            onConsumePrefill={() => setStudioPrefill(null)}
            onPublish={handlePublishPost}
            onPublishedShowEmailPrompt={(priv) => {
              setPrivatePostBanner(priv === 'Hanya Anda');
              setEmailPromptOpen(true);
            }}
            onCloseToHome={() => setActiveTab('beranda')}
            onBalanceChange={handleBalanceAdd}
            onOpenCoinModal={() => {
              soundEngine.playCoinChime();
              setCoinModalOpen(true);
            }}
            onOpenToast={showToast}
          />
        )}

        {activeTab === 'pesan' && (
          <ChatTab
            inbox={inbox}
            rtc={rtc}
            badges={badges}
            products={products}
            language={settings.language}
            onJumpToPost={() => {
              setActiveTab('beranda');
              showToast('Membuka postingan di Beranda.');
            }}
            onGoToShopOrders={() => {
              setActiveTab('toko');
              showToast('Membuka Toko GENVARMART untuk melanjutkan pesanan.');
            }}
            onOpenToast={showToast}
          />
        )}

        {activeTab === 'profil' && (
          <ProfileTab
            user={user}
            badges={badges}
            posts={posts}
            products={products}
            settings={settings}
            balance={balance}
            accounts={accounts}
            accountData={account.data}
            exportUrl={account.exportUrl}
            display={display}
            onTogglePresentation={() => {
              void togglePresentation();
            }}
            onUpdateProfile={(patch) => setUser((prev) => ({ ...prev, ...patch }))}
            onSaveProfileFull={async (patch) => {
              const payload = await account.updateProfile(patch);
              setUser((prev) => ({
                ...prev,
                name: payload.profile.name,
                handle: payload.profile.handle,
                bio: payload.profile.bio,
                location: payload.profile.location,
                avatarUrl: payload.profile.avatarUrl ?? prev.avatarUrl,
                bannerUrl: payload.profile.bannerUrl ?? prev.bannerUrl,
              }));
            }}
            onUpdateSettings={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
            onUpdateAccountSettings={async (patch) => {
              await account.updateSettings(patch);
            }}
            onClearCache={async () => {
              await account.clearCache();
            }}
            onAddHighlight={async (label, description, color) => {
              await account.addHighlight(label, description, color);
            }}
            onToggleCloseFriend={async (h, n) => {
              await account.toggleCloseFriend(h, n);
            }}
            onToggleBlocked={async (h, n) => {
              await account.toggleBlocked(h, n);
            }}
            onMarkActivitiesRead={async (id) => {
              await account.markActivitiesRead(id);
            }}
            onDeleteActivity={async (id) => {
              await account.deleteActivity(id);
            }}
            onToggle2FA={async () => {
              await account.toggle2FA();
            }}
            onRevokeSession={async (id) => {
              await account.revokeSession(id);
            }}
            onSetDeactivated={async (flag) => {
              await account.setDeactivated(flag);
            }}
            onAddOfflineVideo={async (title, creator, sizeMb) => {
              await account.addOfflineVideo(title, creator, sizeMb);
            }}
            onRemoveOfflineVideo={async (id) => {
              await account.removeOfflineVideo(id);
            }}
            onSetWalletPin={async (pin) => {
              await account.setWalletPin(pin);
            }}
            onExecuteWalletTx={async (input) => {
              const res = await account.executeWalletTx(input);
              return { transaction: res.transaction, duplicate: res.duplicate };
            }}
            onAddSavedBank={async (input) => {
              await account.addSavedBank(input);
            }}
            onDeleteSavedBank={async (id) => {
              await account.deleteSavedBank(id);
            }}
            onSwitchAccount={handleSwitchAccount}
            onAddAccount={() => setOnboardingOpen(true)}
            onOpenCoinModal={() => {
              soundEngine.playCoinChime();
              setCoinModalOpen(true);
            }}
            onOpenStudioTab={() => setActiveTab('studio')}
            onOpenShopTab={() => setActiveTab('toko')}
            onInstantCoinReceive={(amt) => {
              setBalance((prev) => prev + amt);
              showToast(`Berhasil menerima koin instan +Rp ${amt.toLocaleString('id-ID')}!`);
            }}
            onLogout={() => {
              try {
                localStorage.removeItem(SESSION_KEY);
              } catch {
                // ignore storage errors
              }
              setPhase('login');
            }}
            onOpenToast={showToast}
          />
        )}
      </main>

      {/* Official GENVAR WORD 3D Chrome & Tri-Color Neon Glass Bottom Navigation Bar */}
      <GenvarNeonBottomNav
        activeTab={activeTab}
        unreadCount={totalUnreadChat}
        labels={{
          beranda: labels.nav.beranda,
          toko: labels.nav.toko,
          kotakMasuk: 'Kotak Masuk',
          profil: labels.nav.profil,
        }}
        onSelectTab={(tab) => setActiveTab(tab)}
      />

      {/* Draggable Floating 2-Robot Assistant Button (GENVAR AI Co-Pilot) */}
      {activeTab !== 'studio' && (
        <DraggableFab
          storageKey="gw_fab_ai_pos"
          defaultPos={{
            x: 16,
            y:
              typeof window !== 'undefined'
                ? Math.max(120, window.innerHeight - (activeTab === 'beranda' && homeIsVertical ? 176 : 160))
                : 460,
          }}
          ariaLabel={extLabels.copilotTitle}
          onClick={() => {
            soundEngine.playClick();
            setCopilotOpen(true);
          }}
          className="z-30 lg:hidden flex items-center gap-1.5 rounded-full border border-emerald-400/55 bg-gradient-to-r from-[#064e3b]/95 via-[#0b2f45]/95 to-[#1e3a8a]/95 p-1 sm:pr-3 text-white shadow-2xl shadow-emerald-950/60 backdrop-blur-md hover:brightness-110"
        >
          <span className="flex items-center -space-x-2 pointer-events-none">
            <RobotMascot variant="emerald" size={28} />
            <RobotMascot variant="blue" size={24} />
          </span>
          <span className="hidden sm:inline font-display text-xs font-extrabold tracking-wide text-emerald-100 pointer-events-none">
            AI Co-Pilot
          </span>
        </DraggableFab>
      )}

      {/* Gold Coin Rain & Bank/E-Wallet Withdraw Modal */}
      <CoinWithdrawModal
        isOpen={coinModalOpen}
        balance={balance}
        withdrawals={withdrawals}
        onClose={() => setCoinModalOpen(false)}
        onBalanceAdd={handleBalanceAdd}
        onWithdrawSubmit={handleWithdrawSubmit}
      />

      {/* Global Leaderboard Modal */}
      <LeaderboardModal
        isOpen={leaderboardOpen}
        language={settings.language}
        user={user}
        balance={balance}
        badges={badges}
        products={products}
        onClose={() => setLeaderboardOpen(false)}
      />

      {/* Robot Asisten Pintar (GENVAR AI Co-Pilot) Modal */}
      <AiCopilotModal
        isOpen={copilotOpen}
        language={settings.language}
        onClose={() => setCopilotOpen(false)}
        onOpenToast={showToast}
      />

      {/* Refs 14 & 15: Account Onboarding & Registration Flow */}
      <OnboardingFlowModal
        isOpen={onboardingOpen}
        onClose={() => setOnboardingOpen(false)}
        onComplete={handleCompleteOnboarding}
      />

      {/* Private video notice banner (Layar 7 Final) */}
      {privatePostBanner && activeTab === 'beranda' && (
        <div className="fixed inset-x-4 top-16 z-[64] mx-auto flex max-w-md items-center justify-between gap-2 rounded-2xl border border-emerald-400/50 bg-[#047857]/95 px-4 py-2.5 text-xs font-bold text-white shadow-xl backdrop-blur-md">
          <span>Lihat video pribadi Anda di profil Anda</span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setPrivatePostBanner(false);
                setActiveTab('profil');
              }}
              className="rounded-full bg-white px-2.5 py-1 text-[10px] font-black text-[#047857]"
            >
              Profil
            </button>
            <button
              type="button"
              onClick={() => setPrivatePostBanner(false)}
              className="text-white/80 hover:text-white"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Layar 7 Final: Email Updates Modal above Bottom Nav */}
      <EmailUpdatesModal
        isOpen={emailPromptOpen && activeTab === 'beranda'}
        onClose={() => setEmailPromptOpen(false)}
        onEnable={() => {
          setSettings((prev) => ({ ...prev, emailNotifications: true }));
          setEmailPromptOpen(false);
          showToast('Notifikasi info terbaru email berhasil diaktifkan!');
        }}
      />

      {/* Global WebRTC Incoming & Active Call Overlay (works from ANY tab!) */}
      <CallOverlay
        callState={rtc.callState}
        localStream={rtc.localStream}
        remoteStream={rtc.remoteStream}
        groupPeers={rtc.groupPeers}
        meName={user.name}
        groupInvite={rtc.groupInvite}
        onAcceptIncoming={() => void rtc.acceptIncomingCall()}
        onRejectIncoming={rtc.rejectIncomingCall}
        onEndCall={() => rtc.endCall(true)}
        onToggleMute={rtc.toggleMute}
        onToggleCamera={rtc.toggleCamera}
        onSwitchCamera={() => void rtc.switchCamera()}
        onToggleSpeaker={rtc.toggleSpeaker}
        onJoinGroupInvite={() => {
          if (!rtc.groupInvite) return;
          void rtc.startGroupCall(
            { id: rtc.groupInvite.threadId, name: rtc.groupInvite.threadName, avatarColor: '#059669' },
            rtc.groupInvite.callType
          );
        }}
        onDismissGroupInvite={rtc.dismissGroupInvite}
      />

      {/* Quiet Toast Feedback */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed left-1/2 top-5 z-[80] -translate-x-1/2 rounded-2xl border border-emerald-400/40 bg-emerald-950/95 px-5 py-3 text-xs sm:text-sm font-semibold text-white shadow-2xl backdrop-blur-md whitespace-nowrap"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
