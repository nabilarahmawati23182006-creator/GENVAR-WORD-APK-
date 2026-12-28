import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Check,
  Clapperboard,
  Crown,
  Film,
  Home,
  Play,
  Radio,
  Search,
  Settings,
  Star,
  Ticket,
  Tv,
  X,
} from 'lucide-react';
import {
  GJTV_CHANNELS,
  GJTV_ORIGINALS,
  HERO_MATCH,
  type GjtvBottomNavKey,
  type GjtvChannel,
  type GjtvOriginalItem,
  type GjtvPortalTab,
} from '../data/gjtvData';
import {
  GjtvGlobalControlCenter,
  type McrBroadcastState,
} from './GjtvGlobalControlCenter';
import { soundEngine } from '../utils/soundEngine';

const WATCHLIST_KEY = 'gw_gjtv_watchlist_v1';

interface GenvarTvModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PORTAL_TABS: GjtvPortalTab[] = [
  'Home',
  'Sports',
  'Originals',
  'Movies',
  'Kids',
  'Series',
  'Lainnya',
];

function loadWatchlist(): string[] {
  try {
    const raw = localStorage.getItem(WATCHLIST_KEY);
    if (!raw) return ['orig-badguys2', 'sctv'];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return ['orig-badguys2', 'sctv'];
  }
}

