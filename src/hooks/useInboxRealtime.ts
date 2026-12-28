import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  ChatMediaType,
  DirectoryUser,
  FriendRequestItem,
  InboxActivityNotif,
  InboxBootstrapPayload,
  InboxCallRecord,
  InboxMessage,
  InboxStory,
  InboxSystemNotif,
  InboxThread,
  InboxUserPrefs,
  PublicAspirationPost,
} from '../types/inbox';
import { computeTotalUnread, normalizeHandle } from '../utils/inboxHelpers';

export interface TypingState {
  [threadId: string]: { handle: string; name: string; until: number };
}

type SignalListener = (msg: Record<string, any>) => void;

interface UseInboxRealtimeOptions {
  handle: string;
  name: string;
  avatarColor: string;
  onIncomingToast?: (msg: string) => void;
}

export function useInboxRealtime({ handle, name, avatarColor, onIncomingToast }: UseInboxRealtimeOptions) {
  const meHandle = useMemo(() => normalizeHandle(handle), [handle]);
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [me, setMe] = useState<DirectoryUser | null>(null);
  const [prefs, setPrefs] = useState<InboxUserPrefs | null>(null);
  const [users, setUsers] = useState<DirectoryUser[]>([]);
  const [threads, setThreads] = useState<InboxThread[]>([]);
  const [stories, setStories] = useState<InboxStory[]>([]);
  const [calls, setCalls] = useState<InboxCallRecord[]>([]);
  const [friendRequests, setFriendRequests] = useState<FriendRequestItem[]>([]);
  const [systemNotifs, setSystemNotifs] = useState<InboxSystemNotif[]>([]);
  const [activityNotifs, setActivityNotifs] = useState<InboxActivityNotif[]>([]);
  const [publicPosts, setPublicPosts] = useState<PublicAspirationPost[]>([]);
  const [typingMap, setTypingMap] = useState<TypingState>({});

  const wsRef = useRef<WebSocket | null>(null);
  const signalListenerRef = useRef<SignalListener | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);
  const activeThreadIdRef = useRef<string | null>(null);
  const toastRef = useRef(onIncomingToast);
  toastRef.current = onIncomingToast;

  const setActiveThreadIdForRead = useCallback((tid: string | null) => {
    activeThreadIdRef.current = tid;
  }, []);

  const registerSignalListener = useCallback((fn: SignalListener | null) => {
    signalListenerRef.current = fn;
  }, []);

  const sendSignal = useCallback((payload: Record<string, unknown>) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(payload));
      return true;
    }
    return false;
  }, []);

  const upsertThread = useCallback((nextThread: InboxThread) => {
    setThreads((prev) => {
      const idx = prev.findIndex((t) => t.id === nextThread.id);
      if (idx === -1) return [nextThread, ...prev];
      const clone = [...prev];
      clone[idx] = nextThread;
      return clone;
    });
  }, []);

  const loadBootstrap = useCallback(async () => {
    try {
      const qs = new URLSearchParams({
        handle: meHandle,
        name: name || meHandle.slice(1),
        avatarColor: avatarColor || '#059669',
      });
      const resp = await fetch(`/api/inbox/bootstrap?${qs.toString()}`);
      if (!resp.ok) throw new Error('Gagal memuat Kotak Masuk dari server');
      const data = (await resp.json()) as InboxBootstrapPayload;
      setMe(data.me);
      setPrefs(data.prefs);
      setUsers(data.users);
      setThreads(data.threads);
      setStories(data.stories);
      setCalls(data.calls);
      setFriendRequests(data.friendRequests);
      setSystemNotifs(data.systemNotifs);
      setActivityNotifs(data.activityNotifs);
      setPublicPosts(data.publicPosts);
    } catch (err) {
      console.error('[useInboxRealtime] bootstrap error:', err);
    } finally {
      setLoading(false);
    }
  }, [meHandle, name, avatarColor]);

  // Connect WebSocket with auto-reconnect
  useEffect(() => {
    let disposed = false;
    void loadBootstrap();

    const connect = () => {
      if (disposed) return;
      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${proto}//${window.location.host}/ws/chat`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        if (disposed) {
          ws.close();
          return;
        }
        setConnected(true);
        ws.send(
          JSON.stringify({
            type: 'auth',
            handle: meHandle,
            name: name || meHandle.slice(1),
            avatarColor: avatarColor || '#059669',
          })
        );
      };

      ws.onmessage = (event) => {
        let msg: Record<string, any>;
        try {
          msg = JSON.parse(String(event.data));
        } catch {
          return;
        }
        const type = String(msg.type || '');

        if (
          type.startsWith('call:') ||
          type.startsWith('groupcall:')
        ) {
          if (type === 'call:logged' && msg.callRecord) {
            setCalls((prev) => {
              if (prev.some((c) => c.id === msg.callRecord.id)) return prev;
              return [msg.callRecord, ...prev];
            });
          } else if (type === 'call:offline' && msg.callRecord) {
            setCalls((prev) => [msg.callRecord, ...prev]);
          }
          signalListenerRef.current?.(msg);
          return;
        }

        if (type === 'auth:ok' && msg.user) {
          setMe(msg.user);
          return;
        }

        if (type === 'presence:update') {
          setUsers((prev) => {
            const idx = prev.findIndex((u) => u.handle === msg.handle);
            if (idx === -1 && msg.user) return [msg.user, ...prev];
            if (idx === -1) return prev;
            const clone = [...prev];
            clone[idx] = {
              ...clone[idx],
              ...(msg.user || {}),
              online: Boolean(msg.online),
              lastSeen: msg.lastSeen || Date.now(),
            };
            return clone;
          });
          return;
        }

        if (type === 'chat:typing') {
          const tid = String(msg.threadId || '');
          if (!tid) return;
          setTypingMap((prev) => {
            if (!msg.isTyping) {
              const next = { ...prev };
              delete next[tid];
              return next;
            }
            return {
              ...prev,
              [tid]: {
                handle: String(msg.handle || ''),
                name: String(msg.name || ''),
                until: Date.now() + 4500,
              },
            };
          });
          return;
        }

        if (type === 'chat:message' && msg.thread) {
          const nextThread = msg.thread as InboxThread;
          upsertThread(nextThread);
          const incomingMsg = msg.message as InboxMessage | undefined;
          // Auto-mark read if user is currently viewing that thread
          if (incomingMsg && incomingMsg.senderHandle !== meHandle) {
            if (activeThreadIdRef.current === nextThread.id) {
              ws.send(JSON.stringify({ type: 'chat:read', threadId: nextThread.id }));
            } else {
              toastRef.current?.(`Pesan baru dari ${incomingMsg.senderName}: ${incomingMsg.text.slice(0, 48)}`);
            }
          }
          // Clear typing indicator once message arrives
          setTypingMap((prev) => {
            if (!prev[nextThread.id]) return prev;
            const next = { ...prev };
            delete next[nextThread.id];
            return next;
          });
          return;
        }

        if ((type === 'chat:read' || type === 'chat:message_updated' || type === 'thread:updated') && msg.thread) {
          upsertThread(msg.thread as InboxThread);
          return;
        }

        if (type === 'story:created' && msg.story) {
          setStories((prev) => {
            if (prev.some((s) => s.id === msg.story.id)) return prev;
            return [msg.story as InboxStory, ...prev];
          });
          return;
        }

        if (type === 'story:viewed' && msg.storyId) {
          setStories((prev) =>
            prev.map((s) =>
              s.id === msg.storyId && !s.viewedBy.includes(msg.viewerHandle)
                ? { ...s, viewedBy: [...s.viewedBy, msg.viewerHandle] }
                : s
            )
          );
          return;
        }

        if ((type === 'friend:request' || type === 'friend:updated') && msg.request) {
          const req = msg.request as FriendRequestItem;
          setFriendRequests((prev) => {
            const idx = prev.findIndex((r) => r.id === req.id);
            if (idx === -1) return [req, ...prev];
            const clone = [...prev];
            clone[idx] = req;
            return clone;
          });
          if (type === 'friend:request' && req.toHandle === meHandle) {
            toastRef.current?.(`Permintaan pertemanan baru dari ${req.fromHandle}`);
          }
          return;
        }

        if (type === 'public:post_created' && msg.post) {
          setPublicPosts((prev) => {
            if (prev.some((p) => p.id === msg.post.id)) return prev;
            return [msg.post as PublicAspirationPost, ...prev];
          });
          return;
        }

        if (type === 'public:post_updated' && msg.post) {
          setPublicPosts((prev) => prev.map((p) => (p.id === msg.post.id ? (msg.post as PublicAspirationPost) : p)));
        }
      };

      ws.onclose = () => {
        setConnected(false);
        if (!disposed) {
          reconnectTimerRef.current = window.setTimeout(connect, 2200);
        }
      };
    };

    connect();

    // Expire stale typing indicators
    const typingSweep = window.setInterval(() => {
      const now = Date.now();
      setTypingMap((prev) => {
        let changed = false;
        const next: TypingState = {};
        for (const [tid, val] of Object.entries(prev)) {
          if (val.until > now) next[tid] = val;
          else changed = true;
        }
        return changed ? next : prev;
      });
    }, 1500);

    return () => {
      disposed = true;
      window.clearInterval(typingSweep);
      if (reconnectTimerRef.current) window.clearTimeout(reconnectTimerRef.current);
      if (wsRef.current) {
        wsRef.current.onclose = null;
        wsRef.current.close();
      }
    };
  }, [meHandle, name, avatarColor, loadBootstrap, upsertThread]);

  // ── Actions ──
  const sendMessage = useCallback(
    (
      threadId: string,
      text: string,
      mediaType: ChatMediaType = 'text',
      extra?: Partial<
        Pick<
          InboxMessage,
          'replyTo' | 'forwarded' | 'voiceDuration' | 'mediaUrl' | 'stickerId' | 'gifId' | 'document' | 'location' | 'contact' | 'product'
        >
      >
    ) => {
      const clientId = `m-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const ok = sendSignal({
        type: 'chat:send',
        id: clientId,
        threadId,
        text,
        mediaType,
        ...extra,
      });
      if (!ok) {
        toastRef.current?.('Sedang menyambungkan ulang ke server obrolan...');
      }
      return ok;
    },
    [sendSignal]
  );

  const sendTyping = useCallback(
    (threadId: string, isTyping: boolean) => {
      sendSignal({ type: 'chat:typing', threadId, isTyping });
    },
    [sendSignal]
  );

  const markThreadRead = useCallback(
    (threadId: string) => {
      sendSignal({ type: 'chat:read', threadId });
      setThreads((prev) =>
        prev.map((t) =>
          t.id === threadId
            ? { ...t, unreadBy: { ...t.unreadBy, [meHandle]: 0 } }
            : t
        )
      );
    },
    [sendSignal, meHandle]
  );

  const mutateMessage = useCallback(
    (
      threadId: string,
      messageId: string,
      op: { type: 'react'; emoji: string } | { type: 'delete' } | { type: 'star' }
    ) => {
      sendSignal({ type: 'chat:mutate', threadId, messageId, op });
    },
    [sendSignal]
  );

  const openOrCreateDm = useCallback(
    async (peerHandle: string): Promise<InboxThread | null> => {
      const resp = await fetch('/api/inbox/threads/dm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fromHandle: meHandle, toHandle: peerHandle }),
      });
      const data = await resp.json();
      if (resp.ok && data.thread) {
        upsertThread(data.thread);
        return data.thread as InboxThread;
      }
      toastRef.current?.(data.error || 'Gagal membuka obrolan.');
      return null;
    },
    [meHandle, upsertThread]
  );

  const syncSellerChat = useCallback(
    async (input: {
      sellerHandle?: string;
      sellerName: string;
      productId: string;
      productTitle: string;
      productPrice: number;
      productImage?: string;
    }): Promise<InboxThread | null> => {
      const resp = await fetch('/api/inbox/threads/seller', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ buyerHandle: meHandle, ...input }),
      });
      const data = await resp.json();
      if (resp.ok && data.thread) {
        upsertThread(data.thread);
        setPrefs((prev) => (prev ? { ...prev, martLinked: true } : prev));
        return data.thread as InboxThread;
      }
      toastRef.current?.(data.error || 'Gagal menyinkronkan penjual.');
      return null;
    },
    [meHandle, upsertThread]
  );

  const createGroup = useCallback(
    async (input: { name: string; description?: string; memberHandles: string[] }) => {
      const resp = await fetch('/api/inbox/threads/group', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ creatorHandle: meHandle, ...input }),
      });
      const data = await resp.json();
      if (resp.ok && data.thread) {
        upsertThread(data.thread);
        return data.thread as InboxThread;
      }
      toastRef.current?.(data.error || 'Gagal membuat grup.');
      return null;
    },
    [meHandle, upsertThread]
  );

  const updateGroup = useCallback(
    async (
      threadId: string,
      action: { type: 'add_member' | 'remove_member' | 'toggle_admin' | 'rename' | 'leave'; targetHandle?: string; name?: string }
    ) => {
      const resp = await fetch(`/api/inbox/threads/${encodeURIComponent(threadId)}/group-action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actorHandle: meHandle, action }),
      });
      const data = await resp.json();
      if (resp.ok && data.thread) {
        if (action.type === 'leave') {
          setThreads((prev) => prev.filter((t) => t.id !== threadId));
        } else {
          upsertThread(data.thread);
        }
        return data.thread as InboxThread;
      }
      toastRef.current?.(data.error || 'Gagal memperbarui grup.');
      return null;
    },
    [meHandle, upsertThread]
  );

  const toggleThreadFlag = useCallback(
    async (threadId: string, flag: 'pin' | 'mute' | 'archive' | 'lock') => {
      const resp = await fetch(`/api/inbox/threads/${encodeURIComponent(threadId)}/flag`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actorHandle: meHandle, flag }),
      });
      const data = await resp.json();
      if (resp.ok && data.thread) {
        upsertThread(data.thread);
        return Boolean(data.active);
      }
      return false;
    },
    [meHandle, upsertThread]
  );

  const deleteThread = useCallback(
    async (threadId: string) => {
      const resp = await fetch(
        `/api/inbox/threads/${encodeURIComponent(threadId)}?handle=${encodeURIComponent(meHandle)}`,
        { method: 'DELETE' }
      );
      if (resp.ok) {
        setThreads((prev) => prev.filter((t) => t.id !== threadId));
      }
    },
    [meHandle]
  );

  const sendFriendRequest = useCallback(
    async (toHandle: string) => {
      const resp = await fetch('/api/inbox/friends/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fromHandle: meHandle, toHandle }),
      });
      const data = await resp.json();
      if (resp.ok && data.request) {
        toastRef.current?.(`Permintaan pertemanan dikirim ke ${toHandle}.`);
        return true;
      }
      toastRef.current?.(data.error || 'Gagal mengirim permintaan.');
      return false;
    },
    [meHandle]
  );

  const respondFriendRequest = useCallback(
    async (reqId: string, accept: boolean) => {
      const resp = await fetch(`/api/inbox/friends/${encodeURIComponent(reqId)}/respond`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actorHandle: meHandle, accept }),
      });
      const data = await resp.json();
      if (resp.ok) {
        toastRef.current?.(accept ? 'Permintaan pertemanan diterima!' : 'Permintaan pertemanan ditolak.');
        void loadBootstrap();
        return true;
      }
      toastRef.current?.(data.error || 'Gagal memproses permintaan.');
      return false;
    },
    [meHandle, loadBootstrap]
  );

  const createStory = useCallback(
    async (input: { kind: 'text' | 'image'; text: string; imageUrl?: string; bgColor?: string }) => {
      const resp = await fetch('/api/inbox/stories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ authorHandle: meHandle, ...input }),
      });
      const data = await resp.json();
      if (resp.ok && data.story) {
        toastRef.current?.('Cerita berhasil dibagikan!');
        return data.story as InboxStory;
      }
      toastRef.current?.(data.error || 'Gagal membuat cerita.');
      return null;
    },
    [meHandle]
  );

  const markStoryViewed = useCallback(
    async (storyId: string) => {
      setStories((prev) =>
        prev.map((s) =>
          s.id === storyId && !s.viewedBy.includes(meHandle)
            ? { ...s, viewedBy: [...s.viewedBy, meHandle] }
            : s
        )
      );
      await fetch(`/api/inbox/stories/${encodeURIComponent(storyId)}/view`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ viewerHandle: meHandle }),
      });
    },
    [meHandle]
  );

  const replyToStory = useCallback(
    async (story: InboxStory, text: string) => {
      const resp = await fetch(`/api/inbox/stories/${encodeURIComponent(story.id)}/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderHandle: meHandle,
          senderName: name || meHandle.slice(1),
          authorHandle: story.authorHandle,
          storyText: story.text,
          text,
        }),
      });
      const data = await resp.json();
      if (resp.ok && data.thread) {
        upsertThread(data.thread);
        toastRef.current?.(`Balasan cerita terkirim ke ${story.authorName}.`);
        return data.thread as InboxThread;
      }
      toastRef.current?.(data.error || 'Gagal membalas cerita.');
      return null;
    },
    [meHandle, name, upsertThread]
  );

  const markNotifsRead = useCallback(
    async (scope: 'system' | 'activity' | 'all', id?: string) => {
      if (scope === 'system' || scope === 'all') {
        setSystemNotifs((prev) =>
          prev.map((n) => (!id || n.id === id) && !n.readBy.includes(meHandle) ? { ...n, readBy: [...n.readBy, meHandle] } : n)
        );
      }
      if (scope === 'activity' || scope === 'all') {
        setActivityNotifs((prev) =>
          prev.map((n) => (!id || n.id === id) && !n.readBy.includes(meHandle) ? { ...n, readBy: [...n.readBy, meHandle] } : n)
        );
      }
      await fetch('/api/inbox/notifications/read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ handle: meHandle, scope, id }),
      });
    },
    [meHandle]
  );

  const updatePrefs = useCallback(
    async (patch: Partial<Pick<InboxUserPrefs, 'activeVisibility' | 'soundEnabled' | 'readReceipts' | 'dataSaver' | 'martLinked'>>) => {
      const resp = await fetch('/api/inbox/prefs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ handle: meHandle, patch }),
      });
      const data = await resp.json();
      if (resp.ok && data.prefs) setPrefs(data.prefs);
    },
    [meHandle]
  );

  const toggleFollow = useCallback(
    async (targetHandle: string) => {
      const resp = await fetch('/api/inbox/prefs/follow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ handle: meHandle, targetHandle }),
      });
      const data = await resp.json();
      if (resp.ok && data.prefs) {
        setPrefs(data.prefs);
        return Boolean(data.following);
      }
      return false;
    },
    [meHandle]
  );

  const toggleBlock = useCallback(
    async (targetHandle: string) => {
      const resp = await fetch('/api/inbox/prefs/block', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ handle: meHandle, targetHandle }),
      });
      const data = await resp.json();
      if (resp.ok && data.prefs) {
        setPrefs(data.prefs);
        return Boolean(data.blocked);
      }
      return false;
    },
    [meHandle]
  );

  const setLockPin = useCallback(
    async (pin: string) => {
      const resp = await fetch('/api/inbox/lock/set-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ handle: meHandle, pin }),
      });
      const data = await resp.json();
      if (resp.ok && data.prefs) {
        setPrefs(data.prefs);
        return true;
      }
      toastRef.current?.(data.error || 'Gagal menyimpan PIN.');
      return false;
    },
    [meHandle]
  );

  const verifyLockPin = useCallback(
    async (pin: string) => {
      const resp = await fetch('/api/inbox/lock/verify-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ handle: meHandle, pin }),
      });
      const data = await resp.json();
      return Boolean(resp.ok && data.ok);
    },
    [meHandle]
  );

  const createPublicPost = useCallback(
    async (input: { title: string; body: string; channel?: string }) => {
      const resp = await fetch('/api/inbox/public-posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ authorHandle: meHandle, ...input }),
      });
      const data = await resp.json();
      if (resp.ok && data.post) {
        if (data.moderated) {
          toastRef.current?.('Aspirasi dikirim. Beberapa kata kasar otomatis disensor agar ruang publik tetap sopan.');
        } else {
          toastRef.current?.('Aspirasi berhasil dikirim ke Pusat Komunikasi Publik!');
        }
        return data.post as PublicAspirationPost;
      }
      toastRef.current?.(data.error || 'Gagal mengirim aspirasi.');
      return null;
    },
    [meHandle]
  );

  const likePublicPost = useCallback(
    async (postId: string) => {
      await fetch(`/api/inbox/public-posts/${encodeURIComponent(postId)}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actorHandle: meHandle }),
      });
    },
    [meHandle]
  );

  const commentPublicPost = useCallback(
    async (postId: string, text: string) => {
      const resp = await fetch(`/api/inbox/public-posts/${encodeURIComponent(postId)}/comment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actorHandle: meHandle, text }),
      });
      const data = await resp.json();
      if (resp.ok && data.moderated) {
        toastRef.current?.('Komentar terkirim dengan penyensoran kata kasar otomatis.');
      }
      return Boolean(resp.ok);
    },
    [meHandle]
  );

  const unreadSystem = useMemo(
    () => systemNotifs.filter((n) => !n.readBy.includes(meHandle)).length,
    [systemNotifs, meHandle]
  );
  const unreadActivity = useMemo(
    () => activityNotifs.filter((n) => n.kind !== 'follow' && !n.readBy.includes(meHandle)).length,
    [activityNotifs, meHandle]
  );
  const unreadFollowers = useMemo(
    () => activityNotifs.filter((n) => n.kind === 'follow' && !n.readBy.includes(meHandle)).length,
    [activityNotifs, meHandle]
  );
  const pendingIncomingFriends = useMemo(
    () => friendRequests.filter((r) => r.toHandle === meHandle && r.status === 'pending').length,
    [friendRequests, meHandle]
  );

  const totalUnreadBadge = useMemo(
    () =>
      computeTotalUnread({
        meHandle,
        threads,
        unreadSystem,
        unreadActivity,
        pendingIncomingFriends,
      }),
    [meHandle, threads, unreadSystem, unreadActivity, pendingIncomingFriends]
  );

  return {
    meHandle,
    me,
    prefs,
    connected,
    loading,
    users,
    threads,
    stories,
    calls,
    friendRequests,
    systemNotifs,
    activityNotifs,
    publicPosts,
    typingMap,
    unreadSystem,
    unreadActivity,
    unreadFollowers,
    pendingIncomingFriends,
    totalUnreadBadge,
    reload: loadBootstrap,
    sendSignal,
    registerSignalListener,
    setActiveThreadIdForRead,
    sendMessage,
    sendTyping,
    markThreadRead,
    mutateMessage,
    openOrCreateDm,
    syncSellerChat,
    createGroup,
    updateGroup,
    toggleThreadFlag,
    deleteThread,
    sendFriendRequest,
    respondFriendRequest,
    createStory,
    markStoryViewed,
    replyToStory,
    markNotifsRead,
    updatePrefs,
    toggleFollow,
    toggleBlock,
    setLockPin,
    verifyLockPin,
    createPublicPost,
    likePublicPost,
    commentPublicPost,
  };
}
