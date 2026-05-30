import {
  addBusinessMinutes,
  isOpenAt,
  madridOffsetMinutes,
  madridWallToInstant,
  minutesUntilClose,
  nextOpening,
  toMadridParts,
} from '@/config/businessHours';

// All test instants are built from Madrid wall-clock times so the suite is
// independent of the machine timezone. June 2026 is CEST (UTC+2).
// Weekday reference: 2026-06-08 Mon, 06-10 Wed, 06-12 Fri, 06-13 Sat, 06-14 Sun.
const wed = (h: number, m = 0) => madridWallToInstant(2026, 5, 10, h, m); // Wed 2026-06-10
const fri = (h: number, m = 0) => madridWallToInstant(2026, 5, 12, h, m);
const sat = (h: number, m = 0) => madridWallToInstant(2026, 5, 13, h, m);
const sun = (h: number, m = 0) => madridWallToInstant(2026, 5, 14, h, m);

describe('madridOffsetMinutes (EU DST)', () => {
  it('is CET (60) in winter', () => {
    expect(madridOffsetMinutes(new Date(Date.UTC(2026, 0, 15, 12)))).toBe(60);
  });
  it('is CEST (120) in summer', () => {
    expect(madridOffsetMinutes(new Date(Date.UTC(2026, 6, 15, 12)))).toBe(120);
  });
  it('flips at the last Sunday of March (2026-03-29 01:00 UTC)', () => {
    expect(madridOffsetMinutes(new Date(Date.UTC(2026, 2, 29, 0, 30)))).toBe(60);
    expect(madridOffsetMinutes(new Date(Date.UTC(2026, 2, 29, 1, 30)))).toBe(120);
  });
});

describe('toMadridParts round-trip', () => {
  it('decomposes a wall time back to the same components', () => {
    const p = toMadridParts(wed(14, 35));
    expect(p).toMatchObject({ year: 2026, month0: 5, day: 10, weekday: 3, minutesOfDay: 14 * 60 + 35 });
  });
});

describe('isOpenAt', () => {
  it('is open mid-day on a weekday', () => expect(isOpenAt(wed(12))).toBe(true));
  it('is closed before opening', () => expect(isOpenAt(wed(9, 59))).toBe(false));
  it('is closed exactly at close (19:00)', () => expect(isOpenAt(wed(19))).toBe(false));
  it('is closed all day Saturday', () => expect(isOpenAt(sat(12))).toBe(false));
  it('is open on Sunday', () => expect(isOpenAt(sun(12))).toBe(true));
});

describe('nextOpening', () => {
  it('returns the same instant when already open', () => {
    const t = wed(12);
    expect(nextOpening(t).getTime()).toBe(t.getTime());
  });
  it('jumps to 10:00 the next day after close', () => {
    const p = toMadridParts(nextOpening(wed(20)));
    expect(p).toMatchObject({ day: 11, minutesOfDay: 600 });
  });
  it('skips Saturday: Friday evening → Sunday 10:00', () => {
    const p = toMadridParts(nextOpening(fri(20)));
    expect(p).toMatchObject({ weekday: 0, day: 14, minutesOfDay: 600 });
  });
  it('from Saturday → Sunday 10:00', () => {
    const p = toMadridParts(nextOpening(sat(12)));
    expect(p).toMatchObject({ weekday: 0, day: 14, minutesOfDay: 600 });
  });
});

describe('minutesUntilClose', () => {
  it('counts minutes to 19:00', () => expect(minutesUntilClose(wed(18, 30))).toBe(30));
  it('is 0 before opening', () => expect(minutesUntilClose(wed(9))).toBe(0));
  it('is 0 on Saturday', () => expect(minutesUntilClose(sat(12))).toBe(0));
});

describe('addBusinessMinutes', () => {
  it('adds within the same open day', () => {
    expect(toMadridParts(addBusinessMinutes(wed(10), 120)).minutesOfDay).toBe(12 * 60);
  });
  it('rolls a near-closing overflow to the next morning', () => {
    // 18:50 + 30: 10 min to close, 20 min carried to next day 10:20
    const p = toMadridParts(addBusinessMinutes(wed(18, 50), 30));
    expect(p).toMatchObject({ day: 11, minutesOfDay: 10 * 60 + 20 });
  });
  it('skips Saturday when rolling over from Friday', () => {
    const p = toMadridParts(addBusinessMinutes(fri(18, 50), 30));
    expect(p).toMatchObject({ weekday: 0, day: 14, minutesOfDay: 10 * 60 + 20 });
  });
  it('treats a closed start by beginning at the next opening', () => {
    const p = toMadridParts(addBusinessMinutes(sat(12), 60));
    expect(p).toMatchObject({ weekday: 0, day: 14, minutesOfDay: 11 * 60 });
  });
});
