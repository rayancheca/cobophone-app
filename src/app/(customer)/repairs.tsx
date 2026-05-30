import { useT } from '@/i18n/useT';
import { EmptyState, Screen, ScreenHeader, StaggerItem } from '@/components/ui';

// Phase 3 + 6 replace this with the live repair list + animated van tracker.
export default function MyRepairs() {
  const { t } = useT();
  return (
    <Screen>
      <StaggerItem index={0}>
        <ScreenHeader title={t('repairs.title')} />
      </StaggerItem>
      <StaggerItem index={1}>
        <EmptyState icon="progress-wrench" title={t('repairs.empty')} body={t('repairs.emptyBody')} />
      </StaggerItem>
    </Screen>
  );
}
