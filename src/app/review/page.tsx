'use client';

import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  CircleCheck,
  CircleX,
  Layers,
  Loader2,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Flashcard3D } from '@/components/learning/Flashcard3D';
import { useAuth } from '@/context/AuthContext';
import { getVocabByCardId } from '@/data/curriculum';
import { playSfx } from '@/lib/audio';
import {
  RATING_OPTIONS,
  formatDelay,
  isCardDue,
  isCardMastered,
  previewIntervalLabel,
  sortByDueDate,
  type SrsCard,
  type SrsRating,
} from '@/lib/srs';

interface SessionStats {
  reviewed: number;
  xp: number;
}

interface LastRating {
  hanzi: string;
  label: string;
  nextLabel: string;
  xpEarned: number;
  mastered: boolean;
}

function DeckEmpty() {
  return (
    <div className="panel mt-6 flex flex-col items-center px-5 py-10 text-center sm:px-8">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-gold/30 bg-gold/10 text-gold">
        <Layers className="h-6 w-6" aria-hidden="true" />
      </span>
      <p className="eyebrow mt-4">Review deck</p>
      <h2 className="mt-2 text-2xl font-semibold tracking-tight text-paper">Your review deck is empty.</h2>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
        Finish any lesson and every new word in it lands here automatically. There are no pre-made cards and no mock
        history — only the words you have actually studied.
      </p>
      <div className="mt-6 grid w-full max-w-md gap-2.5 text-left sm:grid-cols-3">
        {[
          { step: '1', text: 'Finish a lesson' },
          { step: '2', text: 'Words enter your deck' },
          { step: '3', text: 'Rate each recall' },
        ].map((item) => (
          <div key={item.step} className="rounded-2xl border border-white/[.07] bg-white/[.03] p-3">
            <span className="font-mono text-[10px] text-gold">{item.step}</span>
            <p className="mt-1 text-xs leading-snug text-paper/85">{item.text}</p>
          </div>
        ))}
      </div>
      <p className="mt-5 max-w-md text-xs leading-relaxed text-muted/75">
        The scheduler is SM-2: again in 10 minutes, then 1 day, 6 days, and longer as your memory holds. A card counts as
        mastered at a 21-day interval.
      </p>
      <div className="mt-6 flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
        <Link href="/learn" className="btn-primary">
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          Start a lesson
        </Link>
        <Link href="/vault" className="btn-secondary">
          Browse the vault
        </Link>
      </div>
    </div>
  );
}

