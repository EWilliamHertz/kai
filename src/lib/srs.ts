import { hashString } from './shuffle';
import { getSyllableTone, getTonePattern, slugifyPinyin } from './tones';

export interface SrsCard {
  cardId: string;
  hanzi: string;
  pinyin: string;
  english: string;
  tonePattern: string;
  /** Days until the next review. A value below 1 means the card is in short-term learning. */
  interval: number;
  easeFactor: number;
  repetitions: number;
  /** Epoch milliseconds. */
  nextReviewAt: number;
  /** Epoch milliseconds, or null for a card that was never reviewed. */
  lastReviewedAt: number | null;
}

export type SrsRating = 'again' | 'hard' | 'good' | 'easy';

export const INITIAL_EASE = 2.5;
export const MIN_EASE = 1.3;
export const AGAIN_DELAY_MINUTES = 10;
export const MASTERED_INTERVAL_DAYS = 21;
export const REVIEW_XP = 2;
export const DAY_MS = 24 * 60 * 60 * 1000;
export const MINUTE_MS = 60 * 1000;

export const RATING_OPTIONS: readonly {
  rating: SrsRating;
  label: string;
  key: string;
  description: string;
  tone: string;
}[] = [
  { rating: 'again', label: 'Again', key: '1', description: 'Forgot it. See it again in 10 minutes.', tone: '#FB7185' },
  { rating: 'hard', label: 'Hard', key: '2', description: 'Recalled it with difficulty. Shorter interval.', tone: '#FBBF24' },
  { rating: 'good', label: 'Good', key: '3', description: 'Recalled it correctly. Standard interval.', tone: '#34D399' },
  { rating: 'easy', label: 'Easy', key: '4', description: 'Too easy. Longer interval.', tone: '#38BDF8' },
];

/**
 * A stable card id built from Pinyin plus tone numbers, e.g. "vocab-ni3-hao3".
 * When Hanzi is supplied, a short hash is added so homophones such as 他 and 她
 * get separate cards.
 */
export function cardIdFromPinyin(pinyin: string, hanzi?: string): string {
  const tokens = pinyin.trim().split(/\s+/).filter(Boolean);
  const base = tokens.map((token) => `${slugifyPinyin(token)}${getSyllableTone(token)}`).join('-');
  if (hanzi) return `vocab-${base}-${hashString(hanzi).toString(36)}`;
  return `vocab-${base}`;
}

export function createSrsCard(
  vocab: { hanzi: string; pinyin: string; english: string },
  now = Date.now(),
): SrsCard {
  return {
    cardId: cardIdFromPinyin(vocab.pinyin, vocab.hanzi),
    hanzi: vocab.hanzi,
    pinyin: vocab.pinyin,
    english: vocab.english,
    tonePattern: getTonePattern(vocab.pinyin),
    interval: 0,
    easeFactor: INITIAL_EASE,
    repetitions: 0,
    nextReviewAt: now,
    lastReviewedAt: null,
  };
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Real SM-2 scheduling with four answer buttons.
 * - Again: reset repetitions, review again after 10 minutes.
 * - Hard: quality 3. Ease falls by 0.14 and the interval grows slowly.
 * - Good: quality 4. Standard SM-2 intervals (1 day, 6 days, then interval × ease).
 * - Easy: quality 5. Ease rises by 0.1 and the interval gets a 1.3× bonus.
 */
export function scheduleCard(card: SrsCard, rating: SrsRating, now = Date.now()): SrsCard {
  const previousEase = card.easeFactor;

  if (rating === 'again') {
    return {
      ...card,
      interval: 0,
      easeFactor: Math.max(MIN_EASE, round2(previousEase - 0.2)),
      repetitions: 0,
      nextReviewAt: now + AGAIN_DELAY_MINUTES * MINUTE_MS,
      lastReviewedAt: now,
    };
  }

  const quality = rating === 'hard' ? 3 : rating === 'good' ? 4 : 5;
  const nextEase = Math.max(
    MIN_EASE,
    round2(previousEase + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))),
  );
  const repetitions = card.repetitions + 1;
  const previousInterval = Math.max(1, card.interval);
  let interval: number;

  if (rating === 'hard') {
    interval = card.repetitions === 0 ? 1 : Math.max(1, Math.round(previousInterval * 1.2));
  } else if (rating === 'good') {
    if (repetitions === 1) interval = 1;
    else if (repetitions === 2) interval = 6;
    else interval = Math.max(1, Math.round(previousInterval * nextEase));
  } else {
    interval = repetitions === 1 ? 4 : Math.max(4, Math.round(previousInterval * nextEase * 1.3));
  }

  return {
    ...card,
    interval,
    easeFactor: nextEase,
    repetitions,
    nextReviewAt: now + interval * DAY_MS,
    lastReviewedAt: now,
  };
}

/** Formats a delay in milliseconds as a short human label, e.g. "10 min", "6 days". */
export function formatDelay(delayMs: number): string {
  const minutes = Math.max(1, Math.round(delayMs / MINUTE_MS));
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hr`;
  const days = Math.round(delayMs / DAY_MS);
  return `${days} day${days === 1 ? '' : 's'}`;
}

/** The next interval label for a rating button, calculated by the real scheduler. */
export function previewIntervalLabel(card: SrsCard, rating: SrsRating, now = Date.now()): string {
  const scheduled = scheduleCard(card, rating, now);
  if (rating === 'again') return `${AGAIN_DELAY_MINUTES} min`;
  return formatDelay(scheduled.nextReviewAt - now);
}

export function isCardDue(card: SrsCard, now = Date.now()): boolean {
  return card.nextReviewAt <= now;
}

export function isCardMastered(card: SrsCard): boolean {
  return card.interval >= MASTERED_INTERVAL_DAYS;
}

export type MasteryLevel = 'new' | 'learning' | 'mastered';

export function getMasteryLevel(card: SrsCard | undefined): MasteryLevel {
  if (!card) return 'new';
  return isCardMastered(card) ? 'mastered' : 'learning';
}

export function sortByDueDate(cards: readonly SrsCard[]): SrsCard[] {
  return [...cards].sort((a, b) => a.nextReviewAt - b.nextReviewAt);
}

/** Real count of cards due right now, optionally filtered by lesson vocabulary ids. */
export function countDue(cards: Record<string, SrsCard>, now = Date.now()): number {
  return Object.values(cards).filter((card) => isCardDue(card, now)).length;
}
