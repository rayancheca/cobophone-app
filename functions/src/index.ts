import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getMessaging } from 'firebase-admin/messaging';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { onDocumentCreated, onDocumentUpdated } from 'firebase-functions/v2/firestore';
import { logger } from 'firebase-functions';

import {
  deriveCurrentStage,
  holdPush,
  newBookingPush,
  pricePush,
  stagePush,
  type Lang,
  type RepairDoc,
  type Stage,
} from './helpers';

initializeApp();
const db = getFirestore();

const REGION = 'europe-west1';

function langOf(value: unknown): Lang {
  return value === 'en' ? 'en' : 'es';
}

async function sendToUser(uid: string, title: string, body: string, data?: Record<string, string>): Promise<void> {
  const userSnap = await db.collection('users').doc(uid).get();
  const tokens: string[] = userSnap.get('fcmTokens') ?? [];
  if (tokens.length === 0) return;

  const res = await getMessaging().sendEachForMulticast({
    tokens,
    notification: { title, body },
    data: data ?? {},
  });

  // Prune tokens that are no longer valid.
  const stale: string[] = [];
  res.responses.forEach((r, i) => {
    if (!r.success && r.error) {
      const code = r.error.code;
      if (code === 'messaging/registration-token-not-registered' || code === 'messaging/invalid-argument') {
        stale.push(tokens[i]);
      }
    }
  });
  if (stale.length > 0) {
    const kept = tokens.filter((t) => !stale.includes(t));
    await userSnap.ref.update({ fcmTokens: kept });
  }
}

/**
 * Every 15 minutes: recompute each active repair's stage from its schedule and,
 * if it crossed into a new stage since the last notification, push the customer.
 * This turns the simulated timeline into real notifications with no manual taps.
 */
export const stageNotifier = onSchedule(
  { schedule: 'every 15 minutes', timeZone: 'Europe/Madrid', region: REGION },
  async () => {
    const now = new Date();
    const snap = await db.collection('repairs').where('status', '!=', 'completed').get();

    let sent = 0;
    for (const doc of snap.docs) {
      const repair = doc.data() as RepairDoc;
      const current = deriveCurrentStage(repair, now);
      const last = repair.lastNotifiedStage ?? null;
      if (current === last) continue;

      // Don't spam on first sight of 'received'.
      if (!(last === null && current === 'received')) {
        const userSnap = await db.collection('users').doc(repair.customerUid).get();
        const lang = langOf(userSnap.get('preferredLang'));
        const copy = stagePush(current, lang);
        await sendToUser(repair.customerUid, copy.title, copy.body, { repairId: doc.id, stage: current });
        sent += 1;
      }
      await doc.ref.update({ lastNotifiedStage: current, status: current });
    }
    logger.info(`stageNotifier processed ${snap.size} repairs, sent ${sent} pushes`);
  },
);

/** Admin actions (hold / override / price) → notify the customer immediately. */
export const onRepairUpdate = onDocumentUpdated(
  { document: 'repairs/{repairId}', region: REGION },
  async (event) => {
    const before = event.data?.before.data() as RepairDoc | undefined;
    const after = event.data?.after.data() as (RepairDoc & { priceEstimate?: { amount: number | null } }) | undefined;
    if (!before || !after) return;

    const userSnap = await db.collection('users').doc(after.customerUid).get();
    const lang = langOf(userSnap.get('preferredLang'));

    if (!before.onHold && after.onHold) {
      const copy = holdPush(lang);
      await sendToUser(after.customerUid, copy.title, copy.body, { repairId: event.params.repairId });
      return;
    }

    const beforePrice = (before as { priceEstimate?: { amount: number | null } }).priceEstimate?.amount ?? null;
    const afterPrice = after.priceEstimate?.amount ?? null;
    if (beforePrice !== afterPrice && afterPrice != null) {
      const copy = pricePush(lang);
      await sendToUser(after.customerUid, copy.title, copy.body, { repairId: event.params.repairId });
      return;
    }

    // Manual stage override → notify of the new stage.
    if (before.adminStageOverride !== after.adminStageOverride && after.adminStageOverride) {
      const copy = stagePush(after.adminStageOverride as Stage, lang);
      await sendToUser(after.customerUid, copy.title, copy.body, {
        repairId: event.params.repairId,
        stage: after.adminStageOverride as string,
      });
    }
  },
);

/** New booking → notify all admins. */
export const onBookingCreate = onDocumentCreated(
  { document: 'bookings/{bookingId}', region: REGION },
  async (event) => {
    const booking = event.data?.data() as { customerName?: string } | undefined;
    if (!booking) return;

    const admins = await db.collection('users').where('role', '==', 'admin').get();
    await Promise.all(
      admins.docs.map(async (adminDoc) => {
        const lang = langOf(adminDoc.get('preferredLang'));
        const copy = newBookingPush(booking.customerName ?? 'Cliente', lang);
        await sendToUser(adminDoc.id, copy.title, copy.body, { bookingId: event.params.bookingId });
      }),
    );
  },
);
