'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  getRedirectResult,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updateProfile,
  type User as FirebaseUser,
} from 'firebase/auth';
import { getLessonById, isLessonOpenToGuests } from '@/data/curriculum';
import { firebaseAuth, isFirebaseConfigured } from '@/lib/firebase';
import {
  ensureAndMergeUser,
  fetchUserData,
  sanitizeSettings,
  saveCompleteLesson,
  saveReview,
  saveSettings,
  saveToneAnswer,
  subscribeUserData,
} from '@/lib/firestore';
import { clearGuestState, loadGuestState, saveGuestState } from '@/lib/guest';
import { setSoundEffectsEnabled } from '@/lib/audio';
import {
  addToneAnswer,
  applyGuestLessonCompletion,
  applyGuestReview,
  toDateKey,
  type LessonCompletionResult,
} from '@/lib/progress';
import { createSrsCard, type SrsCard, type SrsRating } from '@/lib/srs';
import {
  createDefaultProfile,
  createEmptyGuestState,
  type DailyLog,
  type GuestState,
  type LessonProgress,
  type ToneStats,
  type UserProfile,
  type UserSettings,
} from '@/lib/types';

export type AuthMode = 'signin' | 'signup';

interface AuthContextValue {
  ready: boolean;
  firebaseReady: boolean;
  isFirebaseConfigured: boolean;
  fbUser: FirebaseUser | null;
  isAuthenticated: boolean;
  isGuest: boolean;
  profile: UserProfile;
  settings: UserSettings;
  progress: Record<string, LessonProgress>;
  srsCards: Record<string, SrsCard>;
  dailyLogs: Record<string, DailyLog>;
  toneStats: ToneStats;
  todayKey: string;
  syncError: string | null;
  clearSyncError: () => void;

  authModalOpen: boolean;
  authModalMode: AuthMode;
  openAuthModal: (mode?: AuthMode) => void;
  closeAuthModal: () => void;

  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (name: string, email: string, password: string) => Promise<void>;
  signOutUser: () => Promise<void>;

  updateSettings: (patch: Partial<UserSettings>) => Promise<void>;
  canAccessLesson: (lessonId: string) => boolean;
  completeLesson: (lessonId: string, correctCount: number, scoredCount: number) => Promise<LessonCompletionResult>;
  reviewCard: (cardId: string, rating: SrsRating) => Promise<{ card: SrsCard; xpEarned: number; streak: number }>;
  recordToneAnswer: (correct: boolean) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function errorCode(error: unknown): string {
  return typeof error === 'object' && error !== null && 'code' in error ? String((error as { code?: unknown }).code) : '';
}

function friendlyAuthError(error: unknown): Error {
  const code = errorCode(error);
  switch (code) {
    case 'auth/invalid-email':
      return new Error('Enter a valid email address.');
    case 'auth/missing-password':
      return new Error('Enter your password.');
    case 'auth/weak-password':
      return new Error('Use a password with at least 6 characters.');
    case 'auth/email-already-in-use':
      return new Error('That email already has an account. Sign in instead.');
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return new Error('Email or password is not correct.');
    case 'auth/too-many-requests':
      return new Error('Too many tries. Wait a minute and try again.');
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return new Error('Sign-in was closed before it finished. Try again.');
    case 'auth/operation-not-allowed':
      return new Error('This sign-in method is not enabled in Firebase Authentication yet.');
    case 'auth/unauthorized-domain':
      return new Error('This domain is not allowed in Firebase Authentication yet.');
    case 'auth/network-request-failed':
      return new Error('Network error. Check your connection and try again.');
    case 'auth/account-exists-with-different-credential':
      return new Error('That email is linked to a different sign-in method.');
    default:
      if (error instanceof Error && error.message) return error;
      return new Error('Sign-in failed. Try again.');
  }
}

function syncErrorMessage(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = String((error as { code?: unknown }).code);
    if (code === 'permission-denied') {
      return 'Firestore refused the request. Publish the included firestore.rules to your Firebase project.';
    }
    if (code === 'unavailable') {
      return 'Firestore is offline. Your changes will sync when the connection returns.';
    }
  }
  if (error instanceof Error && error.message) return error.message;
  return 'Cloud sync failed. Your data on this device is safe.';
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [fbUser, setFbUser] = useState<FirebaseUser | null>(null);
  const [authResolved, setAuthResolved] = useState(false);
  const [authTick, setAuthTick] = useState(0);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [data, setData] = useState<GuestState>(() => createEmptyGuestState());
  const [todayKey, setTodayKey] = useState('');
  const [syncError, setSyncError] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<AuthMode>('signin');

