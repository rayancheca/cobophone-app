import { type ReactNode } from 'react';
import { View } from 'react-native';

import { useTheme } from '@/theme';
import { actionIcon } from '@/lib/iconography';
import { Icon } from './Icon';
import { Text } from './Text';
import { PressableScale } from './PressableScale';

export interface BackBarProps {
  onBack: () => void;
  title: string;
  right?: ReactNode;
}

/** A back chevron + title row for pushed detail screens. */
export function BackBar({ onBack, title, right }: BackBarProps) {
  const theme = useTheme();
  return (
    <View
      style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md, marginBottom: theme.spacing.lg }}
    >
      <PressableScale onPress={onBack} accessibilityLabel="Back" scaleTo={0.9} hitSlop={12}>
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: theme.radii.pill,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: theme.colors.surface,
            borderWidth: 1,
            borderColor: theme.colors.border,
          }}
        >
          <Icon name={actionIcon.chevronLeft} size={24} color="textPrimary" />
        </View>
      </PressableScale>
      <Text variant="heading" style={{ flex: 1 }} numberOfLines={1}>
        {title}
      </Text>
      {right}
    </View>
  );
}
