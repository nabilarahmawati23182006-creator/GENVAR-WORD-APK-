import { useCallback, useEffect, useRef, useState } from 'react';
import { normalizeHandle } from '../utils/inboxHelpers';

export type CallPhase = 'idle' | 'ringing_out' | 'ringing_in' | 'connecting' | 'active' | 'ended';

export interface ActiveCallState {
  phase: CallPhase;
  callId: string;
  callType: 'suara' | 'video';
  isGroup: boolean;
  roomId?: string;
  threadId?: string;
  peerHandle: string;
  peerName: string;
  peerColor: string;
  isCaller: boolean;
  muted: boolean;
  camOff: boolean;
  speakerOn: boolean;
  facingMode: 'user' | 'environment';
  durationSec: number;
  statusNote?: string;
  permissionNotice?: string;
}

export interface GroupPeerStream {
  handle: string;
  name: string;
  avatarColor: string;
  stream: MediaStream | null;
}

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

interface UseWebRtcCallOptions {
  meHandle: string;
  meName: string;
  sendSignal: (payload: Record<string, unknown>) => boolean;
  registerSignalListener: (fn: ((msg: Record<string, any>) => void) | null) => void;
  onToast?: (msg: string) => void;
}

export function useWebRtcCall({
  meHandle,
  meName,
  sendSignal,
  registerSignalListener,
  onToast,
}: UseWebRtcCallOptions) {
  const [callState, setCallState] = useState<ActiveCallState | null>(null);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [groupPeers, setGroupPeers] = useState<GroupPeerStream[]>([]);
  const [groupInvite, setGroupInvite] = useState<{
    roomId: string;
    threadId: string;
    threadName: string;
    fromHandle: string;
    fromName: string;
    callType: 'suara' | 'video';
  } | null>(null);

  const pcRef = useRef<RTCPeerConnection | null>(null);
  const groupPcsRef = useRef<Map<string, RTCPeerConnection>>(new Map());
  const localStreamRef = useRef<MediaStream | null>(null);
  const callStateRef = useRef<ActiveCallState | null>(null);
  const timerRef = useRef<number | null>(null);
  const ringAudioRef = useRef<{ ctx: AudioContext; osc: number } | null>(null);
  const toastRef = useRef(onToast);
  toastRef.current = onToast;
  callStateRef.current = callState;

  const stopRingTone = useCallback(() => {
    const r = ringAudioRef.current;
    if (r) {
      window.clearInterval(r.osc);
      void r.ctx.close().catch(() => {});
      ringAudioRef.current = null;
    }
  }, []);

  const startRingTone = useCallback(
    (incoming: boolean) => {
      stopRingTone();
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const beep = () => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = incoming ? 660 : 440;
          gain.gain.setValueAtTime(0.06, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.48);
        };
        beep();
        const id = window.setInterval(beep, incoming ? 1600 : 2200);
        ringAudioRef.current = { ctx, osc: id };
      } catch {
        // Audio autoplay may be locked until first user gesture
      }
    },
    [stopRingTone]
  );

  const cleanupMediaAndPcs = useCallback(() => {
    stopRingTone();
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (pcRef.current) {
      pcRef.current.close();
      pcRef.current = null;
    }
    for (const pc of groupPcsRef.current.values()) {
      pc.close();
    }
    groupPcsRef.current.clear();
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    }
    setLocalStream(null);
    setRemoteStream(null);
    setGroupPeers([]);
  }, [stopRingTone]);

  const acquireMedia = useCallback(
    async (callType: 'suara' | 'video', facingMode: 'user' | 'environment' = 'user'): Promise<{ stream: MediaStream | null; notice?: string }> => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        return {
          stream: null,
          notice: 'Browser ini belum mendukung akses mikrofon/kamera langsung. Panggilan tetap tersambung via sinyal server.',
        };
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: callType === 'video' ? { facingMode, width: { ideal: 640 }, height: { ideal: 480 } } : false,
        });
        localStreamRef.current = stream;
        setLocalStream(stream);
        return { stream };
      } catch {
        if (callType === 'video') {
          try {
            const audioOnly = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
            localStreamRef.current = audioOnly;
            setLocalStream(audioOnly);
            return {
              stream: audioOnly,
              notice: 'Kamera tidak tersedia atau izin ditolak. Beralih ke suara saja.',
            };
          } catch {
            // Fall through
          }
        }
        return {
          stream: null,
          notice: 'Izin mikrofon/kamera ditolak atau perangkat tidak memiliki kamera/mic. Silakan izinkan akses di pengaturan browser.',
        };
      }
    },
    []
  );

  const startDurationTimer = useCallback(() => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = window.setInterval(() => {
      setCallState((prev) => (prev && prev.phase === 'active' ? { ...prev, durationSec: prev.durationSec + 1 } : prev));
    }, 1000);
  }, []);

  const createSinglePc = useCallback(
    (peerHandle: string, stream: MediaStream | null) => {
      if (pcRef.current) pcRef.current.close();
      const pc = new RTCPeerConnection(RTC_CONFIG);
      pcRef.current = pc;

      if (stream) {
        stream.getTracks().forEach((track) => pc.addTrack(track, stream));
      }

      pc.ontrack = (ev) => {
        if (ev.streams && ev.streams[0]) {
          setRemoteStream(ev.streams[0]);
        }
      };

      pc.onicecandidate = (ev) => {
        if (ev.candidate) {
          sendSignal({
            type: 'call:ice',
            toHandle: peerHandle,
            candidate: ev.candidate,
          });
        }
      };

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === 'connected') {
          stopRingTone();
          setCallState((prev) => (prev ? { ...prev, phase: 'active', statusNote: 'Terhubung' } : prev));
          startDurationTimer();
        }
      };
      return pc;
    },
    [sendSignal, stopRingTone, startDurationTimer]
  );

  const createGroupPc = useCallback(
    (roomId: string, peerHandle: string, peerName: string, avatarColor: string, stream: MediaStream | null) => {
      const existing = groupPcsRef.current.get(peerHandle);
      if (existing) existing.close();
      const pc = new RTCPeerConnection(RTC_CONFIG);
      groupPcsRef.current.set(peerHandle, pc);

      if (stream) {
        stream.getTracks().forEach((t) => pc.addTrack(t, stream));
      }

      pc.ontrack = (ev) => {
        const remote = ev.streams?.[0] || null;
        setGroupPeers((prev) => {
          const idx = prev.findIndex((p) => p.handle === peerHandle);
          if (idx === -1) return [...prev, { handle: peerHandle, name: peerName, avatarColor, stream: remote }];
          const clone = [...prev];
          clone[idx] = { ...clone[idx], stream: remote };
          return clone;
        });
      };

      pc.onicecandidate = (ev) => {
        if (ev.candidate) {
          sendSignal({
            type: 'groupcall:ice',
            roomId,
            toHandle: peerHandle,
            candidate: ev.candidate,
          });
        }
      };
      return pc;
    },
    [sendSignal]
  );

  const endCall = useCallback(
    (notifyPeer = true) => {
      const current = callStateRef.current;
      if (current) {
        if (current.isGroup && current.roomId) {
          sendSignal({ type: 'groupcall:leave', roomId: current.roomId });
        } else if (notifyPeer && current.phase !== 'ended') {
          sendSignal({
            type: 'call:end',
            toHandle: current.peerHandle,
            callId: current.callId,
            callType: current.callType,
            isCaller: current.isCaller,
            durationSec: current.durationSec,
            logCall: true,
          });
        }
      }
      cleanupMediaAndPcs();
      setCallState(null);
    },
    [sendSignal, cleanupMediaAndPcs]
  );

  const startCall = useCallback(
    async (peer: { handle: string; name: string; avatarColor: string }, callType: 'suara' | 'video') => {
      const targetHandle = normalizeHandle(peer.handle);
      if (targetHandle === meHandle) {
        toastRef.current?.('Tidak dapat menelepon akun sendiri.');
        return;
      }
      const callId = `c-${Date.now()}`;
      setCallState({
        phase: 'ringing_out',
        callId,
        callType,
        isGroup: false,
        peerHandle: targetHandle,
        peerName: peer.name,
        peerColor: peer.avatarColor,
        isCaller: true,
        muted: false,
        camOff: callType === 'suara',
        speakerOn: true,
        facingMode: 'user',
        durationSec: 0,
        statusNote: 'Memanggil...',
      });
      startRingTone(false);

      const { notice } = await acquireMedia(callType, 'user');
      if (notice) {
        setCallState((prev) => (prev ? { ...prev, permissionNotice: notice } : prev));
      }

      const ok = sendSignal({
        type: 'call:ring',
        callId,
        callType,
        toHandle: targetHandle,
      });
      if (!ok) {
        stopRingTone();
        setCallState((prev) => (prev ? { ...prev, phase: 'ended', statusNote: 'Tidak ada koneksi server.' } : prev));
        window.setTimeout(() => endCall(false), 1800);
      }
    },
    [meHandle, startRingTone, acquireMedia, sendSignal, stopRingTone, endCall]
  );

  const acceptIncomingCall = useCallback(async () => {
    const current = callStateRef.current;
    if (!current || current.phase !== 'ringing_in') return;
    stopRingTone();
    setCallState((prev) => (prev ? { ...prev, phase: 'connecting', statusNote: 'Menyambungkan...' } : prev));
    const { stream, notice } = await acquireMedia(current.callType, 'user');
    createSinglePc(current.peerHandle, stream);
    setCallState((prev) =>
      prev ? { ...prev, permissionNotice: notice, phase: 'active', statusNote: 'Terhubung' } : prev
    );
    startDurationTimer();
    sendSignal({
      type: 'call:accept',
      callId: current.callId,
      callType: current.callType,
      toHandle: current.peerHandle,
    });
  }, [stopRingTone, acquireMedia, createSinglePc, sendSignal, startDurationTimer]);

  const rejectIncomingCall = useCallback(() => {
    const current = callStateRef.current;
    if (!current) return;
    sendSignal({
      type: 'call:reject',
      callId: current.callId,
      callType: current.callType,
      toHandle: current.peerHandle,
      isCaller: false,
      durationSec: 0,
      logCall: true,
    });
    cleanupMediaAndPcs();
    setCallState(null);
  }, [sendSignal, cleanupMediaAndPcs]);

  const startGroupCall = useCallback(
    async (thread: { id: string; name: string; avatarColor: string }, callType: 'suara' | 'video' = 'video') => {
      const roomId = `gc-${thread.id}`;
      setGroupInvite(null);
      setCallState({
        phase: 'active',
        callId: `g-${Date.now()}`,
        callType,
        isGroup: true,
        roomId,
        threadId: thread.id,
        peerHandle: thread.id,
        peerName: thread.name,
        peerColor: thread.avatarColor,
        isCaller: true,
        muted: false,
        camOff: callType === 'suara',
        speakerOn: true,
        facingMode: 'user',
        durationSec: 0,
        statusNote: 'Ruang panggilan grup (4+ peserta)',
      });
      const { notice } = await acquireMedia(callType, 'user');
      if (notice) setCallState((prev) => (prev ? { ...prev, permissionNotice: notice } : prev));
      startDurationTimer();
      sendSignal({
        type: 'groupcall:join',
        roomId,
        notifyThreadId: thread.id,
        callType,
      });
    },
    [acquireMedia, startDurationTimer, sendSignal]
  );

  const toggleMute = useCallback(() => {
    setCallState((prev) => {
      if (!prev) return prev;
      const nextMuted = !prev.muted;
      localStreamRef.current?.getAudioTracks().forEach((t) => {
        t.enabled = !nextMuted;
      });
      return { ...prev, muted: nextMuted };
    });
  }, []);

  const toggleCamera = useCallback(() => {
    setCallState((prev) => {
      if (!prev) return prev;
      const nextOff = !prev.camOff;
      localStreamRef.current?.getVideoTracks().forEach((t) => {
        t.enabled = !nextOff;
      });
      return { ...prev, camOff: nextOff };
    });
  }, []);

  const switchCamera = useCallback(async () => {
    const current = callStateRef.current;
    if (!current || current.callType !== 'video') return;
    const nextFacing = current.facingMode === 'user' ? 'environment' : 'user';
    try {
      const nextStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: nextFacing },
        audio: false,
      });
      const newVideoTrack = nextStream.getVideoTracks()[0];
      if (!newVideoTrack) return;
      const oldVideo = localStreamRef.current?.getVideoTracks()[0];
      if (oldVideo) {
        oldVideo.stop();
        localStreamRef.current?.removeTrack(oldVideo);
      }
      localStreamRef.current?.addTrack(newVideoTrack);
      const replaceInPc = (pc: RTCPeerConnection | null) => {
        const sender = pc?.getSenders().find((s) => s.track?.kind === 'video');
        if (sender) void sender.replaceTrack(newVideoTrack);
      };
      replaceInPc(pcRef.current);
      groupPcsRef.current.forEach((pc) => replaceInPc(pc));
      setCallState((prev) => (prev ? { ...prev, facingMode: nextFacing } : prev));
    } catch {
      toastRef.current?.('Kamera belakang tidak tersedia di perangkat ini.');
    }
  }, []);

  const toggleSpeaker = useCallback(() => {
    setCallState((prev) => (prev ? { ...prev, speakerOn: !prev.speakerOn } : prev));
  }, []);

  // Wire WebSocket signaling handler globally
  useEffect(() => {
    registerSignalListener(async (msg) => {
      const type = String(msg.type || '');
      const current = callStateRef.current;

      if (type === 'call:ring') {
        if (current) {
          sendSignal({
            type: 'call:busy',
            callId: msg.callId,
            callType: msg.callType,
            toHandle: msg.fromHandle,
            isCaller: false,
            durationSec: 0,
            logCall: true,
          });
          return;
        }
        startRingTone(true);
        setCallState({
          phase: 'ringing_in',
          callId: String(msg.callId || Date.now()),
          callType: msg.callType === 'video' ? 'video' : 'suara',
          isGroup: false,
          peerHandle: String(msg.fromHandle),
          peerName: String(msg.fromName || msg.fromHandle),
          peerColor: String(msg.fromAvatarColor || '#059669'),
          isCaller: false,
          muted: false,
          camOff: msg.callType !== 'video',
          speakerOn: true,
          facingMode: 'user',
          durationSec: 0,
          statusNote: 'Panggilan masuk...',
        });
        return;
      }

      if (type === 'call:offline') {
        stopRingTone();
        setCallState((prev) =>
          prev
            ? {
                ...prev,
                phase: 'ended',
                statusNote: `${prev.peerName} sedang offline. Tercatat di riwayat Panggilan.`,
              }
            : prev
        );
        window.setTimeout(() => {
          cleanupMediaAndPcs();
          setCallState(null);
        }, 2500);
        return;
      }

      if (type === 'call:reject' || type === 'call:busy') {
        stopRingTone();
        setCallState((prev) =>
          prev
            ? {
                ...prev,
                phase: 'ended',
                statusNote: type === 'call:busy' ? 'Lawan sedang sibuk di panggilan lain.' : 'Panggilan ditolak.',
              }
            : prev
        );
        window.setTimeout(() => {
          cleanupMediaAndPcs();
          setCallState(null);
        }, 2200);
        return;
      }

      if (type === 'call:end') {
        cleanupMediaAndPcs();
        setCallState(null);
        toastRef.current?.('Panggilan berakhir.');
        return;
      }

      if (type === 'call:accept') {
        stopRingTone();
        setCallState((prev) => (prev ? { ...prev, phase: 'active', statusNote: 'Terhubung' } : prev));
        startDurationTimer();
        try {
          const pc = createSinglePc(String(msg.fromHandle), localStreamRef.current);
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          sendSignal({
            type: 'call:offer',
            toHandle: msg.fromHandle,
            sdp: offer,
          });
        } catch (err) {
          console.error('[WebRTC] offer error:', err);
        }
        return;
      }

      if (type === 'call:offer' && msg.sdp) {
        try {
          const pc = pcRef.current || createSinglePc(String(msg.fromHandle), localStreamRef.current);
          await pc.setRemoteDescription(new RTCSessionDescription(msg.sdp));
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          sendSignal({
            type: 'call:answer',
            toHandle: msg.fromHandle,
            sdp: answer,
          });
        } catch (err) {
          console.error('[WebRTC] answer error:', err);
        }
        return;
      }

      if (type === 'call:answer' && msg.sdp && pcRef.current) {
        try {
          await pcRef.current.setRemoteDescription(new RTCSessionDescription(msg.sdp));
        } catch (err) {
          console.error('[WebRTC] setRemoteDescription error:', err);
        }
        return;
      }

      if (type === 'call:ice' && msg.candidate && pcRef.current) {
        try {
          await pcRef.current.addIceCandidate(new RTCIceCandidate(msg.candidate));
        } catch {}
        return;
      }

      // ── Group Call (4+ Mesh) ──
      if (type === 'groupcall:invite') {
        if (!callStateRef.current) {
          setGroupInvite({
            roomId: String(msg.roomId),
            threadId: String(msg.threadId),
            threadName: String(msg.threadName || 'Grup'),
            fromHandle: String(msg.fromHandle),
            fromName: String(msg.fromName || msg.fromHandle),
            callType: msg.callType === 'suara' ? 'suara' : 'video',
          });
        }
        return;
      }

      if (type === 'groupcall:peers' && Array.isArray(msg.peers)) {
        const roomId = String(msg.roomId);
        for (const p of msg.peers) {
          setGroupPeers((prev) => (prev.some((x) => x.handle === p.handle) ? prev : [...prev, { ...p, stream: null }]));
          const pc = createGroupPc(roomId, p.handle, p.name, p.avatarColor, localStreamRef.current);
          try {
            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);
            sendSignal({ type: 'groupcall:offer', roomId, toHandle: p.handle, sdp: offer });
          } catch {}
        }
        return;
      }

      if (type === 'groupcall:peer_joined' && msg.peer) {
        const p = msg.peer;
        setGroupPeers((prev) => (prev.some((x) => x.handle === p.handle) ? prev : [...prev, { ...p, stream: null }]));
        return;
      }

      if (type === 'groupcall:peer_left') {
        const pc = groupPcsRef.current.get(String(msg.handle));
        if (pc) {
          pc.close();
          groupPcsRef.current.delete(String(msg.handle));
        }
        setGroupPeers((prev) => prev.filter((p) => p.handle !== msg.handle));
        return;
      }

      if (type === 'groupcall:offer' && msg.sdp) {
        const roomId = String(msg.roomId);
        const pc = createGroupPc(roomId, String(msg.fromHandle), String(msg.fromName || msg.fromHandle), '#059669', localStreamRef.current);
        try {
          await pc.setRemoteDescription(new RTCSessionDescription(msg.sdp));
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          sendSignal({ type: 'groupcall:answer', roomId, toHandle: msg.fromHandle, sdp: answer });
        } catch {}
        return;
      }

      if (type === 'groupcall:answer' && msg.sdp) {
        const pc = groupPcsRef.current.get(String(msg.fromHandle));
        if (pc) {
          try {
            await pc.setRemoteDescription(new RTCSessionDescription(msg.sdp));
          } catch {}
        }
        return;
      }

      if (type === 'groupcall:ice' && msg.candidate) {
        const pc = groupPcsRef.current.get(String(msg.fromHandle));
        if (pc) {
          try {
            await pc.addIceCandidate(new RTCIceCandidate(msg.candidate));
          } catch {}
        }
      }
    });

    return () => {
      registerSignalListener(null);
    };
  }, [registerSignalListener, sendSignal, startRingTone, stopRingTone, startDurationTimer, createSinglePc, createGroupPc, cleanupMediaAndPcs]);

  return {
    meName,
    callState,
    localStream,
    remoteStream,
    groupPeers,
    groupInvite,
    dismissGroupInvite: () => setGroupInvite(null),
    startCall,
    startGroupCall,
    acceptIncomingCall,
    rejectIncomingCall,
    endCall,
    toggleMute,
    toggleCamera,
    switchCamera,
    toggleSpeaker,
  };
}
