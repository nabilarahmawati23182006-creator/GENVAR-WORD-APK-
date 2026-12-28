import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Disc3,
  Mic,
  Music2,
  Pause,
  Play,
  ShieldCheck,
  Square,
  Upload,
  Volume2,
} from 'lucide-react';
import {
  formatTimeMMSS,
  LICENSED_STUDIO_AUDIO,
  type LicensedAudioTrack,
} from '../../utils/creativeStudioLogic';
import { soundEngine } from '../../utils/soundEngine';

interface CreativeMusicCenterProps {
  selectedTrack: LicensedAudioTrack | null;
  onSelectTrack: (track: LicensedAudioTrack | null) => void;
  musicVolume: number;
  originalVolume: number;
  fadeInSec: number;
  fadeOutSec: number;
  onChangeMix: (next: {
    musicVolume?: number;
    originalVolume?: number;
    fadeInSec?: number;
    fadeOutSec?: number;
  }) => void;
  onToast: (msg: string) => void;
}

export const CreativeMusicCenter: React.FC<CreativeMusicCenterProps> = ({
  selectedTrack,
  onSelectTrack,
  musicVolume,
  originalVolume,
  fadeInSec,
  fadeOutSec,
  onChangeMix,
  onToast,
}) => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const [localTracks, setLocalTracks] = useState<LicensedAudioTrack[]>([]);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(30);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [voiceOverUrl, setVoiceOverUrl] = useState<string | null>(null);
  const [recError, setRecError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      recorderRef.current?.stream.getTracks().forEach((t) => t.stop());
      if (voiceOverUrl?.startsWith('blob:')) URL.revokeObjectURL(voiceOverUrl);
    };
  }, [voiceOverUrl]);

  const handleUploadAudio = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const probe = new Audio(url);
    probe.onloadedmetadata = () => {
      const dur = Number.isFinite(probe.duration) ? Math.round(probe.duration) : 30;
      const track: LicensedAudioTrack = {
        id: `loc-${Date.now().toString(36)}`,
        title: file.name.replace(/\.[^.]+$/, '').slice(0, 28),
        artist: 'File Perangkat Lokal',
        durationSec: Math.max(1, dur),
        bpm: 0,
        licenseType: 'audio_perangkat',
        licenseLabel: 'Audio Pribadi Perangkat (tanggung jawab pengguna)',
        accentColor: '#1d4ed8',
        audioUrl: url,
        isLocalUpload: true,
      };
      setLocalTracks((prev) => [track, ...prev]);
      onSelectTrack(track);
      setTrimStart(0);
      setTrimEnd(track.durationSec);
      onToast(`Audio "${track.title}" siap digunakan.`);
    };
    probe.onerror = () => {
      onToast('Format audio tidak dapat dibaca oleh peramban.');
    };
    e.target.value = '';
  };

  const togglePlayTrack = (track: LicensedAudioTrack) => {
    soundEngine.playClick();
    if (playingId === track.id) {
      audioElRef.current?.pause();
      setPlayingId(null);
      return;
    }
    if (track.audioUrl) {
      if (audioElRef.current) {
        audioElRef.current.src = track.audioUrl;
        audioElRef.current.currentTime = trimStart;
        audioElRef.current.volume = Math.max(0, Math.min(1, musicVolume / 100));
        audioElRef.current.play().catch(() => {});
      }
      setPlayingId(track.id);
    } else {
      setPlayingId(track.id);
      onToast(`Pratinjau katalog "${track.title}" (${track.licenseLabel}). Unggah file audio lokal untuk playback gelombang penuh.`);
    }
  };

  const toggleVoiceOver = async () => {
    soundEngine.playClick();
    setRecError(null);
    if (recording && recorderRef.current) {
      recorderRef.current.stop();
      setRecording(false);
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setRecError('Perekam mikrofon tidak tersedia di peramban ini.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setVoiceOverUrl(url);
        const voTrack: LicensedAudioTrack = {
          id: `vo-${Date.now().toString(36)}`,
          title: `Voice-Over ${new Date().toLocaleTimeString('id-ID')}`,
          artist: 'Rekaman Mikrofon Saya',
          durationSec: 15,
          bpm: 0,
          licenseType: 'audio_perangkat',
          licenseLabel: 'Rekaman Pribadi (Bebas Hak Cipta)',
          accentColor: '#e11d48',
          audioUrl: url,
          isLocalUpload: true,
        };
        setLocalTracks((prev) => [voTrack, ...prev]);
        onSelectTrack(voTrack);
        onToast('Rekaman Voice-Over tersimpan & dipilih sebagai audio.');
      };
      recorderRef.current = rec;
      rec.start();
      setRecording(true);
    } catch {
      setRecError('Izin mikrofon ditolak atau tidak tersedia. Aktifkan izin di pengaturan peramban.');
    }
  };

  const allTracks = [...localTracks, ...LICENSED_STUDIO_AUDIO];

  return (
    <div className="space-y-3">
      <audio ref={audioElRef} onEnded={() => setPlayingId(null)} className="hidden" />

      {/* Top Upload & Voice-Over */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl bg-emerald-600 px-3 text-xs font-extrabold text-white hover:bg-emerald-500 active:scale-[0.98] transition"
        >
          <Upload className="h-4 w-4" />
          <span>Impor Audio Lokal</span>
        </button>
        <input ref={fileRef} type="file" accept="audio/*" onChange={handleUploadAudio} className="hidden" />

        <button
          type="button"
          onClick={toggleVoiceOver}
          className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl px-3 text-xs font-extrabold text-white transition ${
            recording
              ? 'bg-rose-600 animate-pulse'
              : 'border border-rose-500/40 bg-rose-600/25 text-rose-100 hover:bg-rose-600/40'
          }`}
        >
          {recording ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          <span>{recording ? 'Stop Rekam' : 'Rekam Voice-Over'}</span>
        </button>
      </div>

      {recError && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-[11px] text-rose-200">
          {recError}
        </div>
      )}

      {voiceOverUrl && (
        <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-3 space-y-1.5">
          <p className="text-[11px] font-bold text-emerald-200">Rekaman Voice-Over Terbaru</p>
          <audio src={voiceOverUrl} controls className="w-full h-9" />
        </div>
      )}

      {/* Mixer Volume & Fade */}
      <div className="rounded-2xl border border-white/10 bg-[#0b192d] p-3.5 space-y-2.5 text-xs">
        <div className="flex items-center gap-1.5 font-extrabold text-white">
          <Volume2 className="h-4 w-4 text-emerald-400" />
          <span>Mixer Audio &amp; Fade</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="space-y-1">
            <div className="flex justify-between text-slate-300">
              <span>Volume Musik</span>
              <span className="font-mono text-emerald-300">{musicVolume}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={musicVolume}
              onChange={(e) => onChangeMix({ musicVolume: Number(e.target.value) })}
              className="w-full accent-emerald-500"
            />
          </label>
          <label className="space-y-1">
            <div className="flex justify-between text-slate-300">
              <span>Audio Asli Video</span>
              <span className="font-mono text-sky-300">{originalVolume}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={originalVolume}
              onChange={(e) => onChangeMix({ originalVolume: Number(e.target.value) })}
              className="w-full accent-sky-500"
            />
          </label>
          <label className="space-y-1">
            <div className="flex justify-between text-slate-300">
              <span>Fade In</span>
              <span className="font-mono text-emerald-300">{fadeInSec}s</span>
            </div>
            <input
              type="range"
              min={0}
              max={5}
              step={0.5}
              value={fadeInSec}
              onChange={(e) => onChangeMix({ fadeInSec: Number(e.target.value) })}
              className="w-full accent-emerald-500"
            />
          </label>
          <label className="space-y-1">
            <div className="flex justify-between text-slate-300">
              <span>Fade Out</span>
              <span className="font-mono text-emerald-300">{fadeOutSec}s</span>
            </div>
            <input
              type="range"
              min={0}
              max={5}
              step={0.5}
              value={fadeOutSec}
              onChange={(e) => onChangeMix({ fadeOutSec: Number(e.target.value) })}
              className="w-full accent-emerald-500"
            />
          </label>
        </div>

        {selectedTrack && (
          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/10">
            <label className="space-y-1">
              <div className="flex justify-between text-slate-300">
                <span>Potong Mulai</span>
                <span className="font-mono text-emerald-300">{formatTimeMMSS(trimStart)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={Math.max(1, selectedTrack.durationSec - 1)}
                value={trimStart}
                onChange={(e) => setTrimStart(Math.min(trimEnd - 1, Number(e.target.value)))}
                className="w-full accent-emerald-500"
              />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between text-slate-300">
                <span>Potong Akhir</span>
                <span className="font-mono text-emerald-300">{formatTimeMMSS(trimEnd)}</span>
              </div>
              <input
                type="range"
                min={1}
                max={selectedTrack.durationSec}
                value={Math.min(trimEnd, selectedTrack.durationSec)}
                onChange={(e) => setTrimEnd(Math.max(trimStart + 1, Number(e.target.value)))}
                className="w-full accent-emerald-500"
              />
            </label>
          </div>
        )}
      </div>

      {/* Licensed Catalog */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-[11px] font-bold text-slate-300 px-1">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            Katalog Audio Resmi &amp; Lisensi Jelas
          </span>
          <span className="text-slate-400">{allTracks.length} trek</span>
        </div>

        {allTracks.map((tr) => {
          const isSelected = selectedTrack?.id === tr.id;
          const isPlaying = playingId === tr.id;
          return (
            <div
              key={tr.id}
              className={`flex items-center gap-3 rounded-2xl border p-3 transition ${
                isSelected
                  ? 'border-emerald-400 bg-emerald-500/15'
                  : 'border-white/10 bg-[#0b192d]'
              }`}
            >
              <button
                type="button"
                onClick={() => togglePlayTrack(tr)}
                aria-label={isPlaying ? `Jeda ${tr.title}` : `Putar ${tr.title}`}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white"
                style={{ backgroundColor: tr.accentColor }}
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
              </button>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-extrabold text-white">{tr.title}</p>
                <p className="truncate text-[10px] text-slate-300">
                  {tr.artist} • {formatTimeMMSS(tr.durationSec)}
                </p>
                <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-bold text-emerald-200">
                  <Music2 className="h-2.5 w-2.5" />
                  {tr.licenseLabel}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  onSelectTrack(isSelected ? null : tr);
                  setTrimStart(0);
                  setTrimEnd(tr.durationSec);
                  onToast(isSelected ? 'Audio dilepas dari proyek.' : `"${tr.title}" dipilih untuk proyek.`);
                }}
                className={`shrink-0 inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-bold ${
                  isSelected
                    ? 'bg-emerald-600 text-white'
                    : 'border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
                }`}
              >
                {isSelected ? <Check className="h-3.5 w-3.5" /> : <Disc3 className="h-3.5 w-3.5" />}
                <span>{isSelected ? 'Dipakai' : 'Pakai'}</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
