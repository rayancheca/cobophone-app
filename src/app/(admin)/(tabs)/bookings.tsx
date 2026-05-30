import { useT } from '@/i18n/useT';
import { EmptyState, Screen, ScreenHeader, StaggerItem } from '@/components/ui';

// Phase 7 replaces this with booking confirm/cancel and convert-to-repair.
export default function AdminBookings() {
  const { t } = useT();
  return (
    <Screen>
      <StaggerItem index={0}>
        <ScreenHeader title={t('admin.bookingsTitle')} />
      </StaggerItem>
      <StaggerItem index={1}>
        <EmptyState icon="calendar-blank-outline" title={t('empty.bookings')} />
      </StaggerItem>
    </Screen>
  );
}
