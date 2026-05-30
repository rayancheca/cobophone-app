import { addBusinessMinutes, nextOpening } from '@/config/businessHours';
import { repairEstimates } from '@/config/repairEstimates';
import type { RepairTypeKey, ScheduleEntry } from '@/types';

/**
 * Pure: compute the business-hours-aware stage schedule for a repair.
 *
 * Each stage consumes its configured business minutes spread across real
 * opening hours (skipping closed periods + Saturdays, Europe/Madrid). The
 * returned windows are contiguous in *business* time but may span overnight /
 * weekend gaps in wall-clock time.
 *
 * Covers `received` → `ready_for_pickup`. `completed` (pickup) is an admin
 * action, not time-derived, so it is not part of the schedule.
 */
export function computeStageSchedule(startTime: Date | string, repairType: RepairTypeKey): ScheduleEntry[] {
  const start = typeof startTime === 'string' ? new Date(startTime) : startTime;
  if (Number.isNaN(start.getTime())) {
    throw new Error('computeStageSchedule: invalid startTime');
  }

  const def = repairEstimates[repairType];
  let cursor = nextOpening(start);
  const schedule: ScheduleEntry[] = [];

  for (const { stage, minutes } of def.stages) {
    cursor = nextOpening(cursor); // clamp each stage start into open hours
    const estimatedStart = cursor;
    const estimatedEnd = addBusinessMinutes(cursor, minutes);
    schedule.push({
      stage,
      estimatedStart: estimatedStart.toISOString(),
      estimatedEnd: estimatedEnd.toISOString(),
    });
    cursor = estimatedEnd;
  }

  return schedule;
}
