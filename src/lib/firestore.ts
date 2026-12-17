import type { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  runTransaction,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
  type DocumentData,
  type DocumentSnapshot,
  type Firestore,
} from 'firebase/firestore';
import { requireFirestore } from './firebase';
import { hasGuestData } from './guest';
import {
  addToneAnswer,
  calculateLessonXp,
  computeStreakFromLogs,
  emptyDailyLog,
  nextStreak,
  toDateKey,
  type LessonCompletionInput,
  type LessonCompletionResult,
} from './progress';
import {
  REVIEW_XP,
  scheduleCard,
  type SrsCard,
  type SrsRating,
} from './srs';
import {
  DEFAULT_SETTINGS,
  DISPLAY_MODES,
  createDefaultProfile,
  type DailyLog,
  type GuestState,
  type LessonProgress,
  type ToneStats,
  type UserDataSnapshot,
  type UserProfile,
  type UserSettings,
} from './types';

// ---------------------------------------------------------------------------
// Converters (Firestore <-> app types)
// ---------------------------------------------------------------------------

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function toMillis(value: unknown): number | null {
  if (value instanceof Timestamp) return value.toMillis();
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (isRecord(value) && typeof value.toMillis === 'function') {
    const result = (value.toMillis as () => number)();
    return Number.isFinite(result) ? result : null;
  }
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? null : parsed;
  }
  return null;
}

function toTimestamp(milliseconds: number): Timestamp {
  return Timestamp.fromMillis(milliseconds);
}

export function sanitizeSettings(raw: Partial<UserSettings> | undefined): UserSettings {
  const settings = raw ?? {};
  return {
    displayMode: DISPLAY_MODES.some((mode) => mode.id === settings.displayMode)
      ? (settings.displayMode as UserSettings['displayMode'])
      : DEFAULT_SETTINGS.displayMode,
    showToneColors: settings.showToneColors !== false,
    soundEffects: settings.soundEffects !== false,
    speechRate: settings.speechRate === 0.65 ? 0.65 : 1,
  };
}

function mapProfile(data: DocumentData): UserProfile {
  const rawSettings = isRecord(data.settings) ? (data.settings as Partial<UserSettings>) : {};
  return {
    displayName: asString(data.displayName, 'Learner'),
    email: typeof data.email === 'string' ? data.email : null,
    photoURL: typeof data.photoURL === 'string' ? data.photoURL : null,
    xp: Math.max(0, Math.floor(asNumber(data.xp))),
    streak: Math.max(0, Math.floor(asNumber(data.streak))),
    lastActiveDate: typeof data.lastActiveDate === 'string' ? data.lastActiveDate : null,
    settings: sanitizeSettings(rawSettings),
    createdAt: toMillis(data.createdAt) ?? 0,
  };
}

function mapProgress(lessonId: string, data: DocumentData): LessonProgress {
  return {
    lessonId: asString(data.lessonId, lessonId),
    moduleId: asString(data.moduleId),
    completed: data.completed === true,
    bestAccuracy: Math.min(100, Math.max(0, asNumber(data.bestAccuracy))),
    attempts: Math.max(0, Math.floor(asNumber(data.attempts))),
    completedAt: toMillis(data.completedAt),
  };
}

function mapSrsCard(cardId: string, data: DocumentData): SrsCard {
  return {
    cardId: asString(data.cardId, cardId),
    hanzi: asString(data.hanzi),
    pinyin: asString(data.pinyin),
    english: asString(data.english),
    tonePattern: asString(data.tonePattern, '5'),
    interval: Math.max(0, asNumber(data.interval)),
    easeFactor: Math.max(1.3, asNumber(data.easeFactor, 2.5)),
    repetitions: Math.max(0, Math.floor(asNumber(data.repetitions))),
    nextReviewAt: toMillis(data.nextReviewAt) ?? 0,
    lastReviewedAt: toMillis(data.lastReviewedAt),
  };
}

