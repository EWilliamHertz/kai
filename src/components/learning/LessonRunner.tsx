'use client';

import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  CircleCheck,
  CircleX,
  Ear,
  Flame,
  Layers,
  Lightbulb,
  Loader2,
  Lock,
  RotateCcw,
  Sparkles,
  Target,
  Volume2,
} from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  getModuleById,
  type ConceptCard,
  type Lesson,
  type LessonCard,
  type ListeningCard,
  type ListeningOption,
} from '@/data/curriculum';
import { useAuth } from '@/context/AuthContext';
import { playSfx, speak, stopSpeaking } from '@/lib/audio';
import type { LessonCompletionResult } from '@/lib/progress';
import { countDue } from '@/lib/srs';
import { describeTones, getToneSequence } from '@/lib/tones';
import { DISPLAY_MODES, type DisplayMode } from '@/lib/types';
import { AudioButton } from './AudioButton';
import { DialogueCheck } from './DialogueCheck';
import { MatchPairs } from './MatchPairs';
import { PinyinSyllables, PinyinText } from './PinyinText';
import { SentenceBuilder } from './SentenceBuilder';

type Phase = 'playing' | 'finishing' | 'summary';

const CARD_LABELS: Record<LessonCard['type'], string> = {
  concept: 'Concept',
  listening: 'Listening',
  builder: 'Sentence builder',
  match: 'Match pairs',
  dialogue: 'Dialogue',
};

const MODE_LABELS: Record<DisplayMode, string> = {
  full: 'Full assist',
  pinyin: 'Pinyin only',
  immersion: 'Immersion',
};

function scrollContentToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function TrainingWheelsToggle() {
  const { settings, updateSettings } = useAuth();
  const activeMode = DISPLAY_MODES.find((mode) => mode.id === settings.displayMode) ?? DISPLAY_MODES[0];

  return (
    <div className="mt-3">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted/70">Training wheels</span>
        <span className="hidden text-[11px] text-muted sm:block">{activeMode?.description}</span>
      </div>
      <div
        role="group"
        aria-label="Training wheels display mode"
        className="mt-1.5 grid grid-cols-3 gap-1 rounded-full border border-white/[.08] bg-white/[.025] p-1"
      >
        {DISPLAY_MODES.map((mode) => {
          const active = settings.displayMode === mode.id;
          return (
            <button
              key={mode.id}
              type="button"
              onClick={() => void updateSettings({ displayMode: mode.id })}
              aria-pressed={active}
              title={mode.description}
              className={`h-8 rounded-full px-2 text-xs transition ${
                active ? 'gold-fill font-semibold' : 'font-medium text-muted hover:text-paper'
              }`}
            >
              {MODE_LABELS[mode.id]}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ConceptCardView({ card, onNext }: { card: ConceptCard; onNext: () => void }) {
  const { settings, ready } = useAuth();
  const mode: DisplayMode = ready ? settings.displayMode : 'full';
  const tones = getToneSequence(card.pinyin);
  const compact = Array.from(card.hanzi.replace(/\s/g, '')).length > 5;
  const hanziSize = compact ? 'text-4xl sm:text-6xl' : 'text-6xl sm:text-7xl';

  return (
    <article className="panel p-5 sm:p-8">
      <div className="flex flex-wrap items-center gap-2">
        <span className="eyebrow">
          <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
          Concept
        </span>
        {tones.length > 0 && (
          <span className="rounded-full border border-white/10 bg-white/[.03] px-2.5 py-1 font-mono text-[10px] text-muted">
            {describeTones(tones)}
          </span>
        )}
      </div>

      <div className="mt-5">
        <PinyinText
          hanzi={card.hanzi}
          pinyin={card.pinyin}
          english={card.english}
          size="xl"
          align="left"
          hanziClassName={`${hanziSize} font-medium leading-tight text-paper`}
          pinyinClassName="mt-2.5 font-medium"
          englishClassName="mt-2 text-base leading-snug text-paper/85 sm:text-lg"
        />
      </div>

      {mode === 'full' ? (
        <>
          <p className="mt-4 border-l-2 border-gold/50 pl-3 font-mono text-xs leading-relaxed text-muted sm:text-[13px]">
            <span className="text-gold/90">lit.</span> {card.literal}
          </p>
          <div className="mt-5 rounded-2xl border border-white/[.07] bg-white/[.03] p-4">
            <p className="flex items-start gap-2.5 text-sm leading-relaxed text-muted">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <span>
                <span className="font-medium text-paper">Grammar note. </span>
                {card.note}
              </span>
            </p>
          </div>
        </>
      ) : (
        <p className="mt-4 text-xs leading-relaxed text-muted/70">
          The literal breakdown and grammar note are hidden in {MODE_LABELS[mode].toLowerCase()} mode. Switch to Full
          assist above to see them.
        </p>
      )}

      {card.example && (
        <div className="mt-5 rounded-2xl border border-white/[.07] bg-black/20 p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted/60">Example</p>
              <div className="mt-2">
                <PinyinText
                  hanzi={card.example.hanzi}
                  pinyin={card.example.pinyin}
                  english={card.example.english}
                  size="md"
                  hanziClassName="font-hanzi text-2xl font-medium leading-snug text-paper sm:text-3xl"
                  pinyinClassName="mt-1"
                  englishClassName="mt-1 text-xs leading-snug text-muted"
                />
              </div>
            </div>
            <AudioButton
              text={card.example.hanzi}
              variant="icon"
              ariaLabel={`Play example: ${card.example.hanzi}`}
            />
          </div>
        </div>
      )}

      <div className="mt-6 flex flex-col gap-4 border-t border-white/[.07] pt-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted/60">Listen</p>
          <AudioButton text={card.hanzi} showSlow variant="soft" />
        </div>
        <button type="button" onClick={onNext} className="btn-primary w-full sm:w-auto">
          Got it
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}

function ListeningCardView({
  card,
  onResult,
  onNext,
}: {
  card: ListeningCard;
  onResult: (correct: boolean) => void;
  onNext: () => void;
}) {
  const { settings } = useAuth();
  const [selected, setSelected] = useState<number | null>(null);
  const [playingRate, setPlayingRate] = useState<number | null>(null);
  const answered = selected !== null;
  const isCorrect = selected === card.correctIndex;
  const defaultRate = settings.speechRate === 0.65 ? 0.65 : 1;

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const play = (rate: number) => {
    if (playingRate === rate) {
      stopSpeaking();
      setPlayingRate(null);
      return;
    }
    setPlayingRate(rate);
    speak(card.audioHanzi, {
      rate,
      onStart: () => setPlayingRate(rate),
      onEnd: () => setPlayingRate((current) => (current === rate ? null : current)),
      onError: () => setPlayingRate((current) => (current === rate ? null : current)),
    });
  };

  const choose = (index: number) => {
    if (answered) return;
    setSelected(index);
    const correct = index === card.correctIndex;
    playSfx(correct ? 'correct' : 'error');
    onResult(correct);
  };

  const renderOption = (option: ListeningOption, state: 'idle' | 'correct' | 'wrong' | 'dim') => (
    <>
      {option.pinyin && (
        <PinyinSyllables
          pinyin={option.pinyin}
          className={`block font-medium leading-snug text-paper ${
            option.english ? 'text-lg sm:text-xl' : 'text-xl sm:text-2xl'
          }`}
        />
      )}
      {option.english && (
        <span
          className={`block leading-snug ${
            option.pinyin ? 'mt-0.5 text-xs text-muted' : 'text-base font-medium text-paper'
          }`}
        >
          {option.english}
        </span>
      )}
      {state === 'correct' && <CircleCheck className="ml-auto h-5 w-5 shrink-0 text-emerald-300" aria-hidden="true" />}
      {state === 'wrong' && <CircleX className="ml-auto h-5 w-5 shrink-0 text-rose-300" aria-hidden="true" />}
    </>
  );

  return (
    <article className="panel p-5 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="eyebrow">
          <Ear className="h-3.5 w-3.5" aria-hidden="true" />
          Listening
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted/60">Ear training</span>
      </div>

      <h2 className="mt-3 text-xl font-semibold tracking-tight text-paper sm:text-2xl">{card.prompt}</h2>

      <div className="mt-6 flex flex-col items-center">
        <div className="relative flex h-24 w-24 items-center justify-center">
          {playingRate !== null && (
            <span className="animate-pulse-ring absolute inset-0 rounded-full border border-gold/50" aria-hidden="true" />
          )}
          <button
            type="button"
            onClick={() => play(defaultRate)}
            aria-label={playingRate !== null ? 'Stop audio' : 'Play Mandarin audio'}
            className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#f1d77c] via-gold to-gold-bright text-obsidian shadow-[0_18px_45px_-16px_rgba(212,175,55,0.75)] transition active:scale-95"
          >
            <Volume2 className={`h-8 w-8 ${playingRate !== null ? 'animate-pulse' : ''}`} aria-hidden="true" />
          </button>
        </div>
        <div className="mt-3 flex items-center gap-1.5">
          {[1, 0.65].map((rate) => {
            const active = playingRate === rate;
            return (
              <button
                key={rate}
                type="button"
                onClick={() => play(rate)}
                className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[11px] font-medium transition ${
                  active
                    ? 'border-gold/50 bg-gold/10 text-gold'
                    : 'border-white/10 bg-white/[.03] text-muted hover:border-amber-400/30 hover:text-paper'
                }`}
              >
                <span className="font-mono text-[10px]">{rate === 1 ? '1.0×' : '0.65×'}</span>
                {rate === 1 ? 'Normal' : 'Slow'}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 space-y-2.5">
        {card.options.map((option, index) => {
          const state: 'idle' | 'correct' | 'wrong' | 'dim' = !answered
            ? 'idle'
            : index === card.correctIndex
              ? 'correct'
              : index === selected
                ? 'wrong'
                : 'dim';
          return (
            <button
              key={`${option.pinyin ?? option.english ?? 'option'}-${index}`}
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
                      ? 'border-white/[.06] bg-white/[.015] opacity-50'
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
              <span className="flex min-w-0 flex-1 flex-col">{renderOption(option, state)}</span>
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
                {isCorrect ? 'That is right.' : 'Not quite. Here is what you heard:'}
              </p>
              <div className="mt-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-hanzi text-3xl font-medium leading-none text-paper">{card.audioHanzi}</p>
                  <PinyinSyllables pinyin={card.audioPinyin} className="mt-1.5 block text-base text-paper" />
                  <p className="mt-0.5 text-xs text-muted">{card.audioEnglish}</p>
                </div>
                <AudioButton text={card.audioHanzi} variant="icon" ariaLabel="Play the answer" />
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

function SummaryView({
  lesson,
  summary,
  isAuthenticated,
  dueCount,
  onRestart,
  onSignIn,
}: {
  lesson: Lesson;
  summary: LessonCompletionResult;
  isAuthenticated: boolean;
  dueCount: number;
  onRestart: () => void;
  onSignIn: () => void;
}) {
  const stats = [
    {
      label: summary.firstCompletion ? 'XP earned' : 'Practice XP',
      value: `+${summary.xpEarned}`,
      sub: summary.firstCompletion ? 'First completion' : 'Practice round',
      icon: Sparkles,
    },
    {
      label: 'Accuracy',
      value: `${summary.accuracy}%`,
      sub: `${summary.correctCount} of ${summary.scoredCount} correct`,
      icon: Target,
    },
    {
      label: 'Review deck',
      value: `${summary.newCardsAdded}`,
      sub: summary.newCardsAdded === 1 ? 'New SRS card added' : 'New SRS cards added',
      icon: Layers,
    },
    {
      label: 'Streak',
      value: `${summary.streak}`,
      sub: summary.streak === 1 ? 'day in a row' : 'days in a row',
      icon: Flame,
    },
  ];

  return (
    <motion.article
      initial={{ y: 14 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
      className="panel relative mt-5 overflow-hidden p-5 text-center sm:p-8"
    >
      <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-gold/15 blur-3xl" />
      <div className="relative">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-gold/40 bg-gold/10 text-gold">
          <Sparkles className="h-7 w-7" aria-hidden="true" />
        </span>
        <p className="eyebrow mt-4">Lesson complete</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-paper sm:text-3xl">
          {lesson.title} <span className="font-hanzi text-xl font-medium text-muted sm:text-2xl">{lesson.hanziTitle}</span>
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
          {summary.accuracy === 100
            ? 'Perfect round. Every answer was right.'
            : summary.accuracy >= 70
              ? 'Solid work. Your new words are waiting in the review deck.'
              : 'Good start. A quick review will make these words stick.'}
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3 text-left sm:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="rounded-2xl border border-white/[.08] bg-white/[.03] p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted/70">{stat.label}</span>
                  <Icon className="h-4 w-4 shrink-0 text-gold/80" aria-hidden="true" />
                </div>
                <p className="mt-2 font-mono text-2xl font-semibold leading-none text-paper sm:text-3xl">{stat.value}</p>
                <p className="mt-1.5 text-[11px] leading-snug text-muted">{stat.sub}</p>
              </div>
            );
          })}
        </div>

        <p className="mt-4 text-xs text-muted/80">
          {isAuthenticated
            ? 'Progress, XP, and your review cards are saved to your account.'
            : 'Progress, XP, and your review cards are saved on this device.'}
        </p>

        {!isAuthenticated && (
          <div className="mt-4 rounded-2xl border border-gold/20 bg-gold/[.05] p-4 text-left sm:flex sm:items-center sm:justify-between sm:gap-4">
            <p className="text-sm leading-relaxed text-paper/85">
              <span className="font-medium text-gold">Keep going.</span> Sign in to merge this guest progress and unlock
              Modules 1–5.
            </p>
            <button type="button" onClick={onSignIn} className="btn-secondary mt-3 shrink-0 !border-gold/30 sm:mt-0">
              Sign in to sync
            </button>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:justify-center">
          <Link href="/review" className="btn-primary w-full sm:w-auto">
            <Layers className="h-4 w-4" aria-hidden="true" />
            Review deck
            {dueCount > 0 && <span className="rounded-full bg-black/15 px-2 py-0.5 font-mono text-[10px]">{dueCount} due</span>}
          </Link>
          <button type="button" onClick={onRestart} className="btn-secondary w-full sm:w-auto">
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Practice again
          </button>
          <Link href="/learn" className="btn-secondary w-full sm:w-auto">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            Back to path
          </Link>
        </div>
      </div>
    </motion.article>
  );
}

export function LessonRunner({ lesson }: { lesson: Lesson }) {
  const {
    ready,
    isAuthenticated,
    canAccessLesson,
    completeLesson,
    openAuthModal,
    srsCards,
  } = useAuth();

  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>('playing');
  const [summary, setSummary] = useState<LessonCompletionResult | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const resultsRef = useRef<Record<string, boolean>>({});
  const finishingRef = useRef(false);

  const module = getModuleById(lesson.moduleId);
  const moduleNumber = module?.number ?? 0;
  const moduleTitle = module?.title ?? 'Lesson';
  const cards = lesson.cards;
  const currentCard = cards[Math.min(index, cards.length - 1)];
  const allowed = ready ? canAccessLesson(lesson.id) : false;
  const dueCount = ready ? countDue(srsCards) : 0;

  const handleResult = useCallback((cardId: string, correct: boolean) => {
    if (cardId in resultsRef.current) return;
    resultsRef.current = { ...resultsRef.current, [cardId]: correct };
  }, []);

  const finishLesson = async () => {
    if (finishingRef.current) return;
    finishingRef.current = true;
    setPhase('finishing');
    setSaveError(null);
    scrollContentToTop();

    const scored = cards.filter((card) => card.type !== 'concept');
    const correct = scored.reduce((total, card) => total + (resultsRef.current[card.id] ? 1 : 0), 0);

    try {
      const result = await completeLesson(lesson.id, correct, scored.length);
      setSummary(result);
      setPhase('summary');
      playSfx('complete');
      scrollContentToTop();
    } catch (error) {
      finishingRef.current = false;
      setSaveError(
        error instanceof Error && error.message
          ? error.message
          : 'Your lesson could not be saved. Check your connection and try again.',
      );
      setPhase('playing');
      scrollContentToTop();
    }
  };

  const handleNext = () => {
    if (phase !== 'playing') return;
    if (index < cards.length - 1) {
      setIndex((current) => current + 1);
      scrollContentToTop();
    } else {
      void finishLesson();
    }
  };

  const restart = () => {
    resultsRef.current = {};
    finishingRef.current = false;
    setSummary(null);
    setSaveError(null);
    setIndex(0);
    setPhase('playing');
    scrollContentToTop();
  };

  const renderCard = (card: LessonCard) => {
    switch (card.type) {
      case 'concept':
        return <ConceptCardView card={card} onNext={handleNext} />;
      case 'listening':
        return (
          <ListeningCardView
            card={card}
            onResult={(correct) => handleResult(card.id, correct)}
            onNext={handleNext}
          />
        );
      case 'builder':
        return (
          <SentenceBuilder
            card={card}
            onResult={(correct) => handleResult(card.id, correct)}
            onNext={handleNext}
          />
        );
      case 'match':
        return (
          <MatchPairs card={card} onResult={(correct) => handleResult(card.id, correct)} onNext={handleNext} />
        );
      case 'dialogue':
        return (
          <DialogueCheck
            card={card}
            onResult={(correct) => handleResult(card.id, correct)}
            onNext={handleNext}
          />
        );
      default:
        return null;
    }
  };

  const progressPercent = Math.round(((Math.min(index + 1, cards.length)) / cards.length) * 100);
  const isFinishing = phase === 'finishing';

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-24 pt-4 sm:px-6 sm:pt-8 md:pb-16">
      <div className="flex items-center justify-between gap-3">
        <Link href="/learn" className="btn-ghost -ml-2 !min-h-9 !px-2">
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          Path
        </Link>
        <span className="truncate font-mono text-[10px] uppercase tracking-[0.16em] text-muted/60">
          Module {moduleNumber} · {moduleTitle}
        </span>
      </div>

      {!ready ? (
        <div className="mt-6 space-y-4" aria-busy="true" aria-label="Loading lesson">
          <div className="skeleton h-8 w-2/3 rounded-full" />
          <div className="skeleton h-4 w-1/2 rounded-full" />
          <div className="skeleton h-1.5 w-full rounded-full" />
          <div className="skeleton h-[420px] w-full rounded-3xl" />
        </div>
      ) : !allowed ? (
        <div className="panel mt-6 flex flex-col items-center px-5 py-10 text-center sm:px-8">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-gold/30 bg-gold/10 text-gold">
            <Lock className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="eyebrow mt-4">Module {moduleNumber}</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-paper sm:text-3xl">{lesson.title}</h1>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
            Module 0 is free to preview on this device. Sign in to unlock Modules 1–5, earn XP that follows you across
            devices, and keep your review deck in sync.
          </p>
          <div className="mt-6 flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
            <button type="button" onClick={() => openAuthModal('signin')} className="btn-primary">
              Sign in to unlock
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <Link href="/learn" className="btn-secondary">
              Back to path
            </Link>
          </div>
        </div>
      ) : phase === 'summary' && summary ? (
        <SummaryView
          lesson={lesson}
          summary={summary}
          isAuthenticated={isAuthenticated}
          dueCount={dueCount}
          onRestart={restart}
          onSignIn={() => openAuthModal('signin')}
        />
      ) : (
        <>
          <div className="mt-2">
            <p className="eyebrow">
              Module {moduleNumber} · {moduleTitle}
            </p>
            <h1 className="mt-1.5 flex flex-wrap items-baseline gap-x-2.5 gap-y-1 text-2xl font-semibold tracking-tight text-paper sm:text-3xl">
              {lesson.title}
              <span className="font-hanzi text-xl font-medium text-muted sm:text-2xl">{lesson.hanziTitle}</span>
            </h1>

            <div className="mt-4">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                  Card {Math.min(index + 1, cards.length)} / {cards.length}
                </span>
                <span className="text-xs text-muted">{currentCard ? CARD_LABELS[currentCard.type] : ''}</span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[.07]">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-[#D4AF37] to-[#F59E0B]"
                  initial={false}
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ type: 'spring', stiffness: 150, damping: 24 }}
                />
              </div>
              <TrainingWheelsToggle />
            </div>
          </div>

          {saveError && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-2xl border border-rose-400/25 bg-rose-400/10 px-4 py-3 text-sm leading-relaxed text-rose-100"
            >
              <CircleX className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                <span className="font-medium">Could not save this lesson.</span> {saveError} Press Continue on the last
                card to try again.
              </span>
            </div>
          )}

          {isFinishing && (
            <div
              role="status"
              aria-live="polite"
              className="mt-5 flex items-center gap-3 rounded-2xl border border-gold/20 bg-gold/[.06] px-4 py-3 text-sm text-paper/85"
            >
              <Loader2 className="h-4 w-4 shrink-0 animate-spin text-gold" aria-hidden="true" />
              Saving your progress, XP, and review cards…
            </div>
          )}

          <div
            className={`mt-5 transition-opacity ${isFinishing ? 'pointer-events-none opacity-70' : ''}`}
            aria-busy={isFinishing}
          >
            <AnimatePresence mode="wait" initial={false}>
              {currentCard && (
                <motion.div
                  key={currentCard.id}
                  initial={{ y: 14 }}
                  animate={{ y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                >
                  {renderCard(currentCard)}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </>
      )}
    </div>
  );
}
