export const BIRTHDAY_PREFS_STORAGE_KEY = 'gw_birthday_2026_prefs_v1';
export const BIRTHDAY_LAST_SEEN_KEY = 'gw_birthday_2026_last_seen_v1';

export const DEFAULT_BIRTHDAY_NARRATION = `Halo, sahabat GENVAR WORD!
Selamat datang di perayaan spesial GENVAR WORD!
Hari ini merupakan momen yang sangat istimewa. Pada tanggal 23 Desember 2026, kita merayakan hari ulang tahun yang penuh kebahagiaan sekaligus suasana perayaan Tahun Baru.
Mari kita sambut kebahagiaan, harapan baru, persahabatan, dan perjalanan yang lebih baik.
Terima kasih telah menjadi bagian dari keluarga besar GENVAR WORD.
Semoga setiap langkah membawa keberhasilan, setiap impian menemukan jalannya, dan setiap hari dipenuhi kebahagiaan.
Selamat ulang tahun dan selamat merayakan bersama!
Salam hangat dari GENVAR WORD!`;

export type CelebrationFrequency = 'setiap_klik' | 'sekali_sehari';
export type NarrationLang = 'id-ID' | 'en-US';

export interface BirthdayCelebrationPrefs {
  enabled: boolean;
  scheduleLabel: string;
  durationSec: number;
  narrationText: string;
  narrationLang: NarrationLang;
  musicEnabled: boolean;
  fireworksEnabled: boolean;
  confettiEnabled: boolean;
  narrationEnabled: boolean;
  volume: number; // 0..1
  frequency: CelebrationFrequency;
}

export const DEFAULT_BIRTHDAY_PREFS: BirthdayCelebrationPrefs = {
  enabled: true,
  scheduleLabel: '23 Desember 2026 – Tahun Baru 2026/2027',
  durationSec: 45,
  narrationText: DEFAULT_BIRTHDAY_NARRATION,
  narrationLang: 'id-ID',
  musicEnabled: true,
  fireworksEnabled: true,
  confettiEnabled: true,
  narrationEnabled: true,
  volume: 0.65,
  frequency: 'setiap_klik',
};

