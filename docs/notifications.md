# Push notifications (Phase 8) — 🧑‍💻 HUMAN STEPS

Stage-change and admin-action pushes are sent by the Cloud Functions in
`functions/` (deployed in Phase 4 step 5). They read each user's `fcmTokens`
and `preferredLang` from `users/{uid}` and send bilingual messages.

## How it works (no manual tapping required)

- **`stageNotifier`** runs every 15 min (Europe/Madrid). For each active repair
  it recomputes the current stage from the stored `schedule` (same logic as the
  app, mirrored in `functions/src/helpers.ts`). If the repair crossed into a new
  stage since `lastNotifiedStage`, it pushes the customer and updates the doc.
  This is what turns the simulated timeline into real notifications.
- **`onRepairUpdate`** fires on admin actions (hold / price / manual override).
- **`onBookingCreate`** notifies all admins of a new booking.

## Client token registration (app side — paste after the dev build exists)

Request permission, store the FCM token on the user doc, and handle refresh:

```ts
// src/lib/firebase/push.ts
import messaging from '@react-native-firebase/messaging';
import firestore from '@react-native-firebase/firestore';

export async function registerPushToken(uid: string) {
  const authStatus = await messaging().requestPermission();
  const granted =
    authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
    authStatus === messaging.AuthorizationStatus.PROVISIONAL;
  if (!granted) return;

  const token = await messaging().getToken();
  const ref = firestore().collection('users').doc(uid);
  await ref.update({ fcmTokens: firestore.FieldValue.arrayUnion(token) });

  messaging().onTokenRefresh(async (next) => {
    await ref.update({ fcmTokens: firestore.FieldValue.arrayUnion(next) });
  });
}
```

Call `registerPushToken(user.uid)` once after sign-in. Stale tokens are pruned
server-side automatically by the functions.

## iOS APNs key — 🧑‍💻 HUMAN STEP

iOS push requires an APNs Auth Key uploaded to Firebase:

1. <https://developer.apple.com/account> → **Certificates, Identifiers &
   Profiles → Keys → +** → enable **Apple Push Notifications service (APNs)** →
   Continue → Register. Download the `.p8` (you can only download it once).
   Note the **Key ID** and your **Team ID** (top-right of the developer portal).
2. Firebase console → Project settings → **Cloud Messaging** → **Apple app
   configuration** → **APNs Authentication Key** → Upload. Enter the `.p8`, Key
   ID, and Team ID.
3. Ensure the iOS app has the **Push Notifications** capability (EAS adds this
   when the entitlement is present; `@react-native-firebase/messaging` handles
   registration).

Android needs no extra key — FCM works once `google-services.json` is in place.

## Test

Advance a repair as admin (or wait for `stageNotifier`) and confirm the push
arrives on a **physical device** in both languages (toggle `preferredLang`).
