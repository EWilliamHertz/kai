import type { DailyLog, LessonProgress, ToneStats } from './types';
import { AGAIN_DELAY_MINUTES, REVIEW_XP, scheduleCard, type SrsCard, type SrsRating } from './srs';

export const LESSON_BASE_XP = 20;
export const XP_PER_CORRECT = 5;
export const PRACTICE_XP_PER_CORRECT = 2;

/** Local calendar date key, YYYY-MM-DD. Uses the learner's own timezone. */
export function toDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

export function shiftDateKey(dateKey: string, days: number): string {
  const date = parseDateKey(dateKey);
  date.setDate(date.getDate() + days);
  return toDateKey(date);
}

export function isActiveLog(log: DailyLog | undefined): boolean {
  if (!log) return false;
  return log.xpEarned > 0 || log.lessonsCompleted > 0 || log.cardsReviewed > 0;
}

/** Advances a streak using the learner's local date. */
export function nextStreak(currentStreak: number, lastActiveDate: string | null, todayKey: string): number {
  if (lastActiveDate === todayKey) return Math.max(1, currentStreak);
  if (lastActiveDate === shiftDateKey(todayKey, -1)) return Math.max(1, currentStreak) + 1;
  return 1;
}

/** A streak stays alive when the last active day is today or yesterday. */
export function isStreakAlive(streak: number, lastActiveDate: string | null, todayKey: string): boolean {
  if (streak <= 0 || !lastActiveDate) return false;
  return lastActiveDate === todayKey || lastActiveDate === shiftDateKey(todayKey, -1);
}

export function displayStreak(streak: number, lastActiveDate: string | null, todayKey: string): number {
  return isStreakAlive(streak, lastActiveDate, todayKey) ? streak : 0;
}

/** Rebuilds the streak from daily logs after merging two devices or guest data. */
export function computeStreakFromLogs(logs: Record<string, DailyLog>, todayKey: string): { streak: number; lastActiveDate: string | null } {
  const activeDates = Object.keys(logs).filter((key) => isActiveLog(logs[key])).sort();
  if (activeDates.length === 0) return { streak: 0, lastActiveDate: null };

  const lastActiveDate = activeDates[activeDates.length - 1];
  if (!isStreakAlive(1, lastActiveDate, todayKey)) {
    return { streak: 0, lastActiveDate };
  }

  let cursor = lastActiveDate;
  let streak = 0;
  while (isActiveLog(logs[cursor])) {
    streak += 1;
    cursor = shiftDateKey(cursor, -1);
  }
  return { streak, lastActiveDate };
}

/** XP for one completed lesson: a base award plus 5 XP per correct answer on the first pass. */
export function calculateLessonXp(correctCount: number, firstCompletion: boolean): number {
  const correct = Math.max(0, Math.floor(correctCount));
  return firstCompletion ? LESSON_BASE_XP + correct * XP_PER_CORRECT : correct * PRACTICE_XP_PER_CORRECT;
}

export function emptyDailyLog(date: string): DailyLog {
  return { date, xpEarned: 0, lessonsCompleted: 0, cardsReviewed: 0 };
}

export function getLastNDays(todayKey: string, count: number): string[] {
  const days: string[] = [];
  for (let offset = count - 1; offset >= 0; offset -= 1) {
    days.push(shiftDateKey(todayKey, -offset));
  }
  return days;
}

export function weekdayIndex(dateKey: string): number {
  // 0 = Monday … 6 = Sunday, used for the calendar-style activity grid.
  const jsDay = parseDateKey(dateKey).getDay();
  return (jsDay + 6) % 7;
}

