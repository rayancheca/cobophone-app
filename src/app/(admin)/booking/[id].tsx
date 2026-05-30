import { useLocalSearchParams } from 'expo-router';

import { useT } from '@/i18n/useT';
import { Screen, ScreenHeader } from '@/components/ui';

// Phase 7 fills this with booking detail + confirm/cancel/convert actions.
export default function AdminBookingDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useT();
  return (
    <Screen>
      <ScreenHeader title={t('admin.bookingsTitle')} subtitle={id} />
    </Screen>
  );
}
