import { cardIdFromPinyin } from '@/lib/srs';
import { hashString, shuffleTiles } from '@/lib/shuffle';
import {
  TONE_BY_NUMBER,
  getTonePattern,
  getToneSequence,
  stripToneMarks,
  withTone,
  type ToneNumber,
} from '@/lib/tones';

export interface ExampleSentence {
  hanzi: string;
  pinyin: string;
  english: string;
}

export interface VocabSeed {
  hanzi: string;
  pinyin: string;
  english: string;
  literal?: string;
  example?: ExampleSentence;
  note?: string;
}

export interface VocabWord extends VocabSeed {
  cardId: string;
  tonePattern: string;
  moduleId: string;
  moduleNumber: number;
  lessonId: string;
  lessonTitle: string;
}

export interface VaultWord extends VocabWord {
  moduleIds: string[];
  moduleNumbers: number[];
  lessonIds: string[];
}

export interface ConceptSeed {
  hanzi: string;
  pinyin: string;
  literal: string;
  english: string;
  note: string;
  example?: ExampleSentence;
}

export interface BuilderPart {
  hanzi: string;
  pinyin: string;
}

export interface BuilderSeed {
  promptEnglish: string;
  parts: BuilderPart[];
  punctuation?: string;
  /** Positions (0-based, in the correct answer) after which a comma is written. Commas are not tiles. */
  commaAfter?: number[];
  note?: string;
}

export interface DialogueOption {
  hanzi: string;
  pinyin: string;
  english: string;
}

export interface DialogueSeed {
  speaker?: string;
  line: ExampleSentence;
  options: DialogueOption[];
  correctIndex: number;
  explanation?: string;
}

export interface ListeningOption {
  pinyin?: string;
  english?: string;
}

export type ListeningSpec =
  | { kind: 'meaning'; vocabIndex: number; prompt?: string }
  | { kind: 'tone'; vocabIndex: number; prompt?: string }
  | {
      kind: 'pinyin';
      vocabIndex: number;
      options: ListeningOption[];
      correctIndex: number;
      prompt?: string;
      explanation?: string;
    }
  | {
      kind: 'custom';
      audio: ExampleSentence;
      options: ListeningOption[];
      correctIndex: number;
      mode?: 'pinyin' | 'both';
      prompt?: string;
      explanation?: string;
    };

export interface ConceptCard extends ConceptSeed {
  type: 'concept';
  id: string;
}

export interface ListeningCard {
  type: 'listening';
  id: string;
  prompt: string;
  audioHanzi: string;
  audioPinyin: string;
  audioEnglish: string;
  mode: 'pinyin' | 'meaning' | 'both';
  options: ListeningOption[];
  correctIndex: number;
  explanation: string;
}

export interface BuilderTile extends BuilderPart {
  tileId: string;
}

export interface BuilderCard {
  type: 'builder';
  id: string;
  promptEnglish: string;
  parts: BuilderPart[];
  tiles: BuilderTile[];
  punctuation: string;
  commaAfter: number[];
  note?: string;
}

export interface MatchItem {
  hanzi: string;
  pinyin: string;
  english: string;
  cardId: string;
  tonePattern: string;
}

export interface MatchCard {
  type: 'match';
  id: string;
  items: MatchItem[];
}

export interface DialogueCard {
  type: 'dialogue';
  id: string;
  speaker: string;
  line: ExampleSentence;
  options: DialogueOption[];
  correctIndex: number;
  explanation: string;
}

export type LessonCard = ConceptCard | ListeningCard | BuilderCard | MatchCard | DialogueCard;

export interface Lesson {
  id: string;
  moduleId: string;
  title: string;
  hanziTitle: string;
  description: string;
  vocab: VocabWord[];
  cards: LessonCard[];
  scoredCardCount: number;
}

export interface Module {
  id: string;
  number: number;
  title: string;
  hanziTitle: string;
  pinyinTitle: string;
  tagline: string;
  description: string;
  accent: string;
  lessons: Lesson[];
}

interface LessonInput {
  id: string;
  moduleId: string;
  title: string;
  hanziTitle: string;
  description: string;
  vocab: VocabSeed[];
  concepts: ConceptSeed[];
  listening: [ListeningSpec, ListeningSpec];
  builders: BuilderSeed[];
  matchIndices?: number[];
  dialogue: DialogueSeed;
}

