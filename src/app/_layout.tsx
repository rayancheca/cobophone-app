import { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider as NavThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

import '@/i18n';
import { hydrateLanguage } from '@/i18n';
import { ThemeProvider, useAppFonts, useTheme } from '@/theme';
import { useAuthStore } from '@/store/authStore';
import { useAuthRedirect } from '@/store/useAuthRedirect';
import { useDataStore } from '@/store/dataStore';
import { useShopStore } from '@/store/shopStore';

void SplashScreen.preventAutoHideAsync().catch(() => {});

/** Gate first render on fonts + persisted-language hydration. */
function useBootstrap(): boolean {
  const [fontsLoaded, fontError] = useAppFonts();
  const [langReady, setLangReady] = useState(false);

  useEffect(() => {
    hydrateLanguage().finally(() => setLangReady(true));
  }, []);

  const ready = (fontsLoaded || !!fontError) && langReady;

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  return ready;
}

function RootContent() {
  const ready = useBootstrap();
  const theme = useTheme();
  const hydrateAuth = useAuthStore((s) => s.hydrate);
  const hydrateData = useDataStore((s) => s.hydrate);
  const hydrateShop = useShopStore((s) => s.hydrate);

  useEffect(() => {
    void hydrateAuth();
    hydrateData();
    void hydrateShop();
  }, [hydrateAuth, hydrateData, hydrateShop]);

  useAuthRedirect();

  if (!ready) return null; // native splash stays visible

  return (
    <NavThemeProvider value={theme.isDark ? DarkTheme : DefaultTheme}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.colors.background },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(customer)" />
        <Stack.Screen name="(admin)" />
        <Stack.Screen name="dev/components" options={{ presentation: 'modal' }} />
      </Stack>
    </NavThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <RootContent />
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
