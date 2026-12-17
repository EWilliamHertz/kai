'use client';

import { ArrowRight, Lightbulb, Search, Table2 } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { AudioButton } from '@/components/learning/AudioButton';
import { PinyinSyllables } from '@/components/learning/PinyinText';
import {
  PINYIN_CHART_TOTAL,
  PINYIN_FINALS,
  PINYIN_INITIALS,
  type PinyinChartEntry,
} from '@/data/pinyinData';
import { speak, stopSpeaking } from '@/lib/audio';

type SoundKind = 'Initial' | 'Final';

interface TileLabel {
  main: string;
  sub?: string;
}

/** Special finals like "-i (zi · ci · si)" get a short main label and a small sub-label. */
function tileLabel(symbol: string): TileLabel {
  const match = symbol.match(/^(-i)\s*\((.+)\)$/);
  if (match) return { main: match[1], sub: match[2] };
  return { main: symbol };
}

function matchesQuery(entry: PinyinChartEntry, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return (
    entry.symbol.toLowerCase().includes(needle) ||
    entry.pronunciation.toLowerCase().includes(needle) ||
    entry.example.hanzi.includes(needle) ||
    entry.example.pinyin.toLowerCase().includes(needle) ||
    entry.example.english.toLowerCase().includes(needle) ||
    (entry.note ?? '').toLowerCase().includes(needle)
  );
}

