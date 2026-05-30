import { useEffect, useState, type ComponentProps } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Tabs } from 'expo-router';

import { useTheme } from '@/theme';
import { fireHaptic } from '@/lib/haptics';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { Icon, type MCIName, Text } from '@/components/ui';

const SPRING = { mass: 0.5, damping: 16, stiffness: 220 } as const;
const BAR_HEIGHT = 62;

// Derive the exact tabBar props from expo-router's own Tabs (its copy of the
// bottom-tabs types differs from @react-navigation/bottom-tabs).
type TabBarRenderer = NonNullable<ComponentProps<typeof Tabs>['tabBar']>;
type ExpoTabBarProps = Parameters<TabBarRenderer>[0];

export interface CustomTabBarProps extends ExpoTabBarProps {
  icons: Record<string, MCIName>;
}

/**
 * Floating pill tab bar with a sliding highlight behind the active tab and a
 * spring icon/label transition. Labels come from each screen's `title` option
 * (already translated in the layout), so the bar is bilingual automatically.
 */
export function CustomTabBar({ state, descriptors, navigation, icons }: CustomTabBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [innerWidth, setInnerWidth] = useState(0);

  const reduced = useReducedMotion();
  const count = state.routes.length;
  const itemWidth = innerWidth > 0 ? innerWidth / count : 0;
  const tx = useSharedValue(0);

  useEffect(() => {
    const target = state.index * itemWidth;
    tx.value = reduced ? target : withSpring(target, SPRING);
  }, [state.index, itemWidth, tx, reduced]);

  const indicatorStyle = useAnimatedStyle(() => ({ transform: [{ translateX: tx.value }] }));

  return (
    <View
      style={{
        paddingHorizontal: theme.spacing.base,
        paddingBottom: insets.bottom > 0 ? insets.bottom : theme.spacing.md,
        paddingTop: theme.spacing.sm,
        backgroundColor: 'transparent',
      }}
    >
      <View
        onLayout={(e) => setInnerWidth(e.nativeEvent.layout.width)}
        style={[
          {
            flexDirection: 'row',
            height: BAR_HEIGHT,
            borderRadius: theme.radii.xl,
            backgroundColor: theme.colors.surfaceElevated,
            borderWidth: 1,
            borderColor: theme.colors.border,
            overflow: 'hidden',
          },
          theme.shadows.lg,
        ]}
      >
        {itemWidth > 0 ? (
          <Animated.View
            pointerEvents="none"
            style={[
              {
                position: 'absolute',
                top: 8,
                bottom: 8,
                width: itemWidth,
                paddingHorizontal: 10,
              },
              indicatorStyle,
            ]}
          >
            <View
              style={{
                flex: 1,
                borderRadius: theme.radii.md,
                backgroundColor: theme.colors.primarySoft,
                borderWidth: 1,
                borderColor: `${theme.colors.primary}55`,
              }}
            />
          </Animated.View>
        ) : null}

        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const label = typeof options.title === 'string' ? options.title : route.name;
          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!isFocused && !event.defaultPrevented) {
              fireHaptic('selection');
              navigation.navigate(route.name, route.params);
            }
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="tab"
              accessibilityState={{ selected: isFocused }}
              accessibilityLabel={label}
              style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 }}
            >
              <Icon
                name={icons[route.name] ?? 'circle'}
                size={23}
                rawColor={isFocused ? theme.colors.primary : theme.colors.textMuted}
              />
              <Text variant="overline" rawColor={isFocused ? theme.colors.primary : theme.colors.textMuted}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
