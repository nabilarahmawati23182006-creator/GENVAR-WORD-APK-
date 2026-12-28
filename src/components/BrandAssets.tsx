import React from 'react';

interface LogoProps {
  size?: number;
  className?: string;
  showText?: boolean;
  showSubtext?: boolean;
  idSuffix?: string;
}

/**
 * Glossy metallic GN monogram matching the PT GENVAR WORD visual kit:
 * Emerald Green G -> Crimson Red inner stroke -> Electric Blue N with soft neon glow.
 */
export const GnMonogram: React.FC<LogoProps> = ({
  size = 96,
  className = '',
  showText = false,
  showSubtext = false,
  idSuffix = 'main',
}) => {
  const gGrad = `gw-g-${idSuffix}`;
  const nGrad = `gw-n-${idSuffix}`;
  const chromeGrad = `gw-chrome-${idSuffix}`;
  const glowId = `gw-glow-${idSuffix}`;

  return (
    <div className={`inline-flex flex-col items-center select-none ${className}`}>
      <svg
        width={size}
        height={Math.round(size * 0.72)}
        viewBox="0 0 220 158"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Logo Monogram GN GENVAR WORD"
      >
        <defs>
          <linearGradient id={gGrad} x1="16" y1="18" x2="112" y2="142" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="48%" stopColor="#059669" />
            <stop offset="76%" stopColor="#065f46" />
            <stop offset="100%" stopColor="#dc2626" />
          </linearGradient>
          <linearGradient id={nGrad} x1="100" y1="18" x2="206" y2="142" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f43f5e" />
            <stop offset="34%" stopColor="#dc2626" />
            <stop offset="68%" stopColor="#2563eb" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
          <linearGradient id={chromeGrad} x1="0" y1="0" x2="0" y2="158" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#cbd5e1" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#e2e8f0" stopOpacity="0.85" />
          </linearGradient>
          <filter id={glowId} x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g filter={`url(#${glowId})`}>
          {/* Letter G */}
          <path
            d="M104 42C94 27 79 19 60 19C29 19 10 42 10 79C10 116 30 139 63 139C82 139 98 131 108 118V70H59V93H83V109C77 114 71 116 63 116C45 116 35 102 35 79C35 56 46 42 63 42C73 42 81 47 86 55L104 42Z"
            fill={`url(#${gGrad})`}
            stroke={`url(#${chromeGrad})`}
            strokeWidth="4.2"
            strokeLinejoin="round"
          />
          {/* Glossy highlight on G arc */}
          <path
            d="M27 65C30 43 44 30 62 30C73 30 82 34 89 41"
            stroke="white"
            strokeOpacity="0.45"
            strokeWidth="4"
            strokeLinecap="round"
          />

          {/* Letter N */}
          <path
            d="M114 136V22H138L180 92V22H206V136H182L140 66V136H114Z"
            fill={`url(#${nGrad})`}
            stroke={`url(#${chromeGrad})`}
            strokeWidth="4.2"
            strokeLinejoin="round"
          />
          {/* Glossy highlight on N */}
          <path
            d="M126 32V120M194 32V120"
            stroke="white"
            strokeOpacity="0.32"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        </g>
      </svg>

      {showText && (
        <div className="mt-1 text-center leading-tight">
          <div className="font-display text-2xl sm:text-3xl font-extrabold tracking-[0.14em] text-white drop-shadow-[0_2px_12px_rgba(16,185,129,0.5)]">
            GENVAR WORD
          </div>
          {showSubtext && (
            <div className="mt-0.5 text-xs sm:text-sm font-medium tracking-[0.06em] text-emerald-200/90">
              from PT GENVAR WORD
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/**
 * 3D-shaded vector robot mascot (emerald waving OR blue/red thumbs-up)
 * inspired by the PT GENVAR WORD PDF mascot pair.
 */
export const RobotMascot: React.FC<{
  variant?: 'emerald' | 'blue';
  size?: number;
  className?: string;
}> = ({ variant = 'emerald', size = 156, className = '' }) => {
  const isEmerald = variant === 'emerald';
  const mainColor = isEmerald ? '#059669' : '#2563eb';
  const darkColor = isEmerald ? '#064e3b' : '#1e3a8a';
  const lightColor = isEmerald ? '#34d399' : '#60a5fa';
  const trimColor = isEmerald ? '#047857' : '#e11d48';
  const eyeColor = isEmerald ? '#6ee7b7' : '#7dd3fc';
  const gid = `bot-${variant}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 180 190"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={isEmerald ? 'Maskot Robot Hijau GENVAR WORD melambaikan tangan' : 'Maskot Robot Biru GENVAR WORD memberi acungan jempol'}
    >
      <defs>
        <linearGradient id={`${gid}-armor`} x1="45" y1="20" x2="135" y2="170" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={lightColor} />
          <stop offset="50%" stopColor={mainColor} />
          <stop offset="100%" stopColor={darkColor} />
        </linearGradient>
        <linearGradient id={`${gid}-white`} x1="50" y1="30" x2="130" y2="150" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>
        <radialGradient id={`${gid}-visor`} cx="50%" cy="42%" r="55%">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#020617" />
        </radialGradient>
        <filter id={`${gid}-eyeGlow`} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Soft ground shadow */}
      <ellipse cx="90" cy="178" rx="44" ry="8" fill="black" fillOpacity="0.35" />

      {/* Legs */}
      <g>
        <rect x="64" y="138" width="18" height="28" rx="8" fill={`url(#${gid}-white)`} stroke={darkColor} strokeWidth="2.5" />
        <rect x="98" y="138" width="18" height="28" rx="8" fill={`url(#${gid}-white)`} stroke={darkColor} strokeWidth="2.5" />
        <path d="M56 168C56 161 63 158 73 158C82 158 87 161 87 168V174H56V168Z" fill={`url(#${gid}-armor)`} stroke="#e2e8f0" strokeWidth="2" />
        <path d="M93 168C93 161 98 158 107 158C117 158 124 161 124 168V174H93V168Z" fill={`url(#${gid}-armor)`} stroke="#e2e8f0" strokeWidth="2" />
        <rect x="62" y="167" width="18" height="4" rx="2" fill={trimColor} />
        <rect x="100" y="167" width="18" height="4" rx="2" fill={trimColor} />
      </g>

      {/* Right arm (static friendly) */}
      <g>
        <rect x="118" y="96" width="18" height="36" rx="9" transform="rotate(-14 118 96)" fill={`url(#${gid}-white)`} stroke={darkColor} strokeWidth="2.2" />
        <circle cx="132" cy="133" r="9" fill={`url(#${gid}-armor)`} stroke="#e2e8f0" strokeWidth="2" />
      </g>

      {/* Left arm (waving for emerald robot!) */}
      <g className={isEmerald ? 'gw-wave-arm' : ''}>
        <rect x="44" y="64" width="17" height="40" rx="8.5" transform="rotate(-24 44 64)" fill={`url(#${gid}-white)`} stroke={darkColor} strokeWidth="2.2" />
        <circle cx="44" cy="63" r="10" fill={`url(#${gid}-armor)`} stroke="#e2e8f0" strokeWidth="2" />
        {isEmerald ? (
          <g stroke="#e2e8f0" strokeWidth="2" strokeLinecap="round">
            <line x1="39" y1="53" x2="36" y2="45" />
            <line x1="44" y1="51" x2="43" y2="42" />
            <line x1="49" y1="53" x2="51" y2="45" />
          </g>
        ) : (
          <path d="M40 53L40 44C40 41 46 41 46 44V53" fill={lightColor} stroke="#e2e8f0" strokeWidth="2" strokeLinecap="round" />
        )}
      </g>

      {/* Torso */}
      <rect x="59" y="94" width="62" height="50" rx="18" fill={`url(#${gid}-white)`} stroke={darkColor} strokeWidth="2.5" />
      <path d="M64 104C64 98 70 95 90 95C110 95 116 98 116 104V120H64V104Z" fill={`url(#${gid}-armor)`} />
      {/* Glowing chest core */}
      <circle cx="90" cy="112" r="9" fill="#0f172a" stroke="#e2e8f0" strokeWidth="2" />
      <circle cx="90" cy="112" r="5" fill={eyeColor} filter={`url(#${gid}-eyeGlow)`} />
      {/* Belt detail */}
      <rect x="70" y="131" width="40" height="7" rx="3.5" fill={trimColor} />

      {/* Head */}
      <g>
        {/* Antennae */}
        <line x1="56" y1="42" x2="46" y2="20" stroke={trimColor} strokeWidth="4" strokeLinecap="round" />
        <circle cx="46" cy="18" r="5.5" fill={lightColor} stroke="#ffffff" strokeWidth="1.5" />
        <line x1="124" y1="42" x2="134" y2="20" stroke={trimColor} strokeWidth="4" strokeLinecap="round" />
        <circle cx="134" cy="18" r="5.5" fill={lightColor} stroke="#ffffff" strokeWidth="1.5" />

        {/* Ear cups */}
        <rect x="38" y="47" width="12" height="28" rx="6" fill={`url(#${gid}-armor)`} stroke="#e2e8f0" strokeWidth="2" />
        <rect x="130" y="47" width="12" height="28" rx="6" fill={`url(#${gid}-armor)`} stroke="#e2e8f0" strokeWidth="2" />

        {/* Helmet outer shell */}
        <rect x="46" y="28" width="88" height="62" rx="28" fill={`url(#${gid}-white)`} stroke={darkColor} strokeWidth="2.8" />
        {/* Helmet crown stripe */}
        <path d="M68 29C76 26 104 26 112 29L108 40H72L68 29Z" fill={`url(#${gid}-armor)`} />
        {/* Visor */}
        <rect x="56" y="42" width="68" height="36" rx="16" fill={`url(#${gid}-visor)`} stroke={lightColor} strokeWidth="2" />

        {/* Visor glossy reflection */}
        <path d="M66 49C74 45 94 45 104 48" stroke="white" strokeOpacity="0.3" strokeWidth="2.5" strokeLinecap="round" />

        {/* Friendly glowing eyes */}
        <g filter={`url(#${gid}-eyeGlow)`}>
          <ellipse cx="76" cy="60" rx="8" ry="9" fill={eyeColor} />
          <ellipse cx="104" cy="60" rx="8" ry="9" fill={eyeColor} />
          <circle cx="78" cy="57" r="2.5" fill="#ffffff" />
          <circle cx="106" cy="57" r="2.5" fill="#ffffff" />
        </g>

        {/* Happy smile arc */}
        <path d="M83 70C86 73 94 73 97 70" stroke={eyeColor} strokeWidth="2.4" strokeLinecap="round" />
      </g>
    </svg>
  );
};

/**
 * Spinning 3D-style Gold Coin icon SVG.
 */
export const GoldCoinSvg: React.FC<{ size?: number; className?: string }> = ({
  size = 44,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role="img"
    aria-label="Koin Emas GENVAR WORD"
  >
    <defs>
      <radialGradient id="coin-face" cx="38%" cy="32%" r="68%">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="45%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#92400e" />
      </radialGradient>
      <linearGradient id="coin-rim" x1="0" y1="0" x2="64" y2="64">
        <stop offset="0%" stopColor="#fde047" />
        <stop offset="50%" stopColor="#d97706" />
        <stop offset="100%" stopColor="#fef08a" />
      </linearGradient>
    </defs>
    <circle cx="32" cy="32" r="30" fill="url(#coin-rim)" />
    <circle cx="32" cy="32" r="25" fill="url(#coin-face)" stroke="#fef3c7" strokeWidth="1.8" />
    <circle cx="32" cy="32" r="20" stroke="#92400e" strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="3 2" />
    <text
      x="32"
      y="39"
      textAnchor="middle"
      fill="#78350f"
      fontSize="19"
      fontWeight="800"
      fontFamily="Outfit, sans-serif"
    >
      GN
    </text>
  </svg>
);

/**
 * Official-style Social Provider Vector Icons
 */
export const SocialProviderIcon: React.FC<{
  provider: 'google' | 'facebook' | 'instagram' | 'youtube' | 'whatsapp' | 'gmail' | 'tiktok';
  size?: number;
}> = ({ provider, size = 22 }) => {
  switch (provider) {
    case 'google':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
        </svg>
      );
    case 'facebook':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#1877F2" />
          <path fill="#fff" d="M13.3 19v-6.3h2.1l.3-2.5h-2.4V8.6c0-.7.2-1.2 1.2-1.2h1.3V5.2c-.2 0-1-.1-1.9-.1-1.9 0-3.2 1.2-3.2 3.3v1.8H8.6v2.5h2.1V19h2.6z" />
        </svg>
      );
    case 'instagram':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <defs>
            <linearGradient id="ig-g" x1="0" y1="24" x2="24" y2="0">
              <stop offset="0%" stopColor="#f58529" />
              <stop offset="50%" stopColor="#dd2a7b" />
              <stop offset="100%" stopColor="#515bd4" />
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="20" height="20" rx="5.5" fill="url(#ig-g)" />
          <circle cx="12" cy="12" r="4.2" fill="none" stroke="#fff" strokeWidth="1.9" />
          <circle cx="17.2" cy="6.8" r="1.2" fill="#fff" />
        </svg>
      );
    case 'youtube':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <rect x="1.5" y="4.5" width="21" height="15" rx="4.2" fill="#FF0000" />
          <polygon points="10,8.7 16,12 10,15.3" fill="#fff" />
        </svg>
      );
    case 'whatsapp':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#25D366" />
          <path
            fill="#fff"
            d="M16.9 14.3c-.3-.1-1.6-.8-1.9-.9-.3-.1-.4-.1-.6.1-.2.3-.7.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.4-2.3-1.4-.8-.8-1.4-1.7-1.6-2-.2-.3 0-.4.1-.6l.4-.5c.1-.2.2-.3.3-.4.1-.2 0-.3 0-.5l-.8-2c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s1 2.6 1.1 2.7c.1.2 1.9 2.9 4.5 4 2.7 1.1 2.7.8 3.2.7.5-.1 1.6-.6 1.8-1.3.2-.6.2-1.2.1-1.3-.1-.1-.2-.2-.5-.3z"
          />
        </svg>
      );
    case 'gmail':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <rect x="2" y="4.5" width="20" height="15" rx="2.5" fill="#fff" stroke="#e2e8f0" strokeWidth="1" />
          <path fill="#EA4335" d="M2 7l10 7 10-7v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7z" fillOpacity="0.12" />
          <path fill="none" stroke="#EA4335" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" d="M3 6.5l9 6.5 9-6.5" />
          <path fill="#4285F4" d="M2 7.2h2.8v11.6H3a1 1 0 0 1-1-1V7.2z" />
          <path fill="#34A853" d="M19.2 7.2H22v10.6a1 1 0 0 1-1 1h-1.8V7.2z" />
        </svg>
      );
    case 'tiktok':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="5" fill="#0f172a" />
          <path
            fill="#25F4EE"
            d="M14.4 6.2c.5 1 1.4 1.8 2.6 2v2c-1-.1-1.9-.4-2.6-.9v4.2a3.7 3.7 0 1 1-3.1-3.6v2.1a1.7 1.7 0 1 0 1.2 1.6V6.2h1.9z"
            transform="translate(-0.5, 0.3)"
          />
          <path
            fill="#FE2C55"
            d="M14.4 6.2c.5 1 1.4 1.8 2.6 2v2c-1-.1-1.9-.4-2.6-.9v4.2a3.7 3.7 0 1 1-3.1-3.6v2.1a1.7 1.7 0 1 0 1.2 1.6V6.2h1.9z"
            transform="translate(0.5, -0.3)"
          />
          <path
            fill="#ffffff"
            d="M14.4 6.2c.5 1 1.4 1.8 2.6 2v2c-1-.1-1.9-.4-2.6-.9v4.2a3.7 3.7 0 1 1-3.1-3.6v2.1a1.7 1.7 0 1 0 1.2 1.6V6.2h1.9z"
          />
        </svg>
      );
  }
};

