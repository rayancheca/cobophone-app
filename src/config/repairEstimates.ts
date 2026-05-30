import type { RepairTypeKey, Stage } from '@/types';

/**
 * Per repair-type stage durations, in *business minutes* (time the shop is
 * open). The schedule engine spreads these across real opening hours, so a
 * 30-minute repair started at 18:50 finishes the next open morning.
 *
 * Tune these values freely — they are the single source for timeline length.
 * `awaiting_parts` is only present for repairs that genuinely wait on parts.
 * Quick repairs honour the shop's "~40 minutes" promise; complex ones span
 * multiple business days.
 */
export interface StageDuration {
  stage: Exclude<Stage, 'completed'>;
  minutes: number;
}

export interface RepairEstimate {
  /** Ordered stages (received → ready_for_pickup). `completed` is pickup, set by admin. */
  stages: StageDuration[];
  /** No fixed price — show "Diagnosis required" (water damage / motherboard). */
  isDiagnosisRequired: boolean;
}

const ONE_BUSINESS_DAY = 540; // 10:00–19:00

export const repairEstimates: Record<RepairTypeKey, RepairEstimate> = {
  // Quick repairs (~40–90 min). In-stock assumed → no awaiting_parts.
  screen: {
    isDiagnosisRequired: false,
    stages: [
      { stage: 'received', minutes: 2 },
      { stage: 'diagnosing', minutes: 5 },
      { stage: 'repairing', minutes: 30 },
      { stage: 'quality_check', minutes: 10 },
      { stage: 'ready_for_pickup', minutes: 0 },
    ],
  },
  battery: {
    isDiagnosisRequired: false,
    stages: [
      { stage: 'received', minutes: 2 },
      { stage: 'diagnosing', minutes: 5 },
      { stage: 'repairing', minutes: 25 },
      { stage: 'quality_check', minutes: 8 },
      { stage: 'ready_for_pickup', minutes: 0 },
    ],
  },
  // ~1–2 hours.
  charging_port: {
    isDiagnosisRequired: false,
    stages: [
      { stage: 'received', minutes: 2 },
      { stage: 'diagnosing', minutes: 12 },
      { stage: 'repairing', minutes: 75 },
      { stage: 'quality_check', minutes: 15 },
      { stage: 'ready_for_pickup', minutes: 0 },
    ],
  },
  camera: {
    isDiagnosisRequired: false,
    stages: [
      { stage: 'received', minutes: 2 },
      { stage: 'diagnosing', minutes: 10 },
      { stage: 'repairing', minutes: 70 },
      { stage: 'quality_check', minutes: 12 },
      { stage: 'ready_for_pickup', minutes: 0 },
    ],
  },
  back_cover: {
    isDiagnosisRequired: false,
    stages: [
      { stage: 'received', minutes: 2 },
      { stage: 'diagnosing', minutes: 8 },
      { stage: 'repairing', minutes: 65 },
      { stage: 'quality_check', minutes: 12 },
      { stage: 'ready_for_pickup', minutes: 0 },
    ],
  },
  // Water damage / motherboard: 2–5 business days, diagnosis required, waits on parts.
  water_damage: {
    isDiagnosisRequired: true,
    stages: [
      { stage: 'received', minutes: 5 },
      { stage: 'diagnosing', minutes: 240 },
      { stage: 'awaiting_parts', minutes: ONE_BUSINESS_DAY },
      { stage: 'repairing', minutes: 300 },
      { stage: 'quality_check', minutes: 60 },
      { stage: 'ready_for_pickup', minutes: 0 },
    ],
  },
  motherboard: {
    isDiagnosisRequired: true,
    stages: [
      { stage: 'received', minutes: 5 },
      { stage: 'diagnosing', minutes: 300 },
      { stage: 'awaiting_parts', minutes: ONE_BUSINESS_DAY * 1.5 },
      { stage: 'repairing', minutes: 360 },
      { stage: 'quality_check', minutes: 60 },
      { stage: 'ready_for_pickup', minutes: 0 },
    ],
  },
  // Tablet / laptop screen: 1–3 business days, may wait on parts.
  tablet_screen: {
    isDiagnosisRequired: false,
    stages: [
      { stage: 'received', minutes: 5 },
      { stage: 'diagnosing', minutes: 30 },
      { stage: 'awaiting_parts', minutes: 300 },
      { stage: 'repairing', minutes: 180 },
      { stage: 'quality_check', minutes: 30 },
      { stage: 'ready_for_pickup', minutes: 0 },
    ],
  },
  laptop_screen: {
    isDiagnosisRequired: false,
    stages: [
      { stage: 'received', minutes: 5 },
      { stage: 'diagnosing', minutes: 45 },
      { stage: 'awaiting_parts', minutes: 360 },
      { stage: 'repairing', minutes: 210 },
      { stage: 'quality_check', minutes: 30 },
      { stage: 'ready_for_pickup', minutes: 0 },
    ],
  },
  // Console: 2–4 business days.
  console_repair: {
    isDiagnosisRequired: false,
    stages: [
      { stage: 'received', minutes: 5 },
      { stage: 'diagnosing', minutes: 60 },
      { stage: 'awaiting_parts', minutes: ONE_BUSINESS_DAY },
      { stage: 'repairing', minutes: 300 },
      { stage: 'quality_check', minutes: 45 },
      { stage: 'ready_for_pickup', minutes: 0 },
    ],
  },
  // Controller: ~1–2 business days, usually in stock.
  controller_repair: {
    isDiagnosisRequired: false,
    stages: [
      { stage: 'received', minutes: 5 },
      { stage: 'diagnosing', minutes: 20 },
      { stage: 'repairing', minutes: 120 },
      { stage: 'quality_check', minutes: 20 },
      { stage: 'ready_for_pickup', minutes: 0 },
    ],
  },
  // TV: 2–5 business days, diagnosis required (panel vs. board varies hugely).
  tv_repair: {
    isDiagnosisRequired: true,
    stages: [
      { stage: 'received', minutes: 10 },
      { stage: 'diagnosing', minutes: 120 },
      { stage: 'awaiting_parts', minutes: ONE_BUSINESS_DAY },
      { stage: 'repairing', minutes: 300 },
      { stage: 'quality_check', minutes: 45 },
      { stage: 'ready_for_pickup', minutes: 0 },
    ],
  },
  // Smartwatch: 1–2 business days.
  smartwatch_repair: {
    isDiagnosisRequired: false,
    stages: [
      { stage: 'received', minutes: 5 },
      { stage: 'diagnosing', minutes: 30 },
      { stage: 'awaiting_parts', minutes: 240 },
      { stage: 'repairing', minutes: 120 },
      { stage: 'quality_check', minutes: 30 },
      { stage: 'ready_for_pickup', minutes: 0 },
    ],
  },
  // E-scooter: 2–5 business days.
  scooter_repair: {
    isDiagnosisRequired: false,
    stages: [
      { stage: 'received', minutes: 10 },
      { stage: 'diagnosing', minutes: 60 },
      { stage: 'awaiting_parts', minutes: ONE_BUSINESS_DAY },
      { stage: 'repairing', minutes: 360 },
      { stage: 'quality_check', minutes: 60 },
      { stage: 'ready_for_pickup', minutes: 0 },
    ],
  },
};

/** Whether a repair type's pipeline includes the awaiting_parts stage. */
export function includesAwaitingParts(repairType: RepairTypeKey): boolean {
  return repairEstimates[repairType].stages.some((s) => s.stage === 'awaiting_parts');
}

/** Total business minutes for a repair type (sum of stage durations). */
export function totalBusinessMinutes(repairType: RepairTypeKey): number {
  return repairEstimates[repairType].stages.reduce((sum, s) => sum + s.minutes, 0);
}
