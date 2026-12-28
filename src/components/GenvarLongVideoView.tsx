import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Bookmark,
  Clapperboard,
  Database,
  Download,
  Lock,
  MoreVertical,
  Play,
  Search,
  ShieldCheck,
  Upload,
  X,
  Zap,
} from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';
import type { FeedPost } from '../types';
import {
  ADMIN_25_MENUS,
  ADMIN_8_ROLES,
  CREATOR_16_MENUS,
  IMPLEMENTATION_12_STAGES,
  INITIAL_LONG_VIDEOS,
  LongVideoItem,
  SHORTS_SHELF_ITEMS,
  VIDEO_29_CATEGORIES,
  VIDEO_31_DB_TABLES,
  VideoComment,
  filterLongVideos,
} from '../data/genvarVideoData';
import { GenvarVideoWatchModal } from './GenvarVideoWatchModal';

interface GenvarLongVideoViewProps {
  userPosts?: FeedPost[];
  onOpenSearch: () => void;
  onOpenToast: (msg: string) => void;
}

const STORAGE = {
  videos: 'gw_video_catalog_v1',
  saved: 'gw_video_saved_v1',
  subs: 'gw_video_subs_v1',
  offline: 'gw_video_offline_v1',
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, val: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore quota errors
  }
}

/**
 * GENVAR VIDEO — World Class Long-Form Video Platform (30 Bagian)
 * Integrated with userPosts, Shorts/Video Kilat, Watch Detail/Fullscreen,
 * Creator Studio (16 Menu), Upload, Kids Mode, and Admin (25 Menu / 31 DB Tables).
 */
