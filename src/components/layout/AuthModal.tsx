'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, Eye, EyeOff, Loader2, Lock, Mail, User, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { useAuth, type AuthMode } from '@/context/AuthContext';

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.56c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.76c-.98.66-2.24 1.06-3.72 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.11A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.44.34-2.11V7.05H2.18A11 11 0 0 0 1 12c0 1.77.42 3.45 1.18 4.95l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.05l3.66 2.84c.87-2.6 3.3-4.51 6.16-4.51z" />
    </svg>
  );
}

export function AuthModal() {
  const {
    authModalOpen,
    authModalMode,
    closeAuthModal,
    firebaseReady,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
  } = useAuth();

  const [mode, setMode] = useState<AuthMode>(authModalMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState<'google' | 'email' | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authModalOpen) return;
    setMode(authModalMode);
    setError(null);
    setPassword('');
  }, [authModalOpen, authModalMode]);

  useEffect(() => {
    if (!authModalOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeAuthModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [authModalOpen, closeAuthModal]);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError(null);
  };

  const handleGoogle = async () => {
    if (busy) return;
    setBusy('google');
    setError(null);
    try {
      await signInWithGoogle();
      closeAuthModal();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Google sign-in failed. Try again.');
    } finally {
      setBusy(null);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    setBusy('email');
    setError(null);
    try {
      if (mode === 'signin') {
        await signInWithEmail(email, password);
      } else {
        await signUpWithEmail(name, email, password);
      }
      closeAuthModal();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Sign-in failed. Try again.');
    } finally {
      setBusy(null);
    }
  };

  const inputClass =
    'h-12 w-full rounded-xl border border-white/10 bg-white/[.03] pl-10 pr-3 text-base text-paper outline-none transition placeholder:text-muted/50 focus:border-gold/50 focus:bg-white/[.05]';

  return (
    <AnimatePresence>
      {authModalOpen && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          initial={false}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeAuthModal();
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-modal-title"
            initial={{ y: 28, scale: 0.98 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            className="safe-bottom relative max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl border border-white/10 bg-[#111114] p-5 shadow-[0_40px_100px_-30px_rgba(0,0,0,0.95)] sm:max-w-md sm:rounded-3xl sm:p-6"
          >
            <button
              type="button"
              onClick={closeAuthModal}
              aria-label="Close sign-in dialog"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full text-muted transition hover:bg-white/[.06] hover:text-paper"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-3 pr-10">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-gold/40 bg-gold/10 font-hanzi text-xl font-bold leading-none">
                <span className="gold-text">黄</span>
              </span>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">Huang account</p>
                <h2 id="auth-modal-title" className="mt-0.5 text-xl font-semibold tracking-tight text-paper">
                  {firebaseReady ? (mode === 'signin' ? 'Welcome back' : 'Open your account') : 'Sign-in is off in this build'}
                </h2>
              </div>
            </div>

            {!firebaseReady ? (
              <div className="mt-5">
                <div className="rounded-2xl border border-amber-400/20 bg-amber-400/[.06] p-4">
                  <p className="flex items-start gap-2.5 text-sm leading-relaxed text-amber-50/90">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
                    <span>
                      Firebase is not configured in this build, so sign-in and cloud sync are off. Add the six{' '}
                      <code className="rounded bg-black/30 px-1 py-0.5 font-mono text-[11px]">NEXT_PUBLIC_FIREBASE_*</code>{' '}
                      values, then rebuild and publish Hosting.
                    </span>
                  </p>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-muted">
                  Guest mode still works: finish Module 0, train tones, browse the Pinyin chart, and review your cards on
                  this device. Your saved device progress merges into your account the first time you sign in.
                </p>
                <button type="button" onClick={closeAuthModal} className="btn-primary mt-5 w-full">
                  Continue as guest
                </button>
              </div>
            ) : (
              <>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {mode === 'signin'
                    ? 'Pick up your streak, review deck, and progress on any device.'
                    : 'Create a free account. Guest progress on this device merges into it automatically.'}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-1 rounded-full border border-white/10 bg-white/[.03] p-1">
                  {(['signin', 'signup'] as AuthMode[]).map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => switchMode(option)}
                      aria-pressed={mode === option}
                      className={`h-9 rounded-full text-xs font-semibold transition ${
                        mode === option ? 'gold-fill' : 'text-muted hover:text-paper'
                      }`}
                    >
                      {option === 'signin' ? 'Sign in' : 'Create account'}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => void handleGoogle()}
                  disabled={busy !== null}
                  className="btn-secondary mt-4 w-full !bg-white/[.05]"
                >
                  {busy === 'google' ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <GoogleMark />}
                  Continue with Google
                </button>

                <div className="my-4 flex items-center gap-3">
                  <span className="h-px flex-1 bg-white/[.08]" />
                  <span className="text-[11px] uppercase tracking-[0.16em] text-muted/70">or with email</span>
                  <span className="h-px flex-1 bg-white/[.08]" />
                </div>

                <form onSubmit={(event) => void handleSubmit(event)} className="space-y-3.5" noValidate>
                  {mode === 'signup' && (
                    <label className="block">
                      <span className="mb-1.5 block text-xs font-medium text-muted">Your name</span>
                      <span className="relative block">
                        <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted/70" aria-hidden="true" />
                        <input
                          type="text"
                          value={name}
                          onChange={(event) => setName(event.target.value)}
                          autoComplete="name"
                          placeholder="Anna"
                          required
                          className={inputClass}
                        />
                      </span>
                    </label>
                  )}

                  <label className="block">
                    <span className="mb-1.5 block text-xs font-medium text-muted">Email</span>
                    <span className="relative block">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted/70" aria-hidden="true" />
                      <input
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        autoComplete="email"
                        inputMode="email"
                        placeholder="you@example.com"
                        required
                        autoFocus
                        className={inputClass}
                      />
                    </span>
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block text-xs font-medium text-muted">Password</span>
                    <span className="relative block">
                      <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted/70" aria-hidden="true" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                        placeholder={mode === 'signup' ? 'At least 6 characters' : 'Your password'}
                        required
                        minLength={6}
                        className={`${inputClass} !pr-11`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((value) => !value)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-muted transition hover:bg-white/[.05] hover:text-paper"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                      </button>
                    </span>
                  </label>

                  {error && (
                    <p role="alert" className="flex items-start gap-2 rounded-xl border border-rose-400/25 bg-rose-400/10 px-3 py-2.5 text-xs leading-relaxed text-rose-100">
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {error}
                    </p>
                  )}

                  <button type="submit" disabled={busy !== null} className="btn-primary w-full">
                    {busy === 'email' && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                    {mode === 'signin' ? 'Sign in with email' : 'Create my account'}
                  </button>
                </form>

                <p className="mt-4 text-center text-xs text-muted">
                  {mode === 'signin' ? 'New to Huang?' : 'Already have an account?'}{' '}
                  <button
                    type="button"
                    onClick={() => switchMode(mode === 'signin' ? 'signup' : 'signin')}
                    className="font-medium text-gold underline-offset-4 hover:underline"
                  >
                    {mode === 'signin' ? 'Create an account' : 'Sign in'}
                  </button>
                </p>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
