import type { BadgeTone } from '@/components/ui';
import type { MCIName } from '@/components/ui';
import { stageIcon } from '@/lib/iconography';
import type { Stage } from '@/types';

export interface StageMeta {
  icon: MCIName;
  tone: BadgeTone;
}

/** Visual treatment per stage (icon + semantic tone for badges/nodes). */
export const stageMeta: Record<Stage, StageMeta> = {
  received: { icon: stageIcon.received, tone: 'primary' },
  diagnosing: { icon: stageIcon.diagnosing, tone: 'primary' },
  awaiting_parts: { icon: stageIcon.awaiting_parts, tone: 'warning' },
  repairing: { icon: stageIcon.repairing, tone: 'primary' },
  quality_check: { icon: stageIcon.quality_check, tone: 'primary' },
  ready_for_pickup: { icon: stageIcon.ready_for_pickup, tone: 'success' },
  completed: { icon: stageIcon.completed, tone: 'success' },
};

/** i18n key for a stage label. */
export const stageLabelKey = (stage: Stage) => `stages.${stage}` as const;
export const stageDescKey = (stage: Stage) => `stageDesc.${stage}` as const;
