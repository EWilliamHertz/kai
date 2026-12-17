'use client';

import { motion } from 'framer-motion';
import { ArrowRight, Check, CircleCheck, GitMerge, RotateCcw } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { playSfx } from '@/lib/audio';
import { seededShuffle } from '@/lib/shuffle';
import type { MatchCard, MatchItem } from '@/data/curriculum';
import { PinyinSyllables } from './PinyinText';

interface MatchPairsProps {
  card: MatchCard;
  onResult: (correct: boolean) => void;
  onNext: () => void;
}

export function MatchPairs({ card, onResult, onNext }: MatchPairsProps) {
  const leftItems = useMemo(() => seededShuffle(card.items, `${card.id}-left`), [card.id, card.items]);
  const rightItems = useMemo(() => seededShuffle(card.items, `${card.id}-right`), [card.id, card.items]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [wrongRightId, setWrongRightId] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);
  const flashTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (flashTimer.current !== null) window.clearTimeout(flashTimer.current);
    };
  }, []);

  const chooseLeft = (item: MatchItem) => {
    if (finished || matched.includes(item.cardId)) return;
    setSelectedId((current) => (current === item.cardId ? null : item.cardId));
  };

  const chooseRight = (item: MatchItem) => {
    if (finished || matched.includes(item.cardId) || !selectedId) return;
    if (selectedId === item.cardId) {
      const nextMatched = [...matched, item.cardId];
      setMatched(nextMatched);
      setSelectedId(null);
      playSfx('correct');
      if (nextMatched.length === card.items.length) {
        setFinished(true);
        onResult(mistakes === 0);
      }
      return;
    }

    const nextMistakes = mistakes + 1;
    setMistakes(nextMistakes);
    setSelectedId(null);
    setWrongRightId(item.cardId);
    playSfx('error');
    if (flashTimer.current !== null) window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => {
      setWrongRightId(null);
      flashTimer.current = null;
    }, 480);
  };

  const cleanSweep = mistakes === 0;

  return (
    <article className="panel p-5 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="eyebrow">
          <GitMerge className="h-3.5 w-3.5" aria-hidden="true" />
          Match pairs
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted/60">
          {matched.length} / {card.items.length} matched
        </span>
      </div>

      <h2 className="mt-3 text-xl font-semibold tracking-tight text-paper sm:text-2xl">
        Match each Hanzi to its Pinyin and meaning.
      </h2>
      <p className="mt-2 text-sm text-muted">
        Tap a Hanzi on the left, then tap its match on the right.
        {mistakes > 0 && !finished && (
          <span className="ml-1 text-amber-200/80">
            {mistakes} wrong {mistakes === 1 ? 'try' : 'tries'} so far.
          </span>
        )}
      </p>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div>
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted/60">Hanzi</p>
          <div className="flex flex-col gap-2.5">
            {leftItems.map((item) => {
              const isMatched = matched.includes(item.cardId);
              const isSelected = selectedId === item.cardId;
              return (
                <motion.button
                  key={item.cardId}
                  type="button"
                  layout
                  onClick={() => chooseLeft(item)}
                  disabled={isMatched || finished}
                  aria-pressed={isSelected}
                  className={`relative flex min-h-[72px] w-full items-center justify-center rounded-2xl border px-2 py-3 font-hanzi text-4xl leading-none transition sm:text-5xl ${
                    isMatched
                      ? 'border-emerald-400/25 bg-emerald-400/[.07] text-emerald-100/80'
                      : isSelected
                        ? 'border-gold/60 bg-gold/10 text-paper ring-1 ring-gold/40'
                        : 'border-white/10 bg-white/[.03] text-paper hover:border-amber-400/35 hover:bg-white/[.05]'
                  }`}
                >
                  {item.hanzi}
                  {isMatched && (
                    <Check className="absolute right-2 top-2 h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted/60">
            Pinyin + meaning
          </p>
          <div className="flex flex-col gap-2.5">
            {rightItems.map((item) => {
              const isMatched = matched.includes(item.cardId);
              const isWrong = wrongRightId === item.cardId;
              return (
                <motion.button
                  key={item.cardId}
                  type="button"
                  layout
                  onClick={() => chooseRight(item)}
                  disabled={isMatched || finished}
                  className={`flex min-h-[72px] w-full flex-col items-start justify-center rounded-2xl border px-3 py-2.5 text-left transition ${
                    isMatched
                      ? 'border-emerald-400/25 bg-emerald-400/[.06] opacity-75'
                      : isWrong
                        ? 'border-rose-400/60 bg-rose-400/10'
                        : 'border-white/10 bg-white/[.03] hover:border-amber-400/35 hover:bg-white/[.05]'
                  }`}
                >
                  <PinyinSyllables pinyin={item.pinyin} className="block text-base font-medium leading-snug text-paper" />
                  <span className="mt-0.5 text-xs leading-snug text-muted">{item.english}</span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      {finished && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ y: 8 }}
          animate={{ y: 0 }}
          className={`mt-5 rounded-2xl border p-4 ${
            cleanSweep ? 'border-emerald-400/25 bg-emerald-400/[.06]' : 'border-amber-400/25 bg-amber-400/[.06]'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {cleanSweep ? (
              <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" aria-hidden="true" />
            ) : (
              <RotateCcw className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" aria-hidden="true" />
            )}
            <div>
              <p className={`text-sm font-semibold ${cleanSweep ? 'text-emerald-100' : 'text-amber-100'}`}>
                {cleanSweep ? 'Clean sweep. Every pair was right on the first try.' : 'All pairs matched.'}
              </p>
              {!cleanSweep && (
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  You matched all {card.items.length} pairs with {mistakes} wrong {mistakes === 1 ? 'try' : 'tries'}.
                  This card counts as one to review.
                </p>
              )}
            </div>
          </div>
          <button type="button" onClick={onNext} className="btn-primary mt-4 w-full sm:ml-auto sm:flex sm:w-auto">
            Continue
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </motion.div>
      )}
    </article>
  );
}
