import React, { useCallback, useEffect, useRef, useState } from 'react';

interface DraggableFabProps {
  storageKey: string;
  defaultPos: { x: number; y: number };
  className?: string;
  ariaLabel: string;
  onClick: () => void;
  children: React.ReactNode;
}

/**
 * Smooth touch/mouse draggable floating action button.
 * - Clamps cleanly inside viewport safe margins on resize.
 * - Distinguishes tap/click from drag (>6px movement threshold).
 * - Persists user-chosen corner position in localStorage.
 */
export const DraggableFab: React.FC<DraggableFabProps> = ({
  storageKey,
  defaultPos,
  className = '',
  ariaLabel,
  onClick,
  children,
}) => {
  const ref = useRef<HTMLButtonElement | null>(null);
  const draggingRef = useRef(false);
  const movedRef = useRef(false);
  const originRef = useRef({ px: 0, py: 0, sx: 0, sy: 0 });

  const clamp = useCallback((x: number, y: number) => {
    const el = ref.current;
    const w = el?.offsetWidth || 56;
    const h = el?.offsetHeight || 56;
    const pad = 8;
    const maxX = Math.max(pad, window.innerWidth - w - pad);
    const maxY = Math.max(pad, window.innerHeight - h - pad);
    return {
      x: Math.min(Math.max(pad, x), maxX),
      y: Math.min(Math.max(pad, y), maxY),
    };
  }, []);

  const [pos, setPos] = useState<{ x: number; y: number }>(() => {
    if (typeof window === 'undefined') return defaultPos;
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved) as { x: number; y: number };
        if (typeof parsed.x === 'number' && typeof parsed.y === 'number') {
          return parsed;
        }
      }
    } catch {
      // ignore storage failure
    }
    return defaultPos;
  });

  useEffect(() => {
    const handleResize = () => {
      setPos((cur) => clamp(cur.x, cur.y));
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [clamp]);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    draggingRef.current = true;
    movedRef.current = false;
    originRef.current = {
      px: e.clientX,
      py: e.clientY,
      sx: pos.x,
      sy: pos.y,
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - originRef.current.px;
    const dy = e.clientY - originRef.current.py;
    if (Math.hypot(dx, dy) > 6) {
      movedRef.current = true;
    }
    if (movedRef.current) {
      setPos(clamp(originRef.current.sx + dx, originRef.current.sy + dy));
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    if (movedRef.current) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(pos));
      } catch {
        // ignore
      }
    } else {
      onClick();
    }
  };

  return (
    <button
      ref={ref}
      type="button"
      aria-label={ariaLabel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        draggingRef.current = false;
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
      style={{
        left: `${pos.x}px`,
        top: `${pos.y}px`,
        touchAction: 'none',
      }}
      className={`fixed cursor-grab active:cursor-grabbing select-none ${className}`}
    >
      {children}
    </button>
  );
};