export function formatDateKeyLong(dateKey: string): string {
  return parseDateKey(dateKey).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export interface LessonCompletionInput {
  lessonId: string;
  moduleId: string;
  accuracy: number;
  correctCount: number;
  scoredCount: number;
  vocabSeeds: SrsCard[];
}

export interface LessonCompletionResult {
  xpEarned: number;
  firstCompletion: boolean;
  newCardsAdded: number;
  accuracy: number;
  correctCount: number;
  scoredCount: number;
  streak: number;
  totalXp: number;
}

export interface GuestCompletionUpdate {
  profile: import('./types').UserProfile;
  progress: Record<string, LessonProgress>;
  srsCards: Record<string, SrsCard>;
  dailyLogs: Record<string, DailyLog>;
  result: LessonCompletionResult;
}

/** Pure guest/local version of lesson completion. Mirrors the Firestore transaction. */
export function applyGuestLessonCompletion(
  state: {
    profile: import('./types').UserProfile;
    progress: Record<string, LessonProgress>;
    srsCards: Record<string, SrsCard>;
    dailyLogs: Record<string, DailyLog>;
  },
  input: LessonCompletionInput,
  now: number,
): GuestCompletionUpdate {
  const today = toDateKey(new Date(now));
  const existingProgress = state.progress[input.lessonId];
  const firstCompletion = !existingProgress?.completed;
  const xpEarned = calculateLessonXp(input.correctCount, firstCompletion);
  const accuracy = Math.max(0, Math.min(100, Math.round(input.accuracy)));

  const progress: LessonProgress = existingProgress
    ? {
        ...existingProgress,
        completed: true,
        bestAccuracy: Math.max(existingProgress.bestAccuracy, accuracy),
        attempts: existingProgress.attempts + 1,
        completedAt: existingProgress.completedAt ?? now,
      }
    : {
        lessonId: input.lessonId,
        moduleId: input.moduleId,
        completed: true,
        bestAccuracy: accuracy,
        attempts: 1,
        completedAt: now,
      };

  const srsCards = { ...state.srsCards };
  let newCardsAdded = 0;
  for (const seed of input.vocabSeeds) {
    if (!srsCards[seed.cardId]) {
      srsCards[seed.cardId] = { ...seed };
      newCardsAdded += 1;
    }
  }

  const previousLog = state.dailyLogs[today] ?? emptyDailyLog(today);
  const dailyLogs: Record<string, DailyLog> = {
    ...state.dailyLogs,
    [today]: {
      ...previousLog,
      xpEarned: previousLog.xpEarned + xpEarned,
      lessonsCompleted: previousLog.lessonsCompleted + 1,
    },
  };

  const profile = {
    ...state.profile,
    xp: state.profile.xp + xpEarned,
    streak: nextStreak(state.profile.streak, state.profile.lastActiveDate, today),
    lastActiveDate: today,
  };

  return {
    profile,
    progress: { ...state.progress, [input.lessonId]: progress },
    srsCards,
    dailyLogs,
    result: {
      xpEarned,
      firstCompletion,
      newCardsAdded,
      accuracy,
      correctCount: input.correctCount,
      scoredCount: input.scoredCount,
      streak: profile.streak,
      totalXp: profile.xp,
    },
  };
}

export interface GuestReviewUpdate {
  profile: import('./types').UserProfile;
  srsCards: Record<string, SrsCard>;
  dailyLogs: Record<string, DailyLog>;
  card: SrsCard;
  xpEarned: number;
  streak: number;
}

/** Pure guest/local version of one SRS rating. Mirrors the Firestore transaction. */
export function applyGuestReview(
  state: {
    profile: import('./types').UserProfile;
    srsCards: Record<string, SrsCard>;
    dailyLogs: Record<string, DailyLog>;
  },
  cardId: string,
  rating: SrsRating,
  now: number,
): GuestReviewUpdate {
  const existing = state.srsCards[cardId];
  if (!existing) throw new Error('That review card does not exist.');

  const card = scheduleCard(existing, rating, now);
  const today = toDateKey(new Date(now));
  const previousLog = state.dailyLogs[today] ?? emptyDailyLog(today);
  const dailyLogs: Record<string, DailyLog> = {
    ...state.dailyLogs,
    [today]: {
      ...previousLog,
      xpEarned: previousLog.xpEarned + REVIEW_XP,
      cardsReviewed: previousLog.cardsReviewed + 1,
    },
  };
  const profile = {
    ...state.profile,
    xp: state.profile.xp + REVIEW_XP,
    streak: nextStreak(state.profile.streak, state.profile.lastActiveDate, today),
    lastActiveDate: today,
  };
  return {
    profile,
    srsCards: { ...state.srsCards, [cardId]: card },
    dailyLogs,
    card,
    xpEarned: REVIEW_XP,
    streak: profile.streak,
  };
}

export function accuracyPercent(correct: number, total: number): number | null {
  if (total <= 0) return null;
  return Math.round((correct / total) * 100);
}

export function addToneAnswer(stats: ToneStats, correct: boolean): ToneStats {
  return { correct: stats.correct + (correct ? 1 : 0), total: stats.total + 1 };
}

export { AGAIN_DELAY_MINUTES };
