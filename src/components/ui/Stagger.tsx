import { type ReactNode } from 'react';
import { type StyleProp, type ViewStyle } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

const STEP_MS = 70;
const BASE_MS = 40;

export interface StaggerItemProps {
  index: number;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Disable the entrance (e.g. for items rendered after the initial mount). */
  animate?: boolean;
}

/**
 * One orchestrated entrance per screen: wrap each top-level block in a
 * StaggerItem with an increasing index for a staggered fade/slide-up.
 */
export function StaggerItem({ index, children, style, animate = true }: StaggerItemProps) {
  if (!animate) {
    return <Animated.View style={style}>{children}</Animated.View>;
  }
  return (
    <Animated.View
      entering={FadeInDown.delay(BASE_MS + index * STEP_MS)
        .duration(420)
        .springify()
        .damping(18)}
      style={style}
    >
      {children}
    </Animated.View>
  );
}
