import { toMadridParts } from '@/config/businessHours';
import type { AppLanguage } from '@/i18n';
import type { PriceEstimate } from '@/types';

const WEEKDAYS: Record<AppLanguage, string[]> = {
  es: ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'],
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
};
const MONTHS: Record<AppLanguage, string[]> = {
  es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};
const WEEKDAYS_LONG: Record<AppLanguage, string[]> = {
  es: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
};

const pad = (n: number) => String(n).padStart(2, '0');

/** Localized full weekday name for a JS weekday index (0=Sun). */
export function weekdayLong(weekday: number, language: AppLanguage): string {
  return WEEKDAYS_LONG[language][weekday] ?? '';
}

/** "HH:MM" from minutes-since-midnight (wall clock). */
export function clockFromMinutes(minutes: number): string {
  return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
}

/** Money string respecting locale placement: "79 €" (es) / "€79" (en). */
export function formatMoney(amount: number, language: AppLanguage): string {
  const n = Number.isInteger(amount) ? String(amount) : amount.toFixed(2);
  return language === 'es' ? `${n} €` : `€${n}`;
}

/** A price's numeric display (range or single). Empty when diagnosis-required. */
export function formatPrice(price: PriceEstimate, language: AppLanguage): string {
  if (price.isDiagnosisRequired || price.amount == null) return '';
  if (price.amountMax && price.amountMax > price.amount) {
    return language === 'es'
      ? `${price.amount}–${price.amountMax} €`
      : `€${price.amount}–€${price.amountMax}`;
  }
  return formatMoney(price.amount, language);
}

/** Madrid wall-clock time, e.g. "10:20". */
export function formatMadridTime(date: Date): string {
  const p = toMadridParts(date);
  return `${pad(Math.floor(p.minutesOfDay / 60))}:${pad(p.minutesOfDay % 60)}`;
}

/** Localized short date+time in Madrid, e.g. "lun 10 jun · 10:20". */
export function formatMadridDateTime(date: Date, language: AppLanguage): string {
  const p = toMadridParts(date);
  const wd = WEEKDAYS[language][p.weekday];
  const mo = MONTHS[language][p.month0];
  return `${wd} ${p.day} ${mo} · ${formatMadridTime(date)}`;
}

/** Localized short date in Madrid, e.g. "lun 10 jun". */
export function formatMadridDate(date: Date, language: AppLanguage): string {
  const p = toMadridParts(date);
  return `${WEEKDAYS[language][p.weekday]} ${p.day} ${MONTHS[language][p.month0]}`;
}

/** Compact duration, e.g. "2h 15m", "12m", "45s". */
export function formatDuration(ms: number, language: AppLanguage): string {
  const totalSeconds = Math.max(0, Math.round(ms / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const d = language === 'es' ? 'd' : 'd';
  if (days > 0) return `${days}${d} ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m`;
  return `${seconds}s`;
}

/** "en 2h 15m" / "in 2h 15m"; or "ahora"/"now" when due. */
export function formatRelative(target: Date, now: Date, language: AppLanguage): string {
  const diff = target.getTime() - now.getTime();
  if (diff <= 0) return language === 'es' ? 'ahora' : 'now';
  const dur = formatDuration(diff, language);
  return language === 'es' ? `en ${dur}` : `in ${dur}`;
}
