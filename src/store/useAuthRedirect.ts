import { useEffect } from 'react';
import { useRouter, useSegments } from 'expo-router';

import { useAuthStore } from './authStore';

/**
 * Role-based route guard. Redirects:
 *  - unauthenticated → (auth)
 *  - authenticated customer → (customer)
 *  - authenticated admin → (admin)
 *
 * The `dev` group (component gallery) is never redirected away from.
 */
export function useAuthRedirect(): void {
  const segments = useSegments();
  const router = useRouter();
  const status = useAuthStore((s) => s.status);
  const role = useAuthStore((s) => s.user?.role ?? null);

  useEffect(() => {
    if (status === 'loading') return;

    const group = segments[0];
    if (group === 'dev') return;

    const inAuth = group === '(auth)';

    if (status === 'unauthenticated') {
      if (!inAuth) router.replace('/(auth)/welcome');
      return;
    }

    const target = role === 'admin' ? '(admin)' : '(customer)';
    if (group !== target) {
      router.replace(role === 'admin' ? '/(admin)/(tabs)/dashboard' : '/(customer)/(tabs)/home');
    }
  }, [status, role, segments, router]);
}
