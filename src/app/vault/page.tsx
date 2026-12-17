'use client';

import { Check, ChevronDown, Library, Lock, RotateCcw, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AudioButton } from '@/components/learning/AudioButton';
import { PinyinSyllables } from '@/components/learning/PinyinText';
import { useAuth } from '@/context/AuthContext';
import { MODULES, VOCAB_VAULT, type VaultWord } from '@/data/curriculum';
import { isCardMastered } from '@/lib/srs';
import { TONES, getToneSequence, stripToneMarks, type ToneNumber } from '@/lib/tones';

type MasteryFilter = 'all' | 'new' | 'learning' | 'mastered';

const MASTERY_FILTERS: readonly { value: MasteryFilter; label: string }[] = [
  { value: 'all', label: 'All mastery levels' },
  { value: 'new', label: 'New — not in your deck' },
  { value: 'learning', label: 'Learning' },
  { value: 'mastered', label: 'Mastered (21+ days)' },
];

const SELECT_CLASS =
  'h-11 w-full appearance-none rounded-2xl border border-white/10 bg-[#111114] pl-3.5 pr-9 text-base text-paper outline-none transition focus:border-gold/50 focus:ring-2 focus:ring-gold/15 sm:text-sm';

function matchesQuery(word: VaultWord, query: string): boolean {
  const raw = query.trim().toLowerCase();
  if (!raw) return true;
  const toneless = stripToneMarks(raw);
  const wordPinyin = word.pinyin.toLowerCase();
  const wordToneless = stripToneMarks(wordPinyin);
  return (
    word.hanzi.toLowerCase().includes(raw) ||
    word.english.toLowerCase().includes(raw) ||
    wordPinyin.includes(raw) ||
    wordToneless.includes(toneless) ||
    (word.literal ?? '').toLowerCase().includes(raw) ||
    (word.note ?? '').toLowerCase().includes(raw) ||
    word.lessonTitle.toLowerCase().includes(raw) ||
    word.tonePattern.toLowerCase().includes(raw) ||
    (word.example
      ? word.example.hanzi.toLowerCase().includes(raw) ||
        word.example.english.toLowerCase().includes(raw) ||
        word.example.pinyin.toLowerCase().includes(raw)
      : false)
  );
}

