import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  BarChart3,
  Camera,
  Check,
  Copy,
  Download,
  Flag,
  Gift,
  Heart,
  Link2,
  Lock,
  MapPin,
  MessageCircle,
  Mic,
  MicOff,
  Monitor,
  Pin,
  Radio,
  RefreshCw,
  Repeat2,
  Search,
  Send,
  Settings,
  Share2,
  Sliders,
  Sparkles,
  Swords,
  ThumbsDown,
  Tv,
  UserPlus,
  Users,
  Video,
  Volume2,
  X,
} from 'lucide-react';
import {
  LIVE_SHARE_FRIENDS,
  LIVE_TOPICS,
  type LiveGiftItem,
} from '../data/liveGifts1000';
import { LiveGiftsSheet, type GiftHistoryEntry } from './LiveGiftsSheet';
import { soundEngine } from '../utils/soundEngine';
import type { UserProfile } from '../types';

export type LiveSubMode = 'camera' | 'studio' | 'audio' | 'broadcast' | 'viewer';

interface GenvarLiveSuiteProps {
  user: UserProfile;
  balance: number;
  initialMode?: LiveSubMode;
  viewerHost?: {
    name: string;
    handle: string;
    title: string;
    viewers: number;
    location?: string;
    gradient: [string, string, string];
  };
  prefillLocation?: string;
  prefillTag?: string;
  onClose: () => void;
  onSwitchMainTab: (mode: 'kamera' | 'buat') => void;
  onBalanceChange: (delta: number) => void;
  onOpenCoinModal: () => void;
  onOpenToast: (msg: string) => void;
}

interface LiveComment {
  id: string;
  author: string;
  text: string;
  isHost?: boolean;
  isSystem?: boolean;
  pinned?: boolean;
  badge?: string;
}

