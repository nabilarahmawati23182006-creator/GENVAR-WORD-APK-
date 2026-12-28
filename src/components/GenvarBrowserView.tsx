import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  ClipboardPaste,
  Copy,
  Download,
  ExternalLink,
  Globe,
  HardDrive,
  History,
  Lock,
  Menu,
  Moon,
  Newspaper,
  Plus,
  RefreshCw,
  Search,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Tv,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

interface GenvarBrowserViewProps {
  onOpenToast: (msg: string) => void;
}

interface BrowserTab {
  id: string;
  title: string;
  url: string;
}

const SHORTCUTS = [
  { id: 'shop', label: 'Belanja', url: 'https://mart.genvarword.id', icon: ShoppingBag, color: '#e11d48' },
  { id: 'video', label: 'Video', url: 'https://video.genvarword.id', icon: Tv, color: '#059669' },
  { id: 'social', label: 'Sosial', url: 'https://genvarword.id', icon: Users, color: '#2563eb' },
  { id: 'search', label: 'Google', url: 'https://www.google.com', icon: Search, color: '#0284c7' },
  { id: 'maps', label: 'Maps', url: 'https://www.google.com/maps', icon: Globe, color: '#16a34a' },
  { id: 'drive', label: 'GENVAR Drive', url: 'https://drive.genvarword.id', icon: HardDrive, color: '#0f766e' },
  { id: 'news', label: 'Berita', url: 'https://berita.genvarword.id', icon: Newspaper, color: '#b45309' },
  { id: 'yt', label: 'YouTube', url: 'https://www.youtube.com', icon: Tv, color: '#dc2626' },
];

const MOST_VISITED = [
  { id: 'mv1', name: 'genvarword.id', desc: 'Portal Resmi PT GENVAR WORD', color: '#059669' },
  { id: 'mv2', name: 'berita.genvarword.id', desc: 'Berita Cepat & Dunia Otomatis', color: '#2563eb' },
  { id: 'mv3', name: 'mart.genvarword.id', desc: 'GENVARMART Diskon & Gratis Ongkir', color: '#e11d48' },
  { id: 'mv4', name: 'tv.genvarword.id', desc: 'GJTV.HD Seluruh Negara 24 Jam', color: '#7c3aed' },
];

function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return 'https://genvarword.id';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.includes('.') && !trimmed.includes(' ')) return `https://${trimmed}`;
  return `https://www.google.com/search?q=${encodeURIComponent(trimmed)}`;
}

/**
 * GENVAR Browser — Salin/Tempel, Multi-Tab, Bookmark, Riwayat & Menu Cepat ala Chrome / UC Browser
 */
