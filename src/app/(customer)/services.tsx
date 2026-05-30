import { useT } from '@/i18n/useT';
import { Screen, ScreenHeader, StaggerItem } from '@/components/ui';

// Phase 3 + 5 replace this with device → brand → model → repair browsing.
export default function Services() {
  const { t } = useT();
  return (
    <Screen>
      <StaggerItem index={0}>
        <ScreenHeader title={t('services.title')} subtitle={t('services.subtitle')} />
      </StaggerItem>
    </Screen>
  );
}
