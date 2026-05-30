/**
 * CoboPhone opening hours + Europe/Madrid time math.
 *
 * Hours: Mon–Fri & Sun 10:00–19:00, Saturday CLOSED.
 *
 * Timezone is handled with a deterministic EU DST rule (no `Intl` dependency,
 * so behaviour is identical in Node tests and on-device Hermes). DST runs from
 * the last Sunday of March 01:00 UTC to the last Sunday of October 01:00 UTC.
 * Because the shop's hours (10:00–19:00) never overlap the 02:00/03:00 DST
 * switch, wall-clock ↔ instant conversion is unambiguous for all shop logic.
 */

/** Minutes from local midnight for a day's open window, or null if closed. */
export interface DayHours {
  open: number;
  close: number;
}

export const OPEN_MINUTES = 10 * 60; // 10:00
export const CLOSE_MINUTES = 19 * 60; // 19:00

/** Indexed by JS weekday: 0=Sun … 6=Sat. Saturday (6) is closed. */
export const SHOP_HOURS: ReadonlyArray<DayHours | null> = [
  { open: OPEN_MINUTES, close: CLOSE_MINUTES }, // Sun
  { open: OPEN_MINUTES, close: CLOSE_MINUTES }, // Mon
  { open: OPEN_MINUTES, close: CLOSE_MINUTES }, // Tue
  { open: OPEN_MINUTES, close: CLOSE_MINUTES }, // Wed
  { open: OPEN_MINUTES, close: CLOSE_MINUTES }, // Thu
  { open: OPEN_MINUTES, close: CLOSE_MINUTES }, // Fri
  null, // Sat — closed
];

const MIN = 60_000;

function lastSundayOfMonthUTC(year: number, month0: number, hourUTC: number): number {
  const lastDay = new Date(Date.UTC(year, month0 + 1, 0)).getUTCDate();
  const weekdayOfLast = new Date(Date.UTC(year, month0, lastDay)).getUTCDay();
  const lastSunday = lastDay - weekdayOfLast;
  return Date.UTC(year, month0, lastSunday, hourUTC, 0, 0, 0);
}

function lastSundayDayOfMonth(year: number, month0: number): number {
  const lastDay = new Date(Date.UTC(year, month0 + 1, 0)).getUTCDate();
  const weekdayOfLast = new Date(Date.UTC(year, month0, lastDay)).getUTCDay();
  return lastDay - weekdayOfLast;
}

/** Madrid UTC offset (minutes) for a given instant: 60 (CET) or 120 (CEST). */
export function madridOffsetMinutes(instant: Date): number {
  const y = instant.getUTCFullYear();
  const dstStart = lastSundayOfMonthUTC(y, 2, 1); // March, 01:00 UTC
  const dstEnd = lastSundayOfMonthUTC(y, 9, 1); // October, 01:00 UTC
  const t = instant.getTime();
  return t >= dstStart && t < dstEnd ? 120 : 60;
}

/** Madrid offset for a given wall-clock date (used for wall → instant). */
function madridOffsetForWall(year: number, month0: number, day: number): number {
  if (month0 > 2 && month0 < 9) return 120; // Apr–Sep
  if (month0 < 2 || month0 > 9) return 60; // Nov–Feb
  const lastSun = lastSundayDayOfMonth(year, month0);
  if (month0 === 2) return day >= lastSun ? 120 : 60; // March
  return day < lastSun ? 120 : 60; // October
}

export interface MadridParts {
  year: number;
  month0: number;
  day: number;
  weekday: number;
  minutesOfDay: number;
}

/** Decompose an instant into Madrid wall-clock parts. */
export function toMadridParts(instant: Date): MadridParts {
  const shifted = new Date(instant.getTime() + madridOffsetMinutes(instant) * MIN);
  return {
    year: shifted.getUTCFullYear(),
    month0: shifted.getUTCMonth(),
    day: shifted.getUTCDate(),
    weekday: shifted.getUTCDay(),
    minutesOfDay: shifted.getUTCHours() * 60 + shifted.getUTCMinutes(),
  };
}

