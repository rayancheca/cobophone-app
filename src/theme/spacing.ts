/**
 * Spacing scale (4px base). Intentional rhythm — not uniform padding everywhere.
 * Use the named steps; avoid magic numbers in components.
 */
export const spacing = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 56,
  '5xl': 72,
  /** Vertical breathing room between major page sections. */
  section: 40,
  /** Standard horizontal screen gutter. */
  gutter: 20,
} as const;

export type SpacingKey = keyof typeof spacing;