  const dataRef = useRef(data);
  dataRef.current = data;
  const generationRef = useRef(0);
  const unsubscribeRef = useRef<(() => void) | null>(null);

  const applyLocalData = useCallback((next: GuestState) => {
    dataRef.current = next;
    setData(next);
  }, []);

  // Keep the calendar day fresh across midnight while the app stays open.
  useEffect(() => {
    const update = () => setTodayKey(toDateKey());
    update();
    const timer = window.setInterval(update, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  // Firebase Auth listener + redirect result handling (needed for Safari popup fallback).
  useEffect(() => {
    if (!firebaseAuth) {
      setAuthResolved(true);
      return;
    }
    let cancelled = false;
    getRedirectResult(firebaseAuth).catch((error: unknown) => {
      if (cancelled) return;
      const code = errorCode(error);
      if (code && code !== 'auth/no-auth-event') {
        setSyncError(friendlyAuthError(error).message);
      }
    });
    const unsubscribe = onAuthStateChanged(
      firebaseAuth,
      (user) => {
        if (cancelled) return;
        setFbUser(user);
        setAuthResolved(true);
      },
      (error) => {
        if (cancelled) return;
        setSyncError(friendlyAuthError(error).message);
        setFbUser(null);
        setAuthResolved(true);
      },
    );
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  // Load guest data, or merge guest data into Firestore and attach live listeners.
  useEffect(() => {
    if (!authResolved) return;
    const generation = generationRef.current + 1;
    generationRef.current = generation;
    unsubscribeRef.current?.();
    unsubscribeRef.current = null;
    setTodayKey(toDateKey());

    if (!fbUser) {
      const guest = loadGuestState();
      applyLocalData(guest);
      setIsAuthenticated(false);
      setReady(true);
      return;
    }

    let cancelled = false;
    let currentUnsubscribe: (() => void) | null = null;
    setReady(false);
    const user = fbUser;

    void (async () => {
      try {
        const guest = loadGuestState();
        await ensureAndMergeUser(user, guest);
        clearGuestState();
        const snapshot = await fetchUserData(user.uid);
        if (cancelled || generation !== generationRef.current) return;
        applyLocalData(snapshot);
        currentUnsubscribe = subscribeUserData(user.uid, {
          onProfile: (profile) => setData((previous) => ({ ...previous, profile })),
          onProgress: (progress) => setData((previous) => ({ ...previous, progress })),
          onSrsCards: (srsCards) => setData((previous) => ({ ...previous, srsCards })),
          onDailyLogs: (dailyLogs) => setData((previous) => ({ ...previous, dailyLogs })),
          onToneStats: (toneStats) => setData((previous) => ({ ...previous, toneStats })),
          onError: (error) => setSyncError(syncErrorMessage(error)),
        });
        unsubscribeRef.current = currentUnsubscribe;
        setIsAuthenticated(true);
        setReady(true);
      } catch (error) {
        if (cancelled || generation !== generationRef.current) return;
        console.error('Huang: account sync failed.', error);
        setSyncError(syncErrorMessage(error));
        applyLocalData({
          ...createEmptyGuestState(),
          profile: createDefaultProfile({
            displayName: user.displayName || user.email?.split('@')[0] || 'Learner',
            email: user.email ?? null,
            photoURL: user.photoURL ?? null,
            createdAt: Date.now(),
          }),
        });
        setIsAuthenticated(true);
        setReady(true);
      }
    })();

    return () => {
      cancelled = true;
      currentUnsubscribe?.();
      if (unsubscribeRef.current === currentUnsubscribe) unsubscribeRef.current = null;
    };
  }, [authResolved, fbUser, authTick, applyLocalData]);

  // Persist guest progress on this device only while in guest mode.
  useEffect(() => {
    if (!ready || isAuthenticated) return;
    saveGuestState(data);
  }, [data, ready, isAuthenticated]);

  // Mute or unmute synthesized UI sounds with the saved setting.
  useEffect(() => {
    setSoundEffectsEnabled(data.profile.settings.soundEffects);
  }, [data.profile.settings.soundEffects]);

  const openAuthModal = useCallback((mode: AuthMode = 'signin') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => setAuthModalOpen(false), []);
  const clearSyncError = useCallback(() => setSyncError(null), []);

  const signInWithGoogle = useCallback(async () => {
    if (!firebaseAuth) {
      throw new Error('Sign-in is not available in this build. Firebase configuration is missing.');
    }
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      await signInWithPopup(firebaseAuth, provider);
    } catch (error) {
      const code = errorCode(error);
      if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
        await signInWithRedirect(firebaseAuth, provider);
        return;
      }
      throw friendlyAuthError(error);
    }
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    if (!firebaseAuth) {
      throw new Error('Sign-in is not available in this build. Firebase configuration is missing.');
    }
    try {
      await signInWithEmailAndPassword(firebaseAuth, email.trim(), password);
    } catch (error) {
      throw friendlyAuthError(error);
    }
  }, []);

  const signUpWithEmail = useCallback(async (name: string, email: string, password: string) => {
    if (!firebaseAuth) {
      throw new Error('Sign-in is not available in this build. Firebase configuration is missing.');
    }
    if (!name.trim()) throw new Error('Enter your name.');
    if (password.length < 6) throw new Error('Use a password with at least 6 characters.');
    try {
      const credential = await createUserWithEmailAndPassword(firebaseAuth, email.trim(), password);
      await updateProfile(credential.user, { displayName: name.trim() });
      // Re-run account setup so the new display name reaches the Firestore profile.
      setFbUser(firebaseAuth.currentUser);
      setAuthTick((tick) => tick + 1);
    } catch (error) {
      throw friendlyAuthError(error);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    if (!firebaseAuth) return;
    await signOut(firebaseAuth);
    setSyncError(null);
  }, []);

  const updateSettings = useCallback(
    async (patch: Partial<UserSettings>) => {
      const current = dataRef.current;
      const nextSettings = sanitizeSettings({ ...current.profile.settings, ...patch });
      const nextProfile: UserProfile = {
        ...current.profile,
        settings: nextSettings,
        createdAt: current.profile.createdAt > 0 ? current.profile.createdAt : Date.now(),
      };
      applyLocalData({ ...current, profile: nextProfile });

      if (!isAuthenticated || !fbUser) return;
      try {
        await saveSettings(fbUser.uid, nextSettings);
      } catch (error) {
        setSyncError(syncErrorMessage(error));
      }
    },
    [applyLocalData, fbUser, isAuthenticated],
  );

  const canAccessLesson = useCallback(
    (lessonId: string): boolean => {
      const lesson = getLessonById(lessonId);
      if (!lesson) return false;
      if (isAuthenticated) return true;
      return isLessonOpenToGuests(lesson);
    },
    [isAuthenticated],
  );

  const completeLesson = useCallback(
    async (lessonId: string, correctCount: number, scoredCount: number): Promise<LessonCompletionResult> => {
      const lesson = getLessonById(lessonId);
      if (!lesson) throw new Error('That lesson does not exist.');
      if (!isAuthenticated && !isLessonOpenToGuests(lesson)) {
        throw new Error('Sign in to unlock this lesson.');
      }

      const safeScored = Math.max(1, scoredCount);
      const safeCorrect = Math.max(0, Math.min(correctCount, safeScored));
      const accuracy = Math.round((safeCorrect / safeScored) * 100);
      const now = Date.now();
      const vocabSeeds = lesson.vocab.map((word) => createSrsCard(word, now));
      const input = {
        lessonId,
        moduleId: lesson.moduleId,
        accuracy,
        correctCount: safeCorrect,
        scoredCount: safeScored,
        vocabSeeds,
      };

      if (isAuthenticated && fbUser) {
        return saveCompleteLesson(fbUser.uid, fbUser, input);
      }

      const current = dataRef.current;
      const prepared = {
        profile: {
          ...current.profile,
          createdAt: current.profile.createdAt > 0 ? current.profile.createdAt : now,
        },
        progress: current.progress,
        srsCards: current.srsCards,
        dailyLogs: current.dailyLogs,
      };
      const update = applyGuestLessonCompletion(prepared, input, now);
      applyLocalData({
        ...current,
        profile: update.profile,
        progress: update.progress,
        srsCards: update.srsCards,
        dailyLogs: update.dailyLogs,
      });
      return update.result;
    },
    [applyLocalData, fbUser, isAuthenticated],
  );

  const reviewCard = useCallback(
    async (cardId: string, rating: SrsRating) => {
      if (isAuthenticated && fbUser) {
        return saveReview(fbUser.uid, fbUser, cardId, rating);
      }
      const current = dataRef.current;
      const now = Date.now();
      const update = applyGuestReview(
        {
          profile: {
            ...current.profile,
            createdAt: current.profile.createdAt > 0 ? current.profile.createdAt : now,
          },
          srsCards: current.srsCards,
          dailyLogs: current.dailyLogs,
        },
        cardId,
        rating,
        now,
      );
      applyLocalData({
        ...current,
        profile: update.profile,
        srsCards: update.srsCards,
        dailyLogs: update.dailyLogs,
      });
      return { card: update.card, xpEarned: update.xpEarned, streak: update.streak };
    },
    [applyLocalData, fbUser, isAuthenticated],
  );

  const recordToneAnswer = useCallback(
    (correct: boolean) => {
      const now = Date.now();
      if (isAuthenticated && fbUser) {
        setData((previous) => ({ ...previous, toneStats: addToneAnswer(previous.toneStats, correct) }));
        void saveToneAnswer(fbUser.uid, correct).catch((error: unknown) => {
          setSyncError(syncErrorMessage(error));
        });
        return;
      }
      const current = dataRef.current;
      applyLocalData({
        ...current,
        profile: {
          ...current.profile,
          createdAt: current.profile.createdAt > 0 ? current.profile.createdAt : now,
        },
        toneStats: addToneAnswer(current.toneStats, correct),
      });
    },
    [applyLocalData, fbUser, isAuthenticated],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      ready,
      firebaseReady: Boolean(firebaseAuth),
      isFirebaseConfigured,
      fbUser,
      isAuthenticated,
      isGuest: !isAuthenticated,
      profile: data.profile,
      settings: data.profile.settings,
      progress: data.progress,
      srsCards: data.srsCards,
      dailyLogs: data.dailyLogs,
      toneStats: data.toneStats,
      todayKey,
      syncError,
      clearSyncError,
      authModalOpen,
      authModalMode,
      openAuthModal,
      closeAuthModal,
      signInWithGoogle,
      signInWithEmail,
      signUpWithEmail,
      signOutUser,
      updateSettings,
      canAccessLesson,
      completeLesson,
      reviewCard,
      recordToneAnswer,
    }),
    [
      ready,
      fbUser,
      isAuthenticated,
      data,
      todayKey,
      syncError,
      clearSyncError,
      authModalOpen,
      authModalMode,
      openAuthModal,
      closeAuthModal,
      signInWithGoogle,
      signInWithEmail,
      signUpWithEmail,
      signOutUser,
      updateSettings,
      canAccessLesson,
      completeLesson,
      reviewCard,
      recordToneAnswer,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}
