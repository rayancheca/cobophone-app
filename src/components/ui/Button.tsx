import { type ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, View, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { useTheme } from '@/theme';
import type { HapticStyle } from '@/lib/haptics';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps {
  title: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  haptic?: HapticStyle;
  accessibilityLabel?: string;
  testID?: string;
}

const SIZES: Record<ButtonSize, { height: number; paddingH: number; variant: 'bodyMedium' | 'heading' }> = {
  sm: { height: 42, paddingH: 16, variant: 'bodyMedium' },
  md: { height: 52, paddingH: 22, variant: 'bodyMedium' },
  lg: { height: 58, paddingH: 26, variant: 'heading' },
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  haptic = variant === 'primary' ? 'medium' : 'light',
  accessibilityLabel,
  testID,
}: ButtonProps) {
  const theme = useTheme();
  const sizing = SIZES[size];
  const isInert = disabled || loading;

  const contentColor =
    variant === 'primary' ? 'textOnAccent' : variant === 'danger' ? 'textOnDanger' : 'textPrimary';

  const containerBase: ViewStyle = {
    height: sizing.height,
    borderRadius: theme.radii.button,
    opacity: isInert ? 0.55 : 1,
    alignSelf: fullWidth ? 'stretch' : 'flex-start',
  };

  const inner: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    height: sizing.height,
    paddingHorizontal: sizing.paddingH,
    borderRadius: theme.radii.button,
  };

  const label = (
    <>
      {loading ? (
        <ActivityIndicator
          color={variant === 'primary' || variant === 'danger' ? theme.colors.textOnAccent : theme.colors.primary}
        />
      ) : (
        <>
          {leftIcon}
          <Text variant={sizing.variant} color={contentColor}>
            {title}
          </Text>
          {rightIcon}
        </>
      )}
    </>
  );

  if (variant === 'primary') {
    return (
      <PressableScale
        onPress={onPress}
        disabled={isInert}
        haptic={haptic}
        accessibilityLabel={accessibilityLabel ?? title}
        testID={testID}
        style={[containerBase, isInert ? null : theme.shadows.glow(theme.colors.primaryGlow)]}
      >
        <LinearGradient
          colors={theme.colors.primaryGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[inner, styles.clip]}
        >
          {label}
        </LinearGradient>
      </PressableScale>
    );
  }

  const surfaceStyle: ViewStyle =
    variant === 'secondary'
      ? { backgroundColor: theme.colors.surfaceElevated, borderWidth: 1, borderColor: theme.colors.border }
      : variant === 'danger'
        ? { backgroundColor: theme.colors.danger }
        : { backgroundColor: 'transparent' };

  return (
    <PressableScale
      onPress={onPress}
      disabled={isInert}
      haptic={haptic}
      accessibilityLabel={accessibilityLabel ?? title}
      testID={testID}
      style={[containerBase, variant === 'secondary' && !isInert ? theme.shadows.sm : null]}
    >
      <View style={[inner, surfaceStyle]}>{label}</View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  clip: { overflow: 'hidden' },
});
