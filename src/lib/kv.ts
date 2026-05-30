import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Tiny key/value wrapper over AsyncStorage for non-secret preferences
 * (theme, language, cache). Works on iOS, Android and web. Reserve
 * expo-secure-store for actual secrets (auth tokens) once we have any.
 *
 * All methods fail soft: a storage error never crashes the UI, it just means
 * the preference isn't persisted this run.
 */
export const kv = {
  async get(key: string): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(key);
    } catch {
      return null;
    }
  },

  async set(key: string, value: string): Promise<void> {
    try {
      await AsyncStorage.setItem(key, value);
    } catch {
      // best-effort persistence
    }
  },

  async remove(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch {
      // best-effort
    }
  },

  async getJSON<T>(key: string): Promise<T | null> {
    const raw = await this.get(key);
    if (raw == null) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },

  async setJSON<T>(key: string, value: T): Promise<void> {
    await this.set(key, JSON.stringify(value));
  },
} as const;

export const STORAGE_KEYS = {
  themePreference: 'cobophone.themePreference',
  language: 'cobophone.language',
  devRole: 'cobophone.devRole',
  catalogCache: 'cobophone.catalogCache',
  shopConfig: 'cobophone.shopConfig',
} as const;
