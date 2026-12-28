import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Download,
  Film,
  Image as ImageIcon,
  Music2,
  Save,
  Sparkles,
} from 'lucide-react';
import {
  DEFAULT_PHOTO_ADJUSTMENTS,
  STUDIO_EFFECTS_PRESETS,
  type EffectPreset,
  type LicensedAudioTrack,
  type PhotoAdjustments,
  type StudioClip,
  type StudioTextOverlay,
} from '../../utils/creativeStudioLogic';
import { CreativeVideoStudio } from './CreativeVideoStudio';
import { CreativePhotoStudio } from './CreativePhotoStudio';
import { CreativeEffectsStudio } from './CreativeEffectsStudio';
import { CreativeMusicCenter } from './CreativeMusicCenter';
import { CreativeCameraStudio } from './CreativeCameraStudio';
import { CreativeExportPanel } from './CreativeExportPanel';
import { soundEngine } from '../../utils/soundEngine';

export type CreativeStudioMode = 'video' | 'photo' | 'effects' | 'music' | 'camera' | 'export';

interface CreativeStudioHubProps {
  initialMode?: CreativeStudioMode;
  onBack: () => void;
  onHandoffToPublish: (payload: {
    mediaUrl: string | null;
    caption: string;
    effectName: string;
    musicTitle: string;
  }) => void;
  onToast: (msg: string) => void;
}

const DRAFT_KEY = 'gw_creative_project_v1';

const DEFAULT_CLIPS: StudioClip[] = [
  {
    id: 'clip-intro',
    label: 'Intro Emerald',
    mediaType: 'template',
    sourceDurationSec: 6,
    trimStartSec: 0,
    trimEndSec: 6,
    speed: 1,
    volume: 90,
    muted: false,
    transition: 'fade',
    gradient: ['#064e3b', '#1d4ed8', '#07111f'],
  },
  {
    id: 'clip-main',
    label: 'Main Highlight',
    mediaType: 'template',
    sourceDurationSec: 8,
    trimStartSec: 0,
    trimEndSec: 8,
    speed: 1,
    volume: 85,
    muted: false,
    transition: 'zoom',
    gradient: ['#1e3a8a', '#0f766e', '#e11d48'],
  },
];

const TABS: { id: CreativeStudioMode; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'video', label: 'Video', icon: Film },
  { id: 'photo', label: 'Foto', icon: ImageIcon },
  { id: 'effects', label: 'Efek', icon: Sparkles },
  { id: 'music', label: 'Musik', icon: Music2 },
  { id: 'camera', label: 'Kamera', icon: Camera },
  { id: 'export', label: 'Export', icon: Download },
];