export const GenvarLiveSuite: React.FC<GenvarLiveSuiteProps> = ({
  user,
  balance,
  initialMode = 'camera',
  viewerHost,
  prefillLocation,
  prefillTag,
  onClose,
  onSwitchMainTab,
  onBalanceChange,
  onOpenCoinModal,
  onOpenToast,
}) => {
  const [liveMode, setLiveMode] = useState<LiveSubMode>(initialMode);
  const [liveTitle, setLiveTitle] = useState(
    prefillTag ? `LIVE Spesial ${prefillTag} — GENVAR WORD` : 'DESAIN LOGO BISNIS & UMKM PROFESIONAL'
  );
  const [selectedTopic, setSelectedTopic] = useState(LIVE_TOPICS[0]);
  const [topicSheetOpen, setTopicSheetOpen] = useState(false);
  const [locationVisible, setLocationVisible] = useState(true);
  const [targetGoal, setTargetGoal] = useState(500);
  const [beautyOn, setBeautyOn] = useState(true);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [streamKeyCopied, setStreamKeyCopied] = useState(false);
  const [autoRecord30d, setAutoRecord30d] = useState(true);
  const [selectedFilterCss, setSelectedFilterCss] = useState('contrast(1.06) saturate(1.16)');
  const [camActive, setCamActive] = useState(false);

  // Audio Room 9 seats
  const [audioSeats, setAudioSeats] = useState<
    { index: number; occupant?: string; muted?: boolean; locked?: boolean }[]
  >(() =>
    Array.from({ length: 9 }, (_, i) => ({
      index: i + 1,
      occupant: i === 0 ? user.name : i === 1 ? 'Nabila' : undefined,
      muted: false,
      locked: false,
    }))
  );

  // Active Broadcast / Viewer state
  const [viewerCount, setViewerCount] = useState(viewerHost?.viewers || 1284);
  const [likeCount, setLikeCount] = useState(4820);
  const [shareCount, setShareCount] = useState(312);
  const [pkActive, setPkActive] = useState(false);
  const [pkScoreLeft, setPkScoreLeft] = useState(1420);
  const [pkScoreRight, setPkScoreRight] = useState(1180);
  const [pkSeconds, setPkSeconds] = useState(180);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [comments, setComments] = useState<LiveComment[]>([
    {
      id: 'c-pin',
      author: viewerHost?.name || user.name,
      text: 'Selamat datang di siaran resmi GENVAR WORD! Tap layar & kirim hadiah gratis untuk masuk Liga C4.',
      isHost: true,
      pinned: true,
      badge: 'Host',
    },
    { id: 'c-1', author: 'Daffa Sukabumi', text: 'Mantap kualitas HD jernih banget!' },
    { id: 'c-2', author: 'Rina UMKM', text: 'Hadir dari Cicurug, sukses terus GENVAR WORD!' },
    { id: 'c-3', author: 'System', text: 'Global Official bergabung ke ruang siaran', isSystem: true },
  ]);
  const [commentInput, setCommentInput] = useState('');
  const [floatingHearts, setFloatingHearts] = useState<{ id: number; left: number; icon: string }[]>([]);
  const [giftSheetOpen, setGiftSheetOpen] = useState(false);
  const [shareSheetOpen, setShareSheetOpen] = useState(false);
  const [shareSearch, setShareSearch] = useState('');
  const [giftHistory, setGiftHistory] = useState<GiftHistoryEntry[]>([]);
  const [giftBanner, setGiftBanner] = useState<{ icon: string; text: string } | null>(null);
  const [analyticsOpen, setAnalyticsOpen] = useState(false);
  const [sessionCoinsEarned, setSessionCoinsEarned] = useState(0);
  const [multiGuestCount, setMultiGuestCount] = useState(1);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const heartIdRef = useRef(1);

  const streamKey = 'gv_live_id_984a-e20f-7b12-emerald';
  const isBroadcastActive = liveMode === 'broadcast' || liveMode === 'viewer';

  // Camera stream activation for camera & broadcast modes
  useEffect(() => {
    if (liveMode !== 'camera' && liveMode !== 'broadcast') return;
    let cancelled = false;
    const startCam = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) return;
        const s = await navigator.mediaDevices.getUserMedia({
          video: { facingMode },
          audio: false,
        });
        if (cancelled) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = s;
        if (videoRef.current) {
          videoRef.current.srcObject = s;
        }
        setCamActive(true);
      } catch {
        setCamActive(false);
      }
    };
    void startCam();
    return () => {
      cancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [liveMode, facingMode]);

  // Live broadcast timer & simulated PK tick
  useEffect(() => {
    if (!isBroadcastActive) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
      setViewerCount((v) => Math.max(120, v + Math.floor(Math.random() * 5 - 1)));
      if (pkActive) {
        setPkSeconds((sec) => (sec > 0 ? sec - 1 : 0));
        setPkScoreRight((sc) => sc + Math.floor(Math.random() * 25));
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isBroadcastActive, pkActive]);

  const spawnHeart = (icon = '💚') => {
    const id = heartIdRef.current++;
    const left = 65 + Math.random() * 28;
    setFloatingHearts((prev) => [...prev.slice(-14), { id, left, icon }]);
    setLikeCount((l) => l + 1);
    setTimeout(() => {
      setFloatingHearts((prev) => prev.filter((h) => h.id !== id));
    }, 1800);
  };

  const handleSendComment = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = commentInput.trim();
    if (!clean) return;
    soundEngine.playClick();
    // Simple spam filter for banned words
    const banned = /kasar|spam|scam/i.test(clean);
    if (banned) {
      onOpenToast('Komentar diblokir otomatis oleh moderasi keamanan LIVE.');
      setCommentInput('');
      return;
    }
    setComments((prev) => [
      ...prev,
      {
        id: `c-${Date.now()}`,
        author: user.name,
        text: clean,
        isHost: liveMode === 'broadcast',
        badge: liveMode === 'broadcast' ? 'Host' : 'Fan',
      },
    ]);
    setCommentInput('');
  };

  const handleSendGift = (gift: LiveGiftItem, combo: number) => {
    const totalCost = gift.isFree ? 0 : gift.coins * combo;
    if (totalCost > balance) {
      onOpenToast('Saldo koin tidak cukup. Silakan Isi ulang terlebih dahulu.');
      onOpenCoinModal();
      return;
    }
    if (totalCost > 0) {
      onBalanceChange(-totalCost);
      setSessionCoinsEarned((s) => s + totalCost);
      if (pkActive) setPkScoreLeft((s) => s + totalCost * 2);
    }
    soundEngine.playCoinChime();
    spawnHeart(gift.icon);
    setGiftBanner({
      icon: gift.icon,
      text: `${user.name} mengirim ${gift.name} x${combo}`,
    });
    setTimeout(() => setGiftBanner(null), 2200);
    setComments((prev) => [
      ...prev,
      {
        id: `g-${Date.now()}`,
        author: user.name,
        text: `mengirim ${gift.icon} ${gift.name} x${combo}${totalCost ? ` (${totalCost} koin)` : ' (Gratis)'}`,
        isSystem: true,
      },
    ]);
    setGiftHistory((prev) => [
      {
        id: `gh-${Date.now()}`,
        giftName: gift.name,
        icon: gift.icon,
        coins: gift.coins,
        combo,
        time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      },
      ...prev,
    ]);
  };

  const handleCopyStreamKey = async () => {
    try {
      await navigator.clipboard.writeText(streamKey);
    } catch {
      // ignore clipboard fallback
    }
    setStreamKeyCopied(true);
    onOpenToast('Stream Key terverifikasi berhasil disalin!');
    setTimeout(() => setStreamKeyCopied(false), 1800);
  };

  const formatDuration = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const pinnedComment = comments.find((c) => c.pinned);
  const regularComments = comments.filter((c) => !c.pinned).slice(-5);

  const filteredShareFriends = LIVE_SHARE_FRIENDS.filter((f) =>
    f.name.toLowerCase().includes(shareSearch.trim().toLowerCase())
  );

  const startBroadcast = () => {
    soundEngine.playCoinChime();
    setElapsedSeconds(0);
    setLiveMode('broadcast');
    onOpenToast('Siaran LIVE GENVAR WORD dimulai!');
  };

  /* ── Post-LIVE Analytics Modal ── */
  if (analyticsOpen) {
    return (
      <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#022c22] p-5 text-white">
        <div className="w-full max-w-md rounded-3xl border border-emerald-400/30 bg-white p-6 text-slate-900 shadow-2xl">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#047857] to-[#10b981] text-white">
            <BarChart3 className="h-7 w-7" />
          </div>
          <h2 className="text-center text-lg font-black text-slate-900">Laporan Pasca-LIVE</h2>
          <p className="mt-1 text-center text-xs text-slate-500">{liveTitle}</p>

          <div className="mt-5 grid grid-cols-2 gap-3">
            {[
              { label: 'Total Penonton', value: viewerCount.toLocaleString('id-ID') },
              { label: 'Durasi Siaran', value: formatDuration(elapsedSeconds) },
              { label: 'Total Suka', value: likeCount.toLocaleString('id-ID') },
              { label: 'Pengikut Baru', value: `+${Math.max(12, Math.floor(viewerCount / 28))}` },
              { label: 'Koin Diterima', value: sessionCoinsEarned.toLocaleString('id-ID') },
              { label: 'Peringkat Liga', value: 'Top 10% Liga C4' },
            ].map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-3">
                <p className="text-[11px] font-semibold text-slate-500">{stat.label}</p>
                <p className="mt-0.5 text-base font-black text-[#047857] tabular-nums">{stat.value}</p>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="mt-5 w-full rounded-full bg-gradient-to-r from-[#047857] via-[#059669] to-[#10b981] py-3 text-sm font-extrabold text-white shadow-md"
          >
            Selesai & Kembali
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[55] flex flex-col bg-[#031610] text-white overflow-hidden">
      {/* ── MODE 1 & 4: Pre-Live Camera & Creator Tools ── */}
      {liveMode === 'camera' && (
        <div className="relative flex flex-1 flex-col overflow-hidden">
          {/* Background live camera or emerald studio backdrop */}
          {camActive ? (
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="absolute inset-0 h-full w-full object-cover"
              style={{
                filter: `${beautyOn ? 'brightness(1.06) contrast(1.04) ' : ''}${selectedFilterCss}`,
              }}
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-b from-[#022c22] via-[#064e3b] to-[#02120d]" />
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/85" />

          {/* Header */}
          <header className="relative z-10 flex items-center justify-between px-3.5 pt-3 pb-2">
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup LIVE"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-black/40 backdrop-blur-md"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-black/45 px-3 py-1.5 text-xs font-bold backdrop-blur-md">
              <Gift className="h-3.5 w-3.5 text-emerald-300" />
              <span>Sistem Pemberian Hadiah</span>
            </div>

            <button
              type="button"
              onClick={() => setGiftSheetOpen(true)}
              className="rounded-full bg-[#059669] px-2.5 py-1 text-[10px] font-black text-white"
            >
              1.000
            </button>
          </header>

          {/* 30-day auto-recording banner */}
          {autoRecord30d && (
            <div className="relative z-10 mx-3.5 mt-1 flex items-center justify-between gap-2 rounded-2xl border border-emerald-400/30 bg-white/95 px-3 py-2 text-slate-900 shadow-lg">
              <p className="text-[11px] font-semibold leading-snug">
                Rekaman otomatis LIVE disimpan <span className="font-extrabold text-[#047857]">30 hari</span> di GENVAR Studio.
              </p>
              <button
                type="button"
                onClick={() => setAutoRecord30d(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Title & Topic Card + 2 Rows of Quick Creator Tools */}
          <div className="relative z-10 mt-auto px-3.5 pb-3 space-y-3">
            {/* Title card */}
            <div className="rounded-2xl border border-white/15 bg-black/45 p-3 backdrop-blur-md">
              <input
                type="text"
                value={liveTitle}
                onChange={(e) => setLiveTitle(e.target.value)}
                placeholder="Tambahkan judul LIVE..."
                className="w-full bg-transparent text-sm font-extrabold text-white placeholder:text-white/60 focus:outline-none"
              />
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTopicSheetOpen(true)}
                  className="rounded-full border border-emerald-400/40 bg-emerald-500/20 px-2.5 py-1 text-[11px] font-bold text-emerald-100"
                >
                  + Pilih topik: {selectedTopic}
                </button>
                <button
                  type="button"
                  onClick={() => setLocationVisible((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white/90"
                >
                  <MapPin className="h-3 w-3 text-emerald-300" />
                  <span>{locationVisible ? prefillLocation || 'Sukabumi · Terlihat' : 'Lokasi disembunyikan'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = targetGoal === 500 ? 1500 : targetGoal === 1500 ? 5000 : 500;
                    setTargetGoal(next);
                    onOpenToast(`Target LIVE disetel ke ${next} koin.`);
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-amber-200"
                >
                  <Award className="h-3 w-3" />
                  <span>Target {targetGoal}</span>
                </button>
              </div>
            </div>

            {/* 2 rows quick control icons */}
            <div className="grid grid-cols-5 gap-2 rounded-2xl bg-black/40 p-2.5 backdrop-blur-md">
              {[
                { label: 'Balik', icon: RefreshCw, action: () => setFacingMode((m) => (m === 'user' ? 'environment' : 'user')) },
                { label: 'Percantik', icon: Sparkles, action: () => { setBeautyOn((b) => !b); onOpenToast(beautyOn ? 'Percantik dimatikan' : 'Percantik aktif'); } },
                { label: 'Efek', icon: Sliders, action: () => setSelectedFilterCss((f) => f.includes('hue') ? 'contrast(1.06) saturate(1.16)' : 'hue-rotate(14deg) saturate(1.3)') },
                { label: 'Main Bareng', icon: Users, action: () => onOpenToast('Mode Main Bareng siap mengundang hingga 9 tamu.') },
                { label: 'Jajak', icon: BarChart3, action: () => onOpenToast('Jajak Pendapat LIVE siap dibuat.') },
                { label: 'Fan Club', icon: Heart, action: () => onOpenToast('Fan Club Emerald aktif untuk penonton setia.') },
                { label: 'Pemeran', icon: Monitor, action: () => setLiveMode('studio') },
                { label: 'Promosi', icon: Award, action: () => onOpenToast('Promosi LIVE dibuka untuk jangkauan global.') },
                { label: 'Pengaturan', icon: Settings, action: () => onOpenToast('Resolusi 1080p 60fps & Auto-Reconnect aktif.') },
                { label: 'Bagikan', icon: Share2, action: () => setShareSheetOpen(true) },
              ].map((tool) => {
                const Icon = tool.icon;
                return (
                  <button
                    key={tool.label}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      tool.action();
                    }}
                    className="flex flex-col items-center gap-1 py-1 text-white/90 hover:text-emerald-300"
                  >
                    <Icon className="h-4 w-4" />
                    <span className="text-[10px] font-semibold leading-none">{tool.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Primary Emerald CTA "Siarkan LIVE" */}
            <button
              type="button"
              onClick={startBroadcast}
              className="w-full rounded-full bg-gradient-to-r from-[#047857] via-[#059669] to-[#10b981] py-3.5 text-sm font-black tracking-wide text-white shadow-xl shadow-emerald-950/60 hover:brightness-110 transition"
            >
              Siarkan LIVE
            </button>

            {/* Sub-mode switcher matching PDF */}
            <div className="flex items-center justify-center gap-5 text-xs font-bold">
              <button
                type="button"
                onClick={() => setLiveMode('camera')}
                className="text-emerald-300 border-b-2 border-emerald-400 pb-0.5"
              >
                Kamera perangkat
              </button>
              <button
                type="button"
                onClick={() => setLiveMode('studio')}
                className="text-white/60 hover:text-white"
              >
                LIVE Studio
              </button>
              <button
                type="button"
                onClick={() => setLiveMode('audio')}
                className="text-white/60 hover:text-white"
              >
                Obrolan suara
              </button>
            </div>

            {/* Bottom KAMERA | BUAT | LIVE bar */}
            <div className="flex items-center justify-center gap-6 pt-1 text-xs font-extrabold uppercase tracking-wider">
              <button type="button" onClick={() => onSwitchMainTab('kamera')} className="text-white/55 hover:text-white">
                KAMERA
              </button>
              <button type="button" onClick={() => onSwitchMainTab('buat')} className="text-white/55 hover:text-white">
                BUAT
              </button>
              <span className="text-emerald-300 border-b-2 border-emerald-400 pb-0.5">LIVE</span>
            </div>
          </div>
        </div>
      )}

      {/* ── MODE 2: GENVAR LIVE Studio (Desktop/PC Stream Key) ── */}
      {liveMode === 'studio' && (
        <div className="flex flex-1 flex-col bg-white text-slate-900">
          <header className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-slate-100"
            >
              <X className="h-5 w-5 text-slate-800" />
            </button>
            <h2 className="text-sm font-black text-slate-900">GENVAR LIVE Studio</h2>
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-black text-[#047857]">
              HD
            </span>
          </header>

          <div className="flex-1 overflow-y-auto px-5 py-6 space-y-5 max-w-md mx-auto w-full">
            {/* Monitor Preview */}
            <div className="rounded-3xl border border-emerald-200 bg-gradient-to-br from-[#022c22] via-[#064e3b] to-[#047857] p-5 text-center text-white shadow-xl">
              <Monitor className="mx-auto h-14 w-14 text-emerald-300" />
              <p className="mt-3 text-base font-black">Siaran Profesional Multi-Kamera</p>
              <p className="mt-1 text-xs text-emerald-100/80">
                Hubungkan OBS, PC, laptop, atau capture card menggunakan Stream Key terverifikasi PT GENVAR WORD.
              </p>
            </div>

            {/* Verified Stream Key Copy Box */}
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase tracking-wide text-[#047857]">
                  Stream Key Terverifikasi
                </span>
                <span className="text-[10px] font-bold text-emerald-700">RTMP / WebRTC</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-3 py-2">
                <code className="flex-1 truncate text-xs font-mono text-slate-700">{streamKey}</code>
                <button
                  type="button"
                  onClick={() => void handleCopyStreamKey()}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#059669] px-2.5 py-1 text-[11px] font-bold text-white"
                >
                  {streamKeyCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{streamKeyCopied ? 'Disalin' : 'Salin'}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onOpenToast('Mode Pemeran / Screen Cast siap terhubung.')}
                className="flex flex-col items-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 p-4 hover:border-emerald-300"
              >
                <Tv className="h-6 w-6 text-[#059669]" />
                <span className="text-xs font-extrabold text-slate-900">Pemeran</span>
                <span className="text-[10px] text-slate-500">Bagikan layar PC</span>
              </button>
              <button
                type="button"
                onClick={() => setLiveMode('camera')}
                className="flex flex-col items-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 p-4 hover:border-emerald-300"
              >
                <Camera className="h-6 w-6 text-[#059669]" />
                <span className="text-xs font-extrabold text-slate-900">Bagikan kamera</span>
                <span className="text-[10px] text-slate-500">Kamera HP → PC</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => onOpenToast('Tautan unduhan GENVAR LIVE Studio dikirim ke email Anda!')}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#047857] via-[#059669] to-[#10b981] py-3.5 text-sm font-black text-white shadow-lg"
            >
              <Download className="h-4 w-4" />
              <span>Dapatkan tautan pengunduhan</span>
            </button>
          </div>

          <div className="border-t border-slate-100 px-4 py-3 space-y-2.5 bg-white">
            <div className="flex items-center justify-center gap-5 text-xs font-bold">
              <button type="button" onClick={() => setLiveMode('camera')} className="text-slate-400">
                Kamera perangkat
              </button>
              <span className="text-[#059669] border-b-2 border-[#059669] pb-0.5">LIVE Studio</span>
              <button type="button" onClick={() => setLiveMode('audio')} className="text-slate-400">
                Obrolan suara
              </button>
            </div>
            <div className="flex items-center justify-center gap-6 text-xs font-extrabold uppercase tracking-wider">
              <button type="button" onClick={() => onSwitchMainTab('kamera')} className="text-slate-400">
                KAMERA
              </button>
              <button type="button" onClick={() => onSwitchMainTab('buat')} className="text-slate-400">
                BUAT
              </button>
              <span className="text-[#047857]">LIVE</span>
            </div>
          </div>
        </div>
      )}

      {/* ── MODE 3: Obrolan Suara (9-Seat Audio Room) ── */}
      {liveMode === 'audio' && (
        <div className="flex flex-1 flex-col bg-gradient-to-b from-[#022c22] via-[#064e3b] to-[#02120d] text-white">
          <header className="flex items-center justify-between px-4 py-3">
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold">
              <Volume2 className="h-3.5 w-3.5 text-emerald-300" />
              <span>Obrolan Suara · 9 Kursi</span>
            </div>
            <button
              type="button"
              onClick={() => setGiftSheetOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500/30"
            >
              <Gift className="h-4 w-4 text-emerald-200" />
            </button>
          </header>

          {/* Lagu LIVE banner */}
          <div className="mx-4 flex items-center justify-between rounded-2xl border border-emerald-400/30 bg-white/10 px-3.5 py-2 text-xs backdrop-blur-md">
            <span className="font-bold text-emerald-200">♪ Lagu LIVE: Cahaya Hijau Emerald</span>
            <span className="rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-black text-white">
              Putar
            </span>
          </div>

          {/* 3x3 Audio Seat Grid */}
          <div className="grid grid-cols-3 gap-4 px-5 py-6 flex-1 content-center max-w-md mx-auto w-full">
            {audioSeats.map((seat) => {
              const isHost = seat.index === 1;
              return (
                <button
                  key={seat.index}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setAudioSeats((prev) =>
                      prev.map((s) =>
                        s.index === seat.index
                          ? isHost
                            ? { ...s, muted: !s.muted }
                            : s.occupant
                            ? { ...s, occupant: undefined }
                            : { ...s, occupant: `Tamu ${s.index}` }
                          : s
                      )
                    );
                    onOpenToast(
                      isHost
                        ? seat.muted
                          ? 'Mikrofon host aktif.'
                          : 'Mikrofon host dibisukan.'
                        : seat.occupant
                        ? `Kursi ${seat.index} dikosongkan.`
                        : `Tamu bergabung di kursi ${seat.index}!`
                    );
                  }}
                  className="flex flex-col items-center gap-1.5"
                >
                  <div
                    className={`relative flex h-16 w-16 items-center justify-center rounded-full border-2 transition ${
                      isHost
                        ? 'border-emerald-300 bg-gradient-to-br from-[#059669] to-[#10b981] shadow-[0_0_24px_rgba(16,185,129,0.7)]'
                        : seat.occupant
                        ? 'border-emerald-400/70 bg-emerald-900/80'
                        : 'border-dashed border-white/30 bg-white/10'
                    }`}
                  >
                    {seat.occupant ? (
                      <span className="text-lg font-black text-white">
                        {seat.occupant.slice(0, 2).toUpperCase()}
                      </span>
                    ) : seat.locked ? (
                      <Lock className="h-5 w-5 text-white/50" />
                    ) : (
                      <Mic className="h-5 w-5 text-white/60" />
                    )}
                    {isHost && (
                      <span className="absolute -bottom-1 rounded-full bg-amber-400 px-1.5 py-0.2 text-[9px] font-black text-slate-950">
                        HOST
                      </span>
                    )}
                    {seat.occupant && seat.muted && (
                      <span className="absolute -right-0.5 -bottom-0.5 rounded-full bg-rose-600 p-1">
                        <MicOff className="h-2.5 w-2.5" />
                      </span>
                    )}
                  </div>
                  <span className="max-w-[78px] truncate text-[11px] font-bold text-white/90">
                    {seat.occupant || `Kursi ${seat.index}`}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="px-4 pb-3 space-y-3">
            <div className="flex items-center justify-around rounded-2xl bg-black/30 py-2.5 text-[10px] font-bold">
              <button type="button" onClick={() => onOpenToast('Pengaturan suara aktif.')} className="flex flex-col items-center gap-1">
                <Settings className="h-4 w-4 text-emerald-300" />
                <span>Pengaturan</span>
              </button>
              <button type="button" onClick={() => onOpenToast('Fan Club aktif.')} className="flex flex-col items-center gap-1">
                <Heart className="h-4 w-4 text-emerald-300" />
                <span>Fan Club</span>
              </button>
              <button type="button" onClick={() => onOpenToast('Jajak Pendapat dibuka.')} className="flex flex-col items-center gap-1">
                <BarChart3 className="h-4 w-4 text-emerald-300" />
                <span>Jajak</span>
              </button>
              <button type="button" onClick={() => setShareSheetOpen(true)} className="flex flex-col items-center gap-1">
                <Share2 className="h-4 w-4 text-emerald-300" />
                <span>Bagikan</span>
              </button>
            </div>

            <button
              type="button"
              onClick={startBroadcast}
              className="w-full rounded-full bg-gradient-to-r from-[#047857] via-[#059669] to-[#10b981] py-3.5 text-sm font-black text-white shadow-xl"
            >
              Siarkan LIVE
            </button>

            <div className="flex items-center justify-center gap-5 text-xs font-bold">
              <button type="button" onClick={() => setLiveMode('camera')} className="text-white/60">
                Kamera perangkat
              </button>
              <button type="button" onClick={() => setLiveMode('studio')} className="text-white/60">
                LIVE Studio
              </button>
              <span className="text-emerald-300 border-b-2 border-emerald-400 pb-0.5">
                Obrolan suara
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ── MODE 5 & 6: Active Broadcast / Viewer Room (Gambar 8 & 9) ── */}
      {isBroadcastActive && (
        <div
          className="relative flex flex-1 flex-col overflow-hidden select-none"
          onDoubleClick={() => spawnHeart('💚')}
        >
          {camActive && liveMode === 'broadcast' ? (
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="absolute inset-0 h-full w-full object-cover"
              style={{ filter: selectedFilterCss }}
            />
          ) : (
            <div
              className="absolute inset-0"
              style={{
                background: viewerHost
                  ? `linear-gradient(155deg, ${viewerHost.gradient[0]}, ${viewerHost.gradient[1]}, ${viewerHost.gradient[2]})`
                  : 'linear-gradient(155deg, #022c22, #064e3b, #059669)',
              }}
            />
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-transparent to-black/80" />

          {/* Floating Hearts Burst */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden z-20">
            {floatingHearts.map((h) => (
              <span
                key={h.id}
                className="absolute bottom-24 text-2xl animate-bounce"
                style={{ left: `${h.left}%` }}
              >
                {h.icon}
              </span>
            ))}
          </div>

          {/* Gift Toast Banner */}
          {giftBanner && (
            <div className="pointer-events-none absolute left-3 top-28 z-30 flex items-center gap-2 rounded-full border border-amber-300/60 bg-gradient-to-r from-[#047857]/95 to-[#10b981]/95 px-3.5 py-1.5 text-white shadow-xl">
              <span className="text-2xl">{giftBanner.icon}</span>
              <span className="text-xs font-black">{giftBanner.text}</span>
            </div>
          )}

          {/* Top Host Bar + Liga C4 Badge */}
          <header className="relative z-20 px-3 pt-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 rounded-full bg-black/45 p-1 pr-3 backdrop-blur-md">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#059669] to-[#10b981] text-xs font-black text-white">
                  {(viewerHost?.name || user.name).slice(0, 2).toUpperCase()}
                </div>
                <div className="leading-tight">
                  <p className="text-xs font-extrabold">{viewerHost?.name || user.name}</p>
                  <p className="text-[10px] text-emerald-200 tabular-nums">
                    {likeCount.toLocaleString('id-ID')} suka · {formatDuration(elapsedSeconds)}
                  </p>
                </div>
                {liveMode === 'viewer' && (
                  <button
                    type="button"
                    onClick={() => onOpenToast(`Anda mengikuti ${viewerHost?.name || 'Host'}!`)}
                    className="ml-1 rounded-full bg-[#059669] px-2.5 py-1 text-[10px] font-black text-white"
                  >
                    + Ikuti
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <span className="rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-bold backdrop-blur-md tabular-nums">
                  👁 {viewerCount.toLocaleString('id-ID')}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (liveMode === 'broadcast') {
                      setAnalyticsOpen(true);
                    } else {
                      onClose();
                    }
                  }}
                  aria-label="Akhiri LIVE"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-black/45 hover:bg-rose-600/80"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* League C4 & Group Rank Badges */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/50 bg-gradient-to-r from-[#047857]/90 to-amber-600/80 px-2.5 py-0.5 text-[10px] font-black text-white backdrop-blur-md">
                <Award className="h-3 w-3 text-amber-200" />
                <span>10% teratas di Liga C4</span>
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-black/40 px-2 py-0.5 text-[10px] font-bold text-emerald-200 backdrop-blur-md">
                <Radio className="h-2.5 w-2.5 animate-pulse text-emerald-400" />
                <span>HD LIVE</span>
              </span>
              {multiGuestCount > 1 && (
                <span className="rounded-full bg-emerald-600/80 px-2 py-0.5 text-[10px] font-bold">
                  {multiGuestCount} Tamu
                </span>
              )}
            </div>

            {/* Optional 1v1 PK Battle Score Bar */}
            {pkActive && (
              <div className="rounded-2xl border border-amber-300/40 bg-black/50 p-2 backdrop-blur-md">
                <div className="mb-1 flex items-center justify-between text-[10px] font-black">
                  <span className="text-emerald-300">ANDA · {pkScoreLeft}</span>
                  <span className="rounded-full bg-amber-400 px-2 py-0.5 text-slate-950 tabular-nums">
                    PK {formatDuration(pkSeconds)}
                  </span>
                  <span className="text-amber-300">RIVAL · {pkScoreRight}</span>
                </div>
                <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-white/15">
                  <div
                    className="h-full bg-gradient-to-r from-[#059669] to-[#10b981] transition-all"
                    style={{
                      width: `${Math.max(15, Math.min(85, (pkScoreLeft / Math.max(1, pkScoreLeft + pkScoreRight)) * 100))}%`,
                    }}
                  />
                  <div className="h-full flex-1 bg-gradient-to-r from-amber-500 to-amber-300" />
                </div>
              </div>
            )}
          </header>

          {/* Bottom Comments + Controls */}
          <div className="relative z-20 mt-auto px-3 pb-4 space-y-2.5">
            {/* Pinned Comment */}
            {pinnedComment && (
              <div className="max-w-[85%] rounded-2xl border border-emerald-400/40 bg-emerald-950/75 px-3 py-1.5 text-[11px] backdrop-blur-md">
                <span className="mr-1.5 inline-flex items-center gap-0.5 rounded bg-emerald-500/40 px-1.5 py-0.5 text-[9px] font-black text-emerald-100">
                  <Pin className="h-2.5 w-2.5" /> PIN
                </span>
                <span className="font-bold text-white">{pinnedComment.text}</span>
              </div>
            )}

            {/* Live Chat Feed */}
            <div className="max-h-36 max-w-[82%] space-y-1.5 overflow-y-auto pr-1">
              {regularComments.map((c) => (
                <div
                  key={c.id}
                  className="rounded-xl bg-black/35 px-2.5 py-1 text-[11px] leading-snug backdrop-blur-xs"
                >
                  {c.isHost && (
                    <span className="mr-1 rounded bg-[#059669] px-1 py-0.2 text-[9px] font-black text-white">
                      Host
                    </span>
                  )}
                  <span className={`font-extrabold ${c.isSystem ? 'text-amber-300' : 'text-emerald-300'}`}>
                    {c.author}
                  </span>{' '}
                  <span className="text-white/95">{c.text}</span>
                </div>
              ))}
            </div>

            {/* Action Capsule Row: Ketik... + Multi-Guest + PK + Gift 1.000 + Share */}
            <div className="flex items-center gap-2">
              <form onSubmit={handleSendComment} className="flex flex-1 items-center gap-1.5 rounded-full bg-black/45 pl-3 pr-1.5 py-1.5 backdrop-blur-md">
                <input
                  type="text"
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder="Ketik..."
                  className="flex-1 min-w-0 bg-transparent text-xs text-white placeholder:text-white/60 focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Kirim komentar LIVE"
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-[#059669] text-white"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>

              <button
                type="button"
                onClick={() => {
                  setMultiGuestCount((n) => (n >= 9 ? 1 : n + 1));
                  onOpenToast(`Multi-Guest aktif (${multiGuestCount >= 9 ? 1 : multiGuestCount + 1}/9 slot).`);
                }}
                aria-label="Multi-Guest"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md hover:bg-emerald-700/70"
              >
                <Users className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setPkActive((v) => !v);
                  onOpenToast(pkActive ? 'Battle PK diakhiri.' : 'LIVE Battle (PK) 1v1 dimulai!');
                }}
                aria-label="LIVE Battle PK"
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full backdrop-blur-md ${
                  pkActive ? 'bg-amber-500 text-slate-950' : 'bg-black/45 text-amber-300'
                }`}
              >
                <Swords className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setGiftSheetOpen(true)}
                aria-label="Buka 1.000 hadiah"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#047857] to-[#10b981] text-white shadow-lg"
              >
                <Gift className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setShareCount((s) => s + 1);
                  setShareSheetOpen(true);
                }}
                aria-label="Bagikan LIVE"
                className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md"
              >
                <Share2 className="h-4 w-4" />
                <span className="absolute -bottom-1 rounded bg-emerald-600 px-1 text-[8px] font-black">
                  {shareCount}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Topic Picker Modal ── */}
      {topicSheetOpen && (
        <div className="fixed inset-0 z-[76] flex items-end justify-center bg-black/55">
          <div className="w-full max-w-md rounded-t-3xl bg-white p-5 text-slate-900">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-extrabold">Pilih Topik LIVE</h3>
              <button type="button" onClick={() => setTopicSheetOpen(false)}>
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {LIVE_TOPICS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setSelectedTopic(t);
                    setTopicSheetOpen(false);
                  }}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                    selectedTopic === t
                      ? 'bg-[#059669] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-emerald-50'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Gambar 7: Panel Bagikan / Share Sheet LIVE (White-Emerald) ── */}
      {shareSheetOpen && (
        <div className="fixed inset-0 z-[76] flex items-end justify-center bg-black/50">
          <div className="w-full max-w-lg rounded-t-3xl bg-white px-5 pb-6 pt-4 text-slate-900 shadow-2xl">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-200" />
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-extrabold">Bagikan</h3>
              <button
                type="button"
                onClick={() => setShareSheetOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-slate-100"
              >
                <X className="h-4 w-4 text-slate-600" />
              </button>
            </div>

            <div className="mb-3 flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={shareSearch}
                onChange={(e) => setShareSearch(e.target.value)}
                placeholder="Cari teman atau kreator..."
                className="flex-1 bg-transparent text-xs focus:outline-none"
              />
            </div>

            {/* Online friends */}
            <div className="flex gap-3 overflow-x-auto pb-3 scrollbar-hide">
              {filteredShareFriends.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    onOpenToast(`Undangan LIVE dikirim ke ${f.name}!`);
                    setShareSheetOpen(false);
                  }}
                  className="flex shrink-0 flex-col items-center gap-1"
                >
                  <span
                    className="relative flex h-12 w-12 items-center justify-center rounded-full text-xs font-black text-white"
                    style={{ backgroundColor: f.color }}
                  >
                    {f.initials}
                    {f.online && (
                      <span className="absolute right-0 bottom-0 h-3 w-3 rounded-full border-2 border-white bg-[#10b981]" />
                    )}
                  </span>
                  <span className="max-w-[60px] truncate text-[10px] font-bold text-slate-700">
                    {f.name.split(' ')[0]}
                  </span>
                </button>
              ))}
            </div>

            {/* Quick Distribution */}
            <div className="grid grid-cols-5 gap-2 border-t border-slate-100 py-3 text-center">
              {[
                { label: 'Posting ulang', icon: Repeat2 },
                { label: 'SMS', icon: MessageCircle },
                { label: 'WhatsApp', icon: Send },
                { label: 'Salin Tautan', icon: Link2 },
                { label: 'Status', icon: Video },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      onOpenToast(`${item.label} berhasil dijalankan!`);
                      setShareSheetOpen(false);
                    }}
                    className="flex flex-col items-center gap-1"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-[#059669]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="text-[10px] font-bold text-slate-700 leading-tight">{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* LIVE menu actions */}
            <div className="grid grid-cols-5 gap-2 border-t border-slate-100 pt-3 text-center">
              {[
                { label: 'Sarankan co-host', icon: UserPlus },
                { label: 'Tambah ke Stories', icon: Sparkles },
                { label: 'Laporkan', icon: Flag },
                { label: 'Tidak tertarik', icon: ThumbsDown },
                { label: 'Umpan balik', icon: MessageCircle },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      onOpenToast(`${item.label} telah dicatat.`);
                      setShareSheetOpen(false);
                    }}
                    className="flex flex-col items-center gap-1"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-700">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="text-[10px] font-semibold text-slate-600 leading-tight">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ── 1.000 Unique Virtual Gifts Catalog Drawer ── */}
      <LiveGiftsSheet
        isOpen={giftSheetOpen}
        hostName={viewerHost?.name || user.name}
        balance={balance}
        onClose={() => setGiftSheetOpen(false)}
        onSendGift={handleSendGift}
        onOpenTopUp={() => {
          setGiftSheetOpen(false);
          onOpenCoinModal();
        }}
        history={giftHistory}
      />
    </div>
  );
};
