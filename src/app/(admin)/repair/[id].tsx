import { useLocalSearchParams } from 'expo-router';

import { useT } from '@/i18n/useT';
import { Screen, ScreenHeader } from '@/components/ui';

// Phase 7 fills this with the full admin repair detail + workshop controls.
export default function AdminRepairDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useT();
  return (
    <Screen>
      <ScreenHeader title={t('admin.repairDetail')} subtitle={id} />
    </Screen>
  );
}
