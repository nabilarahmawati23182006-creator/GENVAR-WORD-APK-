import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Clapperboard,
  Edit3,
  Music2,
  Pause,
  Play,
  Plus,
  Radio,
  RefreshCw,
  RotateCcw,
  ScrollText,
  Trash2,
  X,
} from 'lucide-react';
import {
  DRAMA_FILTER_CONFIG,
  DRAMA_MUSIC_LIST,
  loadCreatorDramaSeries,
  saveCreatorDramaSeries,
} from '../data/miniDramaData';
import { soundEngine } from '../utils/soundEngine';
import type {
  DramaEpisode,
  DramaFilterKey,
  DramaSeries,
  FeedPost,
  UserProfile,
} from '../types';

interface DramaCreatorStudioProps {
  user: UserProfile;
  initialSeriesId?: string;
  initialScript?: string;
  initialFilter?: DramaFilterKey;
  onClose: () => void;
  onPublishDrama: (series: DramaSeries, episode: DramaEpisode, feedPost?: FeedPost) => void;
  onOpenToast: (msg: string) => void;
}

const DEFAULT_SCRIPT = `Aku: "Kenapa kamu baru bilang semuanya sekarang, saat hujan sudah hampir reda?"
Lawan Main: "Karena aku takut kalau aku mengatakannya lebih cepat, kamu akan pergi meninggalkan kota ini."
Aku: "Dengar baik-baik... mulai hari ini, tidak ada lagi rahasia di antara kita."`;

