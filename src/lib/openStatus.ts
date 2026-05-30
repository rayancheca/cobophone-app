import {
  CLOSE_MINUTES,
  isOpenAt,
  madridWallToInstant,
  nextOpening,
  toMadridParts,
} from '@/config/businessHours';

export interface OpenStatus {
  isOpen: boolean;
  /** Next open (if closed) or close (if open) instant. */
  nextChange: Date;
  /** True when the next change is on the same Madrid calendar day. */
  sameDay: boolean;
}

/** Pure: current shop open/closed status + the next transition instant. */
export function computeOpenStatus(now: Date): OpenStatus {
  const open = isOpenAt(now);
  if (open) {
    const p = toMadridParts(now);
    const nextChange = madridWallToInstant(
      p.year,
      p.month0,
      p.day,
      Math.floor(CLOSE_MINUTES / 60),
      CLOSE_MINUTES % 60,
    );
    return { isOpen: true, nextChange, sameDay: true };
  }
  const nextChange = nextOpening(now);
  const today = toMadridParts(now);
  const open0 = toMadridParts(nextChange);
  return { isOpen: false, nextChange, sameDay: today.day === open0.day && today.month0 === open0.month0 };
}
