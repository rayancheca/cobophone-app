import { useT } from '@/i18n/useT';
import { Screen, ScreenHeader, StaggerItem } from '@/components/ui';

// Phase 7 replaces this with the searchable/filterable repair queue + controls.
export default function AdminRepairs() {
  const { t } = useT();
  return (
    <Screen>
      <StaggerItem index={0}>
        <ScreenHeader title={t('admin.queueTitle')} />
      </StaggerItem>
    </Screen>
  );
}
