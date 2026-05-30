import { useThemeContext } from './ThemeProvider';
import type { Theme } from './theme';

/** The active theme (colors, spacing, radii, shadows, type helpers). */
export function useTheme(): Theme {
  return useThemeContext().theme;
}

/** Theme preference controls for Settings/Profile toggles. */
export function useThemePreference() {
  const { preference, setPreference, scheme } = useThemeContext();
  return { preference, setPreference, scheme };
}