function mapDailyLog(dateId: string, data: DocumentData): DailyLog {
  return {
    date: asString(data.date, dateId),
    xpEarned: Math.max(0, Math.floor(asNumber(data.xpEarned))),
    lessonsCompleted: Math.max(0, Math.floor(asNumber(data.lessonsCompleted))),
    cardsReviewed: Math.max(0, Math.floor(asNumber(data.cardsReviewed))),
  };
}

function mapToneStats(data: DocumentData): ToneStats {
  const total = Math.max(0, Math.floor(asNumber(data.total)));
  const correct = Math.min(total, Math.max(0, Math.floor(asNumber(data.correct))));
  return { correct, total };
}

function profileToFirestore(profile: UserProfile): Record<string, unknown> {
  return {
    displayName: profile.displayName.slice(0, 80) || 'Learner',
    email: profile.email,
    photoURL: profile.photoURL,
    xp: Math.max(0, Math.floor(profile.xp)),
    streak: Math.max(0, Math.floor(profile.streak)),
    lastActiveDate: profile.lastActiveDate,
    settings: sanitizeSettings(profile.settings),
    createdAt: toTimestamp(profile.createdAt > 0 ? profile.createdAt : Date.now()),
  };
}

function progressToFirestore(progress: LessonProgress): Record<string, unknown> {
  return {
    lessonId: progress.lessonId,
    moduleId: progress.moduleId,
    completed: progress.completed,
    bestAccuracy: Math.max(0, Math.min(100, Math.round(progress.bestAccuracy))),
    attempts: Math.max(0, Math.floor(progress.attempts)),
    completedAt: progress.completedAt === null ? null : toTimestamp(progress.completedAt),
  };
}

function srsToFirestore(card: SrsCard): Record<string, unknown> {
  return {
    cardId: card.cardId,
    hanzi: card.hanzi,
    pinyin: card.pinyin,
    english: card.english,
    tonePattern: card.tonePattern,
    interval: card.interval,
    easeFactor: card.easeFactor,
    repetitions: card.repetitions,
    nextReviewAt: toTimestamp(card.nextReviewAt),
    lastReviewedAt: card.lastReviewedAt === null ? null : toTimestamp(card.lastReviewedAt),
  };
}

function toneStatsToFirestore(stats: ToneStats, updatedAt: number): Record<string, unknown> {
  return {
    correct: Math.max(0, Math.floor(stats.correct)),
    total: Math.max(0, Math.floor(stats.total)),
    updatedAt: toTimestamp(updatedAt),
  };
}

function documentsToRecord<T>(
  docs: readonly { id: string; data(): DocumentData }[],
  mapper: (id: string, data: DocumentData) => T,
): Record<string, T> {
  const result: Record<string, T> = {};
  for (const item of docs) result[item.id] = mapper(item.id, item.data());
  return result;
}

function toError(error: unknown): Error {
  return error instanceof Error ? error : new Error('Firestore request failed.');
}

function userCollection(db: Firestore, uid: string, name: 'progress' | 'srs_cards' | 'daily_logs' | 'tone_stats') {
  return collection(db, 'users', uid, name);
}

// ---------------------------------------------------------------------------
// Sign-in: create the profile and merge guest progress from this device
// ---------------------------------------------------------------------------

