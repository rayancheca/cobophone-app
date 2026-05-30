import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

/**
 * Safe haptics wrappers. No-op on web and never throw — haptics are a
 * delight layer, not a feature anything should depend on.
 */
const enabled = Platform.OS === 'ios' || Platform.OS === 'android';

export const haptics = {
  light(): void {
    if (!enabled) return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  },
  medium(): void {
    if (!enabled) return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
  },
  success(): void {
    if (!enabled) return;
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  },
  warning(): void {
    if (!enabled) return;
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
  },
  selection(): void {
    if (!enabled) return;
    void Haptics.selectionAsync().catch(() => {});
  },
} as const;

export type HapticStyle = 'light' | 'medium' | 'success' | 'warning' | 'selection' | 'none';

export function fireHaptic(style: HapticStyle): void {
  if (style === 'none') return;
  haptics[style]();
}
