import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Archive,
  AtSign,
  Bell,
  BellOff,
  Camera,
  Check,
  CheckCheck,
  ChevronRight,
  Globe,
  Inbox,
  Landmark,
  Link2,
  Lock,
  MessageCircle,
  MoreHorizontal,
  Phone,
  PhoneCall,
  PhoneIncoming,
  PhoneMissed,
  PhoneOutgoing,
  Pin,
  Plus,
  Search,
  UserPlus,
  Users,
  Video,
  X,
} from 'lucide-react';
import { BadgeIcon } from './BadgeIcon';
import { ChatMartLinkModal } from './GenvarmartModals';
import { ActiveStatusSheet, type ActiveVisibility } from './PublicCommsModals';
import { ChatRoomView } from './inbox/ChatRoomView';
import {
  CreateStoryModal,
  FollowersModal,
  FriendsModal,
  GroupManagerModal,
  LockedChatsModal,
  MoreMenuModal,
  ProfileActionSheet,
  StoryViewerModal,
  ThreadActionsSheet,
} from './inbox/InboxModals';
import {
  Genvarchet1CameraView,
  Genvarchet2CallsView,
  Genvarchet4MentionView,
  PublicWorldView,
} from './inbox/GenvarchetPages';
import {
  filterThreadsByQuery,
  formatCallDuration,
  formatLastSeen,
  formatShortTime,
  sortThreadsForUser,
} from '../utils/inboxHelpers';
import { soundEngine } from '../utils/soundEngine';
import type { AppLanguage, BadgeItem, ProductItem } from '../types';
import type {
  DirectoryUser,
  InboxStory,
  InboxThread,
} from '../types/inbox';
import type { useInboxRealtime } from '../hooks/useInboxRealtime';
import type { useWebRtcCall } from '../hooks/useWebRtcCall';

type RealtimeHandle = ReturnType<typeof useInboxRealtime>;
type CallHandle = ReturnType<typeof useWebRtcCall>;

interface ChatTabProps {
  inbox: RealtimeHandle;
  rtc: CallHandle;
  badges: BadgeItem[];
  products: ProductItem[];
  language: AppLanguage;
  onJumpToPost?: (postId?: string) => void;
  onGoToShopOrders?: (productId?: string) => void;
  onOpenToast: (msg: string) => void;
}

/**
 * GENVAR WORD — Kotak Masuk (Hijau Putih, ringan Redmi A5).
 * Preserves the exact visual hierarchy of the user's screenshot while making
 * EVERY button, ring, notification, Genvarchet 1–4, chat room, lock, archive,
 * group, seller sync, and WebRTC voice/video call 100% live and server-backed.
 */