export async function ensureAndMergeUser(user: User, guest: GuestState): Promise<void> {
  const db = requireFirestore();
  const uid = user.uid;
  const now = Date.now();
  const today = toDateKey(new Date(now));
  const userRef = doc(db, 'users', uid);
  const existingSnap = await getDoc(userRef);
  const guestHasData = hasGuestData(guest);
  const authName = user.displayName || guest.profile.displayName || user.email?.split('@')[0] || 'Learner';

  if (!existingSnap.exists() && !guestHasData) {
    await setDoc(
      userRef,
      profileToFirestore(
        createDefaultProfile({
          displayName: authName,
          email: user.email ?? null,
          photoURL: user.photoURL ?? null,
          createdAt: now,
        }),
      ),
    );
    return;
  }

  const baseProfile: UserProfile = existingSnap.exists()
    ? mapProfile(existingSnap.data() as DocumentData)
    : createDefaultProfile({
        displayName: authName,
        email: user.email ?? null,
        photoURL: user.photoURL ?? null,
        settings: sanitizeSettings(guest.profile.settings),
        createdAt: guest.profile.createdAt > 0 ? guest.profile.createdAt : now,
      });

  let existingProgress: Record<string, LessonProgress> = {};
  let existingCards: Record<string, SrsCard> = {};
  let existingLogs: Record<string, DailyLog> = {};
  let existingToneStats: ToneStats = { correct: 0, total: 0 };

  if (existingSnap.exists()) {
    const [progressSnap, cardsSnap, logsSnap, statsSnap] = await Promise.all([
      getDocs(userCollection(db, uid, 'progress')),
      getDocs(userCollection(db, uid, 'srs_cards')),
      getDocs(userCollection(db, uid, 'daily_logs')),
      getDoc(doc(db, 'users', uid, 'tone_stats', 'overall')),
    ]);
    existingProgress = documentsToRecord(progressSnap.docs, mapProgress);
    existingCards = documentsToRecord(cardsSnap.docs, mapSrsCard);
    existingLogs = documentsToRecord(logsSnap.docs, mapDailyLog);
    if (statsSnap.exists()) existingToneStats = mapToneStats(statsSnap.data() as DocumentData);
  }

  const batch = writeBatch(db);

  // Profile: add guest XP, carry the best of both settings, and rebuild the streak from merged logs.
  const mergedProgress: Record<string, LessonProgress> = { ...existingProgress };
  for (const [lessonId, guestProgress] of Object.entries(guest.progress)) {
    const current = mergedProgress[lessonId];
    if (!current) {
      mergedProgress[lessonId] = { ...guestProgress, lessonId };
      continue;
    }
    const firstCompletedAt =
      current.completedAt !== null && guestProgress.completedAt !== null
        ? Math.min(current.completedAt, guestProgress.completedAt)
        : (current.completedAt ?? guestProgress.completedAt);
    mergedProgress[lessonId] = {
      ...current,
      lessonId,
      moduleId: current.moduleId || guestProgress.moduleId,
      completed: current.completed || guestProgress.completed,
      bestAccuracy: Math.max(current.bestAccuracy, guestProgress.bestAccuracy),
      attempts: current.attempts + guestProgress.attempts,
      completedAt: firstCompletedAt,
    };
  }

  const mergedCards: Record<string, SrsCard> = { ...existingCards };
  for (const [cardId, guestCard] of Object.entries(guest.srsCards)) {
    const current = mergedCards[cardId];
    if (!current) {
      mergedCards[cardId] = { ...guestCard, cardId };
      continue;
    }
    const currentTime = current.lastReviewedAt ?? 0;
    const guestTime = guestCard.lastReviewedAt ?? 0;
    const guestIsNewer =
      guestTime > currentTime ||
      (guestTime === currentTime && guestCard.repetitions > current.repetitions);
    mergedCards[cardId] = { ...(guestIsNewer ? guestCard : current), cardId };
  }

  const mergedLogs: Record<string, DailyLog> = { ...existingLogs };
  for (const [date, guestLog] of Object.entries(guest.dailyLogs)) {
    const current = mergedLogs[date];
    mergedLogs[date] = current
      ? {
          date,
          xpEarned: current.xpEarned + guestLog.xpEarned,
          lessonsCompleted: current.lessonsCompleted + guestLog.lessonsCompleted,
          cardsReviewed: current.cardsReviewed + guestLog.cardsReviewed,
        }
      : { ...guestLog, date };
  }

  const mergedToneStats: ToneStats = {
    correct: existingToneStats.correct + guest.toneStats.correct,
    total: existingToneStats.total + guest.toneStats.total,
  };

  let streak = baseProfile.streak;
  let lastActiveDate = baseProfile.lastActiveDate;
  if (Object.keys(mergedLogs).length > 0) {
    const streakInfo = computeStreakFromLogs(mergedLogs, today);
    streak = streakInfo.streak;
    lastActiveDate = streakInfo.lastActiveDate;
  } else {
    const candidates = [baseProfile.lastActiveDate, guest.profile.lastActiveDate].filter(
      (value): value is string => typeof value === 'string' && value.length > 0,
    );
    candidates.sort();
    lastActiveDate = candidates[candidates.length - 1] ?? null;
    if (guest.profile.lastActiveDate && guest.profile.lastActiveDate > (baseProfile.lastActiveDate ?? '')) {
      streak = guest.profile.streak;
    }
  }

  const emailPrefix = user.email?.split('@')[0] ?? '';
  const replaceGenericName =
    Boolean(user.displayName) &&
    (baseProfile.displayName === 'Learner' ||
      baseProfile.displayName === emailPrefix ||
      baseProfile.displayName === 'Guest learner');
  const finalDisplayName = replaceGenericName && user.displayName ? user.displayName : baseProfile.displayName || authName;

  const mergedProfile: UserProfile = {
    displayName: finalDisplayName.slice(0, 80) || 'Learner',
    email: baseProfile.email ?? user.email ?? null,
    photoURL: baseProfile.photoURL ?? user.photoURL ?? null,
    xp: baseProfile.xp + guest.profile.xp,
    streak,
    lastActiveDate,
    settings: existingSnap.exists() ? baseProfile.settings : sanitizeSettings(guest.profile.settings),
    createdAt: baseProfile.createdAt,
  };

  batch.set(userRef, profileToFirestore(mergedProfile));
  for (const progress of Object.values(mergedProgress)) {
    batch.set(doc(db, 'users', uid, 'progress', progress.lessonId), progressToFirestore(progress));
  }
  for (const card of Object.values(mergedCards)) {
    batch.set(doc(db, 'users', uid, 'srs_cards', card.cardId), srsToFirestore(card));
  }
  for (const log of Object.values(mergedLogs)) {
    batch.set(doc(db, 'users', uid, 'daily_logs', log.date), {
      date: log.date,
      xpEarned: log.xpEarned,
      lessonsCompleted: log.lessonsCompleted,
      cardsReviewed: log.cardsReviewed,
    });
  }
  if (mergedToneStats.total > 0) {
    batch.set(doc(db, 'users', uid, 'tone_stats', 'overall'), toneStatsToFirestore(mergedToneStats, now));
  }

  await batch.commit();
}

