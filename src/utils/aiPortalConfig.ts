export const OFFICIAL_AI_COPILOT_PNG =
  '/assets/aistudio/GENVAR-WORD-AI-CoPilot-Transparan_c8a0653a.png';

export const AI_PORTAL_ENABLED_KEY = 'gw_ai_portal_enabled_v1';
export const AI_PORTAL_SEEN_KEY = 'gw_ai_portal_seen_v1';

export type PortalScene = 1 | 2 | 3 | 4 | 5;
export type PortalMode = 'full' | 'short' | 'skip';

export interface PortalSchedule {
  scene2AtMs: number;
  scene3AtMs: number;
  scene4AtMs: number;
  scene5AtMs: number;
  doneAtMs: number;
}

export const FULL_PORTAL_SCHEDULE: PortalSchedule = {
  scene2AtMs: 950,
  scene3AtMs: 1950,
  scene4AtMs: 3250,
  scene5AtMs: 4750,
  doneAtMs: 5350,
};

export const SHORT_PORTAL_SCHEDULE: PortalSchedule = {
  scene2AtMs: 260,
  scene3AtMs: 560,
  scene4AtMs: 980,
  scene5AtMs: 1480,
  doneAtMs: 1850,
};

export const PORTAL_SCENE_META: Record<
  PortalScene,
  { id: string; label: string; headline: string; subline: string }
> = {
  1: {
    id: 'portal-emergence',
    label: 'Kemunculan Portal',
    headline: 'GENVAR WORD AI',
    subline: 'Dua maskot resmi bersiap membuka gerbang portal',
  },
  2: {
    id: 'robot-coordination',
    label: 'Koordinasi Robot',
    headline: 'Sinkronisasi Dual Robot GN',
    subline: 'Indikator energi portal menyala selaras',
  },
  3: {
    id: 'doors-open',
    label: 'Pintu Portal Terbuka',
    headline: 'Membuka Gerbang Kecerdasan',
    subline: 'Cahaya emerald & biru memancar dari ruang AI',
  },
  4: {
    id: 'ai-welcome',
    label: 'Ruang AI & Sambutan',
    headline: 'SELAMAT DATANG DI GENVAR AI',
    subline: 'Teman Cerdas untuk Menjelajahi Dunia.',
  },
  5: {
    id: 'enter-chat',
    label: 'Masuk Ruang Chat',
    headline: 'SELAMAT DATANG DI GENVAR AI',
    subline: 'Teman Cerdas untuk Menjelajahi Dunia.',
  },
};

export function resolvePortalMode(params: {
  isReplay: boolean;
  animationEnabled: boolean;
  hasSeenBefore: boolean;
  prefersReducedMotion: boolean;
}): PortalMode {
  if (params.prefersReducedMotion) return 'skip';
  if (params.isReplay) return 'full';
  if (!params.animationEnabled) return 'skip';
  return params.hasSeenBefore ? 'short' : 'full';
}

export function getPortalSchedule(mode: PortalMode): PortalSchedule {
  return mode === 'short' ? SHORT_PORTAL_SCHEDULE : FULL_PORTAL_SCHEDULE;
}

export function readPortalEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const raw = window.localStorage.getItem(AI_PORTAL_ENABLED_KEY);
    return raw === null ? true : raw === 'true';
  } catch {
    return true;
  }
}

export function writePortalEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(AI_PORTAL_ENABLED_KEY, enabled ? 'true' : 'false');
  } catch {
    // ignore storage quota errors
  }
}

export function readPortalSeen(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(AI_PORTAL_SEEN_KEY) === 'true';
  } catch {
    return false;
  }
}

export function markPortalSeen(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(AI_PORTAL_SEEN_KEY, 'true');
  } catch {
    // ignore storage quota errors
  }
}

export function getPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
