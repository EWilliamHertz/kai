'use client';

import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { ArrowRight, Check, CircleCheck, CircleX, Languages, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { playSfx } from '@/lib/audio';
import type { BuilderCard, BuilderTile } from '@/data/curriculum';
import { PinyinSyllables, PinyinText } from './PinyinText';

interface SentenceBuilderProps {
  card: BuilderCard;
  onResult: (correct: boolean) => void;
  onNext: () => void;
}

export function SentenceBuilder({ card, onResult, onNext }: SentenceBuilderProps) {
  const [placed, setPlaced] = useState<BuilderTile[]>([]);
  const [status, setStatus] = useState<'building' | 'correct' | 'wrong'>('building');

  const bank = useMemo(
    () => card.tiles.filter((tile) => !placed.some((item) => item.tileId === tile.tileId)),
    [card.tiles, placed],
  );

  const answerHanzi = useMemo(() => {
    const commaSet = new Set(card.commaAfter);
    return (
      card.parts.map((part, index) => `${part.hanzi}${commaSet.has(index) ? '，' : ''}`).join('') + card.punctuation
    );
  }, [card]);

  const answerPinyin = useMemo(() => {
    const commaSet = new Set(card.commaAfter);
    return card.parts.map((part, index) => `${part.pinyin}${commaSet.has(index) ? ',' : ''}`).join(' ');
  }, [card]);

  const placeTile = (tile: BuilderTile) => {
    if (status !== 'building' || placed.length >= card.parts.length) return;
    setPlaced((current) => [...current, tile]);
  };

  const removeTile = (tileId: string) => {
    if (status !== 'building') return;
    setPlaced((current) => current.filter((tile) => tile.tileId !== tileId));
  };

  const check = () => {
    if (status !== 'building' || placed.length !== card.parts.length) return;
    const expected = card.parts.map((part) => part.hanzi).join('');
    const actual = placed.map((tile) => tile.hanzi).join('');
    const correct = actual === expected;
    setStatus(correct ? 'correct' : 'wrong');
    playSfx(correct ? 'correct' : 'error');
    onResult(correct);
  };

  const reset = () => {
    if (status !== 'building') return;
    setPlaced([]);
  };

  const commaSet = new Set(card.commaAfter);
  const complete = placed.length === card.parts.length;
  const showPunctuation = complete || status !== 'building';

  return (
    <article className="panel p-5 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="eyebrow">
          <Languages className="h-3.5 w-3.5" aria-hidden="true" />
          Sentence builder
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted/60">
          {placed.length} / {card.parts.length} tiles
        </span>
      </div>

      <h2 className="mt-3 text-2xl font-semibold tracking-tight text-paper sm:text-3xl">{card.promptEnglish}</h2>
      <p className="mt-2 text-sm text-muted">Tap the tiles in the order that builds the Mandarin sentence.</p>

      <LayoutGroup>
        <div
          className={`mt-5 flex min-h-[104px] flex-wrap content-center items-center gap-2 rounded-2xl border border-dashed p-3 transition-colors ${
            status === 'correct'
              ? 'border-emerald-400/30 bg-emerald-400/[.05]'
              : status === 'wrong'
                ? 'border-rose-400/30 bg-rose-400/[.05]'
                : 'border-white/15 bg-black/25'
          }`}
          aria-label="Your sentence"
        >
          <AnimatePresence initial={false}>
            {placed.map((tile, index) => (
              <motion.div
                key={tile.tileId}
                layout
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 500, damping: 36 }}
                className="flex items-center gap-1"
              >
                <button
                  type="button"
                  onClick={() => removeTile(tile.tileId)}
                  disabled={status !== 'building'}
                  aria-label={`Remove ${tile.hanzi}`}
                  className={`rounded-xl border px-3 py-2 text-left transition ${
                    status === 'building'
                      ? 'border-gold/35 bg-gold/10 hover:border-rose-300/50'
                      : status === 'correct'
                        ? 'border-emerald-400/30 bg-emerald-400/10'
                        : 'border-rose-400/25 bg-rose-400/10'
                  }`}
                >
                  <PinyinText hanzi={tile.hanzi} pinyin={tile.pinyin} size="sm" interactive={false} pinyinClassName="mt-0.5" />
                </button>
                {commaSet.has(index) && <span className="px-0.5 font-hanzi text-2xl text-muted">，</span>}
              </motion.div>
            ))}
          </AnimatePresence>

          {placed.length === 0 && (
            <span className="flex flex-col items-center gap-0.5 px-2 py-3 text-sm text-muted/60">
              <span>Your sentence will appear here.</span>
              <span className="text-[11px] text-muted/40">Tap a tile below to begin.</span>
            </span>
          )}

          {showPunctuation && placed.length > 0 && (
            <span className="font-hanzi text-2xl text-muted/80" aria-hidden="true">
              {card.punctuation}
            </span>
          )}
        </div>

        <div className="mt-4 flex min-h-[52px] flex-wrap gap-2" aria-label="Word tiles">
          <AnimatePresence initial={false}>
            {bank.map((tile) => (
              <motion.button
                key={tile.tileId}
                type="button"
                layout
                initial={{ scale: 0.92 }}
                animate={{ scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ type: 'spring', stiffness: 500, damping: 36 }}
                onClick={() => placeTile(tile)}
                disabled={status !== 'building'}
                className="rounded-xl border border-white/10 bg-white/[.04] px-3 py-2 text-left transition hover:border-amber-400/40 hover:bg-white/[.07] active:scale-[.98] disabled:opacity-50"
              >
                <PinyinText hanzi={tile.hanzi} pinyin={tile.pinyin} size="sm" interactive={false} pinyinClassName="mt-0.5" />
              </motion.button>
            ))}
          </AnimatePresence>
          {bank.length === 0 && status === 'building' && (
            <span className="self-center text-xs text-muted/70">All tiles placed. Check your answer.</span>
          )}
        </div>
      </LayoutGroup>

      {status === 'building' ? (
        <div className="mt-6 flex items-center justify-between gap-3 border-t border-white/[.07] pt-5">
          <button
            type="button"
            onClick={reset}
            disabled={placed.length === 0}
            className="btn-ghost !min-h-10 disabled:opacity-40"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Clear
          </button>
          <button type="button" onClick={check} disabled={!complete} className="btn-primary min-w-[9.5rem]">
            <Check className="h-4 w-4" aria-hidden="true" />
            Check sentence
          </button>
        </div>
      ) : (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ y: 8 }}
          animate={{ y: 0 }}
          className={`mt-5 rounded-2xl border p-4 ${
            status === 'correct'
              ? 'border-emerald-400/25 bg-emerald-400/[.06]'
              : 'border-rose-400/25 bg-rose-400/[.06]'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {status === 'correct' ? (
              <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" aria-hidden="true" />
            ) : (
              <CircleX className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" aria-hidden="true" />
            )}
            <div className="min-w-0 flex-1">
              <p className={`text-sm font-semibold ${status === 'correct' ? 'text-emerald-100' : 'text-rose-100'}`}>
                {status === 'correct' ? 'Exactly right.' : 'Not quite. The natural order is:'}
              </p>
              <p className="mt-2 font-hanzi text-2xl font-medium leading-relaxed text-paper">{answerHanzi}</p>
              <PinyinSyllables pinyin={answerPinyin} className="mt-1 block text-sm text-paper" />
              <p className="mt-1.5 text-xs text-muted">{card.promptEnglish}</p>
              {card.note && <p className="mt-2.5 text-xs leading-relaxed text-muted/85">{card.note}</p>}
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
