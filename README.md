# CoboPhone 📱⚡

> A bilingual (ES/EN) customer + admin mobile app for **CoboPhone**, an electronics
> repair shop in Cobo Calleja (Fuenlabrada, Madrid). One Expo codebase, two roles,
> a live business-hours-aware repair tracker, and a "Workshop Neon" design system.

The soul of the app is the **repair tracker**: a little van drives stage-to-stage
along a dotted route while a live countdown ticks down — and the whole timeline is
computed from a precise, timezone-correct, opening-hours-aware schedule (the shop is
closed Saturdays, so a phone dropped off at 18:50 finishes the next open morning, not
at 19:20).

![Repair tracker](docs/screenshots/04-repair-tracker.png)

<sub>Tech: Expo SDK 56 · React Native 0.85 · React 19 · TypeScript 6 (strict) · Expo
Router · Reanimated 4 · Zustand · i18next · react-native-svg · Firebase (RN Firebase) ·
EAS Build</sub>

---

## What it is

CoboPhone customers can browse repairs and prices for phones, tablets, watches, laptops,
consoles, controllers, TVs and e‑scooters; book a drop‑off; and then **watch the repair
move through the workshop in real time** with push notifications at each stage. The shop
owner gets an admin shell to run the queue: confirm bookings, advance/hold repairs, set
prices, add notes, and manage shop status — all from the same app, gated by role.

The repair timeline is **simulated but realistic**: the owner can't tap through thousands
of orders, so each repair advances automatically on a schedule derived from its type and
the shop's real opening hours, with an optional per‑repair admin override when reality
differs from the estimate.

---

## Live workflow screenshots

Captured from the running app (react-native-web build, Spanish locale, dark theme) with
the mock dataset, via `scripts/capture-screenshots.mjs`.

| # | Step | |
|---|------|--|
| 1 | **Welcome** — first launch, unauthenticated | ![](docs/screenshots/01-welcome.png) |
| 2 | **Customer home** — greeting, primary CTA, live mini‑tracker, quick services, open‑now status, hours, contact | ![](docs/screenshots/02-customer-home.png) |
| 3 | **My repairs** — active vs. history, status chips, live progress bars | ![](docs/screenshots/03-my-repairs.png) |
| 4 | **Repair tracker** — the signature animated van route + live countdown + ETA/price + on‑hold messaging | ![](docs/screenshots/04-repair-tracker.png) |
| 5 | **Services** — browse device → brand → model → repair with price estimates | ![](docs/screenshots/05-services.png) |
| 6 | **Home (light theme)** — the same screen in the premium light mirror | ![](docs/screenshots/08-home-light.png) |
| 7 | **Admin dashboard** — live stats + repairs‑by‑stage chart + ready‑for‑pickup list | ![](docs/screenshots/09-admin-dashboard.png) |
| 8 | **Admin queue** — searchable / stage‑filterable repair queue | ![](docs/screenshots/10-admin-queue.png) |
| 9 | **Admin repair detail** — workshop controls: advance, hold + reason, edit price, notes, mark picked up | ![](docs/screenshots/11-admin-repair-controls.png) |
| 10 | **Admin bookings** — confirm / cancel / convert drop‑off requests | ![](docs/screenshots/12-admin-bookings.png) |

> Regenerate (and add the service‑detail + booking flow shots) with:
> `npx expo start --web --port 8082` then `node scripts/capture-screenshots.mjs`.

---

## Features

**Customer**
- Browse repairs + price ranges (or "Diagnosis required") for 8 device types
- Multi‑step booking flow with a success animation
- Live repair tracking — animated van route, current stage, countdown, estimated pickup
- Push notifications on every stage change and admin action (Phase 8)
- Profile: theme + language toggles, shop links, sign out

**Admin**
- Dashboard: live counts, repairs‑by‑stage chart, ready‑for‑pickup list
- Searchable / filterable repair queue
- Per‑repair controls: force‑advance, hold + bilingual reason, clear override, edit price, internal notes, mark picked up
- Booking management: confirm / cancel / convert to repair
- Shop status: accept‑bookings toggle + holiday banner (surfaces on customer Home)

