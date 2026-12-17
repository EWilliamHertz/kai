'use client';

import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
import { Flame, LogIn } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { displayStreak } from '@/lib/progress';
import { MobileNav } from './MobileNav';
import { Sidebar } from './Sidebar';

const SIDEBAR_KEY = 'huang.sidebar.expanded';

function MobileTopBar() {
  const { ready, isAuthenticated, profile, todayKey, openAuthModal } = useAuth();
  const streak = ready && todayKey ? displayStreak(profile.streak, profile.lastActiveDate, todayKey) : 0;
  const initial = (profile.displayName || 'H').trim().charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-30 border-b border-white/[.06] bg-obsidian/85 backdrop-blur-xl md:hidden">
      <div className="flex h-14 items-center justify-between gap-3 px-4">
        <Link href="/" className="flex items-center gap-2.5" aria-label="Huang home">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-gold/40 bg-gold/10 font-hanzi text-lg font-bold leading-none">
            <span className="gold-text">黄</span>
          </span>
          <span className="text-sm font-semibold tracking-tight text-paper">Huang</span>
        </Link>

        <div className="flex items-center gap-2">
          {ready && streak > 0 && (
            <span
              className="inline-flex h-8 items-center gap-1 rounded-full border border-gold/20 bg-gold/10 px-2.5 font-mono text-[11px] font-semibold text-gold"
              title="Current streak"
            >
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              {streak}
            </span>
          )}
          {ready && isAuthenticated ? (
            <Link
              href="/dashboard#settings"
              aria-label="Open profile and settings"
              className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border border-gold/30 bg-gold/10 text-xs font-semibold text-gold"
            >
              {profile.photoURL ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={profile.photoURL} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                initial
              )}
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal('signin')}
              disabled={!ready}
              className="btn-primary !min-h-8 !px-3 !text-[11px]"
            >
              <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
              Sign in
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(SIDEBAR_KEY) === '1') setExpanded(true);
    } catch {
      // localStorage can be unavailable in private mode.
    }
  }, []);

  const toggle = () => {
    setExpanded((current) => {
      const next = !current;
      try {
        window.localStorage.setItem(SIDEBAR_KEY, next ? '1' : '0');
      } catch {
        // Ignore storage errors.
      }
      return next;
    });
  };

  return (
    <div className="min-h-dvh">
      <Sidebar expanded={expanded} onToggle={toggle} />
      <MobileNav />
      <div
        className={`flex min-h-dvh flex-col transition-[padding-left] duration-300 ${
          expanded ? 'md:pl-[248px]' : 'md:pl-[76px]'
        }`}
      >
        <MobileTopBar />
        <main className="flex-1 pb-24 md:pb-0">{children}</main>
      </div>
    </div>
  );
}
