import { useEffect, useState } from 'react';
import { LayoutChangeEvent, Pressable, View, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { useTheme } from '@/theme';
import { fireHaptic } from '@/lib/haptics';
import { Text } from './Text';

const SPRING = { mass: 0.5, damping: 16, stiffness: 220 } as const;
const TRACK_HEIGHT = 44;
const PAD = 4;

export interface SegmentOption<T extends string> {
  label: string;
  value: T;
}

export interface SegmentedControlProps<T extends string> {
  options: ReadonlyArray<SegmentOption<T>>;
  value: T;
  onChange: (value: T) => void;
  testID?: string;
}

/** Sliding-indicator segmented control for toggles and tab-like filters. */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  testID,
}: SegmentedControlProps<T>) {
  const theme = useTheme();
  const [width, setWidth] = useState(0);

  const count = options.length;
  const segWidth = width > 0 ? (width - PAD * 2) / count : 0;
  const index = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );

  const tx = useSharedValue(0);
  useEffect(() => {
    tx.value = withSpring(index * segWidth, SPRING);
  }, [index, segWidth, tx]);

  const indicatorStyle = useAnimatedStyle(() => ({ transform: [{ translateX: tx.value }] }));

  const track: ViewStyle = {
    height: TRACK_HEIGHT,
    flexDirection: 'row',
    backgroundColor: theme.colors.surfaceSunken,
    borderRadius: theme.radii.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: PAD,
  };

  return (
    <View
      style={track}
      onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
      testID={testID}
    >
      {segWidth > 0 ? (
        <Animated.View
          pointerEvents="none"
          style={[
            {
              position: 'absolute',
              top: PAD,
              left: PAD,
              width: segWidth,
              height: TRACK_HEIGHT - PAD * 2,
              borderRadius: theme.radii.sm,
              backgroundColor: theme.colors.surfaceElevated,
              borderWidth: 1,
              borderColor: theme.colors.borderStrong,
            },
            theme.shadows.sm,
            indicatorStyle,
          ]}
        />
      ) : null}

      {options.map((option) => {
        const isSelected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={option.label}
            onPress={() => {
              fireHaptic('selection');
              onChange(option.value);
            }}
            style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
          >
            <Text
              variant="bodyMedium"
              rawColor={isSelected ? theme.colors.textPrimary : theme.colors.textMuted}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
