import React, { useState } from 'react';
import { soundEngine } from '../utils/soundEngine';
import type { MainTab } from '../types';

interface GenvarNeonBottomNavProps {
  activeTab: MainTab;
  unreadCount: number;
  labels: {
    beranda: string;
    toko: string;
    kotakMasuk: string;
    profil: string;
  };
  onSelectTab: (tab: MainTab) => void;
}

const ACCENT_MAP: Record<
  'beranda' | 'toko' | 'studio' | 'pesan' | 'profil',
  { glow: string; ripple: string; floor: string; textGlow: string }
> = {
  beranda: {
    glow: 'drop-shadow(0 0 12px rgba(0, 255, 102, 0.85))',
    ripple: 'rgba(0, 255, 102, 0.65)',
    floor: 'rgba(0, 255, 102, 0.55)',
    textGlow: '0 0 10px rgba(0, 255, 102, 0.75)',
  },
  toko: {
    glow: 'drop-shadow(0 0 12px rgba(0, 174, 255, 0.85))',
    ripple: 'rgba(0, 174, 255, 0.65)',
    floor: 'rgba(0, 174, 255, 0.55)',
    textGlow: '0 0 10px rgba(0, 174, 255, 0.75)',
  },
  studio: {
    glow: 'drop-shadow(0 0 16px rgba(56, 189, 248, 0.9))',
    ripple: 'rgba(255, 255, 255, 0.75)',
    floor: 'rgba(0, 136, 255, 0.65)',
    textGlow: '0 0 12px rgba(255, 255, 255, 0.85)',
  },
  pesan: {
    glow: 'drop-shadow(0 0 12px rgba(0, 255, 118, 0.85))',
    ripple: 'rgba(0, 255, 118, 0.65)',
    floor: 'rgba(0, 255, 118, 0.55)',
    textGlow: '0 0 10px rgba(0, 255, 118, 0.75)',
  },
  profil: {
    glow: 'drop-shadow(0 0 12px rgba(255, 42, 85, 0.85))',
    ripple: 'rgba(255, 42, 85, 0.65)',
    floor: 'rgba(255, 42, 85, 0.58)',
    textGlow: '0 0 10px rgba(255, 42, 85, 0.75)',
  },
};

/* 3D Chrome Metallic House with Glowing Green Doorway */
const HomeDockIcon: React.FC<{ active: boolean }> = ({ active }) => (
  <svg
    viewBox="0 0 48 44"
    className="h-[30px] w-[32px] sm:h-[32px] sm:w-[34px] overflow-visible"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="gnChromeRoof" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="40%" stopColor="#dbeafe" />
        <stop offset="72%" stopColor="#94a3b8" />
        <stop offset="100%" stopColor="#e2e8f0" />
      </linearGradient>
      <linearGradient id="gnChromeWall" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#f8fafc" />
        <stop offset="52%" stopColor="#cbd5e1" />
        <stop offset="100%" stopColor="#64748b" />
      </linearGradient>
      <linearGradient id="gnDoorGlow" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#6ee7b7" />
        <stop offset="45%" stopColor="#10b981" />
        <stop offset="100%" stopColor="#047857" />
      </linearGradient>
      <filter id="gnGreenBloom" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation={active ? '2.8' : '2'} result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
    {/* Subtle emerald base reflection */}
    <ellipse cx="24" cy="40" rx="15" ry="3.2" fill="#00ff66" opacity={active ? '0.6' : '0.32'} />
    {/* House body */}
    <path
      d="M11 20.5 L24 9.8 L37 20.5 V35.2 C37 37.3 35.3 39 33.2 39 H14.8 C12.7 39 11 37.3 11 35.2 Z"
      fill="url(#gnChromeWall)"
      stroke="#ffffff"
      strokeOpacity="0.85"
      strokeWidth="0.9"
    />
    {/* Metallic bevel roof */}
    <path
      d="M5.2 21.8 L22.2 6.8 C23.2 5.9 24.8 5.9 25.8 6.8 L42.8 21.8 C43.7 22.6 43.2 24.2 41.9 24.2 H38.8 L24 11.4 L9.2 24.2 H6.1 C4.8 24.2 4.3 22.6 5.2 21.8 Z"
      fill="url(#gnChromeRoof)"
      stroke="#ffffff"
      strokeWidth="0.9"
    />
    {/* Glowing emerald doorway */}
    <rect
      x="19"
      y="24.5"
      width="10"
      height="14.2"
      rx="2.2"
      fill="url(#gnDoorGlow)"
      stroke="#a7f3d0"
      strokeWidth="0.8"
      filter="url(#gnGreenBloom)"
    />
    {/* Inner specular doorway highlight */}
    <rect x="20.6" y="26.2" width="2.2" height="10.5" rx="1" fill="#ecfdf5" opacity="0.48" />
  </svg>
);