export const GenvarLongVideoView: React.FC<GenvarLongVideoViewProps> = ({
  userPosts = [],
  onOpenSearch,
  onOpenToast,
}) => {
  const [videos, setVideos] = useState<LongVideoItem[]>(() =>
    readJson(STORAGE.videos, INITIAL_LONG_VIDEOS)
  );
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    readJson(STORAGE.saved, ['lv-sawer'])
  );
  const [subscriptions, setSubscriptions] = useState<string[]>(() =>
    readJson(STORAGE.subs, ['Jelajah Nusantara HD'])
  );
  const [offlineIds, setOfflineIds] = useState<string[]>(() =>
    readJson(STORAGE.offline, ['lv-tani'])
  );

  const [cat, setCat] = useState('Semua');
  const [localSearch, setLocalSearch] = useState('');
  const [kidsOnly, setKidsOnly] = useState(false);
  const [watchingVideo, setWatchingVideo] = useState<LongVideoItem | null>(null);

  // Studio & Admin modals
  const [showStudio, setShowStudio] = useState(false);
  const [studioMenu, setStudioMenu] = useState(CREATOR_16_MENUS[2]); // default Upload Video
  const [showAdmin, setShowAdmin] = useState(false);
  const [adminTab, setAdminTab] = useState<'menus' | 'tables' | 'stages'>('menus');

  // Upload form inside Creator Studio
  const [upTitle, setUpTitle] = useState('');
  const [upDesc, setUpDesc] = useState('');
  const [upCat, setUpCat] = useState('Perjalanan');
  const [upVisibility, setUpVisibility] = useState<'Publik' | 'Tidak publik' | 'Privat' | 'Terjadwal'>('Publik');
  const [upFileUrl, setUpFileUrl] = useState<string | undefined>(undefined);
  const [upFileName, setUpFileName] = useState('');
  const [upProgress, setUpProgress] = useState(0);

  useEffect(() => writeJson(STORAGE.videos, videos), [videos]);
  useEffect(() => writeJson(STORAGE.saved, savedIds), [savedIds]);
  useEffect(() => writeJson(STORAGE.subs, subscriptions), [subscriptions]);
  useEffect(() => writeJson(STORAGE.offline, offlineIds), [offlineIds]);

  const postedLongVideos = useMemo<LongVideoItem[]>(
    () =>
      userPosts
        .filter(
          (p) =>
            p.tab === 'video-panjang' ||
            p.format === 'video-panjang' ||
            Boolean(p.mediaUrl && (p.mediaUrl.startsWith('data:video/') || p.mediaUrl.startsWith('blob:')))
        )
        .map((p) => ({
          id: `post-${p.id}`,
          title: p.caption,
          cat: p.category || 'Komunitas',
          country: 'ID',
          flag: '🇮🇩',
          language: 'Bahasa Indonesia',
          channel: p.author,
          channelHandle: `@${p.author.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
          subscribers: 'Kreator GENVAR',
          viewsLabel: `${p.likes.toLocaleString('id-ID')} suka`,
          publishedAt: 'Baru diposting',
          durationSec: 180,
          durationLabel: '3:00',
          qualities: ['Auto', 'Asli'],
          subtitles: ['Bahasa Indonesia'],
          hashtags: ['#GENVARWORD', '#PostinganPengguna'],
          description: p.caption,
          grad: [p.gradient[0], p.gradient[1]],
          isKidsSafe: true,
          mediaUrl: p.mediaUrl,
          mediaType: p.mediaUrl?.startsWith('data:video/') || p.mediaUrl?.startsWith('blob:') ? 'video' : 'image',
          chapters: [{ time: '0:00', seconds: 0, title: 'Awal Video' }],
          comments: [],
          likes: p.likes,
          sourceNote: 'Terhubung langsung dari postingan pengguna GENVAR WORD.',
        })),
    [userPosts]
  );

  const visibleVideos = useMemo(
    () => filterLongVideos(videos, { category: cat, query: localSearch, kidsOnly }),
    [videos, cat, localSearch, kidsOnly]
  );

  const offlineVideos = useMemo(
    () => videos.filter((v) => offlineIds.includes(v.id)),
    [videos, offlineIds]
  );

  const handleToggleSub = (channel: string) => {
    soundEngine.playClick();
    setSubscriptions((prev) => {
      const exists = prev.includes(channel);
      onOpenToast(exists ? `Berhenti subscribe ${channel}.` : `SUBSCRIBED ke ${channel}!`);
      return exists ? prev.filter((c) => c !== channel) : [...prev, channel];
    });
  };

  const handleToggleSave = (videoId: string) => {
    soundEngine.playClick();
    setSavedIds((prev) => {
      const exists = prev.includes(videoId);
      onOpenToast(exists ? 'Dihapus dari Watch Later.' : 'Disimpan ke Watch Later / Playlist.');
      return exists ? prev.filter((id) => id !== videoId) : [...prev, videoId];
    });
  };

  const handleAddComment = (videoId: string, comment: VideoComment) => {
    setVideos((prev) =>
      prev.map((v) => (v.id === videoId ? { ...v, comments: [comment, ...v.comments] } : v))
    );
    setWatchingVideo((cur) =>
      cur && cur.id === videoId ? { ...cur, comments: [comment, ...cur.comments] } : cur
    );
  };

  const handleLikeVideo = (videoId: string) => {
    setVideos((prev) => prev.map((v) => (v.id === videoId ? { ...v, likes: v.likes + 1 } : v)));
  };

  const handlePickDeviceFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUpFileName(file.name);
    setUpFileUrl(URL.createObjectURL(file));
    setUpProgress(100);
    onOpenToast(`File "${file.name}" siap dipublikasikan (encoding server: Belum Terhubung).`);
  };

  const handlePublishUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!upTitle.trim()) {
      onOpenToast('Judul video wajib diisi.');
      return;
    }
    soundEngine.playCoinChime();
    const created: LongVideoItem = {
      id: `lv-up-${Date.now()}`,
      title: upTitle.trim(),
      cat: upCat,
      country: 'ID',
      flag: '🇮🇩',
      language: 'Bahasa Indonesia',
      channel: 'Channel Anda',
      channelHandle: '@channelanda',
      subscribers: 'Kreator GENVAR',
      viewsLabel: '0 x ditonton',
      publishedAt: upVisibility === 'Terjadwal' ? 'Terjadwal Premiere' : 'Baru saja',
      durationSec: 180,
      durationLabel: '3:00',
      qualities: ['Asli Perangkat'],
      subtitles: ['Bahasa Indonesia'],
      hashtags: [`#${upCat.replace(/\s+/g, '')}`, '#GENVARVIDEO'],
      description: upDesc.trim() || upTitle.trim(),
      grad: ['#047857', '#0f172a'],
      isKidsSafe: true,
      isPremiere: upVisibility === 'Terjadwal',
      mediaUrl: upFileUrl,
      mediaType: upFileUrl ? 'video' : undefined,
      chapters: [{ time: '0:00', seconds: 0, title: 'Pembukaan' }],
      comments: [],
      likes: 0,
      visibility: upVisibility,
      sourceNote: upFileName
        ? `Sumber file lokal: ${upFileName} (transcoding multi-resolusi server belum terhubung).`
        : 'Draft video kreator lokal (tanpa file video terunggah).',
    };
    setVideos((prev) => [created, ...prev]);
    setUpTitle('');
    setUpDesc('');
    setUpFileName('');
    setUpFileUrl(undefined);
    setUpProgress(0);
    setShowStudio(false);
    onOpenToast(`Video "${created.title}" berhasil ditambahkan (${upVisibility}).`);
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 pb-28">
      <div className="mx-auto max-w-6xl px-3 sm:px-6 pt-3 space-y-4">
        {/* HEADER (Matches Layar 1 Referensi) */}
        <header className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 font-display text-xs font-black text-white shadow">
              GN
            </span>
            <span className="font-display text-base font-black tracking-tight text-slate-950">
              GENVAR <span className="text-emerald-700">VIDEO</span>
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setKidsOnly((k) => !k);
                onOpenToast(kidsOnly ? 'Mode Kids Video dimatikan.' : 'Mode Kids Video aktif.');
              }}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold border ${
                kidsOnly ? 'bg-amber-400 text-slate-950 border-amber-300' : 'bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              <Lock className="h-3 w-3" /> Kids
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setShowStudio(true);
              }}
              className="inline-flex items-center gap-1 rounded-full bg-emerald-700 px-3 py-1 text-[10px] font-extrabold text-white hover:bg-emerald-600"
            >
              <Clapperboard className="h-3.5 w-3.5" /> Studio
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setShowAdmin(true);
              }}
              className="inline-flex items-center gap-1 rounded-full bg-slate-100 border border-slate-200 px-2.5 py-1 text-[10px] font-bold text-slate-700 hover:bg-emerald-50"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" /> Admin
            </button>
            <button
              type="button"
              onClick={() => onOpenToast(`Notifikasi aktif · ${subscriptions.length} channel diikuti.`)}
              aria-label="Notifikasi video"
              className="relative flex h-8 w-8 items-center justify-center rounded-full hover:bg-slate-100"
            >
              <Bell className="h-4 w-4 text-slate-800" />
              <span className="absolute right-0 top-0 rounded-full bg-rose-600 px-1 text-[8px] font-extrabold text-white">
                {postedLongVideos.length + videos.length}
              </span>
            </button>
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Pencarian global"
              className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-slate-100"
            >
              <Search className="h-4 w-4 text-slate-800" />
            </button>
          </div>
        </header>

        {/* Local Search Bar */}
        <div className="relative">
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Cari judul, kreator, hashtag, atau topik video panjang..."
            className="w-full rounded-full border border-slate-200 bg-slate-50 pl-9 pr-8 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
          />
          {localSearch && (
            <button
              type="button"
              onClick={() => setLocalSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* 29 Scrollable Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto gw-no-scrollbar pb-1">
          {VIDEO_29_CATEGORIES.map((c) => {
            const active = cat === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setCat(c);
                }}
                className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  active
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-emerald-50'
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>

        {/* User Posted Long Videos (Synced immediately!) */}
        {postedLongVideos.length > 0 && (
          <section className="space-y-2 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-3">
            <h3 className="font-display text-xs sm:text-sm font-extrabold text-emerald-900">
              Video Panjang Terbaru dari Pengguna ({postedLongVideos.length})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {postedLongVideos.map((pv) => (
                <button
                  key={pv.id}
                  type="button"
                  onClick={() => setWatchingVideo(pv)}
                  className="text-left space-y-1.5"
                >
                  <div
                    className="relative aspect-video w-full rounded-xl flex items-center justify-center overflow-hidden"
                    style={{ background: `linear-gradient(135deg, ${pv.grad[0]}, ${pv.grad[1]})` }}
                  >
                    {pv.mediaUrl && pv.mediaType === 'image' ? (
                      <img src={pv.mediaUrl} alt={pv.title} className="h-full w-full object-cover" />
                    ) : (
                      <Play className="h-9 w-9 text-white fill-white/85 drop-shadow" />
                    )}
                    <span className="absolute left-2 top-2 rounded bg-emerald-600 px-1.5 py-0.5 text-[9px] font-extrabold text-white">
                      Postingan Baru
                    </span>
                  </div>
                  <p className="line-clamp-2 text-xs font-extrabold text-slate-950">{pv.title}</p>
                  <p className="text-[10px] text-slate-500">{pv.channel} · {pv.cat}</p>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Shorts / Video Kilat */}
        <section className="space-y-2.5">
          <div className="flex items-center gap-1.5">
            <Zap className="h-4 w-4 text-emerald-600 fill-emerald-600" />
            <h3 className="font-display text-sm font-extrabold text-slate-950">
              Shorts / Video Kilat
            </h3>
          </div>
          <div className="flex gap-2.5 overflow-x-auto gw-no-scrollbar pb-1">
            {SHORTS_SHELF_ITEMS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() =>
                  setWatchingVideo({
                    ...videos[0],
                    id: s.id,
                    title: s.title,
                    viewsLabel: s.views,
                    durationSec: 60,
                    durationLabel: '1:00',
                    grad: s.grad,
                    cat: s.cat,
                  })
                }
                className="relative h-52 w-32 shrink-0 rounded-2xl p-2.5 flex flex-col justify-end text-left overflow-hidden"
                style={{ background: `linear-gradient(160deg, ${s.grad[0]}, ${s.grad[1]})` }}
              >
                <p className="text-[11px] font-extrabold text-white leading-snug line-clamp-2 drop-shadow">
                  {s.title}
                </p>
                <p className="text-[9px] text-white/75 mt-0.5">{s.views}</p>
              </button>
            ))}
          </div>
        </section>

        {/* Widescreen 16:9 Grid (2 columns like Layar 1) */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleVideos.map((v) => (
            <article key={v.id} className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setWatchingVideo(v);
                }}
                className="relative aspect-video w-full rounded-2xl flex items-center justify-center overflow-hidden shadow-xs"
                style={{ background: `linear-gradient(135deg, ${v.grad[0]}, ${v.grad[1]})` }}
              >
                {v.mediaUrl && v.mediaType === 'image' ? (
                  <img src={v.mediaUrl} alt={v.title} className="h-full w-full object-cover" />
                ) : (
                  <Play className="h-10 w-10 text-white fill-white/80 drop-shadow-lg" />
                )}
                {v.isPremiere && (
                  <span className="absolute left-2 top-2 rounded-full bg-rose-600 px-2 py-0.5 text-[9px] font-extrabold text-white">
                    PREMIERE
                  </span>
                )}
                <span className="absolute right-2 bottom-2 rounded bg-black/80 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {v.durationLabel}
                </span>
              </button>
              <div className="flex items-start justify-between gap-2 px-0.5">
                <button
                  type="button"
                  onClick={() => setWatchingVideo(v)}
                  className="min-w-0 text-left flex-1"
                >
                  <p className="line-clamp-2 text-sm font-bold text-slate-950 leading-snug">{v.title}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {v.flag} {v.channel} · {v.viewsLabel} · {v.publishedAt}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleSave(v.id)}
                  aria-label="Simpan video"
                  className={`p-1 rounded-full ${savedIds.includes(v.id) ? 'text-emerald-700' : 'text-slate-400 hover:text-emerald-700'}`}
                >
                  {savedIds.includes(v.id) ? (
                    <Bookmark className="h-4 w-4 fill-current" />
                  ) : (
                    <MoreVertical className="h-4 w-4" />
                  )}
                </button>
              </div>
            </article>
          ))}
        </section>

        {/* GENVAR Offline Shelf */}
        <section className="rounded-3xl bg-slate-50 border border-slate-200 p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Download className="h-4 w-4 text-emerald-700" />
            <div>
              <h3 className="font-display text-xs sm:text-sm font-extrabold text-slate-950">
                Download &amp; tonton offline dengan GENVAR Offline ({offlineVideos.length})
              </h3>
              <p className="text-[10px] text-slate-500">
                Daftar putar offline lokal (sinkronisasi file besar membutuhkan storage server)
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {offlineVideos.map((ov) => (
              <button
                key={ov.id}
                type="button"
                onClick={() => {
                  setOfflineIds((prev) => (prev.includes(ov.id) ? prev : [...prev, ov.id]));
                  setWatchingVideo(ov);
                }}
                className="flex gap-2.5 text-left items-center"
              >
                <div
                  className="relative h-16 w-28 shrink-0 rounded-xl flex items-center justify-center"
                  style={{ background: `linear-gradient(135deg, ${ov.grad[0]}, ${ov.grad[1]})` }}
                >
                  <Play className="h-6 w-6 text-white/90 fill-white/75" />
                  <span className="absolute right-1.5 bottom-1 rounded bg-black/80 px-1 py-0.5 text-[8px] font-bold text-white">
                    {ov.durationLabel}
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="line-clamp-2 text-xs font-bold text-slate-900">{ov.title}</p>
                  <p className="text-[10px] text-slate-500">{ov.channel}</p>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* ================= WATCH DETAIL & FULLSCREEN PLAYER ================= */}
      {watchingVideo && (
        <GenvarVideoWatchModal
          video={watchingVideo}
          recommended={videos.filter((v) => v.id !== watchingVideo.id).slice(0, 4)}
          isSubscribed={subscriptions.includes(watchingVideo.channel)}
          isSaved={savedIds.includes(watchingVideo.id)}
          onToggleSubscribe={handleToggleSub}
          onToggleSave={handleToggleSave}
          onAddComment={handleAddComment}
          onReplyComment={(videoId, commentId, reply) => {
            setVideos((prev) =>
              prev.map((v) =>
                v.id === videoId
                  ? {
                      ...v,
                      comments: v.comments.map((cm) =>
                        cm.id === commentId ? { ...cm, replies: [...cm.replies, reply] } : cm
                      ),
                    }
                  : v
              )
            );
            setWatchingVideo((cur) =>
              cur && cur.id === videoId
                ? {
                    ...cur,
                    comments: cur.comments.map((cm) =>
                      cm.id === commentId ? { ...cm, replies: [...cm.replies, reply] } : cm
                    ),
                  }
                : cur
            );
          }}
          onLikeVideo={handleLikeVideo}
          onSelectVideo={(next) => setWatchingVideo(next)}
          onClose={() => setWatchingVideo(null)}
          onOpenToast={onOpenToast}
        />
      )}

      {/* ================= CREATOR STUDIO (16 MENU) ================= */}
      {showStudio && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/65 p-3" role="dialog" aria-modal="true">
          <div className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-3xl bg-white overflow-hidden shadow-2xl">
            <header className="bg-gradient-to-r from-emerald-900 to-emerald-700 text-white px-4 py-3 flex items-center justify-between">
              <div>
                <h3 className="font-display text-sm sm:text-base font-extrabold">GENVAR Creator Studio (16 Menu)</h3>
                <p className="text-[10px] text-emerald-100">Upload Video, Analytics, Playlist, Monetisasi &amp; Hak Cipta</p>
              </div>
              <button type="button" onClick={() => setShowStudio(false)}><X className="h-5 w-5" /></button>
            </header>
            <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-3">
              <nav className="border-b md:border-b-0 md:border-r border-slate-200 bg-slate-50 p-2.5 flex md:flex-col gap-1 overflow-x-auto">
                {CREATOR_16_MENUS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setStudioMenu(m)}
                    className={`shrink-0 rounded-xl px-3 py-1.5 text-left text-xs font-bold transition ${
                      studioMenu === m ? 'bg-emerald-700 text-white' : 'text-slate-700 hover:bg-emerald-50'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </nav>
              <div className="md:col-span-2 p-4 space-y-4 text-xs">
                <h4 className="text-sm font-extrabold text-emerald-900">{studioMenu}</h4>
                {studioMenu.includes('Upload') ? (
                  <form onSubmit={handlePublishUpload} className="space-y-3">
                    <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 p-5 text-center cursor-pointer hover:bg-emerald-50">
                      <Upload className="h-6 w-6 text-emerald-700 mb-1" />
                      <span className="font-bold text-emerald-900">
                        {upFileName || 'Pilih File Video dari Perangkat (MP4 / WebM / MOV)'}
                      </span>
                      <span className="text-[10px] text-slate-500 mt-0.5">
                        Encoding multi-resolusi server: Belum Terhubung
                      </span>
                      <input type="file" accept="video/*" onChange={handlePickDeviceFile} className="hidden" />
                    </label>
                    {upProgress > 0 && (
                      <div className="h-2 w-full rounded-full bg-emerald-100 overflow-hidden">
                        <div className="h-full bg-emerald-600" style={{ width: `${upProgress}%` }} />
                      </div>
                    )}
                    <input value={upTitle} onChange={(e) => setUpTitle(e.target.value)} placeholder="Judul video panjang..." className="w-full rounded-xl border border-slate-200 px-3 py-2" />
                    <textarea rows={3} value={upDesc} onChange={(e) => setUpDesc(e.target.value)} placeholder="Deskripsi lengkap & timestamp (contoh 0:00 Pembukaan)..." className="w-full rounded-xl border border-slate-200 px-3 py-2" />
                    <div className="grid grid-cols-2 gap-2">
                      <select value={upCat} onChange={(e) => setUpCat(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2">
                        {VIDEO_29_CATEGORIES.filter((c) => c !== 'Semua').map((c) => <option key={c}>{c}</option>)}
                      </select>
                      <select value={upVisibility} onChange={(e) => setUpVisibility(e.target.value as 'Publik' | 'Tidak publik' | 'Privat' | 'Terjadwal')} className="rounded-xl border border-slate-200 px-3 py-2">
                        <option>Publik</option>
                        <option>Tidak publik</option>
                        <option>Privat</option>
                        <option>Terjadwal</option>
                      </select>
                    </div>
                    <button type="submit" className="w-full rounded-full bg-emerald-700 py-2.5 font-extrabold text-white hover:bg-emerald-600">
                      Publikasikan Video ke Beranda
                    </button>
                  </form>
                ) : studioMenu.includes('Monetisasi') ? (
                  <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 space-y-2">
                    <p className="font-extrabold text-amber-900">Saldo Tervalidasi: Rp 0 (Belum Terhubung)</p>
                    <p className="text-amber-800 leading-relaxed">
                      Gateway pembayaran dan program bagi hasil belum terhubung. Sesuai standar transparansi GENVAR WORD, tidak ada saldo palsu atau transaksi fiktif yang ditampilkan.
                    </p>
                  </div>
                ) : studioMenu.includes('Analytics') ? (
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3">
                      <p className="text-[10px] text-emerald-700 font-bold">Total Video Katalog</p>
                      <p className="text-xl font-black text-emerald-950">{videos.length}</p>
                    </div>
                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                      <p className="text-[10px] text-slate-500 font-bold">Channel Diikuti</p>
                      <p className="text-xl font-black text-slate-900">{subscriptions.length}</p>
                    </div>
                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                      <p className="text-[10px] text-slate-500 font-bold">Disimpan (Watch Later)</p>
                      <p className="text-xl font-black text-slate-900">{savedIds.length}</p>
                    </div>
                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                      <p className="text-[10px] text-slate-500 font-bold">Postingan Pengguna</p>
                      <p className="text-xl font-black text-slate-900">{postedLongVideos.length}</p>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-slate-700">
                    <p>
                      Menu <strong>{studioMenu}</strong> siap digunakan dengan data lokal browser Anda. Integrasi backend server eksternal (encoding, object storage, pembayaran) berstatus <strong>Belum Terhubung</strong>.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= ADMIN CONTROL CENTER (25 MENU, 8 ROLES, 31 DB, 12 STAGES) ================= */}
      {showAdmin && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/65 p-3" role="dialog" aria-modal="true">
          <div className="w-full max-w-4xl max-h-[88vh] flex flex-col rounded-3xl bg-white overflow-hidden shadow-2xl">
            <header className="bg-emerald-900 text-white px-4 py-3 flex items-center justify-between">
              <div>
                <h3 className="font-display text-sm font-extrabold">Admin Control Center · GENVAR VIDEO</h3>
                <p className="text-[10px] text-emerald-100">25 Menu · 8 Peran RBAC · 31 Tabel DB · Laporan 12 Tahap</p>
              </div>
              <button type="button" onClick={() => setShowAdmin(false)}><X className="h-5 w-5" /></button>
            </header>
            <div className="flex gap-1.5 border-b border-slate-200 px-4 py-2 bg-slate-50">
              {[
                { id: 'menus' as const, label: '25 Menu & 8 Peran' },
                { id: 'tables' as const, label: '31 Tabel Database' },
                { id: 'stages' as const, label: '12 Tahap & Laporan' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setAdminTab(t.id)}
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    adminTab === t.id ? 'bg-emerald-700 text-white' : 'bg-white border border-slate-200 text-slate-700'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
              {adminTab === 'menus' && (
                <>
                  <div className="flex flex-wrap gap-1.5">
                    {ADMIN_8_ROLES.map((r) => (
                      <span key={r} className="rounded-full bg-emerald-100 text-emerald-900 px-2.5 py-0.5 text-[10px] font-bold">
                        {r}
                      </span>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                    {ADMIN_25_MENUS.map((m) => (
                      <div key={m} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-bold text-slate-800">
                        {m}
                      </div>
                    ))}
                  </div>
                </>
              )}
              {adminTab === 'tables' && (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                  {VIDEO_31_DB_TABLES.map((tb, idx) => (
                    <div key={tb} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 flex items-center gap-1.5">
                      <Database className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
                      <span className="truncate font-semibold text-slate-800">{idx + 1}. {tb}</span>
                    </div>
                  ))}
                </div>
              )}
              {adminTab === 'stages' && (
                <div className="space-y-1.5">
                  {IMPLEMENTATION_12_STAGES.map((st) => (
                    <div key={st.stage} className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                      <span className="font-bold text-slate-900">Tahap {st.stage}: {st.title}</span>
                      <span className="shrink-0 rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[10px] font-bold">
                        {st.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
