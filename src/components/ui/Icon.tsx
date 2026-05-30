import { type ComponentProps } from 'react';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { useTheme, type ThemeColors } from '@/theme';

export type MCIName = ComponentProps<typeof MaterialCommunityIcons>['name'];

/** Only the string-valued color tokens (excludes gradient tuples). */
export type ColorToken = {
  [K in keyof ThemeColors]: ThemeColors[K] extends string ? K : never;
}[keyof ThemeColors];

export interface IconProps {
  name: MCIName;
  size?: number;
  color?: ColorToken;
  rawColor?: string;
  /** Provide when the icon conveys meaning on its own (announced to readers). */
  accessibilityLabel?: string;
}

export function Icon({ name, size = 22, color = 'textPrimary', rawColor, accessibilityLabel }: IconProps) {
  const theme = useTheme();
  const meaningful = accessibilityLabel != null;
  return (
    <MaterialCommunityIcons
      name={name}
      size={size}
      color={rawColor ?? theme.colors[color]}
      accessible={meaningful}
      accessibilityRole={meaningful ? 'image' : undefined}
      accessibilityLabel={accessibilityLabel}
      // Decorative by default: hide from the reader so it doesn't read the glyph name.
      importantForAccessibility={meaningful ? 'yes' : 'no-hide-descendants'}
      accessibilityElementsHidden={!meaningful}
    />
  );
}
