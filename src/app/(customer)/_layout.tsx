import { Stack } from 'expo-router';

/** Customer stack: the tab shell + detail/booking screens that push over it. */
export default function CustomerStackLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="service-detail" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="book" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
      <Stack.Screen name="repair/[id]" options={{ animation: 'slide_from_right' }} />
    </Stack>
  );
}
