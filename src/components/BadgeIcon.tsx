import React, { useId } from 'react';
import type { BadgeItem } from '../types';

interface BadgeIconProps {
  badge: BadgeItem;
  size?: number;
  className?: string;
}

export const BadgeIcon: React.FC<BadgeIconProps> = ({ badge, size = 20, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const gradId = `b-grad-${uid}-${badge.id}`;
  const isRainbow = badge.colorGroup === 'Pelangi';
  const strokeColor =
    badge.style === 'neon'
      ? badge.secondaryColor
      : badge.style === 'halo'
      ? '#ffffff'
      : badge.style === 'metallic'
      ? '#e2e8f0'
      : 'rgba(255,255,255,0.45)';

  const strokeWidth = badge.style === 'neon' ? 1.8 : badge.style === 'halo' ? 1.6 : 1.1;

  const renderShape = () => {
    const fillAttr = badge.style === 'neon' ? '#0f172a' : `url(#${gradId})`;
    switch (badge.shape) {
      case 'rosette':
        return (
          <path
            d="M12 1.8l2.2 1.9 2.9-.4 1 2.7 2.8.9-.4 2.9L22.2 12l-1.7 2.2.4 2.9-2.8.9-1 2.7-2.9-.4L12 22.2l-2.2-1.9-2.9.4-1-2.7-2.8-.9.4-2.9L1.8 12l1.7-2.2-.4-2.9 2.8-.9 1-2.7 2.9.4L12 1.8z"
            fill={fillAttr}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
          />
        );
      case 'shield':
        return (
          <path
            d="M12 2L4.2 5.2v6.1c0 5 3.3 9.2 7.8 10.7 4.5-1.5 7.8-5.7 7.8-10.7V5.2L12 2z"
            fill={fillAttr}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
        );
      case 'hexagon':
        return (
          <path
            d="M12 2l8.5 4.9v9.8L12 21.6l-8.5-4.9V6.9L12 2z"
            fill={fillAttr}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
        );
      case 'diamond':
        return (
          <path
            d="M12 1.8L22 12 12 22.2 2 12 12 1.8z"
            fill={fillAttr}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
        );
      default:
        return (
          <circle
            cx="12"
            cy="12"
            r="9.8"
            fill={fillAttr}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
          />
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      role="img"
      aria-label={`Lencana ${badge.name}`}
    >
      <defs>
        {isRainbow ? (
          <linearGradient id={gradId} x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="35%" stopColor="#3b82f6" />
            <stop offset="70%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#f43f5e" />
          </linearGradient>
        ) : (
          <linearGradient id={gradId} x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={badge.secondaryColor} />
            <stop offset="100%" stopColor={badge.primaryColor} />
          </linearGradient>
        )}
      </defs>
      {badge.style === 'halo' && (
        <circle cx="12" cy="12" r="11" stroke={badge.secondaryColor} strokeOpacity="0.45" strokeWidth="1.5" />
      )}
      {renderShape()}
      <path
        d="M7.6 12.2l2.9 2.9 5.9-6"
        stroke={badge.style === 'neon' ? badge.secondaryColor : badge.checkColor}
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};