export default function VaultPage() {
  const { ready, progress, srsCards } = useAuth();
  const [query, setQuery] = useState('');
  const [moduleFilter, setModuleFilter] = useState<string>('all');
  const [toneFilter, setToneFilter] = useState<'all' | ToneNumber>('all');
  const [masteryFilter, setMasteryFilter] = useState<MasteryFilter>('all');

  const isUnlocked = (word: VaultWord): boolean =>
    Boolean(srsCards[word.cardId]) ||
    word.lessonIds.some((lessonId) => Boolean(progress[lessonId]?.completed));

  const unlockedCount = useMemo(() => {
    if (!ready) return 0;
    return VOCAB_VAULT.filter(
      (word) =>
        Boolean(srsCards[word.cardId]) ||
        word.lessonIds.some((lessonId) => Boolean(progress[lessonId]?.completed)),
    ).length;
  }, [ready, progress, srsCards]);

  const masteredCount = useMemo(() => {
    if (!ready) return 0;
    return VOCAB_VAULT.filter((word) => {
      const card = srsCards[word.cardId];
      return card ? isCardMastered(card) : false;
    }).length;
  }, [ready, srsCards]);

  const filtered = useMemo(() => {
    return VOCAB_VAULT.filter((word) => {
      if (moduleFilter !== 'all' && !word.moduleIds.includes(moduleFilter)) return false;
      if (toneFilter !== 'all' && !getToneSequence(word.pinyin).includes(toneFilter)) return false;
      if (masteryFilter !== 'all') {
        const card = srsCards[word.cardId];
        const level: 'new' | 'learning' | 'mastered' = !card
          ? 'new'
          : isCardMastered(card)
            ? 'mastered'
            : 'learning';
        if (level !== masteryFilter) return false;
      }
      return matchesQuery(word, query);
    });
  }, [moduleFilter, toneFilter, masteryFilter, query, srsCards]);

  const hasActiveFilters =
    moduleFilter !== 'all' || toneFilter !== 'all' || masteryFilter !== 'all' || query.trim() !== '';

  const clearFilters = () => {
    setQuery('');
    setModuleFilter('all');
    setToneFilter('all');
    setMasteryFilter('all');
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-20 pt-6 sm:px-6 sm:pt-8 md:pb-16">
      <header>
        <p className="eyebrow">
          <Library className="h-3.5 w-3.5" aria-hidden="true" />
          Vocabulary Vault
        </p>
        <h1 className="mt-2 max-w-3xl text-3xl font-semibold tracking-tight text-paper sm:text-4xl">
          Every word in Huang, in one place.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          All {VOCAB_VAULT.length} words from the six-module curriculum, with color-coded Pinyin and one-tap audio.
          Filter by module, tone, or how well you know each word in your own review deck.
        </p>
        <div className="mt-4 flex flex-wrap gap-2 font-mono text-[11px] text-muted">
          <span className="rounded-full border border-white/10 bg-white/[.03] px-2.5 py-1">
            {VOCAB_VAULT.length} curriculum words
          </span>
          <span className="rounded-full border border-emerald-400/20 bg-emerald-400/[.06] px-2.5 py-1 text-emerald-200">
            {ready ? unlockedCount : 0} unlocked
          </span>
          <span className="rounded-full border border-gold/25 bg-gold/[.07] px-2.5 py-1 text-gold/90">
            {ready ? masteredCount : 0} mastered
          </span>
        </div>
      </header>

      {/* Filters */}
      <div className="mt-6">
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-[1.25fr_1fr_0.9fr_0.9fr]">
          <div className="relative sm:col-span-2 lg:col-span-1">
            <label htmlFor="vault-search" className="sr-only">
              Search vocabulary
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              id="vault-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search Hanzi, Pinyin, or English…"
              className="h-11 w-full rounded-2xl border border-white/10 bg-white/[.03] pl-10 pr-4 text-base text-paper outline-none transition placeholder:text-muted/60 focus:border-gold/50 focus:ring-2 focus:ring-gold/15 sm:text-sm"
            />
          </div>

          <div className="relative">
            <label htmlFor="vault-module" className="sr-only">
              Filter by module
            </label>
            <select
              id="vault-module"
              value={moduleFilter}
              onChange={(event) => setModuleFilter(event.target.value)}
              className={SELECT_CLASS}
            >
              <option value="all">All modules</option>
              {MODULES.map((module) => (
                <option key={module.id} value={module.id}>
                  Module {module.number} · {module.title}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
          </div>

          <div className="relative">
            <label htmlFor="vault-tone" className="sr-only">
              Filter by tone
            </label>
            <select
              id="vault-tone"
              value={toneFilter === 'all' ? 'all' : String(toneFilter)}
              onChange={(event) =>
                setToneFilter(event.target.value === 'all' ? 'all' : (Number(event.target.value) as ToneNumber))
              }
              className={SELECT_CLASS}
            >
              <option value="all">All tones</option>
              {TONES.map((tone) => (
                <option key={tone.number} value={tone.number}>
                  Has {tone.label.toLowerCase()} · {tone.name}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
          </div>

          <div className="relative">
            <label htmlFor="vault-mastery" className="sr-only">
              Filter by mastery level
            </label>
            <select
              id="vault-mastery"
              value={masteryFilter}
              onChange={(event) => setMasteryFilter(event.target.value as MasteryFilter)}
              className={SELECT_CLASS}
            >
              {MASTERY_FILTERS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-[11px] text-muted/80" aria-live="polite">
            Showing {filtered.length} of {VOCAB_VAULT.length} words
            {toneFilter !== 'all' ? ` · contains ${TONES.find((tone) => tone.number === toneFilter)?.label.toLowerCase()}` : ''}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-xs font-medium text-muted transition hover:border-amber-400/30 hover:text-paper"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Clear filters
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="panel mt-6 flex flex-col items-center px-5 py-10 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[.03] text-muted">
            <Search className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-lg font-semibold text-paper">No words match these filters.</h2>
          <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted">
            Try a different module or tone, search in English or Pinyin without tone marks, or clear the filters to see
            all {VOCAB_VAULT.length} words.
          </p>
          <button type="button" onClick={clearFilters} className="btn-secondary mt-5">
            Clear filters
          </button>
        </div>
      ) : (
        <ul className="mt-5 grid gap-2.5 md:grid-cols-2">
          {filtered.map((word) => {
            const card = srsCards[word.cardId];
            const mastery: 'new' | 'learning' | 'mastered' = !card
              ? 'new'
              : isCardMastered(card)
                ? 'mastered'
                : 'learning';
            const unlocked = ready && isUnlocked(word);
            const masteryLabel = mastery === 'new' ? 'New' : mastery === 'learning' ? 'Learning' : 'Mastered';
            const masteryClass =
              mastery === 'mastered'
                ? 'border-emerald-400/25 bg-emerald-400/10 text-emerald-200'
                : mastery === 'learning'
                  ? 'border-sky-400/25 bg-sky-400/10 text-sky-200'
                  : 'border-white/10 bg-white/[.03] text-muted';

            return (
              <li
                key={word.cardId}
                className={`panel flex flex-col p-4 transition-colors hover:border-amber-400/25 ${unlocked ? '' : 'border-white/[.06]'}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                      <span className="font-hanzi text-2xl font-medium leading-tight text-paper">{word.hanzi}</span>
                      <PinyinSyllables pinyin={word.pinyin} className="text-sm" />
                    </div>
                    <p className="mt-1 text-sm leading-snug text-paper/85">{word.english}</p>
                  </div>
                  <AudioButton
                    text={word.hanzi}
                    variant="icon"
                    ariaLabel={`Hear ${word.hanzi}, ${word.pinyin}, ${word.english}`}
                  />
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                  {word.moduleNumbers.map((moduleNumber) => (
                    <span
                      key={moduleNumber}
                      className="rounded-full border border-gold/20 bg-gold/[.06] px-2 py-0.5 text-gold/90"
                    >
                      Module {moduleNumber}
                    </span>
                  ))}
                  <span className="rounded-full border border-white/10 bg-white/[.03] px-2 py-0.5 text-muted">
                    {word.tonePattern}
                  </span>
                  <span className={`rounded-full border px-2 py-0.5 ${masteryClass}`}>{masteryLabel}</span>
                  <span
                    className={`ml-auto inline-flex items-center gap-1 text-[10px] ${
                      unlocked ? 'text-emerald-300/90' : 'text-muted/70'
                    }`}
                  >
                    {unlocked ? (
                      <>
                        <Check className="h-3 w-3" aria-hidden="true" />
                        Unlocked
                      </>
                    ) : (
                      <>
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        Not unlocked yet
                      </>
                    )}
                  </span>
                </div>

                {word.example ? (
                  <p className="mt-3 border-t border-white/[.06] pt-3 text-xs leading-relaxed text-muted">
                    <span className="font-hanzi text-sm text-paper/85">{word.example.hanzi}</span>
                    <span className="mx-1.5 text-muted/50">·</span>
                    {word.example.english}
                  </p>
                ) : word.note ? (
                  <p className="mt-3 border-t border-white/[.06] pt-3 text-xs leading-relaxed text-muted">{word.note}</p>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
