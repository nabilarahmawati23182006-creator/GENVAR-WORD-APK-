import type React from 'react';
import { useRef, useState } from 'react';
import { detectSwipeDirection } from '../utils/profileWalletHelpers';

interface SmartSwipeOptions {
  enabled: boolean;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  reducedMotion?: boolean;
}

/**
 * Checks whether an element or its ancestors intentionally scroll horizontally
 * or handle their own touch gestures (inputs, sliders, carousels, dialogs).
 */
function shouldIgnoreSwipeTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.closest('input, textarea, select, [role="slider"], [data-no-swipe="true"]')) {
    return true;
  }
  let el: HTMLElement | null = target;
  while (el && el !== document.body) {
    const style = window.getComputedStyle(el);
    if (
      (style.overflowX === 'auto' || style.overflowX === 'scroll') &&
      el.scrollWidth > el.clientWidth + 4
    ) {
      return true;
    }
    el = el.parentElement;
  }
  return false;
}

/**
 * Smart horizontal finger-swipe navigation hook.
 * Follows the finger smoothly without interfering with vertical scroll or horizontal carousels.
 */
export function useSmartSwipeNav({
  enabled,
  onSwipeLeft,
  onSwipeRight,
  reducedMotion,
}: SmartSwipeOptions) {
  const startRef = useRef<{ x: number; y: number; t: number; locked: 'x' | 'y' | null } | null>(null);
  const [dragOffsetX, setDragOffsetX] = useState(0);

  const onTouchStart = (e: React.TouchEvent) => {
    if (!enabled || e.touches.length !== 1) return;
    if (shouldIgnoreSwipeTarget(e.target)) return;
    const t = e.touches[0];
    startRef.current = { x: t.clientX, y: t.clientY, t: Date.now(), locked: null };
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (!enabled || !startRef.current || e.touches.length !== 1) return;
    const t = e.touches[0];
    const dx = t.clientX - startRef.current.x;
    const dy = t.clientY - startRef.current.y;
    if (!startRef.current.locked) {
      if (Math.abs(dy) > 12 && Math.abs(dy) >= Math.abs(dx)) {
        startRef.current.locked = 'y';
      } else if (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.35) {
        startRef.current.locked = 'x';
      }
    }
    if (startRef.current.locked === 'x' && !reducedMotion) {
      const clamped = Math.max(-72, Math.min(72, dx * 0.45));
      setDragOffsetX(clamped);
    }
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (!enabled || !startRef.current) {
      setDragOffsetX(0);
      return;
    }
    const touch = e.changedTouches[0];
    const dx = touch.clientX - startRef.current.x;
    const dy = touch.clientY - startRef.current.y;
    const durationMs = Date.now() - startRef.current.t;
    const locked = startRef.current.locked;
    startRef.current = null;
    setDragOffsetX(0);

    if (locked === 'y') return;
    const dir = detectSwipeDirection({ dx, dy, durationMs });
    if (dir === 'left') onSwipeLeft?.();
    else if (dir === 'right') onSwipeRight?.();
  };

  const dragStyle: React.CSSProperties =
    dragOffsetX !== 0 && !reducedMotion
      ? { transform: `translateX(${dragOffsetX}px)`, transition: 'none' }
      : {};

  return {
    handlers: { onTouchStart, onTouchMove, onTouchEnd },
    dragStyle,
  };
}