export const ChatTab: React.FC<ChatTabProps> = ({
  inbox,
  rtc,
  badges,
  products,
  onJumpToPost,
  onGoToShopOrders,
  onOpenToast,
}) => {
  const [section, setSection] = useState<'pesan' | 'grup' | 'panggilan'>('pesan');
  const [activeGenvarchet, setActiveGenvarchet] = useState<1 | 2 | 3 | 4 | null>(null);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQ, setSearchQ] = useState('');

  // Modals
  const [friendsOpen, setFriendsOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [statusSheetOpen, setStatusSheetOpen] = useState(false);
  const [createStoryOpen, setCreateStoryOpen] = useState(false);
  const [activeStory, setActiveStory] = useState<InboxStory | null>(null);
  const [followersOpen, setFollowersOpen] = useState(false);
  const [activityOpen, setActivityOpen] = useState(false);
  const [systemNotifOpen, setSystemNotifOpen] = useState(false);
  const [publicHubOpen, setPublicHubOpen] = useState(false);
  const [martLinkOpen, setMartLinkOpen] = useState(false);
  const [groupModalMode, setGroupModalMode] = useState<'create' | 'info' | null>(null);
  const [lockedModalOpen, setLockedModalOpen] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [profileSheetUser, setProfileSheetUser] = useState<DirectoryUser | null>(null);
  const [threadActionTarget, setThreadActionTarget] = useState<InboxThread | null>(null);

  // Touch long-press / swipe helpers
  const longPressTimerRef = useRef<number | null>(null);
  const swipeStartXRef = useRef<number | null>(null);

  const badgeMap = useMemo(() => new Map(badges.map((b) => [b.id, b])), [badges]);
  const meHandle = inbox.meHandle;
  const activeVisibility: ActiveVisibility = inbox.prefs?.activeVisibility || 'publik';

  useEffect(() => {
    inbox.setActiveThreadIdForRead(activeThreadId);
    if (activeThreadId) {
      inbox.markThreadRead(activeThreadId);
    }
    return () => {
      inbox.setActiveThreadIdForRead(null);
    };
  }, [activeThreadId, inbox.setActiveThreadIdForRead, inbox.markThreadRead]);

  const activeThread = useMemo(
    () => inbox.threads.find((t) => t.id === activeThreadId) || null,
    [inbox.threads, activeThreadId]
  );

  const getPeerUser = (th: InboxThread): DirectoryUser | null => {
    if (th.kind === 'group') return null;
    const peerHandle = th.participants.find((h) => h !== meHandle) || th.handleOrLabel;
    return inbox.users.find((u) => u.handle === peerHandle) || null;
  };

  // Partition threads into normal, archived, and locked
  const { visibleThreads, archivedThreads, lockedThreads } = useMemo(() => {
    const locked: InboxThread[] = [];
    const archived: InboxThread[] = [];
    const normal: InboxThread[] = [];
    for (const th of inbox.threads) {
      if (th.lockedBy?.includes(meHandle)) locked.push(th);
      else if (th.archivedBy?.includes(meHandle)) archived.push(th);
      else normal.push(th);
    }
    return {
      visibleThreads: sortThreadsForUser(normal, meHandle),
      archivedThreads: sortThreadsForUser(archived, meHandle),
      lockedThreads: sortThreadsForUser(locked, meHandle),
    };
  }, [inbox.threads, meHandle]);

  // Global search results (matches names, handles, AND message content!)
  const searchResults = useMemo(() => {
    if (!searchQ.trim()) return [];
    return filterThreadsByQuery(inbox.threads, searchQ);
  }, [inbox.threads, searchQ]);

  const tabThreads = useMemo(() => {
    if (section === 'grup') return visibleThreads.filter((t) => t.kind === 'group');
    return visibleThreads.filter((t) => t.kind !== 'group');
  }, [visibleThreads, section]);

  const starredMessages = useMemo(() => {
    const out: { threadId: string; threadName: string; text: string; senderName: string; timestamp: string }[] = [];
    for (const th of inbox.threads) {
      for (const m of th.messages) {
        if (m.starredBy?.includes(meHandle) && !m.deletedForAll) {
          out.push({
            threadId: th.id,
            threadName: th.name,
            text: m.text,
            senderName: m.senderName,
            timestamp: m.timestamp,
          });
        }
      }
    }
    return out;
  }, [inbox.threads, meHandle]);

  // Featured story rings: Buat + Tim, Raka, Dina, Admin (+ any new user stories)
  const storyRings = useMemo(() => {
    const coreHandles = ['@genvarword.id', '@raka.dev', '@dinakuliner', '@admintoko'];
    const rings: { user: DirectoryUser; shortLabel: string; story: InboxStory | null }[] = [];
    const shortNames: Record<string, string> = {
      '@genvarword.id': 'Tim',
      '@raka.dev': 'Raka',
      '@dinakuliner': 'Dina',
      '@admintoko': 'Admin',
    };
    for (const h of coreHandles) {
      const user = inbox.users.find((u) => u.handle === h);
      if (!user) continue;
      const story = inbox.stories.find((s) => s.authorHandle === h) || null;
      rings.push({ user, shortLabel: shortNames[h] || user.name.split(' ')[0], story });
    }
    // Include any extra newly created stories from other friends
    for (const s of inbox.stories) {
      if (s.authorHandle === meHandle || coreHandles.includes(s.authorHandle)) continue;
      if (rings.some((r) => r.user.handle === s.authorHandle)) continue;
      const user = inbox.users.find((u) => u.handle === s.authorHandle) || {
        handle: s.authorHandle,
        name: s.authorName,
        bio: '',
        location: '',
        avatarColor: s.avatarColor,
        online: false,
        lastSeen: s.createdAt,
      };
      rings.push({ user, shortLabel: user.name.split(' ')[0], story: s });
    }
    return rings;
  }, [inbox.users, inbox.stories, meHandle]);

  const myStory = useMemo(
    () => inbox.stories.find((s) => s.authorHandle === meHandle) || null,
    [inbox.stories, meHandle]
  );

  const openChatByHandle = async (peerHandle: string) => {
    soundEngine.playClick();
    const th = await inbox.openOrCreateDm(peerHandle);
    if (th) setActiveThreadId(th.id);
  };

  const handleSyncGenvarmart = async () => {
    setMartLinkOpen(false);
    soundEngine.playCoinChime();
    const sampleProducts = products.slice(0, 2);
    if (sampleProducts.length === 0) {
      await inbox.syncSellerChat({
        sellerHandle: '@admintoko',
        sellerName: 'Admin Toko UMKM Berkah',
        productId: 'genmart-umum',
        productTitle: 'Konsultasi Produk GENVARMART',
        productPrice: 89000,
      });
    } else {
      for (const p of sampleProducts) {
        await inbox.syncSellerChat({
          sellerHandle: '@admintoko',
          sellerName: p.seller || 'Admin Toko UMKM Berkah',
          productId: p.id,
          productTitle: p.title,
          productPrice: p.price,
          productImage: p.imageUrl,
        });
      }
    }
    setSection('pesan');
    onOpenToast('GENVAR Chat & GENVARMART tersinkron! Obrolan penjual kini tampil di Kotak Masuk.');
  };

  const clearLongPress = () => {
    if (longPressTimerRef.current) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const startLongPress = (cb: () => void) => {
    clearLongPress();
    longPressTimerRef.current = window.setTimeout(cb, 520);
  };

  const renderThreadRow = (th: InboxThread) => {
    const peer = getPeerUser(th);
    const badge = th.badgeId ? badgeMap.get(th.badgeId) : undefined;
    const unread = th.unreadBy?.[meHandle] || 0;
    const isPinned = Boolean(th.pinnedBy?.includes(meHandle));
    const isMuted = Boolean(th.mutedBy?.includes(meHandle));
    const typing = inbox.typingMap[th.id];
    const lastMsg = th.lastMessage || th.messages[th.messages.length - 1] || null;
    const isMeLast = lastMsg?.senderHandle === meHandle;

    return (
      <button
        key={th.id}
        type="button"
        onClick={() => {
          soundEngine.playClick();
          setActiveThreadId(th.id);
        }}
        onContextMenu={(e) => {
          e.preventDefault();
          setThreadActionTarget(th);
        }}
        onTouchStart={(e) => {
          swipeStartXRef.current = e.touches[0].clientX;
          startLongPress(() => setThreadActionTarget(th));
        }}
        onTouchMove={(e) => {
          if (swipeStartXRef.current !== null && Math.abs(e.touches[0].clientX - swipeStartXRef.current) > 45) {
            clearLongPress();
          }
        }}
        onTouchEnd={(e) => {
          clearLongPress();
          if (swipeStartXRef.current !== null) {
            const dx = e.changedTouches[0].clientX - swipeStartXRef.current;
            if (dx < -65) {
              setThreadActionTarget(th);
            }
          }
          swipeStartXRef.current = null;
        }}
        className="flex w-full items-center justify-between gap-3 py-3 px-2.5 text-left hover:bg-emerald-50/60 rounded-2xl transition"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative shrink-0">
            <span
              className="flex h-12 w-12 items-center justify-center rounded-full font-display text-base font-extrabold text-white shadow-xs"
              style={{ backgroundColor: th.avatarColor }}
            >
              {th.name.slice(0, 1).toUpperCase()}
            </span>
            {th.kind !== 'group' && peer?.online && (
              <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full bg-emerald-500 ring-2 ring-white" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <span className="truncate text-sm font-extrabold text-slate-900">{th.name}</span>
              {badge && <BadgeIcon badge={badge} size={13} />}
              {isPinned && <Pin className="h-3 w-3 text-emerald-700 shrink-0" />}
              {isMuted && <BellOff className="h-3 w-3 text-slate-400 shrink-0" />}
            </div>
            <p className={`flex items-center gap-1 truncate text-xs ${typing ? 'text-emerald-600 font-bold' : 'text-slate-500'}`}>
              {typing ? (
                `${typing.name} sedang mengetik...`
              ) : (
                <>
                  {isMeLast && lastMsg && (
                    lastMsg.status === 'read' || lastMsg.readBy.some((h) => h !== meHandle) ? (
                      <CheckCheck className="h-3.5 w-3.5 shrink-0 text-sky-500" />
                    ) : lastMsg.status === 'delivered' || lastMsg.deliveredTo.length > 0 ? (
                      <CheckCheck className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    ) : (
                      <Check className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    )
                  )}
                  <span className="truncate">
                    {lastMsg ? lastMsg.text : peer ? formatLastSeen(peer.lastSeen, peer.online) : th.handleOrLabel}
                  </span>
                </>
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1 shrink-0">
          <span className="text-[10px] font-medium text-slate-400">
            {lastMsg ? formatShortTime(lastMsg.createdAt) : ''}
          </span>
          {unread > 0 && (
            <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-rose-600 px-1.5 text-[10px] font-extrabold text-white shadow-xs">
              {unread}
            </span>
          )}
        </div>
      </button>
    );
  };

  // Fullscreen Active Chat Room
  if (activeThread) {
    const peer = getPeerUser(activeThread);
    return (
      <ChatRoomView
        thread={activeThread}
        meHandle={meHandle}
        peerUser={peer}
        allUsers={inbox.users}
        allThreads={inbox.threads}
        products={products}
        badges={badges}
        typingName={inbox.typingMap[activeThread.id]?.name}
        connected={inbox.connected}
        onBack={() => setActiveThreadId(null)}
        onSendMessage={inbox.sendMessage}
        onSendTyping={inbox.sendTyping}
        onMutateMessage={inbox.mutateMessage}
        onToggleFlag={inbox.toggleThreadFlag}
        onDeleteThread={(tid) => void inbox.deleteThread(tid)}
        onStartVoiceCall={() => {
          if (!peer) return;
          void rtc.startCall({ handle: peer.handle, name: peer.name, avatarColor: peer.avatarColor }, 'suara');
        }}
        onStartVideoCall={() => {
          if (!peer) return;
          void rtc.startCall({ handle: peer.handle, name: peer.name, avatarColor: peer.avatarColor }, 'video');
        }}
        onStartGroupCall={() => void rtc.startGroupCall(activeThread, 'video')}
        onOpenGroupInfo={() => setGroupModalMode('info')}
        onOpenPeerProfile={() => {
          if (peer) setProfileSheetUser(peer);
        }}
        onOpenDmByHandle={(h) => void openChatByHandle(h)}
        onGoToOrders={onGoToShopOrders}
        onToast={onOpenToast}
      />
    );
  }

  return (
    <div className="min-h-[100dvh] bg-white text-slate-900 pb-28 lg:pb-10">
      {/* 1. BAR ATAS */}
      <header className="sticky top-0 z-20 bg-white border-b border-slate-100">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setFriendsOpen(true);
            }}
            aria-label="Tambah teman"
            className="relative flex h-10 w-10 items-center justify-center rounded-full hover:bg-emerald-50 text-slate-900"
          >
            <UserPlus className="h-5 w-5" />
            {inbox.pendingIncomingFriends > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-[9px] font-extrabold text-white">
                {inbox.pendingIncomingFriends}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setStatusSheetOpen(true);
            }}
            aria-label="Status aktif Kotak Masuk"
            className="flex items-center gap-1.5 font-display text-base font-extrabold text-slate-950"
          >
            <span>Kotak Masuk</span>
            <span
              className={`h-2.5 w-2.5 rounded-full transition ${
                !inbox.connected
                  ? 'bg-amber-400 animate-pulse'
                  : activeVisibility === 'publik'
                  ? 'bg-emerald-500 ring-2 ring-emerald-200'
                  : activeVisibility === 'teman'
                  ? 'bg-teal-500 ring-2 ring-teal-200'
                  : 'bg-white border-2 border-slate-400'
              }`}
            />
          </button>

          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setSearchOpen((v) => !v);
                if (searchOpen) setSearchQ('');
              }}
              aria-label="Cari teman, grup, atau isi pesan"
              className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-emerald-50 text-slate-900"
            >
              <Search className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setMoreMenuOpen(true);
              }}
              aria-label="Menu titik tiga Kotak Masuk"
              className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-emerald-50 text-slate-900"
            >
              <MoreHorizontal className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Live Search Dropdown */}
        {searchOpen && (
          <div className="mx-auto max-w-6xl px-4 sm:px-6 pb-3 space-y-2">
            <div className="relative">
              <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                autoFocus
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder="Cari nama teman, grup, atau isi pesan..."
                className="w-full rounded-full bg-slate-100 pl-10 pr-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
              />
              {searchQ && (
                <button
                  type="button"
                  onClick={() => setSearchQ('')}
                  aria-label="Bersihkan pencarian"
                  className="absolute right-3 top-2.5 text-slate-400"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {searchQ.trim() && (
              <div className="rounded-2xl border border-emerald-100 bg-white shadow-lg max-h-60 overflow-y-auto divide-y divide-slate-100">
                {searchResults.length === 0 ? (
                  <p className="p-4 text-center text-xs text-slate-500">
                    Tidak ditemukan hasil untuk &ldquo;{searchQ}&rdquo;.
                  </p>
                ) : (
                  searchResults.map(({ thread, matchedMessage }) => (
                    <button
                      key={`sr-${thread.id}`}
                      type="button"
                      onClick={() => {
                        setActiveThreadId(thread.id);
                        setSearchOpen(false);
                        setSearchQ('');
                      }}
                      className="flex w-full items-center gap-3 p-3 text-left hover:bg-emerald-50"
                    >
                      <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white"
                        style={{ backgroundColor: thread.avatarColor }}
                      >
                        {thread.name.slice(0, 1).toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-extrabold text-slate-900">{thread.name}</p>
                        <p className="truncate text-[11px] text-slate-500">
                          {matchedMessage ? `Pesan: "${matchedMessage.text}"` : thread.handleOrLabel}
                        </p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6 pt-4 space-y-4">
        {/* 2. LINGKARAN TEMAN: Buat, Tim, Raka, Dina, Admin */}
        <section aria-label="Cerita dan status teman" className="flex items-end gap-3 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              if (myStory) {
                setActiveStory(myStory);
              } else {
                setCreateStoryOpen(true);
              }
            }}
            onContextMenu={(e) => {
              e.preventDefault();
              setCreateStoryOpen(true);
            }}
            className="flex w-[74px] flex-col items-center gap-1 shrink-0"
          >
            <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-emerald-700 to-teal-500 text-white font-display text-xl font-extrabold ring-2 ring-slate-100">
              {(inbox.me?.name || 'K').slice(0, 1).toUpperCase()}
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  setCreateStoryOpen(true);
                }}
                className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-sky-500 text-white ring-2 ring-white shadow"
              >
                <Plus className="h-3.5 w-3.5" />
              </span>
            </span>
            <span className="w-full truncate text-center text-[11px] font-bold text-slate-800">
              Buat
            </span>
          </button>

          {storyRings.map(({ user, shortLabel, story }) => {
            const seen = story ? story.viewedBy.includes(meHandle) : false;
            return (
              <button
                key={`ring-${user.handle}`}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  if (story) {
                    void inbox.markStoryViewed(story.id);
                    setActiveStory(story);
                  } else {
                    void openChatByHandle(user.handle);
                  }
                }}
                onContextMenu={(e) => {
                  e.preventDefault();
                  setProfileSheetUser(user);
                }}
                onTouchStart={() => startLongPress(() => setProfileSheetUser(user))}
                onTouchEnd={clearLongPress}
                onTouchCancel={clearLongPress}
                className="flex w-[74px] flex-col items-center gap-1 shrink-0"
              >
                <div
                  className={`relative p-0.5 rounded-full ${
                    story && !seen
                      ? 'bg-gradient-to-tr from-emerald-500 via-sky-500 to-rose-500'
                      : 'bg-slate-200'
                  }`}
                >
                  <div
                    className="flex h-[52px] w-[52px] items-center justify-center rounded-full text-white font-display text-base font-extrabold border-2 border-white"
                    style={{ backgroundColor: user.avatarColor }}
                  >
                    {shortLabel.slice(0, 1).toUpperCase()}
                  </div>
                  {user.online && (
                    <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                  )}
                </div>
                <span className="w-full truncate text-center text-[11px] font-medium text-slate-700">
                  {shortLabel}
                </span>
              </button>
            );
          })}
        </section>

        {/* 3. DAFTAR NOTIFIKASI + 4. PUSAT KOMUNIKASI PUBLIK + 5. KONTAK + 6. GENVARMART */}
        <section className="space-y-1.5">
          {/* Pengikut Baru */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setFollowersOpen(true);
              void inbox.markNotifsRead('activity');
            }}
            className="flex w-full items-center justify-between gap-3 rounded-2xl p-2 text-left hover:bg-slate-50 transition"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sky-500 text-white shadow-sm">
                <UserPlus className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h2 className="text-sm font-extrabold text-slate-900">Pengikut Baru</h2>
                <p className="truncate text-xs text-slate-500">
                  Sekretariat Daerah &amp; kreator mulai mengikuti Anda.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {inbox.unreadFollowers > 0 && (
                <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-rose-600 px-1.5 text-[10px] font-extrabold text-white">
                  {inbox.unreadFollowers}
                </span>
              )}
              <ChevronRight className="h-5 w-5 text-slate-400" />
            </div>
          </button>

          {/* Aktivitas & Komentar Publik */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setActivityOpen(true);
              void inbox.markNotifsRead('activity');
            }}
            className="flex w-full items-center justify-between gap-3 rounded-2xl p-2 text-left hover:bg-slate-50 transition"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-rose-500 text-white shadow-sm">
                <Bell className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h2 className="text-sm font-extrabold text-slate-900">Aktivitas &amp; Komentar Publik</h2>
                <p className="truncate text-xs text-slate-500">
                  Like, komentar, balasan, dan mention terbaru tersedia
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {inbox.unreadActivity > 0 && (
                <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-rose-600 px-1.5 text-[10px] font-extrabold text-white">
                  {inbox.unreadActivity}
                </span>
              )}
              <ChevronRight className="h-5 w-5 text-slate-400" />
            </div>
          </button>

          {/* Notifikasi sistem */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setSystemNotifOpen(true);
              void inbox.markNotifsRead('system');
            }}
            className="flex w-full items-center justify-between gap-3 rounded-2xl p-2 text-left hover:bg-slate-50 transition"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white shadow-sm">
                <Inbox className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h2 className="text-sm font-extrabold text-slate-900">Notifikasi sistem</h2>
                <p className="truncate text-xs text-slate-500">
                  {inbox.systemNotifs[0]?.title || 'Pengumuman resmi GENVAR WORD'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {inbox.unreadSystem > 0 && (
                <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-rose-600 px-1.5 text-[10px] font-extrabold text-white">
                  {inbox.unreadSystem}
                </span>
              )}
              <ChevronRight className="h-5 w-5 text-slate-400" />
            </div>
          </button>

          {/* 4. Pusat Komunikasi Publik */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setPublicHubOpen(true);
            }}
            className="flex w-full items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-700 p-2.5 text-left text-white shadow-xs hover:brightness-105 transition"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/25">
                <Landmark className="h-5 w-5 text-emerald-100" />
              </span>
              <div className="min-w-0">
                <h2 className="text-sm font-extrabold truncate">Pusat Komunikasi Publik</h2>
                <p className="truncate text-[11px] text-emerald-100">
                  Aspirasi terbuka Presiden, Pejabat &amp; Masyarakat
                </p>
              </div>
            </div>
            <span className="shrink-0 rounded-full bg-white px-3.5 py-1 text-xs font-extrabold text-emerald-800">
              Buka
            </span>
          </button>

          {/* 5. Mengobrol dengan kontak */}
          <div className="flex items-center justify-between gap-3 rounded-2xl p-2 hover:bg-slate-50 transition">
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white shadow-sm">
                <PhoneCall className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h2 className="text-sm font-extrabold text-slate-900">Mengobrol dengan kontak</h2>
                <p className="text-xs text-slate-500">Cari dan mengobrol dengan teman</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setFriendsOpen(true);
              }}
              className="shrink-0 rounded-full bg-rose-600 px-4 py-1.5 text-xs font-extrabold text-white hover:bg-rose-500"
            >
              Temukan
            </button>
          </div>

          {/* 6. Hubungkan GENVAR Chat & GENVARMART */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setMartLinkOpen(true);
            }}
            className="flex w-full items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-sky-50 p-2.5 text-left hover:border-emerald-300 transition"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-emerald-700 to-sky-600 text-white shadow-sm">
                <Link2 className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h2 className="text-sm font-extrabold text-slate-900">
                  Hubungkan GENVAR Chat &amp; GENVARMART
                </h2>
                <p className="text-[11px] text-slate-500">
                  {inbox.prefs?.martLinked
                    ? 'Tersinkron — chat penjual & pesanan aktif di satu layar'
                    : 'Sinkronkan pesanan & obrolan penjual dalam satu layar'}
                </p>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 text-emerald-700 shrink-0" />
          </button>
        </section>

        {/* 7. GENVARCHET 1–4 + 8. TAB PESAN, GRUP, PANGGILAN */}
        <section className="space-y-3 pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">GENVAR CHAT</h3>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200/70">
              Genvarchet 1–4 Hijau Putih
            </span>
          </div>

          <div className="space-y-2 rounded-2xl bg-emerald-50/70 border border-emerald-100 p-2">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {[
                { id: 1 as const, label: 'Genvarchet 1', icon: Camera },
                { id: 2 as const, label: 'Genvarchet 2', icon: Phone },
                { id: 3 as const, label: 'Genvarchet 3', icon: Globe },
                { id: 4 as const, label: 'Genvarchet 4', icon: AtSign },
              ].map((item) => {
                const IconComp = item.icon;
                const active = activeGenvarchet === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setActiveGenvarchet(item.id);
                    }}
                    className={`flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-extrabold transition whitespace-nowrap ${
                      active
                        ? 'bg-emerald-700 text-white shadow-sm'
                        : 'bg-white text-emerald-800 border border-emerald-200 hover:bg-emerald-100/70'
                    }`}
                  >
                    <IconComp className="h-3.5 w-3.5 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-3 gap-1 rounded-xl bg-white/80 p-1 border border-emerald-100/80">
              {[
                { id: 'pesan' as const, label: 'Pesan', icon: MessageCircle },
                { id: 'grup' as const, label: 'Grup', icon: Users },
                { id: 'panggilan' as const, label: 'Panggilan', icon: Video },
              ].map((item) => {
                const IconComp = item.icon;
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSection(item.id);
                    }}
                    className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-[11px] font-extrabold transition whitespace-nowrap ${
                      active
                        ? 'bg-emerald-700 text-white shadow-xs'
                        : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-900'
                    }`}
                  >
                    <IconComp className="h-3.5 w-3.5 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 11. Chat Terkunci & Diarsipkan */}
          {section !== 'panggilan' && (
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setLockedModalOpen(true);
                }}
                className="flex w-full items-center justify-between rounded-xl px-2.5 py-2.5 hover:bg-emerald-50 transition"
              >
                <div className="flex items-center gap-3.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <Lock className="h-[18px] w-[18px]" />
                  </span>
                  <span className="text-sm font-bold text-slate-900">Chat Terkunci</span>
                </div>
                <span className="text-xs font-bold text-emerald-700">{lockedThreads.length}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setShowArchived((v) => !v);
                }}
                className="flex w-full items-center justify-between rounded-xl px-2.5 py-2.5 hover:bg-slate-50 transition"
              >
                <div className="flex items-center gap-3.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-emerald-700">
                    <Archive className="h-[18px] w-[18px]" />
                  </span>
                  <span className="text-sm font-bold text-slate-900">Diarsipkan</span>
                </div>
                <span className="text-xs font-semibold text-slate-500">{archivedThreads.length}</span>
              </button>

              {showArchived && (
                <div className="mx-1 rounded-2xl border border-emerald-100 bg-slate-50 p-2 space-y-1">
                  {archivedThreads.length === 0 ? (
                    <p className="p-3 text-center text-xs text-slate-500">
                      Belum ada obrolan diarsipkan. Geser kiri chat untuk mengarsipkan.
                    </p>
                  ) : (
                    archivedThreads.map((th) => (
                      <div key={th.id} className="flex items-center justify-between gap-2 rounded-xl bg-white p-2.5">
                        <button
                          type="button"
                          onClick={() => setActiveThreadId(th.id)}
                          className="min-w-0 text-left flex-1"
                        >
                          <p className="truncate text-xs font-extrabold">{th.name}</p>
                          <p className="truncate text-[11px] text-slate-500">{th.lastMessage?.text || th.handleOrLabel}</p>
                        </button>
                        <button
                          type="button"
                          onClick={() => void inbox.toggleThreadFlag(th.id, 'archive')}
                          className="shrink-0 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[10px] font-bold text-emerald-800"
                        >
                          Keluarkan
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}

          {/* Tab Content: Panggilan vs Grup vs Pesan */}
          {section === 'panggilan' ? (
            <div className="divide-y divide-slate-100">
              {inbox.calls.length === 0 ? (
                <div className="py-12 text-center space-y-3">
                  <p className="text-sm font-bold text-slate-700">Belum ada riwayat panggilan</p>
                  <button
                    type="button"
                    onClick={() => setFriendsOpen(true)}
                    className="rounded-full bg-emerald-700 px-5 py-2.5 text-xs font-extrabold text-white"
                  >
                    Cari Teman untuk Ditelepon
                  </button>
                </div>
              ) : (
                inbox.calls.map((c) => {
                  const isOut = c.fromHandle === meHandle;
                  const peerHandle = isOut ? c.toHandle : c.fromHandle;
                  const peerName = isOut ? c.toName : c.fromName;
                  const peerUser = inbox.users.find((u) => u.handle === peerHandle) || {
                    handle: peerHandle,
                    name: peerName,
                    bio: '',
                    location: '',
                    avatarColor: c.accentColor,
                    online: false,
                    lastSeen: c.createdAt,
                  };
                  const missed = c.status === 'terlewat' || c.status === 'ditolak' || c.status === 'offline' || c.status === 'sibuk';
                  return (
                    <div key={c.id} className="flex items-center justify-between py-3 px-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-display text-sm font-extrabold text-white"
                          style={{ backgroundColor: c.accentColor }}
                        >
                          {peerName.slice(0, 1).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-slate-900">{peerName}</p>
                          <p className={`flex items-center gap-1 text-xs ${missed ? 'text-rose-600 font-semibold' : 'text-slate-500'}`}>
                            {missed ? <PhoneMissed className="h-3.5 w-3.5" /> : isOut ? <PhoneOutgoing className="h-3.5 w-3.5" /> : <PhoneIncoming className="h-3.5 w-3.5" />}
                            <span>
                              {c.status} · {formatShortTime(c.createdAt)}
                              {c.durationSec > 0 ? ` · ${formatCallDuration(c.durationSec)}` : ''}
                            </span>
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => void rtc.startCall({ handle: peerUser.handle, name: peerUser.name, avatarColor: peerUser.avatarColor }, c.type)}
                        aria-label={`Panggil lagi ${peerName}`}
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                      >
                        {c.type === 'video' ? <Video className="h-4 w-4" /> : <Phone className="h-4 w-4" />}
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          ) : (
            <div className="space-y-2">
              {section === 'grup' && (
                <button
                  type="button"
                  onClick={() => setGroupModalMode('create')}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-emerald-400 bg-emerald-50/70 py-3 text-xs font-extrabold text-emerald-800 hover:bg-emerald-100"
                >
                  <Plus className="h-4 w-4" /> Buat Grup Baru
                </button>
              )}

              {tabThreads.length === 0 ? (
                <div className="py-12 text-center space-y-3">
                  <p className="text-sm font-bold text-slate-700">
                    {section === 'grup' ? 'Belum ada grup obrolan' : 'Belum ada chat'}
                  </p>
                  <button
                    type="button"
                    onClick={() => (section === 'grup' ? setGroupModalMode('create') : setFriendsOpen(true))}
                    className="rounded-full bg-emerald-700 px-5 py-2.5 text-xs font-extrabold text-white"
                  >
                    {section === 'grup' ? 'Buat Grup' : 'Cari Teman'}
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {tabThreads.map(renderThreadRow)}
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      {/* Modals */}
      <ActiveStatusSheet
        isOpen={statusSheetOpen}
        value={activeVisibility}
        userInitial={(inbox.me?.name || 'K').slice(0, 1).toUpperCase()}
        onChange={(next) => {
          void inbox.updatePrefs({ activeVisibility: next });
          onOpenToast(`Status aktif diatur ke: ${next === 'publik' ? 'Publik' : next === 'teman' ? 'Teman' : 'Tak seorang pun'}`);
        }}
        onClose={() => setStatusSheetOpen(false)}
      />

      <FriendsModal
        isOpen={friendsOpen}
        meHandle={meHandle}
        users={inbox.users}
        friendRequests={inbox.friendRequests}
        onClose={() => setFriendsOpen(false)}
        onSendRequest={inbox.sendFriendRequest}
        onRespondRequest={inbox.respondFriendRequest}
        onStartChat={(h) => void openChatByHandle(h)}
        onStartCall={(u, type) => void rtc.startCall({ handle: u.handle, name: u.name, avatarColor: u.avatarColor }, type)}
      />

      <CreateStoryModal
        isOpen={createStoryOpen}
        onClose={() => setCreateStoryOpen(false)}
        onSubmit={async (input) => {
          await inbox.createStory(input);
        }}
        onToast={onOpenToast}
      />

      <StoryViewerModal
        story={activeStory}
        meHandle={meHandle}
        onClose={() => setActiveStory(null)}
        onReply={async (story, text) => {
          const th = await inbox.replyToStory(story, text);
          if (th) setActiveThreadId(th.id);
        }}
        onOpenChat={(h) => void openChatByHandle(h)}
      />

      <FollowersModal
        isOpen={followersOpen}
        users={inbox.users}
        followingHandles={inbox.prefs?.followingHandles || []}
        activities={inbox.activityNotifs}
        onClose={() => setFollowersOpen(false)}
        onToggleFollow={(h) => void inbox.toggleFollow(h)}
        onOpenChat={(h) => void openChatByHandle(h)}
        onOpenProfile={(u) => setProfileSheetUser(u)}
      />

      {/* Aktivitas & Komentar Publik */}
      {activityOpen && (
        <div role="dialog" aria-modal="true" aria-label="Aktivitas dan Komentar Publik" className="fixed inset-0 z-[75] flex flex-col bg-white text-slate-900">
          <header className="flex items-center gap-3 border-b border-slate-100 px-3 py-3">
            <button type="button" onClick={() => setActivityOpen(false)} aria-label="Kembali" className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-slate-100"><X className="h-5 w-5" /></button>
            <h2 className="font-display text-base font-extrabold">Aktivitas &amp; Komentar Publik</h2>
          </header>
          <div className="flex-1 overflow-y-auto px-4 divide-y divide-slate-100">
            {inbox.activityNotifs.filter((a) => a.kind !== 'follow').map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => {
                  setActivityOpen(false);
                  if (onJumpToPost) onJumpToPost(a.targetPostId);
                  else onOpenToast(`Membuka postingan dari ${a.actorName}`);
                }}
                className="flex w-full items-center gap-3 py-3.5 text-left hover:bg-emerald-50/50 rounded-xl px-2"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-extrabold text-white" style={{ backgroundColor: a.actorColor }}>
                  {a.actorName.slice(0, 1).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs leading-relaxed text-slate-800">
                    <span className="font-extrabold">{a.actorName}</span> {a.text}
                  </p>
                  <p className="text-[11px] text-emerald-700 font-semibold">{a.timeLabel} · Ketuk buka postingan</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Notifikasi Sistem */}
      {systemNotifOpen && (
        <div role="dialog" aria-modal="true" aria-label="Notifikasi sistem" className="fixed inset-0 z-[75] flex flex-col bg-white text-slate-900">
          <header className="flex items-center justify-between border-b border-slate-100 px-3 py-3">
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setSystemNotifOpen(false)} aria-label="Kembali" className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-slate-100"><X className="h-5 w-5" /></button>
              <h2 className="font-display text-base font-extrabold">Notifikasi sistem</h2>
            </div>
            <button
              type="button"
              onClick={() => {
                void inbox.markNotifsRead('system');
                onOpenToast('Semua notifikasi sistem ditandai sudah dibaca.');
              }}
              className="text-xs font-extrabold text-emerald-700"
            >
              Tandai Dibaca
            </button>
          </header>
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
            {inbox.systemNotifs.map((n) => (
              <article key={n.id} className="rounded-2xl border border-slate-100 bg-emerald-50/40 p-4 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold text-emerald-800">{n.source}</span>
                  <span className="text-[10px] text-slate-400">{n.timeLabel}</span>
                </div>
                <h3 className="text-sm font-extrabold text-slate-900">{n.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{n.detail}</p>
                {n.category === 'publik' && (
                  <button
                    type="button"
                    onClick={() => {
                      setSystemNotifOpen(false);
                      setPublicHubOpen(true);
                    }}
                    className="pt-1 text-xs font-extrabold text-emerald-700 hover:underline"
                  >
                    Buka Pusat Komunikasi Publik &rarr;
                  </button>
                )}
              </article>
            ))}
          </div>
        </div>
      )}

      {/* 4. Pusat Komunikasi Publik & Genvarchet 3 */}
      <PublicWorldView
        isOpen={publicHubOpen || activeGenvarchet === 3}
        title={activeGenvarchet === 3 ? 'Genvarchet 3 · Dunia & Komunitas' : 'Pusat Komunikasi Publik'}
        posts={inbox.publicPosts}
        meHandle={meHandle}
        onClose={() => {
          setPublicHubOpen(false);
          if (activeGenvarchet === 3) setActiveGenvarchet(null);
        }}
        onCreatePost={async (input) => {
          await inbox.createPublicPost(input);
        }}
        onLikePost={(pid) => void inbox.likePublicPost(pid)}
        onCommentPost={inbox.commentPublicPost}
        onToast={onOpenToast}
      />

      {/* 6. Hubungkan GENVAR Chat & GENVARMART */}
      <ChatMartLinkModal
        isOpen={martLinkOpen}
        onClose={() => setMartLinkOpen(false)}
        onConfirm={() => void handleSyncGenvarmart()}
      />

      {/* 7. Genvarchet 1, 2, 4 */}
      <Genvarchet1CameraView
        isOpen={activeGenvarchet === 1}
        users={inbox.users}
        meHandle={meHandle}
        onClose={() => setActiveGenvarchet(null)}
        onSendPhotoToFriend={async (peerHandle, dataUrl, caption) => {
          const th = await inbox.openOrCreateDm(peerHandle);
          if (th) {
            inbox.sendMessage(th.id, caption, 'image', { mediaUrl: dataUrl });
            setActiveThreadId(th.id);
          }
        }}
        onPostStory={async (input) => {
          await inbox.createStory(input);
        }}
        onToast={onOpenToast}
      />

      <Genvarchet2CallsView
        isOpen={activeGenvarchet === 2}
        users={inbox.users}
        calls={inbox.calls}
        meHandle={meHandle}
        onClose={() => setActiveGenvarchet(null)}
        onStartCall={(u, type) => void rtc.startCall({ handle: u.handle, name: u.name, avatarColor: u.avatarColor }, type)}
        onOpenChat={(h) => void openChatByHandle(h)}
      />

      <Genvarchet4MentionView
        isOpen={activeGenvarchet === 4}
        users={inbox.users}
        meHandle={meHandle}
        onClose={() => setActiveGenvarchet(null)}
        onMentionAndChat={(u) => void openChatByHandle(u.handle)}
        onStartCall={(u, type) => void rtc.startCall({ handle: u.handle, name: u.name, avatarColor: u.avatarColor }, type)}
      />

      {/* 8. Create / Info Group */}
      <GroupManagerModal
        mode={groupModalMode}
        thread={activeThread}
        meHandle={meHandle}
        users={inbox.users}
        onClose={() => setGroupModalMode(null)}
        onCreateGroup={async (input) => {
          const grp = await inbox.createGroup(input);
          if (grp) {
            setSection('grup');
            setActiveThreadId(grp.id);
            onOpenToast(`Grup "${grp.name}" berhasil dibuat!`);
          }
        }}
        onGroupAction={async (tid, action) => {
          await inbox.updateGroup(tid, action);
        }}
        onStartGroupCall={(th) => void rtc.startGroupCall(th, 'video')}
      />

      {/* 11. Locked Chats PIN / Biometric */}
      <LockedChatsModal
        isOpen={lockedModalOpen}
        hasPin={Boolean(inbox.prefs?.hasPin)}
        lockedThreads={lockedThreads}
        onClose={() => setLockedModalOpen(false)}
        onSetPin={inbox.setLockPin}
        onVerifyPin={inbox.verifyLockPin}
        onUnlockThread={(tid) => inbox.toggleThreadFlag(tid, 'lock')}
        onOpenThread={(tid) => setActiveThreadId(tid)}
        onToast={onOpenToast}
      />

      {/* Long-Press Friend / Profile Preview */}
      <ProfileActionSheet
        user={profileSheetUser}
        isBlocked={Boolean(profileSheetUser && inbox.prefs?.blockedHandles.includes(profileSheetUser.handle))}
        onClose={() => setProfileSheetUser(null)}
        onChat={(h) => void openChatByHandle(h)}
        onVoiceCall={(u) => void rtc.startCall({ handle: u.handle, name: u.name, avatarColor: u.avatarColor }, 'suara')}
        onVideoCall={(u) => void rtc.startCall({ handle: u.handle, name: u.name, avatarColor: u.avatarColor }, 'video')}
        onToggleBlock={async (h) => {
          const blk = await inbox.toggleBlock(h);
          onOpenToast(blk ? 'Akun berhasil diblokir.' : 'Blokir akun dibuka.');
        }}
      />

      {/* More Menu (...) */}
      <MoreMenuModal
        isOpen={moreMenuOpen}
        prefs={inbox.prefs}
        starredMessages={starredMessages}
        users={inbox.users}
        onClose={() => setMoreMenuOpen(false)}
        onOpenCreateGroup={() => setGroupModalMode('create')}
        onOpenPrivacyStatus={() => setStatusSheetOpen(true)}
        onUpdatePrefs={(patch) => void inbox.updatePrefs(patch)}
        onToggleBlock={(h) => void inbox.toggleBlock(h)}
        onJumpThread={(tid) => setActiveThreadId(tid)}
      />

      {/* Thread Swipe / Long-Press Quick Actions */}
      <ThreadActionsSheet
        thread={threadActionTarget}
        meHandle={meHandle}
        onClose={() => setThreadActionTarget(null)}
        onToggleFlag={async (tid, flag) => {
          await inbox.toggleThreadFlag(tid, flag);
          onOpenToast('Status obrolan diperbarui.');
        }}
        onDelete={(tid) => {
          void inbox.deleteThread(tid);
          onOpenToast('Obrolan dihapus.');
        }}
      />
    </div>
  );
};
