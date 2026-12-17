'use client';

import { motion } from 'framer-motion';
import { RotateCw } from 'lucide-react';
import type { CSSProperties, KeyboardEvent } from 'react';
import { useAuth } from '@/context/AuthContext';
import { TONE_BY_NUMBER, describeTones, getToneSequence, type ToneNumber } from '@/lib/tones';
import type { VaultWord } from '@/data/curriculum';
import type { SrsCard } from '@/lib/srs';
import { AudioButton } from './AudioButton';
import { PinyinSyllables } from './PinyinText';

interface Flashcard3DProps {
  card: SrsCard;
  vocab?: VaultWord;
  flipped: boolean;
  onFlip: () => void;
}

const FACE_STYLE: CSSProperties = {
  backfaceVisibility: 'hidden',
  WebkitBackfaceVisibility: 'hidden',
};

const BACK_FACE_STYLE: CSSProperties = {
  ...FACE_STYLE,
  transform: 'rotateY(180deg)',
};

/** A real 3D flip card: front shows Hanzi (+ optional Pinyin and audio); back shows the full breakdown. */
export function Flashcard3D({ card, vocab, flipped, onFlip }: Flashcard3DProps) {
  const { settings } = useAuth();
  const tones: ToneNumber[] = getToneSequence(card.pinyin);
  const showFrontPinyin = settings.displayMode !== 'immersion';

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onFlip();
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onFlip}
      onKeyDown={onKeyDown}
      aria-label={flipped ? 'Hide answer and show the Hanzi' : 'Reveal the answer'}
      aria-pressed={flipped}
      className="relative h-[440px] w-full cursor-pointer select-none outline-none [perspective:1800px] sm:h-[480px]"
    >
      <motion.div
        className="relative h-full w-full"
        style={{ transformStyle: 'preserve-3d' }}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Front */}
        <div
          style={FACE_STYLE}
          className="absolute inset-0 flex h-full w-full flex-col overflow-hidden rounded-[28px] border border-white/10 bg-gradient-to-b from-[#1b1b21] via-[#131317] to-[#0f0f12] p-5 shadow-[0_34px_80px_-40px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.05)] sm:p-7"
        >
          <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-gold/10 blur-3xl" />
          <div className="relative flex items-center justify-between gap-3">
            <span className="rounded-full border border-white/10 bg-white/[.03] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
              SRS card
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted/60">
              {tones.length} {tones.length === 1 ? 'syllable' : 'syllables'}
            </span>
          </div>

          <div className="relative flex flex-1 flex-col items-center justify-center gap-4 py-4">
            <span className="font-hanzi text-7xl font-medium leading-none text-paper sm:text-8xl">{card.hanzi}</span>
            {showFrontPinyin && (
              <PinyinSyllables pinyin={card.pinyin} className="block text-2xl text-paper sm:text-3xl" />
            )}
            <AudioButton text={card.hanzi} variant="icon" size="lg" ariaLabel={`Play “${card.hanzi}”`} />
          </div>

          <div className="relative flex items-center justify-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-muted/70">
            <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
            Tap the card to flip
          </div>
        </div>

        {/* Back */}
        <div
          style={BACK_FACE_STYLE}
          className="absolute inset-0 flex h-full w-full flex-col overflow-y-auto rounded-[28px] border border-amber-400/20 bg-gradient-to-b from-[#1d1b16] via-[#141317] to-[#0f0f12] p-5 shadow-[0_34px_80px_-40px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.05)] sm:p-7"
        >
          <div className="flex items-center justify-between gap-3">
            <span className="eyebrow">Answer</span>
            <div className="flex flex-wrap justify-end gap-1.5">
              {tones.map((tone, index) => {
                const info = TONE_BY_NUMBER[tone];
                return (
                  <span
                    key={`${tone}-${index}`}
                    className="rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold"
                    style={{ color: info.color, borderColor: `${info.color}55`, backgroundColor: `${info.color}14` }}
                    title={`${info.label}: ${info.name}`}
                  >
                    {info.label} · {info.code}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="mt-4">
            <PinyinSyllables pinyin={card.pinyin} className="block text-3xl font-medium leading-tight text-paper" />
            <p className="mt-1 text-xs text-muted">{describeTones(tones)}</p>
            <h2 className="mt-2 text-xl font-semibold leading-snug tracking-tight text-paper sm:text-2xl">{card.english}</h2>
            {vocab?.literal && <p className="mt-1.5 text-xs italic leading-relaxed text-muted">lit. {vocab.literal}</p>}
          </div>

          {vocab?.note && (
            <p className="mt-3 rounded-2xl border border-white/[.07] bg-white/[.03] p-3 text-xs leading-relaxed text-muted">
              {vocab.note}
            </p>
          )}

          {vocab?.example && (
            <div className="mt-4 rounded-2xl border border-white/[.07] bg-black/25 p-3.5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted/60">Example</p>
                  <p className="mt-1.5 font-hanzi text-2xl font-medium leading-snug text-paper">{vocab.example.hanzi}</p>
                  <PinyinSyllables pinyin={vocab.example.pinyin} className="mt-1 block text-sm text-paper" />
                  <p className="mt-1 text-xs leading-snug text-muted">{vocab.example.english}</p>
                </div>
                <AudioButton
                  text={vocab.example.hanzi}
                  variant="icon"
                  ariaLabel={`Play example: ${vocab.example.hanzi}`}
                />
              </div>
            </div>
          )}

          <div className="mt-auto flex items-center justify-center gap-2 pt-4 text-[11px] font-medium uppercase tracking-[0.14em] text-muted/60">
            <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
            Tap to flip back
          </div>
        </div>
      </motion.div>
    </div>
  );
}
