import { Tabs } from 'expo-router';

import { useT } from '@/i18n/useT';
import { CustomTabBar } from '@/components/navigation/CustomTabBar';
import type { MCIName } from '@/components/ui';

const icons: Record<string, MCIName> = {
  home: 'home-variant',
  services: 'view-grid-outline',
  repairs: 'progress-wrench',
  profile: 'account-circle-outline',
};

export default function CustomerLayout() {
  const { t } = useT();
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} icons={icons} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="home" options={{ title: t('nav.home') }} />
      <Tabs.Screen name="services" options={{ title: t('nav.services') }} />
      <Tabs.Screen name="repairs" options={{ title: t('nav.myRepairs') }} />
      <Tabs.Screen name="profile" options={{ title: t('nav.profile') }} />
    </Tabs>
  );
}
