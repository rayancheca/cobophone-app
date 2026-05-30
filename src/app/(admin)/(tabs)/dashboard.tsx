import { View } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

import { useTheme } from '@/theme';
import { useT } from '@/i18n/useT';
import { Badge, Card, Icon, type MCIName, Screen, ScreenHeader, StaggerItem, Text } from '@/components/ui';
import { useDataStore } from '@/store/dataStore';
import { useNow } from '@/hooks/useNow';
import { deriveStageProgress } from '@/lib/repairProgress';
import { ALL_STAGES, computeAdminStats } from '@/lib/adminStats';
import { actionIcon, deviceIcon } from '@/lib/iconography';
import type { Repair, Stage } from '@/types';

export default function AdminDashboard() {
  const theme = useTheme();
  const { t } = useT();
  const now = useNow(10_000);
  const repairs = useDataStore((s) => s.repairs);
  const bookings = useDataStore((s) => s.bookings);

  const stats = computeAdminStats(repairs, bookings, now);
  const readyList = repairs.filter((r) => deriveStageProgress(r, now).currentStage === 'ready_for_pickup');
  const activeStages: Stage[] = ALL_STAGES.filter((s) => s !== 'completed');
  const maxCount = Math.max(1, ...activeStages.map((s) => stats.byStage[s]));

  const openRepair = (id: string) => router.push({ pathname: '/(admin)/repair/[id]', params: { id } });

  return (
    <Screen atmosphere="subtle">
      <StaggerItem index={0}>
        <ScreenHeader title={t('admin.dashboard')} subtitle={t('admin.today')} />
      </StaggerItem>

      <StaggerItem index={1}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.md }}>
          <StatTile label={t('admin.totalActive')} value={stats.totalActive} icon={actionIcon.wrench} />
          <StatTile label={t('admin.readyForPickup')} value={stats.ready} icon="package-variant" tone="success" />
          <StatTile label={t('admin.todaysBookings')} value={stats.pendingBookings} icon="calendar-clock" />
          <StatTile label={t('admin.completedThisWeek')} value={stats.completedThisWeek} icon="check-decagram" />
        </View>
      </StaggerItem>

      <StaggerItem index={2}>
        <View style={{ gap: theme.spacing.md, marginTop: theme.spacing.xl }}>
          <Text variant="overline" color="textMuted" uppercase>
            {t('admin.byStage')}
          </Text>
          <Card>
            <View style={{ gap: theme.spacing.md }}>
              {activeStages.map((stage) => (
                <View key={stage} style={{ gap: 6 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text variant="caption">{t(`stages.${stage}`)}</Text>
                    <Text variant="caption" color="textMuted">
                      {stats.byStage[stage]}
                    </Text>
                  </View>
                  <View style={{ height: 8, borderRadius: 4, backgroundColor: theme.colors.surfaceSunken, overflow: 'hidden' }}>
                    <LinearGradient
                      colors={theme.colors.primaryGradient}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={{ width: `${(stats.byStage[stage] / maxCount) * 100}%`, height: '100%' }}
                    />
                  </View>
                </View>
              ))}
            </View>
          </Card>
        </View>
      </StaggerItem>

      <StaggerItem index={3}>
        <View style={{ gap: theme.spacing.md, marginTop: theme.spacing.xl }}>
          <Text variant="overline" color="textMuted" uppercase>
            {t('admin.readyForPickup')}
          </Text>
          {readyList.length === 0 ? (
            <Card>
              <Text variant="body" color="textMuted">
                {t('empty.queue')}
              </Text>
            </Card>
          ) : (
            <Card padding="none" style={{ paddingHorizontal: theme.spacing.lg }}>
              {readyList.map((r) => (
                <PickupRow key={r.id} repair={r} onPress={() => openRepair(r.id)} />
              ))}
            </Card>
          )}
        </View>
      </StaggerItem>
    </Screen>
  );
}

function StatTile({
  label,
  value,
  icon,
  tone = 'primary',
}: {
  label: string;
  value: number;
  icon: MCIName;
  tone?: 'primary' | 'success';
}) {
  const theme = useTheme();
  const accent = tone === 'success' ? theme.colors.success : theme.colors.primary;
  return (
    <Card style={{ width: '47%' }} padding="base">
      <View style={{ gap: theme.spacing.sm }}>
        <Icon name={icon} size={22} rawColor={accent} />
        <Text variant="numeric">{value}</Text>
        <Text variant="caption" color="textMuted" numberOfLines={1}>
          {label}
        </Text>
      </View>
    </Card>
  );
}

function PickupRow({ repair, onPress }: { repair: Repair; onPress: () => void }) {
  const theme = useTheme();
  const { t } = useT();
  return (
    <View>
      <Card variant="outline" onPress={onPress} padding="none" style={{ borderWidth: 0 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md, paddingVertical: 12 }}>
          <Icon name={deviceIcon[repair.deviceType]} size={22} color="primary" />
          <View style={{ flex: 1 }}>
            <Text variant="bodyMedium" numberOfLines={1}>
              {repair.model}
            </Text>
            <Text variant="caption" color="textMuted">
              {repair.customerName} · {t('repairs.ticket', { id: repair.id })}
            </Text>
          </View>
          <Badge label={t('stages.ready_for_pickup')} tone="success" dot />
        </View>
      </Card>
    </View>
  );
}
