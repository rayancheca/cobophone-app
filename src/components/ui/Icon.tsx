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
}

export function Icon({ name, size = 22, color = 'textPrimary', rawColor }: IconProps) {
  const theme = useTheme();
  return <MaterialCommunityIcons name={name} size={size} color={rawColor ?? theme.colors[color]} />;
}
