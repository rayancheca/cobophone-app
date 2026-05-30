import type { AppLanguage } from '@/i18n';

/** Ordered repair pipeline stages. */
export type Stage =
  | 'received'
  | 'diagnosing'
  | 'awaiting_parts'
  | 'repairing'
  | 'quality_check'
  | 'ready_for_pickup'
  | 'completed';

/** Canonical stage order. `awaiting_parts` is conditionally present per repair. */
export const STAGE_ORDER: readonly Stage[] = [
  'received',
  'diagnosing',
  'awaiting_parts',
  'repairing',
  'quality_check',
  'ready_for_pickup',
  'completed',
] as const;

export type DeviceType =
  | 'phone'
  | 'tablet'
  | 'smartwatch'
  | 'laptop'
  | 'console'
  | 'controller'
  | 'tv'
  | 'scooter';

export type RepairTypeKey =
  | 'screen'
  | 'battery'
  | 'charging_port'
  | 'camera'
  | 'back_cover'
  | 'water_damage'
  | 'motherboard'
  | 'tablet_screen'
  | 'laptop_screen'
  | 'console_repair'
  | 'controller_repair'
  | 'smartwatch_repair'
  | 'tv_repair'
  | 'scooter_repair';

export interface BilingualText {
  es: string;
  en: string;
}

export interface PriceEstimate {
  /** Lower bound / fixed price in EUR. Null when diagnosis is required. */
  amount: number | null;
  /** Optional upper bound for a range ("from X to Y"). */
  amountMax?: number | null;
  currency: 'EUR';
  isDiagnosisRequired: boolean;
}

/** One stage's estimated window. Times are ISO 8601 strings (UTC). */
export interface ScheduleEntry {
  stage: Stage;
  estimatedStart: string;
  estimatedEnd: string;
}

export interface RepairNote {
  id: string;
  text: string;
  author: string;
  createdAt: string;
}

export interface Repair {
  id: string;
  customerUid: string;
  customerName: string;
  customerPhone: string;
  deviceType: DeviceType;
  brand: string;
  model: string;
  repairType: RepairTypeKey;
  issueDescription?: string;
  priceEstimate: PriceEstimate;
  /** Denormalized current stage for quick lists. */
  status: Stage;
  schedule: ScheduleEntry[];
  startTime: string;
  createdAt: string;
  updatedAt: string;
  /** Admin force-advance: when set, overrides the automatic schedule. */
  adminStageOverride: Stage | null;
  onHold: boolean;
  holdReason: BilingualText | null;
  notes?: RepairNote[];
  bookingId: string | null;
  /** Last stage the customer was notified about (push de-dup). */
  lastNotifiedStage?: Stage | null;
}

export type BookingStatus = 'requested' | 'confirmed' | 'cancelled';
export type TimeSlot = 'morning' | 'afternoon';

export interface Booking {
  id: string;
  customerUid: string;
  customerName: string;
  deviceType: DeviceType;
  brand: string;
  model: string;
  repairType: RepairTypeKey;
  issueDescription?: string;
  preferredDate: string;
  preferredTimeSlot: TimeSlot;
  contactPhone: string;
  status: BookingStatus;
  createdAt: string;
}

export type Role = 'customer' | 'admin';

export interface AppUser {
  uid: string;
  role: Role;
  displayName: string;
  email: string;
  phone?: string;
  preferredLang: AppLanguage;
  fcmTokens?: string[];
  createdAt: string;
}

// ---- Catalog (device → brand → model → repair options) ----

export interface CatalogRepair {
  key: RepairTypeKey;
  price: PriceEstimate;
}

export interface CatalogModel {
  id: string;
  name: string;
  repairs: CatalogRepair[];
}

export interface CatalogBrand {
  id: string;
  name: string;
  models: CatalogModel[];
}

export interface CatalogCategory {
  deviceType: DeviceType;
  brands: CatalogBrand[];
}

export interface Catalog {
  categories: CatalogCategory[];
  /** Where this catalog came from, for debugging/telemetry. */
  source: 'woocommerce' | 'fallback';
}
