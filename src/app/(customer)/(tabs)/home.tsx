import { View } from 'react-native';
import { router } from 'expo-router';

import { useTheme } from '@/theme';
import { useT } from '@/i18n/useT';
import { Badge, Button, Card, Icon, PressableScale, Screen, StaggerItem, Text } from '@/components/ui';
import { Wordmark } from '@/components/brand/Wordmark';
import { RepairTracker } from '@/components/repair/RepairTracker';
import { useAuthStore } from '@/store/authStore';
import { useDataStore } from '@/store/dataStore';
import { useShopStore } from '@/store/shopStore';
import { useNow } from '@/hooks/useNow';
import { useRepairProgress } from '@/hooks/useRepairProgress';
import { deriveStageProgress } from '@/lib/repairProgress';
import { computeOpenStatus } from '@/lib/openStatus';
import { contact } from '@/lib/contact';
import { actionIcon, deviceIcon } from '@/lib/iconography';
import { SHOP_HOURS, toMadridParts } from '@/config/businessHours';
import type { AppLanguage } from '@/i18n';
import type { DeviceType } from '@/types';

const HOME_DEVICES: DeviceType[] = ['phone', 'tablet', 'smartwatch', 'laptop', 'console', 'controller', 'tv', 'scooter'];

const clock = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

