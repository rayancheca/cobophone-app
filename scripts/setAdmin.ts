/**
 * One-time admin bootstrapper: grants the `admin: true` custom claim to a user
 * so the app routes them into the admin shell.
 *
 * Setup (HUMAN STEP — see docs/firebase-setup.md):
 *   1. Firebase console → Project settings → Service accounts → Generate new
 *      private key. Save it OUTSIDE git (it is gitignored) as ./serviceAccountKey.json.
 *   2. From the repo root:
 *        cd scripts && npm init -y && npm i firebase-admin tsx
 *        GOOGLE_APPLICATION_CREDENTIALS=../serviceAccountKey.json \
 *          npx tsx setAdmin.ts dad@example.com
 *   3. The user must sign out / back in for the new claim to take effect.
 *
 * Usage: tsx setAdmin.ts <email> [--revoke]
 */
import { readFileSync } from 'node:fs';
import { initializeApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

async function main() {
  const email = process.argv[2];
  const revoke = process.argv.includes('--revoke');
  if (!email) {
    console.error('Usage: tsx setAdmin.ts <email> [--revoke]');
    process.exit(1);
  }

  const keyPath = process.env.GOOGLE_APPLICATION_CREDENTIALS ?? './serviceAccountKey.json';
  const serviceAccount = JSON.parse(readFileSync(keyPath, 'utf8'));
  initializeApp({ credential: cert(serviceAccount) });

  const auth = getAuth();
  const user = await auth.getUserByEmail(email);
  await auth.setCustomUserClaims(user.uid, { admin: !revoke });
  console.log(`${revoke ? 'Revoked' : 'Granted'} admin for ${email} (uid: ${user.uid}).`);
  console.log('The user must sign out and back in for the claim to refresh.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
