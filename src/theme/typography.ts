import {
  useFonts as useSpaceGrotesk,
  SpaceGrotesk_400Regular,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_600SemiBold,
  SpaceGrotesk_700Bold,
} from '@expo-google-fonts/space-grotesk';
import {
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
  Manrope_800ExtraBold,
} from '@expo-google-fonts/manrope';
import type { TextStyle } from 'react-native';

/**
 * Workshop Neon — typography.
 *
 * Display = characterful grotesk (brand-intended "Clash Display").
 * Body    = clean modern sans   (brand-intended "Satoshi").
 *
 * Working default loads Space Grotesk + Manrope (bundled .ttf via
 * @expo-google-fonts — reliable, no runtime fetch). To use the exact brand
 * fonts, drop their .otf into assets/fonts/, flip BRAND_FONTS_PRESENT, add the
 * matching `require(...)` lines to `useAppFonts`, and update the family map.
 * See CLAUDE.md "Fonts".
 */
export const BRAND_FONTS_PRESENT = false;

type WeightKey = 'regular' | 'medium' | 'semibold' | 'bold' | 'black';

const googleDisplay: Record<WeightKey, string> = {
  regular: 'SpaceGrotesk_400Regular',
  medium: 'SpaceGrotesk_500Medium',
  semibold: 'SpaceGrotesk_600SemiBold',
  bold: 'SpaceGrotesk_700Bold',
  black: 'SpaceGrotesk_700Bold',
};

const googleBody: Record<WeightKey, string> = {
  regular: 'Manrope_400Regular',
  medium: 'Manrope_500Medium',
  semibold: 'Manrope_600SemiBold',
  bold: 'Manrope_700Bold',
  black: 'Manrope_800ExtraBold',
};

const brandDisplay: Record<WeightKey, string> = {
  regular: 'ClashDisplay-Regular',
  medium: 'ClashDisplay-Medium',
  semibold: 'ClashDisplay-Semibold',
  bold: 'ClashDisplay-Bold',
  black: 'ClashDisplay-Bold',
};

const brandBody: Record<WeightKey, string> = {
  regular: 'Satoshi-Regular',
  medium: 'Satoshi-Medium',
  semibold: 'Satoshi-Bold',
  bold: 'Satoshi-Bold',
  black: 'Satoshi-Black',
};

export const fontFamilies = {
  display: BRAND_FONTS_PRESENT ? brandDisplay : googleDisplay,
  body: BRAND_FONTS_PRESENT ? brandBody : googleBody,
} as const;

export type FontFamily = keyof typeof fontFamilies;
export type FontWeightKey = WeightKey;

export interface TypeVariant {
  family: FontFamily;
  weight: WeightKey;
  fontSize: number;
  lineHeight: number;
  letterSpacing?: number;
  /** Tabular figures for prices / countdowns. */
  tabular?: boolean;
}

/** Type scale: 40 / 32 / 24 / 20 / 17 / 15 / 13. Generous line-height. */
export const typeScale = {
  displayXl: { family: 'display', weight: 'bold', fontSize: 40, lineHeight: 44, letterSpacing: -0.8 },
  display: { family: 'display', weight: 'bold', fontSize: 32, lineHeight: 38, letterSpacing: -0.5 },
  title: { family: 'display', weight: 'semibold', fontSize: 24, lineHeight: 30, letterSpacing: -0.3 },
  heading: { family: 'display', weight: 'semibold', fontSize: 20, lineHeight: 26, letterSpacing: -0.2 },
  bodyLg: { family: 'body', weight: 'regular', fontSize: 17, lineHeight: 26 },
  body: { family: 'body', weight: 'regular', fontSize: 15, lineHeight: 23 },
  bodyMedium: { family: 'body', weight: 'semibold', fontSize: 15, lineHeight: 23 },
  caption: { family: 'body', weight: 'medium', fontSize: 13, lineHeight: 18 },
  label: { family: 'body', weight: 'bold', fontSize: 13, lineHeight: 16, letterSpacing: 0.4 },
  overline: { family: 'body', weight: 'bold', fontSize: 12, lineHeight: 14, letterSpacing: 1.2 },
  /** Big tabular number for prices, countdowns, dashboard stats. */
  numeric: { family: 'display', weight: 'bold', fontSize: 28, lineHeight: 32, tabular: true, letterSpacing: -0.5 },
} as const satisfies Record<string, TypeVariant>;

export type TypeVariantName = keyof typeof typeScale;

/** Resolve a type variant into a concrete RN TextStyle (without color). */
export function variantStyle(name: TypeVariantName): TextStyle {
  const v: TypeVariant = typeScale[name];
  const style: TextStyle = {
    fontFamily: fontFamilies[v.family][v.weight],
    fontSize: v.fontSize,
    lineHeight: v.lineHeight,
  };
  if (v.letterSpacing !== undefined) style.letterSpacing = v.letterSpacing;
  if (v.tabular) style.fontVariant = ['tabular-nums'];
  return style;
}

/**
 * Loads the app fonts. Returns [loaded, error].
 *
 * To enable the brand fonts: place the .otf files in assets/fonts/ and add,
 * inside the map below, e.g.
 *   'ClashDisplay-Bold': require('../../assets/fonts/ClashDisplay-Bold.otf'),
 *   'Satoshi-Regular': require('../../assets/fonts/Satoshi-Regular.otf'),
 * then set BRAND_FONTS_PRESENT = true above.
 */
export function useAppFonts(): [boolean, Error | null] {
  return useSpaceGrotesk({
    SpaceGrotesk_400Regular,
    SpaceGrotesk_500Medium,
    SpaceGrotesk_600SemiBold,
    SpaceGrotesk_700Bold,
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
    Manrope_800ExtraBold,
  });
}