// ---------------------------------------------------------------------------
// Reads and live subscriptions
// ---------------------------------------------------------------------------

export async function fetchUserData(uid: string): Promise<UserDataSnapshot> {
  const db = requireFirestore();
  const userRef = doc(db, 'users', uid);
  const [profileSnap, progressSnap, cardsSnap, logsSnap, statsSnap] = await Promise.all([
    getDoc(userRef),
    getDocs(userCollection(db, uid, 'progress')),
    getDocs(userCollection(db, uid, 'srs_cards')),
    getDocs(userCollection(db, uid, 'daily_logs')),
    getDoc(doc(db, 'users', uid, 'tone_stats', 'overall')),
  ]);
  if (!profileSnap.exists()) throw new Error('Your profile could not be created. Check your Firestore rules.');
  return {
    profile: mapProfile(profileSnap.data() as DocumentData),
    progress: documentsToRecord(progressSnap.docs, mapProgress),
    srsCards: documentsToRecord(cardsSnap.docs, mapSrsCard),
    dailyLogs: documentsToRecord(logsSnap.docs, mapDailyLog),
    toneStats: statsSnap.exists() ? mapToneStats(statsSnap.data() as DocumentData) : { correct: 0, total: 0 },
  };
}

export interface UserDataHandlers {
  onProfile: (profile: UserProfile) => void;
  onProgress: (progress: Record<string, LessonProgress>) => void;
  onSrsCards: (cards: Record<string, SrsCard>) => void;
  onDailyLogs: (logs: Record<string, DailyLog>) => void;
  onToneStats: (stats: ToneStats) => void;
  onError: (error: Error) => void;
}

