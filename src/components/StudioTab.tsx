import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Camera,
  Captions,
  Check,
  ChevronRight,
  Clapperboard,
  Clock,
  Crop,
  Film,
  FolderOpen,
  Grid,
  Hash,
  Heart,
  Image as ImageIcon,
  Layers,
  Link2,
  Lock,
  MessageCircle,
  Mic,
  MoreHorizontal,
  Music2,
  Pause,
  Play,
  Plus,
  Redo2,
  RefreshCw,
  Scissors,
  Search,
  Share2,
  Sliders,
  Sparkles,
  Sticker,
  Trash2,
  Type,
  Undo2,
  Upload,
  Wand2,
  X,
  Zap,
} from 'lucide-react';
import {
  AR_EFFECTS_CATALOG,
  CREATE_TEMPLATES,
  MUSIC_CATEGORIES,
  MUSIC_LIBRARY,
  NEARBY_GPS_PLACES,
  type ArEffectItem,
  type CreateTemplateItem,
  type MusicCategory,
  type MusicTrackItem,
} from '../data/liveGifts1000';
import {
  LinkEventSheet,
  LocationPickerModal,
  MoreOptionsDrawer,
  PrivacyBottomSheet,
  type MorePublishOptions,
} from './FinalPublishSheets';
import { GenvarLiveSuite } from './GenvarLiveSuite';
import { DramaCreatorStudio } from './DramaCreatorStudio';
import { CreativeStudioHub, type CreativeStudioMode } from './studio/CreativeStudioHub';
import { soundEngine } from '../utils/soundEngine';
import { readAudioFileAsPlayableUrl } from '../utils/imageCompress';
import type {
  AppLanguage,
  ContentDraft,
  FeedPost,
  StudioPrefill,
  UserProfile,
} from '../types';

const DRAFTS_STORAGE_KEY = 'gw_content_drafts_v1';

type CreationScreen =
  | 'create'      // Layar 1: CREATE & Templat
  | 'camera'      // Layar 2: Kamera Perekam & Durasi
  | 'preview'     // Layar 5: Pratinjau & Alat Pasca-Rekam
  | 'timeline'    // Layar 6: Studio Timeline Editor Multitrack
  | 'feedPreview' // Layar 7: Pratinjau Feed & Edit Sampul
  | 'cover'       // Layar 8: Editor Sampul / Cover
  | 'final'       // Layar 9: Halaman Final Deskripsi, Tagar, Lokasi & Posting
  | 'live'        // Terhubung ke GenvarLiveSuite
  | 'drama'       // Studio Buat Serial Drama (Teleprompter & Multi-Scene)
  | 'creative';   // GENVAR Creative Studio Pro (6 Modul)

interface StudioTabProps {
  user: UserProfile;
  language: AppLanguage;
  balance?: number;
  initialPrefill?: StudioPrefill | null;
  onConsumePrefill?: () => void;
  onPublish: (post: FeedPost) => void;
  onPublishedShowEmailPrompt?: (privacy: 'Semua orang' | 'Teman' | 'Hanya Anda') => void;
  onCloseToHome: () => void;
  onBalanceChange?: (delta: number) => void;
  onOpenCoinModal?: () => void;
  onOpenToast: (msg: string) => void;
}

