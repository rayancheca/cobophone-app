import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { useTheme } from '@/theme';
import { useT } from '@/i18n/useT';
import { BackBar, Badge, Button, Card, EmptyState, Icon, Screen, StaggerItem, Text } from '@/components/ui';
import { RepairTracker } from '@/components/repair/RepairTracker';
import { useDataStore } from '@/store/dataStore';
import { useRepairProgress } from '@/hooks/useRepairProgress';
import { contact } from '@/lib/contact';
import { actionIcon, deviceIcon } from '@/lib/iconography';
import { stageMeta } from '@/lib/stageMeta';
import { formatMadridDateTime, formatPrice } from '@/lib/format';

export default function CustomerRepairDetail() {
  const theme = useTheme();
  const { t, language } = useT();
  const { id } = useLocalSearchParams<{ id: string }>();
  const repair = useDataStore((s) => s.repairs.find((r) => r.id === id));
  const progress = useRepairProgress(repair, 1000);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/(customer)/(tabs)/repairs'));

  if (!repair || !progress) {
    return (
      <Screen>
        <BackBar onBack={goBack} title={t('repairs.trackTitle')} />
        <EmptyState icon="alert-circle-outline" title={t('errors.notFound')} actionLabel={t('common.back')} onAction={goBack} />
      </Screen>
    );
  }

  const price = repair.priceEstimate;
  const priceText = price.isDiagnosisRequired || price.amount == null ? t('services.diagnosisRequired') : formatPrice(price, language);

  return (
    <Screen>
      <BackBar
        onBack={goBack}
        title={t('repairs.ticket', { id: repair.id })}
        right={
          <Badge
            label={t(`stages.${progress.currentStage}`)}
            tone={progress.isOnHold ? 'warning' : stageMeta[progress.currentStage].tone}
            dot
          />
        }
      />

      <View style={{ gap: theme.spacing.lg }}>
        {/* Device */}
        <StaggerItem index={0}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
            <View
              style={{
                width: 52,
                height: 52,
                borderRadius: theme.radii.md,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: theme.colors.primarySoft,
              }}
            >
              <Icon name={deviceIcon[repair.deviceType]} size={26} color="primary" />
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="title">{repair.model}</Text>
              <Text variant="body" color="textMuted">
                {repair.brand} · {t(`repairTypes.${repair.repairType}`)}
              </Text>
            </View>
          </View>
        </StaggerItem>

        {/* Tracker */}
        <StaggerItem index={1}>
          <Card glow>
            <Text variant="overline" color="textMuted" uppercase style={{ marginBottom: theme.spacing.sm }}>
              {t('repairs.trackTitle')}
            </Text>
            <RepairTracker repair={repair} progress={progress} />
          </Card>
        </StaggerItem>

        {/* On hold banner */}
        {progress.isOnHold && repair.holdReason ? (
          <StaggerItem index={2}>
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
              <Icon name={actionIcon.pause} size={22} color="warning" />
              <View style={{ flex: 1, gap: 2 }}>
                <Text variant="bodyMedium" color="warning">
                  {t('repairs.onHoldTitle')}
                </Text>
                <Text variant="body" color="textMuted">
                  {repair.holdReason[language]}
                </Text>
              </View>
            </View>
          </StaggerItem>
        ) : null}

        {/* ETA + price */}
        <StaggerItem index={3}>
          <View style={{ flexDirection: 'row', gap: theme.spacing.md }}>
            <Card style={{ flex: 1 }} padding="base">
              <Text variant="caption" color="textMuted">
                {progress.isCompleted ? t('stages.completed') : t('repairs.estimatedPickup')}
              </Text>
              <Text variant="bodyMedium" style={{ marginTop: 4 }}>
                {progress.readyAt ? formatMadridDateTime(progress.readyAt, language) : t('repairs.etaNow')}
              </Text>
            </Card>
            <Card style={{ flex: 1 }} padding="base">
              <Text variant="caption" color="textMuted">
                {t('repairs.priceLabel')}
              </Text>
              <Text variant="bodyMedium" style={{ marginTop: 4 }}>
                {priceText}
              </Text>
            </Card>
          </View>
        </StaggerItem>

        {/* Process explainer */}
        <StaggerItem index={4}>
          <Card>
            <View style={{ gap: 6 }}>
              <Text variant="bodyMedium">{t('repairs.processTitle')}</Text>
              <Text variant="body" color="textMuted">
                {t('repairs.processBody')}
              </Text>
            </View>
          </Card>
        </StaggerItem>

        {repair.issueDescription ? (
          <StaggerItem index={5}>
            <Card>
              <Text variant="caption" color="textMuted">
                {t('booking.issue')}
              </Text>
              <Text variant="body" style={{ marginTop: 4 }}>
                {repair.issueDescription}
              </Text>
            </Card>
          </StaggerItem>
        ) : null}

        <StaggerItem index={6}>
          <Button
            title={t('common.askWhatsApp')}
            variant="secondary"
            fullWidth
            leftIcon={<Icon name={actionIcon.whatsapp} size={20} />}
            onPress={contact.whatsapp}
          />
        </StaggerItem>
      </View>
    </Screen>
  );
}
