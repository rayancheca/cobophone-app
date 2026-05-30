// Server-side mirror of the app's stage derivation + bilingual push copy.
// Kept in sync with src/lib/repairProgress.ts and src/i18n/*.

export type Stage =
  | 'received'
  | 'diagnosing'
  | 'awaiting_parts'
  | 'repairing'
  | 'quality_check'
  | 'ready_for_pickup'
  | 'completed';

export interface ScheduleEntry {
  stage: Stage;
  estimatedStart: string;
  estimatedEnd: string;
}

export interface RepairDoc {
  customerUid: string;
  status?: Stage;
  schedule?: ScheduleEntry[];
  adminStageOverride?: Stage | null;
  onHold?: boolean;
  lastNotifiedStage?: Stage | null;
}

export type Lang = 'es' | 'en';

/** Mirror of deriveStageProgress().currentStage. */
export function deriveCurrentStage(repair: RepairDoc, now: Date): Stage {
  if (repair.status === 'completed' || repair.adminStageOverride === 'completed') return 'completed';
  if (repair.adminStageOverride) return repair.adminStageOverride;

  const schedule = repair.schedule ?? [];
  if (schedule.length === 0) return repair.status ?? 'received';

  const nowMs = now.getTime();
  const activeIndex = schedule.findIndex((e) => new Date(e.estimatedEnd).getTime() > nowMs);
  const idx = activeIndex === -1 ? schedule.length - 1 : activeIndex;
  return schedule[idx]?.stage ?? 'received';
}

interface PushCopy {
  title: string;
  body: string;
}

const STAGE_PUSH: Record<Stage, Record<Lang, PushCopy>> = {
  received: {
    es: { title: 'Dispositivo recibido', body: 'Hemos registrado tu dispositivo en el taller.' },
    en: { title: 'Device received', body: "We've logged your device into the workshop." },
  },
  diagnosing: {
    es: { title: 'Diagnóstico en curso', body: 'Nuestro técnico está localizando la avería.' },
    en: { title: 'Diagnosing', body: 'Our technician is pinpointing the fault.' },
  },
  awaiting_parts: {
    es: { title: 'Esperando repuestos', body: 'Estamos consiguiendo la pieza adecuada.' },
    en: { title: 'Awaiting parts', body: 'We are sourcing the right part for your device.' },
  },
  repairing: {
    es: { title: 'Reparando', body: 'Tu reparación está en marcha.' },
    en: { title: 'Repairing', body: 'Your repair is underway.' },
  },
  quality_check: {
    es: { title: 'Control de calidad', body: 'Pruebas finales para asegurar que todo funciona.' },
    en: { title: 'Quality check', body: 'Final tests to make sure everything works.' },
  },
  ready_for_pickup: {
    es: { title: '¡Listo para recoger!', body: 'Tu dispositivo está listo. Pásate a recogerlo.' },
    en: { title: 'Ready for pickup!', body: 'Your device is ready. Come collect it.' },
  },
  completed: {
    es: { title: 'Entregado', body: 'Gracias por confiar en CoboPhone.' },
    en: { title: 'Completed', body: 'Thanks for trusting CoboPhone.' },
  },
};

export function stagePush(stage: Stage, lang: Lang): PushCopy {
  return STAGE_PUSH[stage][lang];
}

export function holdPush(lang: Lang): PushCopy {
  return lang === 'es'
    ? { title: 'Reparación en espera', body: 'Hemos puesto tu reparación en espera. Abre la app para más detalles.' }
    : { title: 'Repair on hold', body: 'Your repair was placed on hold. Open the app for details.' };
}

export function pricePush(lang: Lang): PushCopy {
  return lang === 'es'
    ? { title: 'Presupuesto actualizado', body: 'Tenemos el precio de tu reparación. Ábrela en la app.' }
    : { title: 'Quote updated', body: 'Your repair quote is ready. Open it in the app.' };
}

export function newBookingPush(customerName: string, lang: Lang): PushCopy {
  return lang === 'es'
    ? { title: 'Nueva cita', body: `${customerName} ha solicitado una cita.` }
    : { title: 'New booking', body: `${customerName} requested a drop-off.` };
}