**Cross‑cutting**
- Bilingual ES/EN throughout (device‑locale default → Spanish, manual toggle, persisted)
- Light + dark themes ("Workshop Neon" tokens); dark is the hero
- Reduced‑motion aware animations; accessibility labels/roles; AA contrast
- Role‑based navigation with an auth gate

---

## Architecture

```
Expo Router (src/app)
├── (auth)          welcome · login · register · forgot-password
├── (customer)      Stack → (tabs) home · services · repairs · profile
│                          + service-detail · book · repair/[id]
└── (admin)         Stack → (tabs) dashboard · repairs · bookings · settings
                           + repair/[id] · booking/[id]

State (Zustand)            Domain engine (pure, tested)
├── authStore  (role)      ├── config/businessHours.ts   ← Madrid tz + DST, open/close
├── dataStore  (repairs,   ├── config/repairEstimates.ts ← per-type stage durations
│               bookings)  ├── lib/repairSchedule.ts     ← computeStageSchedule()
└── shopStore  (status)    └── lib/repairProgress.ts     ← deriveStageProgress()

Data source (swappable)            Theme / i18n
└── lib/catalog.ts                 ├── theme/  tokens, ThemeProvider, useTheme
    ├── FallbackCatalog (bundled)   └── i18n/   en.json · es.json · useT
    └── WooCommerceCatalog (flag)
```

**Data flow.** A booking creates a `Booking` **and** a `Repair` (same‑day drop‑off model).
`computeStageSchedule(startTime, repairType)` produces business‑hours‑aware windows for each
stage. The UI derives the *current* stage live every second from that schedule via
`useRepairProgress` — no server polling for display. Cloud Functions independently scan
repairs every 15 minutes and send push notifications when a repair crosses into a new stage.

### Repair pipeline

```
received → diagnosing → [awaiting_parts] → repairing → quality_check → ready_for_pickup → completed
                         (conditional)                                                     (admin: picked up)
```

