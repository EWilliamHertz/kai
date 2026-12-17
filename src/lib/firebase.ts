import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? '',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? '',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? '',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ?? '',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? '',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? '',
};

const REQUIRED_KEYS: (keyof typeof firebaseConfig)[] = [
  'apiKey',
  'authDomain',
  'projectId',
  'storageBucket',
  'messagingSenderId',
  'appId',
];

/** True only when all six Firebase web config values are present at build time. */
export const isFirebaseConfigured = REQUIRED_KEYS.every((key) => firebaseConfig[key].trim().length > 0);

let app: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let firestoreInstance: Firestore | null = null;

if (isFirebaseConfigured) {
  try {
    app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
    authInstance = getAuth(app);
    firestoreInstance = getFirestore(app);
  } catch (error) {
    console.error('Huang: Firebase failed to initialize. Auth and sync are off.', error);
    app = null;
    authInstance = null;
    firestoreInstance = null;
  }
}

export const firebaseApp = app;
export const firebaseAuth = authInstance;
export const firestoreDb = firestoreInstance;

export function requireFirebaseAuth(): Auth {
  if (!firebaseAuth) {
    throw new Error(
      'Firebase is not configured in this build. Add the six NEXT_PUBLIC_FIREBASE_* values and rebuild.',
    );
  }
  return firebaseAuth;
}

export function requireFirestore(): Firestore {
  if (!firestoreDb) {
    throw new Error(
      'Firebase is not configured in this build. Add the six NEXT_PUBLIC_FIREBASE_* values and rebuild.',
    );
  }
  return firestoreDb;
}
