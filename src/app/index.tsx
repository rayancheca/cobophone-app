import { View } from 'react-native';
import { router } from 'expo-router';

import { useTheme } from '@/theme';
import { useT } from '@/i18n/useT';
import { Badge, Button, Card, Screen, StaggerItem, Text } from '@/components/ui';
import { Wordmark } from '@/components/brand/Wordmark';
import { AppearanceControls } from '@/components/settings/AppearanceControls';

/**
 * Phase 1 placeholder home. Demonstrates the theme system, i18n toggles and
 * the base UI kit. Phase 2 replaces this with the auth gate + role routing.
 */
export default function Home() {
  const theme = useTheme();
  const { t } = useT();

  return (
    <Screen atmosphere>
      <View style={{ gap: theme.spacing.xl }}>
        <StaggerItem index={0}>
          <Wordmark size="lg" />
        </StaggerItem>

        <StaggerItem index={1}>
          <View style={{ gap: theme.spacing.sm }}>
            <Text variant="displayXl">{t('home.heroTitle')}</Text>
            <Text variant="bodyLg" color="textMuted">
              {t('common.tagline')}
            </Text>
          </View>
        </StaggerItem>

        <StaggerItem index={2}>
          <Card glow padding="xl">
            <View style={{ gap: theme.spacing.base }}>
              <Badge label={t('common.appName')} tone="primary" dot />
              <Text variant="title">{t('auth.welcomeTitle')}</Text>
              <Text variant="body" color="textMuted">
                {t('auth.welcomeSubtitle')}
              </Text>
              <Button title={t('common.repairMyDevice')} fullWidth onPress={() => {}} />
            </View>
          </Card>
        </StaggerItem>

        <StaggerItem index={3}>
          <Card>
            <AppearanceControls />
          </Card>
        </StaggerItem>

        {__DEV__ ? (
          <StaggerItem index={4}>
            <Button title={t('dev.title')} variant="ghost" onPress={() => router.push('/dev/components')} />
          </StaggerItem>
        ) : null}
      </View>
    </Screen>
  );
}
