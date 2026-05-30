import { palettes, type SchemeName, type ThemeColors } from './colors';
import { spacing } from './spacing';
import { radii } from './radii';
import { makeShadows, type ShadowSet } from './shadows';
import { typeScale, variantStyle, type TypeVariantName } from './typography';

export interface Theme {
  scheme: SchemeName;
  isDark: boolean;
  colors: ThemeColors;
  spacing: typeof spacing;
  radii: typeof radii;
  shadows: ShadowSet;
  typeScale: typeof typeScale;
  variantStyle: (name: TypeVariantName) => ReturnType<typeof variantStyle>;
}

const cache = new Map<SchemeName, Theme>();

/** Build (memoized) the full theme object for a scheme. */
export function buildTheme(scheme: SchemeName): Theme {
  const cached = cache.get(scheme);
  if (cached) return cached;

  const theme: Theme = {
    scheme,
    isDark: scheme === 'dark',
    colors: palettes[scheme],
    spacing,
    radii,
    shadows: makeShadows(scheme),
    typeScale,
    variantStyle,
  };
  cache.set(scheme, theme);
  return theme;
}