/* 3D Chrome Metallic Shopping Bag with GN Monogram */
const ShopDockIcon: React.FC<{ active: boolean }> = ({ active }) => (
  <svg
    viewBox="0 0 48 44"
    className="h-[30px] w-[32px] sm:h-[32px] sm:w-[34px] overflow-visible"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="gnBagChrome" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="38%" stopColor="#e0f2fe" />
        <stop offset="72%" stopColor="#94a3b8" />
        <stop offset="100%" stopColor="#cbd5e1" />
      </linearGradient>
      <linearGradient id="gnBagHandle" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#cbd5e1" />
        <stop offset="50%" stopColor="#ffffff" />
        <stop offset="100%" stopColor="#94a3b8" />
      </linearGradient>
    </defs>
    {/* Cyan ambient reflection */}
    <ellipse cx="24" cy="40" rx="14" ry="3" fill="#00aeff" opacity={active ? '0.62' : '0.3'} />
    {/* Metallic curved handle */}
    <path
      d="M17.5 15.5 C17.5 6.8 30.5 6.8 30.5 15.5"
      fill="none"
      stroke="url(#gnBagHandle)"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
    {/* Bag body */}
    <path
      d="M10.5 14.5 H37.5 C38.7 14.5 39.7 15.4 39.9 16.6 L41.8 34.4 C42.1 37 40 39.2 37.4 39.2 H10.6 C8 39.2 5.9 37 6.2 34.4 L8.1 16.6 C8.3 15.4 9.3 14.5 10.5 14.5 Z"
      fill="url(#gnBagChrome)"
      stroke="#e0f2fe"
      strokeWidth="1"
    />
    {/* Top glossy lip */}
    <path
      d="M9.6 15.8 H38.4"
      stroke="#ffffff"
      strokeWidth="1.6"
      strokeLinecap="round"
      opacity="0.9"
    />
    {/* GN monogram: Emerald G + Electric Blue N */}
    <text
      x="17.8"
      y="31.5"
      textAnchor="middle"
      fontFamily="Outfit, Plus Jakarta Sans, sans-serif"
      fontWeight="900"
      fontSize="14.5"
      fill="#00b34d"
      stroke="#064e3b"
      strokeWidth="0.35"
    >
      G
    </text>
    <text
      x="29.8"
      y="31.5"
      textAnchor="middle"
      fontFamily="Outfit, Plus Jakarta Sans, sans-serif"
      fontWeight="900"
      fontSize="14.5"
      fill="#0052ff"
      stroke="#1e3a8a"
      strokeWidth="0.35"
    >
      N
    </text>
  </svg>
);

