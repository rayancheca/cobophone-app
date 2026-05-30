import { useState } from 'react';
import { View } from 'react-native';
import { Redirect, Stack } from 'expo-router';

import { useTheme } from '@/theme';
import {
  Badge,
  Button,
  Card,
  Chip,
  EmptyState,
  Icon,
  Input,
  LoadingState,
  Screen,
  SegmentedControl,
  Sheet,
  Text,
} from '@/components/ui';
import { AppearanceControls } from '@/components/settings/AppearanceControls';
import { Wordmark } from '@/components/brand/Wordmark';
import { deviceIcon } from '@/lib/iconography';
import type { DeviceType } from '@/types';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const theme = useTheme();
  return (
    <View style={{ gap: theme.spacing.md }}>
      <Text variant="overline" color="textMuted" uppercase>
        {title}
      </Text>
      {children}
    </View>
  );
}

const DEVICES: DeviceType[] = ['phone', 'tablet', 'smartwatch', 'laptop', 'console', 'controller', 'tv', 'scooter'];

export default function ComponentGallery() {
  const theme = useTheme();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [chip, setChip] = useState('screen');
  const [seg, setSeg] = useState<'a' | 'b' | 'c'>('a');

  if (!__DEV__) return <Redirect href="/" />;

  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: 'Component gallery' }} />
      <Screen atmosphere="subtle">
        <View style={{ gap: theme.spacing['2xl'] }}>
          <Wordmark size="md" />

          <Section title="Appearance">
            <Card>
              <AppearanceControls />
            </Card>
          </Section>

          <Section title="Typography">
            <Card style={{ gap: 6 }}>
              <Text variant="displayXl">Display XL</Text>
              <Text variant="display">Display</Text>
              <Text variant="title">Title</Text>
              <Text variant="heading">Heading</Text>
              <Text variant="bodyLg">Body large — readable paragraph text.</Text>
              <Text variant="body">Body — readable paragraph text.</Text>
              <Text variant="caption" color="textMuted">
                Caption muted
              </Text>
              <Text variant="numeric">€129.00</Text>
            </Card>
          </Section>

          <Section title="Buttons">
            <View style={{ gap: theme.spacing.md }}>
              <Button title="Primary" onPress={() => {}} fullWidth />
              <Button title="Secondary" variant="secondary" onPress={() => {}} fullWidth />
              <Button title="Ghost" variant="ghost" onPress={() => {}} fullWidth />
              <Button title="Danger" variant="danger" onPress={() => {}} fullWidth />
              <Button title="Loading" loading onPress={() => {}} fullWidth />
              <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
                <Button title="Small" size="sm" onPress={() => {}} />
                <Button title="Large" size="lg" onPress={() => {}} />
              </View>
            </View>
          </Section>

          <Section title="Badges">
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
              <Badge label="Neutral" tone="neutral" />
              <Badge label="Primary" tone="primary" dot />
              <Badge label="Ready" tone="success" dot />
              <Badge label="On hold" tone="warning" />
              <Badge label="Danger" tone="danger" solid />
            </View>
          </Section>

          <Section title="Chips">
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
              {['screen', 'battery', 'camera', 'charging_port'].map((c) => (
                <Chip key={c} label={c} selected={chip === c} onPress={() => setChip(c)} />
              ))}
            </View>
          </Section>

          <Section title="Segmented control">
            <SegmentedControl
              value={seg}
              onChange={setSeg}
              options={[
                { label: 'One', value: 'a' },
                { label: 'Two', value: 'b' },
                { label: 'Three', value: 'c' },
              ]}
            />
          </Section>

          <Section title="Inputs">
            <View style={{ gap: theme.spacing.md }}>
              <Input label="Email" placeholder="you@email.com" keyboardType="email-address" />
              <Input label="With error" placeholder="…" error="This field is required." />
              <Input label="Notes" placeholder="Type here" multiline />
            </View>
          </Section>

          <Section title="Loading states">
            <Card style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
              <LoadingState variant="van" label="van" />
              <LoadingState variant="gear" label="gear" />
              <LoadingState variant="dots" label="dots" />
            </Card>
          </Section>

          <Section title="Cards & depth">
            <View style={{ gap: theme.spacing.md }}>
              <Card variant="default">
                <Text>Default card</Text>
              </Card>
              <Card variant="elevated">
                <Text>Elevated card</Text>
              </Card>
              <Card glow>
                <Text>Glow card</Text>
              </Card>
            </View>
          </Section>

          <Section title="Icons">
            <Card style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.lg }}>
              {DEVICES.map((d) => (
                <Icon key={d} name={deviceIcon[d]} size={28} color="primary" />
              ))}
            </Card>
          </Section>

          <Section title="Empty state">
            <Card padding="none">
              <EmptyState
                icon="cellphone-wireless"
                title="No active repairs"
                body="Book a drop-off and watch it move through the workshop."
                actionLabel="Repair my device"
                onAction={() => {}}
              />
            </Card>
          </Section>

          <Section title="Sheet">
            <Button title="Open sheet" variant="secondary" onPress={() => setSheetOpen(true)} />
          </Section>
        </View>
      </Screen>

      <Sheet visible={sheetOpen} onClose={() => setSheetOpen(false)} title="Example sheet">
        <Text variant="body" color="textMuted">
          A bottom sheet with a slide-up entrance and tappable scrim.
        </Text>
        <Button title="Got it" fullWidth onPress={() => setSheetOpen(false)} />
      </Sheet>
    </>
  );
}