/** Live Firestore listeners for the signed-in learner. */
export function subscribeUserData(uid: string, handlers: UserDataHandlers): () => void {
  const db = requireFirestore();
  const userRef = doc(db, 'users', uid);
  const onError = (error: unknown) => handlers.onError(toError(error));

  const unsubscribers = [
    onSnapshot(
      userRef,
      (snapshot) => {
        if (snapshot.exists()) handlers.onProfile(mapProfile(snapshot.data() as DocumentData));
      },
      onError,
    ),
    onSnapshot(
      userCollection(db, uid, 'progress'),
      (snapshot) => handlers.onProgress(documentsToRecord(snapshot.docs, mapProgress)),
      onError,
    ),
    onSnapshot(
      userCollection(db, uid, 'srs_cards'),
      (snapshot) => handlers.onSrsCards(documentsToRecord(snapshot.docs, mapSrsCard)),
      onError,
    ),
    onSnapshot(
      userCollection(db, uid, 'daily_logs'),
      (snapshot) => handlers.onDailyLogs(documentsToRecord(snapshot.docs, mapDailyLog)),
      onError,
    ),
    onSnapshot(
      doc(db, 'users', uid, 'tone_stats', 'overall'),
      (snapshot) => {
        handlers.onToneStats(snapshot.exists() ? mapToneStats(snapshot.data() as DocumentData) : { correct: 0, total: 0 });
      },
      onError,
    ),
  ];

  return () => {
    for (const unsubscribe of unsubscribers) unsubscribe();
  };
}

// ---------------------------------------------------------------------------
// Writes: settings, lesson completion, SRS review, tone drill answers
// ---------------------------------------------------------------------------

export async function saveSettings(uid: string, settings: UserSettings): Promise<void> {
  const db = requireFirestore();
  await updateDoc(doc(db, 'users', uid), { settings: sanitizeSettings(settings) });
}

/** Atomically saves lesson progress, XP, streak, daily log, and new SRS cards. */
export async function saveCompleteLesson(
  uid: string,
  authUser: Pick<User, 'displayName' | 'email' | 'photoURL'>,
  input: LessonCompletionInput,
): Promise<LessonCompletionResult> {
  const db = requireFirestore();
  const now = Date.now();
  const today = toDateKey(new Date(now));
  const userRef = doc(db, 'users', uid);
  const progressRef = doc(db, 'users', uid, 'progress', input.lessonId);
  const logRef = doc(db, 'users', uid, 'daily_logs', today);
  const cardRefs = input.vocabSeeds.map((seed) => doc(db, 'users', uid, 'srs_cards', seed.cardId));

  return runTransaction(db, async (transaction) => {
    // All reads happen before any write, as Firestore transactions require.
    const userSnap = await transaction.get(userRef);
    const progressSnap = await transaction.get(progressRef);
    const logSnap = await transaction.get(logRef);
    const cardSnaps: DocumentSnapshot[] = [];
    for (const cardRef of cardRefs) {
      cardSnaps.push(await transaction.get(cardRef));
    }

    const existingProfile: UserProfile = userSnap.exists()
      ? mapProfile(userSnap.data() as DocumentData)
      : createDefaultProfile({
          displayName: authUser.displayName || authUser.email?.split('@')[0] || 'Learner',
          email: authUser.email ?? null,
          photoURL: authUser.photoURL ?? null,
          createdAt: now,
        });
    const existingProgress = progressSnap.exists()
      ? mapProgress(input.lessonId, progressSnap.data() as DocumentData)
      : undefined;
    const existingLog = logSnap.exists() ? mapDailyLog(today, logSnap.data() as DocumentData) : emptyDailyLog(today);

    const firstCompletion = !existingProgress?.completed;
    const accuracy = Math.max(0, Math.min(100, Math.round(input.accuracy)));
    const xpEarned = calculateLessonXp(input.correctCount, firstCompletion);

    const newProgress: LessonProgress = existingProgress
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

    const streak = nextStreak(existingProfile.streak, existingProfile.lastActiveDate, today);
    const updatedProfile: UserProfile = {
      ...existingProfile,
      xp: existingProfile.xp + xpEarned,
      streak,
      lastActiveDate: today,
    };
    const newLog: DailyLog = {
      ...existingLog,
      xpEarned: existingLog.xpEarned + xpEarned,
      lessonsCompleted: existingLog.lessonsCompleted + 1,
    };

    transaction.set(userRef, profileToFirestore(updatedProfile));
    transaction.set(progressRef, progressToFirestore(newProgress));
    transaction.set(logRef, {
      date: newLog.date,
      xpEarned: newLog.xpEarned,
      lessonsCompleted: newLog.lessonsCompleted,
      cardsReviewed: newLog.cardsReviewed,
    });

    let newCardsAdded = 0;
    cardRefs.forEach((cardRef, index) => {
      if (!cardSnaps[index]?.exists()) {
        const seed = input.vocabSeeds[index];
        if (seed) {
          transaction.set(cardRef, srsToFirestore(seed));
          newCardsAdded += 1;
        }
      }
    });

    return {
      xpEarned,
      firstCompletion,
      newCardsAdded,
      accuracy,
      correctCount: input.correctCount,
      scoredCount: input.scoredCount,
      streak,
      totalXp: updatedProfile.xp,
    };
  });
}

