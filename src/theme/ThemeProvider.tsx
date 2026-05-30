import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useColorScheme } from 'react-native';

import { kv, STORAGE_KEYS } from '@/lib/kv';
import { buildTheme, type Theme } from './theme';
import type { SchemeName } from './colors';

export type ThemePreference = 'system' | 'light' | 'dark';

interface ThemeContextValue {
  theme: Theme;
  scheme: SchemeName;
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
  /** True once the persisted preference has been read from storage. */
  hydrated: boolean;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

/** Dark is the hero theme: default to it when the system scheme is unknown. */
function resolveScheme(preference: ThemePreference, system: string | null | undefined): SchemeName {
  if (preference === 'light' || preference === 'dark') return preference;
  return system === 'light' ? 'light' : 'dark';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>('system');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    void (async () => {
      const stored = await kv.get(STORAGE_KEYS.themePreference);
      if (active && (stored === 'system' || stored === 'light' || stored === 'dark')) {
        setPreferenceState(stored);
      }
      if (active) setHydrated(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  const setPreference = useCallback((next: ThemePreference) => {
    setPreferenceState(next);
    void kv.set(STORAGE_KEYS.themePreference, next);
  }, []);

  const scheme = resolveScheme(preference, systemScheme);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme: buildTheme(scheme), scheme, preference, setPreference, hydrated }),
    [scheme, preference, setPreference, hydrated],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useThemeContext(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useThemeContext must be used within a ThemeProvider');
  return ctx;
}
