# Firebase setup (Phase 4) — 🧑‍💻 HUMAN STEPS

The app ships today on a `__DEV__` auth stub + local mock data so the full UX is
demoable without a backend. To wire the real backend, complete the steps below.
Everything app-side that needs `@react-native-firebase` requires a **development
build** (not Expo Go).

## 1. Create the Firebase project (console)

1. Go to <https://console.firebase.google.com> → **Add project** → name it
   `cobophone-app` → continue (Analytics optional).
2. **Build → Authentication → Get started**. Enable providers:
   - **Email/Password**
   - **Google**
   - **Apple** (required by Apple if you offer Google sign-in on iOS)
3. **Build → Firestore Database → Create database → Production mode**, region
   `europe-west` (eur3 / europe-west1).
4. **Build → Storage → Get started** (production mode).
5. **Run → Messaging** is enabled by default (Cloud Messaging).
6. **Upgrade to Blaze** (Pay-as-you-go): gear → Usage and billing → Modify plan
   → Blaze. Required for Cloud Functions + sending FCM. Cost ≈ €0 at this volume,
   but a card is required.

## 2. Register the apps

In Project settings → **Your apps**:

- **iOS app**: bundle ID `es.cobophone.app`. Download `GoogleService-Info.plist`
  and place it at the repo root as `./GoogleService-Info.plist`.
- **Android app**: package `es.cobophone.app`. Download `google-services.json`
  and place it at the repo root as `./google-services.json`.

> These files are gitignored by default (see `.gitignore`). They contain project
> identifiers (not true secrets); you may commit them if you prefer, but the EAS
> build can also read them from the repo root locally.

## 3. Install the app-side packages + config plugin

```bash
npx expo install @react-native-firebase/app @react-native-firebase/auth \
  @react-native-firebase/firestore @react-native-firebase/storage \
  @react-native-firebase/messaging @react-native-firebase/functions \
  @react-native-google-signin/google-signin expo-apple-authentication expo-build-properties
```

Add to `app.json` → `expo.plugins`:

```jsonc
"@react-native-firebase/app",
"@react-native-firebase/auth",
["expo-build-properties", { "ios": { "useFrameworks": "static" } }],
"expo-apple-authentication"
```

And point Expo at the native config files in `app.json`:

```jsonc
"ios":     { "googleServicesFile": "./GoogleService-Info.plist", "bundleIdentifier": "es.cobophone.app" },
"android": { "googleServicesFile": "./google-services.json",     "package": "es.cobophone.app" }
```

Then build a dev client: `eas build --profile development --platform ios` (and/or
android). Install it on the device/simulator and run `npx expo start --dev-client`.

## 4. Replace the auth stub with real Firebase Auth

Create `src/lib/firebase/auth.ts` (template below) and swap `useAuthStore`'s
`hydrate` to subscribe to `onAuthStateChanged`, mapping the Firebase user +
custom claim to the app `AppUser`. On first sign-in, create `users/{uid}` with
`role: "customer"`.

```ts
// src/lib/firebase/auth.ts  (paste after installing the packages above)
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import type { AppUser } from '@/types';

export function subscribeAuth(onUser: (user: AppUser | null) => void) {
  return auth().onAuthStateChanged(async (fbUser) => {
    if (!fbUser) return onUser(null);
    const token = await fbUser.getIdTokenResult();
    const ref = firestore().collection('users').doc(fbUser.uid);
    const snap = await ref.get();
    if (!snap.exists) {
      await ref.set({
        role: 'customer',
        displayName: fbUser.displayName ?? '',
        email: fbUser.email ?? '',
        preferredLang: 'es',
        fcmTokens: [],
        createdAt: firestore.FieldValue.serverTimestamp(),
      });
    }
    const data = snap.data() ?? {};
    onUser({
      uid: fbUser.uid,
      role: token.claims.admin ? 'admin' : (data.role ?? 'customer'),
      displayName: fbUser.displayName ?? data.displayName ?? '',
      email: fbUser.email ?? '',
      phone: data.phone,
      preferredLang: data.preferredLang ?? 'es',
      createdAt: data.createdAt?.toDate?.().toISOString?.() ?? new Date().toISOString(),
    });
  });
}

export const signInEmail = (e: string, p: string) => auth().signInWithEmailAndPassword(e, p);
export const registerEmail = (e: string, p: string) => auth().createUserWithEmailAndPassword(e, p);
export const sendReset = (e: string) => auth().sendPasswordResetEmail(e);
export const signOutFirebase = () => auth().signOut();
```

Then in `src/store/authStore.ts`, replace the dev `hydrate` body with a call to
`subscribeAuth(...)` that sets `{ status, user }`, and route the login/register
screens to `signInEmail`/`registerEmail` instead of `devSignInAs`. Swap the
`dataStore` mock seeds for Firestore reads (`repairs`/`bookings` queries) — the
store API (selectors + actions) stays the same; only the source changes.

## 5. Deploy security rules, indexes and functions

```bash
npm i -g firebase-tools   # or: npx firebase-tools
firebase login
firebase use --add        # pick the cobophone-app project
firebase deploy --only firestore:rules,firestore:indexes,storage
cd functions && npm install && npm run deploy
```

Rules live in `firestore.rules` / `storage.rules`; indexes in
`firestore.indexes.json`; functions in `functions/`.

## 6. Make an admin

See `scripts/setAdmin.ts` header. Run it once for your dad's account and your
own. The account then lands in the admin shell on next sign-in.

## 7. Push notifications (iOS APNs)

See `docs/notifications.md`.
