import type { SrsCard } from './srs';

export type DisplayMode = 'full' | 'pinyin' | 'immersion';

export const DISPLAY_MODES: readonly { id: DisplayMode; label: string; shortLabel: string; description: string }[] = [
  {
    id: 'full',
    label: 'Full Assist',
    shortLabel: 'Full',
    description: 'Hanzi + color Pinyin + English',
  },
  {
    id: 'pinyin',
    label: 'Pinyin Only',
    shortLabel: 'Pinyin',
    description: 'Hanzi + Pinyin, no English',
  },
  {
    id: 'immersion',
    label: 'Immersion',
    shortLabel: 'Immersion',
    description: 'Hanzi only. Tap to reveal Pinyin',
  },
];

export interface UserSettings {
  displayMode: DisplayMode;
  showToneColors: boolean;
  soundEffects: boolean;
  speechRate: number;
}

export const NORMAL_SPEECH_RATE = 1;
export const SLOW_SPEECH_RATE = 0.65;

export const DEFAULT_SETTINGS: UserSettings = {
  displayMode: 'full',
  showToneColors: true,
  soundEffects: true,
  speechRate: NORMAL_SPEECH_RATE,
};

export interface UserProfile {
  displayName: string;
  email: string | null;
  photoURL: string | null;
  xp: number;
  streak: number;
  lastActiveDate: string | null;
  settings: UserSettings;
  createdAt: number;
}

export interface LessonProgress {
  lessonId: string;
  moduleId: string;
  completed: boolean;
  bestAccuracy: number;
  attempts: number;
  completedAt: number | null;
}

export interface DailyLog {
  date: string;
  xpEarned: number;
  lessonsCompleted: number;
  cardsReviewed: number;
}

export interface ToneStats {
  correct: number;
  total: number;
}

export interface GuestState {
  profile: UserProfile;
  progress: Record<string, LessonProgress>;
  srsCards: Record<string, SrsCard>;
  dailyLogs: Record<string, DailyLog>;
  toneStats: ToneStats;
}

export interface UserDataSnapshot extends GuestState {}

export function createDefaultSettings(): UserSettings {
  return { ...DEFAULT_SETTINGS };
}

export function createDefaultProfile(overrides: Partial<UserProfile> = {}): UserProfile {
  return {
    displayName: 'Guest learner',
    email: null,
    photoURL: null,
    xp: 0,
    streak: 0,
    lastActiveDate: null,
    settings: createDefaultSettings(),
    createdAt: 0,
    ...overrides,
  };
}

export function createEmptyGuestState(): GuestState {
  return {
    profile: createDefaultProfile(),
    progress: {},
    srsCards: {},
    dailyLogs: {},
    toneStats: { correct: 0, total: 0 },
  };
}
