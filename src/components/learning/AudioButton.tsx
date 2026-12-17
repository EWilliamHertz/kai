'use client';

import { Volume2 } from 'lucide-react';
import { useState, type MouseEvent } from 'react';
import { useAuth } from '@/context/AuthContext';
import { SLOW_RATE, speak, stopSpeaking } from '@/lib/audio';

export interface AudioButtonProps {
  /** Mandarin text to speak. Hanzi is preferred because zh-CN voices read it correctly. */
  text: string;
  label?: string;
  showSlow?: boolean;
  rate?: number;
  variant?: 'gold' | 'soft' | 'ghost' | 'icon';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  ariaLabel?: string;
}

/** Speaks Mandarin with the device's zh-CN voice. Normal (1.0×) and Slow (0.65×) supported. */
export function AudioButton({
  text,
  label = 'Play audio',
  showSlow = false,
  rate,
  variant = 'ghost',
  size = 'md',
  className = '',
  ariaLabel,
}: AudioButtonProps) {
  const { settings } = useAuth();
  const [activeRate, setActiveRate] = useState<number | null>(null);
  const normalRate = rate ?? settings.speechRate;
  const slowRate = SLOW_RATE;

  const play = (event: MouseEvent<HTMLButtonElement>, chosenRate: number) => {
    event.stopPropagation();
    if (activeRate === chosenRate) {
      stopSpeaking();
      setActiveRate(null);
      return;
    }
    setActiveRate(chosenRate);
    const started = speak(text, {
      rate: chosenRate,
      onStart: () => setActiveRate(chosenRate),
      onEnd: () => setActiveRate((current) => (current === chosenRate ? null : current)),
      onError: () => setActiveRate((current) => (current === chosenRate ? null : current)),
    });
    if (!started) {
      window.setTimeout(() => setActiveRate((current) => (current === chosenRate ? null : current)), 700);
    }
  };

  if (variant === 'icon') {
    const active = activeRate !== null;
    return (
      <button
        type="button"
        onClick={(event) => play(event, normalRate)}
        aria-label={ariaLabel ?? `Play “${text}”`}
        aria-pressed={active}
        className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors ${
          active
            ? 'border-gold/60 bg-gold/15 text-gold'
            : 'border-white/10 bg-white/[.04] text-paper hover:border-amber-400/40 hover:text-gold'
        } ${className}`}
      >
        <Volume2 className={`h-4 w-4 ${active ? 'animate-pulse' : ''}`} aria-hidden="true" />
      </button>
    );
  }

  const sizeClass = size === 'lg' ? 'min-h-12 px-5 text-sm' : size === 'sm' ? 'min-h-9 px-3.5 text-xs' : 'min-h-10 px-4 text-xs';
  const base =
    'inline-flex items-center justify-center gap-2 rounded-full font-semibold leading-none transition disabled:opacity-50';
  const primaryStyle =
    variant === 'gold'
      ? 'gold-fill shadow-[0_14px_34px_-18px_rgba(212,175,55,0.75)]'
      : variant === 'soft'
        ? 'border border-amber-400/20 bg-amber-400/10 text-amber-100 hover:border-amber-400/40'
        : 'border border-white/10 bg-white/[.04] text-paper hover:border-amber-400/30';
  const normalActive = activeRate === normalRate;

  return (
    <div className={`inline-flex flex-wrap items-center gap-2 ${className}`}>
      <button
        type="button"
        onClick={(event) => play(event, normalRate)}
        aria-pressed={normalActive}
        className={`${base} ${sizeClass} ${primaryStyle} ${normalActive ? 'ring-1 ring-gold/60' : ''}`}
      >
        <Volume2 className={`h-4 w-4 shrink-0 ${normalActive ? 'animate-pulse' : ''}`} aria-hidden="true" />
        {showSlow ? 'Normal' : label}
      </button>
      {showSlow && (
        <button
          type="button"
          onClick={(event) => play(event, slowRate)}
          aria-pressed={activeRate === slowRate}
          aria-label="Play slowly at 0.65 times speed"
          className={`${base} ${sizeClass} border transition ${
            activeRate === slowRate
              ? 'border-gold/50 bg-gold/10 text-gold'
              : 'border-white/10 bg-white/[.03] text-muted hover:border-amber-400/30 hover:text-paper'
          }`}
        >
          <span className="font-mono text-[10px] tracking-tight">0.65×</span>
          Slow
        </button>
      )}
    </div>
  );
}
