import { View } from 'react-native';

import { useTheme } from '@/theme';
import { useT } from '@/i18n/useT';
import { Card, Screen, ScreenHeader, StaggerItem, Text } from '@/components/ui';
import { Wordmark } from '@/components/brand/Wordmark';

// Phase 3 replaces this with the full customer home (hero, quick services,
// live mini-tracker, store hours, contact actions).
export default function CustomerHome() {
  const theme = useTheme();
  const { t } = useT();
  return (
    <Screen atmosphere>
      <StaggerItem index={0}>
        <View style={{ marginBottom: theme.spacing.lg }}>
          <Wordmark size="sm" />
        </View>
      </StaggerItem>
      <StaggerItem index={1}>
        <ScreenHeader title={t('home.heroTitle')} subtitle={t('common.tagline')} />
      </StaggerItem>
      <StaggerItem index={2}>
        <Card glow>
          <Text variant="body" color="textMuted">
            {t('home.noActiveRepairBody')}
          </Text>
        </Card>
      </StaggerItem>
    </Screen>
  );
}
