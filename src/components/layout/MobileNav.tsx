'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AudioLines, GraduationCap, Layers, LayoutDashboard, Library, Table2, type LucideIcon } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { countDue } from '@/lib/srs';

interface MobileItem {
  href: string;
  label: string;
  icon: LucideIcon;
  isActive: (pathname: string) => boolean;
  badge?: 'due';
}

const ITEMS: MobileItem[] = [
  { href: '/learn', label: 'Learn', icon: GraduationCap, isActive: (pathname) => pathname.startsWith('/learn') },
  { href: '/tones', label: 'Tones', icon: AudioLines, isActive: (pathname) => pathname.startsWith('/tones') },
  { href: '/pinyin', label: 'Pinyin', icon: Table2, isActive: (pathname) => pathname.startsWith('/pinyin') },
  { href: '/review', label: 'Review', icon: Layers, isActive: (pathname) => pathname.startsWith('/review'), badge: 'due' },
  { href: '/vault', label: 'Vault', icon: Library, isActive: (pathname) => pathname.startsWith('/vault') },
  { href: '/dashboard', label: 'Profile', icon: LayoutDashboard, isActive: (pathname) => pathname.startsWith('/dashboard') },
];

export function MobileNav() {
  const pathname = usePathname();
  const { ready, srsCards } = useAuth();
  const due = ready ? countDue(srsCards) : 0;

  return (
    <nav
      aria-label="Mobile navigation"
      className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-white/[.08] bg-[#0b0b0e]/95 backdrop-blur-xl md:hidden"
    >
      <ul className="grid h-16 grid-cols-6 px-1">
        {ITEMS.map((item) => {
          const active = item.isActive(pathname);
          const Icon = item.icon;
          return (
            <li key={item.href} className="min-w-0">
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`relative flex h-full flex-col items-center justify-center gap-1 rounded-2xl px-0.5 text-[10px] font-medium leading-none transition-colors ${
                  active ? 'text-gold' : 'text-muted hover:text-paper'
                }`}
              >
                {active && <span className="absolute top-0 h-[2px] w-6 rounded-full bg-gold" />}
                <span className="relative">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  {item.badge === 'due' && due > 0 && (
                    <span className="absolute -right-1.5 -top-1 h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" />
                  )}
                </span>
                <span className="max-w-full truncate">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
