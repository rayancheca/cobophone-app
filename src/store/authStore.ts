import { create } from 'zustand';

import { kv, STORAGE_KEYS } from '@/lib/kv';
import type { AppUser, Role } from '@/types';

export type AuthStatus = 'loading' | 'unauthenticated' | 'authenticated';

interface AuthState {
  status: AuthStatus;
  user: AppUser | null;
  /** Read any persisted dev session (Phase 4 replaces with Firebase auth state). */
  hydrate: () => Promise<void>;
  /** __DEV__ only: enter a shell as a fake customer/admin without real auth. */
  devSignInAs: (role: Role) => void;
  signOut: () => void;
}

function makeDevUser(role: Role): AppUser {
  return {
    uid: role === 'admin' ? 'dev-admin' : 'dev-customer',
    role,
    displayName: role === 'admin' ? 'CoboPhone Taller' : 'Rayan',
    email: role === 'admin' ? 'info@cobophone.es' : 'cliente@example.com',
    phone: '+34 600 000 000',
    preferredLang: 'es',
    createdAt: new Date(0).toISOString(),
  };
}

export const useAuthStore = create<AuthState>((set) => ({
  status: 'loading',
  user: null,

  hydrate: async () => {
    // In dev, restore the last role switch so reloads keep you in the shell.
    if (__DEV__) {
      const stored = await kv.get(STORAGE_KEYS.devRole);
      if (stored === 'admin' || stored === 'customer') {
        set({ status: 'authenticated', user: makeDevUser(stored) });
        return;
      }
    }
    set({ status: 'unauthenticated', user: null });
  },

  devSignInAs: (role: Role) => {
    void kv.set(STORAGE_KEYS.devRole, role);
    set({ status: 'authenticated', user: makeDevUser(role) });
  },

  signOut: () => {
    void kv.remove(STORAGE_KEYS.devRole);
    set({ status: 'unauthenticated', user: null });
  },
}));