function buildListeningCard(
  spec: ListeningSpec,
  vocab: VocabWord[],
  lessonId: string,
  step: number,
  id: string,
): ListeningCard {
  const explainWord = (word: VocabWord) =>
    `${word.hanzi} (${word.pinyin}) means “${word.english}”.${word.literal ? ` Literally: “${word.literal}”.` : ''}`;

  if (spec.kind === 'meaning') {
    const target = vocab[spec.vocabIndex];
    if (!target) throw new Error(`${lessonId}: meaning listening has a bad vocab index.`);
    const others = vocab.filter((word) => word.cardId !== target.cardId && word.english !== target.english);
    if (others.length < 3) throw new Error(`${lessonId}: meaning listening needs at least four vocab words.`);
    const chosen = [target, ...others.slice(0, 3)];
    const offset = hashString(`${lessonId}-listen-${step}`) % chosen.length;
    const rotated = [...chosen.slice(offset), ...chosen.slice(0, offset)];
    const correctIndex = rotated.findIndex((word) => word.cardId === target.cardId);
    return {
      id,
      type: 'listening',
      prompt: spec.prompt ?? 'Listen. What does it mean?',
      audioHanzi: target.hanzi,
      audioPinyin: target.pinyin,
      audioEnglish: target.english,
      mode: 'meaning',
      options: rotated.map((word) => ({ english: word.english })),
      correctIndex,
      explanation: explainWord(target),
    };
  }

  if (spec.kind === 'tone') {
    const target = vocab[spec.vocabIndex];
    if (!target) throw new Error(`${lessonId}: tone listening has a bad vocab index.`);
    if (target.pinyin.trim().split(/\s+/).length !== 1) {
      throw new Error(`${lessonId}: tone listening needs a one-syllable word.`);
    }
    const tone = getToneSequence(target.pinyin)[0];
    if (!tone || tone === 5) throw new Error(`${lessonId}: tone listening needs tones 1–4.`);
    const plain = stripToneMarks(target.pinyin);
    const info = TONE_BY_NUMBER[tone];
    return {
      id,
      type: 'listening',
      prompt: spec.prompt ?? 'Listen. Which Pinyin and tone do you hear?',
      audioHanzi: target.hanzi,
      audioPinyin: target.pinyin,
      audioEnglish: target.english,
      mode: 'pinyin',
      options: ([1, 2, 3, 4] as ToneNumber[]).map((number) => ({ pinyin: withTone(plain, number) })),
      correctIndex: tone - 1,
      explanation: `${target.hanzi} is ${target.pinyin}: ${info.label} (${info.name.toLowerCase()}, ${info.code}).`,
    };
  }

  if (spec.kind === 'pinyin') {
    const target = vocab[spec.vocabIndex];
    if (!target) throw new Error(`${lessonId}: Pinyin listening has a bad vocab index.`);
    validateOptions(spec.options, spec.correctIndex, lessonId);
    return {
      id,
      type: 'listening',
      prompt: spec.prompt ?? 'Listen. Which Pinyin matches what you hear?',
      audioHanzi: target.hanzi,
      audioPinyin: target.pinyin,
      audioEnglish: target.english,
      mode: spec.options.some((option) => option.english) ? 'both' : 'pinyin',
      options: spec.options,
      correctIndex: spec.correctIndex,
      explanation: spec.explanation ?? explainWord(target),
    };
  }

  validateOptions(spec.options, spec.correctIndex, lessonId);
  return {
    id,
    type: 'listening',
    prompt: spec.prompt ?? 'Listen. Which one do you hear?',
    audioHanzi: spec.audio.hanzi,
    audioPinyin: spec.audio.pinyin,
    audioEnglish: spec.audio.english,
    mode: spec.mode ?? (spec.options.some((option) => option.english) ? 'both' : 'pinyin'),
    options: spec.options,
    correctIndex: spec.correctIndex,
    explanation: spec.explanation ?? `${spec.audio.hanzi} (${spec.audio.pinyin}) means “${spec.audio.english}”.`,
  };
}

function validateOptions(options: ListeningOption[], correctIndex: number, lessonId: string): void {
  if (options.length < 2 || options.length > 6) {
    throw new Error(`${lessonId}: listening options must contain 2–6 choices.`);
  }
  if (correctIndex < 0 || correctIndex >= options.length) {
    throw new Error(`${lessonId}: listening correctIndex is out of range.`);
  }
  for (const option of options) {
    if (!option.pinyin && !option.english) {
      throw new Error(`${lessonId}: every listening option needs Pinyin or English.`);
    }
  }
}

