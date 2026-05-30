import { View } from 'react-native';

import { useTheme } from '@/theme';
import { LoadingState, Screen } from '@/components/ui';
import { Wordmark } from '@/components/brand/Wordmark';

/**
 * Entry splash. The auth gate (root layout) immediately redirects to the
 * correct group; this is only visible for a frame during that decision.
 */
export default function Index() {
  const theme = useTheme();
  return (
    <Screen scroll={false} atmosphere padded={false} edges={[]}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: theme.spacing['2xl'] }}>
        <Wordmark size="lg" />
        <LoadingState variant="gear" />
      </View>
    </Screen>
  );
}