function UpcomingList({ cards, clock }: { cards: SrsCard[]; clock: number }) {
  if (cards.length === 0) return null;
  return (
    <div className="mt-6 w-full max-w-md text-left">
      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted/60">Coming up</p>
      <ul className="mt-2 divide-y divide-white/[.06] rounded-2xl border border-white/[.07] bg-white/[.025]">
        {cards.map((card) => (
          <li key={card.cardId} className="flex items-center justify-between gap-3 px-4 py-2.5">
            <span className="flex min-w-0 items-baseline gap-2.5">
              <span className="font-hanzi text-xl font-medium leading-none text-paper">{card.hanzi}</span>
              <span className="truncate text-xs text-muted">{card.pinyin}</span>
            </span>
            <span className="shrink-0 font-mono text-[11px] text-gold/90">
              in {formatDelay(Math.max(0, card.nextReviewAt - clock))}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function CaughtUp({
  allCards,
  masteredCount,
  clock,
}: {
  allCards: SrsCard[];
  masteredCount: number;
  clock: number;
}) {
  const upcoming = allCards.filter((card) => card.nextReviewAt > clock).slice(0, 4);
  const nextCard = upcoming[0];
  const nextLabel = nextCard ? formatDelay(Math.max(0, nextCard.nextReviewAt - clock)) : null;

  return (
    <div className="panel mt-6 flex flex-col items-center px-5 py-10 text-center sm:px-8">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-400/30 bg-emerald-400/10 text-emerald-300">
        <CircleCheck className="h-7 w-7" aria-hidden="true" />
      </span>
      <p className="eyebrow mt-4">Review deck · 0 due</p>
      <h2 className="mt-2 text-2xl font-semibold tracking-tight text-paper">All caught up.</h2>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
        Nothing is due right now. The scheduler will bring each word back when it is time — that is the point of spaced
        repetition.
      </p>

      <div className="mt-6 grid w-full max-w-md grid-cols-3 gap-2.5">
        <div className="rounded-2xl border border-white/[.07] bg-white/[.03] p-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted/60">In deck</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold leading-none text-paper">{allCards.length}</p>
        </div>
        <div className="rounded-2xl border border-white/[.07] bg-white/[.03] p-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted/60">Mastered</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold leading-none text-paper">{masteredCount}</p>
        </div>
        <div className="rounded-2xl border border-white/[.07] bg-white/[.03] p-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted/60">Next in</p>
          <p className="mt-1.5 font-mono text-lg font-semibold leading-none text-gold sm:text-xl">{nextLabel ?? '—'}</p>
        </div>
      </div>

      <UpcomingList cards={upcoming} clock={clock} />

      <div className="mt-6 flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
        <Link href="/learn" className="btn-primary">
          Learn new words
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Link href="/dashboard" className="btn-secondary">
          Open dashboard
        </Link>
      </div>
    </div>
  );
}

function SessionComplete({
  session,
  allCards,
  masteredCount,
  clock,
}: {
  session: SessionStats;
  allCards: SrsCard[];
  masteredCount: number;
  clock: number;
}) {
  const upcoming = allCards.filter((card) => card.nextReviewAt > clock).slice(0, 4);
  const nextCard = upcoming[0];
  const nextLabel = nextCard ? formatDelay(Math.max(0, nextCard.nextReviewAt - clock)) : null;

  return (
    <div className="panel relative mt-6 flex flex-col items-center overflow-hidden px-5 py-10 text-center sm:px-8">
      <div className="pointer-events-none absolute -top-24 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full bg-gold/15 blur-3xl" aria-hidden="true" />
      <div className="relative flex w-full flex-col items-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-gold/40 bg-gold/10 text-gold">
          <Sparkles className="h-6 w-6" aria-hidden="true" />
        </span>
        <p className="eyebrow mt-4">Review session</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-paper sm:text-3xl">Session complete.</h2>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
          {session.reviewed === 1
            ? 'You reviewed 1 card. Each rating sets the next review date for real.'
            : `You reviewed ${session.reviewed} cards. Each rating sets the next review date for real.`}
        </p>

        <div className="mt-6 grid w-full max-w-md grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-2xl border border-white/[.07] bg-white/[.03] p-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted/60">Reviewed</p>
            <p className="mt-1.5 font-mono text-2xl font-semibold leading-none text-paper">{session.reviewed}</p>
          </div>
          <div className="rounded-2xl border border-white/[.07] bg-white/[.03] p-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted/60">XP earned</p>
            <p className="mt-1.5 font-mono text-2xl font-semibold leading-none text-gold">+{session.xp}</p>
          </div>
          <div className="rounded-2xl border border-white/[.07] bg-white/[.03] p-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted/60">In deck</p>
            <p className="mt-1.5 font-mono text-2xl font-semibold leading-none text-paper">{allCards.length}</p>
          </div>
          <div className="rounded-2xl border border-white/[.07] bg-white/[.03] p-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted/60">Mastered</p>
            <p className="mt-1.5 font-mono text-2xl font-semibold leading-none text-paper">{masteredCount}</p>
          </div>
        </div>

        <p className="mt-4 text-xs text-muted">
          {nextLabel ? (
            <>
              Next review in <span className="font-mono text-gold">{nextLabel}</span>.
            </>
          ) : (
            'Every card is scheduled into the future.'
          )}
        </p>

        <UpcomingList cards={upcoming} clock={clock} />

        <div className="mt-6 flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
          <Link href="/learn" className="btn-primary">
            Back to the path
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link href="/dashboard" className="btn-secondary">
            Open dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function ReviewPage() {
  const { ready, srsCards, reviewCard } = useAuth();

  const [clock, setClock] = useState(0);
  const [flippedId, setFlippedId] = useState<string | null>(null);
  const [pendingRating, setPendingRating] = useState<SrsRating | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastRating, setLastRating] = useState<LastRating | null>(null);
  const [session, setSession] = useState<SessionStats>({ reviewed: 0, xp: 0 });
  const [justRated, setJustRated] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!ready) return;
    const tick = () => setClock(Date.now());
    tick();
    const timer = window.setInterval(tick, 30000);
    return () => window.clearInterval(timer);
  }, [ready]);

  const hydrated = ready && clock > 0;

  const allCards = useMemo(() => sortByDueDate(Object.values(srsCards)), [srsCards]);
  const masteredCount = useMemo(() => allCards.filter(isCardMastered).length, [allCards]);
  const dueCards = useMemo(
    () =>
      allCards.filter((card) => {
        if (!isCardDue(card, clock)) return false;
        const optimisticNext = justRated[card.cardId];
        if (optimisticNext !== undefined && optimisticNext > clock) return false;
        return true;
      }),
    [allCards, clock, justRated],
  );

  const currentCard = dueCards[0] ?? null;
  const currentVocab = currentCard ? getVocabByCardId(currentCard.cardId) : undefined;
  const flipped = currentCard !== null && flippedId === currentCard.cardId;
  const sessionTotal = session.reviewed + dueCards.length;
  const sessionProgress = sessionTotal > 0 ? Math.round((session.reviewed / sessionTotal) * 100) : 0;

  const handleFlip = useCallback(() => {
    if (!currentCard || pendingRating !== null) return;
    const next = flippedId === currentCard.cardId ? null : currentCard.cardId;
    setFlippedId(next);
    if (next) playSfx('flip');
  }, [currentCard, flippedId, pendingRating]);

  const handleRate = useCallback(
    async (rating: SrsRating) => {
      if (!currentCard || pendingRating !== null) return;
      const cardId = currentCard.cardId;
      const option = RATING_OPTIONS.find((item) => item.rating === rating);
      setPendingRating(rating);
      setError(null);

      try {
        const result = await reviewCard(cardId, rating);
        const now = Date.now();
        const nextLabel = formatDelay(Math.max(0, result.card.nextReviewAt - now));
        setJustRated((previous) => ({ ...previous, [cardId]: result.card.nextReviewAt }));
        setLastRating({
          hanzi: result.card.hanzi,
          label: option?.label ?? rating,
          nextLabel,
          xpEarned: result.xpEarned,
          mastered: isCardMastered(result.card),
        });
        setSession((previous) => ({
          reviewed: previous.reviewed + 1,
          xp: previous.xp + result.xpEarned,
        }));
        setClock(now);
      } catch (caught) {
        setError(
          caught instanceof Error && caught.message
            ? caught.message
            : 'Could not save this review. Check your connection and try again.',
        );
      } finally {
        setPendingRating(null);
      }
    },
    [currentCard, pendingRating, reviewCard],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (!currentCard || pendingRating !== null) return;

      if ((event.key === ' ' || event.key === 'Enter') && !flipped) {
        // Let focused buttons and links handle their own activation.
        if (target && (target.tagName === 'BUTTON' || target.tagName === 'A')) return;
        event.preventDefault();
        handleFlip();
        return;
      }

      const index = ['1', '2', '3', '4'].indexOf(event.key);
      if (index >= 0 && flipped) {
        event.preventDefault();
        void handleRate(RATING_OPTIONS[index].rating);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentCard, flipped, pendingRating, handleFlip, handleRate]);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-20 pt-6 sm:px-6 sm:pt-8 md:pb-16">
      <header>
        <p className="eyebrow">
          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
          SRS Review
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-paper sm:text-4xl">
          Review at the right moment.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          Huang uses a real SM-2 scheduler. Rate how well you remembered each word, and it returns just before you would
          forget it — first in 10 minutes, then days, then weeks.
        </p>
      </header>

      {!hydrated ? (
        <div className="mt-6 space-y-4" aria-busy="true" aria-label="Loading your review deck">
          <div className="skeleton h-16 w-full rounded-3xl" />
          <div className="skeleton h-[440px] w-full rounded-3xl sm:h-[480px]" />
          <div className="skeleton h-12 w-full rounded-full" />
        </div>
      ) : allCards.length === 0 ? (
        <DeckEmpty />
      ) : !currentCard ? (
        session.reviewed > 0 ? (
          <SessionComplete session={session} allCards={allCards} masteredCount={masteredCount} clock={clock} />
        ) : (
          <CaughtUp allCards={allCards} masteredCount={masteredCount} clock={clock} />
        )
      ) : (
        <>
          <div className="panel mt-6 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-muted">
                <span className="rounded-full border border-gold/25 bg-gold/10 px-2.5 py-1 text-gold">
                  {dueCards.length} due now
                </span>
                <span className="rounded-full border border-white/10 bg-white/[.03] px-2.5 py-1">
                  Reviewed {session.reviewed}
                </span>
                <span className="rounded-full border border-white/10 bg-white/[.03] px-2.5 py-1 text-gold/90">
                  +{session.xp} XP
                </span>
              </div>
              <span className="font-mono text-[11px] text-muted/70">
                {allCards.length} card{allCards.length === 1 ? '' : 's'} in deck
              </span>
            </div>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/[.07]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#D4AF37] to-[#F59E0B] transition-[width] duration-500"
                style={{ width: `${sessionProgress}%` }}
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-2xl border border-rose-400/25 bg-rose-400/10 px-4 py-3 text-sm leading-relaxed text-rose-100"
            >
              <CircleX className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                <span className="font-medium">Review not saved.</span> {error} Your card is still here — try your
                rating again.
              </span>
            </div>
          )}

          {lastRating && (
            <motion.div
              initial={{ y: -6 }}
              animate={{ y: 0 }}
              className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-2xl border border-white/[.08] bg-white/[.03] px-4 py-2.5 text-xs"
            >
              <span className="text-muted">
                <span className="font-hanzi text-sm font-medium text-paper">{lastRating.hanzi}</span>
                {' · '}
                <span className="text-paper/85">{lastRating.label}</span>
                {' · next in '}
                <span className="font-mono text-paper/85">{lastRating.nextLabel}</span>
                {lastRating.mastered ? ' · mastered' : ''}
              </span>
              <span className="font-mono text-gold">+{lastRating.xpEarned} XP</span>
            </motion.div>
          )}

          <div className="mt-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted/60">
                Card {session.reviewed + 1} · due now
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted/60">
                Tone pattern {currentCard.tonePattern}
              </span>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={currentCard.cardId}
                initial={{ x: 18 }}
                animate={{ x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
              >
                <Flashcard3D card={currentCard} vocab={currentVocab} flipped={flipped} onFlip={handleFlip} />
              </motion.div>
            </AnimatePresence>
          </div>

          {!flipped ? (
            <div className="mt-4">
              <button
                type="button"
                onClick={handleFlip}
                disabled={pendingRating !== null}
                className="btn-secondary w-full !min-h-12"
              >
                Show answer
                <span className="ml-1 hidden rounded-md border border-white/10 bg-black/20 px-1.5 py-0.5 font-mono text-[10px] text-muted sm:inline">
                  Space
                </span>
              </button>
              <p className="mt-2 text-center text-xs text-muted/70">
                Tap the card or press Space to flip it. Then rate how well you remembered.
              </p>
            </div>
          ) : (
            <div className="mt-4">
              <p className="mb-2 text-center text-xs text-muted/70">How well did you remember?</p>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {RATING_OPTIONS.map((option) => {
                  const intervalLabel = previewIntervalLabel(currentCard, option.rating, clock);
                  const saving = pendingRating === option.rating;
                  return (
                    <button
                      key={option.rating}
                      type="button"
                      onClick={() => void handleRate(option.rating)}
                      disabled={pendingRating !== null}
                      aria-label={`${option.label}: next review in ${intervalLabel}. ${option.description}`}
                      className="flex flex-col items-start gap-1.5 rounded-2xl border border-white/10 bg-white/[.03] p-3 text-left transition hover:border-amber-400/40 hover:bg-white/[.05] active:scale-[.98] disabled:cursor-default disabled:opacity-60 sm:p-4"
                    >
                      <span className="flex w-full items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold" style={{ color: option.tone }}>
                          {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                          {option.label}
                        </span>
                        <span className="rounded-md border border-white/10 bg-black/20 px-1.5 py-0.5 font-mono text-[10px] text-muted">
                          {option.key}
                        </span>
                      </span>
                      <span className="font-mono text-[11px] text-paper/85">{saving ? 'Saving…' : intervalLabel}</span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-2.5 text-center font-mono text-[10px] uppercase tracking-[0.12em] text-muted/50">
                Keys 1–4 rate · Again returns in 10 minutes
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