export const DramaCreatorStudio: React.FC<DramaCreatorStudioProps> = ({
  user,
  initialSeriesId,
  initialScript,
  initialFilter = 'Romantis',
  onClose,
  onPublishDrama,
  onOpenToast,
}) => {
  const [step, setStep] = useState<'camera' | 'publish'>('camera');
  const [allSeries, setAllSeries] = useState<DramaSeries[]>(() => loadCreatorDramaSeries());

  // Camera & Recording
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [camReady, setCamReady] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSec, setRecordSec] = useState(0);
  const [scenes, setScenes] = useState<string[]>(['Adegan 1: Pembukaan']);
  const [filterKey, setFilterKey] = useState<DramaFilterKey>(initialFilter);
  const [musicTitle, setMusicTitle] = useState(DRAMA_FILTER_CONFIG[initialFilter].music);

  // Teleprompter state
  const [prompterOn, setPrompterOn] = useState(true);
  const [prompterPlaying, setPrompterPlaying] = useState(false);
  const [prompterSpeed, setPrompterSpeed] = useState<'Lambat' | 'Sedang' | 'Cepat'>('Sedang');
  const [prompterSize, setPrompterSize] = useState<'Kecil' | 'Sedang' | 'Besar'>('Sedang');
  const [scriptText, setScriptText] = useState(initialScript || DEFAULT_SCRIPT);
  const [editingScript, setEditingScript] = useState(false);
  const prompterBoxRef = useRef<HTMLDivElement | null>(null);

  // Publish form (Automatic Episode Numbering)
  const [seriesMode, setSeriesMode] = useState<'existing' | 'new'>(
    initialSeriesId ? 'existing' : 'new'
  );
  const [selectedSeriesId, setSelectedSeriesId] = useState(
    initialSeriesId || allSeries[0]?.id || ''
  );
  const [newSeriesTitle, setNewSeriesTitle] = useState('');
  const [newSeriesSynopsis, setNewSeriesSynopsis] = useState('');
  const [episodeTitle, setEpisodeTitle] = useState('');
  const [linkToLive, setLinkToLive] = useState(true);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Activate device camera
  useEffect(() => {
    if (step !== 'camera') return;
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
        if (videoRef.current) videoRef.current.srcObject = s;
        setCamReady(true);
      } catch {
        setCamReady(false);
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
  }, [step, facingMode]);

  // Recording clock
  useEffect(() => {
    if (!isRecording) return;
    const t = window.setInterval(() => setRecordSec((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [isRecording]);

  // Teleprompter auto-scroll engine
  useEffect(() => {
    if (!prompterOn || !prompterPlaying || editingScript) return;
    const stepPx = prompterSpeed === 'Lambat' ? 0.6 : prompterSpeed === 'Sedang' ? 1.3 : 2.3;
    const interval = window.setInterval(() => {
      if (!prompterBoxRef.current) return;
      prompterBoxRef.current.scrollTop += stepPx;
    }, 30);
    return () => window.clearInterval(interval);
  }, [prompterOn, prompterPlaying, prompterSpeed, editingScript]);

  const activeFilter = DRAMA_FILTER_CONFIG[filterKey];
  const targetSeries = allSeries.find((s) => s.id === selectedSeriesId);
  const nextEpisodeNumber =
    seriesMode === 'existing' && targetSeries ? targetSeries.episodes.length + 1 : 1;

  const handleToggleRecordScene = () => {
    soundEngine.playClick();
    if (!isRecording) {
      setIsRecording(true);
      setPrompterPlaying(true);
      onOpenToast(`Merekam ${scenes[scenes.length - 1] || 'Adegan'}... Teleprompter aktif!`);
    } else {
      setIsRecording(false);
      setPrompterPlaying(false);
      const nextNum = scenes.length + 1;
      onOpenToast(`Adegan ${scenes.length} tersimpan! Anda dapat menambah Adegan ${nextNum} atau lanjut terbit.`);
    }
  };

  const handleAddScene = () => {
    soundEngine.playClick();
    setScenes((prev) => [...prev, `Adegan ${prev.length + 1}: Transisi Sinematik`]);
  };

  const handleResetPrompter = () => {
    if (prompterBoxRef.current) prompterBoxRef.current.scrollTop = 0;
    setPrompterPlaying(false);
  };

  const handlePublishFinal = () => {
    const cleanTitle =
      seriesMode === 'new'
        ? newSeriesTitle.trim() || 'Serial Drama Terbaru'
        : targetSeries?.title || 'Serial Drama';
    const epNum = nextEpisodeNumber;
    const epId = `ep-${Date.now()}`;
    const newEpisode: DramaEpisode = {
      id: epId,
      number: epNum,
      title: episodeTitle.trim() || `Babak ${epNum} — ${filterKey}`,
      duration: recordSec > 0 ? `00:${String(Math.min(59, recordSec)).padStart(2, '0')}` : '01:30',
      script: scriptText.trim() || DEFAULT_SCRIPT,
      scenes,
      filterKey,
      musicTitle,
      gradient: activeFilter.gradient,
      views: '1',
      likes: 0,
      postedAt: 'Baru saja',
    };

    let updatedSeriesList: DramaSeries[];
    let finalSeries: DramaSeries;

    if (seriesMode === 'existing' && targetSeries) {
      finalSeries = {
        ...targetSeries,
        linkedLive: linkToLive || targetSeries.linkedLive,
        episodes: [...targetSeries.episodes, newEpisode],
      };
      updatedSeriesList = allSeries.map((s) => (s.id === targetSeries.id ? finalSeries : s));
    } else {
      finalSeries = {
        id: `ser-${Date.now()}`,
        title: cleanTitle,
        creator: user.name,
        handle: user.handle,
        genre: filterKey,
        synopsis:
          newSeriesSynopsis.trim() ||
          `Drama berseri karya ${user.name} dengan nuansa ${filterKey} yang diproduksi langsung di Studio Drama GENVAR WORD.`,
        posterGradient: activeFilter.gradient,
        followersCount: 1,
        isUserCreated: true,
        linkedLive: linkToLive,
        episodes: [newEpisode],
      };
      updatedSeriesList = [finalSeries, ...allSeries];
    }

    setAllSeries(updatedSeriesList);
    saveCreatorDramaSeries(updatedSeriesList);

    const feedPost: FeedPost = {
      id: `drama-post-${Date.now()}`,
      tab: 'saran',
      format: 'video-pendek',
      author: user.name,
      handle: user.handle,
      authorBadgeId: user.activeBadgeId,
      location: user.location,
      caption: `[Mini Drama · Ep ${epNum}] ${finalSeries.title} — ${newEpisode.title} #minidrama #serialgenvar`,
      musicTitle,
      likes: 0,
      comments: [],
      shares: 0,
      saves: 0,
      isUserPost: true,
      gradient: activeFilter.gradient,
      accentColor: '#059669',
      duration: newEpisode.duration,
      category: 'Mini Drama',
      filterCss: activeFilter.css,
      viewCount: '1 tayangan',
      postedAt: 'Baru saja',
      hashtags: ['#minidrama', '#serialdrama', '#genvar'],
      linkedLiveEvent: linkToLive ? `Bedah Episode ${epNum}: ${finalSeries.title}` : undefined,
    };

    soundEngine.playCoinChime();
    onPublishDrama(finalSeries, newEpisode, feedPost);
    onOpenToast(`"${finalSeries.title}" — Episode ${epNum} tayang di Mini Drama & Beranda Saran!`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[72] flex flex-col bg-[#021710] text-white overflow-hidden">
      {step === 'camera' && (
        <div className="relative flex flex-1 flex-col overflow-hidden">
          {/* Live camera or Emerald cinematic backdrop */}
          {camReady ? (
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="absolute inset-0 h-full w-full object-cover"
              style={{ filter: activeFilter.css }}
            />
          ) : (
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(155deg, ${activeFilter.gradient[0]}, ${activeFilter.gradient[1]}, ${activeFilter.gradient[2]})`,
              }}
            />
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-transparent to-black/85" />

          {/* Header */}
          <header className="relative z-20 flex items-center justify-between px-3.5 pt-3">
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Studio Drama"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-black/45 backdrop-blur-md"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/45 bg-black/45 px-3 py-1 text-xs font-extrabold backdrop-blur-md">
              <Clapperboard className="h-3.5 w-3.5 text-emerald-300" />
              <span>Buat Serial Drama</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setFacingMode((m) => (m === 'user' ? 'environment' : 'user'))}
                aria-label="Balik kamera"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-black/45 backdrop-blur-md"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setStep('publish')}
                className="rounded-full bg-[#059669] px-3 py-1.5 text-xs font-black text-white shadow"
              >
                Lanjut →
              </button>
            </div>
          </header>

          {/* Transparent Scrolling Teleprompter Box at Top of Camera */}
          {prompterOn && (
            <div className="relative z-20 mx-3.5 mt-3 rounded-2xl border border-emerald-300/45 bg-black/55 p-3 backdrop-blur-md shadow-xl">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[10px]">
                <span className="inline-flex items-center gap-1 font-black text-emerald-300">
                  <ScrollText className="h-3.5 w-3.5" />
                  TELEPROMPTER NASKAH
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPrompterPlaying((p) => !p)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#059669] px-2 py-0.5 font-bold text-white"
                  >
                    {prompterPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                    <span>{prompterPlaying ? 'Jeda' : 'Gulir'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetPrompter}
                    aria-label="Ulang naskah"
                    className="rounded-full bg-white/15 p-1 hover:bg-white/25"
                  >
                    <RotateCcw className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingScript((v) => !v)}
                    className="inline-flex items-center gap-0.5 rounded-full bg-white/15 px-2 py-0.5 font-bold"
                  >
                    <Edit3 className="h-3 w-3" />
                    <span>{editingScript ? 'Selesai' : 'Edit'}</span>
                  </button>
                </div>
              </div>

              {editingScript ? (
                <textarea
                  value={scriptText}
                  onChange={(e) => setScriptText(e.target.value)}
                  rows={4}
                  className="w-full resize-none rounded-xl bg-white/10 p-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-400"
                />
              ) : (
                <div
                  ref={prompterBoxRef}
                  className={`max-h-24 overflow-y-auto pr-1 leading-relaxed font-semibold text-white/95 whitespace-pre-line ${
                    prompterSize === 'Kecil'
                      ? 'text-xs'
                      : prompterSize === 'Sedang'
                      ? 'text-sm'
                      : 'text-base'
                  }`}
                >
                  {scriptText}
                </div>
              )}

              {/* Speed & Font Size Controls */}
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-2 text-[10px]">
                <div className="flex items-center gap-1">
                  <span className="text-white/60 mr-0.5">Kecepatan:</span>
                  {(['Lambat', 'Sedang', 'Cepat'] as const).map((sp) => (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => setPrompterSpeed(sp)}
                      className={`rounded-full px-2 py-0.5 font-bold ${
                        prompterSpeed === sp ? 'bg-[#059669] text-white' : 'bg-white/10 text-white/75'
                      }`}
                    >
                      {sp}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-white/60 mr-0.5">Huruf:</span>
                  {(['Kecil', 'Sedang', 'Besar'] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setPrompterSize(sz)}
                      className={`rounded-full px-2 py-0.5 font-bold ${
                        prompterSize === sz ? 'bg-white text-[#047857]' : 'bg-white/10 text-white/75'
                      }`}
                    >
                      {sz[0]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Bottom Controls: Filter, Music, Multi-Scene Bar, Shutter */}
          <div className="relative z-20 mt-auto px-3.5 pb-4 space-y-3">
            {/* Multi-scene clips row */}
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
              {scenes.map((sc, idx) => (
                <div
                  key={`${sc}-${idx}`}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-emerald-400/50 bg-black/50 px-2.5 py-1.5 text-[10px] font-bold backdrop-blur-md"
                >
                  <span className="text-emerald-300">#{idx + 1}</span>
                  <span>{sc.replace(/^Adegan \d+:\s*/, '')}</span>
                  {scenes.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setScenes((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-white/50 hover:text-rose-300"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={handleAddScene}
                className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-dashed border-emerald-400/70 bg-emerald-600/25 px-3 py-1.5 text-[10px] font-extrabold text-emerald-200"
              >
                <Plus className="h-3.5 w-3.5" /> Adegan
              </button>
            </div>

            {/* Drama Color Filters: Romantis | Melankolis | Tegang | Komedi */}
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
              {(['Romantis', 'Melankolis', 'Tegang', 'Komedi'] as const).map((fk) => (
                <button
                  key={fk}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setFilterKey(fk);
                    setMusicTitle(DRAMA_FILTER_CONFIG[fk].music);
                  }}
                  className={`shrink-0 rounded-full px-3.5 py-1 text-[11px] font-extrabold transition ${
                    filterKey === fk
                      ? 'bg-[#059669] text-white shadow'
                      : 'bg-white/15 text-white/85'
                  }`}
                >
                  {fk}
                </button>
              ))}
            </div>

            {/* Music indicator */}
            <div className="flex items-center justify-between gap-2 rounded-full bg-black/45 px-3 py-1.5 text-[11px] backdrop-blur-md">
              <span className="inline-flex items-center gap-1.5 truncate font-bold text-emerald-200">
                <Music2 className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{musicTitle}</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  const idx = DRAMA_MUSIC_LIST.indexOf(musicTitle);
                  setMusicTitle(DRAMA_MUSIC_LIST[(idx + 1) % DRAMA_MUSIC_LIST.length]);
                }}
                className="shrink-0 text-[10px] font-black text-white underline"
              >
                Ganti
              </button>
            </div>

            {/* Shutter Row */}
            <div className="flex items-center justify-around pt-1">
              <button
                type="button"
                onClick={() => setPrompterOn((v) => !v)}
                className={`flex flex-col items-center gap-1 text-[10px] font-bold ${
                  prompterOn ? 'text-emerald-300' : 'text-white/60'
                }`}
              >
                <ScrollText className="h-5 w-5" />
                <span>Naskah</span>
              </button>

              <button
                type="button"
                onClick={handleToggleRecordScene}
                aria-label={isRecording ? 'Berhenti rekam adegan' : 'Mulai rekam adegan'}
                className="flex h-18 w-18 items-center justify-center rounded-full border-4 border-white p-1 shadow-2xl"
              >
                <span
                  className={`block bg-gradient-to-br from-[#047857] via-[#059669] to-[#10b981] transition-all ${
                    isRecording ? 'h-7 w-7 rounded-lg' : 'h-full w-full rounded-full'
                  }`}
                />
              </button>

              <div className="flex flex-col items-center text-[10px] font-bold text-emerald-200 tabular-nums">
                <span>{isRecording ? `REC 0:${String(recordSec).padStart(2, '0')}` : `${scenes.length} Adegan`}</span>
                <span className="text-[9px] text-white/65">Ep {nextEpisodeNumber}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Step 2: Publish & Automatic Episode Numbering (White & Emerald) ── */}
      {step === 'publish' && (
        <div className="flex flex-1 flex-col bg-white text-slate-900 overflow-hidden">
          <header className="flex items-center justify-between border-b border-slate-100 px-4 py-3 shrink-0">
            <button
              type="button"
              onClick={() => setStep('camera')}
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-slate-100"
            >
              <ArrowLeft className="h-5 w-5 text-slate-800" />
            </button>
            <h2 className="text-sm font-black text-slate-900">Terbitkan Serial Drama</h2>
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-black text-[#047857]">
              Episode {nextEpisodeNumber}
            </span>
          </header>

          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 max-w-lg mx-auto w-full">
            {/* Series mode toggle */}
            <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setSeriesMode('new')}
                className={`rounded-xl py-2 text-xs font-extrabold transition ${
                  seriesMode === 'new' ? 'bg-[#059669] text-white shadow' : 'text-slate-600'
                }`}
              >
                Serial Baru (Ep 1)
              </button>
              <button
                type="button"
                onClick={() => setSeriesMode('existing')}
                className={`rounded-xl py-2 text-xs font-extrabold transition ${
                  seriesMode === 'existing' ? 'bg-[#059669] text-white shadow' : 'text-slate-600'
                }`}
              >
                Tambah Episode Lanjutan
              </button>
            </div>

            {seriesMode === 'new' ? (
              <div className="space-y-3">
                <label className="block space-y-1">
                  <span className="text-xs font-extrabold text-slate-800">Judul Serial Drama</span>
                  <input
                    type="text"
                    value={newSeriesTitle}
                    onChange={(e) => setNewSeriesTitle(e.target.value)}
                    placeholder="Contoh: Senja di Kota Sukabumi"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs sm:text-sm focus:border-[#059669] focus:outline-none"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-extrabold text-slate-800">Sinopsis Serial</span>
                  <textarea
                    value={newSeriesSynopsis}
                    onChange={(e) => setNewSeriesSynopsis(e.target.value)}
                    rows={3}
                    placeholder="Ceritakan konflik utama & daya tarik serial drama Anda..."
                    className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs focus:border-[#059669] focus:outline-none"
                  />
                </label>
              </div>
            ) : (
              <label className="block space-y-1">
                <span className="text-xs font-extrabold text-slate-800">Pilih Serial yang Sudah Ada</span>
                <select
                  value={selectedSeriesId}
                  onChange={(e) => setSelectedSeriesId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs sm:text-sm font-bold text-slate-900 focus:border-[#059669] focus:outline-none"
                >
                  {allSeries.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title} ({s.episodes.length} Ep → akan menjadi Episode {s.episodes.length + 1})
                    </option>
                  ))}
                </select>
              </label>
            )}

            <label className="block space-y-1">
              <span className="text-xs font-extrabold text-slate-800">
                Judul Episode {nextEpisodeNumber}
              </span>
              <input
                type="text"
                value={episodeTitle}
                onChange={(e) => setEpisodeTitle(e.target.value)}
                placeholder={`Contoh: Pertemuan Pertama di Episode ${nextEpisodeNumber}`}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs sm:text-sm focus:border-[#059669] focus:outline-none"
              />
            </label>

            {/* Summary Box */}
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs space-y-1">
              <p className="font-black text-[#047857]">Ringkasan Produksi Otomatis</p>
              <p className="text-slate-700">• Penomoran: <span className="font-bold">Episode {nextEpisodeNumber}</span></p>
              <p className="text-slate-700">• Adegan: <span className="font-bold">{scenes.length} klip berurutan</span></p>
              <p className="text-slate-700">• Nuansa Warna: <span className="font-bold">{filterKey}</span></p>
              <p className="text-slate-700">• Musik Latar: <span className="font-bold">{musicTitle}</span></p>
            </div>

            {/* Tautkan ke GENVAR LIVE */}
            <button
              type="button"
              onClick={() => setLinkToLive((v) => !v)}
              className={`flex w-full items-center justify-between rounded-2xl border p-3.5 text-left transition ${
                linkToLive ? 'border-[#059669] bg-emerald-50' : 'border-slate-200 bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#059669] text-white">
                  <Radio className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-extrabold text-slate-900">Tautkan ke GENVAR LIVE</p>
                  <p className="text-[11px] text-slate-500">
                    Bedah episode bersama penonton &amp; terima hadiah virtual
                  </p>
                </div>
              </div>
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                  linkToLive ? 'border-[#059669] bg-[#059669] text-white' : 'border-slate-300'
                }`}
              >
                {linkToLive && <Check className="h-3 w-3" />}
              </span>
            </button>
          </div>

          <div className="border-t border-slate-100 px-4 py-3 bg-white shrink-0">
            <button
              type="button"
              onClick={handlePublishFinal}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#047857] via-[#059669] to-[#10b981] py-3.5 text-sm font-black text-white shadow-lg hover:brightness-110 transition"
            >
              <Clapperboard className="h-4 w-4" />
              <span>Terbitkan Episode {nextEpisodeNumber}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
