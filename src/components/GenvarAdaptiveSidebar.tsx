import React from 'react';
import {
  Camera,
  Compass,
  Home,
  Inbox,
  Maximize2,
  Minimize2,
  ShoppingBag,
  Sparkles,
  Trophy,
  UserRound,
  Wallet,
} from 'lucide-react';
import { GnMonogram } from './BrandAssets';
import { PWAInstallButton } from './PWAInstallBanner';
import { soundEngine } from '../utils/soundEngine';
import type { MainTab } from '../types';
import type { DisplayState } from '../utils/displayEngine';

interface GenvarAdaptiveSidebarProps {
  activeTab: MainTab;
  unreadCount: number;
  display: DisplayState;
  labels: {
    beranda: string;
    toko: string;
    kotakMasuk: string;
    profil: string;
  };
  onSelectTab: (tab: MainTab) => void;
  onOpenAiCopilot: () => void;
  onOpenCoinModal: () => void;
  onOpenLeaderboard: () => void;
  onTogglePresentation: () => void;
}

const NAV_ACCENT: Record<MainTab, string> = {
  beranda: 'from-emerald-500/22 to-emerald-500/5 text-emerald-200 border-emerald-400/45',
  jelajahi: 'from-cyan-500/22 to-cyan-500/5 text-cyan-200 border-cyan-400/45',
  toko: 'from-sky-500/22 to-sky-500/5 text-sky-200 border-sky-400/45',
  studio: 'from-emerald-400/25 via-sky-500/20 to-rose-500/15 text-white border-sky-400/50',
  pesan: 'from-emerald-500/22 to-teal-500/5 text-emerald-200 border-emerald-400/45',
  profil: 'from-rose-500/22 to-rose-500/5 text-rose-200 border-rose-400/45',
};

