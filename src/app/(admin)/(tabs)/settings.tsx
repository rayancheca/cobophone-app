import { Switch, View } from 'react-native';
import Constants from 'expo-constants';

import { useTheme } from '@/theme';
import { useT } from '@/i18n/useT';
import { Button, Card, Input, Screen, ScreenHeader, StaggerItem, Text } from '@/components/ui';
import { AppearanceControls } from '@/components/settings/AppearanceControls';
import { useAuthStore } from '@/store/authStore';
import { useShopStore } from '@/store/shopStore';
import { BUSINESS } from '@/config/business';

export default function AdminSettings() {
  const theme = useTheme();
  const { t, language } = useT();
  const signOut = useAuthStore((s) => s.signOut);
  const version = Constants.expoConfig?.version ?? '1.0.0';

  const acceptingBookings = useShopStore((s) => s.acceptingBookings);
  const holiday = useShopStore((s) => s.holiday);
  const setAcceptingBookings = useShopStore((s) => s.setAcceptingBookings);
  const setHoliday = useShopStore((s) => s.setHoliday);

  return (
    <Screen>
      <StaggerItem index={0}>
        <ScreenHeader title={t('admin.settingsTitle')} />
      </StaggerItem>

      <StaggerItem index={1}>
        <View style={{ gap: theme.spacing.sm }}>
          <Text variant="overline" color="textMuted" uppercase>
            {t('admin.shopStatus')}
          </Text>
          <Card>
            <View style={{ gap: theme.spacing.lg }}>
              <ToggleRow
                label={t('admin.acceptingBookings')}
                value={acceptingBookings}
                onValueChange={setAcceptingBookings}
              />
              <View style={{ height: 1, backgroundColor: theme.colors.border }} />
              <ToggleRow
                label={t('admin.holidayBanner')}
                value={holiday.enabled}
                onValueChange={(v) => setHoliday(v)}
              />
              {holiday.enabled ? (
                <Input
                  label={t('admin.holidayMessage')}
                  value={holiday.message[language]}
                  onChangeText={(text) =>
                    setHoliday(true, { ...holiday.message, [language]: text })
                  }
                  multiline
                />
              ) : null}
            </View>
          </Card>
        </View>
      </StaggerItem>

      <StaggerItem index={2}>
        <View style={{ gap: theme.spacing.sm, marginTop: theme.spacing.xl }}>
          <Text variant="overline" color="textMuted" uppercase>
            {t('profile.preferences')}
          </Text>
          <Card>
            <AppearanceControls />
          </Card>
        </View>
      </StaggerItem>

      <StaggerItem index={3}>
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

function ToggleRow({
  label,
  value,
  onValueChange,
}: {
  label: string;
  value: boolean;
  onValueChange: (v: boolean) => void;
}) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: theme.spacing.md }}>
      <Text variant="bodyLg" style={{ flex: 1 }}>
        {label}
      </Text>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: theme.colors.surfaceSunken, true: theme.colors.primary }}
        thumbColor={theme.colors.textPrimary}
        ios_backgroundColor={theme.colors.surfaceSunken}
      />
    </View>
  );
}
