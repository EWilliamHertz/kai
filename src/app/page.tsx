'use client';

import {
  ArrowRight,
  AudioLines,
  BookOpen,
  Brain,
  Check,
  LogIn,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import { PinyinSyllables } from '@/components/learning/PinyinText';
import { TryYourFirstWord } from '@/components/learning/TryYourFirstWord';
import { useAuth } from '@/context/AuthContext';
import {
  ALL_LESSONS,
  MODULES,
  TOTAL_LESSON_COUNT,
  TOTAL_VOCAB_COUNT,
  isLessonOpenToGuests,
} from '@/data/curriculum';

const FEATURES = [
  {
    icon: AudioLines,
    title: 'Hear the pitch',
    text: 'See every tone as a 55, 35, 214, or 51 pitch contour, then train your ear on single tones and two-syllable tone pairs.',
    href: '/tones',
    linkLabel: 'Open Tone Lab',
  },
  {
    icon: BookOpen,
    title: 'Build real sentences',
    text: `${TOTAL_LESSON_COUNT} guided lessons take you from nǐ hǎo to time-and-place word order, with listening, matching, sentence tiles, and dialogues.`,
    href: '/learn',
    linkLabel: 'See the path',
  },
  {
    icon: Brain,
    title: 'Remember for good',
    text: 'Each finished lesson seeds your review deck. A real SM-2 scheduler brings words back at 10 minutes, 1 day, 6 days, and beyond.',
    href: '/review',
    linkLabel: 'Open SRS Review',
  },
];

export default function LandingPage() {
  const { ready, isAuthenticated, openAuthModal, progress } = useAuth();

  const firstLesson = ALL_LESSONS[0];
  const guestLessons = ALL_LESSONS.filter(isLessonOpenToGuests);
  const guestDone = guestLessons.filter((lesson) => progress[lesson.id]?.completed).length;
  const guestStarted = guestLessons.some((lesson) => progress[lesson.id]?.completed || (progress[lesson.id]?.attempts ?? 0) > 0);
  const nextLesson =
    ALL_LESSONS.find((lesson) => (isAuthenticated || isLessonOpenToGuests(lesson)) && !progress[lesson.id]?.completed) ??
    firstLesson;

  const heroHref = `/learn/${nextLesson.id}`;
  const heroLabel = !ready
    ? 'Start Module 0'
    : isAuthenticated
      ? nextLesson && !progress[nextLesson.id]?.completed
        ? 'Continue your path'
        : 'Open your path'
      : guestDone === guestLessons.length
        ? 'Review Module 0'
        : guestStarted
          ? 'Continue Module 0'
          : 'Start Module 0 — free';

  const secondaryHref = isAuthenticated ? '/dashboard' : '/learn';

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="hero-grid pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="pointer-events-none absolute -top-28 right-0 h-[420px] w-[420px] rounded-full bg-gold/10 blur-3xl" aria-hidden="true" />

        <div className="relative mx-auto w-full max-w-6xl px-4 pb-12 pt-8 sm:px-6 sm:pt-12 lg:pb-20 lg:pt-16">
          <div className="grid items-center gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12">
            <div className="enter-up">
              <span className="inline-flex items-center gap-2 rounded-full border border-gold/25 bg-gold/[.07] px-3 py-1.5 text-[11px] font-medium text-amber-100/90">
                <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" />
                Mandarin for English speakers
              </span>

              <h1 className="mt-5 text-4xl font-semibold leading-[1.04] tracking-[-0.035em] text-paper sm:text-5xl lg:text-6xl">
                Open the door to <span className="gold-text">Mandarin.</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                Huang (黄) means <span className="text-paper/90">yellow</span>, the color of gold. Start with the four
                tones, build real sentences, and remember every word with spaced repetition. No fluff, no noise — just
                clear Mandarin, one step at a time.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link href={heroHref} className="btn-primary !min-h-12 !px-6 !text-sm">
                  {heroLabel}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                {isAuthenticated ? (
                  <Link href={secondaryHref} className="btn-secondary !min-h-12 !px-6">
                    Open dashboard
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => openAuthModal('signin')}
                    className="btn-secondary !min-h-12 !px-6"
                  >
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                    Sign in to save progress
                  </button>
                )}
              </div>

              <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-4">
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted/60">Modules</dt>
                  <dd className="mt-1 font-mono text-xl font-semibold text-paper">{MODULES.length}</dd>
                </div>
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted/60">Guided lessons</dt>
                  <dd className="mt-1 font-mono text-xl font-semibold text-paper">{TOTAL_LESSON_COUNT}</dd>
                </div>
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted/60">Words with audio</dt>
                  <dd className="mt-1 font-mono text-xl font-semibold text-paper">{TOTAL_VOCAB_COUNT}</dd>
                </div>
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted/60">Guest preview</dt>
                  <dd className="mt-1 font-mono text-xl font-semibold text-paper">Module 0</dd>
                </div>
              </dl>
            </div>

            <div className="enter-up enter-up-delay">
              <TryYourFirstWord />
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:py-16">
        <div className="max-w-2xl">
          <p className="eyebrow">How Huang works</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-paper sm:text-3xl">
            Tones first. Then real sentences.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            Every lesson trains your ear, your reading, and your memory together — in a handful of cards you can finish
            in one sitting.
          </p>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <article key={feature.title} className="panel panel-hover flex flex-col p-5 sm:p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-gold/25 bg-gold/10 text-gold">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-semibold tracking-tight text-paper">{feature.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{feature.text}</p>
                <Link
                  href={feature.href}
                  className="mt-5 inline-flex w-fit items-center gap-1.5 text-sm font-medium text-gold transition hover:text-amber-200"
                >
                  {feature.linkLabel}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      {/* Curriculum preview */}
      <section className="mx-auto w-full max-w-6xl px-4 pb-12 sm:px-6 lg:pb-16">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow">The curriculum</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-paper sm:text-3xl">
              Six modules. One clear path.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              Open the door with tones and Pinyin, then move from first hellos to numbers, café orders, directions, and
              core sentence patterns.
            </p>
          </div>
          <Link href="/learn" className="btn-secondary w-fit shrink-0">
            Explore all {TOTAL_LESSON_COUNT} lessons
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-7 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((module) => {
            const vocabCount = new Set(module.lessons.flatMap((lesson) => lesson.vocab.map((word) => word.cardId))).size;
            return (
              <article key={module.id} className="panel panel-hover flex flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <span
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border font-mono text-lg font-semibold"
                    style={{
                      color: module.accent,
                      borderColor: `${module.accent}45`,
                      backgroundColor: `${module.accent}14`,
                    }}
                  >
                    {module.number}
                  </span>
                  {module.number === 0 ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 text-[10px] font-medium text-emerald-200">
                      <Check className="h-3 w-3" aria-hidden="true" />
                      Free guest preview
                    </span>
                  ) : (
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted/60">
                      Module {module.number}
                    </span>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <h3 className="text-lg font-semibold tracking-tight text-paper">{module.title}</h3>
                  <span className="font-hanzi text-base text-paper/75">{module.hanziTitle}</span>
                </div>
                <PinyinSyllables pinyin={module.pinyinTitle} className="mt-1 block text-xs text-paper/70" />
                <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{module.tagline}</p>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/[.07] pt-4">
                  <p className="font-mono text-[11px] text-muted">
                    {module.lessons.length} lessons · {vocabCount} words
                  </p>
                  <Link
                    href="/learn"
                    className="inline-flex items-center gap-1 text-xs font-medium text-gold transition hover:text-amber-200"
                  >
                    View path
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto w-full max-w-6xl px-4 pb-12 sm:px-6">
        <div className="panel relative overflow-hidden p-6 text-center sm:p-10">
          <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-72 -translate-x-1/2 rounded-full bg-gold/15 blur-3xl" aria-hidden="true" />
          <div className="relative">
            <p className="eyebrow justify-center">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Start today
            </p>
            <h2 className="mx-auto mt-2 max-w-2xl text-2xl font-semibold tracking-tight text-paper sm:text-4xl">
              The door is open. <span className="gold-text">Say nǐ hǎo.</span>
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
              Try Module 0 free on this device. Create an account when you want all six modules, a synced streak, and a
              review deck that follows you.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href={`/learn/${firstLesson.id}`} className="btn-primary !min-h-12 !px-6">
                Start Module 0
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/pinyin" className="btn-secondary !min-h-12 !px-6">
                Browse the Pinyin chart
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/[.06] px-4 py-6 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 text-xs text-muted sm:flex-row">
          <p>Huang (黄) by Hatake IT. Clear Mandarin for English speakers.</p>
          <div className="flex items-center gap-5">
            <Link href="/tones" className="transition hover:text-paper">
              Tone Lab
            </Link>
            <Link href="/pinyin" className="transition hover:text-paper">
              Pinyin Chart
            </Link>
            <Link href="/learn" className="transition hover:text-paper">
              Lessons
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
}