export const CreativeStudioHub: React.FC<CreativeStudioHubProps> = ({
  initialMode = 'video',
  onBack,
  onHandoffToPublish,
  onToast,
}) => {
  const [mode, setMode] = useState<CreativeStudioMode>(initialMode);
  const [clips, setClips] = useState<StudioClip[]>(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { clips?: StudioClip[] };
        if (Array.isArray(parsed.clips) && parsed.clips.length > 0) {
          // Strip stale blob URLs on reload
          return parsed.clips.map((c) => ({
            ...c,
            sourceUrl: c.sourceUrl?.startsWith('blob:') ? undefined : c.sourceUrl,
          }));
        }
      }
    } catch {
      // ignore corrupted draft
    }
    return DEFAULT_CLIPS;
  });

  const [selectedClipId, setSelectedClipId] = useState<string>(clips[0]?.id || 'clip-intro');
  const [historyPast, setHistoryPast] = useState<StudioClip[][]>([]);
  const [historyFuture, setHistoryFuture] = useState<StudioClip[][]>([]);
  const [textOverlays, setTextOverlays] = useState<StudioTextOverlay[]>([]);
  const [adjustments, setAdjustments] = useState<PhotoAdjustments>(DEFAULT_PHOTO_ADJUSTMENTS);
  const [activePreset, setActivePreset] = useState<EffectPreset>(STUDIO_EFFECTS_PRESETS[0]);
  const [effectIntensity, setEffectIntensity] = useState(85);
  const [selectedTrack, setSelectedTrack] = useState<LicensedAudioTrack | null>(null);
  const [musicVolume, setMusicVolume] = useState(80);
  const [originalVolume, setOriginalVolume] = useState(70);
  const [fadeInSec, setFadeInSec] = useState(1);
  const [fadeOutSec, setFadeOutSec] = useState(1.5);
  const [exportedUrl, setExportedUrl] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<string | null>(null);

  // Autosave project draft safely (no blob URLs)
  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const safeClips = clips.map((c) => ({
          ...c,
          sourceUrl: c.sourceUrl?.startsWith('blob:') ? undefined : c.sourceUrl,
        }));
        localStorage.setItem(
          DRAFT_KEY,
          JSON.stringify({
            clips: safeClips,
            textOverlays,
            adjustments,
            presetId: activePreset.id,
            effectIntensity,
            musicVolume,
            originalVolume,
            fadeInSec,
            fadeOutSec,
          })
        );
        setSavedAt(new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }));
      } catch {
        // quota exceeded ignored
      }
    }, 600);
    return () => window.clearTimeout(id);
  }, [clips, textOverlays, adjustments, activePreset, effectIntensity, musicVolume, originalVolume, fadeInSec, fadeOutSec]);

  const handleClipsChange = (next: StudioClip[], pushHistory = true) => {
    if (pushHistory) {
      setHistoryPast((p) => [...p.slice(-14), clips]);
      setHistoryFuture([]);
    }
    setClips(next);
  };

  const handleUndoClips = () => {
    if (historyPast.length === 0) return;
    const prev = historyPast[historyPast.length - 1];
    setHistoryFuture((f) => [clips, ...f.slice(0, 14)]);
    setHistoryPast((p) => p.slice(0, -1));
    setClips(prev);
  };

  const handleRedoClips = () => {
    if (historyFuture.length === 0) return;
    const next = historyFuture[0];
    setHistoryPast((p) => [...p.slice(-14), clips]);
    setHistoryFuture((f) => f.slice(1));
    setClips(next);
  };

  return (
    <div className="min-h-[100dvh] bg-[#07111f] text-white pb-24">
      {/* Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#07111f]/95 backdrop-blur-md">
        <div className="mx-auto max-w-3xl px-3 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onBack();
              }}
              aria-label="Kembali ke menu buat konten"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white hover:bg-white/10"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-display text-sm sm:text-base font-black tracking-wide bg-gradient-to-r from-emerald-400 via-white to-sky-400 bg-clip-text text-transparent">
                GENVAR CREATIVE STUDIO
              </h1>
              <p className="truncate text-[10px] text-emerald-300/90">
                com.aistudio.genvarworld.vqyphb
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {savedAt && (
              <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 text-[10px] font-bold text-emerald-200">
                <Save className="h-3 w-3" />
                Draft {savedAt}
              </span>
            )}
            <button
              type="button"
              onClick={() => setMode('export')}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-emerald-600 px-3 text-[11px] font-extrabold text-white hover:bg-emerald-500"
            >
              <Download className="h-3.5 w-3.5" />
              Export
            </button>
          </div>
        </div>

        {/* 6-Module Tab Strip */}
        <div className="mx-auto max-w-3xl px-2 pb-2">
          <div className="grid grid-cols-6 gap-1 rounded-2xl bg-black/35 p-1 border border-white/10">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setMode(tab.id);
                  }}
                  className={`flex min-h-[42px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[10px] font-bold transition ${
                    active
                      ? 'bg-gradient-to-b from-emerald-500 to-emerald-700 text-white shadow-[0_0_12px_rgba(16,185,129,0.35)]'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Active Studio Module Body */}
      <main className="mx-auto max-w-3xl px-3 pt-3">
        {mode === 'video' && (
          <CreativeVideoStudio
            clips={clips}
            selectedClipId={selectedClipId}
            onSelectClipId={setSelectedClipId}
            onChangeClips={handleClipsChange}
            textOverlays={textOverlays}
            onChangeTextOverlays={setTextOverlays}
            adjustments={adjustments}
            onChangeAdjustments={setAdjustments}
            activePreset={activePreset}
            effectIntensity={effectIntensity}
            selectedAudioTitle={selectedTrack?.title || null}
            canUndo={historyPast.length > 0}
            canRedo={historyFuture.length > 0}
            onUndo={handleUndoClips}
            onRedo={handleRedoClips}
            onToast={onToast}
          />
        )}

        {mode === 'photo' && (
          <CreativePhotoStudio
            adjustments={adjustments}
            onChangeAdjustments={setAdjustments}
            activePreset={activePreset}
            effectIntensity={effectIntensity}
            onExportReady={(url, label) => {
              setExportedUrl(url);
              onToast(`${label} siap diteruskan ke Publikasi.`);
            }}
            onToast={onToast}
          />
        )}

        {mode === 'effects' && (
          <CreativeEffectsStudio
            activePreset={activePreset}
            effectIntensity={effectIntensity}
            onSelectPreset={setActivePreset}
            onChangeIntensity={setEffectIntensity}
            onToast={onToast}
          />
        )}

        {mode === 'music' && (
          <CreativeMusicCenter
            selectedTrack={selectedTrack}
            onSelectTrack={setSelectedTrack}
            musicVolume={musicVolume}
            originalVolume={originalVolume}
            fadeInSec={fadeInSec}
            fadeOutSec={fadeOutSec}
            onChangeMix={(next) => {
              if (next.musicVolume !== undefined) setMusicVolume(next.musicVolume);
              if (next.originalVolume !== undefined) setOriginalVolume(next.originalVolume);
              if (next.fadeInSec !== undefined) setFadeInSec(next.fadeInSec);
              if (next.fadeOutSec !== undefined) setFadeOutSec(next.fadeOutSec);
            }}
            onToast={onToast}
          />
        )}

        {mode === 'camera' && (
          <CreativeCameraStudio
            onMediaCaptured={(item) => {
              const newClip: StudioClip = {
                id: `cam-${Date.now().toString(36)}`,
                label: item.label.slice(0, 18),
                sourceUrl: item.url,
                mediaType: item.type === 'photo' ? 'image' : 'video',
                sourceDurationSec: item.type === 'photo' ? 5 : 10,
                trimStartSec: 0,
                trimEndSec: item.type === 'photo' ? 5 : 10,
                speed: 1,
                volume: item.type === 'photo' ? 0 : 90,
                muted: item.type === 'photo',
                transition: 'fade',
                gradient: ['#064e3b', '#1d4ed8', '#07111f'],
              };
              handleClipsChange([...clips, newClip], true);
              setSelectedClipId(newClip.id);
              setExportedUrl(item.url);
            }}
            onToast={onToast}
          />
        )}

        {mode === 'export' && (
          <CreativeExportPanel
            clips={clips}
            textOverlays={textOverlays}
            adjustments={adjustments}
            activePreset={activePreset}
            effectIntensity={effectIntensity}
            selectedAudioTitle={selectedTrack?.title || null}
            exportedMediaUrl={exportedUrl}
            onExportedUrl={(url) => setExportedUrl(url)}
            onHandoffToPublish={onHandoffToPublish}
            onToast={onToast}
          />
        )}
      </main>
    </div>
  );
};
