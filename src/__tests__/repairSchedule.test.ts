import { computeStageSchedule } from '@/lib/repairSchedule';
import { madridWallToInstant, toMadridParts } from '@/config/businessHours';
import type { ScheduleEntry } from '@/types';

const wed = (h: number, m = 0) => madridWallToInstant(2026, 5, 10, h, m); // Wed 2026-06-10
const fri = (h: number, m = 0) => madridWallToInstant(2026, 5, 12, h, m); // Fri 2026-06-12
const mon = (h: number, m = 0) => madridWallToInstant(2026, 5, 8, h, m); // Mon 2026-06-08

const last = (s: ScheduleEntry[]) => s[s.length - 1];
const partsOfEnd = (e: ScheduleEntry) => toMadridParts(new Date(e.estimatedEnd));

describe('computeStageSchedule', () => {
  it('keeps a quick screen repair within the same day', () => {
    const s = computeStageSchedule(wed(11), 'screen');
    expect(s.map((e) => e.stage)).toEqual([
      'received',
      'diagnosing',
      'repairing',
      'quality_check',
      'ready_for_pickup',
    ]);
    // 11:00 + (2+5+30+10) = 11:47
    expect(partsOfEnd(last(s))).toMatchObject({ day: 10, minutesOfDay: 11 * 60 + 47 });
  });

  it('never includes awaiting_parts for an in-stock screen repair', () => {
    const s = computeStageSchedule(wed(11), 'screen');
    expect(s.some((e) => e.stage === 'awaiting_parts')).toBe(false);
  });

  it('rolls a near-closing drop-off into the next morning', () => {
    // Wed 18:30: received→18:32, diag→18:37, repairing 30 (23 left → 7 to Thu 10:07),
    // qc→10:17 Thu, ready→10:17 Thu.
    const s = computeStageSchedule(wed(18, 30), 'screen');
    expect(partsOfEnd(last(s))).toMatchObject({ day: 11, minutesOfDay: 10 * 60 + 17 });
  });

  it('rolls a Friday-evening drop-off over Saturday to Sunday', () => {
    // Fri 18:40 screen → ready Sunday 10:27.
    const s = computeStageSchedule(fri(18, 40), 'screen');
    expect(partsOfEnd(last(s))).toMatchObject({ weekday: 0, day: 14, minutesOfDay: 10 * 60 + 27 });
  });

  it('spans multiple business days for water damage (incl. awaiting_parts)', () => {
    const s = computeStageSchedule(mon(10), 'water_damage');
    expect(s.some((e) => e.stage === 'awaiting_parts')).toBe(true);
    // Mon 10:00 → ready Wed 11:05 (see engine derivation in PR notes).
    expect(partsOfEnd(last(s))).toMatchObject({ day: 10, minutesOfDay: 11 * 60 + 5 });
  });

  it('produces non-overlapping, ordered windows', () => {
    const s = computeStageSchedule(wed(11), 'laptop_screen');
    for (let i = 1; i < s.length; i++) {
      expect(new Date(s[i].estimatedStart).getTime()).toBeGreaterThanOrEqual(
        new Date(s[i - 1].estimatedEnd).getTime(),
      );
    }
  });

  it('throws on an invalid start time', () => {
    expect(() => computeStageSchedule('not-a-date', 'screen')).toThrow();
  });
});
