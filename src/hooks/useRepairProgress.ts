import { useMemo } from 'react';

import { deriveStageProgress, type StageProgress } from '@/lib/repairProgress';
import type { Repair } from '@/types';
import { useNow } from './useNow';

export interface LiveRepairProgress extends StageProgress {
  now: Date;
}

/**
 * Live repair progress: re-derives the current stage every `intervalMs` from
 * the schedule + admin signals. This is what drives the animated tracker and
 * the countdown without any server polling.
 */
export function useRepairProgress(
  repair: Repair | null | undefined,
  intervalMs = 1000,
): LiveRepairProgress | null {
  const now = useNow(intervalMs);
  return useMemo(() => {
    if (!repair) return null;
    return { ...deriveStageProgress(repair, now), now };
  }, [repair, now]);
}
