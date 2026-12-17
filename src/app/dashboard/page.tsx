'use client';

import {
  CircleCheck,
  Flame,
  GraduationCap,
  Layers,
  LayoutDashboard,
  LogIn,
  LogOut,
  Settings2,
  Sparkles,
  Target,
  User,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { PinyinText } from '@/components/learning/PinyinText';
import { useAuth } from '@/context/AuthContext';
import { ALL_LESSONS, TOTAL_LESSON_COUNT } from '@/data/curriculum';
import {
  accuracyPercent,
  displayStreak,
  formatDateKeyLong,
  getLastNDays,
  isActiveLog,
  weekdayIndex,
} from '@/lib/progress';
import { countDue, isCardMastered } from '@/lib/srs';
import { TONES } from '@/lib/tones';
import { DISPLAY_MODES, SLOW_SPEECH_RATE, NORMAL_SPEECH_RATE } from '@/lib/types';

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as const;
const SPEED_OPTIONS = [
  { value: NORMAL_SPEECH_RATE, label: '1.0× Normal' },
  { value: SLOW_SPEECH_RATE, label: '0.65× Slow' },
] as const;

function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`relative h-7 w-12 shrink-0 rounded-full border transition-colors ${
        checked ? 'border-gold/60 bg-gold/80' : 'border-white/15 bg-white/[.06]'
      }`}
    >
      <span
        aria-hidden="true"
        className={`absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full shadow transition-all ${
          checked ? 'left-6 bg-obsidian' : 'left-1 bg-paper'
        }`}
      />
    </button>
  );
}

function StatSkeleton() {
  return (
    <div className="panel p-4 sm:p-5" aria-hidden="true">
      <div className="skeleton h-3 w-24 rounded-full" />
      <div className="skeleton mt-4 h-8 w-20 rounded-full" />
      <div className="skeleton mt-3 h-3 w-full rounded-full" />
    </div>
  );
}

