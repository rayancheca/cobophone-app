import type { ViewStyle } from 'react-native';
import type { SchemeName } from './colors';

export interface ShadowSet {
  /** Subtle resting elevation for cards. */
  sm: ViewStyle;
  /** Standard elevation for raised surfaces. */
  md: ViewStyle;
  /** Pronounced elevation for sheets / floating CTAs. */
  lg: ViewStyle;
  /** Accent glow for primary CTAs / active nodes — pass the glow color. */
  glow: (color: string) => ViewStyle;
}

/**
 * Shadows are scheme-aware: on dark we lean on a near-black, large-radius
 * shadow so cards read as layered glass; on light we use a softer, tighter
 * shadow so the UI stays crisp and premium (no muddy gray halos).
 */
export function makeShadows(scheme: SchemeName): ShadowSet {
  const dark = scheme === 'dark';
  const base = dark ? '#000000' : '#1B2433';

  return {
    sm: {
      shadowColor: base,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: dark ? 0.35 : 0.08,
      shadowRadius: 8,
      elevation: 2,
    },
    md: {
      shadowColor: base,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: dark ? 0.45 : 0.12,
      shadowRadius: 20,
      elevation: 6,
    },
    lg: {
      shadowColor: base,
      shadowOffset: { width: 0, height: 16 },
      shadowOpacity: dark ? 0.55 : 0.18,
      shadowRadius: 32,
      elevation: 14,
    },
    glow: (color: string): ViewStyle => ({
      shadowColor: color,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: dark ? 0.9 : 0.5,
      shadowRadius: 18,
      elevation: 10,
    }),
  };
}
