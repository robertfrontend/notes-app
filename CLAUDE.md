# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — Start dev server
- `npm run build` — Production build
- `npm run lint` — ESLint
- `npm start` — Start production server

## Architecture

Next.js 16 App Router (React 19, TypeScript) with Firebase Auth + Firestore. All UI text is in Spanish.

### Auth Flow
`AuthProvider` (context) wraps the app in `layout.tsx`. It listens to `onAuthStateChanged` and exposes `user`, `loading`, and sign-in/sign-out methods (Google, GitHub, email/password). `AuthGuard` component wraps protected pages and redirects to `/login` if unauthenticated.

### Data Layer
Custom hooks (`use-notes.ts`, `use-tasks.ts`) use Firestore `onSnapshot` for real-time sync. Data is stored per user: `users/{uid}/notes` and `users/{uid}/tasks`. All CRUD operations are async Firestore calls. `use-notifications.ts` polls every 30s and triggers browser notifications for scheduled tasks.

### Firebase Initialization
Firebase is lazily initialized via getter functions (`getFirebaseAuth()`, `getFirebaseDb()`) in `src/lib/firebase.ts` to avoid SSR/static-generation errors during `next build`.

### UI
shadcn/ui (New York style) with Tailwind CSS v4. Components in `src/components/ui/`. Forms use Dialog modals. Path alias: `@/*` → `./src/*`. Design tokens use OKLch color space with light/dark mode via CSS variables.

### Firestore Rules
Each user can only read/write their own data under `users/{userId}/`.

## Environment

Firebase config via `.env.local` (see `.env.local.example` for required `NEXT_PUBLIC_FIREBASE_*` variables).
