import { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';

import { useTheme } from '@/theme';
import { useT } from '@/i18n/useT';
import { Button, Input, Screen, StaggerItem, Text } from '@/components/ui';

export default function ForgotPassword() {
  const theme = useTheme();
  const { t } = useT();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  // Phase 4 wires Firebase sendPasswordResetEmail. For now show the confirmation.
  const handleSubmit = () => setSent(true);

  return (
    <Screen atmosphere="subtle" edges={['top', 'bottom']}>
      <View style={{ gap: theme.spacing.xl }}>
        <StaggerItem index={0}>
          <Text variant="display">{t('auth.resetPassword')}</Text>
        </StaggerItem>

        {sent ? (
          <StaggerItem index={1}>
            <Text variant="bodyLg" color="textMuted">
              {t('auth.resetSent')}
            </Text>
          </StaggerItem>
        ) : (
          <>
            <StaggerItem index={1}>
              <Input
                label={t('auth.email')}
                value={email}
                onChangeText={setEmail}
                placeholder="you@email.com"
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </StaggerItem>
            <StaggerItem index={2}>
              <Button title={t('auth.resetPassword')} fullWidth size="lg" onPress={handleSubmit} />
            </StaggerItem>
          </>
        )}

        <StaggerItem index={3}>
          <Button title={t('common.back')} variant="ghost" fullWidth onPress={() => router.back()} />
        </StaggerItem>
      </View>
    </Screen>
  );
}
