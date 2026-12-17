'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  AudioLines,
  Flame,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Library,
  LogIn,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Table2,
  type LucideIcon,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { displayStreak } from '@/lib/progress';
import { countDue } from '@/lib/srs';

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  isActive: (pathname: string) => boolean;
  badge?: 'due';
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const GROUPS: NavGroup[] = [
  {
    label: 'Learn',
    items: [
      { href: '/learn', label: 'Learn', icon: GraduationCap, isActive: (pathname) => pathname.startsWith('/learn') },
      { href: '/tones', label: 'Tone Lab', icon: AudioLines, isActive: (pathname) => pathname.startsWith('/tones') },
      { href: '/pinyin', label: 'Pinyin Chart', icon: Table2, isActive: (pathname) => pathname.startsWith('/pinyin') },
    ],
  },
  {
    label: 'Practice',
    items: [
      { href: '/review', label: 'SRS Review', icon: Layers, isActive: (pathname) => pathname.startsWith('/review'), badge: 'due' },
      { href: '/vault', label: 'Vocabulary Vault', icon: Library, isActive: (pathname) => pathname.startsWith('/vault') },
    ],
  },
  {
    label: 'Account',
    items: [
      { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, isActive: (pathname) => pathname.startsWith('/dashboard') },
    ],
  },
];

export function Sidebar({ expanded, onToggle }: { expanded: boolean; onToggle: () => void }) {
  const pathname = usePathname();
  const { ready, isAuthenticated, profile, srsCards, todayKey, openAuthModal, signOutUser } = useAuth();
  const due = ready ? countDue(srsCards) : 0;
  const streak = ready && todayKey ? displayStreak(profile.streak, profile.lastActiveDate, todayKey) : 0;
  const initial = (profile.displayName || 'H').trim().charAt(0).toUpperCase();

  return (
    <aside
      aria-label="Primary navigation"
      className={`fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-white/[.07] bg-[#0b0b0e]/95 backdrop-blur-xl transition-[width] duration-300 md:flex ${
        expanded ? 'w-[248px]' : 'w-[76px]'
      }`}
    >
      <div className={`flex h-20 shrink-0 items-center ${expanded ? 'px-5' : 'justify-center px-2'}`}>
        <Link href="/" className="flex min-w-0 items-center gap-3" aria-label="Huang home">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-gold/40 bg-gradient-to-br from-gold/20 via-transparent to-gold-bright/10 font-hanzi text-2xl font-bold shadow-[0_0_30px_-8px_rgba(212,175,55,0.55)]">
            <span className="gold-text leading-none">黄</span>
          </span>
          {expanded && (
            <span className="min-w-0">
              <span className="block text-[15px] font-semibold leading-tight tracking-tight text-paper">Huang</span>
              <span className="mt-0.5 block text-[10px] uppercase tracking-[0.18em] text-muted">by Hatake IT</span>
            </span>
          )}
        </Link>
      </div>

      <div className="px-3">
        <button
          type="button"
          onClick={onToggle}
          aria-label={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
          aria-expanded={expanded}
          title={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
          className={`mb-1 flex h-9 w-full items-center rounded-xl text-xs text-muted transition-colors hover:bg-white/[.04] hover:text-paper ${
            expanded ? 'gap-2 px-3' : 'justify-center'
          }`}
        >
          {expanded ? <PanelLeftClose className="h-4 w-4" aria-hidden="true" /> : <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />}
          {expanded && <span>Collapse menu</span>}
        </button>
      </div>

      <nav className="no-scrollbar flex-1 overflow-y-auto px-3 pb-4">
        {GROUPS.map((group, groupIndex) => (
          <div key={group.label}>
            {expanded ? (
              <p className="mb-2 mt-4 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted/60">{group.label}</p>
            ) : (
              groupIndex > 0 && <div className="mx-2 my-3 h-px bg-white/[.06]" />
            )}
            <ul className="space-y-1">
              {group.items.map((item) => {
                const active = item.isActive(pathname);
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      title={expanded ? undefined : item.label}
                      className={`group relative flex h-11 items-center rounded-xl text-sm transition-colors ${
                        expanded ? 'gap-3 px-3' : 'justify-center'
                      } ${
                        active
                          ? 'bg-gradient-to-r from-amber-400/15 to-amber-400/[.03] font-medium text-gold'
                          : 'text-muted hover:bg-white/[.04] hover:text-paper'
                      }`}
                    >
                      {active && <span className="absolute left-0 top-1/2 h-5 w-[2px] -translate-y-1/2 rounded-full bg-gold" />}
                      <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                      {expanded && <span className="truncate">{item.label}</span>}
                      {expanded && item.badge === 'due' && due > 0 && (
                        <span className="ml-auto rounded-full bg-gold/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-gold">
                          {due}
                        </span>
                      )}
                      {!expanded && item.badge === 'due' && due > 0 && (
                        <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t border-white/[.07] p-3">
        {expanded ? (
          <div className="mb-3 rounded-2xl border border-white/[.07] bg-white/[.025] p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-xs text-muted">
                <Flame className="h-4 w-4 text-gold" aria-hidden="true" />
                Current streak
              </span>
              <span className="font-mono text-lg font-semibold leading-none text-gold">{ready ? streak : '–'}</span>
            </div>
            <p className="mt-1.5 text-[11px] leading-snug text-muted/80">
              {!ready ? 'Loading your progress…' : isAuthenticated ? 'Live from your account' : 'Saved on this device'}
            </p>
          </div>
        ) : (
          <div
            className="mb-2 flex justify-center"
            title={ready ? `${streak} day streak` : 'Current streak'}
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/[.07] bg-white/[.03] text-gold">
              <Flame className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
        )}

        {ready && isAuthenticated ? (
          expanded ? (
            <div className="flex items-center gap-2 rounded-2xl border border-white/[.07] bg-white/[.025] p-2">
              <Link href="/dashboard#settings" className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl p-1.5 transition-colors hover:bg-white/[.04]">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-gold/30 bg-gold/10 text-sm font-semibold text-gold">
                  {profile.photoURL ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={profile.photoURL} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    initial
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-xs font-medium text-paper">{profile.displayName}</span>
                  <span className="block truncate text-[10px] text-muted">{profile.email ?? 'Signed in'}</span>
                </span>
              </Link>
              <button
                type="button"
                onClick={() => void signOutUser()}
                aria-label="Sign out"
                title="Sign out"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-muted transition-colors hover:bg-white/[.05] hover:text-rose-300"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="flex justify-center">
              <Link
                href="/dashboard#settings"
                title={`${profile.displayName} — open dashboard`}
                className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-gold/30 bg-gold/10 text-sm font-semibold text-gold transition hover:border-gold/60"
              >
                {profile.photoURL ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={profile.photoURL} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  initial
                )}
              </Link>
            </div>
          )
        ) : expanded ? (
          <div>
            <button type="button" onClick={() => openAuthModal('signin')} className="btn-primary w-full !min-h-10 !px-3 !text-xs" disabled={!ready}>
              <LogIn className="h-4 w-4" aria-hidden="true" />
              Sign in
            </button>
            <p className="mt-2 px-1 text-center text-[10px] leading-snug text-muted/70">Module 0 is free as a guest. Sign in to sync.</p>
          </div>
        ) : (
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => openAuthModal('signin')}
              aria-label="Sign in"
              title="Sign in"
              disabled={!ready}
              className="gold-fill flex h-10 w-10 items-center justify-center rounded-full shadow-[0_10px_24px_-12px_rgba(212,175,55,0.7)] transition hover:brightness-110 disabled:opacity-50"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
