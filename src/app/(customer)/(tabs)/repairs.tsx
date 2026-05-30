import { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';

import { useTheme } from '@/theme';
import { useT } from '@/i18n/useT';
import { EmptyState, Screen, ScreenHeader, SegmentedControl, StaggerItem } from '@/components/ui';
import { RepairListCard } from '@/components/repair/RepairListCard';
import { useAuthStore } from '@/store/authStore';
import { useDataStore } from '@/store/dataStore';
import { useNow } from '@/hooks/useNow';
import { deriveStageProgress } from '@/lib/repairProgress';

type Tab = 'active' | 'history';

export default function MyRepairs() {
  const theme = useTheme();
  const { t } = useT();
  const now = useNow(5000);
  const [tab, setTab] = useState<Tab>('active');
  const user = useAuthStore((s) => s.user);
  const repairs = useDataStore((s) => s.repairs);

  const mine = repairs.filter((r) => r.customerUid === user?.uid);
  const filtered = mine.filter((r) => {
    const isCompleted = deriveStageProgress(r, now).currentStage === 'completed';
    return tab === 'active' ? !isCompleted : isCompleted;
  });

  return (
    <Screen>
      <StaggerItem index={0}>
        <ScreenHeader title={t('repairs.title')} />
      </StaggerItem>

      <StaggerItem index={1}>
        <View style={{ marginBottom: theme.spacing.lg }}>
          <SegmentedControl<Tab>
            value={tab}
            onChange={setTab}
            options={[
              { label: t('repairs.active'), value: 'active' },
              { label: t('repairs.history'), value: 'history' },
            ]}
          />
        </View>
      </StaggerItem>

      {filtered.length === 0 ? (
        <StaggerItem index={2}>
          <EmptyState
            icon="progress-wrench"
            title={t('repairs.empty')}
            body={t('repairs.emptyBody')}
            actionLabel={t('common.repairMyDevice')}
            onAction={() => router.push('/(customer)/(tabs)/services')}
          />
        </StaggerItem>
      ) : (
        <View style={{ gap: theme.spacing.md }}>
          {filtered.map((repair, i) => (
            <StaggerItem key={repair.id} index={2 + i}>
              <RepairListCard
                repair={repair}
                now={now}
                onPress={() => router.push({ pathname: '/(customer)/repair/[id]', params: { id: repair.id } })}
              />
            </StaggerItem>
          ))}
        </View>
      )}
    </Screen>
  );
}
