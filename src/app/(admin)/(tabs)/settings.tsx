import { View } from 'react-native';
import Constants from 'expo-constants';

import { useTheme } from '@/theme';
import { useT } from '@/i18n/useT';
import { Button, Card, Screen, ScreenHeader, StaggerItem, Text } from '@/components/ui';
import { AppearanceControls } from '@/components/settings/AppearanceControls';
import { useAuthStore } from '@/store/authStore';
import { BUSINESS } from '@/config/business';

// Phase 7 adds shop-status controls (accepting bookings, holiday banner).
export default function AdminSettings() {
  const theme = useTheme();
  const { t } = useT();
  const signOut = useAuthStore((s) => s.signOut);
  const version = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <Screen>
      <StaggerItem index={0}>
        <ScreenHeader title={t('admin.settingsTitle')} />
      </StaggerItem>
      <StaggerItem index={1}>
        <Card>
          <AppearanceControls />
        </Card>
      </StaggerItem>
      <StaggerItem index={2}>
        <View style={{ gap: theme.spacing.md, marginTop: theme.spacing.xl }}>
          <Button title={t('common.signOut')} variant="secondary" fullWidth onPress={signOut} />
          <Text variant="caption" color="textMuted" align="center">
            {BUSINESS.name} · {t('profile.version')} {version}
          </Text>
        </View>
      </StaggerItem>
    </Screen>
  );
}
