# CLAUDE.md — CoboPhone App (Project Brain)

> Read this file **and** `state.md` at the start of every session before doing anything.

## Project
CoboPhone customer + admin mobile app. One codebase, two roles (customer + admin), role-based navigation. Bilingual ES/EN, light + dark, "Workshop Neon" design system.

## Business (do not invent facts — these are the real ones)
- **CoboPhone** — electronics repair shop in Cobo Calleja, Fuenlabrada, Madrid, Spain.
- Repairs: phones, tablets, smartwatches, laptops, consoles/controllers, TVs, electric scooters.
- Sells screens/parts and budget phones.
- Website: `cobophone.es` · Store (WooCommerce): `tienda.cobophone.es`
- WhatsApp: `https://wa.me/message/Y7WTOGB7WOXGP1`
- Email: `info@cobophone.es`
- Address: C/ Bembibre 5, Local A, Pol. Ind. Cobo Calleja, 28047 Fuenlabrada, Madrid.
- Hours: **Mon–Fri & Sun 10:00–19:00, Sat CLOSED** (Europe/Madrid).
- Instagram / Facebook: `cobophonespain`
- Warranty policy used in copy: 3 months on repairs.

## Stack (as actually installed — SDK 56, newer than the prompt assumed)
- Expo SDK **56** (React Native 0.85, React 19.2) + TypeScript 6 (strict).
- Expo Router (file routes under `src/app/`, alias `@/*` → `src/*`, typed routes ON).
- **Reanimated 4** (prompt said 3; 4 is the modern successor, worklets bundled) + react-native-gesture-handler.
- Lottie via `lottie-react-native` for hero/loading animations.
- Zustand for state. i18next + react-i18next for ES/EN. expo-localization for detection.
- expo-haptics, expo-secure-store (persist theme/lang), expo-image, expo-linking.
- Firebase via `@react-native-firebase/*` (Auth, Firestore, Storage, Messaging, Functions) — needs a **dev build**, not Expo Go.
- EAS Build for distribution (iOS TestFlight + Android APK).

## Architecture decisions (log every non-obvious one, one line + reason)
- **2026-05-30** Routes live in `src/app/` (template default) — keeps all source under `src/`.
- **2026-05-30** Reanimated **4** instead of 3 — it's what SDK 56 ships; API is compatible for our transitions; `react-native-worklets` already present.
- **2026-05-30** Design tokens live in `src/theme/` as the single source of truth; the template's `src/constants/theme.ts` is superseded (re-exports from `src/theme` for any template code still referencing it).
- **2026-05-30** Fonts: working default = **Space Grotesk** (display) + **Manrope** (body) via `@expo-google-fonts/*` (bundled .ttf, reliable, no runtime fetch). The brand-intended **Clash Display** / **Satoshi** load automatically if their `.otf` files are dropped into `assets/fonts/` (see "Fonts" below). Never silently fall back to system as primary.
- **2026-05-30** Auth is **stubbed** behind `__DEV__` until Phase 4 wires real Firebase. A hidden long-press on the Welcome screen opens a dev role switcher (customer/admin).
- **2026-05-30** Theme/lang preference persisted with expo-secure-store.
- **2026-05-30** Catalog source flag `USE_WOOCOMMERCE=false`; hardcoded `FallbackCatalog` ships now, `WooCommerceCatalog` behind the flag + auto-fallback on error.
- **2026-05-30** Repair progress is **derived client-side** from a precomputed `schedule[]` (business-hours-aware) + optional admin override/hold. No server cron needed for display; Cloud Functions only send pushes (Phase 8).
- **2026-05-30** Europe/Madrid DST handled **without Intl** (deterministic last-Sunday rule in `businessHours.ts`) so Node tests and Hermes behave identically.
- **2026-05-30** Continuous animations gate on `useReducedMotion()` (Reanimated) for vestibular safety; final state still shown.
- **2026-05-30** `shopStore` (accepting-bookings + holiday banner) persisted; the banner surfaces on customer Home. Booking creates a Booking **and** a Repair (same-day drop-off model) so the customer sees live tracking immediately; admins can also convert future bookings → repairs.
- **2026-05-30** Firebase is scaffolded as deployable artifacts (`firestore.rules`, `storage.rules`, `firestore.indexes.json`, `firebase.json`, `functions/`, `scripts/setAdmin.ts`) + `docs/firebase-setup.md` / `docs/notifications.md`. App-side `@react-native-firebase` wiring is the final HUMAN STEP (needs a dev build + the GoogleService config files); the app runs on the dev-stub + local store until then.
- **2026-05-30** EAS: `eas.json` profiles — `preview` builds an **APK** (Android sideload), `production` an AAB (iOS TestFlight via `eas submit`). Bundle id / package `es.cobophone.app` in `app.json`.

