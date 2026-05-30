import type { MCIName } from '@/components/ui/Icon';
import type { DeviceType, RepairTypeKey, Stage } from '@/types';

export const deviceIcon: Record<DeviceType, MCIName> = {
  phone: 'cellphone',
  tablet: 'tablet',
  smartwatch: 'watch',
  laptop: 'laptop',
  console: 'gamepad-variant',
  controller: 'controller-classic',
  tv: 'television',
  scooter: 'scooter',
};

export const repairIcon: Record<RepairTypeKey, MCIName> = {
  screen: 'cellphone-screenshot',
  battery: 'battery-charging-medium',
  charging_port: 'power-plug',
  camera: 'camera',
  back_cover: 'cellphone-cog',
  water_damage: 'water',
  motherboard: 'chip',
  tablet_screen: 'tablet',
  laptop_screen: 'laptop',
  console_repair: 'gamepad-variant',
  controller_repair: 'controller-classic',
  smartwatch_repair: 'watch',
  tv_repair: 'television',
  scooter_repair: 'scooter',
};

export const stageIcon: Record<Stage, MCIName> = {
  received: 'inbox-arrow-down',
  diagnosing: 'stethoscope',
  awaiting_parts: 'package-variant-closed',
  repairing: 'wrench',
  quality_check: 'shield-check',
  ready_for_pickup: 'package-variant',
  completed: 'check-decagram',
};

export const actionIcon = {
  call: 'phone' as MCIName,
  whatsapp: 'whatsapp' as MCIName,
  directions: 'map-marker-radius' as MCIName,
  website: 'web' as MCIName,
  instagram: 'instagram' as MCIName,
  facebook: 'facebook' as MCIName,
  clock: 'clock-outline' as MCIName,
  chevronRight: 'chevron-right' as MCIName,
  chevronLeft: 'chevron-left' as MCIName,
  van: 'truck-fast' as MCIName,
  gear: 'cog' as MCIName,
  wrench: 'wrench' as MCIName,
  check: 'check' as MCIName,
  close: 'close' as MCIName,
  plus: 'plus' as MCIName,
  search: 'magnify' as MCIName,
  warning: 'alert' as MCIName,
  pause: 'pause-circle' as MCIName,
  bell: 'bell-outline' as MCIName,
} as const;