/* 3D Glowing Emerald Inbox Tray Holding White Folded Envelope */
const InboxDockIcon: React.FC<{ active: boolean }> = ({ active }) => (
  <svg
    viewBox="0 0 48 44"
    className="h-[30px] w-[34px] sm:h-[32px] sm:w-[36px] overflow-visible"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="gnTrayGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#34d399" />
        <stop offset="50%" stopColor="#059669" />
        <stop offset="100%" stopColor="#064e3b" />
      </linearGradient>
      <linearGradient id="gnEnvBody" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="100%" stopColor="#cbd5e1" />
      </linearGradient>
      <filter id="gnTrayGlow" x="-40%" y="-40%" width="180%" height="180%">
        <feGaussianBlur stdDeviation={active ? '2.4' : '1.6'} result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
    {/* Emerald base reflection */}
    <ellipse cx="24" cy="40.5" rx="16.5" ry="3.2" fill="#00ff76" opacity={active ? '0.68' : '0.38'} />
    {/* Back tray rim */}
    <rect x="7" y="18.5" width="34" height="17.5" rx="4.5" fill="#047857" stroke="#6ee7b7" strokeWidth="1" />
    {/* White 3D folded envelope peeking inside */}
    <rect
      x="11"
      y="9.5"
      width="26"
      height="18"
      rx="2.6"
      fill="url(#gnEnvBody)"
      stroke="#ffffff"
      strokeWidth="0.9"
    />
    <path
      d="M11.8 10.6 L24 20.2 L36.2 10.6"
      fill="none"
      stroke="#94a3b8"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M11.8 10.6 L24 19.6 L36.2 10.6"
      fill="none"
      stroke="#ffffff"
      strokeWidth="0.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity="0.9"
    />
    {/* Glowing front emerald tray scoop */}
    <path
      d="M5.5 23.5 C5.5 22.1 6.6 21 8 21 H14.8 C15.7 21 16.5 21.5 16.9 22.3 C18 24.4 20.7 25.8 24 25.8 C27.3 25.8 30 24.4 31.1 22.3 C31.5 21.5 32.3 21 33.2 21 H40 C41.4 21 42.5 22.1 42.5 23.5 V33.8 C42.5 36.8 40.1 39.2 37.1 39.2 H10.9 C7.9 39.2 5.5 36.8 5.5 33.8 Z"
      fill="url(#gnTrayGrad)"
      stroke="#6ee7b7"
      strokeWidth="1.15"
      filter="url(#gnTrayGlow)"
    />
    {/* Glossy rim reflection line */}
    <path
      d="M9.5 36.2 H38.5"
      stroke="#a7f3d0"
      strokeWidth="1"
      strokeLinecap="round"
      opacity="0.7"
    />
  </svg>
);

/* 3D Chrome Metallic Profile Bust with Blue/Red Rim Light */
const ProfileDockIcon: React.FC<{ active: boolean }> = ({ active }) => (
  <svg
    viewBox="0 0 48 44"
    className="h-[30px] w-[32px] sm:h-[32px] sm:w-[34px] overflow-visible"
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="gnHeadChrome" cx="35%" cy="30%" r="72%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="42%" stopColor="#dbeafe" />
        <stop offset="75%" stopColor="#64748b" />
        <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.65" />
      </radialGradient>
      <linearGradient id="gnBustChrome" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#f8fafc" />
        <stop offset="35%" stopColor="#cbd5e1" />
        <stop offset="68%" stopColor="#475569" />
        <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.75" />
      </linearGradient>
    </defs>
    {/* Subtle crimson/red base reflection */}
    <ellipse cx="24" cy="40" rx="14.5" ry="3" fill="#ff1744" opacity={active ? '0.68' : '0.35'} />
    {/* Metallic shoulders */}
    <path
      d="M9.5 36.2 C9.5 28.4 16 24 24 24 C32 24 38.5 28.4 38.5 36.2 C38.5 37.8 37.2 39 35.6 39 H12.4 C10.8 39 9.5 37.8 9.5 36.2 Z"
      fill="url(#gnBustChrome)"
      stroke="#e2e8f0"
      strokeWidth="1"
    />
    {/* Rim accent right side (red neon kiss) */}
    <path
      d="M32 26.2 C35.8 28.4 38 31.8 38.2 35.8"
      fill="none"
      stroke="#ff2a55"
      strokeWidth="1.2"
      strokeLinecap="round"
      opacity="0.85"
    />
    {/* Chrome head */}
    <circle
      cx="24"
      cy="14.5"
      r="7.8"
      fill="url(#gnHeadChrome)"
      stroke="#ffffff"
      strokeWidth="0.95"
    />
    {/* Soft specular oval */}
    <ellipse cx="21" cy="11.5" rx="2.4" ry="1.5" fill="#ffffff" opacity="0.75" transform="rotate(-25 21 11.5)" />
  </svg>
);

