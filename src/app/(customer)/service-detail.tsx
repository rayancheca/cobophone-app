import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { useTheme } from '@/theme';
import { useT } from '@/i18n/useT';
import { BackBar, Button, Card, EmptyState, Icon, LoadingState, Screen, StaggerItem, Text } from '@/components/ui';
import { useCatalog } from '@/hooks/useCatalog';
import { getBrand, getCategory, getModel, getRepair } from '@/lib/catalogSelectors';
import { contact } from '@/lib/contact';
import { actionIcon, repairIcon } from '@/lib/iconography';
import { formatPrice } from '@/lib/format';
import { estimatedTimeLabel } from '@/lib/estimateLabel';
import type { DeviceType, RepairTypeKey } from '@/types';

export default function ServiceDetail() {
  const theme = useTheme();
  const { t, language } = useT();
  const { catalog, loading } = useCatalog();
  const params = useLocalSearchParams<{
    deviceType: DeviceType;
    brandId: string;
    modelId: string;
    repairKey: RepairTypeKey;
  }>();

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/(customer)/(tabs)/services'));

  if (loading || !catalog) {
    return (
      <Screen scroll={false}>
        <BackBar onBack={goBack} title={t('services.allRepairs')} />
        <LoadingState variant="gear" fullscreen />
      </Screen>
    );
  }

  const category = getCategory(catalog, params.deviceType);
  const brand = getBrand(category, params.brandId);
  const model = getModel(brand, params.modelId);
  const repair = getRepair(model, params.repairKey);

  if (!brand || !model || !repair) {
    return (
      <Screen>
        <BackBar onBack={goBack} title={t('services.allRepairs')} />
        <EmptyState icon="alert-circle-outline" title={t('errors.notFound')} actionLabel={t('common.back')} onAction={goBack} />
      </Screen>
    );
  }

  const isDiagnosis = repair.price.isDiagnosisRequired || repair.price.amount == null;
  const included = [t('services.genericIncluded1'), t('services.genericIncluded2'), t('services.genericIncluded3')];

  return (
    <Screen
      footer={
        <View style={{ gap: theme.spacing.sm, paddingVertical: theme.spacing.md }}>
          <Button
            title={t('common.bookDropOff')}
            size="lg"
            fullWidth
            onPress={() =>
              router.push({
                pathname: '/(customer)/book',
                params: {
                  deviceType: params.deviceType,
                  brand: brand.name,
                  model: model.name,
                  repairKey: params.repairKey,
                },
              })
            }
          />
          <Button
            title={t('common.askWhatsApp')}
            variant="secondary"
            fullWidth
            leftIcon={<Icon name={actionIcon.whatsapp} size={20} />}
            onPress={contact.whatsapp}
          />
        </View>
      }
    >
      <BackBar onBack={goBack} title={model.name} />

      <View style={{ gap: theme.spacing.lg }}>
        <StaggerItem index={0}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
            <View
              style={{
                width: 56,
                height: 56,
                borderRadius: theme.radii.md,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: theme.colors.primarySoft,
              }}
            >
              <Icon name={repairIcon[repair.key]} size={28} color="primary" />
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="title">{t(`repairTypes.${repair.key}`)}</Text>
              <Text variant="body" color="textMuted">
                {brand.name} · {model.name}
              </Text>
            </View>
          </View>
        </StaggerItem>

        <StaggerItem index={1}>
          <Card glow>
            {isDiagnosis ? (
              <View style={{ gap: 6 }}>
                <Text variant="heading">{t('services.diagnosisRequired')}</Text>
                <Text variant="body" color="textMuted">
                  {t('services.diagnosisBody')}
                </Text>
              </View>
            ) : (
              <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
                <View>
                  <Text variant="caption" color="textMuted">
                    {t('common.from')}
                  </Text>
                  <Text variant="displayXl">{formatPrice(repair.price, language)}</Text>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 2 }}>
                  <Text variant="caption" color="textMuted">
                    {t('services.estimatedTime')}
                  </Text>
                  <Text variant="heading" color="primary">
                    {estimatedTimeLabel(repair.key, language)}
                  </Text>
                </View>
              </View>
            )}
          </Card>
        </StaggerItem>

        <StaggerItem index={2}>
          <Card>
            <Text variant="bodyMedium" style={{ marginBottom: theme.spacing.sm }}>
              {t('services.whatsIncluded')}
            </Text>
            <View style={{ gap: theme.spacing.sm }}>
              {included.map((line) => (
                <View key={line} style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
                  <Icon name="check-circle" size={18} color="success" />
                  <Text variant="body">{line}</Text>
                </View>
              ))}
            </View>
          </Card>
        </StaggerItem>

        <StaggerItem index={3}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
            <Icon name="shield-check" size={18} color="success" />
            <Text variant="caption" color="textMuted">
              {t('services.warrantyNote')}
            </Text>
          </View>
        </StaggerItem>
      </View>
    </Screen>
  );
}
