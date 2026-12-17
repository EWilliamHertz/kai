'use client';

import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  AudioLines,
  CircleCheck,
  CircleX,
  Ear,
  Headphones,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { PinyinSyllables } from '@/components/learning/PinyinText';
import { ToneContourSVG } from '@/components/learning/ToneContourSVG';
import { useAuth } from '@/context/AuthContext';
import { TONE_DRILL_PAIRS, TONE_DRILL_SINGLES, type ToneDrillItem } from '@/data/pinyinData';
import { getVoiceStatus, onVoicesChanged, playSfx, speak, stopSpeaking, type VoiceStatus } from '@/lib/audio';
import { accuracyPercent } from '@/lib/progress';
import { TONES, TONE_BY_NUMBER, TONE_NUMBERS, describeTones, type ToneNumber } from '@/lib/tones';

type DrillMode = 'single' | 'pair';

interface SessionStats {
  correct: number;
  total: number;
}

function shuffled<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    const temp = copy[index];
    copy[index] = copy[swapIndex];
    copy[swapIndex] = temp;
  }
  return copy;
}

function poolFor(mode: DrillMode): ToneDrillItem[] {
  return mode === 'single' ? TONE_DRILL_SINGLES : TONE_DRILL_PAIRS;
}

const SPEED_OPTIONS = [
  { value: 1, label: '1.0× Normal' },
  { value: 0.65, label: '0.65× Slow' },
] as const;

