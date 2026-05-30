import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { useTheme } from '@/theme';
import { useT } from '@/i18n/useT';
import { Badge, Card, Icon, Text } from '@/components/ui';
import { deviceIcon } from '@/lib/iconography';
import { stageMeta } from '@/lib/stageMeta';
import { deriveStageProgress } from '@/lib/repairProgress';
import { formatRelative } from '@/lib/format';
import type { Repair } from '@/types';

interface RepairListCardProps {
  repair: Repair;
  now: Date;
  onPress: () => void;
  /** Show the customer name (admin queue). */
  showCustomer?: boolean;
}

export function RepairListCard({ repair, now, onPress, showCustomer = false }: RepairListCardProps) {
  const theme = useTheme();
  const { t, language } = useT();
  const progress = deriveStageProgress(repair, now);

  const tone = progress.isOnHold ? 'warning' : stageMeta[progress.currentStage].tone;
  const eta = progress.isCompleted
    ? null
    : progress.isOnHold
      ? t('repairs.onHoldTitle')
      : progress.nextTransitionAt
        ? formatRelative(progress.nextTransitionAt, now, language)
        : t('repairs.ready');

  return (
    <Card onPress={onPress} accessibilityLabel={`${repair.brand} ${repair.model}`}>
      <View style={{ gap: theme.spacing.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
          <View
            style={{
              width: 46,
              height: 46,
              borderRadius: theme.radii.md,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: theme.colors.surfaceElevated,
              borderWidth: 1,
              borderColor: theme.colors.border,
            }}
          >
            <Icon name={deviceIcon[repair.deviceType]} size={24} color="primary" />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text variant="bodyMedium" numberOfLines={1}>
              {repair.model}
            </Text>
            <Text variant="caption" color="textMuted">
              {showCustomer ? repair.customerName : repair.brand} · {t('repairs.ticket', { id: repair.id })}
            </Text>
          </View>
          <Badge label={t(`stages.${progress.currentStage}`)} tone={tone} dot />
        </View>

        {/* progress bar */}
        <View style={{ height: 6, borderRadius: 3, backgroundColor: theme.colors.surfaceSunken, overflow: 'hidden' }}>
          <LinearGradient
            colors={progress.isOnHold ? [theme.colors.warning, theme.colors.warning] : theme.colors.primaryGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={{ width: `${Math.max(4, progress.fraction * 100)}%`, height: '100%' }}
          />
        </View>

        {eta ? (
          <Text variant="caption" color="textMuted">
            {progress.isOnHold || progress.isCompleted ? eta : `${t('repairs.nextUpdate')} ${eta}`}
          </Text>
        ) : null}
      </View>
    </Card>
  );
}
