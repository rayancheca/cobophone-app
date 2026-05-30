import { type ReactNode } from 'react';
import { View, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

export interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: ReactNode;
  testID?: string;
}

/** Selectable pill used for filters and quick options. */
export function Chip({ label, selected = false, onPress, icon, testID }: ChipProps) {
  const theme = useTheme();

  const container: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: theme.radii.pill,
    backgroundColor: selected ? theme.colors.primarySoft : theme.colors.surface,
    borderWidth: 1,
    borderColor: selected ? theme.colors.primary : theme.colors.border,
  };

  return (
    <PressableScale
      onPress={onPress}
      haptic="selection"
      scaleTo={0.95}
      accessibilityRole="button"
      accessibilityLabel={label}
      testID={testID}
    >
      <View style={container}>
        {icon}
        <Text variant="caption" rawColor={selected ? theme.colors.primary : theme.colors.textMuted}>
          {label}
        </Text>
      </View>
    </PressableScale>
  );
}