export default function PinyinChartPage() {
  const [selected, setSelected] = useState<PinyinChartEntry>(PINYIN_INITIALS[0]);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const selectedKind: SoundKind = useMemo(
    () => (PINYIN_INITIALS.some((entry) => entry.id === selected.id) ? 'Initial' : 'Final'),
    [selected.id],
  );

  const filteredInitials = useMemo(
    () => PINYIN_INITIALS.filter((entry) => matchesQuery(entry, query)),
    [query],
  );
  const filteredFinals = useMemo(
    () => PINYIN_FINALS.filter((entry) => matchesQuery(entry, query)),
    [query],
  );
  const totalMatches = filteredInitials.length + filteredFinals.length;
  const hasQuery = query.trim().length > 0;

  const selectEntry = (entry: PinyinChartEntry) => {
    setSelected(entry);
    setPlayingId(entry.id);
    speak(entry.example.hanzi, {
      rate: 1,
      onStart: () => setPlayingId(entry.id),
      onEnd: () => setPlayingId((current) => (current === entry.id ? null : current)),
      onError: () => setPlayingId((current) => (current === entry.id ? null : current)),
    });
  };

  const renderTile = (entry: PinyinChartEntry, kind: SoundKind) => {
    const label = tileLabel(entry.symbol);
    const active = selected.id === entry.id;
    const playing = playingId === entry.id;
    return (
      <button
        key={entry.id}
        type="button"
        onClick={() => selectEntry(entry)}
        aria-pressed={active}
        aria-label={`${kind} ${entry.symbol}: ${entry.pronunciation}. Example ${entry.example.hanzi} ${entry.example.pinyin}, ${entry.example.english}. Tap to hear.`}
        className={`group relative flex min-h-[84px] flex-col items-center justify-center gap-1 rounded-2xl border px-1.5 py-2.5 text-center transition active:scale-[.97] ${
          active
            ? 'border-gold/60 bg-gold/[.08]'
            : 'border-white/[.07] bg-white/[.025] hover:border-amber-400/35 hover:bg-white/[.05]'
        }`}
      >
        {playing && (
          <span
            className="animate-pulse-ring pointer-events-none absolute inset-0 rounded-2xl border border-gold/60"
            aria-hidden="true"
          />
        )}
        <span
          className={`block font-mono font-semibold leading-none text-gold ${
            label.main.length > 3 ? 'text-sm' : 'text-lg'
          }`}
        >
          {label.main}
        </span>
        {label.sub && <span className="block text-[9px] leading-tight text-muted">{label.sub}</span>}
        <span className="mt-0.5 flex items-baseline justify-center gap-1">
          <span className="font-hanzi text-base leading-none text-paper">{entry.example.hanzi}</span>
          <span className="text-[10px] leading-none text-muted">{entry.example.pinyin}</span>
        </span>
      </button>
    );
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-20 pt-6 sm:px-6 sm:pt-8 md:pb-16">
      <header>
        <p className="eyebrow">
          <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
          Pinyin Chart
        </p>
        <h1 className="mt-2 max-w-3xl text-3xl font-semibold tracking-tight text-paper sm:text-4xl">
          Every sound you need to start reading.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          A syllable is an <span className="text-paper/90">initial</span> (the opening sound) plus a{' '}
          <span className="text-paper/90">final</span> (the rest), with a tone on top. Tap any tile to hear a real
          example word spoken in Mandarin.
        </p>
        <div className="mt-4 flex flex-wrap gap-2 font-mono text-[11px] text-muted">
          <span className="rounded-full border border-white/10 bg-white/[.03] px-2.5 py-1">
            {PINYIN_INITIALS.length} initials
          </span>
          <span className="rounded-full border border-white/10 bg-white/[.03] px-2.5 py-1">
            {PINYIN_FINALS.length} finals
          </span>
          <span className="rounded-full border border-white/10 bg-white/[.03] px-2.5 py-1">
            {PINYIN_CHART_TOTAL} sounds in total
          </span>
        </div>
      </header>

      {/* Selected sound panel */}
      <section aria-label="Selected sound" aria-live="polite">
        <div className="panel mt-6 p-5 sm:p-6">
          <div className="grid gap-5 lg:grid-cols-[1.12fr_0.88fr] lg:items-start">
            <div className="min-w-0">
              <p className="eyebrow">
                {selectedKind} · {selectedKind === 'Initial' ? 'starts a syllable' : 'finishes a syllable'}
              </p>
              <h2 className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1.5">
                <span className="font-mono text-4xl font-semibold leading-none text-gold sm:text-5xl">
                  {selected.symbol}
                </span>
                <span className="text-lg font-medium leading-snug text-paper sm:text-xl">{selected.pronunciation}</span>
              </h2>
              {selected.note && (
                <p className="mt-3.5 flex items-start gap-2.5 rounded-2xl border border-white/[.07] bg-white/[.03] p-3.5 text-sm leading-relaxed text-muted">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                  <span>{selected.note}</span>
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-white/[.07] bg-black/20 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted/60">Example word</p>
                  <div className="mt-2.5 flex flex-wrap items-end gap-x-3 gap-y-2">
                    <span className="font-hanzi text-4xl font-medium leading-none text-paper sm:text-5xl">
                      {selected.example.hanzi}
                    </span>
                    <div className="min-w-0">
                      <PinyinSyllables pinyin={selected.example.pinyin} className="block text-lg" />
                      <p className="mt-0.5 text-xs leading-snug text-muted">{selected.example.english}</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-4">
                <AudioButton text={selected.example.hanzi} showSlow variant="soft" label="Hear example" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Search */}
      <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-md">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search sounds, Hanzi, or English…"
            aria-label="Search the Pinyin chart"
            className="h-11 w-full rounded-full border border-white/10 bg-white/[.03] pl-10 pr-4 text-base text-paper outline-none transition placeholder:text-muted/60 focus:border-gold/50 focus:ring-2 focus:ring-gold/15 sm:text-sm"
          />
        </div>
        <p className="font-mono text-[11px] text-muted/80" aria-live="polite">
          {hasQuery ? `${totalMatches} of ${PINYIN_CHART_TOTAL} sounds match` : 'Tap a tile to hear it'}
        </p>
      </div>

      {hasQuery && totalMatches === 0 ? (
        <div className="panel mt-6 flex flex-col items-center px-5 py-10 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[.03] text-muted">
            <Search className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-lg font-semibold text-paper">No sounds match “{query.trim()}”.</h2>
          <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted">
            Try a Pinyin letter like <span className="font-mono text-paper/85">zh</span> or{' '}
            <span className="font-mono text-paper/85">ü</span>, or search in English like{' '}
            <span className="text-paper/85">tea</span> or <span className="text-paper/85">water</span>.
          </p>
          <button type="button" onClick={() => setQuery('')} className="btn-secondary mt-5">
            Clear search
          </button>
        </div>
      ) : (
        <>
          {filteredInitials.length > 0 && (
            <section aria-labelledby="initials-heading" className="mt-7">
              <div className="flex items-baseline justify-between gap-3">
                <div>
                  <h2 id="initials-heading" className="text-lg font-semibold tracking-tight text-paper sm:text-xl">
                    Initials <span className="font-mono text-sm font-normal text-muted">· {filteredInitials.length}</span>
                  </h2>
                  <p className="mt-0.5 text-xs text-muted">The opening consonant sound of a syllable.</p>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
                {filteredInitials.map((entry) => renderTile(entry, 'Initial'))}
              </div>
            </section>
          )}

          {filteredFinals.length > 0 && (
            <section aria-labelledby="finals-heading" className="mt-8">
              <div>
                <h2 id="finals-heading" className="text-lg font-semibold tracking-tight text-paper sm:text-xl">
                  Finals <span className="font-mono text-sm font-normal text-muted">· {filteredFinals.length}</span>
                </h2>
                <p className="mt-0.5 text-xs text-muted">
                  The vowel (or vowel + ending) that finishes the syllable. Some finals carry a whole syllable by
                  themselves.
                </p>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
                {filteredFinals.map((entry) => renderTile(entry, 'Final'))}
              </div>
            </section>
          )}

          <section className="panel mt-9 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <p className="eyebrow">Next step</p>
              <h2 className="mt-1.5 text-lg font-semibold tracking-tight text-paper sm:text-xl">
                Tones sit on top of these sounds.
              </h2>
              <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted">
                Same spelling, different pitch, different word: mā, má, mǎ, mà. See the pitch contours and train your
                ear in the Tone Lab.
              </p>
            </div>
            <Link href="/tones" className="btn-primary shrink-0">
              Open Tone Lab
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </section>
        </>
      )}
    </div>
  );
}
