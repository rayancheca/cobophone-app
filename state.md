# RESUME ON "continue" — read this first, then deliver the list below to Rayan.

## STATUS SNAPSHOT (as of 2026-05-30)
- App is fully runnable locally on mock data (dev auth stub + role switcher). tsc clean, 35 tests pass, i18n scan clean, iOS + web bundles verified.
- Published PUBLIC at https://github.com/rayancheca/cobophone-app (main, tagged v1.0.0, README + 10 live screenshots).
- Done: Phases 1,2,3,5,7 + engine(6 logic). Phase 4/8/9 = deployable code + docs only (NOT wired into the app). Phase 10 = README/tests/screenshots done.
- The ONE big gap: app-side `@react-native-firebase` is scaffolded in docs but NOT wired — app still runs on the dev stub + local in-memory store. Needs a dev build.

## WHEN RAYAN SAYS "continue": give him this as a clean, detailed two-part list.

### PART A — WHAT I (CLAUDE) CAN DO WITHOUT HIM (just say go)
1. Capture the 2 missing screenshots (service-detail + booking flow) — web drill was finicky; retry via sim.
2. Polish remaining LOW review items (EmptyState container depth, device-tile press feedback) — optional.
3. Add a LICENSE file (MIT) + repo topics/description tweaks on GitHub.
4. Optionally scrub CLAUDE.md/state.md personal mentions ("Rayan"/"dad") from the public repo if he wants.
5. Add a couple more unit tests (catalog mappers) toward the 80% target.
6. Write the app-side Firebase modules (src/lib/firebase/*) behind a FIREBASE_ENABLED flag so they're ready — but they can't be TESTED until he does Part B (dev build).

### PART B — WHAT I NEED FROM HIM (blocks the "real backend" + real devices)
Ask which he wants to tackle; each is independent.

**B1. Firebase project (unblocks real login + cloud data + notifications)**
- He creates Firebase project "cobophone-app", enables Auth (Email/Google/Apple), Firestore (prod, europe-west), Storage, Messaging; upgrades to Blaze (card required, ~€0 cost).
- Registers iOS app bundle `es.cobophone.app` + Android `es.cobophone.app`; downloads `GoogleService-Info.plist` + `google-services.json` and tells me they're placed at repo root.
- THEN I: install @react-native-firebase packages + config plugin, wire authStore + dataStore to Firebase, build a dev client, deploy rules/indexes/functions. (docs/firebase-setup.md has the click-by-click + my paste-ready snippets.)
- Need from him: confirmation each step is done + the two config files in place.

**B2. Admin account**
- After B1 + first sign-in, he runs scripts/setAdmin.ts for his account + his dad's. Needs the Firebase service-account key (Project settings → Service accounts → Generate key). I'll walk him through the exact commands.

**B3. iOS push (APNs)** — needs B1
- He creates an APNs Auth Key (.p8) at developer.apple.com → Keys, uploads it to Firebase Cloud Messaging with Key ID + Team ID. (docs/notifications.md.) Requires an active Apple Developer Program membership.

**B4. Builds on real devices**
- iOS (his iPhone via TestFlight): confirm Apple Developer membership active; I run `eas build --platform ios --profile production` then `eas submit` (he authenticates with Apple when prompted). Needs `eas login` (his Expo account).
- Android (dad's phone via APK link): I run `eas build --platform android --profile preview` → shareable APK link he sends to his dad. Fully automated once `eas login` is done.
- Need from him: an Expo account + `eas login`, and Apple Developer login for iOS.

**B5. WooCommerce live catalog (optional, non-blocking)**
- WP Admin → WooCommerce → Settings → Advanced → REST API → Add key (Read). Paste into .env, flip EXPO_PUBLIC_USE_WOOCOMMERCE=true. App already falls back to the bundled catalog.

**B6. Real shop phone number** — the "Call" button uses a placeholder (+34600000000). Need the real number for src/config/business.ts.

**B7. Real logo/icon** (optional) — drop a PNG at assets/images/icon.png to replace the generated mark.

## RECOMMENDED ORDER to propose: B1 → (B2, B3) → B4 (TestFlight + APK = "see it on real phones") → B5/B6/B7 polish.
## Quick local preview command for him anytime: `npx expo start` then press i (iOS sim) or scan QR with Expo Go on his phone.
