import { useReducedMotion as useReanimatedReducedMotion } from 'react-native-reanimated';

/**
 * True when the OS "Reduce Motion" accessibility setting is enabled. Components
 * use this to skip continuous/looping animations (van bob, node pulse, spinning
 * gear, sliding indicators) for users with vestibular sensitivity, while still
 * showing the final, meaningful state.
 */
export function useReducedMotion(): boolean {
  return useReanimatedReducedMotion();
}
