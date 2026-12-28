import type express from 'express';
import type http from 'http';
import { WebSocket, WebSocketServer } from 'ws';
import { InboxStore } from './inboxStore';
import { normalizeHandle } from '../src/utils/inboxHelpers';

interface ClientSocket {
  ws: WebSocket;
  handle: string;
  name: string;
}

/**
 * Registers REST endpoints (`/api/inbox/*`) AND WebSocket realtime/signaling server (`/ws/chat`)
 * on the SAME port 3000 HTTP server.
 */
export function attachInboxRealtime(app: express.Express, httpServer: http.Server) {
  const store = new InboxStore();
  const socketsByHandle = new Map<string, Set<ClientSocket>>();
  // Active group call rooms: roomId -> Map<handle, { name, avatarColor }>
  const groupCallRooms = new Map<string, Map<string, { handle: string; name: string; avatarColor: string }>>();

  function sendToHandle(handleRaw: string, payload: unknown) {
    const handle = normalizeHandle(handleRaw);
    const set = socketsByHandle.get(handle);
    if (!set || set.size === 0) return false;
    const raw = JSON.stringify(payload);
    let delivered = false;
    for (const c of set) {
      if (c.ws.readyState === WebSocket.OPEN) {
        c.ws.send(raw);
        delivered = true;
      }
    }
    return delivered;
  }

  function broadcastAll(payload: unknown) {
    const raw = JSON.stringify(payload);
    for (const set of socketsByHandle.values()) {
      for (const c of set) {
        if (c.ws.readyState === WebSocket.OPEN) {
          c.ws.send(raw);
        }
      }
    }
  }

  function pushThreadUpdate(threadId: string, eventType: string, extra?: Record<string, unknown>) {
    const raw = store.getThread(threadId);
    if (!raw) return;
    for (const participant of raw.participants) {
      const projected = store.projectThreadForUser(raw, participant);
      sendToHandle(participant, {
        type: eventType,
        thread: projected,
        ...extra,
      });
    }
  }

  // ── WebSocket Server at /ws/chat ──
  const wss = new WebSocketServer({ server: httpServer, path: '/ws/chat' });

  wss.on('connection', (ws) => {
    let client: ClientSocket | null = null;

    ws.on('message', (data) => {
      let msg: Record<string, any>;
      try {
        msg = JSON.parse(String(data));
      } catch {
        return;
      }
      const type = String(msg.type || '');

      if (type === 'auth') {
        const handle = normalizeHandle(String(msg.handle || '@pengguna'));
        const name = String(msg.name || handle.slice(1)).slice(0, 60);
        const avatarColor = typeof msg.avatarColor === 'string' ? msg.avatarColor : '#059669';

        // Clean up previous auth binding if re-authing on same socket
        if (client) {
          const prevSet = socketsByHandle.get(client.handle);
          prevSet?.delete(client);
          if (prevSet && prevSet.size === 0) socketsByHandle.delete(client.handle);
          store.setOnline(client.handle, -1);
          broadcastAll({
            type: 'presence:update',
            handle: client.handle,
            online: store.isUserOnline(client.handle),
            lastSeen: Date.now(),
          });
        }

        client = { ws, handle, name };
        const set = socketsByHandle.get(handle) || new Set<ClientSocket>();
        set.add(client);
        socketsByHandle.set(handle, set);

        const user = store.ensureUser({ handle, name, avatarColor });
        store.setOnline(handle, 1);

        ws.send(JSON.stringify({ type: 'auth:ok', handle, user }));
        broadcastAll({
          type: 'presence:update',
          handle,
          online: true,
          lastSeen: Date.now(),
          user: store.getSafeUser(handle),
        });
        return;
      }

      if (!client) {
        ws.send(JSON.stringify({ type: 'error', error: 'Belum terhubung ke identitas akun.' }));
        return;
      }

      // ── Typing indicator ──
      if (type === 'chat:typing') {
        const threadId = String(msg.threadId || '');
        const th = store.getThread(threadId);
        if (!th) return;
        for (const p of th.participants) {
          if (p === client.handle) continue;
          sendToHandle(p, {
            type: 'chat:typing',
            threadId,
            handle: client.handle,
            name: client.name,
            isTyping: Boolean(msg.isTyping),
          });
        }
        return;
      }

      // ── Send real message ──
      if (type === 'chat:send') {
        try {
          const threadId = String(msg.threadId || '');
          const { thread, message, duplicate } = store.addMessage({
            id: typeof msg.id === 'string' ? msg.id : undefined,
            threadId,
            senderHandle: client.handle,
            senderName: client.name,
            text: String(msg.text || ''),
            type: msg.mediaType || 'text',
            replyTo: msg.replyTo,
            forwarded: Boolean(msg.forwarded),
            voiceDuration: msg.voiceDuration,
            mediaUrl: msg.mediaUrl,
            stickerId: msg.stickerId,
            gifId: msg.gifId,
            document: msg.document,
            location: msg.location,
            contact: msg.contact,
            product: msg.product,
          });
          if (!duplicate) {
            for (const p of thread.participants) {
              sendToHandle(p, {
                type: 'chat:message',
                threadId: thread.id,
                message,
                thread: store.projectThreadForUser(thread, p),
              });
            }
          }
        } catch (err) {
          ws.send(JSON.stringify({ type: 'error', error: err instanceof Error ? err.message : 'Gagal kirim pesan' }));
        }
        return;
      }

      // ── Mark thread read ──
      if (type === 'chat:read') {
        const threadId = String(msg.threadId || '');
        const res = store.markThreadRead(threadId, client.handle);
        if (res) {
          pushThreadUpdate(threadId, 'chat:read', {
            threadId,
            readerHandle: client.handle,
          });
        }
        return;
      }

      // ── Reactions / Star / Delete ──
      if (type === 'chat:mutate') {
        const threadId = String(msg.threadId || '');
        const messageId = String(msg.messageId || '');
        const op = msg.op;
        if (!op || !threadId || !messageId) return;
        const res = store.mutateMessage(threadId, messageId, client.handle, op);
        if (res) {
          pushThreadUpdate(threadId, 'chat:message_updated', {
            threadId,
            message: res.message,
          });
        }
        return;
      }

      // ── Real WebRTC 1-on-1 Call Signaling ──
      if (
        type === 'call:ring' ||
        type === 'call:accept' ||
        type === 'call:reject' ||
        type === 'call:busy' ||
        type === 'call:end' ||
        type === 'call:offer' ||
        type === 'call:answer' ||
        type === 'call:ice'
      ) {
        const toHandle = normalizeHandle(String(msg.toHandle || ''));
        if (!toHandle) return;

        if (type === 'call:ring') {
          const online = store.isUserOnline(toHandle);
          const toUser = store.getSafeUser(toHandle);
          if (!online) {
            // Log missed/offline call honestly on the server!
            const rec = store.logCall({
              fromHandle: client.handle,
              fromName: client.name,
              toHandle,
              toName: toUser?.name || toHandle,
              type: msg.callType === 'video' ? 'video' : 'suara',
              status: 'offline',
              durationSec: 0,
              accentColor: toUser?.avatarColor || '#059669',
            });
            ws.send(JSON.stringify({ type: 'call:offline', toHandle, callId: msg.callId, callRecord: rec }));
            return;
          }
          sendToHandle(toHandle, {
            type: 'call:ring',
            callId: msg.callId,
            callType: msg.callType === 'video' ? 'video' : 'suara',
            fromHandle: client.handle,
            fromName: client.name,
            fromAvatarColor: store.getSafeUser(client.handle)?.avatarColor || '#059669',
          });
          return;
        }

        if (type === 'call:reject' || type === 'call:busy' || type === 'call:end') {
          if (msg.logCall) {
            const peerUser = store.getSafeUser(toHandle);
            const rec = store.logCall({
              fromHandle: msg.isCaller ? client.handle : toHandle,
              fromName: msg.isCaller ? client.name : peerUser?.name || toHandle,
              toHandle: msg.isCaller ? toHandle : client.handle,
              toName: msg.isCaller ? peerUser?.name || toHandle : client.name,
              type: msg.callType === 'video' ? 'video' : 'suara',
              status:
                type === 'call:reject'
                  ? 'ditolak'
                  : type === 'call:busy'
                  ? 'sibuk'
                  : (Number(msg.durationSec) || 0) > 0
                  ? 'terjawab'
                  : 'terlewat',
              durationSec: Math.max(0, Number(msg.durationSec) || 0),
              accentColor: peerUser?.avatarColor || '#059669',
            });
            sendToHandle(client.handle, { type: 'call:logged', callRecord: rec });
            sendToHandle(toHandle, { type: 'call:logged', callRecord: rec });
          }
        }

        sendToHandle(toHandle, {
          ...msg,
          fromHandle: client.handle,
          fromName: client.name,
        });
        return;
      }

      // ── Real WebRTC Group Video Call (4+ mesh signaling) ──
      if (type === 'groupcall:join') {
        const roomId = String(msg.roomId || '');
        if (!roomId) return;
        const room = groupCallRooms.get(roomId) || new Map();
        const existingPeers = Array.from(room.values()).filter((p) => p.handle !== client!.handle);
        const meUser = store.getSafeUser(client.handle);
        const entry = {
          handle: client.handle,
          name: client.name,
          avatarColor: meUser?.avatarColor || '#059669',
        };
        room.set(client.handle, entry);
        groupCallRooms.set(roomId, room);

        ws.send(JSON.stringify({ type: 'groupcall:peers', roomId, peers: existingPeers }));
        for (const p of existingPeers) {
          sendToHandle(p.handle, { type: 'groupcall:peer_joined', roomId, peer: entry });
        }

        // Notify group thread participants who aren't in the call yet
        if (msg.notifyThreadId) {
          const th = store.getThread(String(msg.notifyThreadId));
          if (th) {
            for (const member of th.participants) {
              if (member !== client.handle && !room.has(member)) {
                sendToHandle(member, {
                  type: 'groupcall:invite',
                  roomId,
                  threadId: th.id,
                  threadName: th.name,
                  fromHandle: client.handle,
                  fromName: client.name,
                  callType: msg.callType === 'suara' ? 'suara' : 'video',
                });
              }
            }
          }
        }
        return;
      }

      if (type === 'groupcall:leave') {
        const roomId = String(msg.roomId || '');
        const room = groupCallRooms.get(roomId);
        if (room) {
          room.delete(client.handle);
          for (const p of room.values()) {
            sendToHandle(p.handle, { type: 'groupcall:peer_left', roomId, handle: client.handle });
          }
          if (room.size === 0) groupCallRooms.delete(roomId);
        }
        return;
      }

      if (type === 'groupcall:offer' || type === 'groupcall:answer' || type === 'groupcall:ice') {
        const toHandle = normalizeHandle(String(msg.toHandle || ''));
        if (!toHandle) return;
        sendToHandle(toHandle, {
          ...msg,
          fromHandle: client.handle,
          fromName: client.name,
        });
      }
    });

    ws.on('close', () => {
      if (!client) return;
      const set = socketsByHandle.get(client.handle);
      if (set) {
        set.delete(client);
        if (set.size === 0) socketsByHandle.delete(client.handle);
      }
      const stillOnline = store.setOnline(client.handle, -1);
      // Clean up from any group call rooms
      for (const [roomId, room] of groupCallRooms.entries()) {
        if (room.has(client.handle)) {
          room.delete(client.handle);
          for (const p of room.values()) {
            sendToHandle(p.handle, { type: 'groupcall:peer_left', roomId, handle: client.handle });
          }
          if (room.size === 0) groupCallRooms.delete(roomId);
        }
      }
      broadcastAll({
        type: 'presence:update',
        handle: client.handle,
        online: stillOnline,
        lastSeen: Date.now(),
      });
    });
  });

  // ── REST Endpoints (`/api/inbox/*`) ──
  app.get('/api/inbox/bootstrap', (req, res) => {
    try {
      const handle = String(req.query.handle || '@kreator.genvar');
      const name = typeof req.query.name === 'string' ? req.query.name : undefined;
      const avatarColor = typeof req.query.avatarColor === 'string' ? req.query.avatarColor : undefined;
      const payload = store.getBootstrap(handle, name, avatarColor);
      return res.json(payload);
    } catch (err) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal memuat Kotak Masuk.' });
    }
  });

  app.get('/api/inbox/users', (req, res) => {
    const q = String(req.query.q || '').trim().toLowerCase();
    const users = store.getAllUsers().filter(
      (u) => !q || u.name.toLowerCase().includes(q) || u.handle.toLowerCase().includes(q) || u.bio.toLowerCase().includes(q)
    );
    return res.json({ users });
  });

  app.post('/api/inbox/threads/dm', (req, res) => {
    try {
      const fromHandle = String(req.body?.fromHandle || '');
      const toHandle = String(req.body?.toHandle || '');
      if (!fromHandle || !toHandle) return res.status(400).json({ error: 'Handle pengirim dan tujuan wajib diisi.' });
      const raw = store.ensureDmThread(fromHandle, toHandle);
      pushThreadUpdate(raw.id, 'thread:updated');
      return res.json({ thread: store.projectThreadForUser(raw, fromHandle) });
    } catch (err) {
      return res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal membuka obrolan.' });
    }
  });

  app.post('/api/inbox/threads/seller', (req, res) => {
    try {
      const { buyerHandle, sellerHandle, sellerName, productId, productTitle, productPrice, productImage } = req.body || {};
      if (!buyerHandle || !sellerName || !productId || !productTitle) {
        return res.status(400).json({ error: 'Data produk atau penjual belum lengkap.' });
      }
      const raw = store.ensureSellerThread({
        buyerHandle: String(buyerHandle),
        sellerHandle: sellerHandle ? String(sellerHandle) : undefined,
        sellerName: String(sellerName),
        productId: String(productId),
        productTitle: String(productTitle),
        productPrice: Number(productPrice) || 0,
        productImage: typeof productImage === 'string' ? productImage : undefined,
      });
      store.updatePrefs(String(buyerHandle), { martLinked: true });
      pushThreadUpdate(raw.id, 'thread:updated');
      return res.json({ thread: store.projectThreadForUser(raw, String(buyerHandle)) });
    } catch (err) {
      return res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal menyinkronkan chat toko.' });
    }
  });

  app.post('/api/inbox/threads/group', (req, res) => {
    try {
      const { creatorHandle, name, description, memberHandles } = req.body || {};
      const raw = store.createGroup({
        creatorHandle: String(creatorHandle || ''),
        name: String(name || ''),
        description: typeof description === 'string' ? description : undefined,
        memberHandles: Array.isArray(memberHandles) ? memberHandles.map(String) : [],
      });
      pushThreadUpdate(raw.id, 'thread:updated');
      return res.json({ thread: raw });
    } catch (err) {
      return res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal membuat grup.' });
    }
  });

  app.post('/api/inbox/threads/:id/group-action', (req, res) => {
    try {
      const raw = store.updateGroup(String(req.body?.actorHandle || ''), req.params.id, req.body?.action || {});
      pushThreadUpdate(raw.id, 'thread:updated');
      if (req.body?.action?.targetHandle) {
        sendToHandle(String(req.body.action.targetHandle), { type: 'thread:updated', thread: raw });
      }
      return res.json({ thread: raw });
    } catch (err) {
      return res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal memperbarui grup.' });
    }
  });

  app.post('/api/inbox/threads/:id/flag', (req, res) => {
    const flag = req.body?.flag as 'pin' | 'mute' | 'archive' | 'lock';
    const actorHandle = String(req.body?.actorHandle || '');
    if (!['pin', 'mute', 'archive', 'lock'].includes(flag)) {
      return res.status(400).json({ error: 'Aksi tidak dikenal.' });
    }
    const result = store.toggleThreadFlag(req.params.id, actorHandle, flag);
    if (!result) return res.status(404).json({ error: 'Obrolan tidak ditemukan.' });
    return res.json({
      active: result.active,
      thread: store.projectThreadForUser(result.thread, actorHandle),
    });
  });

  app.delete('/api/inbox/threads/:id', (req, res) => {
    const actorHandle = String(req.query.handle || req.body?.actorHandle || '');
    store.deleteThreadForUser(req.params.id, actorHandle);
    return res.json({ ok: true });
  });

  app.post('/api/inbox/friends/request', (req, res) => {
    try {
      const item = store.sendFriendRequest(String(req.body?.fromHandle || ''), String(req.body?.toHandle || ''));
      sendToHandle(item.toHandle, { type: 'friend:request', request: item });
      sendToHandle(item.fromHandle, { type: 'friend:request', request: item });
      return res.json({ request: item });
    } catch (err) {
      return res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal mengirim permintaan.' });
    }
  });

  app.post('/api/inbox/friends/:id/respond', (req, res) => {
    try {
      const item = store.respondFriendRequest(req.params.id, String(req.body?.actorHandle || ''), Boolean(req.body?.accept));
      sendToHandle(item.toHandle, { type: 'friend:updated', request: item });
      sendToHandle(item.fromHandle, { type: 'friend:updated', request: item });
      if (item.status === 'accepted') {
        const dm = store.ensureDmThread(item.fromHandle, item.toHandle);
        pushThreadUpdate(dm.id, 'thread:updated');
      }
      return res.json({ request: item });
    } catch (err) {
      return res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal menjawab permintaan.' });
    }
  });

  app.post('/api/inbox/stories', (req, res) => {
    try {
      const story = store.createStory({
        authorHandle: String(req.body?.authorHandle || ''),
        kind: req.body?.kind === 'image' ? 'image' : 'text',
        text: String(req.body?.text || ''),
        imageUrl: typeof req.body?.imageUrl === 'string' ? req.body.imageUrl : undefined,
        bgColor: typeof req.body?.bgColor === 'string' ? req.body.bgColor : '#065f46',
      });
      broadcastAll({ type: 'story:created', story });
      return res.json({ story });
    } catch (err) {
      return res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal membuat cerita.' });
    }
  });

  app.post('/api/inbox/stories/:id/view', (req, res) => {
    const story = store.markStoryViewed(req.params.id, String(req.body?.viewerHandle || ''));
    if (!story) return res.status(404).json({ error: 'Cerita tidak ditemukan.' });
    broadcastAll({ type: 'story:viewed', storyId: story.id, viewerHandle: normalizeHandle(String(req.body?.viewerHandle || '')) });
    return res.json({ story });
  });

  app.post('/api/inbox/stories/:id/reply', (req, res) => {
    try {
      const senderHandle = String(req.body?.senderHandle || '');
      const senderName = String(req.body?.senderName || senderHandle);
      const authorHandle = String(req.body?.authorHandle || '');
      const storyText = String(req.body?.storyText || 'Cerita');
      const replyText = String(req.body?.text || '').trim();
      if (!replyText) return res.status(400).json({ error: 'Balasan tidak boleh kosong.' });
      const dm = store.ensureDmThread(senderHandle, authorHandle);
      const { thread, message } = store.addMessage({
        threadId: dm.id,
        senderHandle,
        senderName,
        text: replyText,
        type: 'text',
        replyTo: { id: req.params.id, senderName: 'Cerita', text: storyText.slice(0, 60) },
      });
      for (const p of thread.participants) {
        sendToHandle(p, { type: 'chat:message', threadId: thread.id, message, thread: store.projectThreadForUser(thread, p) });
      }
      return res.json({ thread: store.projectThreadForUser(thread, senderHandle), message });
    } catch (err) {
      return res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal membalas cerita.' });
    }
  });

  app.post('/api/inbox/notifications/read', (req, res) => {
    const handle = String(req.body?.handle || '');
    const scope = (req.body?.scope || 'all') as 'system' | 'activity' | 'all';
    const id = typeof req.body?.id === 'string' ? req.body.id : undefined;
    store.markNotifsRead(handle, scope, id);
    return res.json({ ok: true });
  });

  app.post('/api/inbox/prefs', (req, res) => {
    const handle = String(req.body?.handle || '');
    const prefs = store.updatePrefs(handle, req.body?.patch || {});
    return res.json({ prefs });
  });

  app.post('/api/inbox/prefs/follow', (req, res) => {
    const resObj = store.toggleFollow(String(req.body?.handle || ''), String(req.body?.targetHandle || ''));
    return res.json(resObj);
  });

  app.post('/api/inbox/prefs/block', (req, res) => {
    const resObj = store.toggleBlock(String(req.body?.handle || ''), String(req.body?.targetHandle || ''));
    return res.json(resObj);
  });

  app.post('/api/inbox/lock/set-pin', (req, res) => {
    try {
      const prefs = store.setPin(String(req.body?.handle || ''), String(req.body?.pin || ''));
      return res.json({ prefs });
    } catch (err) {
      return res.status(400).json({ error: err instanceof Error ? err.message : 'PIN tidak valid.' });
    }
  });

  app.post('/api/inbox/lock/verify-pin', (req, res) => {
    const ok = store.verifyPin(String(req.body?.handle || ''), String(req.body?.pin || ''));
    return res.json({ ok });
  });

  app.post('/api/inbox/calls', (req, res) => {
    const rec = store.logCall({
      fromHandle: normalizeHandle(String(req.body?.fromHandle || '')),
      fromName: String(req.body?.fromName || ''),
      toHandle: normalizeHandle(String(req.body?.toHandle || '')),
      toName: String(req.body?.toName || ''),
      type: req.body?.type === 'video' ? 'video' : 'suara',
      isGroup: Boolean(req.body?.isGroup),
      participantHandles: Array.isArray(req.body?.participantHandles) ? req.body.participantHandles.map(String) : undefined,
      status: req.body?.status || 'terjawab',
      durationSec: Math.max(0, Number(req.body?.durationSec) || 0),
      accentColor: String(req.body?.accentColor || '#059669'),
    });
    return res.json({ callRecord: rec });
  });

  app.post('/api/inbox/public-posts', (req, res) => {
    try {
      const out = store.createPublicPost({
        authorHandle: String(req.body?.authorHandle || ''),
        title: String(req.body?.title || ''),
        body: String(req.body?.body || ''),
        channel: typeof req.body?.channel === 'string' ? req.body.channel : undefined,
      });
      broadcastAll({ type: 'public:post_created', post: out.post });
      return res.json(out);
    } catch (err) {
      return res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal mengirim aspirasi.' });
    }
  });

  app.post('/api/inbox/public-posts/:id/like', (req, res) => {
    try {
      const post = store.likePublicPost(req.params.id, String(req.body?.actorHandle || ''));
      broadcastAll({ type: 'public:post_updated', post });
      return res.json({ post });
    } catch (err) {
      return res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal menyukai postingan.' });
    }
  });

  app.post('/api/inbox/public-posts/:id/comment', (req, res) => {
    try {
      const out = store.commentPublicPost(req.params.id, String(req.body?.actorHandle || ''), String(req.body?.text || ''));
      broadcastAll({ type: 'public:post_updated', post: out.post });
      return res.json(out);
    } catch (err) {
      return res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal mengirim komentar.' });
    }
  });

  return { store, wss };
}
