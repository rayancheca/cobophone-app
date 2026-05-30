import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';

import { useTheme } from '@/theme';
import { useT } from '@/i18n/useT';
import { Button, Screen, Sheet, StaggerItem, Text } from '@/components/ui';
import { Wordmark } from '@/components/brand/Wordmark';
import { useAuthStore } from '@/store/authStore';

export default function Welcome() {
  const theme = useTheme();
  const { t } = useT();
  const devSignInAs = useAuthStore((s) => s.devSignInAs);
  const [devOpen, setDevOpen] = useState(false);

  return (
    <Screen scroll={false} atmosphere padded edges={['top', 'bottom']}>
      <View style={{ flex: 1, justifyContent: 'space-between', paddingVertical: theme.spacing.xl }}>
        <StaggerItem index={0}>
          {/* Hidden dev affordance: long-press the wordmark (DEV builds only)
              to open the role switcher and enter either shell without auth. */}
          <Pressable
            onLongPress={__DEV__ ? () => setDevOpen(true) : undefined}
            delayLongPress={600}
            accessibilityRole="image"
            accessibilityLabel={t('common.appName')}
          >
            <Wordmark size="md" />
          </Pressable>
        </StaggerItem>

        <View style={{ gap: theme.spacing.lg }}>
          <StaggerItem index={1}>
            <Text variant="displayXl">{t('auth.welcomeTitle')}</Text>
          </StaggerItem>
          <StaggerItem index={2}>
            <Text variant="bodyLg" color="textMuted">
              {t('auth.welcomeSubtitle')}
            </Text>
          </StaggerItem>
        </View>

        <StaggerItem index={3}>
          <View style={{ gap: theme.spacing.md }}>
            <Button
              title={t('auth.getStarted')}
              fullWidth
              size="lg"
              onPress={() => router.push('/(auth)/register')}
            />
            <Button
              title={t('auth.iHaveAccount')}
              variant="ghost"
              fullWidth
              onPress={() => router.push('/(auth)/login')}
            />
          </View>
        </StaggerItem>
      </View>

      {__DEV__ ? (
        <Sheet visible={devOpen} onClose={() => setDevOpen(false)} title={t('dev.roleSwitcher')}>
          <Button
            title={t('dev.enterAsCustomer')}
            fullWidth
            onPress={() => {
              setDevOpen(false);
              devSignInAs('customer');
            }}
          />
          <Button
            title={t('dev.enterAsAdmin')}
            variant="secondary"
            fullWidth
            onPress={() => {
              setDevOpen(false);
              devSignInAs('admin');
            }}
          />
        </Sheet>
      ) : null}
    </Screen>
  );
}
