import React, { useEffect, useRef } from 'react';
import {
  Camera,
  CameraOff,
  Mic,
  MicOff,
  Phone,
  PhoneOff,
  RefreshCw,
  Users,
  Video,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { ActiveCallState, GroupPeerStream } from '../../hooks/useWebRtcCall';
import { formatCallDuration } from '../../utils/inboxHelpers';

interface CallOverlayProps {
  callState: ActiveCallState | null;
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  groupPeers: GroupPeerStream[];
  meName: string;
  groupInvite: {
    roomId: string;
    threadId: string;
    threadName: string;
    fromHandle: string;
    fromName: string;
    callType: 'suara' | 'video';
  } | null;
  onAcceptIncoming: () => void;
  onRejectIncoming: () => void;
  onEndCall: () => void;
  onToggleMute: () => void;
  onToggleCamera: () => void;
  onSwitchCamera: () => void;
  onToggleSpeaker: () => void;
  onJoinGroupInvite: () => void;
  onDismissGroupInvite: () => void;
}

const VideoSurface: React.FC<{ stream: MediaStream | null; muted?: boolean; mirror?: boolean; className?: string }> = ({
  stream,
  muted = false,
  mirror = false,
  className = '',
}) => {
  const ref = useRef<HTMLVideoElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (el && stream) {
      el.srcObject = stream;
      void el.play().catch(() => {});
    }
  }, [stream]);
  if (!stream) return null;
  return (
    <video
      ref={ref}
      autoPlay
      playsInline
      muted={muted}
      className={`${mirror ? 'scale-x-[-1]' : ''} ${className}`}
    />
  );
};