function buildBuilderCard(seed: BuilderSeed, lessonId: string, step: number, id: string): BuilderCard {
  if (seed.parts.length < 2) throw new Error(`${lessonId}: a sentence builder needs at least two tiles.`);
  const tiles: BuilderTile[] = seed.parts.map((part, index) => ({
    tileId: `${id}-tile-${index}`,
    hanzi: part.hanzi,
    pinyin: part.pinyin,
  }));
  const shuffled = shuffleTiles(tiles, `${lessonId}-build-${step}`);
  const lastIndex = seed.parts.length - 1;
  const commaAfter = (seed.commaAfter ?? []).filter((index) => index >= 0 && index < lastIndex).sort((a, b) => a - b);
  return {
    id,
    type: 'builder',
    promptEnglish: seed.promptEnglish,
    parts: seed.parts,
    tiles: shuffled,
    punctuation: seed.punctuation ?? '',
    commaAfter,
    note: seed.note,
  };
}

export function defineLesson(input: LessonInput): Lesson {
  const moduleNumber = Number(input.moduleId.split('-')[1] ?? '0');
  const lessonId = input.id;
  const vocab: VocabWord[] = input.vocab.map((seed) => ({
    ...seed,
    cardId: cardIdFromPinyin(seed.pinyin, seed.hanzi),
    tonePattern: getTonePattern(seed.pinyin),
    moduleId: input.moduleId,
    moduleNumber,
    lessonId,
    lessonTitle: input.title,
  }));

  const concepts: ConceptCard[] = input.concepts.map((concept, index) => ({
    ...concept,
    type: 'concept',
    id: `${lessonId}-concept-${index + 1}`,
  }));

  const listening1 = buildListeningCard(input.listening[0], vocab, lessonId, 1, `${lessonId}-listen-1`);
  const listening2 = buildListeningCard(input.listening[1], vocab, lessonId, 2, `${lessonId}-listen-2`);
  const builders = input.builders.map((seed, index) =>
    buildBuilderCard(seed, lessonId, index + 1, `${lessonId}-build-${index + 1}`),
  );
  const firstBuilder = builders[0];
  if (!firstBuilder) throw new Error(`${lessonId}: at least one sentence builder is required.`);

  const matchIndices = input.matchIndices ?? [0, 1, 2, 3];
  if (new Set(matchIndices).size !== matchIndices.length || matchIndices.length < 4 || matchIndices.length > 5) {
    throw new Error(`${lessonId}: matchIndices must list 4–5 different vocabulary items.`);
  }
  const matchItems: MatchItem[] = matchIndices.map((vocabIndex) => {
    const word = vocab[vocabIndex];
    if (!word) throw new Error(`${lessonId}: matchIndices points to a missing vocabulary item.`);
    return {
      hanzi: word.hanzi,
      pinyin: word.pinyin,
      english: word.english,
      cardId: word.cardId,
      tonePattern: word.tonePattern,
    };
  });

  const matchCard: MatchCard = { id: `${lessonId}-match`, type: 'match', items: matchItems };
  const correctDialogue = input.dialogue.options[input.dialogue.correctIndex];
  if (!correctDialogue) throw new Error(`${lessonId}: dialogue correctIndex is out of range.`);
  const dialogueCard: DialogueCard = {
    id: `${lessonId}-dialogue`,
    type: 'dialogue',
    speaker: input.dialogue.speaker ?? 'A',
    line: input.dialogue.line,
    options: input.dialogue.options,
    correctIndex: input.dialogue.correctIndex,
    explanation:
      input.dialogue.explanation ??
      `The natural reply is ${correctDialogue.hanzi} (${correctDialogue.pinyin}): “${correctDialogue.english}”.`,
  };

  const cards: LessonCard[] = [
    ...concepts,
    listening1,
    firstBuilder,
    matchCard,
    listening2,
    ...builders.slice(1),
    dialogueCard,
  ];

  if (cards.length < 6 || cards.length > 10) {
    throw new Error(`${lessonId}: a lesson must have 6–10 cards; it has ${cards.length}.`);
  }

  return {
    id: lessonId,
    moduleId: input.moduleId,
    title: input.title,
    hanziTitle: input.hanziTitle,
    description: input.description,
    vocab,
    cards,
    scoredCardCount: cards.filter((card) => card.type !== 'concept').length,
  };
}
