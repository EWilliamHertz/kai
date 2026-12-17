# Huang (黄)

Huang is a Mandarin learning app for English speakers by Hatake IT. It teaches the four tones, Pinyin, guided lessons, and spaced-repetition review. Built with Next.js (static export), React, Tailwind CSS and Firebase.

- Production URL: https://huang.hatake.it
- Firebase Hosting site: `huanghatake` (project ID assumed `huanghatake`; change `.firebaserc` and `firebase.json` if the real Firebase project ID differs)
- GitHub repository: https://github.com/EWilliamHertz/kai (name kept for handoff)

## Local setup

```bash
npm install
cp .env.local.example .env.local   # optional: fill in Firebase web app values
npm run dev
```

Open http://localhost:3000. The app works without Firebase in guest mode. Guest progress is stored in local storage under `huang.guest.v1`.

## Firebase setup

Create a Firebase project and a Web App, then copy the six client values into `.env.local` (and into the build environment if you build in CI):

- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`

These six values are public client identifiers and are baked in at build time. Never commit `.env`, service account keys or tokens.

In the Firebase console:

1. Enable Authentication providers: Google and Email/Password.
2. Add `huang.hatake.it` (and `localhost` for local testing) under Authentication -> Settings -> Authorized domains.
3. Deploy the Firestore rules with `npx firebase-tools deploy --only firestore:rules --project huanghatake`.
4. Connect the custom domain `huang.hatake.it` to Hosting site `huanghatake`.

## Build and deploy

```bash
npx tsc --noEmit
npm run build      # static export to out/
npm run deploy     # next build && firebase deploy --only hosting:huanghatake --project huanghatake
```

Deployment from CI needs a `FIREBASE_TOKEN` secret created with `npx firebase-tools login:ci`. Do not put the token in any file.

## Project layout

- `src/app/` — App Router pages (landing, learn, lesson, tones, pinyin, review, vault, dashboard, 404)
- `src/components/learning/` — lesson card types, tone contour, flashcards, sentence builder, matching, dialogue check
- `src/components/layout/` — app shell, sidebar, mobile nav, auth modal
- `src/context/AuthContext.tsx` — Firebase auth plus guest mode
- `src/data/` — curriculum (6 modules, 21 lessons, 148 cards, 120 words) in `src/data/curriculum/` and Pinyin chart data
- `src/lib/` — SRS scheduler, progress, audio, Firebase and Firestore helpers
- `firestore.rules` — per-user Firestore security rules