export const CallOverlay: React.FC<CallOverlayProps> = ({
  callState,
  localStream,
  remoteStream,
  groupPeers,
  meName,
  groupInvite,
  onAcceptIncoming,
  onRejectIncoming,
  onEndCall,
  onToggleMute,
  onToggleCamera,
  onSwitchCamera,
  onToggleSpeaker,
  onJoinGroupInvite,
  onDismissGroupInvite,
}) => {
  // Incoming Group Call Banner (works from ANY tab!)
  if (!callState && groupInvite) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Panggilan grup masuk"
        className="fixed inset-x-3 top-3 z-[90] mx-auto max-w-md rounded-3xl border border-emerald-400/60 bg-emerald-950/95 p-4 text-white shadow-2xl"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white animate-pulse">
            <Users className="h-6 w-6" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-emerald-300">Panggilan {groupInvite.callType === 'video' ? 'Video' : 'Suara'} Grup</p>
            <p className="truncate text-sm font-extrabold">{groupInvite.threadName}</p>
            <p className="truncate text-[11px] text-emerald-100/80">Dari {groupInvite.fromName}</p>
          </div>
        </div>
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={onDismissGroupInvite}
            className="flex-1 min-h-[42px] rounded-full bg-rose-600 text-xs font-extrabold text-white hover:bg-rose-500"
          >
            Abaikan
          </button>
          <button
            type="button"
            onClick={onJoinGroupInvite}
            className="flex-1 min-h-[42px] rounded-full bg-emerald-500 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
          >
            Gabung Sekarang
          </button>
        </div>
      </div>
    );
  }

  if (!callState) return null;

  const isVideo = callState.callType === 'video';
  const hasRemoteVideo = Boolean(remoteStream && remoteStream.getVideoTracks().length > 0);
  const hasLocalVideo = Boolean(localStream && localStream.getVideoTracks().length > 0 && !callState.camOff);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Layar panggilan ${callState.peerName}`}
      className="fixed inset-0 z-[95] flex flex-col bg-gradient-to-b from-emerald-950 via-[#042419] to-slate-950 text-white"
    >
      {/* Background Video or Group Grid */}
      {callState.isGroup ? (
        <div className="flex-1 p-3 pt-14 pb-28 grid grid-cols-2 gap-2.5 overflow-y-auto">
          {/* Self tile */}
          <div className="relative overflow-hidden rounded-2xl border border-emerald-400/50 bg-emerald-900/60 min-h-[160px] flex items-center justify-center">
            {hasLocalVideo ? (
              <VideoSurface stream={localStream} muted mirror={callState.facingMode === 'user'} className="h-full w-full object-cover" />
            ) : (
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-600 font-display text-2xl font-extrabold">
                {meName.slice(0, 1).toUpperCase()}
              </span>
            )}
            <span className="absolute bottom-2 left-2 rounded-full bg-black/55 px-2.5 py-0.5 text-[11px] font-bold">
              Anda ({callState.muted ? 'Bisukan' : 'Aktif'})
            </span>
          </div>

          {/* Connected group peers + placeholders for 4-seat group call */}
          {groupPeers.map((peer) => (
            <div
              key={peer.handle}
              className="relative overflow-hidden rounded-2xl border border-white/15 bg-slate-900/80 min-h-[160px] flex items-center justify-center"
            >
              {peer.stream && peer.stream.getVideoTracks().length > 0 ? (
                <VideoSurface stream={peer.stream} muted={!callState.speakerOn} className="h-full w-full object-cover" />
              ) : (
                <span
                  className="flex h-16 w-16 items-center justify-center rounded-full font-display text-2xl font-extrabold text-white"
                  style={{ backgroundColor: peer.avatarColor }}
                >
                  {peer.name.slice(0, 1).toUpperCase()}
                </span>
              )}
              <span className="absolute bottom-2 left-2 rounded-full bg-black/55 px-2.5 py-0.5 text-[11px] font-bold">
                {peer.name}
              </span>
            </div>
          ))}

          {Array.from({ length: Math.max(0, 3 - groupPeers.length) }).map((_, i) => (
            <div
              key={`empty-seat-${i}`}
              className="rounded-2xl border border-dashed border-emerald-400/35 bg-emerald-950/40 min-h-[160px] flex flex-col items-center justify-center gap-1.5 text-center p-3"
            >
              <Users className="h-7 w-7 text-emerald-400/60" />
              <p className="text-xs font-semibold text-emerald-200/80">Menunggu peserta #{groupPeers.length + i + 2}</p>
              <p className="text-[10px] text-emerald-300/60">Undangan sudah dikirim ke grup</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="relative flex-1 flex flex-col items-center justify-center px-6">
          {/* Remote video full-bleed when active */}
          {isVideo && hasRemoteVideo && (
            <VideoSurface
              stream={remoteStream}
              muted={!callState.speakerOn}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}

          {/* Local PiP preview for 1-on-1 video call */}
          {isVideo && hasLocalVideo && (
            <div className="absolute right-4 top-16 z-20 h-36 w-24 overflow-hidden rounded-2xl border-2 border-emerald-400 shadow-xl bg-black">
              <VideoSurface stream={localStream} muted mirror={callState.facingMode === 'user'} className="h-full w-full object-cover" />
            </div>
          )}

          {/* Peer Identity Center Card */}
          <div className={`relative z-10 flex flex-col items-center text-center space-y-3 ${isVideo && hasRemoteVideo ? 'rounded-3xl bg-black/45 px-6 py-4 backdrop-blur-xs' : ''}`}>
            {!hasRemoteVideo && (
              <div
                className={`flex h-28 w-28 items-center justify-center rounded-full font-display text-4xl font-extrabold text-white ring-4 ring-emerald-400/40 shadow-2xl ${
                  callState.phase === 'ringing_in' || callState.phase === 'ringing_out' ? 'animate-pulse' : ''
                }`}
                style={{ backgroundColor: callState.peerColor }}
              >
                {callState.peerName.slice(0, 1).toUpperCase()}
              </div>
            )}
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold text-emerald-200">
              {isVideo ? <Video className="h-3.5 w-3.5" /> : <Phone className="h-3.5 w-3.5" />}
              <span>{isVideo ? 'Video Call GENVAR WORD' : 'Panggilan Suara GENVAR WORD'}</span>
            </div>
            <h2 className="font-display text-2xl font-extrabold tracking-tight">{callState.peerName}</h2>
            <p className="text-sm font-semibold text-emerald-200">
              {callState.phase === 'active'
                ? formatCallDuration(callState.durationSec)
                : callState.statusNote || (callState.phase === 'ringing_in' ? 'Panggilan masuk...' : 'Memanggil...')}
            </p>
            {callState.permissionNotice && (
              <p className="max-w-xs rounded-2xl border border-amber-300/40 bg-amber-950/75 px-3 py-2 text-[11px] leading-relaxed text-amber-100">
                {callState.permissionNotice}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Top Header during active group call */}
      {callState.isGroup && (
        <div className="fixed inset-x-0 top-0 z-20 flex items-center justify-between px-4 py-3 bg-black/40 backdrop-blur-xs">
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold">{callState.peerName}</p>
            <p className="text-[11px] text-emerald-300 font-semibold">
              {formatCallDuration(callState.durationSec)} · {groupPeers.length + 1} peserta
            </p>
          </div>
          {callState.permissionNotice && (
            <span className="max-w-[50%] truncate rounded-full bg-amber-900/80 px-2.5 py-1 text-[10px] text-amber-100">
              {callState.permissionNotice}
            </span>
          )}
        </div>
      )}

      {/* Bottom Controls */}
      <footer className="relative z-20 px-4 pb-8 pt-4 bg-gradient-to-t from-black/80 to-transparent">
        {callState.phase === 'ringing_in' ? (
          <div className="mx-auto flex max-w-sm items-center justify-around gap-6">
            <button
              type="button"
              onClick={onRejectIncoming}
              aria-label="Tolak panggilan"
              className="flex flex-col items-center gap-2"
            >
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-600 text-white shadow-xl hover:bg-rose-500">
                <PhoneOff className="h-7 w-7" />
              </span>
              <span className="text-xs font-extrabold">Tolak</span>
            </button>
            <button
              type="button"
              onClick={onAcceptIncoming}
              aria-label="Terima panggilan"
              className="flex flex-col items-center gap-2"
            >
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500 text-slate-950 shadow-xl hover:bg-emerald-400 animate-bounce">
                {isVideo ? <Video className="h-7 w-7" /> : <Phone className="h-7 w-7" />}
              </span>
              <span className="text-xs font-extrabold">Terima</span>
            </button>
          </div>
        ) : (
          <div className="mx-auto flex max-w-md flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={callState.muted ? 'Aktifkan mikrofon' : 'Bisukan mikrofon'}
              className={`flex h-13 w-13 h-[52px] w-[52px] items-center justify-center rounded-full transition ${
                callState.muted ? 'bg-rose-500 text-white' : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              {callState.muted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            </button>

            {isVideo && (
              <>
                <button
                  type="button"
                  onClick={onToggleCamera}
                  aria-label={callState.camOff ? 'Nyalakan kamera' : 'Matikan kamera'}
                  className={`flex h-[52px] w-[52px] items-center justify-center rounded-full transition ${
                    callState.camOff ? 'bg-rose-500 text-white' : 'bg-white/15 text-white hover:bg-white/25'
                  }`}
                >
                  {callState.camOff ? <CameraOff className="h-5 w-5" /> : <Camera className="h-5 w-5" />}
                </button>
                <button
                  type="button"
                  onClick={onSwitchCamera}
                  aria-label="Ganti kamera depan atau belakang"
                  className="flex h-[52px] w-[52px] items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
                >
                  <RefreshCw className="h-5 w-5" />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onToggleSpeaker}
              aria-label={callState.speakerOn ? 'Matikan speaker' : 'Nyalakan speaker'}
              className={`flex h-[52px] w-[52px] items-center justify-center rounded-full transition ${
                callState.speakerOn ? 'bg-emerald-600 text-white' : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              {callState.speakerOn ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
            </button>

            <button
              type="button"
              onClick={onEndCall}
              aria-label="Akhiri panggilan"
              className="flex h-[52px] w-[60px] items-center justify-center rounded-full bg-rose-600 text-white shadow-xl hover:bg-rose-500"
            >
              <PhoneOff className="h-6 w-6" />
            </button>
          </div>
        )}
      </footer>
    </div>
  );
};
