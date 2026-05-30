import type { Repair, Stage } from '@/types';

export interface StageProgress {
  /** Stage to display as current. */
  currentStage: Stage;
  /** Index of the current stage within `scheduledStages`. */
  currentIndex: number;
  /** Ordered stages from the schedule (received … ready_for_pickup). */
  scheduledStages: Stage[];
  /** Number of scheduled stages fully finished by `now`. */
  completedCount: number;
  /** Picked up (terminal). */
  isCompleted: boolean;
  isOnHold: boolean;
  /** A manual admin override/hold is in effect (schedule is ignored). */
  isOverridden: boolean;
  /** When the current stage is estimated to end (next transition), or null. */
  nextTransitionAt: Date | null;
  /** Estimated ready-for-pickup instant (end of last scheduled stage). */
  readyAt: Date | null;
  /** Overall progress 0..1 for bars/rings. */
  fraction: number;
}

/**
 * Pure: derive the customer-facing stage from the schedule + admin signals.
 *
 * Precedence: completed → admin override (incl. hold) → time-derived. The
 * time-derived current stage is the first scheduled stage whose window has not
 * yet ended at `now` (i.e. the stage in progress / next up); completed stages
 * are those whose `estimatedEnd` has passed.
 */
export function deriveStageProgress(repair: Repair, now: Date): StageProgress {
  const scheduledStages = repair.schedule.map((e) => e.stage);
  const lastIndex = Math.max(0, scheduledStages.length - 1);
  const readyEntry = repair.schedule[lastIndex];
  const readyAt = readyEntry ? new Date(readyEntry.estimatedEnd) : null;

  const overrideToCompleted = repair.status === 'completed' || repair.adminStageOverride === 'completed';
  if (overrideToCompleted) {
    return {
      currentStage: 'completed',
      currentIndex: lastIndex,
      scheduledStages,
      completedCount: scheduledStages.length,
      isCompleted: true,
      isOnHold: false,
      isOverridden: repair.adminStageOverride === 'completed',
      nextTransitionAt: null,
      readyAt,
      fraction: 1,
    };
  }

  if (repair.adminStageOverride) {
    const idx = Math.max(0, scheduledStages.indexOf(repair.adminStageOverride));
    return {
      currentStage: repair.adminStageOverride,
      currentIndex: idx,
      scheduledStages,
      completedCount: idx,
      isCompleted: false,
      isOnHold: repair.onHold,
      isOverridden: true,
      nextTransitionAt: null,
      readyAt,
      fraction: lastIndex > 0 ? idx / lastIndex : 0,
    };
  }

  const nowMs = now.getTime();
  let activeIndex = repair.schedule.findIndex((e) => new Date(e.estimatedEnd).getTime() > nowMs);
  if (activeIndex === -1) activeIndex = lastIndex; // all scheduled work done → ready for pickup
  const completedCount = repair.schedule.filter((e) => new Date(e.estimatedEnd).getTime() <= nowMs).length;
  const currentEntry = repair.schedule[activeIndex];

  return {
    currentStage: scheduledStages[activeIndex] ?? 'received',
    currentIndex: activeIndex,
    scheduledStages,
    completedCount,
    isCompleted: false,
    isOnHold: repair.onHold,
    isOverridden: false,
    nextTransitionAt: currentEntry ? new Date(currentEntry.estimatedEnd) : null,
    readyAt,
    fraction: lastIndex > 0 ? Math.min(1, activeIndex / lastIndex) : activeIndex >= lastIndex ? 1 : 0,
  };
}

/** The denormalized `status` for a repair given the current time (pure). */
export function deriveStatus(repair: Repair, now: Date): Stage {
  return deriveStageProgress(repair, now).currentStage;
}
