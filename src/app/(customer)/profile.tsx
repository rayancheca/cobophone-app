import { View } from 'react-native';
import Constants from 'expo-constants';

import { useTheme } from '@/theme';
import { useT } from '@/i18n/useT';
import { Button, Card, Icon, ListRow, Screen, ScreenHeader, StaggerItem, Text } from '@/components/ui';
import { AppearanceControls } from '@/components/settings/AppearanceControls';
import { useAuthStore } from '@/store/authStore';
import { contact } from '@/lib/contact';
import { BUSINESS } from '@/config/business';

export default function Profile() {
  const theme = useTheme();
  const { t } = useT();
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);
  const version = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <Screen>
      <StaggerItem index={0}>
        <ScreenHeader title={t('profile.title')} />
      </StaggerItem>

      <StaggerItem index={1}>
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.base }}>
          <View
            style={{
              width: 56,
              height: 56,
              borderRadius: theme.radii.pill,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: theme.colors.primarySoft,
            }}
          >
            <Icon name="account" size={30} color="primary" />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text variant="heading">{user?.displayName ?? t('home.greetingGuest')}</Text>
            <Text variant="caption" color="textMuted">
              {user?.email ?? ''}
            </Text>
          </View>
        </Card>
      </StaggerItem>

      <StaggerItem index={2}>
        <View style={{ gap: theme.spacing.sm, marginTop: theme.spacing.lg }}>
          <Text variant="overline" color="textMuted" uppercase>
            {t('profile.preferences')}
          </Text>
          <Card>
            <AppearanceControls />
          </Card>
        </View>
      </StaggerItem>

      <StaggerItem index={3}>
        <View style={{ gap: theme.spacing.sm, marginTop: theme.spacing.lg }}>
          <Text variant="overline" color="textMuted" uppercase>
            {t('profile.links')}
          </Text>
          <Card padding="none" style={{ paddingHorizontal: theme.spacing.lg }}>
            <ListRow icon="storefront-outline" label={t('profile.aboutShop')} onPress={contact.website} />
            <ListRow icon="web" label={t('common.website')} value="cobophone.es" onPress={contact.website} />
            <ListRow icon="shield-lock-outline" label={t('profile.privacy')} onPress={contact.privacy} />
          </Card>
        </View>
      </StaggerItem>

      <StaggerItem index={4}>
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
