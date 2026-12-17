'use client';

import { Eye, EyeOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { TONE_BY_NUMBER, getSyllableTone } from '@/lib/tones';

interface PinyinSyllablesProps {
  pinyin: string;
  className?: string;
}

/** Color-coded Pinyin. Each syllable gets the color of its tone when tone colors are on. */
export function PinyinSyllables({ pinyin, className = '' }: PinyinSyllablesProps) {
  const { settings } = useAuth();
  const showColors = settings.showToneColors;
  const tokens = pinyin.trim().split(/\s+/).filter(Boolean);

  return (
    <span className={`pinyin-row inline-block ${className}`}>
      {tokens.map((token, index) => {
        const core = token.match(/[\p{L}\p{M}]+/u)?.[0] ?? '';
        const tone = core ? getSyllableTone(core) : null;
        const color = showColors && tone ? TONE_BY_NUMBER[tone].color : undefined;
        return (
          <span key={`${token}-${index}`}>
            {index > 0 ? ' ' : ''}
            <span style={color ? { color } : undefined} className={color ? 'font-medium' : undefined}>
              {token}
            </span>
          </span>
        );
      })}
    </span>
  );
}

export type PinyinTextSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

const SIZE_MAP: Record<PinyinTextSize, { hanzi: string; pinyin: string; english: string }> = {
  xs: { hanzi: 'font-hanzi text-base leading-snug', pinyin: 'text-[11px] leading-tight', english: 'text-[11px] leading-snug' },
  sm: { hanzi: 'font-hanzi text-lg leading-snug', pinyin: 'text-xs leading-snug', english: 'text-xs leading-snug' },
  md: { hanzi: 'font-hanzi text-2xl leading-tight', pinyin: 'text-sm leading-snug', english: 'text-xs leading-snug' },
  lg: { hanzi: 'font-hanzi text-4xl leading-tight', pinyin: 'text-xl leading-snug', english: 'text-sm leading-snug' },
  xl: { hanzi: 'font-hanzi text-6xl leading-none', pinyin: 'text-2xl leading-snug', english: 'text-base leading-snug' },
};

export interface PinyinTextProps {
  hanzi?: string;
  pinyin?: string;
  english?: string;
  size?: PinyinTextSize;
  className?: string;
  /** Replaces the default Hanzi classes when provided. Include your own text size and color. */
  hanziClassName?: string;
  pinyinClassName?: string;
  /** Replaces the default English classes when provided. Include your own text size and color. */
  englishClassName?: string;
  /** Ignore the training-wheels mode and show Hanzi + Pinyin + English. Used for answer choices. */
  forceFull?: boolean;
  hideHanzi?: boolean;
  align?: 'left' | 'center';
  /** Set to false when this component sits inside another button (immersion cannot open a nested button). */
  interactive?: boolean;
}

/**
 * The one component that renders Mandarin content with the learner's training wheels:
 * - Full Assist: Hanzi + color Pinyin + English
 * - Pinyin Only: Hanzi + Pinyin
 * - Immersion: Hanzi only, tap to reveal Pinyin
 */
export function PinyinText({
  hanzi,
  pinyin,
  english,
  size = 'md',
  className = '',
  hanziClassName = '',
  pinyinClassName = '',
  englishClassName = '',
  forceFull = false,
  hideHanzi = false,
  align = 'left',
  interactive = true,
}: PinyinTextProps) {
  const { settings, ready } = useAuth();
  const mode = forceFull || !ready ? 'full' : settings.displayMode;
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    setRevealed(false);
  }, [mode]);

  const hasHanzi = Boolean(hanzi && hanzi.trim());
  const sizes = SIZE_MAP[size];
  const hanziClasses = hanziClassName || `${sizes.hanzi} text-paper`;
  const englishClasses = englishClassName || `${sizes.english} text-muted`;
  const alignment = align === 'center' ? 'items-center text-center' : 'items-start text-left';
  const toggleReveal = () => setRevealed((value) => !value);

  if (mode === 'immersion' && hasHanzi && !revealed) {
    const content = (
      <>
        {!hideHanzi && <span className={hanziClasses}>{hanzi}</span>}
        {interactive && (
          <span className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-muted/80 transition-colors group-hover:text-amber-200">
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            Tap to reveal Pinyin
          </span>
        )}
      </>
    );
    if (!interactive) {
      return <div className={`flex flex-col ${alignment} ${className}`}>{content}</div>;
    }
    return (
      <button
        type="button"
        onClick={toggleReveal}
        className={`group flex flex-col ${alignment} ${className} rounded-2xl text-left`}
        aria-label="Reveal Pinyin"
      >
        {content}
      </button>
    );
  }

  return (
    <div className={`flex flex-col ${alignment} ${className}`}>
      {!hideHanzi && hasHanzi && <span className={hanziClasses}>{hanzi}</span>}
      {pinyin && (
        <PinyinSyllables
          pinyin={pinyin}
          className={`${sizes.pinyin} ${pinyinClassName} ${settings.showToneColors ? '' : 'text-paper/85'}`}
        />
      )}
      {english && mode === 'full' && <span className={englishClasses}>{english}</span>}
      {mode === 'immersion' && hasHanzi && revealed && interactive && (
        <button
          type="button"
          onClick={toggleReveal}
          className="mt-2 inline-flex items-center gap-1 text-[11px] text-muted transition-colors hover:text-paper"
        >
          <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
          Hide Pinyin
        </button>
      )}
    </div>
  );
}
