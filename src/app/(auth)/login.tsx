import { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';

import { useTheme } from '@/theme';
import { useT } from '@/i18n/useT';
import { Button, Icon, Input, Screen, StaggerItem, Text } from '@/components/ui';
import { useAuthStore } from '@/store/authStore';

export default function Login() {
  const theme = useTheme();
  const { t } = useT();
  const devSignInAs = useAuthStore((s) => s.devSignInAs);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Phase 4 wires Firebase Auth here. In dev, submit enters the customer shell.
  const handleSubmit = () => {
    if (__DEV__) devSignInAs('customer');
  };

  return (
    <Screen atmosphere="subtle" edges={['top', 'bottom']}>
      <View style={{ gap: theme.spacing.xl }}>
        <StaggerItem index={0}>
          <Text variant="display">{t('auth.login')}</Text>
        </StaggerItem>

        <StaggerItem index={1}>
          <View style={{ gap: theme.spacing.md }}>
            <Button
              title={t('auth.continueWithApple')}
              variant="secondary"
              fullWidth
              leftIcon={<Icon name="apple" size={20} />}
              onPress={handleSubmit}
            />
            <Button
              title={t('auth.continueWithGoogle')}
              variant="secondary"
              fullWidth
              leftIcon={<Icon name="google" size={18} />}
              onPress={handleSubmit}
            />
            <Text variant="caption" color="textMuted" align="center">
              {t('auth.orEmail')}
            </Text>
          </View>
        </StaggerItem>

        <StaggerItem index={2}>
          <View style={{ gap: theme.spacing.md }}>
            <Input
              label={t('auth.email')}
              value={email}
              onChangeText={setEmail}
              placeholder="you@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
            />
            <Input
              label={t('auth.password')}
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              secureTextEntry
            />
            <Text
              variant="caption"
              color="primary"
              align="right"
              onPress={() => router.push('/(auth)/forgot-password')}
            >
              {t('auth.forgotPassword')}
            </Text>
          </View>
        </StaggerItem>

        <StaggerItem index={3}>
          <Button title={t('auth.login')} fullWidth size="lg" onPress={handleSubmit} />
        </StaggerItem>

        <StaggerItem index={4}>
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6 }}>
            <Text variant="body" color="textMuted">
              {t('auth.noAccount')}
            </Text>
            <Text variant="bodyMedium" color="primary" onPress={() => router.replace('/(auth)/register')}>
              {t('auth.register')}
            </Text>
          </View>
        </StaggerItem>
      </View>
    </Screen>
  );
}
