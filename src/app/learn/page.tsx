'use client';

import {
  ArrowRight,
  BookOpen,
  Check,
  CircleCheck,
  Flame,
  Layers,
  Lock,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import { PinyinSyllables } from '@/components/learning/PinyinText';
import { useAuth } from '@/context/AuthContext';
import { ALL_LESSONS, MODULES, TOTAL_VOCAB_COUNT, isLessonOpenToGuests } from '@/data/curriculum';
import { displayStreak } from '@/lib/progress';

export default function LearnPage() {
  const {
    ready,
    isAuthenticated,
    profile,
    progress,
    todayKey,
    openAuthModal,
  } = useAuth();

  const module0 = MODULES[0];
  const pool = isAuthenticated ? ALL_LESSONS : module0 ? module0.lessons : [];
  const nextLesson = pool.find((lesson) => !progress[lesson.id]?.completed);
  const reviewMode = !nextLesson;
  const targetLesson = nextLesson ?? pool[0];
  const completedInPool = pool.filter((lesson) => progress[lesson.id]?.completed).length;
  const poolStarted = pool.some((lesson) => (progress[lesson.id]?.attempts ?? 0) > 0);
  const streak = ready && todayKey ? displayStreak(profile.streak, profile.lastActiveDate, todayKey) : 0;

  const ctaLabel = reviewMode
    ? isAuthenticated
      ? 'Review a lesson'
      : 'Review Module 0'
    : nextLesson && progress[nextLesson.id]?.attempts
      ? 'Continue lesson'
      : isAuthenticated
        ? 'Start next lesson'
        : poolStarted
          ? 'Continue Module 0'
          : 'Start Module 0';

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-20 pt-6 sm:px-6 sm:pt-8 md:pb-16">
      <header>
        <p className="eyebrow">Learning path</p>
        <h1 className="mt-2 max-w-3xl text-3xl font-semibold tracking-tight text-paper sm:text-4xl">
          From nǐ hǎo to real sentences.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          Six modules built for English speakers. Every lesson mixes listening, tones, matching, sentence building, and a
          short dialogue — then sends its new words to your review deck.
        </p>
      </header>

      {!ready ? (
        <div className="panel mt-6 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6" aria-busy="true">
          <div className="w-full space-y-3">
            <div className="skeleton h-3 w-28 rounded-full" />
            <div className="skeleton h-7 w-2/3 rounded-full" />
            <div className="skeleton h-4 w-1/2 rounded-full" />
          </div>
          <div className="skeleton h-11 w-full shrink-0 rounded-full sm:w-44" />
        </div>
      ) : (
        <>
          <section className="enter-up panel relative mt-6 overflow-hidden p-5 sm:p-6">
            <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-gold/10 blur-3xl" aria-hidden="true" />
            <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0">
                <p className="eyebrow">{isAuthenticated ? 'Your next step' : 'Guest preview · Module 0'}</p>
                <h2 className="mt-2 text-xl font-semibold tracking-tight text-paper sm:text-2xl">
                  {reviewMode ? (
                    isAuthenticated ? (
                      'Every lesson complete. Keep it sharp.'
                    ) : (
                      'Module 0 complete. The door is open.'
                    )
                  ) : (
                    <>
                      {nextLesson?.title}{' '}
                      <span className="font-hanzi text-lg font-medium text-muted sm:text-xl">{nextLesson?.hanziTitle}</span>
                    </>
                  )}
                </h2>
                <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted">
                  {reviewMode
                    ? isAuthenticated
                      ? 'You have finished all lessons in the curriculum. Practice any lesson again, or clear your due SRS cards.'
                      : 'You finished all four guest lessons on this device. Sign in to merge your progress and unlock Modules 1–5.'
                    : `${nextLesson?.description ?? ''}`}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-2 font-mono text-[11px] text-muted">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[.03] px-2.5 py-1">
                    <Flame className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                    {streak} day{streak === 1 ? '' : 's'} streak
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[.03] px-2.5 py-1">
                    <Sparkles className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                    {profile.xp} XP
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[.03] px-2.5 py-1">
                    <CircleCheck className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                    {completedInPool} / {pool.length} lessons
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row lg:flex-col xl:flex-row">
                {targetLesson && (
                  <Link href={`/learn/${targetLesson.id}`} className="btn-primary w-full sm:w-auto">
                    {ctaLabel}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                )}
                {!isAuthenticated && (
                  <button type="button" onClick={() => openAuthModal('signin')} className="btn-secondary w-full sm:w-auto">
                    Sign in to unlock all
                  </button>
                )}
              </div>
            </div>
          </section>

          {!isAuthenticated && (
            <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-white/[.08] bg-white/[.025] p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <p className="text-sm leading-relaxed text-muted">
                <span className="font-medium text-paper">You are browsing as a guest.</span> Module 0 is free on this
                device. Sign in to unlock Modules 1–5 and sync XP, streaks, and SRS cards to Firestore.
              </p>
              <button
                type="button"
                onClick={() => openAuthModal('signup')}
                className="btn-secondary shrink-0 !border-gold/30 !text-gold"
              >
                Create free account
              </button>
            </div>
          )}
        </>
      )}

      <div className="mt-9 space-y-10">
        {MODULES.map((module) => {
          const moduleOpen = isAuthenticated || module.lessons.every(isLessonOpenToGuests);
          const total = module.lessons.length;
          const completed = module.lessons.filter((lesson) => progress[lesson.id]?.completed).length;
          const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

          return (
            <section key={module.id} aria-labelledby={`${module.id}-heading`}>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex min-w-0 items-start gap-3.5">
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
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <h2 id={`${module.id}-heading`} className="text-xl font-semibold tracking-tight text-paper">
                        {module.title}
                      </h2>
                      <span className="font-hanzi text-base text-paper/75">{module.hanziTitle}</span>
                      {moduleOpen ? (
                        module.number === 0 && !isAuthenticated ? (
                          <span className="rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2 py-0.5 text-[10px] font-medium text-emerald-200">
                            Free preview
                          </span>
                        ) : null
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[.03] px-2 py-0.5 text-[10px] font-medium text-muted">
                          <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                          Sign in to unlock
                        </span>
                      )}
                    </div>
                    <PinyinSyllables pinyin={module.pinyinTitle} className="mt-0.5 block text-xs text-paper/70" />
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">{module.tagline}</p>
                  </div>
                </div>

                <div className="w-full shrink-0 sm:w-48">
                  <div className="flex items-center justify-between font-mono text-[11px] text-muted">
                    <span>
                      {completed} / {total} lessons
                    </span>
                    <span>{percent}%</span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[.07]">
                    <div
                      className="h-full rounded-full transition-[width] duration-500"
                      style={{ width: `${percent}%`, backgroundColor: module.accent }}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-4 grid gap-3 lg:grid-cols-2">
                {module.lessons.map((lesson, lessonIndex) => {
                  const record = progress[lesson.id];
                  const done = Boolean(record?.completed);
                  const attempts = record?.attempts ?? 0;
                  const accessible = moduleOpen;
                  const inner = (
                    <>
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted/60">
                            Lesson {lessonIndex + 1}
                          </p>
                          <h3 className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-base font-semibold tracking-tight text-paper">
                            <span>{lesson.title}</span>
                            <span className="font-hanzi text-sm font-medium text-muted">{lesson.hanziTitle}</span>
                          </h3>
                        </div>
                        {done ? (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 text-[10px] font-medium text-emerald-200">
                            <Check className="h-3 w-3" aria-hidden="true" />
                            Completed
                          </span>
                        ) : !accessible ? (
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[.03] text-muted">
                            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                        ) : (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-gold/30 bg-gold/10 px-2.5 py-1 text-[10px] font-medium text-gold">
                            {attempts > 0 ? 'Continue' : 'Start'}
                            <ArrowRight className="h-3 w-3" aria-hidden="true" />
                          </span>
                        )}
                      </div>

                      <p className="mt-2 text-sm leading-relaxed text-muted">{lesson.description}</p>

                      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-white/[.07] pt-3 font-mono text-[11px] text-muted">
                        <span className="inline-flex items-center gap-1.5">
                          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                          {lesson.cards.length} cards
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                          {lesson.vocab.length} words
                        </span>
                        {done && typeof record?.bestAccuracy === 'number' && (
                          <span className="text-emerald-300/90">Best {record.bestAccuracy}%</span>
                        )}
                        {!accessible && <span className="text-muted/70">Sign in to unlock</span>}
                      </div>
                    </>
                  );

                  return accessible ? (
                    <Link
                      key={lesson.id}
                      href={`/learn/${lesson.id}`}
                      className="panel panel-hover flex flex-col p-4 sm:p-5"
                    >
                      {inner}
                    </Link>
                  ) : (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => openAuthModal('signin')}
                      aria-label={`${lesson.title} is locked. Sign in to unlock Module ${module.number}.`}
                      className="panel panel-hover flex flex-col p-4 text-left opacity-85 hover:border-amber-400/30 sm:p-5"
                    >
                      {inner}
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <p className="mt-10 text-center font-mono text-[11px] text-muted/60">
        {ALL_LESSONS.length} lessons · {TOTAL_VOCAB_COUNT} words with audio · 6 modules
      </p>
    </div>
  );
}
