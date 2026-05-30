import { View, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme';
import { Text } from './Text';

export type BadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger';

export interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  /** Solid filled badge vs. soft tinted background. */
  solid?: boolean;
  dot?: boolean;
}

export function Badge({ label, tone = 'neutral', solid = false, dot = false }: BadgeProps) {
  const theme = useTheme();

  const toneColor: Record<BadgeTone, string> = {
    neutral: theme.colors.textMuted,
    primary: theme.colors.primary,
    success: theme.colors.success,
    warning: theme.colors.warning,
    danger: theme.colors.danger,
  };

  const accent = toneColor[tone];
  // ~22% tint so soft badges read clearly on both the warm light surface and dark.
  const softBg = `${accent}38`;

  const container: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: theme.radii.pill,
    backgroundColor: solid ? accent : softBg,
    borderWidth: solid ? 0 : 1,
    borderColor: `${accent}40`,
  };

  return (
    <View style={container} accessible accessibilityLabel={label}>
      {dot ? (
        <View
          style={{
            width: 7,
            height: 7,
            borderRadius: 999,
            backgroundColor: solid ? theme.colors.textOnAccent : accent,
          }}
        />
      ) : null}
      <Text variant="label" rawColor={solid ? theme.colors.textOnAccent : accent} uppercase>
        {label}
      </Text>
    </View>
  );
}
