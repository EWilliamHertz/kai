import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono, Noto_Sans_SC } from 'next/font/google';
import type { ReactNode } from 'react';
import { AuthModal } from '@/components/layout/AuthModal';
import { AppShell } from '@/components/layout/AppShell';
import { AuthProvider } from '@/context/AuthContext';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const notoSansSc = Noto_Sans_SC({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-noto-sc',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
});

const siteDescription =
  'Huang (黄) teaches Mandarin to English speakers with color-coded tones, clear Pinyin, interactive lessons, and real spaced repetition. Free to start with Module 0. By Hatake IT.';

export const metadata: Metadata = {
  metadataBase: new URL('https://huang.hatake.it'),
  title: {
    default: 'Huang (黄) — Learn Mandarin for English Speakers',
    template: '%s · Huang (黄)',
  },
  description: siteDescription,
  applicationName: 'Huang (黄)',
  authors: [{ name: 'Hatake IT', url: 'https://huang.hatake.it' }],
  creator: 'Hatake IT',
  publisher: 'Hatake IT',
  keywords: [
    'learn Mandarin',
    'Mandarin for English speakers',
    'Chinese tones',
    'Pinyin chart',
    'tone pair practice',
    'spaced repetition',
    'SM-2',
    'Huang 黄',
    'Hatake IT',
  ],
  manifest: '/manifest.webmanifest',
  alternates: { canonical: '/' },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  icons: {
    icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
    apple: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
  },
  openGraph: {
    type: 'website',
    url: 'https://huang.hatake.it',
    siteName: 'Huang (黄)',
    title: 'Huang (黄) — Open the Door to Mandarin',
    description: siteDescription,
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Huang (黄) — Learn Mandarin for English Speakers',
    description: siteDescription,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#09090B',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${notoSansSc.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-dvh bg-obsidian font-sans text-paper antialiased">
        <AuthProvider>
          <AppShell>{children}</AppShell>
          <AuthModal />
        </AuthProvider>
      </body>
    </html>
  );
}
