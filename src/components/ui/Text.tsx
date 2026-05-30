import { Text as RNText, type TextProps as RNTextProps, type TextStyle } from 'react-native';

import { useTheme } from '@/theme';
import type { TypeVariantName, ThemeColors } from '@/theme';

type ColorToken = keyof Pick<
  ThemeColors,
  | 'textPrimary'
  | 'textMuted'
  | 'textOnAccent'
  | 'textOnDanger'
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'danger'
>;

export interface AppTextProps extends RNTextProps {
  variant?: TypeVariantName;
  color?: ColorToken;
  /** Override the resolved color with a raw value (use sparingly). */
  rawColor?: string;
  align?: TextStyle['textAlign'];
  /** Render uppercase (for labels/overlines). */
  uppercase?: boolean;
}

/**
 * Typed text primitive. All copy in the app renders through this so the type
 * scale and theme colors stay consistent. Defaults to body / textPrimary.
 */
export function Text({
  variant = 'body',
  color = 'textPrimary',
  rawColor,
  align,
  uppercase,
  style,
  children,
  ...rest
}: AppTextProps) {
  const theme = useTheme();
  const base = theme.variantStyle(variant);

  return (
    <RNText
      style={[
        base,
        { color: rawColor ?? theme.colors[color] },
        align ? { textAlign: align } : null,
        uppercase ? { textTransform: 'uppercase' } : null,
        style,
      ]}
      {...rest}
    >
      {children}
    </RNText>
  );
}