/** Atomically schedules one SRS card and records review XP and the daily log. */
export async function saveReview(
  uid: string,
  authUser: Pick<User, 'displayName' | 'email' | 'photoURL'>,
  cardId: string,
  rating: SrsRating,
): Promise<{ card: SrsCard; xpEarned: number; streak: number }> {
  const db = requireFirestore();
  const now = Date.now();
  const today = toDateKey(new Date(now));
  const userRef = doc(db, 'users', uid);
  const cardRef = doc(db, 'users', uid, 'srs_cards', cardId);
  const logRef = doc(db, 'users', uid, 'daily_logs', today);

  return runTransaction(db, async (transaction) => {
    const userSnap = await transaction.get(userRef);
    const cardSnap = await transaction.get(cardRef);
    const logSnap = await transaction.get(logRef);
    if (!cardSnap.exists()) throw new Error('That review card no longer exists.');

    const existingProfile: UserProfile = userSnap.exists()
      ? mapProfile(userSnap.data() as DocumentData)
      : createDefaultProfile({
          displayName: authUser.displayName || authUser.email?.split('@')[0] || 'Learner',
          email: authUser.email ?? null,
          photoURL: authUser.photoURL ?? null,
          createdAt: now,
        });
    const existingCard = mapSrsCard(cardId, cardSnap.data() as DocumentData);
    const existingLog = logSnap.exists() ? mapDailyLog(today, logSnap.data() as DocumentData) : emptyDailyLog(today);

    const scheduled = scheduleCard(existingCard, rating, now);
    const streak = nextStreak(existingProfile.streak, existingProfile.lastActiveDate, today);
    const updatedProfile: UserProfile = {
      ...existingProfile,
      xp: existingProfile.xp + REVIEW_XP,
      streak,
      lastActiveDate: today,
    };
    const newLog: DailyLog = {
      ...existingLog,
      xpEarned: existingLog.xpEarned + REVIEW_XP,
      cardsReviewed: existingLog.cardsReviewed + 1,
    };

    transaction.set(userRef, profileToFirestore(updatedProfile));
    transaction.set(cardRef, srsToFirestore(scheduled));
    transaction.set(logRef, {
      date: newLog.date,
      xpEarned: newLog.xpEarned,
      lessonsCompleted: newLog.lessonsCompleted,
      cardsReviewed: newLog.cardsReviewed,
    });

    return { card: scheduled, xpEarned: REVIEW_XP, streak };
  });
}

/** Adds one tone-drill answer to the learner's all-time tone accuracy. */
export async function saveToneAnswer(uid: string, correct: boolean): Promise<ToneStats> {
  const db = requireFirestore();
  const statsRef = doc(db, 'users', uid, 'tone_stats', 'overall');
  return runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(statsRef);
    const current = snapshot.exists() ? mapToneStats(snapshot.data() as DocumentData) : { correct: 0, total: 0 };
    const next = addToneAnswer(current, correct);
    transaction.set(statsRef, toneStatsToFirestore(next, Date.now()));
    return next;
  });
}