export default function CustomerHome() {
  const theme = useTheme();
  const { t, language } = useT();
  const now = useNow(30_000);
  const user = useAuthStore((s) => s.user);
  const repairs = useDataStore((s) => s.repairs);
  const holiday = useShopStore((s) => s.holiday);

  const myRepairs = repairs.filter((r) => r.customerUid === user?.uid);
  const activeRepair = myRepairs.find((r) => deriveStageProgress(r, now).currentStage !== 'completed');
  const activeProgress = useRepairProgress(activeRepair, 1000);

  const status = computeOpenStatus(now);

  const goToServices = (device?: DeviceType) =>
    router.push({ pathname: '/(customer)/(tabs)/services', params: device ? { device } : {} });

  return (
    <Screen atmosphere>
      <View style={{ gap: theme.spacing.xl }}>
        <StaggerItem index={0}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Wordmark size="sm" />
            <Badge
              label={status.isOpen ? t('openStatus.open') : t('openStatus.closed')}
              tone={status.isOpen ? 'success' : 'neutral'}
              dot
            />
          </View>
        </StaggerItem>

        {holiday.enabled ? (
          <StaggerItem index={1}>
            <View
              style={{
                flexDirection: 'row',
                gap: theme.spacing.md,
                padding: theme.spacing.base,
                borderRadius: theme.radii.md,
                backgroundColor: `${theme.colors.warning}1A`,
                borderWidth: 1,
                borderColor: `${theme.colors.warning}55`,
              }}
            >
              <Icon name={actionIcon.warning} size={20} color="warning" />
              <Text variant="body" color="textPrimary" style={{ flex: 1 }}>
                {holiday.message[language]}
              </Text>
            </View>
          </StaggerItem>
        ) : null}

        <StaggerItem index={1}>
          <View style={{ gap: 6 }}>
            <Text variant="caption" color="textMuted">
              {user?.displayName ? t('home.greeting', { name: user.displayName }) : t('home.greetingGuest')}
            </Text>
            <Text variant="display">{t('home.heroTitle')}</Text>
          </View>
        </StaggerItem>

        <StaggerItem index={2}>
          <Button
            title={t('common.repairMyDevice')}
            size="lg"
            fullWidth
            leftIcon={<Icon name={actionIcon.wrench} size={20} rawColor={theme.colors.textOnAccent} />}
            onPress={() => goToServices()}
          />
        </StaggerItem>

        <StaggerItem index={3}>
          {activeRepair && activeProgress ? (
            <Card
              glow
              onPress={() => router.push({ pathname: '/(customer)/repair/[id]', params: { id: activeRepair.id } })}
              accessibilityLabel={t('home.yourRepair')}
            >
              <View style={{ gap: theme.spacing.sm }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text variant="overline" color="textMuted" uppercase>
                    {t('home.yourRepair')}
                  </Text>
                  <Text variant="caption" color="primary">
                    {t('common.seeDetails')}
                  </Text>
                </View>
                <Text variant="heading">
                  {activeRepair.brand} · {activeRepair.model}
                </Text>
                <RepairTracker repair={activeRepair} progress={activeProgress} />
              </View>
            </Card>
          ) : (
            <Card>
              <View style={{ gap: theme.spacing.sm }}>
                <Text variant="heading">{t('home.noActiveRepair')}</Text>
                <Text variant="body" color="textMuted">
                  {t('home.noActiveRepairBody')}
                </Text>
              </View>
            </Card>
          )}
        </StaggerItem>

        <StaggerItem index={4}>
          <View style={{ gap: theme.spacing.md }}>
            <Text variant="overline" color="textMuted" uppercase>
              {t('home.quickServices')}
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
              {HOME_DEVICES.map((device) => (
                <DeviceTile
                  key={device}
                  device={device}
                  label={t(`deviceTypes.${device}`)}
                  onPress={() => goToServices(device)}
                />
              ))}
            </View>
          </View>
        </StaggerItem>

        <StaggerItem index={5}>
          <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
            <ContactAction icon={actionIcon.whatsapp} label={t('common.whatsapp')} onPress={contact.whatsapp} highlight />
            <ContactAction icon={actionIcon.call} label={t('common.call')} onPress={contact.call} />
            <ContactAction icon={actionIcon.directions} label={t('common.directions')} onPress={contact.directions} />
          </View>
        </StaggerItem>

        <StaggerItem index={6}>
          <View style={{ gap: theme.spacing.md }}>
            <Text variant="overline" color="textMuted" uppercase>
              {t('home.hoursTitle')}
            </Text>
            <Card>
              <HoursList todayWeekday={toMadridParts(now).weekday} language={language} />
            </Card>
          </View>
        </StaggerItem>

        <StaggerItem index={7}>
          <View style={{ flexDirection: 'row', gap: theme.spacing.lg, justifyContent: 'center' }}>
            <PressableScale onPress={contact.instagram} accessibilityLabel="Instagram" haptic="selection">
              <Icon name={actionIcon.instagram} size={26} color="textMuted" />
            </PressableScale>
            <PressableScale onPress={contact.facebook} accessibilityLabel="Facebook" haptic="selection">
              <Icon name={actionIcon.facebook} size={26} color="textMuted" />
            </PressableScale>
            <PressableScale onPress={contact.website} accessibilityLabel={t('common.website')} haptic="selection">
              <Icon name={actionIcon.website} size={26} color="textMuted" />
            </PressableScale>
          </View>
        </StaggerItem>
      </View>
    </Screen>
  );
}

function DeviceTile({ device, label, onPress }: { device: DeviceType; label: string; onPress: () => void }) {
  const theme = useTheme();
  return (
    <PressableScale onPress={onPress} accessibilityLabel={label} style={{ width: '23%' }} scaleTo={0.94}>
      <View style={{ alignItems: 'center', gap: 6 }}>
        <View
          style={{
            width: '100%',
            aspectRatio: 1,
            borderRadius: theme.radii.md,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: theme.colors.surface,
            borderWidth: 1,
            borderColor: theme.colors.border,
          }}
        >
          <Icon name={deviceIcon[device]} size={26} color="primary" />
        </View>
        <Text variant="overline" color="textMuted" numberOfLines={1}>
          {label}
        </Text>
      </View>
    </PressableScale>
  );
}

function ContactAction({
  icon,
  label,
  onPress,
  highlight,
}: {
  icon: typeof actionIcon.call;
  label: string;
  onPress: () => void;
  highlight?: boolean;
}) {
  const theme = useTheme();
  return (
    <PressableScale onPress={onPress} accessibilityLabel={label} style={{ flex: 1 }} scaleTo={0.96}>
      <View
        style={{
          alignItems: 'center',
          gap: 6,
          paddingVertical: theme.spacing.base,
          borderRadius: theme.radii.md,
          backgroundColor: highlight ? theme.colors.primarySoft : theme.colors.surface,
          borderWidth: 1,
          borderColor: highlight ? theme.colors.primary : theme.colors.border,
        }}
      >
        <Icon name={icon} size={24} color={highlight ? 'primary' : 'textPrimary'} />
        <Text variant="caption" color={highlight ? 'primary' : 'textPrimary'}>
          {label}
        </Text>
      </View>
    </PressableScale>
  );
}

function HoursList({ todayWeekday, language }: { todayWeekday: number; language: AppLanguage }) {
  const theme = useTheme();
  const days =
    language === 'es'
      ? ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
      : ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const order = [1, 2, 3, 4, 5, 6, 0]; // Monday-first
  return (
    <View style={{ gap: 8 }}>
      {order.map((wd) => {
        const hours = SHOP_HOURS[wd];
        const isToday = wd === todayWeekday;
        return (
          <View key={wd} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text variant="body" rawColor={isToday ? theme.colors.primary : theme.colors.textPrimary}>
              {days[wd]}
            </Text>
            <Text variant="body" rawColor={isToday ? theme.colors.primary : theme.colors.textMuted}>
              {hours ? `${clock(hours.open)} – ${clock(hours.close)}` : language === 'es' ? 'Cerrado' : 'Closed'}
            </Text>
          </View>
        );
      })}
    </View>
  );
}
