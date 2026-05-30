import { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';

import { useTheme } from '@/theme';
import { useT } from '@/i18n/useT';
import { Button, Input, Screen, StaggerItem, Text } from '@/components/ui';
import { useAuthStore } from '@/store/authStore';

export default function Register() {
  const theme = useTheme();
  const { t } = useT();
  const devSignInAs = useAuthStore((s) => s.devSignInAs);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  // Phase 4 wires Firebase createUser + users/{uid} doc. Dev enters the shell.
  const handleSubmit = () => {
    if (__DEV__) devSignInAs('customer');
  };

  return (
    <Screen atmosphere="subtle" edges={['top', 'bottom']}>
      <View style={{ gap: theme.spacing.xl }}>
        <StaggerItem index={0}>
          <Text variant="display">{t('auth.register')}</Text>
        </StaggerItem>

        <StaggerItem index={1}>
          <View style={{ gap: theme.spacing.md }}>
            <Input label={t('auth.name')} value={name} onChangeText={setName} placeholder="Rayan" autoComplete="name" />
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
              label={t('auth.phone')}
              value={phone}
              onChangeText={setPhone}
              placeholder="+34 600 000 000"
              keyboardType="phone-pad"
            />
            <Input
              label={t('auth.password')}
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              secureTextEntry
            />
          </View>
        </StaggerItem>

        <StaggerItem index={2}>
          <Button title={t('auth.register')} fullWidth size="lg" onPress={handleSubmit} />
        </StaggerItem>

        <StaggerItem index={3}>
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6 }}>
            <Text variant="body" color="textMuted">
              {t('auth.haveAccount')}
            </Text>
            <Text variant="bodyMedium" color="primary" onPress={() => router.replace('/(auth)/login')}>
              {t('auth.login')}
            </Text>
          </View>
        </StaggerItem>
      </View>
    </Screen>
  );
}
