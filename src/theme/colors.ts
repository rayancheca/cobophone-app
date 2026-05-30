/**
 * Workshop Neon — color tokens.
 *
 * Dark is the hero theme; light is a warm, premium mirror (never pure white).
 * Every semantic token exists in both schemes so components only ever read
 * `theme.colors.<token>` and never branch on the scheme themselves.
 */

export type Gradient = readonly [string, string];

export interface ThemeColors {
  /** Primary app background (deep slate-black in dark, warm off-white in light). */
  background: string;
  /** Faint tint used for the mesh/dot-grid atmosphere behind hero sections. */
  atmosphere: string;
  /** Card / elevated surface. */
  surface: string;
  /** A step more elevated than `surface` (sheets, popovers). */
  surfaceElevated: string;
  /** A recessed surface (inputs, track backgrounds). */
  surfaceSunken: string;
  /** Hairline borders. */
  border: string;
  /** Stronger border for focus / emphasis. */
  borderStrong: string;

  /** Electric Cobalt — primary accent. */
  primary: string;
  /** Cobalt → Cyan gradient for primary CTAs and the repair-van trail. */
  primaryGradient: Gradient;
  /** Soft accent glow color (use with low opacity in shadows). */
  primaryGlow: string;
  /** A muted, low-opacity primary for inactive/track states. */
  primarySoft: string;

  /** Volt Lime — success / "ready for pickup" / positive deltas. */
  secondary: string;
  secondaryGradient: Gradient;
  /** Semantic success (aliases the lime family). */
  success: string;

  warning: string;
  danger: string;

  /** Primary text. */
  textPrimary: string;
  /** Muted / secondary text. */
  textMuted: string;
  /** Text/icon rendered on top of an accent fill (always dark for contrast). */
  textOnAccent: string;
  /** Text rendered on a danger fill. */
  textOnDanger: string;

  /** Full-screen scrim behind modals/sheets. */
  scrim: string;
}

const dark: ThemeColors = {
  background: '#0E1116',
  atmosphere: '#3B82F6',
  surface: '#161B22',
  surfaceElevated: '#1C232D',
  surfaceSunken: '#11161C',
  border: '#222A35',
  borderStrong: '#33404F',

  primary: '#3B82F6',
  primaryGradient: ['#3B82F6', '#06B6D4'],
  primaryGlow: 'rgba(59,130,246,0.55)',
  primarySoft: 'rgba(59,130,246,0.16)',

  secondary: '#A3E635',
  secondaryGradient: ['#A3E635', '#65D9A5'],
  success: '#A3E635',

  warning: '#F59E0B',
  danger: '#EF4444',

  textPrimary: '#F4F6F8',
  textMuted: '#9AA7B4',
  textOnAccent: '#0E1116',
  textOnDanger: '#FFFFFF',

  scrim: 'rgba(6,9,13,0.72)',
};

const light: ThemeColors = {
  background: '#F7F8FA',
  atmosphere: '#2563EB',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  surfaceSunken: '#EEF1F5',
  border: '#E3E7ED',
  borderStrong: '#CBD3DD',

  // Deeper accents so they stay legible against the warm off-white.
  primary: '#2563EB',
  primaryGradient: ['#2563EB', '#0891B2'],
  primaryGlow: 'rgba(37,99,235,0.30)',
  primarySoft: 'rgba(37,99,235,0.10)',

  // Pure lime is too pale on white, so light uses a grounded olive-lime.
  secondary: '#4D7C0F',
  secondaryGradient: ['#65A30D', '#15803D'],
  success: '#4D7C0F',

  warning: '#B45309',
  danger: '#DC2626',

  textPrimary: '#141A21',
  textMuted: '#5A6675',
  textOnAccent: '#FFFFFF',
  textOnDanger: '#FFFFFF',

  scrim: 'rgba(20,26,33,0.45)',
};

export const palettes = { light, dark } as const;
export type SchemeName = keyof typeof palettes;
