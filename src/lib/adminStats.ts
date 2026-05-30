import { deriveStageProgress } from '@/lib/repairProgress';
import type { Booking, Repair, Stage } from '@/types';

export interface AdminStats {
  totalActive: number;
  inProgress: number;
  ready: number;
  completedThisWeek: number;
  pendingBookings: number;
  byStage: Record<Stage, number>;
}

const ALL_STAGES: Stage[] = [
  'received',
  'diagnosing',
  'awaiting_parts',
  'repairing',
  'quality_check',
  'ready_for_pickup',
  'completed',
];

const WEEK_MS = 7 * 86_400_000;

/** Aggregate dashboard stats from the live-derived current stage of each repair. */
export function computeAdminStats(repairs: Repair[], bookings: Booking[], now: Date): AdminStats {
  const byStage = Object.fromEntries(ALL_STAGES.map((s) => [s, 0])) as Record<Stage, number>;
  let ready = 0;
  let completedThisWeek = 0;

  for (const repair of repairs) {
    const stage = deriveStageProgress(repair, now).currentStage;
    byStage[stage] += 1;
    if (stage === 'ready_for_pickup') ready += 1;
    if (stage === 'completed' && now.getTime() - new Date(repair.updatedAt).getTime() <= WEEK_MS) {
      completedThisWeek += 1;
    }
  }

  const totalActive = repairs.length - byStage.completed;
  const inProgress = totalActive - ready;
  const pendingBookings = bookings.filter((b) => b.status === 'requested').length;

  return { totalActive, inProgress, ready, completedThisWeek, pendingBookings, byStage };
}

export { ALL_STAGES };
