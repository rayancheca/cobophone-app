import { totalBusinessMinutes } from '@/config/repairEstimates';
import type { AppLanguage } from '@/i18n';
import type { RepairTypeKey } from '@/types';

/** Human-friendly typical-duration label for a repair type. */
export function estimatedTimeLabel(repairType: RepairTypeKey, language: AppLanguage): string {
  const mins = totalBusinessMinutes(repairType);
  if (mins <= 90) {
    const rounded = Math.round(mins / 5) * 5;
    return `~${rounded} min`;
  }
  if (mins <= 300) {
    return `~${Math.round(mins / 60)} h`;
  }
  const days = Math.max(1, Math.round(mins / 540));
  return language === 'es' ? `${days}–${days + 1} días` : `${days}–${days + 1} days`;
}
