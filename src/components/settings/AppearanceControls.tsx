import { View } from 'react-native';

import { useTheme, useThemePreference, type ThemePreference } from '@/theme';
import { useT } from '@/i18n/useT';
import { SegmentedControl, Text } from '@/components/ui';
import type { AppLanguage } from '@/i18n';

/** Theme + language toggles. Shared by Profile and admin Settings. */
export function AppearanceControls() {
  const theme = useTheme();
  const { preference, setPreference } = useThemePreference();
  const { t, language, setLanguage } = useT();

  return (
    <View style={{ gap: theme.spacing.lg }}>
      <View style={{ gap: theme.spacing.sm }}>
        <Text variant="caption" color="textMuted">
          {t('profile.theme')}
        </Text>
        <SegmentedControl<ThemePreference>
          value={preference}
          onChange={setPreference}
          options={[
            { label: t('profile.themeSystem'), value: 'system' },
            { label: t('profile.themeLight'), value: 'light' },
            { label: t('profile.themeDark'), value: 'dark' },
          ]}
        />
      </View>

      <View style={{ gap: theme.spacing.sm }}>
        <Text variant="caption" color="textMuted">
          {t('profile.language')}
        </Text>
        <SegmentedControl<AppLanguage>
          value={language}
          onChange={setLanguage}
          options={[
            { label: 'Español', value: 'es' },
            { label: 'English', value: 'en' },
          ]}
        />
      </View>
    </View>
  );
}
