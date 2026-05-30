import { Stack } from 'expo-router';

/** Admin stack: the tab shell + detail screens (added in Phase 7). */
export default function AdminStackLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="repair/[id]" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="booking/[id]" options={{ animation: 'slide_from_right' }} />
    </Stack>
  );
}