export const GenvarBrowserView: React.FC<GenvarBrowserViewProps> = ({ onOpenToast }) => {
  const [tabs, setTabs] = useState<BrowserTab[]>([
    { id: 't1', title: 'Beranda GENVAR', url: 'https://genvarword.id' },
  ]);
  const [activeTabId, setActiveTabId] = useState('t1');
  const [urlInput, setUrlInput] = useState('https://genvarword.id');
  const [history, setHistory] = useState<string[]>(['https://genvarword.id']);
  const [bookmarks, setBookmarks] = useState<string[]>(['https://genvarword.id', 'https://berita.genvarword.id']);
  const [menuOpen, setMenuOpen] = useState(false);

  // Quick Chrome/UC Browser settings
  const [vpnOn, setVpnOn] = useState(true);
  const [adBlock, setAdBlock] = useState(true);
  const [dataSaver, setDataSaver] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [desktopMode, setDesktopMode] = useState(false);

  const activeTab = tabs.find((t) => t.id === activeTabId) || tabs[0];
  const resolvedHref = normalizeUrl(urlInput);

  const navigateTo = (raw: string) => {
    const nextUrl = normalizeUrl(raw);
    const label = nextUrl.replace(/^https?:\/\//i, '').split('/')[0];
    setUrlInput(nextUrl);
    setTabs((prev) => prev.map((t) => (t.id === activeTab.id ? { ...t, url: nextUrl, title: label } : t)));
    setHistory((prev) => (prev[0] === nextUrl ? prev : [nextUrl, ...prev].slice(0, 15)));
    onOpenToast(`Membuka ${label} (${vpnOn ? 'VPN Aman Aktif' : 'Standar'}).`);
  };

  const handleGo = (e: React.FormEvent) => {
    e.preventDefault();
    soundEngine.playClick();
    navigateTo(urlInput);
  };

  const handleCopyLink = async () => {
    soundEngine.playClick();
    try {
      await navigator.clipboard.writeText(resolvedHref);
      onOpenToast(`Tautan disalin: ${resolvedHref}`);
    } catch {
      onOpenToast(`Tautan siap disalin: ${resolvedHref}`);
    }
  };

  const handlePasteLink = async () => {
    soundEngine.playClick();
    try {
      const txt = await navigator.clipboard.readText();
      if (txt.trim()) {
        setUrlInput(txt.trim());
        onOpenToast('Tautan berhasil ditempel ke kolom alamat!');
      } else {
        onOpenToast('Clipboard masih kosong.');
      }
    } catch {
      onOpenToast('Izin clipboard ditolak browser. Tempel manual dengan tahan/Ctrl+V.');
    }
  };

  const handleNewTab = () => {
    soundEngine.playClick();
    const id = `t-${Date.now()}`;
    setTabs((prev) => [...prev, { id, title: 'Tab Baru', url: 'https://genvarword.id' }]);
    setActiveTabId(id);
    setUrlInput('');
  };

  const handleCloseTab = (id: string) => {
    if (tabs.length === 1) return;
    const nextTabs = tabs.filter((t) => t.id !== id);
    setTabs(nextTabs);
    if (activeTabId === id) {
      setActiveTabId(nextTabs[0].id);
      setUrlInput(nextTabs[0].url);
    }
  };

  const isBookmarked = bookmarks.includes(resolvedHref);

  return (
    <div className={`min-h-screen pb-28 transition-colors ${darkMode ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'}`}>
      <div className="mx-auto max-w-4xl px-3 sm:px-4 pt-3 space-y-4">
        {/* Multi-Tab Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto gw-no-scrollbar">
          {tabs.map((tab) => {
            const active = tab.id === activeTab.id;
            return (
              <div
                key={tab.id}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-t-xl border px-3 py-1.5 text-[11px] font-bold transition ${
                  active
                    ? darkMode
                      ? 'bg-slate-900 border-emerald-500/40 text-white'
                      : 'bg-white border-slate-200 text-slate-950 shadow-xs'
                    : darkMode
                      ? 'bg-slate-900/50 border-white/10 text-white/60'
                      : 'bg-slate-200/70 border-transparent text-slate-600'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setActiveTabId(tab.id);
                    setUrlInput(tab.url);
                  }}
                  className="max-w-[110px] truncate"
                >
                  {tab.title}
                </button>
                {tabs.length > 1 && (
                  <button type="button" onClick={() => handleCloseTab(tab.id)} aria-label="Tutup tab">
                    <X className="h-3 w-3 opacity-60 hover:opacity-100" />
                  </button>
                )}
              </div>
            );
          })}
          <button
            type="button"
            onClick={handleNewTab}
            aria-label="Tab baru"
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${darkMode ? 'bg-white/10 hover:bg-white/20' : 'bg-slate-200 hover:bg-slate-300'}`}
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Top Chrome/UC-style Bar */}
        <header className={`relative flex items-center justify-between gap-2 rounded-2xl p-2.5 border shadow-xs ${darkMode ? 'bg-slate-900 border-white/10' : 'bg-white border-slate-200'}`}>
          <div className="flex items-center gap-1.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                if (history.length > 1) navigateTo(history[1]);
              }}
              aria-label="Kembali"
              className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-black/5"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onOpenToast('Halaman dimuat ulang.')}
              aria-label="Muat ulang"
              className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-black/5"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 via-sky-600 to-rose-600 font-display text-xs font-black text-white">
              GN
            </span>
            <span className="hidden sm:inline truncate font-display text-sm font-extrabold">
              GENVAR Browser
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setBookmarks((prev) =>
                  prev.includes(resolvedHref)
                    ? prev.filter((b) => b !== resolvedHref)
                    : [resolvedHref, ...prev]
                );
                onOpenToast(isBookmarked ? 'Dihapus dari Bookmark.' : 'Disimpan ke Bookmark!');
              }}
              aria-label="Simpan bookmark"
              className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-black/5"
            >
              <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-amber-500 text-amber-500' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setMenuOpen((v) => !v);
              }}
              aria-label="Menu pengaturan cepat browser"
              className="inline-flex h-8 items-center gap-1 rounded-xl bg-emerald-700 px-2.5 text-xs font-bold text-white hover:bg-emerald-600"
            >
              <Menu className="h-4 w-4" />
              <span className="hidden sm:inline">Menu</span>
            </button>
          </div>

          {/* Chrome / UC Browser Corner Quick Settings Menu */}
          {menuOpen && (
            <>
              <button
                type="button"
                aria-label="Tutup menu browser"
                onClick={() => setMenuOpen(false)}
                className="fixed inset-0 z-40 cursor-default"
              />
              <div className={`absolute right-2 top-14 z-50 w-72 rounded-2xl border p-3 shadow-2xl space-y-2.5 ${darkMode ? 'bg-slate-900 border-emerald-400/30 text-white' : 'bg-white border-slate-200 text-slate-900'}`}>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-600">
                  Pengaturan Cepat Browser
                </p>
                <div className="grid grid-cols-2 gap-2 text-[11px] font-bold">
                  {[
                    { label: 'VPN Aman', val: vpnOn, toggle: () => setVpnOn((v) => !v), icon: Lock },
                    { label: 'Blokir Iklan', val: adBlock, toggle: () => setAdBlock((v) => !v), icon: ShieldCheck },
                    { label: 'Hemat Data', val: dataSaver, toggle: () => setDataSaver((v) => !v), icon: Zap },
                    { label: 'Mode Malam', val: darkMode, toggle: () => setDarkMode((v) => !v), icon: Moon },
                    { label: 'Mode Desktop', val: desktopMode, toggle: () => setDesktopMode((v) => !v), icon: Globe },
                    { label: 'Tab Baru', val: false, toggle: () => { handleNewTab(); setMenuOpen(false); }, icon: Plus },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          item.toggle();
                        }}
                        className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition ${
                          item.val
                            ? 'border-emerald-500 bg-emerald-500/15 text-emerald-600'
                            : darkMode
                              ? 'border-white/10 bg-white/5 text-white/80'
                              : 'border-slate-200 bg-slate-50 text-slate-700'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center justify-between border-t border-slate-200/30 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setHistory([]);
                      setMenuOpen(false);
                      onOpenToast('Riwayat penjelajahan dibersihkan.');
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Hapus Riwayat</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenToast('GENVAR Drive & Unduhan siap dibuka.');
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-600"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Unduhan</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </header>

        {/* Address / Link Bar with Working Copy & Paste */}
        <form
          onSubmit={handleGo}
          className={`rounded-3xl p-3.5 border shadow-xs space-y-2.5 ${darkMode ? 'bg-slate-900 border-white/10' : 'bg-white border-slate-200'}`}
        >
          <div className={`flex items-center gap-2 rounded-2xl border pl-3 pr-1.5 py-2 ${darkMode ? 'bg-slate-950 border-white/15' : 'bg-slate-50 border-slate-200'}`}>
            <Search className="h-4 w-4 text-emerald-600 shrink-0" />
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="Tempel link atau ketik URL / pencarian..."
              className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-emerald-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-600"
            >
              Buka
            </button>
          </div>

          {/* Copy / Paste / Direct Open Action Row */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyLink}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold ${darkMode ? 'border-white/15 bg-white/5' : 'border-slate-200 bg-slate-50 hover:bg-slate-100'}`}
            >
              <Copy className="h-3.5 w-3.5 text-emerald-600" />
              <span>Salin Link</span>
            </button>
            <button
              type="button"
              onClick={handlePasteLink}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold ${darkMode ? 'border-white/15 bg-white/5' : 'border-slate-200 bg-slate-50 hover:bg-slate-100'}`}
            >
              <ClipboardPaste className="h-3.5 w-3.5 text-sky-600" />
              <span>Tempel</span>
            </button>
            <a
              href={resolvedHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-sky-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-sky-500 ml-auto"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Buka Tautan Asli</span>
            </a>
          </div>
        </form>

        {/* 8-Icon Quick Shortcut Grid */}
        <section className={`rounded-3xl p-4 border shadow-xs ${darkMode ? 'bg-slate-900 border-white/10' : 'bg-white border-slate-200'}`}>
          <div className="grid grid-cols-4 gap-3.5">
            {SHORTCUTS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.url)}
                  className="flex flex-col items-center gap-1.5 group"
                >
                  <span
                    className="flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-sm group-hover:scale-105 transition"
                    style={{ backgroundColor: item.color }}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-[11px] font-semibold text-center leading-tight">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Recent History */}
        {history.length > 0 && (
          <section className={`rounded-3xl p-4 border shadow-xs space-y-2 ${darkMode ? 'bg-slate-900 border-white/10' : 'bg-white border-slate-200'}`}>
            <div className="flex items-center justify-between">
              <h3 className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-400">
                <History className="h-3.5 w-3.5" />
                <span>Riwayat Aktif ({history.length})</span>
              </h3>
            </div>
            <div className="flex gap-2 overflow-x-auto gw-no-scrollbar">
              {history.slice(0, 5).map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => navigateTo(h)}
                  className={`shrink-0 inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-semibold ${darkMode ? 'border-white/15 bg-white/5' : 'border-slate-200 bg-slate-50'}`}
                >
                  <ArrowRight className="h-3 w-3 text-emerald-500" />
                  <span className="max-w-[160px] truncate">{h.replace(/^https?:\/\//, '')}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Most Visited */}
        <section className={`rounded-3xl p-4 border shadow-xs space-y-2 ${darkMode ? 'bg-slate-900 border-white/10' : 'bg-white border-slate-200'}`}>
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 px-1">
            Paling Sering Dikunjungi
          </h3>
          <div className="divide-y divide-slate-200/20">
            {MOST_VISITED.map((site) => (
              <button
                key={site.id}
                type="button"
                onClick={() => navigateTo(site.name)}
                className="flex w-full items-center justify-between gap-3 py-2.5 px-1 text-left hover:opacity-85 rounded-xl"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-display text-xs font-extrabold text-white"
                    style={{ backgroundColor: site.color }}
                  >
                    {site.name.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{site.name}</p>
                    <p className="truncate text-[11px] opacity-60">{site.desc}</p>
                  </div>
                </div>
                <Share2 className="h-4 w-4 opacity-50 shrink-0" />
              </button>
            ))}
          </div>
        </section>

        <div className="flex items-center justify-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 py-3 px-4 text-emerald-600">
          <ShieldCheck className="h-5 w-5" />
          <span className="text-xs font-extrabold">Dilindungi Keamanan GENVAR · AdBlock {adBlock ? 'ON' : 'OFF'} · VPN {vpnOn ? 'ON' : 'OFF'}</span>
        </div>
      </div>
    </div>
  );
};
