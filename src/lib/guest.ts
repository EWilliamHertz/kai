import type { GuestState } from './types';
import { DEFAULT_SETTINGS, createDefaultProfile, createEmptyGuestState, DISPLAY_MODES } from './types';

export const GUEST_STORAGE_KEY = 'huang.guest.v1';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asFiniteNumber(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function normalizeGuestState(raw: unknown): GuestState {
  const empty = createEmptyGuestState();
  if (!isRecord(raw)) return empty;

  const rawProfile = isRecord(raw.profile) ? raw.profile : {};
  const rawSettings = isRecord(rawProfile.settings) ? rawProfile.settings : {};
  const displayMode = DISPLAY_MODES.some((mode) => mode.id === rawSettings.displayMode)
    ? (rawSettings.displayMode as GuestState['profile']['settings']['displayMode'])
    : DEFAULT_SETTINGS.displayMode;
  const speechRate = rawSettings.speechRate === 0.65 ? 0.65 : 1;

  return {
    profile: {
      ...createDefaultProfile(),
      displayName: typeof rawProfile.displayName === 'string' && rawProfile.displayName ? rawProfile.displayName : 'Guest learner',
      email: typeof rawProfile.email === 'string' ? rawProfile.email : null,
      photoURL: typeof rawProfile.photoURL === 'string' ? rawProfile.photoURL : null,
      xp: Math.max(0, Math.floor(asFiniteNumber(rawProfile.xp))),
      streak: Math.max(0, Math.floor(asFiniteNumber(rawProfile.streak))),
      lastActiveDate: typeof rawProfile.lastActiveDate === 'string' ? rawProfile.lastActiveDate : null,
      settings: {
        displayMode,
        showToneColors: rawSettings.showToneColors !== false,
        soundEffects: rawSettings.soundEffects !== false,
        speechRate,
      },
      createdAt: Math.max(0, asFiniteNumber(rawProfile.createdAt)),
    },
    progress: isRecord(raw.progress) ? (raw.progress as GuestState['progress']) : {},
    srsCards: isRecord(raw.srsCards) ? (raw.srsCards as GuestState['srsCards']) : {},
    dailyLogs: isRecord(raw.dailyLogs) ? (raw.dailyLogs as GuestState['dailyLogs']) : {},
    toneStats: {
      correct: Math.max(0, Math.floor(asFiniteNumber(isRecord(raw.toneStats) ? raw.toneStats.correct : 0))),
      total: Math.max(0, Math.floor(asFiniteNumber(isRecord(raw.toneStats) ? raw.toneStats.total : 0))),
    },
  };
}

/** Reads guest progress from this device. Safe on the server. */
export function loadGuestState(): GuestState {
  if (typeof window === 'undefined') return createEmptyGuestState();
  try {
    const raw = window.localStorage.getItem(GUEST_STORAGE_KEY);
    if (!raw) return createEmptyGuestState();
    return normalizeGuestState(JSON.parse(raw));
  } catch {
    return createEmptyGuestState();
  }
}

export function saveGuestState(state: GuestState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private browsing or full storage: the session still works in memory.
  }
}

export function clearGuestState(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(GUEST_STORAGE_KEY);
  } catch {
    // Nothing else to do.
  }
}

/** True when the device holds progress, settings, or activity worth merging into an account. */
export function hasGuestData(state: GuestState): boolean {
  return (
    state.profile.createdAt > 0 ||
    state.profile.xp > 0 ||
    Object.keys(state.progress).length > 0 ||
    Object.keys(state.srsCards).length > 0 ||
    Object.keys(state.dailyLogs).length > 0 ||
    state.toneStats.total > 0
  );
}