/**
 * Indonesian Bank & E-Wallet Authentic Vector Emblem Cards
 */
export const BankLogoSvg: React.FC<{ id: string; className?: string }> = ({ id, className = '' }) => {
  switch (id) {
    case 'bca':
      return (
        <svg viewBox="0 0 88 34" className={`h-6 w-auto ${className}`} aria-label="Bank BCA">
          <rect width="88" height="34" rx="6" fill="#0060AF" />
          <circle cx="17" cy="17" r="7" fill="#fff" fillOpacity="0.22" />
          <path d="M13 17a4 4 0 1 1 8 0" stroke="#fff" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <text x="53" y="23" textAnchor="middle" fill="#fff" fontSize="15" fontWeight="800" fontFamily="Outfit, sans-serif">BCA</text>
        </svg>
      );
    case 'bri':
      return (
        <svg viewBox="0 0 88 34" className={`h-6 w-auto ${className}`} aria-label="Bank BRI">
          <rect width="88" height="34" rx="6" fill="#00529C" />
          <rect x="0" y="27" width="88" height="7" rx="3" fill="#F36F21" />
          <text x="44" y="21" textAnchor="middle" fill="#fff" fontSize="15" fontWeight="800" fontFamily="Outfit, sans-serif">BRI</text>
        </svg>
      );
    case 'bni':
      return (
        <svg viewBox="0 0 88 34" className={`h-6 w-auto ${className}`} aria-label="Bank BNI">
          <rect width="88" height="34" rx="6" fill="#005E6A" />
          <rect x="0" y="27" width="88" height="7" rx="3" fill="#F15A22" />
          <text x="44" y="21" textAnchor="middle" fill="#fff" fontSize="15" fontWeight="800" fontFamily="Outfit, sans-serif">BNI</text>
        </svg>
      );
    case 'mandiri':
      return (
        <svg viewBox="0 0 96 34" className={`h-6 w-auto ${className}`} aria-label="Bank Mandiri">
          <rect width="96" height="34" rx="6" fill="#003D79" />
          <path d="M12 10 Q48 2 84 10" stroke="#FDB913" strokeWidth="3.2" fill="none" strokeLinecap="round" />
          <text x="48" y="24" textAnchor="middle" fill="#fff" fontSize="13.5" fontWeight="800" fontFamily="Outfit, sans-serif">mandiri</text>
        </svg>
      );
    case 'dana':
      return (
        <svg viewBox="0 0 88 34" className={`h-6 w-auto ${className}`} aria-label="DANA">
          <rect width="88" height="34" rx="6" fill="#118EEA" />
          <text x="44" y="22.5" textAnchor="middle" fill="#fff" fontSize="15" fontWeight="800" fontFamily="Outfit, sans-serif">DANA</text>
        </svg>
      );
    case 'ovo':
      return (
        <svg viewBox="0 0 88 34" className={`h-6 w-auto ${className}`} aria-label="OVO">
          <rect width="88" height="34" rx="6" fill="#4C3494" />
          <text x="44" y="22.5" textAnchor="middle" fill="#fff" fontSize="15" fontWeight="800" fontFamily="Outfit, sans-serif">OVO</text>
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 88 34" className={`h-6 w-auto ${className}`} aria-label="GoPay">
          <rect width="88" height="34" rx="6" fill="#00AED6" />
          <circle cx="16" cy="17" r="6" fill="#00AA13" />
          <circle cx="16" cy="17" r="2.5" fill="#fff" />
          <text x="53" y="22.5" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="800" fontFamily="Outfit, sans-serif">GoPay</text>
        </svg>
      );
  }
};
