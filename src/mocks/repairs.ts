import { computeStageSchedule } from '@/lib/repairSchedule';
import { deriveStatus } from '@/lib/repairProgress';
import type { Booking, Repair, RepairTypeKey, DeviceType } from '@/types';

const HOUR = 3_600_000;
const DAY = 86_400_000;

interface MockSpec {
  id: string;
  customerUid: string;
  customerName: string;
  customerPhone: string;
  deviceType: DeviceType;
  brand: string;
  model: string;
  repairType: RepairTypeKey;
  startedAgoMs: number;
  price: Repair['priceEstimate'];
  issueDescription?: string;
  adminStageOverride?: Repair['adminStageOverride'];
  onHold?: boolean;
  holdReason?: Repair['holdReason'];
  forceCompleted?: boolean;
}

function buildRepair(now: number, spec: MockSpec): Repair {
  const startTime = new Date(now - spec.startedAgoMs).toISOString();
  const schedule = computeStageSchedule(startTime, spec.repairType);
  const draft: Repair = {
    id: spec.id,
    customerUid: spec.customerUid,
    customerName: spec.customerName,
    customerPhone: spec.customerPhone,
    deviceType: spec.deviceType,
    brand: spec.brand,
    model: spec.model,
    repairType: spec.repairType,
    issueDescription: spec.issueDescription,
    priceEstimate: spec.price,
    status: 'received',
    schedule,
    startTime,
    createdAt: startTime,
    updatedAt: new Date(now).toISOString(),
    adminStageOverride: spec.adminStageOverride ?? null,
    onHold: spec.onHold ?? false,
    holdReason: spec.holdReason ?? null,
    bookingId: null,
    notes: [],
    lastNotifiedStage: null,
  };
  const status = spec.forceCompleted ? 'completed' : deriveStatus(draft, new Date(now));
  return { ...draft, status: spec.forceCompleted ? 'completed' : status };
}

const eur = (amount: number): Repair['priceEstimate'] => ({
  amount,
  currency: 'EUR',
  isDiagnosisRequired: false,
});

/** Fresh mock data anchored to `now` so stages look live during shop hours. */
export function makeMockRepairs(now: number): Repair[] {
  const specs: MockSpec[] = [
    {
      id: 'CB-1042',
      customerUid: 'dev-customer',
      customerName: 'Rayan',
      customerPhone: '+34 600 111 222',
      deviceType: 'phone',
      brand: 'Apple iPhone',
      model: 'iPhone 14 / 13',
      repairType: 'screen',
      startedAgoMs: 18 * 60_000,
      price: eur(149),
      issueDescription: 'Pantalla rota tras una caída.',
    },
    {
      id: 'CB-1039',
      customerUid: 'dev-customer',
      customerName: 'Rayan',
      customerPhone: '+34 600 111 222',
      deviceType: 'phone',
      brand: 'Samsung',
      model: 'Galaxy S23 / S22',
      repairType: 'battery',
      startedAgoMs: 1 * DAY,
      price: eur(65),
    },
    {
      id: 'CB-1031',
      customerUid: 'dev-customer',
      customerName: 'Rayan',
      customerPhone: '+34 600 111 222',
      deviceType: 'laptop',
      brand: 'Apple MacBook',
      model: 'MacBook Air / Pro',
      repairType: 'water_damage',
      startedAgoMs: 1.5 * DAY,
      price: { amount: null, currency: 'EUR', isDiagnosisRequired: true },
      issueDescription: 'Se derramó café sobre el teclado.',
      onHold: true,
      adminStageOverride: 'awaiting_parts',
      holdReason: {
        es: 'Esperando aprobación del presupuesto.',
        en: 'Waiting for quote approval.',
      },
    },
    {
      id: 'CB-1018',
      customerUid: 'dev-customer',
      customerName: 'Rayan',
      customerPhone: '+34 600 111 222',
      deviceType: 'phone',
      brand: 'Xiaomi',
      model: 'Redmi Note 13 Pro',
      repairType: 'charging_port',
      startedAgoMs: 6 * DAY,
      price: eur(55),
      forceCompleted: true,
    },
    // Other customers (visible to admin).
    {
      id: 'CB-1044',
      customerUid: 'cust-2',
      customerName: 'María López',
      customerPhone: '+34 611 222 333',
      deviceType: 'console',
      brand: 'PlayStation',
      model: 'PlayStation 5',
      repairType: 'console_repair',
      startedAgoMs: 4 * HOUR,
      price: eur(99),
      issueDescription: 'No enciende.',
    },
    {
      id: 'CB-1045',
      customerUid: 'cust-3',
      customerName: 'Diego Ruiz',
      customerPhone: '+34 622 333 444',
      deviceType: 'phone',
      brand: 'Apple iPhone',
      model: 'iPhone 15 / 15 Pro',
      repairType: 'screen',
      startedAgoMs: 40 * 60_000,
      price: eur(279),
    },
  ];

  return specs.map((spec) => buildRepair(now, spec));
}

export function makeMockBookings(now: number): Booking[] {
  return [
    {
      id: 'BK-2001',
      customerUid: 'cust-4',
      customerName: 'Lucía Gómez',
      deviceType: 'tablet',
      brand: 'Apple iPad',
      model: 'iPad Air / iPad',
      repairType: 'tablet_screen',
      preferredDate: new Date(now + DAY).toISOString(),
      preferredTimeSlot: 'morning',
      contactPhone: '+34 633 444 555',
      status: 'requested',
      createdAt: new Date(now - 2 * HOUR).toISOString(),
    },
    {
      id: 'BK-2002',
      customerUid: 'cust-5',
      customerName: 'Javier Sanz',
      deviceType: 'phone',
      brand: 'Google',
      model: 'Pixel 8 / 8 Pro',
      repairType: 'battery',
      preferredDate: new Date(now + 2 * DAY).toISOString(),
      preferredTimeSlot: 'afternoon',
      contactPhone: '+34 644 555 666',
      status: 'requested',
      createdAt: new Date(now - 5 * HOUR).toISOString(),
    },
  ];
}