export const GenvarNeonBottomNav: React.FC<GenvarNeonBottomNavProps> = ({
  activeTab,
  unreadCount,
  labels,
  onSelectTab,
}) => {
  const [pulseKey, setPulseKey] = useState<{ id: MainTab; tick: number } | null>(null);
  const [sheenTick, setSheenTick] = useState(0);

  const triggerTab = (tab: MainTab) => {
    soundEngine.playClick();
    setPulseKey({ id: tab, tick: Date.now() });
    setSheenTick((t) => t + 1);
    onSelectTab(tab);
  };

  const renderSideTab = (
    id: 'beranda' | 'toko' | 'pesan' | 'profil',
    label: string,
    iconNode: React.ReactNode,
    badge?: number
  ) => {
    const active = activeTab === id;
    const isPulsing = pulseKey?.id === id;
    const accent = ACCENT_MAP[id];

    return (
      <button
        key={id}
        type="button"
        onClick={() => triggerTab(id)}
        aria-current={active ? 'page' : undefined}
        aria-label={label}
        className="group relative flex h-[60px] flex-1 min-w-0 flex-col items-center justify-center gap-0.5 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 select-none"
      >
        {/* Expanding neon ripple on click */}
        {isPulsing && (
          <span
            key={pulseKey.tick}
            className="pointer-events-none absolute inset-x-1 top-1/2 h-12 -translate-y-1/2 rounded-full gw-dock-ripple"
            style={{
              background: `radial-gradient(circle, ${accent.ripple} 0%, transparent 72%)`,
            }}
          />
        )}

        {/* Active ambient glow halo behind icon */}
        <span
          className={`pointer-events-none absolute top-1.5 h-9 w-12 rounded-full blur-md transition-opacity duration-300 ${
            active ? 'opacity-80' : 'opacity-20 group-hover:opacity-55'
          }`}
          style={{ backgroundColor: accent.floor }}
        />

        {/* Icon container with smooth spring */}
        <span
          key={isPulsing ? `ic-${pulseKey.tick}` : `ic-rest-${id}`}
          className={`relative z-10 flex items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            active
              ? 'scale-[1.09] -translate-y-0.5'
              : 'scale-100 group-hover:scale-[1.06] group-hover:-translate-y-0.5'
          } ${isPulsing ? 'gw-dock-spring' : ''}`}
          style={{ filter: active ? accent.glow : undefined }}
        >
          {iconNode}

          {/* Dynamic red unread badge for Kotak Masuk */}
          {badge !== undefined && badge > 0 && (
            <span className="absolute -right-1.5 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-gradient-to-b from-[#ff3b5c] to-[#d90429] px-1 text-[10px] font-black leading-none text-white ring-1 ring-white/40 shadow-[0_0_10px_rgba(255,23,68,0.9)] tabular-nums">
              {badge > 99 ? '99+' : badge}
            </span>
          )}
        </span>

        {/* Crisp white label */}
        <span
          className={`relative z-10 max-w-full whitespace-nowrap px-0 text-[8.75px] min-[390px]:text-[10px] sm:text-[11px] font-extrabold tracking-tighter min-[390px]:tracking-tight transition-all duration-300 ${
            active ? 'text-white' : 'text-white/90 group-hover:text-white'
          }`}
          style={{ textShadow: active ? accent.textGlow : '0 1px 4px rgba(0,0,0,0.9)' }}
        >
          {label}
        </span>

        {/* Active tiny glowing indicator bar on bottom floor */}
        <span
          className={`pointer-events-none absolute bottom-0.5 h-[2.5px] rounded-full transition-all duration-300 ease-out ${
            active ? 'w-7 opacity-100' : 'w-0 opacity-0'
          }`}
          style={{
            backgroundColor: accent.floor,
            boxShadow: `0 0 8px ${accent.floor}`,
          }}
        />
      </button>
    );
  };

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 pointer-events-none lg:hidden">
      {/* Grounded obsidian backdrop + tri-color ambient floor reflections */}
      <div
        className="relative mx-auto w-full px-2 sm:px-4 pt-3.5"
        style={{
          paddingBottom: 'max(10px, env(safe-area-inset-bottom))',
          background:
            'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(1,4,6,0.82) 32%, rgba(0,0,0,0.98) 100%)',
        }}
      >
        {/* Ambient Green / Blue / Red Floor Light Pool matching the artwork */}
        <div className="pointer-events-none mx-auto max-w-[540px] relative">
          <div
            className="absolute -bottom-2 left-[6%] h-6 w-[28%] rounded-full blur-xl opacity-75"
            style={{ background: 'radial-gradient(ellipse, #00ff66 0%, transparent 72%)' }}
          />
          <div
            className="absolute -bottom-2 left-[34%] h-7 w-[32%] rounded-full blur-xl opacity-85"
            style={{ background: 'radial-gradient(ellipse, #0099ff 0%, transparent 72%)' }}
          />
          <div
            className="absolute -bottom-2 right-[6%] h-6 w-[28%] rounded-full blur-xl opacity-75"
            style={{ background: 'radial-gradient(ellipse, #ff1744 0%, transparent 72%)' }}
          />
          {/* Subtle top diagonal neon wing flares */}
          <div
            className="absolute -top-3 left-[4%] h-1.5 w-[24%] rounded-full blur-sm opacity-65"
            style={{ background: 'linear-gradient(90deg, #00ff66, transparent)' }}
          />
          <div
            className="absolute -top-3 right-[4%] h-1.5 w-[24%] rounded-full blur-sm opacity-65"
            style={{ background: 'linear-gradient(270deg, #ff1744, transparent)' }}
          />
        </div>

        {/* Main Glass Capsule Navigation Shell */}
        <nav
          aria-label="Navigasi Utama GENVAR WORD"
          className="pointer-events-auto relative mx-auto flex h-[64px] w-full max-w-[520px] items-center justify-between rounded-full p-[2.2px] shadow-[0_10px_32px_rgba(0,0,0,0.85)]"
          style={{
            background:
              'linear-gradient(90deg, #00ff66 0%, #10b981 18%, #00d0ff 36%, #0066ff 52%, #b026ff 72%, #ff1744 90%, #ff4567 100%)',
          }}
        >
          {/* Outer diffused neon tube glow ring */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-[2px] -z-10 rounded-full opacity-75 blur-[6px]"
            style={{
              background:
                'linear-gradient(90deg, #00ff66 0%, #00b7ff 45%, #0055ff 55%, #ff1744 100%)',
            }}
          />

          {/* Inner dark glass chamber */}
          <div className="relative flex h-full w-full items-center rounded-full bg-gradient-to-b from-[#0a131a]/95 via-[#03070b]/98 to-[#010305] px-1 min-[390px]:px-1.5 sm:px-2.5 overflow-visible shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),inset_0_-2px_6px_rgba(0,0,0,0.9)]">
            {/* Inner subtle glass bevel ring */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-[2px] rounded-full border border-white/15"
            />
            {/* Top glossy tubular highlight */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-6 top-[2px] h-[35%] rounded-full bg-gradient-to-b from-white/14 to-transparent"
            />

            {/* Animated silk sheen sweep on tab switch */}
            <span
              key={sheenTick}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
            >
              <span className="gw-dock-sheen absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-transparent via-white/18 to-transparent skew-x-[-24deg]" />
            </span>

            {/* Slot 1: Beranda */}
            {renderSideTab('beranda', labels.beranda, <HomeDockIcon active={activeTab === 'beranda'} />)}

            {/* Vertical glowing divider */}
            <span
              aria-hidden="true"
              className="h-8 w-px shrink-0 bg-gradient-to-b from-transparent via-white/40 to-transparent"
            />

            {/* Slot 2: Toko */}
            {renderSideTab('toko', labels.toko, <ShopDockIcon active={activeTab === 'toko'} />)}

            {/* Vertical glowing divider */}
            <span
              aria-hidden="true"
              className="h-8 w-px shrink-0 bg-gradient-to-b from-transparent via-cyan-200/45 to-transparent"
            />

            {/* Slot 3: Center Raised Tri-Color Neon Orb (+) */}
            <div className="relative flex w-[62px] min-[390px]:w-[76px] sm:w-[86px] shrink-0 items-center justify-center">
              {/* Electric blue star-flare rays behind the orb */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute h-[72px] w-[72px] min-[390px]:h-[76px] min-[390px]:w-[76px] rounded-full blur-md opacity-70"
                style={{
                  background:
                    'radial-gradient(circle, rgba(0,174,255,0.65) 0%, rgba(0,255,118,0.22) 45%, transparent 72%)',
                }}
              />
              <button
                type="button"
                onClick={() => triggerTab('studio')}
                aria-label="Buat Konten Studio Kreator"
                aria-current={activeTab === 'studio' ? 'page' : undefined}
                className={`group relative z-20 flex h-[60px] w-[60px] min-[390px]:h-[68px] min-[390px]:w-[68px] sm:h-[74px] sm:w-[74px] items-center justify-center rounded-full -my-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-white select-none transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  activeTab === 'studio'
                    ? 'scale-105'
                    : 'hover:scale-[1.07] active:scale-95'
                } ${pulseKey?.id === 'studio' ? 'gw-dock-spring' : ''}`}
              >
                {/* Rotating / Glowing multi-color neon ring matching green-left, blue-center, red-right */}
                <span
                  aria-hidden="true"
                  className={`absolute inset-0 rounded-full p-[3px] shadow-[0_0_20px_rgba(0,136,255,0.75)] ${
                    pulseKey?.id === 'studio' ? 'gw-dock-orb-spin-fast' : 'gw-dock-orb-glow'
                  }`}
                  style={{
                    background:
                      'conic-gradient(from 180deg, #00ff66 0deg, #00e0ff 95deg, #0066ff 170deg, #ff1744 265deg, #00ff66 360deg)',
                  }}
                >
                  <span className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-b from-[#0f172a] via-[#04070d] to-[#010203] shadow-[inset_0_2px_6px_rgba(255,255,255,0.35),inset_0_-4px_10px_rgba(0,0,0,0.95)]" />
                </span>

                {/* Inner concentric glass ring */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[6px] rounded-full border border-white/30"
                />
                {/* Glossy crescent top reflection on orb */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 right-3 top-2 h-4 rounded-full bg-gradient-to-b from-white/25 to-transparent"
                />

                {/* Click shockwave ring */}
                {pulseKey?.id === 'studio' && (
                  <span
                    key={`orb-wave-${pulseKey.tick}`}
                    className="pointer-events-none absolute inset-0 rounded-full border-2 border-cyan-300 gw-dock-wave"
                  />
                )}

                {/* Crisp Glowing White + Cross SVG */}
                <svg
                  viewBox="0 0 32 32"
                  className={`relative z-10 h-8 w-8 transition-transform duration-300 ${
                    activeTab === 'studio' ? 'rotate-90' : 'group-hover:rotate-90'
                  }`}
                  aria-hidden="true"
                >
                  <path
                    d="M16 6.5 V25.5 M6.5 16 H25.5"
                    stroke="#ffffff"
                    strokeWidth="4"
                    strokeLinecap="round"
                    style={{ filter: 'drop-shadow(0 0 6px rgba(255,255,255,0.95))' }}
                  />
                </svg>
              </button>
            </div>

            {/* Vertical glowing divider */}
            <span
              aria-hidden="true"
              className="h-8 w-px shrink-0 bg-gradient-to-b from-transparent via-cyan-200/45 to-transparent"
            />

            {/* Slot 4: Kotak Masuk (with live unread badge) */}
            {renderSideTab(
              'pesan',
              labels.kotakMasuk,
              <InboxDockIcon active={activeTab === 'pesan'} />,
              unreadCount
            )}

            {/* Vertical glowing divider */}
            <span
              aria-hidden="true"
              className="h-8 w-px shrink-0 bg-gradient-to-b from-transparent via-white/40 to-transparent"
            />

            {/* Slot 5: Profil */}
            {renderSideTab('profil', labels.profil, <ProfileDockIcon active={activeTab === 'profil'} />)}
          </div>
        </nav>
      </div>
    </div>
  );
};
