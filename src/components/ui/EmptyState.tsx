import { View } from 'react-native';

import { useTheme } from '@/theme';
import { Icon, type MCIName } from './Icon';
import { Text } from './Text';
import { Button } from './Button';

export interface EmptyStateProps {
  icon?: MCIName;
  title: string;
  body?: string;
  actionLabel?: string;
  onAction?: () => void;
}

/** Friendly empty state: illustration glyph + one-line copy + clear CTA. */
export function EmptyState({ icon = 'inbox-outline', title, body, actionLabel, onAction }: EmptyStateProps) {
  const theme = useTheme();

  return (
    <View
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        gap: theme.spacing.md,
        paddingVertical: theme.spacing['3xl'],
        paddingHorizontal: theme.spacing.xl,
      }}
    >
      <View
        style={{
          width: 84,
          height: 84,
          borderRadius: theme.radii.xl,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: theme.colors.primarySoft,
          borderWidth: 1,
          borderColor: theme.colors.border,
        }}
      >
        <Icon name={icon} size={38} color="primary" />
      </View>
      <Text variant="heading" align="center">
        {title}
      </Text>
      {body ? (
        <Text variant="body" color="textMuted" align="center" style={{ maxWidth: 280 }}>
          {body}
        </Text>
      ) : null}
      {actionLabel && onAction ? (
        <View style={{ marginTop: theme.spacing.sm }}>
          <Button title={actionLabel} onPress={onAction} variant="primary" size="md" />
        </View>
      ) : null}
    </View>
  );
}