export default function DashboardPage() {
  const {
    ready,
    isAuthenticated,
    isFirebaseConfigured,
    profile,
    settings,
    progress,
    srsCards,
    dailyLogs,
    toneStats,
    todayKey,
    syncError,
    clearSyncError,
    openAuthModal,
    signOutUser,
    updateSettings,
  } = useAuth();

  const [now, setNow] = useState(0);

  useEffect(() => {
    if (!ready) return;
    const tick = () => setNow(Date.now());
    tick();
    const timer = window.setInterval(tick, 60000);
    return () => window.clearInterval(timer);
  }, [ready]);

  const hydrated = ready && now > 0 && todayKey.length > 0;

  const accountCard = (
    <section className="panel mt-5 p-5 sm:p-6" aria-labelledby="account-heading">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3.5">
          {isAuthenticated ? (
            profile.photoURL ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.photoURL}
                alt=""
                referrerPolicy="no-referrer"
                className="h-12 w-12 shrink-0 rounded-2xl border border-white/10 object-cover"
              />
            ) : (
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-gold/30 bg-gold/10 font-mono text-lg font-semibold text-gold">
                {(profile.displayName || 'H').trim().charAt(0).toUpperCase()}
              </span>
            )
          ) : (
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[.03] text-muted">
              <User className="h-5 w-5" aria-hidden="true" />
            </span>
          )}
          <div className="min-w-0">
            <p className="eyebrow">{isAuthenticated ? 'Account' : 'Guest mode'}</p>
            <h2 id="account-heading" className="mt-1 truncate text-lg font-semibold tracking-tight text-paper">
              {isAuthenticated ? profile.displayName || 'Learner' : 'Guest learner'}
            </h2>
            <p className="mt-0.5 truncate text-sm text-muted">
              {isAuthenticated ? profile.email ?? 'Signed in' : 'Progress is saved on this device only.'}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row">
          {isAuthenticated ? (
            <button type="button" onClick={() => void signOutUser()} className="btn-secondary">
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign out
            </button>
          ) : (
            <>
              <button type="button" onClick={() => openAuthModal('signin')} className="btn-primary">
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Sign in
              </button>
              <button type="button" onClick={() => openAuthModal('signup')} className="btn-secondary">
                Create account
              </button>
            </>
          )}
        </div>
      </div>

      <p className="mt-4 border-t border-white/[.06] pt-4 text-xs leading-relaxed text-muted">
        {isAuthenticated
          ? 'Your profile, lesson progress, review deck, daily logs, and tone accuracy sync live to your Firestore account. Signing out keeps everything safe in the cloud.'
          : isFirebaseConfigured
            ? 'Signing in merges this device’s guest progress into your account, unlocks Modules 1–5, and syncs your XP, streak, and review deck across devices.'
            : 'Firebase is not configured in this build, so sign-in is not available yet. Guest progress, the Tone Lab, the Pinyin Chart, and SRS review all work on this device.'}
      </p>
    </section>
  );

  if (!hydrated) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 pb-20 pt-6 sm:px-6 sm:pt-8 md:pb-16">
        <header>
          <p className="eyebrow">
            <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
            Dashboard
          </p>
          <h1 className="mt-2 max-w-3xl text-3xl font-semibold tracking-tight text-paper sm:text-4xl">
            Your progress, measured honestly.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            Every number here comes from your own activity — lessons finished, cards reviewed, tone answers given, and
            days you showed up. Nothing is simulated.
          </p>
        </header>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Loading your dashboard">
          {Array.from({ length: 6 }, (_, index) => (
            <StatSkeleton key={index} />
          ))}
        </div>
        <div className="skeleton mt-5 h-72 w-full rounded-3xl" />
      </div>
    );
  }

  const streak = displayStreak(profile.streak, profile.lastActiveDate, todayKey);
  const deckCards = Object.values(srsCards);
  const mastered = deckCards.filter(isCardMastered).length;
  const due = countDue(srsCards, now);
  const toneAccuracy = accuracyPercent(toneStats.correct, toneStats.total);
  const completedLessons = ALL_LESSONS.filter((lesson) => progress[lesson.id]?.completed).length;
  const lessonsLeft = TOTAL_LESSON_COUNT - completedLessons;

  const stats = [
    {
      label: 'Current streak',
      value: String(streak),
      unit: streak === 1 ? 'day' : 'days',
      sub:
        streak > 0
          ? profile.lastActiveDate === todayKey
            ? 'Active today. Come back tomorrow to keep it.'
            : 'Active yesterday. Practice today to extend it.'
          : 'Finish a lesson, review a card, or drill tones to start.',
      icon: Flame,
      accent: '#F59E0B',
    },
    {
      label: 'Total XP',
      value: profile.xp.toLocaleString('en-US'),
      unit: 'XP',
      sub:
        completedLessons > 0
          ? `${completedLessons} of ${TOTAL_LESSON_COUNT} lessons completed.`
          : 'Complete lessons and review cards to earn XP.',
      icon: Sparkles,
      accent: '#D4AF37',
    },
    {
      label: 'Words mastered',
      value: String(mastered),
      unit: `of ${deckCards.length}`,
      sub:
        deckCards.length > 0
          ? 'A card is mastered at a 21-day interval or longer.'
          : 'Finish a lesson to add words to your review deck.',
      icon: CircleCheck,
      accent: '#34D399',
    },
    {
      label: 'Tone quiz accuracy',
      value: toneAccuracy === null ? '—' : `${toneAccuracy}%`,
      unit: toneAccuracy === null ? '' : `${toneStats.correct}/${toneStats.total}`,
      sub:
        toneStats.total > 0
          ? `${toneStats.correct} correct out of ${toneStats.total} answers in the Tone Lab.`
          : 'Answer tone drills in the Tone Lab to see this.',
      icon: Target,
      accent: '#38BDF8',
    },
    {
      label: 'Due SRS cards',
      value: String(due),
      unit: due === 1 ? 'card' : 'cards',
      sub:
        deckCards.length > 0
          ? `${deckCards.length} card${deckCards.length === 1 ? '' : 's'} in your review deck.`
          : 'Finish a lesson to seed your review deck.',
      icon: Layers,
      accent: '#FB7185',
    },
    {
      label: 'Lessons completed',
      value: String(completedLessons),
      unit: `of ${TOTAL_LESSON_COUNT}`,
      sub: lessonsLeft > 0 ? `${lessonsLeft} lesson${lessonsLeft === 1 ? '' : 's'} left in the curriculum.` : 'Every lesson in the curriculum is complete.',
      icon: GraduationCap,
      accent: '#A1A1AA',
    },
  ];

  // 30-day activity grid built from real daily_logs.
  const days = getLastNDays(todayKey, 30);
  const leadingBlanks = days.length > 0 ? weekdayIndex(days[0]) : 0;
  const cells: (string | null)[] = [...Array.from({ length: leadingBlanks }, () => null), ...days];
  const summary = days.reduce(
    (totals, dayKey) => {
      const log = dailyLogs[dayKey];
      if (!isActiveLog(log)) return totals;
      return {
        activeDays: totals.activeDays + 1,
        xp: totals.xp + (log?.xpEarned ?? 0),
        lessons: totals.lessons + (log?.lessonsCompleted ?? 0),
        reviews: totals.reviews + (log?.cardsReviewed ?? 0),
      };
    },
    { activeDays: 0, xp: 0, lessons: 0, reviews: 0 },
  );

  const levelClasses = [
    'border-white/[.06] bg-white/[.02] text-muted/50',
    'border-gold/25 bg-gold/[.12] text-paper/80',
    'border-gold/45 bg-gold/[.28] text-paper',
    'border-gold/70 bg-gold/[.55] text-[#1a1405] font-semibold',
  ] as const;

  const levelFor = (dayKey: string) => {
    const log = dailyLogs[dayKey];
    if (!isActiveLog(log)) return 0;
    const xp = log?.xpEarned ?? 0;
    if (xp >= 60) return 3;
    if (xp >= 25) return 2;
    return 1;
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-20 pt-6 sm:px-6 sm:pt-8 md:pb-16">
      <header>
        <p className="eyebrow">
          <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
          Dashboard
        </p>
        <h1 className="mt-2 max-w-3xl text-3xl font-semibold tracking-tight text-paper sm:text-4xl">
          Your progress, measured honestly.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          Every number here comes from your own activity — lessons finished, cards reviewed, tone answers given, and
          days you showed up. Nothing is simulated.
        </p>
      </header>

      {syncError && (
        <div
          role="alert"
          className="mt-5 flex items-start justify-between gap-3 rounded-2xl border border-rose-400/25 bg-rose-400/10 px-4 py-3 text-sm leading-relaxed text-rose-100"
        >
          <p>
            <span className="font-medium">Cloud sync issue.</span> {syncError}
          </p>
          <button
            type="button"
            onClick={clearSyncError}
            className="shrink-0 rounded-full border border-rose-300/30 px-2.5 py-1 text-xs font-medium text-rose-100 transition hover:bg-rose-300/10"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Live stats */}
      <section aria-label="Your statistics" className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="panel p-4 sm:p-5">
              <div className="flex items-start justify-between gap-2">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted/70">{stat.label}</p>
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border"
                  style={{ color: stat.accent, borderColor: `${stat.accent}33`, backgroundColor: `${stat.accent}12` }}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 flex items-baseline gap-1.5">
                <span className="font-mono text-3xl font-semibold leading-none text-paper">{stat.value}</span>
                {stat.unit && <span className="font-mono text-xs text-muted">{stat.unit}</span>}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-muted">{stat.sub}</p>
            </div>
          );
        })}
      </section>

      {/* 30-day activity */}
      <section className="panel mt-5 p-5 sm:p-6" aria-labelledby="activity-heading">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
          <div>
            <h2 id="activity-heading" className="text-lg font-semibold tracking-tight text-paper sm:text-xl">
              Last 30 days
            </h2>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">
              Built from your daily logs. Each square is one day; brighter gold means more XP earned.
            </p>
          </div>
          <p className="shrink-0 font-mono text-[11px] text-muted/70">
            {summary.activeDays} active day{summary.activeDays === 1 ? '' : 's'}
          </p>
        </div>

        <div className="mt-5 grid grid-cols-7 gap-1.5 sm:gap-2">
          {WEEKDAYS.map((label, index) => (
            <div
              key={`${label}-${index}`}
              className="pb-1 text-center font-mono text-[10px] uppercase tracking-[0.1em] text-muted/50"
              aria-hidden="true"
            >
              {label}
            </div>
          ))}
          {cells.map((dayKey, index) => {
            if (!dayKey) {
              return <div key={`blank-${index}`} className="aspect-square sm:aspect-auto sm:h-12" aria-hidden="true" />;
            }
            const log = dailyLogs[dayKey];
            const active = isActiveLog(log);
            const xp = log?.xpEarned ?? 0;
            const lessonCount = log?.lessonsCompleted ?? 0;
            const cardCount = log?.cardsReviewed ?? 0;
            const level = levelFor(dayKey);
            const label = `${formatDateKeyLong(dayKey)}${dayKey === todayKey ? ' (today)' : ''}: ${
              active
                ? `${xp} XP, ${lessonCount} lesson${lessonCount === 1 ? '' : 's'} completed, ${cardCount} card${
                    cardCount === 1 ? '' : 's'
                  } reviewed`
                : 'no activity'
            }`;
            return (
              <div
                key={dayKey}
                role="img"
                aria-label={label}
                title={label}
                className={`flex aspect-square items-center justify-center rounded-lg border font-mono text-[10px] sm:aspect-auto sm:h-12 sm:text-[11px] ${levelClasses[level]} ${
                  dayKey === todayKey ? 'ring-1 ring-gold/60 ring-offset-2 ring-offset-[#111114]' : ''
                }`}
              >
                {Number(dayKey.slice(8, 10))}
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-[11px] text-muted/70">
            {formatDateKeyLong(days[0])} – {formatDateKeyLong(days[days.length - 1])}
          </p>
          <div className="flex items-center gap-1.5 font-mono text-[10px] text-muted/60">
            <span>Less</span>
            {levelClasses.map((className, index) => (
              <span key={index} className={`h-3 w-3 rounded-[4px] border ${className}`} aria-hidden="true" />
            ))}
            <span>More</span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-white/[.06] pt-4 sm:grid-cols-4">
          <div className="rounded-2xl border border-white/[.06] bg-white/[.02] p-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted/60">Active days</p>
            <p className="mt-1.5 font-mono text-lg font-semibold leading-none text-paper">{summary.activeDays} / 30</p>
          </div>
          <div className="rounded-2xl border border-white/[.06] bg-white/[.02] p-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted/60">XP earned</p>
            <p className="mt-1.5 font-mono text-lg font-semibold leading-none text-paper">{summary.xp}</p>
          </div>
          <div className="rounded-2xl border border-white/[.06] bg-white/[.02] p-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted/60">Lessons done</p>
            <p className="mt-1.5 font-mono text-lg font-semibold leading-none text-paper">{summary.lessons}</p>
          </div>
          <div className="rounded-2xl border border-white/[.06] bg-white/[.02] p-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted/60">Cards reviewed</p>
            <p className="mt-1.5 font-mono text-lg font-semibold leading-none text-paper">{summary.reviews}</p>
          </div>
        </div>
      </section>

      {/* Settings */}
      <section id="settings" className="panel mt-5 scroll-mt-24 p-5 sm:p-6" aria-labelledby="settings-heading">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-gold/25 bg-gold/10 text-gold">
            <Settings2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 id="settings-heading" className="text-lg font-semibold tracking-tight text-paper sm:text-xl">
              Settings
            </h2>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">
              {isAuthenticated
                ? 'Saved to your profile and synced to Firestore.'
                : 'Saved on this device while you practice as a guest.'}
            </p>
          </div>
        </div>

        {/* Training wheels */}
        <div className="mt-5 border-t border-white/[.06] pt-5">
          <h3 className="text-sm font-semibold text-paper">Training wheels</h3>
          <p className="mt-1 max-w-xl text-xs leading-relaxed text-muted">
            Controls how Mandarin is shown in lessons, cards, and previews. Switch live at any time — your choice is
            remembered across lessons.
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {DISPLAY_MODES.map((mode) => {
              const active = settings.displayMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => void updateSettings({ displayMode: mode.id })}
                  aria-pressed={active}
                  className={`rounded-2xl border p-3 text-left transition active:scale-[.99] ${
                    active
                      ? 'border-gold/50 bg-gold/[.08]'
                      : 'border-white/10 bg-white/[.02] hover:border-amber-400/30 hover:bg-white/[.04]'
                  }`}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className={`text-sm font-semibold ${active ? 'text-gold' : 'text-paper'}`}>{mode.label}</span>
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${active ? 'bg-gold' : 'bg-white/15'}`}
                      aria-hidden="true"
                    />
                  </span>
                  <span className="mt-1 block text-xs leading-snug text-muted">{mode.description}</span>
                </button>
              );
            })}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-white/[.07] bg-black/20 px-4 py-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted/60">Live preview</span>
            <PinyinText
              hanzi="你好"
              pinyin="nǐ hǎo"
              english="hello"
              size="md"
              hanziClassName="font-hanzi text-2xl font-medium leading-none text-paper"
              pinyinClassName="mt-1"
              englishClassName="mt-0.5 text-xs text-muted"
            />
          </div>
        </div>

        {/* Tone colours */}
        <div className="mt-5 border-t border-white/[.06] pt-5">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-paper">Color-code tones</h3>
              <p className="mt-1 max-w-xl text-xs leading-relaxed text-muted">
                Color every Pinyin syllable by its tone: 1st sky, 2nd emerald, 3rd amber, 4th rose, neutral slate. Turn
                off to read plain Pinyin.
              </p>
            </div>
            <ToggleSwitch
              checked={settings.showToneColors}
              onChange={() => void updateSettings({ showToneColors: !settings.showToneColors })}
              label="Color-code tones"
            />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {TONES.map((tone) => (
              <span
                key={tone.number}
                className="rounded-full border border-white/10 bg-white/[.03] px-2.5 py-1 text-sm font-medium"
                style={{ color: settings.showToneColors ? tone.color : '#A1A1AA' }}
              >
                {tone.mark} <span className="font-mono text-[10px] text-muted">{tone.code}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Sound effects */}
        <div className="mt-5 border-t border-white/[.06] pt-5">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-paper">UI sound effects</h3>
              <p className="mt-1 max-w-xl text-xs leading-relaxed text-muted">
                Subtle synthesized chimes for correct answers, gentle errors, card flips, and lesson completion. No
                audio files — generated with the Web Audio API.
              </p>
            </div>
            <ToggleSwitch
              checked={settings.soundEffects}
              onChange={() => void updateSettings({ soundEffects: !settings.soundEffects })}
              label="UI sound effects"
            />
          </div>
        </div>

        {/* Speech rate */}
        <div className="mt-5 border-t border-white/[.06] pt-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-paper">Default speech speed</h3>
              <p className="mt-1 max-w-xl text-xs leading-relaxed text-muted">
                Sets the default speed for lesson audio and vocabulary playback. Slow plays at 0.65× so you can hear each
                tone clearly.
              </p>
            </div>
            <div
              role="group"
              aria-label="Default speech speed"
              className="inline-flex w-fit shrink-0 rounded-full border border-white/[.08] bg-white/[.025] p-1"
            >
              {SPEED_OPTIONS.map((option) => {
                const active = Math.abs(settings.speechRate - option.value) < 0.01;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => void updateSettings({ speechRate: option.value })}
                    aria-pressed={active}
                    className={`h-9 rounded-full px-3.5 text-xs transition ${
                      active ? 'gold-fill font-semibold' : 'font-medium text-muted hover:text-paper'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {accountCard}
    </div>
  );
}
