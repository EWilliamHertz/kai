'use client';

import { motion } from 'framer-motion';
import { ArrowRight, CircleCheck, CircleX, MessageCircle } from 'lucide-react';
import { useState } from 'react';
import { playSfx } from '@/lib/audio';
import type { DialogueCard } from '@/data/curriculum';
import { AudioButton } from './AudioButton';
import { PinyinText } from './PinyinText';

interface DialogueCheckProps {
  card: DialogueCard;
  onResult: (correct: boolean) => void;
  onNext: () => void;
}

export function DialogueCheck({ card, onResult, onNext }: DialogueCheckProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const answered = selected !== null;
  const isCorrect = selected === card.correctIndex;
  const correctOption = card.options[card.correctIndex];

  const choose = (index: number) => {
    if (answered) return;
    setSelected(index);
    const correct = index === card.correctIndex;
    playSfx(correct ? 'correct' : 'error');
    onResult(correct);
  };

  return (
    <article className="panel p-5 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="eyebrow">
          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
          Dialogue check
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted/60">Pick the natural reply</span>
      </div>

      <div className="mt-5 flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/30 bg-gold/10 font-mono text-sm font-semibold text-gold">
          {card.speaker.slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1 rounded-2xl rounded-tl-md border border-white/10 bg-white/[.04] p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <PinyinText
                hanzi={card.line.hanzi}
                pinyin={card.line.pinyin}
                english={card.line.english}
                size="md"
                hanziClassName="font-hanzi text-2xl font-medium leading-snug text-paper sm:text-3xl"
                pinyinClassName="mt-1.5"
                englishClassName="mt-1.5 text-sm leading-snug text-muted"
              />
            </div>
            <AudioButton text={card.line.hanzi} variant="icon" ariaLabel={`Play the line: ${card.line.hanzi}`} />
          </div>
        </div>
      </div>

      <h2 className="mt-5 text-lg font-semibold tracking-tight text-paper">What is the natural reply?</h2>

      <div className="mt-3 space-y-2.5">
        {card.options.map((option, index) => {
          const state = !answered
            ? 'idle'
            : index === card.correctIndex
              ? 'correct'
              : index === selected
                ? 'wrong'
                : 'dim';
          return (
            <button
              key={`${option.hanzi}-${index}`}
              type="button"
              disabled={answered}
              onClick={() => choose(index)}
              aria-pressed={selected === index}
              className={`flex w-full items-center gap-3 rounded-2xl border px-3.5 py-3 text-left transition ${
                state === 'correct'
                  ? 'border-emerald-400/35 bg-emerald-400/[.08]'
                  : state === 'wrong'
                    ? 'border-rose-400/35 bg-rose-400/[.08]'
                    : state === 'dim'
                      ? 'border-white/[.06] bg-white/[.015] opacity-55'
                      : 'border-white/10 bg-white/[.03] hover:border-amber-400/40 hover:bg-white/[.05]'
              }`}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border font-mono text-[11px] font-semibold ${
                  state === 'correct'
                    ? 'border-emerald-400/30 bg-emerald-400/10 text-emerald-200'
                    : state === 'wrong'
                      ? 'border-rose-400/30 bg-rose-400/10 text-rose-200'
                      : 'border-white/10 bg-white/[.03] text-muted'
                }`}
              >
                {String.fromCharCode(65 + index)}
              </span>
              <span className="min-w-0 flex-1">
                <PinyinText
                  hanzi={option.hanzi}
                  pinyin={option.pinyin}
                  english={option.english}
                  size="sm"
                  interactive={false}
                  hanziClassName="font-hanzi text-xl font-medium leading-snug text-paper"
                  pinyinClassName="mt-0.5"
                  englishClassName="mt-0.5 text-xs leading-snug text-muted"
                />
              </span>
              {state === 'correct' && <CircleCheck className="h-5 w-5 shrink-0 text-emerald-300" aria-hidden="true" />}
              {state === 'wrong' && <CircleX className="h-5 w-5 shrink-0 text-rose-300" aria-hidden="true" />}
            </button>
          );
        })}
      </div>

      {answered && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ y: 8 }}
          animate={{ y: 0 }}
          className={`mt-5 rounded-2xl border p-4 ${
            isCorrect ? 'border-emerald-400/25 bg-emerald-400/[.06]' : 'border-rose-400/25 bg-rose-400/[.06]'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {isCorrect ? (
              <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" aria-hidden="true" />
            ) : (
              <CircleX className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" aria-hidden="true" />
            )}
            <div className="min-w-0 flex-1">
              <p className={`text-sm font-semibold ${isCorrect ? 'text-emerald-100' : 'text-rose-100'}`}>
                {isCorrect ? 'That sounds natural.' : 'Not quite. The natural reply is:'}
              </p>
              <div className="mt-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <PinyinText
                    hanzi={correctOption.hanzi}
                    pinyin={correctOption.pinyin}
                    english={correctOption.english}
                    size="md"
                    forceFull
                    hanziClassName="font-hanzi text-2xl font-medium leading-snug text-paper"
                    pinyinClassName="mt-1"
                    englishClassName="mt-1 text-sm leading-snug text-muted"
                  />
                </div>
                <AudioButton text={correctOption.hanzi} variant="icon" ariaLabel="Play the natural reply" />
              </div>
              <p className="mt-3 text-xs leading-relaxed text-muted">{card.explanation}</p>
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
