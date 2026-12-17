'use client';

import { RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { speak } from '@/lib/audio';
import { TONE_BY_NUMBER, type ToneNumber } from '@/lib/tones';
import { PinyinSyllables } from './PinyinText';
import { ToneContourSVG } from './ToneContourSVG';

interface HeroWord {
  id: string;
  hanzi: string;
  pinyin: string;
  english: string;
  tone: ToneNumber;
}

const HUANG: HeroWord = { id: 'huang', hanzi: '黄', pinyin: 'huáng', english: 'yellow', tone: 2 };

const MA_WORDS: HeroWord[] = [
  { id: 'ma1', hanzi: '妈', pinyin: 'mā', english: 'mother', tone: 1 },
  { id: 'ma2', hanzi: '麻', pinyin: 'má', english: 'numb; hemp', tone: 2 },
  { id: 'ma3', hanzi: '马', pinyin: 'mǎ', english: 'horse', tone: 3 },
  { id: 'ma4', hanzi: '骂', pinyin: 'mà', english: 'to scold', tone: 4 },
];

/** Landing-page mini lesson: hear huáng 黄, watch the contour, then test the four tones of ma. */
export function TryYourFirstWord() {
  const { settings } = useAuth();
  const [word, setWord] = useState<HeroWord>(HUANG);
  const [playing, setPlaying] = useState(false);
  const [cycle, setCycle] = useState(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const playWord = (next: HeroWord) => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setWord(next);
    setPlaying(true);
    setCycle((value) => value + 1);
    speak(next.hanzi, {
      rate: 1,
      onStart: () => setPlaying(true),
      onEnd: () => setPlaying(false),
      onError: () => setPlaying(false),
    });
    // Visual safety net: some browsers never fire onend when no speech voice is installed.
    timerRef.current = window.setTimeout(() => {
      setPlaying(false);
      timerRef.current = null;
    }, 4200);
  };

  const info = TONE_BY_NUMBER[word.tone];
  const showingMa = word.id !== HUANG.id;

  return (
    <section className="panel relative overflow-hidden p-5 sm:p-6" aria-label="Try your first Mandarin word">
      <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-gold/15 blur-3xl" />

      <div className="relative flex items-center justify-between gap-3">
        <span className="eyebrow">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Try it now
        </span>
        <button
          type="button"
          onClick={() => playWord(HUANG)}
          className={`btn-ghost !min-h-8 !px-2.5 !text-[11px] transition-opacity ${
            showingMa ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
          aria-hidden={!showingMa}
          tabIndex={showingMa ? 0 : -1}
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Back to huáng
        </button>
      </div>

      <div className="relative mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="font-hanzi text-[92px] font-medium leading-none text-paper sm:text-[104px]">{word.hanzi}</div>
          <PinyinSyllables pinyin={word.pinyin} className="mt-2 block text-3xl font-medium" />
          <p className="mt-1.5 text-sm text-muted">{word.english}</p>
        </div>
        <div className="w-[43%] max-w-[210px] shrink-0">
          <ToneContourSVG tone={word.tone} playing={playing} cycle={cycle} compact className="w-full" />
          <div className="mt-0.5 text-right">
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              {info.label} · {info.code}
            </p>
            <p className="mt-0.5 text-[11px] text-muted/80">{info.name}</p>
          </div>
        </div>
      </div>

      <div className="relative mt-4 flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => playWord(word)} className="btn-primary" aria-label={`Hear ${word.pinyin}`}>
          <Volume2 className={`h-4 w-4 ${playing ? 'animate-pulse' : ''}`} aria-hidden="true" />
          Hear {word.pinyin}
        </button>
        <p className="text-xs leading-snug text-muted">Tap a tone below. Pitch changes the meaning.</p>
      </div>

      <div className="relative mt-5 border-t border-white/[.07] pt-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-medium text-paper">
            The four tones of <span className="text-gold">ma</span>
          </p>
          <p className="hidden font-mono text-[10px] uppercase tracking-[0.12em] text-muted/60 sm:block">
            same syllable · four meanings
          </p>
        </div>

        <div className="mt-3 grid grid-cols-4 gap-2">
          {MA_WORDS.map((item) => {
            const toneInfo = TONE_BY_NUMBER[item.tone];
            const active = word.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => playWord(item)}
                aria-pressed={active}
                aria-label={`Hear ${item.pinyin}: ${item.english}`}
                className={`rounded-2xl border px-1 py-2.5 text-center transition active:scale-[.98] ${
                  active ? 'bg-white/[.07]' : 'bg-white/[.025] hover:bg-white/[.05]'
                }`}
                style={{
                  borderColor: active ? toneInfo.color : `${toneInfo.color}33`,
                  boxShadow: active ? `0 0 0 1px ${toneInfo.color}55, 0 10px 30px -16px ${toneInfo.color}` : undefined,
                }}
              >
                <span
                  className="block text-lg font-semibold leading-none"
                  style={{ color: settings.showToneColors ? toneInfo.color : '#fafafa' }}
                >
                  {item.pinyin}
                </span>
                <span className="mt-1 block font-hanzi text-2xl font-medium leading-none text-paper">{item.hanzi}</span>
                <span className="mt-1.5 block truncate text-[10px] leading-tight text-muted">{item.english}</span>
              </button>
            );
          })}
        </div>

        <p className="mt-2.5 text-[11px] leading-snug text-muted/75">
          Neutral tone has no mark, like <span className="text-paper/80">ma</span> in 你好吗？ (nǐ hǎo ma).
        </p>
      </div>
    </section>
  );
}
