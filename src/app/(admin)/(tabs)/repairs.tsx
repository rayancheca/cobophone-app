import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { router } from 'expo-router';

import { useTheme } from '@/theme';
import { useT } from '@/i18n/useT';
import { Chip, EmptyState, Icon, Input, Screen, ScreenHeader, StaggerItem } from '@/components/ui';
import { RepairListCard } from '@/components/repair/RepairListCard';
import { useDataStore } from '@/store/dataStore';
import { useNow } from '@/hooks/useNow';
import { deriveStageProgress } from '@/lib/repairProgress';
import { actionIcon } from '@/lib/iconography';
import { ALL_STAGES } from '@/lib/adminStats';
import type { Stage } from '@/types';

type Filter = 'all' | Stage;

export default function AdminRepairs() {
  const theme = useTheme();
  const { t } = useT();
  const now = useNow(10_000);
  const repairs = useDataStore((s) => s.repairs);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const q = query.trim().toLowerCase();
  const filtered = repairs.filter((r) => {
    const stage = deriveStageProgress(r, now).currentStage;
    if (filter !== 'all' && stage !== filter) return false;
    if (!q) return true;
    return (
      r.id.toLowerCase().includes(q) ||
      r.customerName.toLowerCase().includes(q) ||
      r.model.toLowerCase().includes(q) ||
      r.brand.toLowerCase().includes(q)
    );
  });

  const filters: Filter[] = ['all', ...ALL_STAGES];

  return (
    <Screen>
      <StaggerItem index={0}>
        <ScreenHeader title={t('admin.queueTitle')} />
      </StaggerItem>

      <StaggerItem index={1}>
        <View style={{ marginBottom: theme.spacing.md }}>
          <Input
            value={query}
            onChangeText={setQuery}
            placeholder={t('admin.search')}
            leftIcon={<Icon name={actionIcon.search} size={20} color="textMuted" />}
            autoCapitalize="none"
          />
        </View>
      </StaggerItem>

      <StaggerItem index={2}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: theme.spacing.sm, paddingBottom: theme.spacing.md }}
        >
          {filters.map((f) => (
            <Chip
              key={f}
              label={f === 'all' ? t('admin.filterAll') : t(`stages.${f}`)}
              selected={filter === f}
              onPress={() => setFilter(f)}
            />
          ))}
        </ScrollView>
      </StaggerItem>

      {filtered.length === 0 ? (
        <StaggerItem index={3}>
          <EmptyState icon="clipboard-search-outline" title={t('empty.queue')} />
        </StaggerItem>
      ) : (
        <View style={{ gap: theme.spacing.md }}>
          {filtered.map((repair, i) => (
            <StaggerItem key={repair.id} index={3 + i}>
              <RepairListCard
                repair={repair}
                now={now}
                showCustomer
                onPress={() => router.push({ pathname: '/(admin)/repair/[id]', params: { id: repair.id } })}
              />
            </StaggerItem>
          ))}
        </View>
      )}
    </Screen>
  );
}
