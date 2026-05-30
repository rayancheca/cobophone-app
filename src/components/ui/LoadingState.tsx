import { useEffect } from 'react';
import { View, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { useTheme } from '@/theme';
import { Icon } from './Icon';
import { Text } from './Text';
import { actionIcon } from '@/lib/iconography';

/**
 * Branded loading states. Never a bare spinner.
 *
 * Implemented with Reanimated (compositor-friendly, no asset dependency). To
 * upgrade any variant to a real Lottie, drop a .json in assets/animations/ and
 * swap the inner render for <LottieView source={...} autoPlay loop />.
 */
export type LoadingVariant = 'van' | 'gear' | 'dots';

export interface LoadingStateProps {
  variant?: LoadingVariant;
  label?: string;
  size?: number;
  fullscreen?: boolean;
}

export function LoadingState({ variant = 'gear', label, size = 40, fullscreen = false }: LoadingStateProps) {
  const theme = useTheme();

  const container: ViewStyle = fullscreen
    ? { flex: 1, alignItems: 'center', justifyContent: 'center', gap: theme.spacing.base }
    : { alignItems: 'center', justifyContent: 'center', gap: theme.spacing.base, paddingVertical: theme.spacing.xl };

  return (
    <View style={container} accessibilityRole="progressbar" accessibilityLabel={label ?? 'Loading'}>
      {variant === 'dots' ? <Dots /> : variant === 'van' ? <Van size={size} /> : <Gear size={size} />}
      {label ? (
        <Text variant="caption" color="textMuted">
          {label}
        </Text>
      ) : null}
    </View>
  );
}

function Gear({ size }: { size: number }) {
  const rot = useSharedValue(0);
  useEffect(() => {
    rot.value = withRepeat(withTiming(1, { duration: 1800, easing: Easing.linear }), -1, false);
  }, [rot]);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${rot.value * 360}deg` }] }));
  return (
    <Animated.View style={style}>
      <Icon name={actionIcon.gear} size={size} color="primary" />
    </Animated.View>
  );
}

function Van({ size }: { size: number }) {
  const y = useSharedValue(0);
  const tilt = useSharedValue(0);
  useEffect(() => {
    y.value = withRepeat(withSequence(withTiming(-5, { duration: 420 }), withTiming(0, { duration: 420 })), -1, true);
    tilt.value = withRepeat(withSequence(withTiming(-3, { duration: 520 }), withTiming(3, { duration: 520 })), -1, true);
  }, [y, tilt]);
  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }, { rotate: `${tilt.value}deg` }],
  }));
  return (
    <Animated.View style={style}>
      <Icon name={actionIcon.van} size={size} color="primary" />
    </Animated.View>
  );
}

function Dots() {
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      <Dot delay={0} />
      <Dot delay={160} />
      <Dot delay={320} />
    </View>
  );
}

function Dot({ delay }: { delay: number }) {
  const theme = useTheme();
  const v = useSharedValue(0);
  useEffect(() => {
    v.value = withDelay(
      delay,
      withRepeat(withSequence(withTiming(1, { duration: 380 }), withTiming(0, { duration: 380 })), -1, true),
    );
  }, [v, delay]);
  const style = useAnimatedStyle(() => ({
    opacity: 0.4 + v.value * 0.6,
    transform: [{ scale: 0.7 + v.value * 0.45 }],
  }));
  return (
    <Animated.View
      style={[{ width: 12, height: 12, borderRadius: 999, backgroundColor: theme.colors.primary }, style]}
    />
  );
}
