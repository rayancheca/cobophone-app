import { StyleSheet, type StyleProp, type ViewStyle, View } from 'react-native';
import Svg, { Circle, Defs, Pattern, RadialGradient, Rect, Stop } from 'react-native-svg';

import { useTheme } from '@/theme';

export interface AtmosphereBackgroundProps {
  /** hero = stronger blobs; subtle = faint wash. */
  variant?: 'hero' | 'subtle';
  showDots?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Faint mesh-gradient blobs + optional dot-grid behind hero sections so a
 * screen never reads as flat solid color. Very low opacity by design.
 */
export function AtmosphereBackground({ variant = 'hero', showDots = true, style }: AtmosphereBackgroundProps) {
  const theme = useTheme();
  const [c1, c2] = theme.colors.primaryGradient;
  const lime = theme.colors.secondary;

  const blobOpacity = variant === 'hero' ? (theme.isDark ? 0.22 : 0.13) : theme.isDark ? 0.12 : 0.07;
  const dotOpacity = theme.isDark ? 0.5 : 0.4;

  return (
    <View style={[StyleSheet.absoluteFill, style]} pointerEvents="none">
      <Svg width="100%" height="100%">
        <Defs>
          <RadialGradient id="blobA" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={c1} stopOpacity={blobOpacity} />
            <Stop offset="100%" stopColor={c1} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="blobB" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={c2} stopOpacity={blobOpacity} />
            <Stop offset="100%" stopColor={c2} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="blobC" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={lime} stopOpacity={blobOpacity * 0.7} />
            <Stop offset="100%" stopColor={lime} stopOpacity={0} />
          </RadialGradient>
          <Pattern id="dots" width={24} height={24} patternUnits="userSpaceOnUse">
            <Circle cx={2} cy={2} r={1.1} fill={theme.colors.borderStrong} />
          </Pattern>
        </Defs>

        {showDots ? <Rect width="100%" height="100%" fill="url(#dots)" opacity={dotOpacity} /> : null}
        <Circle cx="82%" cy="8%" r="46%" fill="url(#blobA)" />
        <Circle cx="6%" cy="74%" r="42%" fill="url(#blobB)" />
        <Circle cx="95%" cy="92%" r="30%" fill="url(#blobC)" />
      </Svg>
    </View>
  );
}
