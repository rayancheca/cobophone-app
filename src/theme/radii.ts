/** Corner radii. Cards 20, buttons 16, chips/pills 999. */
export const radii = {
  none: 0,
  sm: 10,
  md: 14,
  button: 16,
  card: 20,
  xl: 28,
  pill: 999,
} as const;

export type RadiusKey = keyof typeof radii;
