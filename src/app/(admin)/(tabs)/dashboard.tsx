import { useT } from '@/i18n/useT';
import { Screen, ScreenHeader, StaggerItem } from '@/components/ui';

// Phase 7 replaces this with live stats, stage distribution and pickup list.
export default function AdminDashboard() {
  const { t } = useT();
  return (
    <Screen atmosphere="subtle">
      <StaggerItem index={0}>
        <ScreenHeader title={t('admin.dashboard')} subtitle={t('admin.today')} />
      </StaggerItem>
    </Screen>
  );
}