/** Build a UTC instant from a Madrid wall-clock time. */
export function madridWallToInstant(
  year: number,
  month0: number,
  day: number,
  hour: number,
  minute: number,
): Date {
  const offset = madridOffsetForWall(year, month0, day);
  return new Date(Date.UTC(year, month0, day, hour, minute, 0, 0) - offset * MIN);
}

/** Normalize a (year, month0, day + delta) into calendar-correct parts. */
function shiftDays(year: number, month0: number, day: number, deltaDays: number) {
  const d = new Date(Date.UTC(year, month0, day + deltaDays));
  return { year: d.getUTCFullYear(), month0: d.getUTCMonth(), day: d.getUTCDate(), weekday: d.getUTCDay() };
}

export function isOpenAt(instant: Date): boolean {
  const p = toMadridParts(instant);
  const hours = SHOP_HOURS[p.weekday];
  if (!hours) return false;
  return p.minutesOfDay >= hours.open && p.minutesOfDay < hours.close;
}

/** The next instant the shop is open at/after `instant` (returns `instant` if already open). */
export function nextOpening(instant: Date): Date {
  if (isOpenAt(instant)) return instant;
  const p = toMadridParts(instant);
  for (let i = 0; i < 9; i++) {
    const wall = shiftDays(p.year, p.month0, p.day, i);
    const hours = SHOP_HOURS[wall.weekday];
    if (!hours) continue;
    if (i === 0 && p.minutesOfDay >= hours.open) continue; // today already closed
    return madridWallToInstant(wall.year, wall.month0, wall.day, Math.floor(hours.open / 60), hours.open % 60);
  }
  // Unreachable for a sane schedule (the shop opens within a week).
  throw new Error('No opening found within 9 days');
}

/** Minutes remaining until close from `instant` (0 if currently closed). */
export function minutesUntilClose(instant: Date): number {
  const p = toMadridParts(instant);
  const hours = SHOP_HOURS[p.weekday];
  if (!hours || p.minutesOfDay < hours.open || p.minutesOfDay >= hours.close) return 0;
  return hours.close - p.minutesOfDay;
}

/**
 * Advance `instant` by `minutes` of *open* time, skipping closed periods and
 * Saturdays. A repair started at 18:50 with 30 minutes of work finishes the
 * next open morning, not at 19:20.
 */
export function addBusinessMinutes(instant: Date, minutes: number): Date {
  if (minutes < 0) throw new Error('addBusinessMinutes: minutes must be >= 0');
  let cursor = nextOpening(instant);
  let remaining = Math.round(minutes);
  let guard = 0;

  while (remaining > 0) {
    if (++guard > 100_000) throw new Error('addBusinessMinutes: iteration guard tripped');
    cursor = nextOpening(cursor);
    const untilClose = minutesUntilClose(cursor);
    if (remaining <= untilClose) {
      cursor = new Date(cursor.getTime() + remaining * MIN);
      remaining = 0;
    } else {
      cursor = new Date(cursor.getTime() + untilClose * MIN); // jump to close
      remaining -= untilClose;
      cursor = nextOpening(cursor); // hop to next open day
    }
  }
  return cursor;
}

/** The next `count` open days (at opening time), starting from `from`. */
export function upcomingOpenDays(from: Date, count: number): Date[] {
  const p = toMadridParts(from);
  const out: Date[] = [];
  for (let i = 0; out.length < count && i < 30; i++) {
    const wall = shiftDays(p.year, p.month0, p.day, i);
    if (SHOP_HOURS[wall.weekday]) {
      out.push(
        madridWallToInstant(wall.year, wall.month0, wall.day, Math.floor(OPEN_MINUTES / 60), OPEN_MINUTES % 60),
      );
    }
  }
  return out;
}
