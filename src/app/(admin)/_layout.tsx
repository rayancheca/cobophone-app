import { Tabs } from 'expo-router';

import { useT } from '@/i18n/useT';
import { CustomTabBar } from '@/components/navigation/CustomTabBar';
import type { MCIName } from '@/components/ui';

const icons: Record<string, MCIName> = {
  dashboard: 'view-dashboard-outline',
  repairs: 'wrench-outline',
  bookings: 'calendar-clock-outline',
  settings: 'cog-outline',
};

export default function AdminLayout() {
  const { t } = useT();
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} icons={icons} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="dashboard" options={{ title: t('nav.dashboard') }} />
      <Tabs.Screen name="repairs" options={{ title: t('nav.repairs') }} />
      <Tabs.Screen name="bookings" options={{ title: t('nav.bookings') }} />
      <Tabs.Screen name="settings" options={{ title: t('nav.settings') }} />
    </Tabs>
  );
}