function loadDrafts(): ContentDraft[] {
  try {
    const raw = localStorage.getItem(DRAFTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const StudioTab: React.FC<StudioTabProps> = ({
  user,
  balance = 0,
  initialPrefill,
  onConsumePrefill,
  onPublish,
  onPublishedShowEmailPrompt,
  onCloseToHome,
  onBalanceChange,
  onOpenCoinModal,
  onOpenToast,
}) => {
  const [screen, setScreen] = useState<CreationScreen>(() => {
    if (initialPrefill?.mode === 'live') return 'live';
    if (initialPrefill?.mode === 'drama') return 'drama';
    if (initialPrefill?.mode === 'kamera' || initialPrefill?.tag || initialPrefill?.location) return 'camera';
    return 'create';
  });

  // Drafts persisted in localStorage
  const [drafts, setDrafts] = useState<ContentDraft[]>(() => loadDrafts());
  const [draftDrawerOpen, setDraftDrawerOpen] = useState(false);
  const [creativeMode, setCreativeMode] = useState<CreativeStudioMode>('video');

  // Layar 1: Template discovery
  const [templateSearch, setTemplateSearch] = useState('');
  const [templateTab, setTemplateTab] = useState<'Saran' | 'Christmas' | 'New Year' | 'Lagu Viral'>('Saran');

  // Layar 2: Camera capture state
  const [durationMode, setDurationMode] = useState<'10 mnt' | '60 detik' | '15 detik'>('15 detik');
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [flashOn, setFlashOn] = useState(false);
  const [timerSec, setTimerSec] = useState<0 | 3 | 10>(0);
  const [gridOn, setGridOn] = useState(false);
  const [beautyOn, setBeautyOn] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [camStreamReady, setCamStreamReady] = useState(false);
  const [capturedMediaUrl, setCapturedMediaUrl] = useState<string | undefined>(undefined);
  const [capturedMediaKind, setCapturedMediaKind] = useState<'video' | 'image' | null>(null);
  const [capturedGradient, setCapturedGradient] = useState<[string, string, string]>([
    '#022c22',
    '#047857',
    '#10b981',
  ]);

  // Layar 3: AR Effects Drawer
  const [effectsDrawerOpen, setEffectsDrawerOpen] = useState(false);
  const [effectTab, setEffectTab] = useState<'Musik' | 'New' | 'Vibe' | 'AI'>('New');
  const [activeEffect, setActiveEffect] = useState<ArEffectItem>(AR_EFFECTS_CATALOG[0]);
  const [savedEffectIds, setSavedEffectIds] = useState<string[]>(['fx-01']);

  // Layar 4: Music & Volume Drawer (Real Playable Audio)
  const [musicDrawerOpen, setMusicDrawerOpen] = useState(false);
  const [musicTab, setMusicTab] = useState<MusicCategory | 'Favorit'>('Trending');
  const [musicSearch, setMusicSearch] = useState('');
  const [selectedMusic, setSelectedMusic] = useState<MusicTrackItem | null>(MUSIC_LIBRARY[0]);
  const [uploadedTracks, setUploadedTracks] = useState<MusicTrackItem[]>([]);
  const [previewingTrackId, setPreviewingTrackId] = useState<string | null>(null);
  const [audioLoadingId, setAudioLoadingId] = useState<string | null>(null);
  const [audioErrorId, setAudioErrorId] = useState<string | null>(null);
  const [trimEditorTrackId, setTrimEditorTrackId] = useState<string | null>(null);
  const [musicTrimStart, setMusicTrimStart] = useState(0);
  const [musicTrimEnd, setMusicTrimEnd] = useState(15);
  const [bookmarkedMusicIds, setBookmarkedMusicIds] = useState<string[]>(['trk-01', 'trk-04', 'trk-10']);
  const [originalVolume, setOriginalVolume] = useState(100);
  const [musicVolume, setMusicVolume] = useState(80);

  // Layar 5 & 6: Preview & Timeline state
  const [isPlayingPreview, setIsPlayingPreview] = useState(true);
  const [overlayText, setOverlayText] = useState('');
  const [autoCaptionOn, setAutoCaptionOn] = useState(true);
  const [timelineClips, setTimelineClips] = useState<string[]>(['Klip Utama', 'Transisi Emerald']);
  const [timelineHistory, setTimelineHistory] = useState<string[][]>([]);
  const [timelineRedo, setTimelineRedo] = useState<string[][]>([]);

  // Layar 8: Cover Editor
  const [coverStyle, setCoverStyle] = useState<'Tak ada' | 'Standar' | 'Vector' | 'Glitch' | 'Tint'>('Standar');
  const [coverText, setCoverText] = useState('KARYA TERBARU');
  const [selectedFrameIdx, setSelectedFrameIdx] = useState(1);
  const [coverImageUrl, setCoverImageUrl] = useState<string | undefined>(undefined);

  // Layar 9 & 7 Final Sheets
  const [caption, setCaption] = useState(
    initialPrefill?.tag ? `Berkarya seru bareng ${initialPrefill.tag} di GENVAR WORD!` : ''
  );
  const [hashtags, setHashtags] = useState<string[]>(
    initialPrefill?.tag ? [initialPrefill.tag] : ['#genvar']
  );
  const [locationList, setLocationList] = useState<string[]>(
    initialPrefill?.location ? [initialPrefill.location] : []
  );
  const [privacy, setPrivacy] = useState<'Semua orang' | 'Teman' | 'Hanya Anda'>('Semua orang');
  const [linkedEvent, setLinkedEvent] = useState('');
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [privacySheetOpen, setPrivacySheetOpen] = useState(false);
  const [linkSheetOpen, setLinkSheetOpen] = useState(false);
  const [moreDrawerOpen, setMoreDrawerOpen] = useState(false);
  const [moreOptions, setMoreOptions] = useState<MorePublishOptions>({
    allowComments: true,
    allowReuse: true,
    videoLanguage: 'Bahasa Indonesia',
    contentDisclosure: 'Konten organik',
    isAiGenerated: false,
    autoCopyrightCheck: true,
    visualSearchEnabled: true,
    isHighQualityHd: true,
    isTemplate: false,
    saveToDevice: true,
    downloadWithWatermark: true,
    ageRestricted18: false,
  });

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const previewVideoRef = useRef<HTMLVideoElement | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const bgMusicAudioRef = useRef<HTMLAudioElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const audioUploadInputRef = useRef<HTMLInputElement | null>(null);

  // Consume prefill once on mount / change
  useEffect(() => {
    if (!initialPrefill) return;
    if (initialPrefill.tag) {
      setHashtags((prev) => (prev.includes(initialPrefill.tag!) ? prev : [initialPrefill.tag!, ...prev]));
      setCaption((prev) => (prev ? prev : `Karya terbaru dengan ${initialPrefill.tag} ✨`));
    }
    if (initialPrefill.location) {
      setLocationList([initialPrefill.location]);
    }
    if (initialPrefill.soundTitle) {
      const found = MUSIC_LIBRARY.find((m) => m.title === initialPrefill.soundTitle);
      if (found) setSelectedMusic(found);
    }
    if (initialPrefill.mode === 'live') setScreen('live');
    else if (initialPrefill.mode === 'kamera' || initialPrefill.tag || initialPrefill.location) setScreen('camera');
    onConsumePrefill?.();
  }, [initialPrefill, onConsumePrefill]);

  // Persist drafts
  useEffect(() => {
    try {
      localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(drafts));
    } catch {
      // ignore quota
    }
  }, [drafts]);

  // Live device camera in Layar 2
  useEffect(() => {
    if (screen !== 'camera') {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      return;
    }
    let cancelled = false;
    const startCamera = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          setCamStreamReady(false);
          return;
        }
        let s: MediaStream;
        try {
          s = await navigator.mediaDevices.getUserMedia({
            video: { facingMode },
            audio: true,
          });
        } catch {
          s = await navigator.mediaDevices.getUserMedia({
            video: { facingMode },
            audio: false,
          });
        }
        if (cancelled) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = s;
        if (videoRef.current) videoRef.current.srcObject = s;
        setCamStreamReady(true);
      } catch {
        setCamStreamReady(false);
      }
    };
    void startCamera();
    return () => {
      cancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [screen, facingMode]);

  // Recording ticker
  useEffect(() => {
    if (!isRecording) return;
    const t = window.setInterval(() => setRecordSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [isRecording]);

  const filteredTemplates = useMemo(() => {
    const q = templateSearch.trim().toLowerCase();
    return CREATE_TEMPLATES.filter((t) => {
      if (q) return t.title.toLowerCase().includes(q) || t.tag.toLowerCase().includes(q);
      return t.category === templateTab;
    });
  }, [templateSearch, templateTab]);

  const allMusicTracks = useMemo(
    () => [...uploadedTracks, ...MUSIC_LIBRARY],
    [uploadedTracks]
  );

  const filteredMusic = useMemo(() => {
    const q = musicSearch.trim().toLowerCase();
    return allMusicTracks.filter((m) => {
      if (q) {
        return (
          m.title.toLowerCase().includes(q) ||
          m.artist.toLowerCase().includes(q) ||
          m.category.toLowerCase().includes(q)
        );
      }
      if (musicTab === 'Favorit') return bookmarkedMusicIds.includes(m.id);
      return m.category === musicTab;
    });
  }, [allMusicTracks, musicSearch, musicTab, bookmarkedMusicIds]);

  const stopDrawerPreviewAudio = () => {
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
    }
    setPreviewingTrackId(null);
    setAudioLoadingId(null);
  };

  // Stop drawer preview when drawer closes or unmounts
  useEffect(() => {
    if (!musicDrawerOpen) {
      stopDrawerPreviewAudio();
    }
    return () => {
      if (previewAudioRef.current) previewAudioRef.current.pause();
    };
  }, [musicDrawerOpen]);

  // Keep drawer preview audio volume in sync
  useEffect(() => {
    if (previewAudioRef.current) {
      previewAudioRef.current.volume = Math.max(0, Math.min(1, musicVolume / 100));
    }
  }, [musicVolume]);

  // Keep post-record video & attached background music volumes synced
  useEffect(() => {
    if (previewVideoRef.current) {
      previewVideoRef.current.volume = Math.max(0, Math.min(1, originalVolume / 100));
    }
    if (bgMusicAudioRef.current) {
      bgMusicAudioRef.current.volume = Math.max(0, Math.min(1, musicVolume / 100));
    }
  }, [originalVolume, musicVolume, screen, capturedMediaKind]);

  // Play/pause background music when in preview screen (and pause when drawer preview is active)
  useEffect(() => {
    const audio = bgMusicAudioRef.current;
    if (!audio) return;
    if (screen !== 'preview' || !selectedMusic?.audioUrl || musicDrawerOpen || !isPlayingPreview) {
      audio.pause();
      return;
    }
    audio.volume = Math.max(0, Math.min(1, musicVolume / 100));
    if (audio.src !== selectedMusic.audioUrl) {
      audio.src = selectedMusic.audioUrl;
      audio.currentTime = musicTrimStart;
    }
    audio.play().catch(() => {
      // Browser autoplay restriction handled gracefully via manual tap
    });
  }, [screen, selectedMusic, musicDrawerOpen, isPlayingPreview, musicVolume, musicTrimStart]);

  const handleTogglePreviewTrack = async (trk: MusicTrackItem) => {
    const audio = previewAudioRef.current;
    if (!audio) return;
    if (previewingTrackId === trk.id) {
      audio.pause();
      setPreviewingTrackId(null);
      return;
    }
    setAudioErrorId(null);
    setAudioLoadingId(trk.id);
    setPreviewingTrackId(trk.id);
    audio.pause();
    audio.src = trk.audioUrl;
    audio.volume = Math.max(0, Math.min(1, musicVolume / 100));
    audio.currentTime = trimEditorTrackId === trk.id ? musicTrimStart : 0;
    try {
      await audio.play();
      setAudioLoadingId(null);
    } catch {
      setAudioLoadingId(null);
      setAudioErrorId(trk.id);
      setPreviewingTrackId(null);
      onOpenToast(`Audio "${trk.title}" belum dapat diputar di browser ini.`);
    }
  };

  const handleSelectMusicTrack = (trk: MusicTrackItem) => {
    soundEngine.playClick();
    setSelectedMusic(trk);
    setMusicTrimStart(0);
    setMusicTrimEnd(Math.min(Math.max(10, trk.durationSec), trk.durationSec));
    setMusicVolume((v) => (v === 0 ? 75 : v));
    onOpenToast(`Musik "${trk.title}" dipilih!`);
  };

  const handleUploadLocalAudio = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const { url, durationSec, durationLabel } = await readAudioFileAsPlayableUrl(file);
      const cleanName = file.name.replace(/\.[^/.]+$/, '').slice(0, 42) || 'Audio Saya';
      const newTrack: MusicTrackItem = {
        id: `local-${Date.now()}`,
        title: cleanName,
        artist: user.name || 'Audio Pribadi',
        duration: durationLabel,
        durationSec,
        postsLabel: 'Dari HP',
        category: 'Terbaru',
        bpm: 'Asli',
        accent: '#059669',
        coverGradient: ['#064e3b', '#10b981'],
        audioUrl: url,
        licenseLabel: 'Upload Pribadi',
      };
      setUploadedTracks((prev) => [newTrack, ...prev]);
      setSelectedMusic(newTrack);
      setMusicTrimStart(0);
      setMusicTrimEnd(durationSec);
      setMusicTab('Terbaru');
      setMusicSearch('');
      onOpenToast(`Musik "${cleanName}" berhasil diupload dari HP!`);
    } catch {
      onOpenToast('Gagal memuat file audio. Pastikan format MP3/WAV/M4A.');
    }
  };

  const filteredEffects = useMemo(
    () => AR_EFFECTS_CATALOG.filter((fx) => fx.category === effectTab),
    [effectTab]
  );

  const handleUploadMedia = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const url = URL.createObjectURL(file);
    const isVideo = file.type.startsWith('video/') || /\.(mp4|mov|webm|m4v|mkv)$/i.test(file.name);
    setCapturedMediaUrl(url);
    setCapturedMediaKind(isVideo ? 'video' : 'image');
    if (isVideo) {
      // Pertahankan suara asli video CapCut secara penuh (100%) dan jangan timpa musik jika pengguna belum memilih
      setOriginalVolume(100);
      setSelectedMusic(null);
      setMusicVolume(0);
    }
    setEffectsDrawerOpen(false);
    setScreen('preview');
    onOpenToast(
      isVideo
        ? `Video "${file.name}" dimuat dengan audio asli penuh (100%)!`
        : `Foto "${file.name}" dimuat ke editor pasca-rekam.`
    );
  };

  const handleUploadCover = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCoverImageUrl(URL.createObjectURL(file));
    onOpenToast('Sampul khusus dari galeri dipasang.');
  };

  const handleToggleRecord = () => {
    soundEngine.playClick();
    if (!isRecording) {
      setRecordSeconds(0);
      setIsRecording(true);
    } else {
      setIsRecording(false);
      setEffectsDrawerOpen(false);
      setScreen('preview');
      onOpenToast('Rekaman selesai! Lanjut ke pengeditan cepat.');
    }
  };

  const handleApplyTemplate = (tpl: CreateTemplateItem) => {
    soundEngine.playClick();
    setCapturedGradient(tpl.gradient);
    setCaption(`${tpl.title} ${tpl.tag}`);
    setHashtags((prev) => (prev.includes(tpl.tag) ? prev : [tpl.tag, ...prev]));
    const track = MUSIC_LIBRARY.find((m) => m.title === tpl.musicTitle);
    if (track) setSelectedMusic(track);
    setScreen('preview');
    onOpenToast(`Templat "${tpl.title}" siap digunakan!`);
  };

  const handleSaveDraft = () => {
    soundEngine.playClick();
    const newDraft: ContentDraft = {
      id: `draft-${Date.now()}`,
      updatedAt: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      caption: caption || overlayText || 'Draf Video Emerald',
      location: locationList[0] || user.location,
      locationList,
      hashtags,
      musicTitle: selectedMusic?.title || 'Suara Asli',
      effectName: activeEffect.name,
      privacy,
      coverStyle,
      mediaUrl: capturedMediaUrl,
      filterCss: activeEffect.filterCss,
      duration: recordSeconds > 0 ? `0:${String(recordSeconds).padStart(2, '0')}` : '0:15',
      gradient: capturedGradient,
      coverText,
    };
    setDrafts((prev) => [newDraft, ...prev]);
    onOpenToast('Konten disimpan ke Draf!');
    setScreen('create');
  };

  const handleRestoreDraft = (d: ContentDraft) => {
    soundEngine.playClick();
    setCaption(d.caption);
    setLocationList(d.locationList || (d.location ? [d.location] : []));
    setHashtags(d.hashtags || ['#genvar']);
    setPrivacy(d.privacy);
    setCoverStyle(d.coverStyle);
    setCapturedMediaUrl(d.mediaUrl);
    setCapturedGradient(d.gradient);
    setCoverText(d.coverText || 'KARYA TERBARU');
    setDraftDrawerOpen(false);
    setScreen('final');
    onOpenToast('Draf dipulihkan ke halaman Publikasi!');
  };

  const handleAddTimelineClip = () => {
    setTimelineHistory((h) => [...h, timelineClips]);
    setTimelineRedo([]);
    setTimelineClips((prev) => [...prev, `Klip #${prev.length + 1}`]);
    soundEngine.playClick();
  };

  const handleUndoTimeline = () => {
    if (timelineHistory.length === 0) return;
    const prev = timelineHistory[timelineHistory.length - 1];
    setTimelineRedo((r) => [...r, timelineClips]);
    setTimelineHistory((h) => h.slice(0, -1));
    setTimelineClips(prev);
  };

  const handleRedoTimeline = () => {
    if (timelineRedo.length === 0) return;
    const next = timelineRedo[timelineRedo.length - 1];
    setTimelineHistory((h) => [...h, timelineClips]);
    setTimelineRedo((r) => r.slice(0, -1));
    setTimelineClips(next);
  };

  const handleFinalPublish = () => {
    soundEngine.playCoinChime();
    const finalText = caption.trim() || `${overlayText || 'Karya Terbaru'} ${hashtags.join(' ')}`;
    const primaryLocation = locationList[0] || user.location || 'Sukabumi';
    const post: FeedPost = {
      id: `post-${Date.now()}`,
      tab: 'saran',
      format: 'video-pendek',
      author: user.name,
      handle: user.handle,
      authorBadgeId: user.activeBadgeId,
      location: primaryLocation,
      locationList,
      caption: finalText,
      musicTitle: selectedMusic ? `${selectedMusic.title} - ${selectedMusic.artist}` : 'Suara Asli',
      musicAudioUrl: selectedMusic?.audioUrl,
      musicTrim: selectedMusic ? { startSec: musicTrimStart, endSec: musicTrimEnd } : undefined,
      songTitle: selectedMusic?.title,
      artistName: selectedMusic?.artist,
      mediaKind: capturedMediaKind || undefined,
      likes: 0,
      comments: [],
      shares: 0,
      saves: 0,
      isUserPost: true,
      gradient: capturedGradient,
      accentColor: '#059669',
      duration: recordSeconds > 0 ? `0:${String(recordSeconds).padStart(2, '0')}` : '0:15',
      category: 'Kreator',
      mediaUrl: capturedMediaUrl,
      filterCss: activeEffect.filterCss,
      viewCount: '1 tayangan',
      postedAt: 'Baru saja',
      hashtags,
      privacy,
      coverStyle,
      coverImageUrl,
      isAiGenerated: moreOptions.isAiGenerated,
      isHighQualityHd: moreOptions.isHighQualityHd,
      allowComments: moreOptions.allowComments,
      allowReuse: moreOptions.allowReuse,
      isTemplate: moreOptions.isTemplate,
      saveToDevice: moreOptions.saveToDevice,
      downloadWithWatermark: moreOptions.downloadWithWatermark,
      ageRestricted18: moreOptions.ageRestricted18,
      visualSearchEnabled: moreOptions.visualSearchEnabled,
      videoLanguage: moreOptions.videoLanguage,
      contentDisclosure: moreOptions.contentDisclosure,
      linkedLiveEvent: linkedEvent,
      soundVolume: { original: originalVolume, music: selectedMusic ? musicVolume : 0 },
      effectName: activeEffect.name,
    };
    onPublish(post);
    onPublishedShowEmailPrompt?.(privacy);
    onOpenToast(
      privacy === 'Hanya Anda'
        ? 'Video pribadi disimpan & siap dilihat di profil Anda.'
        : 'Video HD berhasil dipublikasikan ke Beranda Saran!'
    );
  };

  /* ── Helper Bottom Mode Bar: KAMERA | BUAT | LIVE ── */
  const renderBottomModeBar = (active: 'kamera' | 'buat' | 'live', light = false) => (
    <div
      className={`flex items-center justify-center gap-7 py-2.5 text-xs font-extrabold uppercase tracking-wider shrink-0 ${
        light ? 'bg-white border-t border-slate-100' : 'bg-black/80'
      }`}
    >
      <button
        type="button"
        onClick={() => {
          soundEngine.playClick();
          setScreen('camera');
        }}
        className={`pb-0.5 transition ${
          active === 'kamera'
            ? light
              ? 'border-b-2 border-[#059669] text-[#047857]'
              : 'border-b-2 border-emerald-400 text-emerald-300'
            : light
            ? 'text-slate-400 hover:text-slate-700'
            : 'text-white/55 hover:text-white'
        }`}
      >
        KAMERA
      </button>
      <button
        type="button"
        onClick={() => {
          soundEngine.playClick();
          setScreen('create');
        }}
        className={`pb-0.5 transition ${
          active === 'buat'
            ? light
              ? 'border-b-2 border-[#059669] text-[#047857]'
              : 'border-b-2 border-emerald-400 text-emerald-300'
            : light
            ? 'text-slate-400 hover:text-slate-700'
            : 'text-white/55 hover:text-white'
        }`}
      >
        BUAT
      </button>
      <button
        type="button"
        onClick={() => {
          soundEngine.playClick();
          setScreen('live');
        }}
        className={`pb-0.5 transition ${
          active === 'live'
            ? light
              ? 'border-b-2 border-[#059669] text-[#047857]'
              : 'border-b-2 border-emerald-400 text-emerald-300'
            : light
            ? 'text-slate-400 hover:text-slate-700'
            : 'text-white/55 hover:text-white'
        }`}
      >
        LIVE
      </button>
    </div>
  );

  /* ── If GENVAR Creative Studio Pro active, render CreativeStudioHub ── */
  if (screen === 'creative') {
    return (
      <div className="fixed inset-0 z-[50] overflow-y-auto bg-[#07111f]">
        <CreativeStudioHub
          initialMode={creativeMode}
          onBack={() => setScreen('create')}
          onHandoffToPublish={(payload) => {
            if (payload.mediaUrl) {
              setCapturedMediaUrl(payload.mediaUrl);
            }
            if (payload.caption) {
              setCaption(payload.caption);
            }
            setOverlayText(payload.effectName || '');
            setScreen('final');
            onOpenToast('Karya siap dipublikasikan! Atur sampul & privasi lalu tekan Posting.');
          }}
          onToast={onOpenToast}
        />
      </div>
    );
  }

  /* ── If Drama Creator Studio active, render DramaCreatorStudio ── */
  if (screen === 'drama') {
    return (
      <DramaCreatorStudio
        user={user}
        initialSeriesId={initialPrefill?.dramaSeriesId}
        initialScript={initialPrefill?.dramaScript}
        initialFilter={initialPrefill?.dramaFilter}
        onClose={() => setScreen('create')}
        onPublishDrama={(_series, _ep, feedPost) => {
          if (feedPost) onPublish(feedPost);
        }}
        onOpenToast={onOpenToast}
      />
    );
  }

  /* ── If LIVE mode active, render full GenvarLiveSuite ── */
  if (screen === 'live') {
    return (
      <GenvarLiveSuite
        user={user}
        balance={balance}
        initialMode="camera"
        prefillLocation={locationList[0]}
        prefillTag={hashtags[0]}
        onClose={onCloseToHome}
        onSwitchMainTab={(m) => setScreen(m === 'kamera' ? 'camera' : 'create')}
        onBalanceChange={onBalanceChange || (() => {})}
        onOpenCoinModal={onOpenCoinModal || (() => {})}
        onOpenToast={onOpenToast}
      />
    );
  }

  return (
    <div className="fixed inset-0 z-[50] flex flex-col bg-white text-slate-900 overflow-hidden">
      {/* Hidden File Inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="video/*,image/*"
        onChange={handleUploadMedia}
        className="hidden"
      />
      <input
        ref={coverInputRef}
        type="file"
        accept="image/*"
        onChange={handleUploadCover}
        className="hidden"
      />

      {/* ════════════════════════════════════════════════════════════════
          LAYAR 1: HALAMAN UTAMA CREATE & TEMPLAT (White & Emerald)
          ════════════════════════════════════════════════════════════════ */}
      {screen === 'create' && (
        <div className="flex flex-1 flex-col bg-white text-slate-900 overflow-hidden">
          <header className="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-100 shrink-0">
            <button
              type="button"
              onClick={onCloseToHome}
              aria-label="Tutup CREATE"
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-slate-100"
            >
              <X className="h-5 w-5 text-slate-900" />
            </button>
            <h1 className="text-sm font-black tracking-wider text-slate-900">CREATE</h1>
            <button
              type="button"
              onClick={() => handleApplyTemplate(CREATE_TEMPLATES[5])}
              className="rounded-full bg-gradient-to-r from-[#047857] to-[#10b981] px-2.5 py-1 text-[10px] font-extrabold text-white shadow-xs"
            >
              Rekap 2026-mu →
            </button>
          </header>

          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
            {/* Quick Tools Row: Editor foto | AutoCut | Subtitel | Pemotongan */}
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: 'Editor foto', icon: ImageIcon, action: () => fileInputRef.current?.click() },
                { label: 'AutoCut', icon: Wand2, action: () => setScreen('preview') },
                { label: 'Subtitel', icon: Captions, action: () => { setAutoCaptionOn(true); setScreen('timeline'); } },
                { label: 'Pemotongan', icon: Crop, action: () => setScreen('timeline') },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.label}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      t.action();
                    }}
                    className="flex flex-col items-center gap-1.5 rounded-2xl border border-slate-100 bg-slate-50 py-3 hover:border-emerald-200 hover:bg-emerald-50/60 transition"
                  >
                    <Icon className="h-5 w-5 text-[#059669]" />
                    <span className="text-[11px] font-bold text-slate-800">{t.label}</span>
                  </button>
                );
              })}
            </div>

            {/* GENVAR Creative Studio Pro — 6 Core Modules */}
            <div className="rounded-2xl border border-emerald-500/35 bg-gradient-to-br from-[#07111f] via-[#0c203a] to-[#064e3b] p-3.5 text-white shadow-lg space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-display text-xs sm:text-sm font-black tracking-wide bg-gradient-to-r from-emerald-300 via-white to-sky-300 bg-clip-text text-transparent">
                    GENVAR CREATIVE STUDIO
                  </p>
                  <p className="text-[10px] text-emerald-100/80">
                    Pusat editing Video, Foto, Efek, Musik, Kamera &amp; Export
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setCreativeMode('video');
                    setScreen('creative');
                  }}
                  className="shrink-0 rounded-full bg-emerald-500 px-3 py-1 text-[10px] font-black text-slate-950 hover:bg-emerald-400 transition"
                >
                  Buka Studio
                </button>
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                {[
                  { id: 'video' as CreativeStudioMode, label: 'Video', icon: Film },
                  { id: 'photo' as CreativeStudioMode, label: 'Foto', icon: ImageIcon },
                  { id: 'effects' as CreativeStudioMode, label: 'Efek', icon: Sparkles },
                  { id: 'music' as CreativeStudioMode, label: 'Musik', icon: Music2 },
                  { id: 'camera' as CreativeStudioMode, label: 'Kamera', icon: Camera },
                  { id: 'export' as CreativeStudioMode, label: 'Export', icon: Upload },
                ].map((m) => {
                  const Icon = m.icon;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setCreativeMode(m.id);
                        setScreen('creative');
                      }}
                      className="flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl border border-white/15 bg-white/10 px-1 py-1.5 hover:bg-emerald-500/25 hover:border-emerald-300/60 transition"
                    >
                      <Icon className="h-4 w-4 text-emerald-300" />
                      <span className="text-[9.5px] font-bold text-white leading-none">{m.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Buat Serial Drama Entry Card (Teleprompter & Multi-Adegan) */}
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setScreen('drama');
              }}
              className="flex w-full items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-left hover:border-[#059669] hover:bg-emerald-50 transition"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#047857] to-[#10b981] text-white shadow-sm">
                  <Clapperboard className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-black text-slate-900">
                    Buat Serial Drama
                  </p>
                  <p className="truncate text-[11px] text-[#047857]">
                    Teleprompter naskah kamera, multi-adegan &amp; episode otomatis
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-[#059669] shrink-0" />
            </button>

            {/* Big Side-by-Side Cards: Video baru (Emerald) & Draf */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setScreen('camera');
                }}
                className="flex h-28 flex-col items-center justify-center gap-2 rounded-3xl bg-gradient-to-br from-[#047857] via-[#059669] to-[#10b981] text-white shadow-lg shadow-emerald-700/25 hover:brightness-105 transition"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/25">
                  <Plus className="h-6 w-6 stroke-[2.8]" />
                </span>
                <span className="text-sm font-black">Video baru</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setDraftDrawerOpen(true);
                }}
                className="flex h-28 flex-col items-center justify-center gap-1.5 rounded-3xl border border-emerald-200 bg-emerald-50/70 text-[#047857] hover:bg-emerald-100/70 transition"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#059669] shadow-xs">
                  <FolderOpen className="h-5 w-5" />
                </span>
                <span className="text-sm font-black">Draf ({drafts.length})</span>
                <span className="text-[10px] font-semibold text-emerald-700">Lanjutkan edit</span>
              </button>
            </div>

            {/* Template Gallery */}
            <section className="space-y-3 pt-1">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-black text-slate-900">Templat</h2>
                <span className="text-[11px] font-semibold text-[#059669]">HD 1080p</span>
              </div>

              <div className="flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2">
                <Search className="h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={templateSearch}
                  onChange={(e) => setTemplateSearch(e.target.value)}
                  placeholder="Cari templat viral GENVAR WORD..."
                  className="flex-1 bg-transparent text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
              </div>

              {/* Category Tabs with active Emerald underline */}
              <div className="flex items-center gap-5 overflow-x-auto border-b border-slate-100 scrollbar-hide">
                {(['Saran', 'Christmas', 'New Year', 'Lagu Viral'] as const).map((tab) => {
                  const active = templateTab === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setTemplateTab(tab);
                      }}
                      className={`relative shrink-0 pb-2 text-xs transition ${
                        active ? 'font-extrabold text-[#047857]' : 'font-semibold text-slate-500'
                      }`}
                    >
                      {tab}
                      {active && (
                        <span className="absolute inset-x-0 bottom-0 h-[3px] rounded-full bg-[#059669]" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* 2-Column Template Cards */}
              <div className="grid grid-cols-2 gap-3 pb-4">
                {filteredTemplates.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleApplyTemplate(tpl)}
                    className="group relative flex aspect-[3/4] flex-col justify-between overflow-hidden rounded-2xl p-3 text-left text-white shadow-sm"
                    style={{
                      background: `linear-gradient(155deg, ${tpl.gradient[0]}, ${tpl.gradient[1]}, ${tpl.gradient[2]})`,
                    }}
                  >
                    <span className="inline-flex w-fit items-center gap-1 rounded-full bg-black/35 px-2 py-0.5 text-[10px] font-bold">
                      <Film className="h-3 w-3" /> {tpl.duration}
                    </span>
                    <div>
                      <p className="text-xs font-black leading-snug">{tpl.title}</p>
                      <p className="mt-0.5 text-[10px] text-white/80">
                        {tpl.clipsCount} · {tpl.usesLabel}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          </div>

          {renderBottomModeBar('buat', true)}
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════
          LAYAR 2: KAMERA PEREKAM & DURASI (Emerald Shutter Button)
          ════════════════════════════════════════════════════════════════ */}
      {screen === 'camera' && (
        <div className="relative flex flex-1 flex-col bg-[#021710] text-white overflow-hidden">
          {/* Live camera preview */}
          {camStreamReady ? (
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="absolute inset-0 h-full w-full object-cover"
              style={{
                filter: `${beautyOn ? 'brightness(1.05) contrast(1.03) ' : ''}${activeEffect.filterCss}`,
              }}
            />
          ) : (
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(160deg, ${capturedGradient[0]}, ${capturedGradient[1]}, ${capturedGradient[2]})`,
              }}
            />
          )}

          {/* Optional Grid lines */}
          {gridOn && (
            <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3 opacity-35">
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={i} className="border border-white/40" />
              ))}
            </div>
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-transparent to-black/80" />

          {/* Top bar: X + ♪ Tambah suara pill */}
          <header className="relative z-10 flex items-center justify-between px-3.5 pt-3">
            <button
              type="button"
              onClick={() => setScreen('create')}
              aria-label="Kembali ke CREATE"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-black/40 backdrop-blur-md"
            >
              <X className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setMusicDrawerOpen(true);
              }}
              className="inline-flex max-w-[210px] items-center gap-1.5 rounded-full border border-emerald-400/40 bg-black/45 px-3.5 py-1.5 text-xs font-bold backdrop-blur-md hover:bg-emerald-950/80"
            >
              <Music2 className="h-3.5 w-3.5 text-emerald-300 shrink-0" />
              <span className="truncate">{selectedMusic ? selectedMusic.title : 'Tambah suara'}</span>
            </button>

            <span className="rounded-full bg-[#059669]/90 px-2.5 py-1 text-[10px] font-black">
              {isRecording ? `REC 0:${String(recordSeconds).padStart(2, '0')}` : 'HD'}
            </span>
          </header>

          {/* Right Vertical Toolbar: Balik | Flash | Timer | Grid | Percantik | Efek */}
          <aside className="absolute right-3 top-20 z-10 flex flex-col gap-3 rounded-2xl bg-black/30 p-2 backdrop-blur-md">
            {[
              { label: 'Balik', icon: RefreshCw, active: false, action: () => setFacingMode((m) => (m === 'user' ? 'environment' : 'user')) },
              { label: 'Flash', icon: Zap, active: flashOn, action: () => setFlashOn((f) => !f) },
              { label: timerSec ? `${timerSec}d` : 'Timer', icon: Clock, active: timerSec > 0, action: () => setTimerSec((t) => (t === 0 ? 3 : t === 3 ? 10 : 0)) },
              { label: 'Grid', icon: Grid, active: gridOn, action: () => setGridOn((g) => !g) },
              { label: 'Percantik', icon: Sparkles, active: beautyOn, action: () => setBeautyOn((b) => !b) },
              { label: 'Efek', icon: Wand2, active: effectsDrawerOpen, action: () => setEffectsDrawerOpen(true) },
            ].map((btn) => {
              const Icon = btn.icon;
              return (
                <button
                  key={btn.label}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    btn.action();
                  }}
                  className={`flex flex-col items-center gap-0.5 text-[10px] font-bold ${
                    btn.active ? 'text-emerald-300' : 'text-white/90'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{btn.label}</span>
                </button>
              );
            })}
          </aside>

          {/* Active Effect / Prefill tags */}
          {(hashtags.length > 0 || locationList.length > 0) && (
            <div className="relative z-10 mx-3.5 mt-3 flex flex-wrap gap-1.5 max-w-[70%]">
              {hashtags.slice(0, 2).map((tg) => (
                <span key={tg} className="rounded-full bg-[#059669]/85 px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                  {tg}
                </span>
              ))}
              {locationList[0] && (
                <span className="rounded-full bg-black/50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-200 backdrop-blur-md">
                  📍 {locationList[0]}
                </span>
              )}
            </div>
          )}

          {/* Bottom Controls */}
          <div className="relative z-10 mt-auto pb-2 space-y-3">
            {/* Duration Selector: 10 mnt | 60 detik | 15 detik */}
            <div className="flex items-center justify-center gap-4 text-xs font-extrabold">
              {(['10 mnt', '60 detik', '15 detik'] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDurationMode(d)}
                  className={`rounded-full px-3 py-1 transition ${
                    durationMode === d ? 'bg-white text-[#047857]' : 'text-white/75'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>

            {/* Shutter Row: Unggah | Big Emerald Shutter | Quick Effect */}
            <div className="flex items-center justify-around px-6">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex flex-col items-center gap-1"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/40 bg-white/15 backdrop-blur-md">
                  <Upload className="h-5 w-5" />
                </span>
                <span className="text-[10px] font-bold">Unggah</span>
              </button>

              <button
                type="button"
                onClick={handleToggleRecord}
                aria-label={isRecording ? 'Berhenti merekam' : 'Mulai merekam'}
                className={`flex h-20 w-20 items-center justify-center rounded-full border-4 border-white p-1 shadow-2xl transition ${
                  isRecording ? 'scale-95' : 'hover:scale-105'
                }`}
              >
                <span
                  className={`block bg-gradient-to-br from-[#047857] via-[#059669] to-[#10b981] transition-all ${
                    isRecording ? 'h-8 w-8 rounded-lg' : 'h-full w-full rounded-full'
                  }`}
                />
              </button>

              <button
                type="button"
                onClick={() => setEffectsDrawerOpen(true)}
                className="flex flex-col items-center gap-1"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-400/50 bg-emerald-600/35 text-xl backdrop-blur-md">
                  {activeEffect.icon}
                </span>
                <span className="text-[10px] font-bold">Efek</span>
              </button>
            </div>

            {/* Quick Filter Carousel */}
            <div className="flex items-center gap-2 overflow-x-auto px-4 scrollbar-hide">
              {AR_EFFECTS_CATALOG.slice(0, 6).map((fx) => (
                <button
                  key={fx.id}
                  type="button"
                  onClick={() => setActiveEffect(fx)}
                  className={`shrink-0 rounded-full px-3 py-1 text-[10px] font-bold transition ${
                    activeEffect.id === fx.id
                      ? 'bg-[#059669] text-white'
                      : 'bg-white/15 text-white/85'
                  }`}
                >
                  {fx.icon} {fx.name}
                </button>
              ))}
            </div>

            {renderBottomModeBar('kamera', false)}
          </div>

          {/* ── LAYAR 3: LACI KATALOG EFEK & FILTER AR ── */}
          {effectsDrawerOpen && (
            <div className="fixed inset-x-0 bottom-0 z-[60] flex max-h-[55dvh] flex-col rounded-t-3xl bg-white text-slate-900 shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 shrink-0">
                <div>
                  <p className="text-xs font-black text-slate-900">{activeEffect.name}</p>
                  <p className="text-[10px] text-slate-500">{activeEffect.creator}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSavedEffectIds((prev) =>
                        prev.includes(activeEffect.id)
                          ? prev.filter((x) => x !== activeEffect.id)
                          : [...prev, activeEffect.id]
                      );
                      onOpenToast(`Efek "${activeEffect.name}" disimpan!`);
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-extrabold text-[#047857]"
                  >
                    <Bookmark
                      className={`h-3 w-3 ${
                        savedEffectIds.includes(activeEffect.id) ? 'fill-[#059669]' : ''
                      }`}
                    />
                    Simpan
                  </button>
                  <button
                    type="button"
                    onClick={() => setEffectsDrawerOpen(false)}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100"
                  >
                    <X className="h-4 w-4 text-slate-600" />
                  </button>
                </div>
              </div>

              {/* Category Tabs: Musik | New | Vibe | AI */}
              <div className="flex items-center gap-6 border-b border-slate-100 px-4 pt-2 shrink-0">
                {(['Musik', 'New', 'Vibe', 'AI'] as const).map((tab) => {
                  const active = effectTab === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setEffectTab(tab)}
                      className={`relative pb-2 text-xs font-extrabold ${
                        active ? 'text-[#047857]' : 'text-slate-500'
                      }`}
                    >
                      {tab}
                      {active && (
                        <span className="absolute inset-x-0 bottom-0 h-[3px] rounded-full bg-[#059669]" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-3 gap-2.5 overflow-y-auto p-4">
                {filteredEffects.map((fx) => {
                  const active = activeEffect.id === fx.id;
                  return (
                    <button
                      key={fx.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setActiveEffect(fx);
                      }}
                      className={`flex flex-col items-center gap-1.5 rounded-2xl border p-2.5 transition ${
                        active ? 'border-[#059669] bg-emerald-50' : 'border-slate-100 hover:border-emerald-200'
                      }`}
                    >
                      <span
                        className="flex h-12 w-12 items-center justify-center rounded-xl text-2xl text-white shadow-xs"
                        style={{
                          background: `linear-gradient(135deg, ${fx.gradient[0]}, ${fx.gradient[1]})`,
                        }}
                      >
                        {fx.icon}
                      </span>
                      <span className="line-clamp-1 text-[10px] font-bold text-slate-800">{fx.name}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-center border-t border-slate-100 py-3 shrink-0">
                <button
                  type="button"
                  onClick={handleToggleRecord}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#047857] to-[#10b981] px-6 py-2.5 text-xs font-black text-white shadow-md"
                >
                  <Camera className="h-4 w-4" />
                  <span>Rekam dengan Efek Ini</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════
          LAYAR 5: PRATINJAU & ALAT PASCA-REKAM
          ════════════════════════════════════════════════════════════════ */}
      {screen === 'preview' && (
        <div className="relative flex flex-1 flex-col bg-[#031610] text-white overflow-hidden">
          {capturedMediaUrl ? (
            capturedMediaKind === 'video' ||
            capturedMediaUrl.startsWith('data:video/') ||
            (capturedMediaUrl.startsWith('blob:') && capturedMediaKind !== 'image') ? (
              <video
                ref={previewVideoRef}
                src={capturedMediaUrl}
                autoPlay
                loop
                controls
                playsInline
                onPlay={() => setIsPlayingPreview(true)}
                onPause={() => setIsPlayingPreview(false)}
                className="absolute inset-0 h-full w-full object-contain bg-black"
                style={{ filter: activeEffect.filterCss }}
              />
            ) : (
              <img
                src={capturedMediaUrl}
                alt="Pratinjau konten"
                className="absolute inset-0 h-full w-full object-cover"
                style={{ filter: activeEffect.filterCss }}
              />
            )
          ) : (
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(155deg, ${capturedGradient[0]}, ${capturedGradient[1]}, ${capturedGradient[2]})`,
                filter: activeEffect.filterCss,
              }}
            />
          )}
          <audio
            ref={bgMusicAudioRef}
            loop
            onTimeUpdate={(e) => {
              const a = e.currentTarget;
              if (selectedMusic && musicTrimEnd > musicTrimStart && a.currentTime >= musicTrimEnd) {
                a.currentTime = musicTrimStart;
              }
            }}
            className="hidden"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/75" />

          {/* Header */}
          <header className="relative z-10 flex items-center justify-between px-3.5 pt-3">
            <button
              type="button"
              onClick={() => setScreen('camera')}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-black/40 backdrop-blur-md"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-1.5 max-w-[240px]">
              <button
                type="button"
                onClick={() => setMusicDrawerOpen(true)}
                className="inline-flex max-w-[200px] items-center gap-1.5 rounded-full bg-black/45 px-3.5 py-1.5 text-xs font-bold backdrop-blur-md"
              >
                <Music2 className="h-3.5 w-3.5 text-emerald-300 shrink-0" />
                <span className="truncate">
                  {selectedMusic ? selectedMusic.title : 'Suara Asli · Tambah Musik'}
                </span>
              </button>
              {selectedMusic && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMusic(null);
                    setMusicVolume(0);
                    onOpenToast('Musik dihapus. Suara asli video tetap aktif!');
                  }}
                  aria-label="Hapus musik terpilih"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-black/55 text-rose-300 hover:bg-rose-600 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <span className="w-9" />
          </header>

          {/* Center preview label */}
          <div className="relative z-10 my-auto flex flex-col items-center px-6 text-center">
            {overlayText && (
              <p className="rounded-xl bg-black/55 px-4 py-2 text-lg font-black text-white backdrop-blur-sm">
                {overlayText}
              </p>
            )}
            <button
              type="button"
              onClick={() => setScreen('timeline')}
              className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-300/60 bg-black/45 px-3.5 py-1.5 text-xs font-bold text-emerald-200 backdrop-blur-md"
            >
              <Wand2 className="h-3.5 w-3.5" />
              <span>AutoCut · Edit Timeline</span>
            </button>
          </div>

          {/* Right Vertical Post-Record Toolbar */}
          <aside className="absolute right-3 top-20 z-10 flex flex-col gap-3 rounded-2xl bg-black/35 p-2 backdrop-blur-md">
            {[
              { label: 'Privasi', icon: Lock, action: () => setPrivacySheetOpen(true) },
              { label: 'Bagikan', icon: Share2, action: () => onOpenToast('Opsi bagikan cepat siap setelah posting.') },
              { label: 'Potong', icon: Scissors, action: () => setScreen('timeline') },
              { label: 'Stiker', icon: Sticker, action: () => onOpenToast('Stiker Emerald ditambahkan ke video!') },
              { label: 'Teks Aa', icon: Type, action: () => setOverlayText((t) => (t ? '' : 'GENVAR WORD HD')) },
              { label: 'Filter', icon: Sliders, action: () => setEffectsDrawerOpen(true) },
              { label: 'Sulih Suara', icon: Mic, action: () => onOpenToast('Perekam sulih suara aktif!') },
              { label: 'Caption', icon: Captions, action: () => { setAutoCaptionOn((v) => !v); onOpenToast(autoCaptionOn ? 'Auto-Caption nonaktif' : 'Auto-Caption aktif!'); } },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    item.action();
                  }}
                  className="flex flex-col items-center gap-0.5 text-[10px] font-bold text-white/90 hover:text-emerald-300"
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </aside>

          {/* Bottom actions: White "Story Anda" & Emerald "Berikutnya" */}
          <div className="relative z-10 flex items-center gap-3 px-4 pb-6">
            <button
              type="button"
              onClick={() => {
                soundEngine.playCoinChime();
                onOpenToast('Dibagikan langsung ke Story Anda (24 jam)!');
                onCloseToHome();
              }}
              className="flex-1 rounded-full bg-white py-3 text-xs sm:text-sm font-extrabold text-slate-900 shadow-lg"
            >
              Story Anda
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setScreen('final');
              }}
              className="flex-1 rounded-full bg-gradient-to-r from-[#047857] via-[#059669] to-[#10b981] py-3 text-xs sm:text-sm font-extrabold text-white shadow-lg"
            >
              Berikutnya
            </button>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════
          LAYAR 6: STUDIO TIMELINE EDITOR MULTITRACK
          ════════════════════════════════════════════════════════════════ */}
      {screen === 'timeline' && (
        <div className="flex flex-1 flex-col bg-[#061812] text-white overflow-hidden">
          <header className="flex items-center justify-between px-4 py-3 border-b border-white/10 shrink-0">
            <button
              type="button"
              onClick={() => setScreen('preview')}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <span className="text-xs font-extrabold tracking-wide text-emerald-300">
              Timeline Multitrack
            </span>
            <button
              type="button"
              onClick={() => setScreen('feedPreview')}
              aria-label="Lanjut ke pratinjau feed"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-r from-[#059669] to-[#10b981] text-white shadow"
            >
              <ArrowRight className="h-5 w-5" />
            </button>
          </header>

          {/* Preview Area */}
          <div className="flex flex-1 items-center justify-center p-4">
            <div
              className="relative aspect-[9/16] max-h-full rounded-2xl overflow-hidden shadow-2xl border border-emerald-400/30 flex items-center justify-center"
              style={{
                background: `linear-gradient(155deg, ${capturedGradient[0]}, ${capturedGradient[1]}, ${capturedGradient[2]})`,
                filter: activeEffect.filterCss,
              }}
            >
              {overlayText && (
                <span className="rounded-lg bg-black/50 px-3 py-1 text-xs font-black">
                  {overlayText}
                </span>
              )}
              {!overlayText && (
                <span className="px-4 text-center text-xs font-extrabold text-white/80">
                  {activeEffect.icon} {activeEffect.name}
                </span>
              )}
            </div>
          </div>

          {/* Playback & Undo/Redo bar */}
          <div className="flex items-center justify-between px-5 py-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => setIsPlayingPreview((p) => !p)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10"
            >
              {isPlayingPreview ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
            <span className="text-[11px] font-mono text-emerald-200 tabular-nums">
              00:0{recordSeconds % 10} / 00:15
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleUndoTimeline}
                disabled={timelineHistory.length === 0}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 disabled:opacity-35"
              >
                <Undo2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleRedoTimeline}
                disabled={timelineRedo.length === 0}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 disabled:opacity-35"
              >
                <Redo2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Video & Audio Tracks */}
          <div className="space-y-2.5 bg-[#03120d] px-4 py-3 shrink-0">
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
              {timelineClips.map((clip, i) => (
                <div
                  key={`${clip}-${i}`}
                  className="flex h-12 min-w-[100px] items-center justify-between rounded-xl border border-emerald-400/50 bg-emerald-900/70 px-2.5 text-[11px] font-bold"
                >
                  <span className="truncate">{clip}</span>
                </div>
              ))}
              <button
                type="button"
                onClick={handleAddTimelineClip}
                aria-label="Tambah klip"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-dashed border-emerald-400/60 bg-emerald-500/15 text-emerald-300"
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setMusicDrawerOpen(true)}
              className="flex w-full items-center gap-2 rounded-xl bg-emerald-700/40 px-3 py-2 text-left text-[11px] font-bold text-emerald-100"
            >
              <Music2 className="h-3.5 w-3.5 text-emerald-300 shrink-0" />
              <span className="truncate">
                {selectedMusic ? `${selectedMusic.title} · Vol ${musicVolume}%` : `Suara Asli · Vol ${originalVolume}%`}
              </span>
            </button>

            {/* Bottom Toolbar: Edit | Suara | Teks | Efek | Sulap | Subtitel */}
            <div className="grid grid-cols-6 gap-1 pt-1 text-[10px] font-bold">
              {[
                { label: 'Edit', icon: Scissors, action: handleAddTimelineClip },
                { label: 'Suara', icon: Music2, action: () => setMusicDrawerOpen(true) },
                { label: 'Teks', icon: Type, action: () => setOverlayText((t) => (t ? '' : 'GENVAR STUDIO')) },
                { label: 'Efek', icon: Sparkles, action: () => setEffectsDrawerOpen(true) },
                { label: 'Sulap', icon: Wand2, action: () => onOpenToast('Auto-Magic Emerald Enhancement aktif!') },
                { label: 'Subtitel', icon: Captions, action: () => { setAutoCaptionOn(true); onOpenToast('Subtitel otomatis dibuat!'); } },
              ].map((tool) => {
                const Icon = tool.icon;
                return (
                  <button
                    key={tool.label}
                    type="button"
                    onClick={tool.action}
                    className="flex flex-col items-center gap-1 py-1 text-white/85 hover:text-emerald-300"
                  >
                    <Icon className="h-4 w-4" />
                    <span>{tool.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════
          LAYAR 7: PRATINJAU FEED & EDIT SAMPUL
          ════════════════════════════════════════════════════════════════ */}
      {screen === 'feedPreview' && (
        <div className="relative flex flex-1 flex-col bg-[#02140e] text-white overflow-hidden">
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(155deg, ${capturedGradient[0]}, ${capturedGradient[1]}, ${capturedGradient[2]})`,
              filter: activeEffect.filterCss,
            }}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/80" />

          <header className="relative z-10 flex items-center justify-between px-4 pt-3">
            <button
              type="button"
              onClick={() => setScreen('timeline')}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-black/40"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <span className="rounded-full bg-black/45 px-3 py-1 text-xs font-extrabold">
              Pratinjau Feed
            </span>
            <span className="w-9" />
          </header>

          {/* Simulated right action rail */}
          <div className="absolute right-3 bottom-32 z-10 flex flex-col items-center gap-4 text-white/95">
            <div className="flex flex-col items-center gap-0.5"><Heart className="h-7 w-7" /><span className="text-[10px] font-bold">1,2K</span></div>
            <div className="flex flex-col items-center gap-0.5"><MessageCircle className="h-7 w-7" /><span className="text-[10px] font-bold">84</span></div>
            <div className="flex flex-col items-center gap-0.5"><Bookmark className="h-7 w-7" /><span className="text-[10px] font-bold">210</span></div>
            <div className="flex flex-col items-center gap-0.5"><Share2 className="h-7 w-7" /><span className="text-[10px] font-bold">42</span></div>
          </div>

          {/* Simulated creator info */}
          <div className="relative z-10 mt-auto px-4 pb-5 space-y-4">
            <div className="max-w-[78%] space-y-1">
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-600/80 px-2 py-0.5 text-[10px] font-bold">
                <Sparkles className="h-3 w-3" /> {activeEffect.name}
              </span>
              <p className="text-sm font-black">{user.name}</p>
              <p className="text-xs text-white/90 line-clamp-2">
                {caption || overlayText || 'Karya terbaru bersama GENVAR WORD!'} {hashtags.join(' ')}
              </p>
              <p className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-200">
                <Music2 className="h-3 w-3" /> {selectedMusic ? selectedMusic.title : 'Suara Asli'}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setScreen('cover')}
                className="flex-1 rounded-full bg-white py-3 text-xs sm:text-sm font-extrabold text-slate-900 shadow-lg"
              >
                Edit sampul
              </button>
              <button
                type="button"
                onClick={handleFinalPublish}
                className="flex-1 rounded-full bg-gradient-to-r from-[#047857] via-[#059669] to-[#10b981] py-3 text-xs sm:text-sm font-extrabold text-white shadow-lg"
              >
                Posting
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════
          LAYAR 8: EDITOR SAMPUL / COVER (White & Emerald)
          ════════════════════════════════════════════════════════════════ */}
      {screen === 'cover' && (
        <div className="flex flex-1 flex-col bg-white text-slate-900 overflow-hidden">
          <header className="flex items-center justify-between border-b border-slate-100 px-4 py-3 shrink-0">
            <button
              type="button"
              onClick={() => setScreen('final')}
              className="text-xs sm:text-sm font-bold text-slate-600"
            >
              Batalkan
            </button>
            <h2 className="text-sm font-black text-slate-900">Edit sampul</h2>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setScreen('final');
                onOpenToast('Sampul video berhasil disimpan!');
              }}
              className="rounded-full bg-[#059669] px-4 py-1.5 text-xs font-extrabold text-white"
            >
              Simpan
            </button>
          </header>

          <div className="flex flex-1 flex-col items-center justify-center bg-slate-50 p-5 gap-4 overflow-y-auto">
            <div
              className="relative aspect-[3/4] w-full max-w-[240px] rounded-3xl overflow-hidden shadow-xl flex items-center justify-center p-4 text-center text-white"
              style={{
                background: coverImageUrl
                  ? undefined
                  : `linear-gradient(${130 + selectedFrameIdx * 18}deg, ${capturedGradient[0]}, ${capturedGradient[1]}, ${capturedGradient[2]})`,
              }}
            >
              {coverImageUrl && (
                <img src={coverImageUrl} alt="Sampul" className="absolute inset-0 h-full w-full object-cover" />
              )}
              {coverStyle !== 'Tak ada' && (
                <span
                  className={`relative z-10 px-3 py-1.5 text-base font-black leading-tight ${
                    coverStyle === 'Standar'
                      ? 'rounded-xl bg-black/55 text-white'
                      : coverStyle === 'Vector'
                      ? 'rounded-md border-2 border-emerald-300 bg-[#047857] text-white'
                      : coverStyle === 'Glitch'
                      ? 'bg-emerald-950/80 text-emerald-300 tracking-widest'
                      : 'rounded-xl bg-white/90 text-[#047857]'
                  }`}
                >
                  {coverText}
                </span>
              )}
            </div>

            <input
              type="text"
              value={coverText}
              onChange={(e) => setCoverText(e.target.value)}
              placeholder="Tulis teks sampul..."
              className="w-full max-w-[240px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-center text-xs font-bold text-slate-900 focus:border-[#059669] focus:outline-none"
            />
          </div>

          <div className="border-t border-slate-100 bg-white px-4 py-4 space-y-4 shrink-0">
            {/* Frame strip + + Unggah */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
              {[0, 1, 2, 3, 4].map((idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setCoverImageUrl(undefined);
                    setSelectedFrameIdx(idx);
                  }}
                  className={`h-14 w-12 shrink-0 rounded-xl transition ${
                    selectedFrameIdx === idx && !coverImageUrl
                      ? 'ring-3 ring-[#059669] scale-105'
                      : 'opacity-70'
                  }`}
                  style={{
                    background: `linear-gradient(${130 + idx * 18}deg, ${capturedGradient[0]}, ${capturedGradient[1]}, ${capturedGradient[2]})`,
                  }}
                />
              ))}
              <button
                type="button"
                onClick={() => coverInputRef.current?.click()}
                className="flex h-14 shrink-0 flex-col items-center justify-center rounded-xl border-2 border-dashed border-emerald-300 bg-emerald-50 px-3 text-[10px] font-extrabold text-[#047857]"
              >
                <Plus className="h-4 w-4" />
                <span>Unggah</span>
              </button>
            </div>

            {/* Text Style Pills: Tak ada | Standar | Vector | Glitch | Tint */}
            <div className="flex items-center justify-between gap-1.5 overflow-x-auto scrollbar-hide">
              {(['Tak ada', 'Standar', 'Vector', 'Glitch', 'Tint'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setCoverStyle(st)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-extrabold transition ${
                    coverStyle === st
                      ? 'bg-[#059669] text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════
          LAYAR 9: HALAMAN FINAL DESKRIPSI, TAGAR, LOKASI & POSTING
          ════════════════════════════════════════════════════════════════ */}
      {screen === 'final' && (
        <div className="flex flex-1 flex-col bg-white text-slate-900 overflow-hidden">
          <header className="flex items-center justify-between border-b border-slate-100 px-3 py-3 shrink-0">
            <button
              type="button"
              onClick={() => setScreen('preview')}
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-slate-100"
            >
              <ArrowLeft className="h-5 w-5 text-slate-900" />
            </button>
            <h2 className="text-sm font-black text-slate-900">Posting</h2>
            <button
              type="button"
              onClick={() => setScreen('feedPreview')}
              className="text-xs font-bold text-[#059669]"
            >
              Pratinjau
            </button>
          </header>

          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
            {/* Description + Thumbnail with Edit sampul */}
            <div className="flex gap-3">
              <div className="flex-1 space-y-2">
                <textarea
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  rows={4}
                  placeholder="Tambah deskripsi..."
                  className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#059669] focus:outline-none"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const tag = '#genvardunia';
                      setHashtags((prev) => (prev.includes(tag) ? prev : [...prev, tag]));
                      setCaption((c) => `${c} ${tag}`.trim());
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-extrabold text-slate-800 hover:bg-emerald-50 hover:text-[#047857]"
                  >
                    <Hash className="h-3.5 w-3.5" /> Tagar
                  </button>
                  <button
                    type="button"
                    onClick={() => setCaption((c) => `${c} @genvar.word`.trim())}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-extrabold text-slate-800 hover:bg-emerald-50 hover:text-[#047857]"
                  >
                    @ Sebut
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setScreen('cover')}
                className="relative h-28 w-20 shrink-0 overflow-hidden rounded-2xl shadow-md"
                style={{
                  background: `linear-gradient(155deg, ${capturedGradient[0]}, ${capturedGradient[1]}, ${capturedGradient[2]})`,
                }}
              >
                <span className="inset-x-0 bottom-0 absolute bg-black/60 py-1 text-center text-[10px] font-bold text-white">
                  Edit sampul
                </span>
              </button>
            </div>

            {/* Active Hashtags chips */}
            {hashtags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {hashtags.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-bold text-[#047857]"
                  >
                    {t}
                    <button
                      type="button"
                      onClick={() => setHashtags((prev) => prev.filter((x) => x !== t))}
                      className="text-emerald-600 hover:text-emerald-900"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* Quick GPS Location Suggestions + Cari lainnya */}
            <div className="space-y-2 border-t border-slate-100 pt-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-900">📍 Lokasi</span>
                <button
                  type="button"
                  onClick={() => setLocationModalOpen(true)}
                  className="text-xs font-bold text-[#059669]"
                >
                  Cari lainnya &gt;
                </button>
              </div>
              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
                {NEARBY_GPS_PLACES.slice(1, 5).map((plc) => {
                  const picked = locationList.includes(plc.name);
                  return (
                    <button
                      key={plc.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setLocationList((prev) =>
                          prev.includes(plc.name)
                            ? prev.filter((x) => x !== plc.name)
                            : [...prev, plc.name]
                        );
                      }}
                      className={`shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-bold transition ${
                        picked
                          ? 'border-[#059669] bg-[#059669] text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700'
                      }`}
                    >
                      {plc.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Settings Rows: Privasi | Tautkan | Lainnya */}
            <div className="divide-y divide-slate-100 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setPrivacySheetOpen(true)}
                className="flex w-full items-center justify-between py-3.5 text-left"
              >
                <div className="flex items-center gap-3">
                  <Lock className="h-5 w-5 text-slate-700" />
                  <div>
                    <p className="text-xs sm:text-sm font-bold text-slate-900">
                      {privacy === 'Semua orang'
                        ? 'Semua orang dapat melihat postingan ini'
                        : privacy === 'Teman'
                        ? 'Teman (480 teman)'
                        : 'Hanya Anda'}
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </button>

              <button
                type="button"
                onClick={() => setLinkSheetOpen(true)}
                className="flex w-full items-center justify-between py-3.5 text-left"
              >
                <div className="flex items-center gap-3">
                  <Link2 className="h-5 w-5 text-slate-700" />
                  <div>
                    <p className="text-xs sm:text-sm font-bold text-slate-900">Tautkan</p>
                    <p className="text-[11px] text-slate-500">
                      {linkedEvent || 'LIVE Events, produk, atau efek AR'}
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </button>

              <button
                type="button"
                onClick={() => setMoreDrawerOpen(true)}
                className="flex w-full items-center justify-between py-3.5 text-left"
              >
                <div className="flex items-center gap-3">
                  <MoreHorizontal className="h-5 w-5 text-slate-700" />
                  <div>
                    <p className="text-xs sm:text-sm font-bold text-slate-900">Lainnya</p>
                    <p className="text-[11px] text-slate-500">
                      Komentar, Duet, HD ({moreOptions.isHighQualityHd ? 'Aktif' : 'Standar'}), AI & Batas usia
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </button>
            </div>
          </div>

          {/* Bottom Publish Bar: Draf & Emerald Posting */}
          <div className="flex items-center gap-3 border-t border-slate-100 bg-white px-4 py-3 shrink-0">
            <button
              type="button"
              onClick={handleSaveDraft}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 py-3 text-xs sm:text-sm font-extrabold text-slate-800 hover:bg-slate-100"
            >
              <FolderOpen className="h-4 w-4 text-[#059669]" />
              <span>Draf</span>
            </button>
            <button
              type="button"
              onClick={handleFinalPublish}
              className="flex flex-[1.5] items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#047857] via-[#059669] to-[#10b981] py-3 text-xs sm:text-sm font-extrabold text-white shadow-lg shadow-emerald-700/25 hover:brightness-110"
            >
              <Check className="h-4 w-4" />
              <span>Posting</span>
            </button>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════
          LAYAR 4: LACI PUSTAKA MUSIK & SUARA (Real Audio + Trim + Upload)
          ════════════════════════════════════════════════════════════════ */}
      {musicDrawerOpen && (
        <div
          className="fixed inset-0 z-[65] flex flex-col justify-end bg-black/45"
          role="dialog"
          aria-modal="true"
          aria-label="Pustaka Musik"
        >
          <audio
            ref={previewAudioRef}
            onEnded={() => setPreviewingTrackId(null)}
            onTimeUpdate={(e) => {
              const a = e.currentTarget;
              if (
                trimEditorTrackId &&
                previewingTrackId === trimEditorTrackId &&
                musicTrimEnd > musicTrimStart &&
                a.currentTime >= musicTrimEnd
              ) {
                a.currentTime = musicTrimStart;
              }
            }}
            className="hidden"
          />
          <input
            ref={audioUploadInputRef}
            type="file"
            accept="audio/*"
            onChange={handleUploadLocalAudio}
            className="hidden"
          />
          <div className="flex max-h-[82dvh] w-full flex-col rounded-t-3xl bg-white text-slate-900 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <h3 className="text-sm font-black text-slate-900">Tambah suara</h3>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-[#047857]">
                  {allMusicTracks.length} lagu
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => audioUploadInputRef.current?.click()}
                  className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 text-[11px] font-extrabold text-[#047857] hover:bg-emerald-100"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload HP</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMusicDrawerOpen(false)}
                  aria-label="Tutup pustaka musik"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100"
                >
                  <X className="h-4 w-4 text-slate-600" />
                </button>
              </div>
            </div>

            {/* Active selected music chip with Replace / Remove */}
            {selectedMusic && (
              <div className="mx-4 mt-2.5 flex items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 shrink-0">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11px] font-extrabold text-[#047857]">
                    Terpilih: {selectedMusic.title}
                  </p>
                  <p className="truncate text-[10px] text-emerald-700/80">
                    {selectedMusic.artist} · Potongan {musicTrimStart}d–{musicTrimEnd}d
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    stopDrawerPreviewAudio();
                    setSelectedMusic(null);
                    setMusicVolume(0);
                    onOpenToast('Musik dihapus. Suara asli video tetap aktif.');
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-white border border-rose-200 px-2.5 py-1 text-[10px] font-extrabold text-rose-600 hover:bg-rose-50 shrink-0"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Hapus</span>
                </button>
              </div>
            )}

            <div className="px-4 pt-2.5 space-y-2 shrink-0">
              <div className="flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2">
                <Search className="h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={musicSearch}
                  onChange={(e) => setMusicSearch(e.target.value)}
                  placeholder="Cari judul lagu, penyanyi, dangdut, pop..."
                  className="flex-1 bg-transparent text-xs focus:outline-none"
                />
                {musicSearch && (
                  <button
                    type="button"
                    onClick={() => setMusicSearch('')}
                    aria-label="Hapus pencarian musik"
                    className="text-slate-400 hover:text-slate-700"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-4 overflow-x-auto border-b border-slate-100 no-scrollbar">
                {([...MUSIC_CATEGORIES, 'Favorit'] as const).map((tab) => {
                  const active = musicTab === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => {
                        setMusicTab(tab);
                        setMusicSearch('');
                      }}
                      className={`relative whitespace-nowrap pb-2 text-xs font-extrabold shrink-0 ${
                        active ? 'text-[#047857]' : 'text-slate-500'
                      }`}
                    >
                      {tab}
                      {active && (
                        <span className="absolute inset-x-0 bottom-0 h-[3px] rounded-full bg-[#059669]" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-2 divide-y divide-slate-100">
              {filteredMusic.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-500">
                  Tidak ada lagu yang cocok. Coba kata kunci lain atau Upload dari HP.
                </p>
              ) : (
                filteredMusic.map((trk) => {
                  const isSel = selectedMusic?.id === trk.id;
                  const isPlayingThis = previewingTrackId === trk.id;
                  const isLoadingThis = audioLoadingId === trk.id;
                  const hasErr = audioErrorId === trk.id;
                  const isBookmarked = bookmarkedMusicIds.includes(trk.id);
                  const isTrimOpen = trimEditorTrackId === trk.id;
                  return (
                    <div key={trk.id} className="py-2.5 space-y-2">
                      <div className="flex items-center justify-between gap-2.5">
                        {/* Cover Art + Play/Pause Button */}
                        <button
                          type="button"
                          onClick={() => handleTogglePreviewTrack(trk)}
                          aria-label={isPlayingThis ? `Jeda ${trk.title}` : `Putar ${trk.title}`}
                          className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white shadow-sm overflow-hidden"
                          style={{
                            background: `linear-gradient(135deg, ${trk.coverGradient[0]}, ${trk.coverGradient[1]})`,
                          }}
                        >
                          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black/35 backdrop-blur-xs">
                            {isPlayingThis && !isLoadingThis ? (
                              <Pause className="h-3.5 w-3.5 fill-white" />
                            ) : (
                              <Play className="h-3.5 w-3.5 fill-white ml-0.5" />
                            )}
                          </span>
                        </button>

                        {/* Track Info (tap to select) */}
                        <button
                          type="button"
                          onClick={() => handleSelectMusicTrack(trk)}
                          className="flex flex-1 flex-col text-left min-w-0"
                        >
                          <p
                            className={`truncate text-xs sm:text-sm font-extrabold ${
                              isSel ? 'text-[#047857]' : 'text-slate-900'
                            }`}
                          >
                            {trk.title}
                          </p>
                          <p className="truncate text-[11px] text-slate-500">
                            {trk.artist} · {trk.duration} · {trk.category}
                          </p>
                          {hasErr && (
                            <span className="text-[10px] font-semibold text-rose-500">
                              Gagal memutar — cek koneksi
                            </span>
                          )}
                        </button>

                        {/* Select Button */}
                        <button
                          type="button"
                          onClick={() => {
                            handleSelectMusicTrack(trk);
                            stopDrawerPreviewAudio();
                            setMusicDrawerOpen(false);
                          }}
                          className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold shrink-0 ${
                            isSel
                              ? 'bg-[#059669] text-white'
                              : 'bg-slate-100 text-slate-800 hover:bg-emerald-50 hover:text-[#047857]'
                          }`}
                        >
                          {isSel ? 'Dipilih' : 'Pakai'}
                        </button>

                        {/* Trim button */}
                        <button
                          type="button"
                          onClick={() => {
                            setTrimEditorTrackId((prev) => (prev === trk.id ? null : trk.id));
                            setSelectedMusic(trk);
                            setMusicTrimStart(0);
                            setMusicTrimEnd(Math.min(trk.durationSec, 30));
                          }}
                          aria-label={`Potong audio ${trk.title}`}
                          className={`p-1 shrink-0 ${
                            isTrimOpen ? 'text-[#059669]' : 'text-slate-400 hover:text-[#059669]'
                          }`}
                        >
                          <Scissors className="h-4 w-4" />
                        </button>

                        {/* Bookmark button */}
                        <button
                          type="button"
                          onClick={() =>
                            setBookmarkedMusicIds((prev) =>
                              prev.includes(trk.id) ? prev.filter((x) => x !== trk.id) : [...prev, trk.id]
                            )
                          }
                          aria-label="Simpan favorit"
                          className="p-1 text-slate-400 hover:text-[#059669] shrink-0"
                        >
                          <Bookmark
                            className={`h-4 w-4 ${isBookmarked ? 'fill-[#059669] text-[#059669]' : ''}`}
                          />
                        </button>
                      </div>

                      {/* Inline Trim Audio Panel */}
                      {isTrimOpen && (
                        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-2.5 space-y-2 text-[11px]">
                          <div className="flex items-center justify-between font-bold text-[#047857]">
                            <span>Potong bagian lagu ({musicTrimEnd - musicTrimStart} detik)</span>
                            <button
                              type="button"
                              onClick={() => handleTogglePreviewTrack(trk)}
                              className="rounded-full bg-[#059669] px-2 py-0.5 text-[10px] text-white"
                            >
                              {isPlayingThis ? 'Jeda' : 'Dengar'}
                            </button>
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <label className="space-y-0.5">
                              <div className="flex justify-between text-slate-600">
                                <span>Mulai</span>
                                <span className="font-bold">{musicTrimStart}d</span>
                              </div>
                              <input
                                type="range"
                                min={0}
                                max={Math.max(1, trk.durationSec - 5)}
                                value={musicTrimStart}
                                onChange={(e) => {
                                  const v = Number(e.target.value);
                                  setMusicTrimStart(v);
                                  if (v >= musicTrimEnd - 2) {
                                    setMusicTrimEnd(Math.min(trk.durationSec, v + 5));
                                  }
                                }}
                                className="w-full accent-[#059669]"
                              />
                            </label>
                            <label className="space-y-0.5">
                              <div className="flex justify-between text-slate-600">
                                <span>Selesai</span>
                                <span className="font-bold">{musicTrimEnd}d</span>
                              </div>
                              <input
                                type="range"
                                min={Math.min(trk.durationSec, musicTrimStart + 3)}
                                max={trk.durationSec}
                                value={musicTrimEnd}
                                onChange={(e) => setMusicTrimEnd(Number(e.target.value))}
                                className="w-full accent-[#059669]"
                              />
                            </label>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Bottom Controls: Suara Asli | Volume Musik */}
            <div className="border-t border-slate-100 bg-slate-50 px-4 py-3 space-y-2 shrink-0">
              <div className="grid grid-cols-2 gap-4 text-[11px] font-bold">
                <label className="space-y-1">
                  <div className="flex justify-between">
                    <span>Suara asli</span>
                    <span className="text-[#047857]">{originalVolume}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={originalVolume}
                    onChange={(e) => setOriginalVolume(Number(e.target.value))}
                    className="w-full accent-[#059669]"
                  />
                </label>
                <label className="space-y-1">
                  <div className="flex justify-between">
                    <span>Volume musik</span>
                    <span className="text-[#047857]">{selectedMusic ? musicVolume : 0}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    disabled={!selectedMusic}
                    value={selectedMusic ? musicVolume : 0}
                    onChange={(e) => setMusicVolume(Number(e.target.value))}
                    className="w-full accent-[#059669] disabled:opacity-40"
                  />
                </label>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Drafts Drawer ── */}
      {draftDrawerOpen && (
        <div className="fixed inset-0 z-[66] flex items-end justify-center bg-black/50">
          <div className="flex max-h-[70dvh] w-full max-w-lg flex-col rounded-t-3xl bg-white p-5 text-slate-900">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-black">Draf Tersimpan ({drafts.length})</h3>
              <button type="button" onClick={() => setDraftDrawerOpen(false)}>
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-2.5">
              {drafts.length === 0 ? (
                <p className="py-10 text-center text-xs text-slate-500">
                  Belum ada draf. Klik tombol &ldquo;Draf&rdquo; pada halaman Posting untuk menyimpan.
                </p>
              ) : (
                drafts.map((d) => (
                  <div
                    key={d.id}
                    className="flex items-center gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/50 p-3"
                  >
                    <div
                      className="h-14 w-11 shrink-0 rounded-xl"
                      style={{
                        background: `linear-gradient(155deg, ${d.gradient[0]}, ${d.gradient[1]}, ${d.gradient[2]})`,
                      }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-extrabold text-slate-900">{d.caption}</p>
                      <p className="text-[10px] text-slate-500">
                        {d.duration} · Disimpan {d.updatedAt}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRestoreDraft(d)}
                      className="rounded-full bg-[#059669] px-3 py-1.5 text-[11px] font-bold text-white"
                    >
                      Lanjut
                    </button>
                    <button
                      type="button"
                      onClick={() => setDrafts((prev) => prev.filter((x) => x.id !== d.id))}
                      className="text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Final 7 Blueprint Sheets ── */}
      <LocationPickerModal
        isOpen={locationModalOpen}
        selectedLocations={locationList}
        onClose={() => setLocationModalOpen(false)}
        onSave={setLocationList}
        onOpenToast={onOpenToast}
      />

      <PrivacyBottomSheet
        isOpen={privacySheetOpen}
        value={privacy}
        onClose={() => setPrivacySheetOpen(false)}
        onChange={setPrivacy}
      />

      <LinkEventSheet
        isOpen={linkSheetOpen}
        linkedValue={linkedEvent}
        onClose={() => setLinkSheetOpen(false)}
        onSelect={setLinkedEvent}
      />

      <MoreOptionsDrawer
        isOpen={moreDrawerOpen}
        options={moreOptions}
        onChange={(patch) => setMoreOptions((prev) => ({ ...prev, ...patch }))}
        onClose={() => setMoreDrawerOpen(false)}
        onOpenToast={onOpenToast}
      />
    </div>
  );
};
