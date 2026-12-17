import { ArrowLeft, Compass } from 'lucide-react';
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[65dvh] w-full max-w-2xl flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-gold/30 bg-gold/10 text-gold">
        <Compass className="h-7 w-7" aria-hidden="true" />
      </span>
      <p className="eyebrow mt-5">404 · Off the path</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-paper sm:text-4xl">
        This page is not on the map.
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
        The page you asked for does not exist in Huang. Head back to the learning path, or open the Tone Lab for a quick
        ear-training round.
      </p>
      <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
        <Link href="/learn" className="btn-primary">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to the path
        </Link>
        <Link href="/" className="btn-secondary">
          Go home
        </Link>
      </div>
    </div>
  );
}