Displayed stage = the latest scheduled stage in progress at `now`, **unless** an admin
override or hold is set (the override wins and the UI shows the admin's note).

### Firestore data model

```
users/{uid}        role, displayName, email, phone, preferredLang, fcmTokens[], createdAt
repairs/{id}       customerUid, deviceType, brand, model, repairType, issueDescription,
                   priceEstimate{amount, currency, isDiagnosisRequired}, status,
                   schedule[{stage, estimatedStart, estimatedEnd}], startTime,
                   adminStageOverride, onHold, holdReason{es,en}, bookingId,
                   lastNotifiedStage, notes[]
bookings/{id}      customerUid, deviceType, brand, model, repairType, preferredDate,
                   preferredTimeSlot, contactPhone, status, createdAt
```

Security rules (`firestore.rules`): a customer reads/writes only their own user doc, reads
their own repairs, and creates/reads their own bookings; repair *state* is admin‑only;
admins (custom claim `admin:true`) have full access.

---

## Technical deep‑dive

**The hardest decision was making the timeline provably correct without a server.** The
shop can't manually tap thousands of orders, so the customer must always see a believable,
moving timeline. Two non‑obvious choices made this robust:

1. **Business‑hours math with no `Intl` dependency.** `addBusinessMinutes` spreads a stage's
   duration across real opening hours (Mon–Fri & Sun 10:00–19:00, **Saturday closed**),
   skipping closed periods and weekends. Europe/Madrid DST is computed with a deterministic
   "last Sunday of March/October" rule rather than `Intl.DateTimeFormat` with a timeZone —
   because Hermes' `Intl` support is inconsistent across builds, and the shop's hours never
   overlap the 02:00/03:00 DST switch, so wall‑clock ↔ instant conversion is unambiguous.
   The result behaves **identically in Node tests and on‑device**. This is the one piece of
   logic with full unit coverage (`src/__tests__/`, 35 tests): drop‑off near closing,
   Friday‑evening rollover skipping Saturday, and multi‑day water‑damage repairs.

2. **Client‑derived display, server‑sent notifications.** The current stage is derived on the
   client from the stored `schedule` every tick — no cron is needed just to *show* progress.
   A scheduled Cloud Function mirrors the same derivation server‑side and pushes a
   notification only when a repair *crosses* into a new stage (tracked via `lastNotifiedStage`),
   turning the simulated timeline into real, language‑aware notifications.

The alternative — a server cron writing `status` every few minutes and the client just
reading it — was rejected: it couples display latency to cron frequency, burns writes, and
makes the timeline feel laggy. Deriving on the client keeps the van moving smoothly while the
function handles the once‑per‑transition push.

A secondary decision: the catalog is behind a **repository interface** (`CatalogRepository`)
with a bundled `FallbackCatalog` and a `WooCommerceCatalog` adapter selected by one flag, with
automatic fallback on any network error — so the app always renders prices, online or off.

---

## Getting started

### Prerequisites
- Node 20+ (developed on 24), a recent Xcode (iOS sim) and/or Android SDK
- `npm i -g eas-cli` for builds

### Run locally
```bash
npm install
npx expo start          # press i (iOS sim), a (Android), or w (web)
```
The app boots on a dev auth stub with seeded mock data. On the **Welcome** screen,
long‑press the wordmark (DEV builds only) to enter the customer or admin shell without auth.

### Quality gates
```bash
npm run typecheck       # tsc --noEmit (strict)
npm test                # jest — 35 unit tests (the schedule engine)
npm run scan:i18n       # guard against hardcoded UI strings
```

### Environment (`.env`, gitignored — see `.env.example`)
```bash
EXPO_PUBLIC_USE_WOOCOMMERCE=false        # flip to true once you add WC keys
EXPO_PUBLIC_WC_BASE_URL=https://tienda.cobophone.es
EXPO_PUBLIC_WC_CONSUMER_KEY=
EXPO_PUBLIC_WC_CONSUMER_SECRET=
```

### Firebase (backend) — see `docs/firebase-setup.md`
Deployable artifacts are included: `firestore.rules`, `storage.rules`,
`firestore.indexes.json`, `firebase.json`, Cloud Functions in `functions/`, and the
admin‑claim script `scripts/setAdmin.ts`. The app‑side `@react-native-firebase` wiring is
the final step (needs a dev build + the `GoogleService‑Info.plist` / `google-services.json`
config files) and is documented with ready‑to‑paste snippets.

### Build & distribute (EAS)
```bash
eas build --platform ios --profile production   # → eas submit → TestFlight (your iPhone)
eas build --platform android --profile preview  # → shareable APK link (sideload, no Play Store)
```
`eas.json` defines `development` / `preview` (APK) / `production` profiles.

### Make an admin
```bash
cd scripts && npm i firebase-admin tsx
GOOGLE_APPLICATION_CREDENTIALS=../serviceAccountKey.json npx tsx setAdmin.ts you@example.com
```

---

## How the business‑hours simulation works (short)

Each repair type has stage durations in *business minutes* (`repairEstimates.ts`). When a
repair starts, `computeStageSchedule` walks those durations forward through real opening
hours: it consumes time only while the shop is open, jumps to the next opening at close, and
skips Saturdays — all in Europe/Madrid local time. The client renders the van at the position
implied by `now` vs. that schedule; the admin can override any repair when the estimate and
reality diverge.

---

## Roadmap
- Wire `@react-native-firebase` (auth + Firestore reads) on a dev build
- Publish to the App Store + Google Play (beyond TestFlight / sideload APK)
- WooCommerce live catalog (flip the flag once keys exist)
- In‑app payments / deposits
- Photo attachments on repairs (Storage rules already in place)

---

## License & credit
MIT. Built for CoboPhone (cobophone.es). Brand assets © CoboPhone.
