import { create } from 'zustand';

import { kv, STORAGE_KEYS } from '@/lib/kv';
import type { BilingualText } from '@/types';

export interface ShopConfig {
  acceptingBookings: boolean;
  holiday: { enabled: boolean; message: BilingualText };
}

interface ShopState extends ShopConfig {
  hydrated: boolean;
  hydrate: () => Promise<void>;
  setAcceptingBookings: (value: boolean) => void;
  setHoliday: (enabled: boolean, message?: BilingualText) => void;
}

const DEFAULT_HOLIDAY_MESSAGE: BilingualText = {
  es: 'Cerrado temporalmente. Volvemos pronto.',
  en: 'Temporarily closed. Back soon.',
};

function persist(config: ShopConfig): void {
  void kv.setJSON(STORAGE_KEYS.shopConfig, config);
}

export const useShopStore = create<ShopState>((set, get) => ({
  acceptingBookings: true,
  holiday: { enabled: false, message: DEFAULT_HOLIDAY_MESSAGE },
  hydrated: false,

  hydrate: async () => {
    if (get().hydrated) return;
    const stored = await kv.getJSON<ShopConfig>(STORAGE_KEYS.shopConfig);
    set({
      acceptingBookings: stored?.acceptingBookings ?? true,
      holiday: stored?.holiday ?? { enabled: false, message: DEFAULT_HOLIDAY_MESSAGE },
      hydrated: true,
    });
  },

  setAcceptingBookings: (value) => {
    // Build the full config from current state once, then set + persist it
    // atomically so concurrent toggles can't persist a torn snapshot.
    const config: ShopConfig = { acceptingBookings: value, holiday: get().holiday };
    set(config);
    persist(config);
  },

  setHoliday: (enabled, message) => {
    const holiday = { enabled, message: message ?? get().holiday.message };
    const config: ShopConfig = { acceptingBookings: get().acceptingBookings, holiday };
    set(config);
    persist(config);
  },
}));
