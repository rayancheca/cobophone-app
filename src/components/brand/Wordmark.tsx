import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { useTheme } from '@/theme';
import { Text } from '@/components/ui';
import { Icon } from '@/components/ui';

export interface WordmarkProps {
  size?: 'sm' | 'md' | 'lg';
  /** Render only the gradient app mark (no wordmark text). */
  markOnly?: boolean;
}

const MARK_SIZE = { sm: 28, md: 36, lg: 48 } as const;
const TEXT_VARIANT = { sm: 'heading', md: 'title', lg: 'display' } as const;

/** CoboPhone brand lockup: gradient app mark + two-tone wordmark. */
export function Wordmark({ size = 'md', markOnly = false }: WordmarkProps) {
  const theme = useTheme();
  const markSize = MARK_SIZE[size];

  const mark = (
    <LinearGradient
      colors={theme.colors.primaryGradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{
        width: markSize,
        height: markSize,
        borderRadius: markSize * 0.32,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Icon name="cellphone-wireless" size={markSize * 0.58} rawColor={theme.colors.textOnAccent} />
    </LinearGradient>
  );

  if (markOnly) return mark;

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }} accessibilityLabel="CoboPhone">
      {mark}
      <View style={{ flexDirection: 'row' }}>
        <Text variant={TEXT_VARIANT[size]} rawColor={theme.colors.primary}>
          Cobo
        </Text>
        <Text variant={TEXT_VARIANT[size]}>Phone</Text>
      </View>
    </View>
  );
}
