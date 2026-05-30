import { create } from 'zustand';

import { computeStageSchedule } from '@/lib/repairSchedule';
import { deriveStatus } from '@/lib/repairProgress';
import { makeMockBookings, makeMockRepairs } from '@/mocks/repairs';
import type {
  BilingualText,
  Booking,
  DeviceType,
  PriceEstimate,
  Repair,
  RepairNote,
  RepairTypeKey,
  Stage,
  TimeSlot,
} from '@/types';

export interface NewBookingInput {
  customerUid: string;
  customerName: string;
  contactPhone: string;
  deviceType: DeviceType;
  brand: string;
  model: string;
  repairType: RepairTypeKey;
  issueDescription?: string;
  preferredDate: string;
  preferredTimeSlot: TimeSlot;
  price: PriceEstimate;
}

interface DataState {
  repairs: Repair[];
  bookings: Booking[];
  hydrated: boolean;

  hydrate: () => void;

  // Customer
  createBooking: (input: NewBookingInput) => { bookingId: string; repairId: string };

  // Admin — repairs
  advanceStage: (repairId: string) => void;
  setHold: (repairId: string, reason: BilingualText) => void;
  clearHold: (repairId: string) => void;
  clearOverride: (repairId: string) => void;
  setPrice: (repairId: string, price: PriceEstimate) => void;
  addNote: (repairId: string, text: string, author: string) => void;
  markCompleted: (repairId: string) => void;

  // Admin — bookings
  confirmBooking: (bookingId: string) => void;
  cancelBooking: (bookingId: string) => void;
  convertBookingToRepair: (bookingId: string) => string | null;
}

const SCHEDULED_STAGES: Stage[] = [
  'received',
  'diagnosing',
  'awaiting_parts',
  'repairing',
  'quality_check',
  'ready_for_pickup',
];