export function splitNarrationSentences(text: string): string[] {
  return text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function normalizeBirthdayPrefs(
  raw: Partial<BirthdayCelebrationPrefs> | null | undefined
): BirthdayCelebrationPrefs {
  if (!raw) return { ...DEFAULT_BIRTHDAY_PREFS };
  const clampedVolume =
    typeof raw.volume === 'number' && Number.isFinite(raw.volume)
      ? Math.min(1, Math.max(0, raw.volume))
      : DEFAULT_BIRTHDAY_PREFS.volume;
  const clampedDuration =
    typeof raw.durationSec === 'number' && Number.isFinite(raw.durationSec)
      ? Math.min(180, Math.max(10, Math.round(raw.durationSec)))
      : DEFAULT_BIRTHDAY_PREFS.durationSec;

  return {
    enabled: typeof raw.enabled === 'boolean' ? raw.enabled : DEFAULT_BIRTHDAY_PREFS.enabled,
    scheduleLabel:
      typeof raw.scheduleLabel === 'string' && raw.scheduleLabel.trim()
        ? raw.scheduleLabel.trim()
        : DEFAULT_BIRTHDAY_PREFS.scheduleLabel,
    durationSec: clampedDuration,
    narrationText:
      typeof raw.narrationText === 'string' && raw.narrationText.trim()
        ? raw.narrationText.trim()
        : DEFAULT_BIRTHDAY_PREFS.narrationText,
    narrationLang: raw.narrationLang === 'en-US' ? 'en-US' : 'id-ID',
    musicEnabled:
      typeof raw.musicEnabled === 'boolean' ? raw.musicEnabled : DEFAULT_BIRTHDAY_PREFS.musicEnabled,
    fireworksEnabled:
      typeof raw.fireworksEnabled === 'boolean'
        ? raw.fireworksEnabled
        : DEFAULT_BIRTHDAY_PREFS.fireworksEnabled,
    confettiEnabled:
      typeof raw.confettiEnabled === 'boolean'
        ? raw.confettiEnabled
        : DEFAULT_BIRTHDAY_PREFS.confettiEnabled,
    narrationEnabled:
      typeof raw.narrationEnabled === 'boolean'
        ? raw.narrationEnabled
        : DEFAULT_BIRTHDAY_PREFS.narrationEnabled,
    volume: clampedVolume,
    frequency: raw.frequency === 'sekali_sehari' ? 'sekali_sehari' : 'setiap_klik',
  };
}

export function readBirthdayPrefs(): BirthdayCelebrationPrefs {
  try {
    const raw = localStorage.getItem(BIRTHDAY_PREFS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_BIRTHDAY_PREFS };
    return normalizeBirthdayPrefs(JSON.parse(raw) as Partial<BirthdayCelebrationPrefs>);
  } catch {
    return { ...DEFAULT_BIRTHDAY_PREFS };
  }
}

export function writeBirthdayPrefs(prefs: BirthdayCelebrationPrefs): void {
  try {
    localStorage.setItem(BIRTHDAY_PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}

export function pickPreferredVoice<T extends { lang: string; name: string }>(
  voices: T[],
  targetLang: NarrationLang
): T | null {
  if (voices.length === 0) return null;
  const prefix = targetLang.slice(0, 2).toLowerCase();
  const exact = voices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase());
  if (exact) return exact;
  const sameLang = voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
  if (sameLang) return sameLang;
  return voices[0];
}

export function buildCelebrationShareText(): string {
  return 'SELAMAT ULANG TAHUN! 23 DESEMBER 2026 & SELAMAT TAHUN BARU 2026! Semoga kebahagiaan, kedamaian, kesehatan, dan kesuksesan selalu menyertai kita semua. Rayakan bersama GENVAR WORD!';
}

/**
 * Lightweight Web Audio API celebratory chime & birthday melody engine
 * with smooth auto-ducking while the narrator speaks.
 */
class CelebrationAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicTimer: number | null = null;
  private noteIndex = 0;
  private baseVolume = 0.65;
  private isDucked = false;
  private isMuted = false;

  // Uplifting warm pentatonic birthday/celebration motif (Hz)
  private readonly melody = [
    261.63, 261.63, 293.66, 261.63, 349.23, 329.63,
    261.63, 261.63, 293.66, 261.63, 392.0, 349.23,
    261.63, 261.63, 523.25, 440.0, 349.23, 329.63, 293.66,
    466.16, 466.16, 440.0, 349.23, 392.0, 349.23,
  ];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.effectiveGain();
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private effectiveGain(): number {
    if (this.isMuted) return 0;
    const duckFactor = this.isDucked ? 0.28 : 1;
    return Math.min(0.45, Math.max(0, this.baseVolume * 0.26 * duckFactor));
  }

  private applyGain(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(this.effectiveGain(), now, 0.14);
  }

  unlock(): void {
    this.ensureContext();
  }

  setVolume(vol: number): void {
    this.baseVolume = Math.min(1, Math.max(0, vol));
    this.applyGain();
  }

  setMuted(muted: boolean): void {
    this.isMuted = muted;
    this.applyGain();
  }

  setDucked(ducked: boolean): void {
    this.isDucked = ducked;
    this.applyGain();
  }

  playChime(freq: number, duration = 0.55): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isMuted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const env = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(0.6, now + 0.03);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(env);
    osc2.connect(env);
    env.connect(this.masterGain);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + duration + 0.04);
    osc2.stop(now + duration + 0.04);
  }

  playCelebrationBell(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isMuted) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      window.setTimeout(() => this.playChime(f, 0.75), idx * 90);
    });
  }

  playFireworkPop(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isMuted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(170, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.2);
    env.gain.setValueAtTime(0.35, now);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(env);
    env.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  startMusic(): void {
    this.stopMusic();
    this.ensureContext();
    this.noteIndex = 0;
    this.playChime(this.melody[0], 0.58);
    this.noteIndex = 1;
    this.musicTimer = window.setInterval(() => {
      if (this.isMuted) return;
      const freq = this.melody[this.noteIndex % this.melody.length];
      this.playChime(freq, 0.56);
      this.noteIndex++;
    }, 480);
  }

  stopMusic(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const celebrationAudio = new CelebrationAudioEngine();