export default function ToneLabPage() {
  const { toneStats, recordToneAnswer } = useAuth();

  // Tone studio
  const [selectedTone, setSelectedTone] = useState<ToneNumber>(1);
  const [cycle, setCycle] = useState(0);
  const [playingTone, setPlayingTone] = useState<ToneNumber | null>(null);
  const [rate, setRate] = useState<number>(1);
  const [voice, setVoice] = useState<VoiceStatus | null>(null);

  // Ear-training drill
  const [drillMode, setDrillMode] = useState<DrillMode>('single');
  const [item, setItem] = useState<ToneDrillItem | null>(null);
  const [selectedTones, setSelectedTones] = useState<ToneNumber[]>([]);
  const [answered, setAnswered] = useState(false);
  const [lastCorrect, setLastCorrect] = useState<boolean | null>(null);
  const [playingDrill, setPlayingDrill] = useState(false);
  const [session, setSession] = useState<SessionStats>({ correct: 0, total: 0 });
  const queueRef = useRef<ToneDrillItem[]>([]);

  useEffect(() => {
    const update = () => setVoice(getVoiceStatus());
    update();
    const off = onVoicesChanged(update);
    const timers = [
      window.setTimeout(update, 500),
      window.setTimeout(update, 1500),
      window.setTimeout(update, 3000),
    ];
    return () => {
      off();
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  useEffect(() => {
    queueRef.current = shuffled(poolFor('single'));
    startRound('single');
    return () => stopSpeaking();
    // startRound is stable for this one-time setup.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function startRound(mode: DrillMode) {
    const pool = poolFor(mode);
    if (queueRef.current.length === 0) queueRef.current = shuffled(pool);
    const next = queueRef.current.shift();
    if (!next) return;
    stopSpeaking();
    setDrillMode(mode);
    setItem(next);
    setSelectedTones([]);
    setAnswered(false);
    setLastCorrect(null);
    setPlayingDrill(false);
  }

  const switchMode = (mode: DrillMode) => {
    if (mode === drillMode) return;
    queueRef.current = shuffled(poolFor(mode));
    startRound(mode);
  };

  const playTone = (tone: ToneNumber, chosenRate: number = rate) => {
    const info = TONE_BY_NUMBER[tone];
    setSelectedTone(tone);
    setRate(chosenRate);
    setPlayingTone(tone);
    setCycle((value) => value + 1);
    speak(info.mark, {
      rate: chosenRate,
      onStart: () => setPlayingTone(tone),
      onEnd: () => setPlayingTone((current) => (current === tone ? null : current)),
      onError: () => setPlayingTone((current) => (current === tone ? null : current)),
    });
  };

  const changeRate = (nextRate: number) => {
    if (nextRate === rate) return;
    if (playingTone !== null) {
      playTone(selectedTone, nextRate);
    } else {
      setRate(nextRate);
    }
  };

  const playDrill = (chosenRate: number = 1) => {
    if (!item) return;
    setPlayingDrill(true);
    speak(item.hanzi, {
      rate: chosenRate,
      onStart: () => setPlayingDrill(true),
      onEnd: () => setPlayingDrill(false),
      onError: () => setPlayingDrill(false),
    });
  };

  const gradeAnswer = (correct: boolean) => {
    setAnswered(true);
    setLastCorrect(correct);
    playSfx(correct ? 'correct' : 'error');
    setSession((previous) => ({
      correct: previous.correct + (correct ? 1 : 0),
      total: previous.total + 1,
    }));
    recordToneAnswer(correct);
  };

  const pickSingle = (tone: ToneNumber) => {
    if (!item || answered) return;
    setSelectedTones([tone]);
    gradeAnswer(item.tones[0] === tone);
  };

  const pickPair = (tone: ToneNumber) => {
    if (!item || answered) return;
    if (selectedTones.length === 0) {
      setSelectedTones([tone]);
      return;
    }
    if (selectedTones.length === 1) {
      const first = selectedTones[0];
      setSelectedTones([first, tone]);
      gradeAnswer(item.tones[0] === first && item.tones[1] === tone);
    }
  };

  const selected = TONE_BY_NUMBER[selectedTone];
  const sessionAccuracy = accuracyPercent(session.correct, session.total);
  const allTimeAccuracy = accuracyPercent(toneStats.correct, toneStats.total);

  const renderToneGrid = (
    onPick: (tone: ToneNumber) => void,
    isPicked: (tone: ToneNumber) => boolean,
    disabled: boolean,
  ) => (
    <div className="grid grid-cols-5 gap-2">
      {TONE_NUMBERS.map((number) => {
        const info = TONE_BY_NUMBER[number];
        const picked = isPicked(number);
        return (
          <button
            key={number}
            type="button"
            disabled={disabled}
            onClick={() => onPick(number)}
            aria-pressed={picked}
            aria-label={`${info.label}: ${info.name}`}
            className={`rounded-2xl border px-1 py-2.5 text-center transition active:scale-[.98] disabled:cursor-default ${
              picked
                ? 'bg-white/[.08]'
                : disabled
                  ? 'border-white/[.06] bg-white/[.015] opacity-50'
                  : 'border-white/10 bg-white/[.03] hover:border-amber-400/40 hover:bg-white/[.05]'
            }`}
            style={
              picked
                ? { borderColor: info.color, boxShadow: `0 0 0 1px ${info.color}55` }
                : undefined
            }
          >
            <span className="block font-mono text-base font-semibold leading-none" style={{ color: info.color }}>
              {info.number}
            </span>
            <span className="mt-1 block font-mono text-[10px] leading-none text-muted">{info.code}</span>
            <span className="mt-1 hidden text-[10px] leading-tight text-muted sm:block">{info.name}</span>
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-20 pt-6 sm:px-6 sm:pt-8 md:pb-16">
      <header>
        <p className="eyebrow">
          <AudioLines className="h-3.5 w-3.5" aria-hidden="true" />
          Tone Lab
        </p>
        <h1 className="mt-2 max-w-3xl text-3xl font-semibold tracking-tight text-paper sm:text-4xl">
          Hear the shape of every tone.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          Mandarin has four tones plus a light neutral tone. Tap a tone to watch its pitch contour move and hear it
          spoken, then test your ear in the drill below.
        </p>
      </header>

      <div className="mt-5 flex flex-col gap-2 rounded-2xl border border-white/[.07] bg-white/[.025] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        {voice === null ? (
          <div className="skeleton h-5 w-full max-w-md rounded-full" />
        ) : (
          <div className="flex items-start gap-2.5 text-xs leading-relaxed text-muted sm:items-center">
            <span
              className={`mt-1 h-2 w-2 shrink-0 rounded-full sm:mt-0 ${
                !voice.supported ? 'bg-rose-400' : voice.hasMandarinVoice ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
              aria-hidden="true"
            />
            <span>
              {!voice.supported
                ? 'This browser has no speech engine, so audio is unavailable. The contours and drills still work.'
                : voice.hasMandarinVoice
                  ? `Mandarin voice ready: ${voice.voiceName}.`
                  : 'No Mandarin voice was found on this device, so the browser uses its fallback voice. For clearer tones, add a Chinese (zh-CN) voice in your device settings.'}
            </span>
          </div>
        )}
        <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] text-muted/60">
          Speech · zh-CN
        </span>
      </div>

      {/* Tone studio */}
      <section aria-labelledby="studio-heading" className="mt-9">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 id="studio-heading" className="text-xl font-semibold tracking-tight text-paper sm:text-2xl">
              Tone studio
            </h2>
            <p className="mt-1 text-sm text-muted">Five pitch shapes, drawn on a five-level scale.</p>
          </div>
          <div
            role="group"
            aria-label="Playback speed"
            className="inline-flex w-fit rounded-full border border-white/[.08] bg-white/[.025] p-1"
          >
            {SPEED_OPTIONS.map((option) => {
              const active = rate === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => changeRate(option.value)}
                  aria-pressed={active}
                  className={`h-8 rounded-full px-3 text-xs transition ${
                    active ? 'gold-fill font-semibold' : 'font-medium text-muted hover:text-paper'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 grid items-start gap-5 lg:grid-cols-[1.04fr_0.96fr]">
          <div
            className="panel p-5 sm:p-6"
            style={{ borderColor: `${selected.color}38` }}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="eyebrow" style={{ color: selected.color }}>
                  {selected.label}
                </p>
                <h3 className="mt-1.5 text-2xl font-semibold tracking-tight sm:text-3xl" style={{ color: selected.color }}>
                  {selected.name}
                </h3>
                <p className="mt-1 font-mono text-[11px] text-muted">
                  Pitch contour {selected.code} · {selected.mark} · levels {selected.levels.join('–')}
                </p>
              </div>
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border font-mono text-lg font-semibold"
                style={{ color: selected.color, borderColor: `${selected.color}45`, backgroundColor: `${selected.color}14` }}
              >
                {selected.number}
              </span>
            </div>

            <ToneContourSVG
              tone={selectedTone}
              playing={playingTone === selectedTone}
              cycle={cycle}
              className="mt-3 h-40 w-full sm:h-52"
            />

            <p className="mt-1 text-sm leading-relaxed text-muted">
              <span className="text-paper/90">{selected.description}</span> {selected.hint}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => playTone(selectedTone)}
                aria-label={`Hear the ${selected.label.toLowerCase()} (${selected.mark})`}
                className="btn-primary"
              >
                <Volume2
                  className={`h-4 w-4 ${playingTone === selectedTone ? 'animate-pulse' : ''}`}
                  aria-hidden="true"
                />
                {playingTone === selectedTone ? 'Playing…' : `Hear “${selected.mark}”`}
              </button>
              <span className="font-mono text-[11px] text-muted/80">
                {rate === 0.65 ? 'Slow 0.65×' : 'Normal 1.0×'}
              </span>
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted/60">All five tones · tap to play</p>
            {TONES.map((info) => {
              const active = selectedTone === info.number;
              return (
                <button
                  key={info.number}
                  type="button"
                  onClick={() => playTone(info.number)}
                  aria-pressed={active}
                  aria-label={`Play ${info.label}: ${info.name}, pitch contour ${info.code}`}
                  className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition active:scale-[.995] ${
                    active ? 'bg-white/[.06]' : 'border-white/[.07] bg-white/[.02] hover:border-amber-400/25 hover:bg-white/[.04]'
                  }`}
                  style={active ? { borderColor: `${info.color}55` } : undefined}
                >
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-mono text-sm font-bold"
                    style={{ color: info.color, backgroundColor: `${info.color}16` }}
                  >
                    {info.number}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-paper">
                      {info.label} <span className="text-muted">· {info.name}</span>
                    </span>
                    <span className="mt-0.5 block font-mono text-[10px] text-muted">
                      {info.code} · {info.mark}
                    </span>
                  </span>
                  <ToneContourSVG tone={info.number} compact className="h-8 w-14 shrink-0 sm:w-16" />
                </button>
              );
            })}
            <p className="pt-1 text-xs leading-relaxed text-muted/75">
              The numbers 1–5 on the left are the five pitch levels: 5 is the top of your comfortable voice, 1 is the
              bottom. A contour like <span className="font-mono text-paper/80">214</span> means the voice starts low,
              dips to the bottom, and rises.
            </p>
          </div>
        </div>
      </section>

      {/* Ear training */}
      <section aria-labelledby="drill-heading" className="mt-12">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="eyebrow">
              <Ear className="h-3.5 w-3.5" aria-hidden="true" />
              Ear training
            </p>
            <h2 id="drill-heading" className="mt-2 text-xl font-semibold tracking-tight text-paper sm:text-2xl">
              Can you name the tone?
            </h2>
            <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted">
              Listen first, then choose. Start with single syllables and move on to tone pairs — the real test of
              Mandarin listening.
            </p>
          </div>
          <div
            role="group"
            aria-label="Drill type"
            className="inline-flex w-fit rounded-full border border-white/[.08] bg-white/[.025] p-1"
          >
            {(['single', 'pair'] as const).map((mode) => {
              const active = drillMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => switchMode(mode)}
                  aria-pressed={active}
                  className={`h-8 rounded-full px-3.5 text-xs transition ${
                    active ? 'gold-fill font-semibold' : 'font-medium text-muted hover:text-paper'
                  }`}
                >
                  {mode === 'single' ? 'Single tones' : 'Tone pairs'}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 font-mono text-[11px] text-muted">
          <span className="rounded-full border border-white/10 bg-white/[.03] px-2.5 py-1">
            Session {sessionAccuracy === null ? '—' : `${sessionAccuracy}%`}{' '}
            <span className="text-muted/60">
              ({session.correct}/{session.total})
            </span>
          </span>
          <span className="rounded-full border border-white/10 bg-white/[.03] px-2.5 py-1">
            All-time {allTimeAccuracy === null ? '—' : `${allTimeAccuracy}%`}{' '}
            <span className="text-muted/60">
              ({toneStats.correct}/{toneStats.total})
            </span>
          </span>
          <button
            type="button"
            onClick={() => setSession({ correct: 0, total: 0 })}
            disabled={session.total === 0}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-2.5 py-1 text-muted transition hover:border-amber-400/30 hover:text-paper disabled:cursor-default disabled:opacity-40"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            Reset session
          </button>
        </div>

        <div className="panel mt-5 p-5 sm:p-6">
          {!item ? (
            <div className="space-y-4" aria-busy="true" aria-label="Loading ear-training drill">
              <div className="skeleton h-5 w-40 rounded-full" />
              <div className="skeleton h-24 w-full rounded-2xl" />
              <div className="skeleton h-16 w-full rounded-2xl" />
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="eyebrow">
                    <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
                    Listen
                  </p>
                  <h3 className="mt-1.5 text-lg font-semibold tracking-tight text-paper sm:text-xl">
                    {drillMode === 'single' ? 'Which tone do you hear?' : 'Which two tones do you hear?'}
                  </h3>
                  <p className="mt-1 max-w-md text-sm leading-relaxed text-muted">
                    {drillMode === 'single'
                      ? 'Tap play, then pick the tone. Replay as often as you like.'
                      : 'Tap play, then pick the first syllable’s tone and the second syllable’s tone.'}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => playDrill(1)}
                    aria-label="Play the Mandarin audio"
                    className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#f1d77c] via-gold to-gold-bright text-obsidian shadow-[0_18px_45px_-18px_rgba(212,175,55,0.8)] transition active:scale-95"
                  >
                    <Volume2 className={`h-6 w-6 ${playingDrill ? 'animate-pulse' : ''}`} aria-hidden="true" />
                  </button>
                  <button type="button" onClick={() => playDrill(0.65)} className="btn-secondary !min-h-10 !px-3 !text-xs">
                    0.65× Slow
                  </button>
                </div>
              </div>

              <div className="mt-6">
                {drillMode === 'single' ? (
                  <>
                    <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted/60">
                      Choose its tone
                    </p>
                    {renderToneGrid(pickSingle, (tone) => selectedTones.includes(tone), answered)}
                  </>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted/60">
                          First syllable
                          {selectedTones[0] ? (
                            <span className="ml-2 normal-case tracking-normal text-paper/80">
                              {TONE_BY_NUMBER[selectedTones[0]].label} · {TONE_BY_NUMBER[selectedTones[0]].name}
                            </span>
                          ) : null}
                        </p>
                        {selectedTones.length === 1 && !answered && (
                          <button
                            type="button"
                            onClick={() => setSelectedTones([])}
                            className="text-xs font-medium text-gold transition hover:text-amber-200"
                          >
                            Clear pick
                          </button>
                        )}
                      </div>
                      {renderToneGrid(
                        pickPair,
                        (tone) => selectedTones[0] === tone,
                        answered || selectedTones.length >= 2,
                      )}
                    </div>
                    <div className={selectedTones.length === 0 ? 'opacity-60' : ''}>
                      <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted/60">
                        Second syllable
                        {selectedTones[1] ? (
                          <span className="ml-2 normal-case tracking-normal text-paper/80">
                            {TONE_BY_NUMBER[selectedTones[1]].label} · {TONE_BY_NUMBER[selectedTones[1]].name}
                          </span>
                        ) : null}
                      </p>
                      {renderToneGrid(
                        pickPair,
                        (tone) => selectedTones[1] === tone,
                        answered || selectedTones.length === 0,
                      )}
                    </div>
                    {!answered && (
                      <p className="text-xs text-muted/70">
                        {selectedTones.length === 0
                          ? 'Pick the first tone above to unlock the second.'
                          : 'Now pick the tone of the second syllable.'}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <AnimatePresence initial={false}>
                {answered && lastCorrect !== null && (
                  <motion.div
                    key={item.id}
                    role="status"
                    aria-live="polite"
                    initial={{ y: 10 }}
                    animate={{ y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                    className={`mt-5 rounded-2xl border p-4 sm:p-5 ${
                      lastCorrect
                        ? 'border-emerald-400/25 bg-emerald-400/[.06]'
                        : 'border-rose-400/25 bg-rose-400/[.06]'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      {lastCorrect ? (
                        <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" aria-hidden="true" />
                      ) : (
                        <CircleX className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" aria-hidden="true" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className={`text-sm font-semibold ${lastCorrect ? 'text-emerald-100' : 'text-rose-100'}`}>
                          {lastCorrect ? 'Correct — your ear caught it.' : 'Not quite. Listen once more and notice the shape.'}
                        </p>
                        <div className="mt-3 flex flex-wrap items-end gap-x-3 gap-y-1.5">
                          <span className="font-hanzi text-4xl font-medium leading-none text-paper">{item.hanzi}</span>
                          <PinyinSyllables pinyin={item.pinyin} className="text-lg" />
                          <span className="text-sm text-muted">{item.english}</span>
                        </div>
                        <p className="mt-2.5 font-mono text-[11px] leading-relaxed text-muted">
                          Heard: <span className="text-paper/85">{describeTones(item.tones)}</span> · pitch{' '}
                          <span className="text-paper/85">
                            {item.tones.map((tone) => TONE_BY_NUMBER[tone].code).join(' + ')}
                          </span>
                          {!lastCorrect && selectedTones.length === item.tones.length && (
                            <>
                              {' '}
                              · you picked <span className="text-paper/85">{describeTones(selectedTones)}</span>
                            </>
                          )}
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:justify-end">
                      <button type="button" onClick={() => playDrill(0.65)} className="btn-secondary w-full sm:w-auto">
                        Hear it slowly
                      </button>
                      <button type="button" onClick={() => startRound(drillMode)} className="btn-primary w-full sm:w-auto">
                        Next {drillMode === 'single' ? 'tone' : 'pair'}
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {!answered && (
                <p className="mt-4 text-xs leading-relaxed text-muted/70">
                  Every answer counts toward your real Tone Quiz Accuracy on the dashboard — wrong guesses included. That
                  is how ears improve.
                </p>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