let idCounter = 1000;
function nextId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${idCounter}`;
}

function touch(repair: Repair): Repair {
  return { ...repair, updatedAt: new Date().toISOString() };
}

/** Recompute the denormalized status from schedule + admin signals. */
function withDerivedStatus(repair: Repair): Repair {
  return { ...repair, status: deriveStatus(repair, new Date()) };
}

export const useDataStore = create<DataState>((set, get) => ({
  repairs: [],
  bookings: [],
  hydrated: false,

  hydrate: () => {
    if (get().hydrated) return;
    const now = Date.now();
    set({
      repairs: __DEV__ ? makeMockRepairs(now) : [],
      bookings: __DEV__ ? makeMockBookings(now) : [],
      hydrated: true,
    });
  },

  createBooking: (input) => {
    const bookingId = nextId('BK');
    const repairId = nextId('CB');
    const nowIso = new Date().toISOString();

    const booking: Booking = {
      id: bookingId,
      customerUid: input.customerUid,
      customerName: input.customerName,
      deviceType: input.deviceType,
      brand: input.brand,
      model: input.model,
      repairType: input.repairType,
      issueDescription: input.issueDescription,
      preferredDate: input.preferredDate,
      preferredTimeSlot: input.preferredTimeSlot,
      contactPhone: input.contactPhone,
      status: 'confirmed',
      createdAt: nowIso,
    };

    // Same-day drop-off model: a repair starts tracking immediately.
    const startTime = nowIso;
    const repair: Repair = withDerivedStatus({
      id: repairId,
      customerUid: input.customerUid,
      customerName: input.customerName,
      customerPhone: input.contactPhone,
      deviceType: input.deviceType,
      brand: input.brand,
      model: input.model,
      repairType: input.repairType,
      issueDescription: input.issueDescription,
      priceEstimate: input.price,
      status: 'received',
      schedule: computeStageSchedule(startTime, input.repairType),
      startTime,
      createdAt: nowIso,
      updatedAt: nowIso,
      adminStageOverride: null,
      onHold: false,
      holdReason: null,
      bookingId,
      notes: [],
      lastNotifiedStage: null,
    });

    set((s) => ({ bookings: [booking, ...s.bookings], repairs: [repair, ...s.repairs] }));
    return { bookingId, repairId };
  },

  advanceStage: (repairId) => {
    set((s) => ({
      repairs: s.repairs.map((r) => {
        if (r.id !== repairId) return r;
        const scheduled = r.schedule.map((e) => e.stage);
        const current = deriveStatus(r, new Date());
        const idx = scheduled.indexOf(current);
        const nextStage =
          current === 'ready_for_pickup' || idx === -1
            ? 'completed'
            : scheduled[Math.min(idx + 1, scheduled.length - 1)];
        return withDerivedStatus(touch({ ...r, adminStageOverride: nextStage, onHold: false }));
      }),
    }));
  },

  setHold: (repairId, reason) => {
    set((s) => ({
      repairs: s.repairs.map((r) => {
        if (r.id !== repairId) return r;
        // Freeze at the current stage so the timeline stops advancing.
        const current = deriveStatus(r, new Date());
        return withDerivedStatus(
          touch({ ...r, onHold: true, holdReason: reason, adminStageOverride: current }),
        );
      }),
    }));
  },

  clearHold: (repairId) => {
    // Clearing a hold must also drop the override set by setHold(), otherwise
    // the repair stays frozen at the hold stage (override wins in derivation).
    set((s) => ({
      repairs: s.repairs.map((r) =>
        r.id === repairId
          ? withDerivedStatus(touch({ ...r, onHold: false, holdReason: null, adminStageOverride: null }))
          : r,
      ),
    }));
  },

  clearOverride: (repairId) => {
    set((s) => ({
      repairs: s.repairs.map((r) =>
        r.id === repairId
          ? withDerivedStatus(touch({ ...r, adminStageOverride: null, onHold: false, holdReason: null }))
          : r,
      ),
    }));
  },

  setPrice: (repairId, price) => {
    set((s) => ({
      repairs: s.repairs.map((r) =>
        r.id === repairId ? withDerivedStatus(touch({ ...r, priceEstimate: price })) : r,
      ),
    }));
  },

  addNote: (repairId, text, author) => {
    const note: RepairNote = { id: nextId('NOTE'), text, author, createdAt: new Date().toISOString() };
    set((s) => ({
      repairs: s.repairs.map((r) =>
        r.id === repairId ? touch({ ...r, notes: [...(r.notes ?? []), note] }) : r,
      ),
    }));
  },

  markCompleted: (repairId) => {
    set((s) => ({
      repairs: s.repairs.map((r) =>
        r.id === repairId ? touch({ ...r, status: 'completed', adminStageOverride: 'completed', onHold: false }) : r,
      ),
    }));
  },

  confirmBooking: (bookingId) => {
    set((s) => ({
      bookings: s.bookings.map((b) => (b.id === bookingId ? { ...b, status: 'confirmed' } : b)),
    }));
  },

  cancelBooking: (bookingId) => {
    set((s) => ({
      bookings: s.bookings.map((b) => (b.id === bookingId ? { ...b, status: 'cancelled' } : b)),
    }));
  },

  convertBookingToRepair: (bookingId) => {
    const booking = get().bookings.find((b) => b.id === bookingId);
    if (!booking) return null;
    const repairId = nextId('CB');
    const startTime = new Date().toISOString();
    const repair: Repair = withDerivedStatus({
      id: repairId,
      customerUid: booking.customerUid,
      customerName: booking.customerName,
      customerPhone: booking.contactPhone,
      deviceType: booking.deviceType,
      brand: booking.brand,
      model: booking.model,
      repairType: booking.repairType,
      issueDescription: booking.issueDescription,
      priceEstimate: { amount: null, currency: 'EUR', isDiagnosisRequired: true },
      status: 'received',
      schedule: computeStageSchedule(startTime, booking.repairType),
      startTime,
      createdAt: startTime,
      updatedAt: startTime,
      adminStageOverride: null,
      onHold: false,
      holdReason: null,
      bookingId,
      notes: [],
      lastNotifiedStage: null,
    });
    set((s) => ({
      repairs: [repair, ...s.repairs],
      bookings: s.bookings.map((b) => (b.id === bookingId ? { ...b, status: 'confirmed' } : b)),
    }));
    return repairId;
  },
}));

export { SCHEDULED_STAGES };
