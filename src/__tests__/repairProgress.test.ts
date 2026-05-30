import { computeStageSchedule } from '@/lib/repairSchedule';
import { deriveStageProgress, deriveStatus } from '@/lib/repairProgress';
import { madridWallToInstant } from '@/config/businessHours';
import type { Repair } from '@/types';

const start = madridWallToInstant(2026, 5, 10, 11, 0); // Wed 2026-06-10 11:00
const at = (h: number, m = 0) => madridWallToInstant(2026, 5, 10, h, m);

function makeRepair(partial: Partial<Repair> = {}): Repair {
  const schedule = computeStageSchedule(start, 'screen');
  return {
    id: 't1',
    customerUid: 'u',
    customerName: 'Tester',
    customerPhone: '',
    deviceType: 'phone',
    brand: 'Apple',
    model: 'iPhone 14',
    repairType: 'screen',
    priceEstimate: { amount: 80, currency: 'EUR', isDiagnosisRequired: false },
    status: 'received',
    schedule,
    startTime: start.toISOString(),
    createdAt: start.toISOString(),
    updatedAt: start.toISOString(),
    adminStageOverride: null,
    onHold: false,
    holdReason: null,
    bookingId: null,
    ...partial,
  };
}

describe('deriveStageProgress', () => {
  it('is received at drop-off time', () => {
    const p = deriveStageProgress(makeRepair(), at(11, 0));
    expect(p.currentStage).toBe('received');
    expect(p.completedCount).toBe(0);
    expect(p.isOverridden).toBe(false);
  });

  it('advances to diagnosing after the received window', () => {
    const p = deriveStageProgress(makeRepair(), at(11, 3));
    expect(p.currentStage).toBe('diagnosing');
    expect(p.completedCount).toBe(1);
  });

  it('is in quality_check late in the repair', () => {
    const p = deriveStageProgress(makeRepair(), at(11, 40));
    expect(p.currentStage).toBe('quality_check');
  });

  it('caps at ready_for_pickup once all work is done', () => {
    const p = deriveStageProgress(makeRepair(), at(12, 0));
    expect(p.currentStage).toBe('ready_for_pickup');
    expect(p.fraction).toBe(1);
  });

  it('lets an admin override win over the schedule', () => {
    const p = deriveStageProgress(makeRepair({ adminStageOverride: 'repairing' }), at(11, 0));
    expect(p.currentStage).toBe('repairing');
    expect(p.isOverridden).toBe(true);
    expect(p.nextTransitionAt).toBeNull();
  });

  it('reports completed when picked up', () => {
    const p = deriveStageProgress(makeRepair({ status: 'completed' }), at(11, 0));
    expect(p.currentStage).toBe('completed');
    expect(p.isCompleted).toBe(true);
    expect(p.fraction).toBe(1);
  });

  it('freezes on an admin hold (override + onHold)', () => {
    const p = deriveStageProgress(
      makeRepair({ onHold: true, adminStageOverride: 'diagnosing' }),
      at(15, 0),
    );
    expect(p.currentStage).toBe('diagnosing');
    expect(p.isOnHold).toBe(true);
    expect(p.isOverridden).toBe(true);
  });

  it('deriveStatus matches the derived current stage', () => {
    expect(deriveStatus(makeRepair(), at(11, 40))).toBe('quality_check');
  });
});
