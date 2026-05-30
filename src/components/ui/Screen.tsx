import { type ReactNode } from 'react';
import { ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { useTheme } from '@/theme';
import { AtmosphereBackground } from './AtmosphereBackground';

export interface ScreenProps {
  children: ReactNode;
  scroll?: boolean;
  atmosphere?: boolean | 'subtle';
  padded?: boolean;
  edges?: readonly Edge[];
  contentStyle?: StyleProp<ViewStyle>;
  footer?: ReactNode;
}

/**
 * Standard screen frame: safe-area, themed background, optional atmosphere,
 * and an optional scroll container with the standard gutter.
 */
export function Screen({
  children,
  scroll = true,
  atmosphere = false,
  padded = true,
  edges = ['top'],
  contentStyle,
  footer,
}: ScreenProps) {
  const theme = useTheme();

  const padding: ViewStyle = padded
    ? { paddingHorizontal: theme.spacing.gutter, paddingBottom: theme.spacing['3xl'] }
    : {};

  const body = scroll ? (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={[{ paddingTop: theme.spacing.lg }, padding, contentStyle]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[{ flex: 1, paddingTop: theme.spacing.lg }, padding, contentStyle]}>{children}</View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />
      {atmosphere ? <AtmosphereBackground variant={atmosphere === 'subtle' ? 'subtle' : 'hero'} /> : null}
      <SafeAreaView style={{ flex: 1 }} edges={edges}>
        {body}
        {footer ? <View style={{ paddingHorizontal: theme.spacing.gutter }}>{footer}</View> : null}
      </SafeAreaView>
    </View>
  );
}
