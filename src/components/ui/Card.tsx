import { type ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme, type SpacingKey } from '@/theme';
import { PressableScale } from './PressableScale';

export interface CardProps {
  children: ReactNode;
  onPress?: () => void;
  variant?: 'default' | 'elevated' | 'sunken' | 'outline';
  padding?: SpacingKey;
  /** Adds a faint accent glow (e.g. for the active repair card). */
  glow?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
}

export function Card({
  children,
  onPress,
  variant = 'default',
  padding = 'lg',
  glow = false,
  style,
  accessibilityLabel,
  testID,
}: CardProps) {
  const theme = useTheme();

  const backgrounds: Record<NonNullable<CardProps['variant']>, string> = {
    default: theme.colors.surface,
    elevated: theme.colors.surfaceElevated,
    sunken: theme.colors.surfaceSunken,
    outline: 'transparent',
  };

  const base: ViewStyle = {
    backgroundColor: backgrounds[variant],
    borderRadius: theme.radii.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing[padding],
  };

  const shadow = glow
    ? theme.shadows.glow(theme.colors.primaryGlow)
    : variant === 'elevated'
      ? theme.shadows.md
      : variant === 'outline'
        ? null
        : theme.shadows.sm;

  if (onPress) {
    return (
      <PressableScale
        onPress={onPress}
        accessibilityLabel={accessibilityLabel}
        testID={testID}
        style={[base, shadow, style]}
      >
        {children}
      </PressableScale>
    );
  }

  return (
    <View style={[base, shadow, style]} testID={testID}>
      {children}
    </View>
  );
}
