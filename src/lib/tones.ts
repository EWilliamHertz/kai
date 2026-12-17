export type ToneNumber = 1 | 2 | 3 | 4 | 5;

export interface ToneInfo {
  number: ToneNumber;
  label: string;
  name: string;
  mark: string;
  code: string;
  levels: readonly number[];
  color: string;
  description: string;
  hint: string;
}

export const TONES: readonly ToneInfo[] = [
  {
    number: 1,
    label: '1st tone',
    name: 'High flat',
    mark: 'ā',
    code: '55',
    levels: [5, 5],
    color: '#38BDF8',
    description: 'Start high and hold it steady.',
    hint: 'Like the “a” in “father”, kept high and level.',
  },
  {
    number: 2,
    label: '2nd tone',
    name: 'Rising',
    mark: 'á',
    code: '35',
    levels: [3, 5],
    color: '#34D399',
    description: 'Start in the middle and rise.',
    hint: 'Like a questioning “huh?” in English.',
  },
  {
    number: 3,
    label: '3rd tone',
    name: 'Dipping',
    mark: 'ǎ',
    code: '214',
    levels: [2, 1, 4],
    color: '#FBBF24',
    description: 'Drop low, hold, then rise.',
    hint: 'Like a slow, doubtful “well…”.',
  },
  {
    number: 4,
    label: '4th tone',
    name: 'Falling',
    mark: 'à',
    code: '51',
    levels: [5, 1],
    color: '#FB7185',
    description: 'Start high and drop sharply.',
    hint: 'Like a firm “No!”',
  },
  {
    number: 5,
    label: 'Neutral tone',
    name: 'Light & short',
    mark: 'a',
    code: 'neutral',
    levels: [3, 3],
    color: '#A1A1AA',
    description: 'Keep it short and soft. There is no tone mark.',
    hint: 'Its pitch follows the syllable before it.',
  },
];

export const TONE_BY_NUMBER: Record<ToneNumber, ToneInfo> = {
  1: TONES[0],
  2: TONES[1],
  3: TONES[2],
  4: TONES[3],
  5: TONES[4],
};

export const TONE_NUMBERS: readonly ToneNumber[] = [1, 2, 3, 4, 5];

const TONE_MAPS: Record<Exclude<ToneNumber, 5>, Record<string, string>> = {
  1: { a: 'ā', e: 'ē', i: 'ī', o: 'ō', u: 'ū', ü: 'ǖ', A: 'Ā', E: 'Ē', I: 'Ī', O: 'Ō', U: 'Ū', Ü: 'Ǖ' },
  2: { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú', ü: 'ǘ', A: 'Á', E: 'É', I: 'Í', O: 'Ó', U: 'Ú', Ü: 'Ǘ' },
  3: { a: 'ǎ', e: 'ě', i: 'ǐ', o: 'ǒ', u: 'ǔ', ü: 'ǚ', A: 'Ǎ', E: 'Ě', I: 'Ǐ', O: 'Ǒ', U: 'Ǔ', Ü: 'Ǚ' },
  4: { a: 'à', e: 'è', i: 'ì', o: 'ò', u: 'ù', ü: 'ǜ', A: 'À', E: 'È', I: 'Ì', O: 'Ò', U: 'Ù', Ü: 'Ǜ' },
};

const REVERSE_TONE_MAP: Record<string, { base: string; tone: ToneNumber }> = {};

for (const toneKey of [1, 2, 3, 4] as const) {
  for (const [base, marked] of Object.entries(TONE_MAPS[toneKey])) {
    REVERSE_TONE_MAP[marked] = { base, tone: toneKey };
  }
}

/** Returns the tone (1–5) of one Unicode Pinyin syllable. An unmarked syllable is neutral (5). */
export function getSyllableTone(syllable: string): ToneNumber {
  for (const char of Array.from(syllable.normalize('NFC'))) {
    const entry = REVERSE_TONE_MAP[char];
    if (entry) return entry.tone;
  }
  return 5;
}

/** Splits a Pinyin phrase into syllables and returns the tone number of each one. */
export function getToneSequence(pinyin: string): ToneNumber[] {
  const tokens = pinyin.normalize('NFC').match(/[\p{L}\p{M}]+/gu) ?? [];
  return tokens.filter((token) => /[a-zA-Zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]/u.test(token)).map(getSyllableTone);
}

/** Formats a Pinyin phrase as a tone pattern such as "3-3" or "2-5". */
export function getTonePattern(pinyin: string): string {
  const sequence = getToneSequence(pinyin);
  return sequence.length > 0 ? sequence.join('-') : '5';
}

/** Removes all tone marks while keeping the underlying letters (ü stays ü). */
export function stripToneMarks(text: string): string {
  return Array.from(text.normalize('NFC'))
    .map((char) => REVERSE_TONE_MAP[char]?.base ?? char)
    .join('');
}

/** Lowercase, toneless, punctuation-free Pinyin for searching and comparing. */
export function normalizePinyin(text: string): string {
  return stripToneMarks(text.normalize('NFC'))
    .toLowerCase()
    .replace(/ü/g, 'v')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** URL- and document-id-safe toneless Pinyin, e.g. "nǐ hǎo" -> "ni-hao". */
export function slugifyPinyin(pinyin: string): string {
  return normalizePinyin(pinyin).replace(/[\s-]+/g, '-').replace(/^-|-$/g, '');
}

/** Adds a tone mark to one toneless syllable using standard Pinyin placement rules. */
export function withTone(syllable: string, tone: ToneNumber): string {
  const plain = stripToneMarks(syllable.normalize('NFC'));
  if (tone === 5) return plain;

  const chars = Array.from(plain);
  const lower = chars.map((char) => char.toLowerCase());
  let index = lower.indexOf('a');
  if (index === -1) index = lower.indexOf('o');
  if (index === -1) index = lower.indexOf('e');

  if (index === -1) {
    const iu = lower.join('').indexOf('iu');
    const ui = lower.join('').indexOf('ui');
    if (iu !== -1) {
      index = iu + 1;
    } else if (ui !== -1) {
      index = ui + 1;
    } else {
      for (let i = lower.length - 1; i >= 0; i -= 1) {
        if ('iuü'.includes(lower[i]) || lower[i] === 'v') {
          index = i;
          break;
        }
      }
    }
  }

  if (index === -1) return plain;

  const vowel = lower[index] === 'v' ? 'ü' : lower[index];
  const original = chars[index];
  const isUpper = original === original.toUpperCase() && original !== original.toLowerCase();
  const map = TONE_MAPS[tone];
  const marked = map[vowel] ?? map[vowel.toUpperCase()] ?? vowel;
  chars[index] = isUpper ? marked.toUpperCase() : marked;
  return chars.join('');
}

export function toneColor(tone: ToneNumber): string {
  return TONE_BY_NUMBER[tone].color;
}

/** Plain-language tone pattern for labels, e.g. [3, 3] -> "3rd + 3rd". */
export function describeTones(tones: readonly ToneNumber[]): string {
  if (tones.length === 0) return 'No tone';
  return tones
    .map((tone) => (tone === 5 ? 'neutral' : `${tone}${tone === 1 ? 'st' : tone === 2 ? 'nd' : tone === 3 ? 'rd' : 'th'}`))
    .join(' + ');
}