export const GenvarAdaptiveSidebar: React.FC<GenvarAdaptiveSidebarProps> = ({
  activeTab,
  unreadCount,
  display,
  labels,
  onSelectTab,
  onOpenAiCopilot,
  onOpenCoinModal,
  onOpenLeaderboard,
  onTogglePresentation,
}) => {
  const navItems: Array<{
    id: MainTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
    shortcut: string;
  }> = [
    { id: 'beranda', label: labels.beranda, icon: <Home className="h-5 w-5" />, shortcut: '1' },
    { id: 'jelajahi', label: 'Jelajahi', icon: <Compass className="h-5 w-5" />, shortcut: '2' },
    { id: 'toko', label: labels.toko, icon: <ShoppingBag className="h-5 w-5" />, shortcut: '3' },
    {
      id: 'studio',
      label: 'Studio & Kamera',
      icon: <Camera className="h-5 w-5" />,
      shortcut: 'C',
    },
    {
      id: 'pesan',
      label: labels.kotakMasuk,
      icon: <Inbox className="h-5 w-5" />,
      badge: unreadCount,
      shortcut: '4',
    },
    { id: 'profil', label: labels.profil, icon: <UserRound className="h-5 w-5" />, shortcut: '5' },
  ];

  const isWide = display.profile === 'ultrawide' || display.profile === 'tv-cinema';

  return (
    <aside
      aria-label="Navigasi Samping GENVAR WORD"
      className="fixed inset-y-0 left-0 z-40 hidden lg:flex flex-col border-r border-white/10 bg-[#03080b]/96 text-white backdrop-blur-xl transition-transform duration-300"
      style={{
        width: 'var(--gw-sidebar-w)',
        paddingTop: 'max(16px, env(safe-area-inset-top))',
        paddingBottom: 'max(16px, env(safe-area-inset-bottom))',
        paddingLeft: 'max(14px, env(safe-area-inset-left))',
        paddingRight: '14px',
      }}
    >
      {/* Brand Lockup */}
      <button
        type="button"
        onClick={() => {
          soundEngine.playClick();
          onSelectTab('beranda');
        }}
        className="flex items-center gap-3 px-2 pb-5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-2xl"
      >
        <GnMonogram size={isWide ? 42 : 36} idSuffix="gw-sidebar-logo" />
        <div className="min-w-0">
          <p className="truncate font-display text-base xl:text-lg font-black tracking-tight bg-gradient-to-r from-emerald-300 via-sky-200 to-rose-300 bg-clip-text text-transparent">
            GENVAR WORD
          </p>
          <p className="truncate text-[11px] font-medium text-slate-400">
            from PT GENVAR WORD
          </p>
        </div>
      </button>

      {/* Primary Destinations */}
      <nav className="flex-1 space-y-1.5 overflow-y-auto gw-no-scrollbar pr-0.5">
        {navItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onSelectTab(item.id);
              }}
              aria-current={active ? 'page' : undefined}
              className={`group flex w-full items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 text-left transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                active
                  ? `bg-gradient-to-r ${NAV_ACCENT[item.id]} shadow-lg`
                  : 'border-transparent text-slate-300 hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <span className="shrink-0 relative">
                  {item.icon}
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="absolute -right-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-[9px] font-black text-white tabular-nums">
                      {item.badge > 99 ? '99+' : item.badge}
                    </span>
                  )}
                </span>
                <span className="truncate text-sm xl:text-[15px] font-bold">
                  {item.label}
                </span>
              </span>
              <span className="hidden xl:inline text-[10px] font-mono text-slate-500 group-hover:text-slate-300">
                {item.shortcut}
              </span>
            </button>
          );
        })}

        <div className="my-4 border-t border-white/10" />

        {/* Secondary Ecosystem Actions */}
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenAiCopilot();
            }}
            className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left text-sm font-semibold text-emerald-200 hover:bg-emerald-500/12 transition"
          >
            <Sparkles className="h-4.5 w-4.5 text-emerald-400 shrink-0" />
            <span className="truncate">GENVAR AI Co-Pilot</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenCoinModal();
            }}
            className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left text-sm font-semibold text-slate-200 hover:bg-white/[0.06] transition"
          >
            <Wallet className="h-4.5 w-4.5 text-amber-300 shrink-0" />
            <span className="truncate">Saldo &amp; Koin</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenLeaderboard();
            }}
            className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left text-sm font-semibold text-slate-200 hover:bg-white/[0.06] transition"
          >
            <Trophy className="h-4.5 w-4.5 text-sky-300 shrink-0" />
            <span className="truncate">Papan Peringkat</span>
          </button>
        </div>
      </nav>

      {/* Automatic Display Control */}
      <div className="pt-3 border-t border-white/10 space-y-2.5">
        <PWAInstallButton />
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onTogglePresentation();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-emerald-400/35 bg-gradient-to-r from-emerald-600/20 via-sky-600/20 to-emerald-600/20 px-3 py-2.5 text-xs xl:text-sm font-bold text-white hover:brightness-125 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          {display.isPresentation ? (
            <>
              <Minimize2 className="h-4 w-4 text-sky-300 shrink-0" />
              <span className="truncate">Tampilan Standar</span>
            </>
          ) : (
            <>
              <Maximize2 className="h-4 w-4 text-emerald-300 shrink-0" />
              <span className="truncate">Layar Penuh Otomatis</span>
            </>
          )}
        </button>

        <div className="flex items-center justify-center gap-2 text-[10px] font-medium text-slate-400">
          <a href="/privacy.html" className="hover:text-emerald-300 transition">Privasi</a>
          <span aria-hidden="true">·</span>
          <a href="/terms.html" className="hover:text-emerald-300 transition">Ketentuan</a>
          <span aria-hidden="true">·</span>
          <span>v1.0.0</span>
        </div>

        <p className="px-1 text-center text-[11px] font-medium text-emerald-300/90 truncate">
          Otomatis · {display.label} ({display.width}×{display.height})
        </p>
      </div>
    </aside>
  );
};