## Repair pipeline (core domain)
Ordered stages: `received → diagnosing → awaiting_parts (conditional) → repairing → quality_check → ready_for_pickup → completed`.
- Durations derived per **repair type** in `src/config/repairEstimates.ts`.
- `computeStageSchedule(startTime, repairType)` is a **pure, unit-tested** function honoring shop hours + Saturday closure + Europe/Madrid tz.
- Displayed stage = latest stage whose `estimatedEnd` is in the past, UNLESS `adminStageOverride` or `onHold` is set (override wins, UI shows admin note).

## File structure (keep current)
```
src/
  app/                 # Expo Router routes
    (auth)/            # welcome, login, register, forgot-password
    (customer)/        # tabs: home, services, repairs, profile
    (admin)/           # tabs: dashboard, repairs, bookings, settings
    dev/components.tsx # __DEV__-only component gallery
  theme/               # colors, typography, spacing, radii, shadows, ThemeProvider, useTheme
  i18n/                # index.ts, en.json, es.json, useT
  components/ui/       # Button, Card, Text, Input, Chip, Badge, LoadingState, EmptyState, Sheet, SegmentedControl, ...
  components/repair/   # animated van tracker
  store/               # zustand stores (auth, repairs, bookings, prefs)
  config/              # repairEstimates.ts, dataSource.ts, businessHours.ts
  data/                # fallbackCatalog.ts
  lib/                 # computeStageSchedule, derivation, catalog repo, firebase
  mocks/               # mock catalog + repairs for UI-first build
  types/               # domain types
functions/             # Firebase Cloud Functions (Phase 8)
scripts/setAdmin.ts    # one-time admin custom-claim setter (Phase 4)
```

## Fonts — adding the exact brand fonts later (HUMAN, optional)
Working default uses Space Grotesk + Manrope (already bundled). To use the brand-intended fonts:
1. Obtain `ClashDisplay` and `Satoshi` `.otf` from fontshare.com (free).
2. Drop them in `assets/fonts/`.
3. In `src/theme/typography.ts` set `BRAND_FONTS_PRESENT = true` and ensure the font map names match the files.
No code rewrite needed beyond the flag.

## Open questions / TODOs for Rayan (HUMAN STEPS — see state.md for current blocker)
- [ ] **Phase 4** Create Firebase project `cobophone-app`, enable Auth (Email/Google/Apple), Firestore (prod), Storage, Messaging; upgrade to **Blaze**; register iOS app `es.cobophone.app` + Android `es.cobophone.app`; download `GoogleService-Info.plist` + `google-services.json`.
- [ ] **Phase 4** Run `scripts/setAdmin.ts` once for dad's account + your account (needs service-account key, gitignored).
- [ ] **Phase 5** WooCommerce REST key (Read) → `.env`, flip `USE_WOOCOMMERCE=true`. Non-blocking.
- [ ] **Phase 8** Upload APNs Auth Key (.p8) to Firebase Cloud Messaging.
- [ ] **Phase 9** Confirm Apple Developer membership; trigger `eas build` (iOS TestFlight) + `eas build --profile preview` (Android APK).
- [ ] **Phase 10** Create GitHub repo `cobophone-app`; drop real logo at `assets/images/icon.png`.

## Conventions
- TypeScript strict, no `any` (comment if unavoidable). Immutable updates. Files < 800 lines, functions < 50.
- Every user-facing string goes through i18next (ES + EN). No hardcoded ES/EN in components.
- Every touchable has an accessibility label. Respect dynamic font sizes. AA contrast.
- Never use the word "delve" anywhere.
- Commit after every phase. Keep app runnable after every phase.
