import { useCallback, useEffect, useState } from 'react';

export type DisplayProfile =
  | 'phone-sm'
  | 'phone'
  | 'tablet-portrait'
  | 'tablet-landscape'
  | 'laptop'
  | 'desktop'
  | 'ultrawide'
  | 'tv-cinema';

export type NavMode = 'bottom' | 'sidebar';

export interface DisplayState {
  profile: DisplayProfile;
  label: string;
  width: number;
  height: number;
  aspectRatio: number;
  dpr: number;
  orientation: 'portrait' | 'landscape';
  hasTouch: boolean;
  hasFinePointer: boolean;
  reducedMotion: boolean;
  isLowSpec: boolean;
  navMode: NavMode;
  isLargeScreen: boolean;
  isPresentation: boolean;
  isFullscreen: boolean;
}

const PROFILE_LABELS: Record<DisplayProfile, string> = {
  'phone-sm': 'Smartphone Kompak',
  phone: 'Smartphone',
  'tablet-portrait': 'Tablet Portrait',
  'tablet-landscape': 'Tablet Landscape',
  laptop: 'Laptop',
  desktop: 'Desktop PC',
  ultrawide: 'Monitor Ultrawide / Proyektor',
  'tv-cinema': 'Smart TV / Layar Bioskop',
};

export function classifyDisplay(
  width: number,
  height: number,
  isPresentation: boolean
): DisplayProfile {
  if (isPresentation || width >= 2560 || (width >= 1920 && height >= 1080 && width / Math.max(1, height) >= 1.7 && width >= 2200)) {
    return 'tv-cinema';
  }
  const aspect = width / Math.max(1, height);
  if (width >= 1920 || (width >= 1600 && aspect >= 2.1)) {
    return 'ultrawide';
  }
  if (width >= 1440) {
    return 'desktop';
  }
  if (width >= 1024) {
    return 'laptop';
  }
  if (width >= 640) {
    return width >= height ? 'tablet-landscape' : 'tablet-portrait';
  }
  if (width < 390) {
    return 'phone-sm';
  }
  return 'phone';
}

function readDeviceSnapshot(isPresentation: boolean): DisplayState {
  if (typeof window === 'undefined') {
    return {
      profile: 'phone',
      label: PROFILE_LABELS.phone,
      width: 412,
      height: 915,
      aspectRatio: 412 / 915,
      dpr: 1,
      orientation: 'portrait',
      hasTouch: true,
      hasFinePointer: false,
      reducedMotion: false,
      isLowSpec: false,
      navMode: 'bottom',
      isLargeScreen: false,
      isPresentation: false,
      isFullscreen: false,
    };
  }

  const width = Math.round(window.innerWidth);
  const height = Math.round(window.innerHeight);
  const aspectRatio = Number((width / Math.max(1, height)).toFixed(2));
  const dpr = Math.min(window.devicePixelRatio || 1, 4);
  const orientation: 'portrait' | 'landscape' = width >= height ? 'landscape' : 'portrait';
  const hasTouch =
    window.matchMedia?.('(pointer: coarse)').matches ||
    navigator.maxTouchPoints > 0;
  const hasFinePointer = window.matchMedia?.('(pointer: fine)').matches ?? false;
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  const cores = typeof navigator.hardwareConcurrency === 'number' ? navigator.hardwareConcurrency : 4;
  const mem =
    typeof (navigator as Navigator & { deviceMemory?: number }).deviceMemory === 'number'
      ? (navigator as Navigator & { deviceMemory?: number }).deviceMemory!
      : 4;
  const isLowSpec = width < 768 && (cores <= 4 || mem <= 3);

  const profile = classifyDisplay(width, height, isPresentation);
  const navMode: NavMode = width >= 1024 ? 'sidebar' : 'bottom';
  const isLargeScreen = profile === 'ultrawide' || profile === 'tv-cinema' || isPresentation;
  const isFullscreen = Boolean(document.fullscreenElement);

  return {
    profile,
    label: PROFILE_LABELS[profile],
    width,
    height,
    aspectRatio,
    dpr,
    orientation,
    hasTouch,
    hasFinePointer,
    reducedMotion,
    isLowSpec,
    navMode,
    isLargeScreen,
    isPresentation,
    isFullscreen,
  };
}

export function applyDisplayAttributes(state: DisplayState): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.dataset.gwDevice = state.profile;
  root.dataset.gwOrientation = state.orientation;
  root.dataset.gwNav = state.navMode;
  root.dataset.gwPresentation = state.isPresentation ? 'true' : 'false';
  root.dataset.gwLowSpec = state.isLowSpec ? 'true' : 'false';
  root.dataset.gwDpr = String(Math.round(state.dpr * 10) / 10);
}

export async function requestSafeFullscreen(enable: boolean): Promise<boolean> {
  if (typeof document === 'undefined') return false;
  try {
    if (enable) {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
        return true;
      }
      return Boolean(document.fullscreenElement);
    }
    if (document.fullscreenElement && document.exitFullscreen) {
      await document.exitFullscreen();
    }
    return false;
  } catch {
    // Graceful fallback when sandbox/iframe disallows Fullscreen API
    return enable;
  }
}

export function useDisplayEngine() {
  const [isPresentation, setIsPresentation] = useState(false);
  const [state, setState] = useState<DisplayState>(() => readDeviceSnapshot(false));

  const sync = useCallback((presentationFlag: boolean) => {
    const next = readDeviceSnapshot(presentationFlag);
    applyDisplayAttributes(next);
    setState(next);
  }, []);

  useEffect(() => {
    sync(isPresentation);

    let rafId = 0;
    const onResize = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => sync(isPresentation));
    };

    const onFullscreenChange = () => {
      sync(isPresentation);
    };

    const mqMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const mqPointer = window.matchMedia?.('(pointer: fine)');

    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('orientationchange', onResize, { passive: true });
    document.addEventListener('fullscreenchange', onFullscreenChange);
    mqMotion?.addEventListener?.('change', onResize);
    mqPointer?.addEventListener?.('change', onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      mqMotion?.removeEventListener?.('change', onResize);
      mqPointer?.removeEventListener?.('change', onResize);
    };
  }, [isPresentation, sync]);

  const togglePresentation = useCallback(async () => {
    const nextFlag = !isPresentation;
    setIsPresentation(nextFlag);
    await requestSafeFullscreen(nextFlag);
    sync(nextFlag);
    return nextFlag;
  }, [isPresentation, sync]);

  const exitPresentation = useCallback(async () => {
    setIsPresentation(false);
    await requestSafeFullscreen(false);
    sync(false);
  }, [sync]);

  return {
    display: state,
    togglePresentation,
    exitPresentation,
  };
}
