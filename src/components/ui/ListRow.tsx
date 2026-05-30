import { type ReactNode } from 'react';
import { View } from 'react-native';

import { useTheme } from '@/theme';
import { Icon, type MCIName, type ColorToken } from './Icon';
import { Text } from './Text';
import { PressableScale } from './PressableScale';
import { actionIcon } from '@/lib/iconography';

export interface ListRowProps {
  icon?: MCIName;
  iconColor?: ColorToken;
  label: string;
  value?: string;
  onPress?: () => void;
  right?: ReactNode;
  /** Show the chevron affordance (default true when onPress is set). */
  chevron?: boolean;
  destructive?: boolean;
}

export function ListRow({
  icon,
  iconColor = 'textMuted',
  label,
  value,
  onPress,
  right,
  chevron,
  destructive = false,
}: ListRowProps) {
  const theme = useTheme();
  const showChevron = chevron ?? (!!onPress && !right);

  const body = (
    <View
      accessible={!onPress}
      accessibilityLabel={!onPress ? (value ? `${label}: ${value}` : label) : undefined}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.md,
        paddingVertical: 14,
      }}
    >
      {icon ? (
        <View
          style={{
            width: 36,
            height: 36,
            borderRadius: theme.radii.sm,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: theme.colors.surfaceSunken,
          }}
        >
          <Icon name={icon} size={20} color={destructive ? 'danger' : iconColor} />
        </View>
      ) : null}
      <Text variant="bodyLg" rawColor={destructive ? theme.colors.danger : theme.colors.textPrimary} style={{ flex: 1 }}>
        {label}
      </Text>
      {value ? (
        <Text variant="body" color="textMuted">
          {value}
        </Text>
      ) : null}
      {right}
      {showChevron ? <Icon name={actionIcon.chevronRight} size={20} color="textMuted" /> : null}
    </View>
  );

  if (onPress) {
    return (
      <PressableScale onPress={onPress} scaleTo={0.98} haptic="selection" accessibilityLabel={label}>
        {body}
      </PressableScale>
    );
  }
  return body;
}