export const GenvarTvModal: React.FC<GenvarTvModalProps> = ({ isOpen, onClose }) => {
  const [portalTab, setPortalTab] = useState<GjtvPortalTab>('Home');
  const [bottomNav, setBottomNav] = useState<GjtvBottomNavKey>('beranda');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQ, setSearchQ] = useState('');
  const [regionFilter, setRegionFilter] = useState<'Semua' | 'Nasional' | 'Daerah' | 'Dunia'>('Semua');
  const [watchlist, setWatchlist] = useState<string[]>(() => loadWatchlist());
  const [subscribeOpen, setSubscribeOpen] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);

  // Active live player state
  const [activePlayer, setActivePlayer] = useState<
    | { kind: 'channel'; data: GjtvChannel }
    | { kind: 'original'; data: GjtvOriginalItem }
    | { kind: 'hero' }
    | null
  >(null);

  // Global Control Center (32 Modules) & Live MCR State
  const [controlCenterOpen, setControlCenterOpen] = useState(false);
  const [mcrState, setMcrState] = useState<McrBroadcastState>({
    runningText:
      'GJTV HD LIVE — Global Jaya Television • BRI Super League: Persib 2 - 1 Bhayangkara Lampung FC • 25+ TV Nasional & 6 Benua Terhubung!',
    emergencySlate: false,
    commercialBreak: false,
    activeCam: 1,
    isRecording: false,
    audioLevel: 84,
    failoverActive: false,
  });

  const toggleWatchlist = (id: string) => {
    soundEngine.playClick();
    setWatchlist((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(WATCHLIST_KEY, JSON.stringify(next));
      } catch {
        // ignore quota
      }
      return next;
    });
  };

  const normalizedQ = searchQ.trim().toLowerCase();

  const filteredChannels = useMemo(() => {
    return GJTV_CHANNELS.filter((ch) => {
      if (regionFilter === 'Nasional' && ch.region !== 'Nasional') return false;
      if (regionFilter === 'Daerah' && ch.region !== 'Daerah') return false;
      if (regionFilter === 'Dunia' && !ch.category.includes('dunia')) return false;
      if (portalTab === 'Sports' && !ch.category.includes('sports')) return false;
      if (portalTab === 'Kids' && !ch.category.includes('kids')) return false;
      if (normalizedQ) {
        return (
          ch.name.toLowerCase().includes(normalizedQ) ||
          ch.show.toLowerCase().includes(normalizedQ) ||
          ch.country.toLowerCase().includes(normalizedQ)
        );
      }
      return true;
    });
  }, [portalTab, regionFilter, normalizedQ]);

  const filteredOriginals = useMemo(() => {
    return GJTV_ORIGINALS.filter((o) => {
      if (bottomNav === 'rental' && !o.rentalPrice) return false;
      if (portalTab === 'Originals' && o.tag !== 'ORIGINALS') return false;
      if (portalTab === 'Movies' && o.tag !== 'MOVIES' && o.tag !== 'RENTAL') return false;
      if (portalTab === 'Kids' && o.tag !== 'KIDS') return false;
      if (portalTab === 'Series' && o.tag !== 'SERIES' && o.tag !== 'ORIGINALS') return false;
      if (normalizedQ) {
        return (
          o.title.toLowerCase().includes(normalizedQ) ||
          o.genre.toLowerCase().includes(normalizedQ)
        );
      }
      return true;
    });
  }, [bottomNav, portalTab, normalizedQ]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex flex-col bg-white text-slate-900 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="GJTV HD Global Jaya Television"
    >
      {/* ── Top Clean Header (Referensi 1 — White & Emerald) ── */}
      <header className="shrink-0 border-b border-slate-100 bg-white shadow-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:px-4">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onClose}
              aria-label="Kembali dari GJTV HD"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full hover:bg-slate-100"
            >
              <ArrowLeft className="h-5 w-5 text-slate-800" />
            </button>
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#047857] to-[#10b981] text-white shadow-xs">
                <Tv className="h-4 w-4" />
              </span>
              <span className="truncate text-base sm:text-lg font-black tracking-tight text-slate-900">
                GJTV<span className="text-[#059669]">.HD</span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setSubscribeOpen(true);
              }}
              className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#047857] via-[#059669] to-[#10b981] px-3.5 py-1.5 text-[11px] font-black tracking-wide text-white shadow-sm hover:brightness-110"
            >
              <Crown className="h-3.5 w-3.5 text-amber-200" />
              <span>{isSubscribed ? 'VIP AKTIF' : 'LANGGANAN'}</span>
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Cari saluran atau acara"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-[#047857]"
            >
              <Search className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Optional expandable search bar */}
        {searchOpen && (
          <div className="mx-auto max-w-6xl px-4 pb-2.5">
            <div className="flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder="Cari SCTV, Indosiar, Bad Guys 2, BBC World..."
                className="flex-1 bg-transparent text-xs sm:text-sm focus:outline-none"
                autoFocus
              />
              {searchQ && (
                <button type="button" onClick={() => setSearchQ('')} className="text-slate-400">
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Horizontal Portal Category Tabs: Home | Sports | Originals | Movies | Kids | Series | Lainnya */}
        <nav className="mx-auto flex max-w-6xl items-center gap-5 overflow-x-auto px-4 scrollbar-hide">
          {PORTAL_TABS.map((tab) => {
            const active = portalTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setPortalTab(tab);
                  setBottomNav('beranda');
                }}
                className={`relative shrink-0 pb-2.5 pt-1 text-xs sm:text-sm transition ${
                  active ? 'font-extrabold text-[#047857]' : 'font-semibold text-slate-500 hover:text-slate-800'
                }`}
              >
                {tab}
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-[3px] rounded-full bg-[#059669]" />
                )}
              </button>
            );
          })}
        </nav>
      </header>

      {/* ── Scrollable Portal Body ── */}
      <div className="flex-1 overflow-y-auto pb-24 bg-slate-50/70">
        <div className="mx-auto max-w-6xl px-3 sm:px-5 py-4 space-y-6">
          {/* Live MCR Ticker Ribbon */}
          <div className="flex items-center gap-2 overflow-hidden rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-[#047857]">
            <span className="inline-flex shrink-0 items-center gap-1 rounded bg-[#059669] px-1.5 py-0.5 text-[9px] font-black text-white">
              <Radio className="h-2.5 w-2.5 animate-pulse" /> LIVE
            </span>
            <p className="truncate">{mcrState.runningText}</p>
          </div>

          {/* ── REFERENSI 1: HERO BANNER (BRI Super League) ── */}
          {bottomNav === 'beranda' && portalTab === 'Home' && !normalizedQ && (
            <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#022c22] via-[#047857] to-[#10b981] p-5 sm:p-8 text-white shadow-xl">
              <div className="relative z-10 max-w-2xl space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-white/20 px-3 py-1 text-[10px] font-black tracking-wider">
                    {HERO_MATCH.league}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-black/35 px-2.5 py-1 text-[10px] font-bold">
                    <Radio className="h-3 w-3 text-emerald-300 animate-pulse" /> {HERO_MATCH.viewers}
                  </span>
                </div>

                <h1 className="text-xl sm:text-3xl font-black leading-tight tracking-tight">
                  {HERO_MATCH.title}
                </h1>

                <div className="flex flex-wrap items-center gap-3 text-xs text-emerald-100">
                  <span className="rounded-lg bg-black/40 px-2.5 py-1 font-black text-white tabular-nums">
                    {HERO_MATCH.scoreLeft} – {HERO_MATCH.scoreRight} ({HERO_MATCH.minute})
                  </span>
                  <span>{HERO_MATCH.schedule}</span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setActivePlayer({ kind: 'hero' });
                    }}
                    className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs sm:text-sm font-black text-[#047857] shadow-lg hover:bg-emerald-50 transition"
                  >
                    <Play className="h-4 w-4 fill-[#047857]" />
                    <span>Nonton Sekarang</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWatchlist('hero-persib')}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/40 bg-black/25 px-4 py-2.5 text-xs font-bold text-white hover:bg-black/40"
                  >
                    <Bookmark
                      className={`h-4 w-4 ${watchlist.includes('hero-persib') ? 'fill-white' : ''}`}
                    />
                    <span>{watchlist.includes('hero-persib') ? 'Tersimpan' : 'Watchlist'}</span>
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* ── WATCHLIST VIEW ── */}
          {bottomNav === 'watchlist' && (
            <section className="space-y-3">
              <h3 className="text-sm font-black text-slate-900">
                Watchlist Tersimpan ({watchlist.length})
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {GJTV_ORIGINALS.filter((o) => watchlist.includes(o.id)).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActivePlayer({ kind: 'original', data: item })}
                    className="flex aspect-[2/3] flex-col justify-between rounded-2xl p-3 text-left text-white shadow"
                    style={{
                      background: `linear-gradient(155deg, ${item.gradient[0]}, ${item.gradient[1]}, ${item.gradient[2]})`,
                    }}
                  >
                    <span className="w-fit rounded bg-white/20 px-2 py-0.5 text-[9px] font-black">{item.tag}</span>
                    <div>
                      <p className="text-xs sm:text-sm font-black">{item.title}</p>
                      <p className="text-[10px] text-white/80">{item.genre}</p>
                    </div>
                  </button>
                ))}
                {GJTV_CHANNELS.filter((c) => watchlist.includes(c.id)).map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setActivePlayer({ kind: 'channel', data: ch })}
                    className="flex aspect-[4/3] flex-col justify-between rounded-2xl border border-emerald-200 p-3 text-left shadow-xs"
                    style={{ backgroundColor: ch.bg }}
                  >
                    <span className="w-fit rounded bg-[#059669] px-1.5 py-0.5 text-[9px] font-black text-white">
                      {ch.hdLabel}
                    </span>
                    <span className="text-sm font-black" style={{ color: ch.textColor || '#fff' }}>
                      {ch.name}
                    </span>
                  </button>
                ))}
              </div>
              {watchlist.length === 0 && (
                <p className="py-10 text-center text-xs text-slate-500">
                  Belum ada tayangan disimpan di Watchlist.
                </p>
              )}
            </section>
          )}

          {/* ── REFERENSI 2 & 3: GRID 3 KOLOM TV NASIONAL, DAERAH & DUNIA 6 BENUA ── */}
          {bottomNav !== 'watchlist' && bottomNav !== 'short-drama' && bottomNav !== 'rental' && (
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm sm:text-base font-black text-slate-900">
                    TV Nasional &amp; Dunia ({filteredChannels.length} Saluran)
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    SCTV, Indosiar, RCTI, TRANS TV, Trans7, ANTV, TVRI, KOMPAS TV, RTV, MDTV &amp; 6 Benua
                  </p>
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide">
                  {(['Semua', 'Nasional', 'Daerah', 'Dunia'] as const).map((reg) => (
                    <button
                      key={reg}
                      type="button"
                      onClick={() => setRegionFilter(reg)}
                      className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-extrabold transition ${
                        regionFilter === reg
                          ? 'bg-[#059669] text-white'
                          : 'bg-white border border-slate-200 text-slate-600'
                      }`}
                    >
                      {reg}
                    </button>
                  ))}
                </div>
              </div>

              {/* Exact 3-column grid on mobile (4-5 cols on tablet/desktop) */}
              <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-3">
                {filteredChannels.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setActivePlayer({ kind: 'channel', data: ch });
                    }}
                    className="group flex flex-col gap-1 text-left"
                  >
                    <div
                      className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-2xl border border-slate-200 p-2 shadow-xs group-hover:border-[#059669] group-hover:scale-[1.02] transition"
                      style={{ backgroundColor: ch.bg }}
                    >
                      <span className="absolute left-1.5 top-1.5 rounded bg-rose-600 px-1.5 py-0.5 text-[8px] font-black text-white shadow-xs">
                        LIVE
                      </span>
                      <span className="absolute right-1.5 top-1.5 text-xs" aria-hidden="true">
                        {ch.flag}
                      </span>
                      <span
                        className="text-center text-xs sm:text-sm font-black tracking-tight leading-tight"
                        style={{ color: ch.textColor || '#ffffff' }}
                      >
                        {ch.name}
                      </span>
                    </div>
                    <p className="truncate px-0.5 text-[10px] sm:text-[11px] font-bold text-slate-800">
                      {ch.show}
                    </p>
                    <p className="truncate px-0.5 text-[9px] text-slate-500">
                      {ch.name} · {ch.viewers}
                    </p>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* ── REFERENSI 4: RAK POSTER VERTIKAL 2:3 GJTV ORIGINALS / RENTAL / SHORT DRAMA ── */}
          {bottomNav !== 'watchlist' && bottomNav !== 'live' && filteredOriginals.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm sm:text-base font-black text-slate-900">
                    {bottomNav === 'rental'
                      ? 'Film Rental Eksklusif'
                      : bottomNav === 'short-drama'
                      ? 'Short Drama & Serial Vertikal'
                      : 'GJTV Originals'}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Serial drama, komedi, film &amp; sinetron eksklusif PT GENVAR WORD
                  </p>
                </div>
                <span className="text-[11px] font-extrabold text-[#059669]">HD / 4K</span>
              </div>

              <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                {filteredOriginals.map((item) => {
                  const saved = watchlist.includes(item.id);
                  return (
                    <article
                      key={item.id}
                      className="group relative flex w-[142px] sm:w-[164px] shrink-0 flex-col gap-1.5"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setActivePlayer({ kind: 'original', data: item });
                        }}
                        className="relative flex aspect-[2/3] w-full flex-col justify-between overflow-hidden rounded-2xl p-3 text-left text-white shadow-md group-hover:scale-[1.02] transition"
                        style={{
                          background: `linear-gradient(155deg, ${item.gradient[0]}, ${item.gradient[1]}, ${item.gradient[2]})`,
                        }}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className="rounded bg-[#059669] px-1.5 py-0.5 text-[9px] font-black">
                            {item.tag}
                          </span>
                          <span className="inline-flex items-center gap-0.5 rounded bg-black/50 px-1.5 py-0.5 text-[9px] font-bold text-amber-300">
                            <Star className="h-2.5 w-2.5 fill-amber-300" /> {item.rating}
                          </span>
                        </div>
                        <div className="space-y-0.5">
                          <p className="text-sm font-black leading-tight">{item.title}</p>
                          <p className="text-[10px] text-white/80">
                            {item.episodes} · {item.year}
                          </p>
                          {item.rentalPrice && (
                            <p className="text-[10px] font-black text-amber-300">
                              Rp {item.rentalPrice.toLocaleString('id-ID')}
                            </p>
                          )}
                        </div>
                      </button>

                      <div className="flex items-center justify-between px-0.5">
                        <span className="truncate text-[10px] font-bold text-slate-600">{item.genre}</span>
                        <button
                          type="button"
                          onClick={() => toggleWatchlist(item.id)}
                          aria-label={`Simpan ${item.title}`}
                          className="text-slate-400 hover:text-[#059669]"
                        >
                          <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-[#059669] text-[#059669]' : ''}`} />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* ── Floating Emerald Button → Global Control Center (32 Modul) ── */}
      <button
        type="button"
        onClick={() => {
          soundEngine.playClick();
          setControlCenterOpen(true);
        }}
        className="fixed bottom-[76px] right-4 z-[64] inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#047857] via-[#059669] to-[#10b981] px-4 py-2.5 text-xs font-black text-white shadow-2xl shadow-emerald-950/40 hover:brightness-110 transition"
      >
        <Settings className="h-4 w-4" />
        <span>Global Control Center</span>
      </button>

      {/* ── Internal GJTV HD Bottom Nav: Beranda | Live | Short Drama | Rental | Watchlist ── */}
      <nav className="fixed inset-x-0 bottom-0 z-[63] flex items-center justify-around border-t border-slate-200 bg-white px-2 py-2 shadow-lg">
        {(
          [
            ['beranda', 'Beranda', Home],
            ['live', 'Live', Radio],
            ['short-drama', 'Short Drama', Clapperboard],
            ['rental', 'Rental', Ticket],
            ['watchlist', 'Watchlist', Bookmark],
          ] as const
        ).map(([key, label, Icon]) => {
          const active = bottomNav === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setBottomNav(key);
              }}
              className={`flex flex-col items-center gap-0.5 px-2.5 py-1 text-[10px] font-extrabold transition ${
                active ? 'text-[#059669]' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      {/* ── Active Live HD / Original Player (Connected to MCR Running Text & Emergency Slate!) ── */}
      {activePlayer && (
        <div
          className="fixed inset-0 z-[72] flex items-center justify-center bg-black/85 p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl overflow-hidden rounded-3xl border border-emerald-400/50 bg-[#021710] text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div className="flex items-center gap-2 min-w-0">
                <span className="rounded bg-[#059669] px-1.5 py-0.5 text-[9px] font-black">
                  GJTV.HD
                </span>
                <span className="truncate text-xs sm:text-sm font-black">
                  {activePlayer.kind === 'hero'
                    ? HERO_MATCH.title
                    : activePlayer.kind === 'channel'
                    ? `${activePlayer.data.flag} ${activePlayer.data.name}`
                    : activePlayer.data.title}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActivePlayer(null)}
                aria-label="Tutup pemutar GJTV HD"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative flex aspect-video flex-col items-center justify-center bg-gradient-to-br from-[#022c22] via-[#047857] to-[#0f172a] p-6 text-center">
              {mcrState.emergencySlate ? (
                <div className="space-y-2">
                  <AlertTriangle className="mx-auto h-10 w-10 text-amber-300" />
                  <p className="text-lg font-black text-amber-200">EMERGENCY SLATE — MCR</p>
                  <p className="text-xs text-white/80">Gangguan teknis sementara sedang ditangani.</p>
                </div>
              ) : mcrState.commercialBreak ? (
                <div className="space-y-2">
                  <Film className="mx-auto h-10 w-10 text-emerald-200" />
                  <p className="text-lg font-black">JEDA IKLAN RESMI GJTV HD</p>
                  <p className="text-xs text-white/80">Acara akan kembali sesaat lagi.</p>
                </div>
              ) : (
                <div className="space-y-2 max-w-md">
                  <Play className="mx-auto h-12 w-12 fill-white/85 text-white drop-shadow-lg" />
                  <p className="text-base sm:text-lg font-black">
                    {activePlayer.kind === 'hero'
                      ? `${HERO_MATCH.scoreLeft} – ${HERO_MATCH.scoreRight} (${HERO_MATCH.minute})`
                      : activePlayer.kind === 'channel'
                      ? activePlayer.data.show
                      : activePlayer.data.title}
                  </p>
                  <p className="text-xs text-emerald-100/90">
                    {activePlayer.kind === 'hero'
                      ? HERO_MATCH.schedule
                      : activePlayer.kind === 'channel'
                      ? `${activePlayer.data.country} · ${activePlayer.data.viewers} menonton · CAM ${mcrState.activeCam}`
                      : activePlayer.data.synopsis}
                  </p>
                </div>
              )}

              {/* Live MCR Running Text Bar */}
              <div className="absolute inset-x-0 bottom-0 bg-black/75 px-3 py-1.5 text-left text-[11px] font-bold text-emerald-200 truncate">
                ● {mcrState.runningText}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs">
              <button
                type="button"
                onClick={() => {
                  const id =
                    activePlayer.kind === 'hero'
                      ? 'hero-persib'
                      : activePlayer.data.id;
                  toggleWatchlist(id);
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 font-bold hover:bg-white/20"
              >
                <Bookmark className="h-3.5 w-3.5" />
                <span>Simpan ke Watchlist</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActivePlayer(null);
                  setControlCenterOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#059669] px-3.5 py-1.5 font-extrabold text-white"
              >
                <Settings className="h-3.5 w-3.5" />
                <span>Buka MCR / Control Center</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Subscribe (LANGGANAN) Modal ── */}
      {subscribeOpen && (
        <div className="fixed inset-0 z-[75] flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 text-slate-900 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-black text-[#047857]">
                <Crown className="h-3.5 w-3.5 text-amber-500" /> GJTV.HD VIP
              </span>
              <button type="button" onClick={() => setSubscribeOpen(false)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <h3 className="text-lg font-black">Langganan GJTV HD Premium</h3>
            <ul className="space-y-2 text-xs text-slate-600">
              {[
                'Akses penuh BRI Super League & Olahraga Dunia',
                'Semua serial GJTV Originals tanpa iklan',
                '25+ TV Nasional & TV 6 Benua kualitas Full HD/4K',
                'Sinkronisasi Watchlist di HP, Tablet & Smart TV',
              ].map((benefit) => (
                <li key={benefit} className="flex items-start gap-2">
                  <Check className="h-4 w-4 text-[#059669] shrink-0 mt-0.5" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => {
                soundEngine.playCoinChime();
                setIsSubscribed(true);
                setSubscribeOpen(false);
              }}
              className="w-full rounded-full bg-gradient-to-r from-[#047857] via-[#059669] to-[#10b981] py-3 text-sm font-black text-white shadow-lg"
            >
              {isSubscribed ? 'Paket VIP Aktif ✓' : 'Aktifkan Langganan Sekarang'}
            </button>
          </div>
        </div>
      )}

      {/* ── 32-Module Global Broadcast & Production Control Center ── */}
      <GjtvGlobalControlCenter
        isOpen={controlCenterOpen}
        mcrState={mcrState}
        onUpdateMcr={(patch) => setMcrState((prev) => ({ ...prev, ...patch }))}
        onClose={() => setControlCenterOpen(false)}
      />
    </div>
  );
};
