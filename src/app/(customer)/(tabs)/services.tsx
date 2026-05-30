import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { useTheme } from '@/theme';
import { useT } from '@/i18n/useT';
import {
  Card,
  Chip,
  Icon,
  ListRow,
  LoadingState,
  PressableScale,
  Screen,
  ScreenHeader,
  StaggerItem,
  Text,
} from '@/components/ui';
import { useCatalog } from '@/hooks/useCatalog';
import { getBrand, getCategory } from '@/lib/catalogSelectors';
import { deviceIcon, repairIcon } from '@/lib/iconography';
import { formatPrice } from '@/lib/format';
import type { DeviceType } from '@/types';

interface Selection {
  deviceType?: DeviceType;
  brandId?: string;
}

export default function Services() {
  const theme = useTheme();
  const { t, language } = useT();
  const { catalog, loading } = useCatalog();
  const params = useLocalSearchParams<{ device?: string }>();
  const [sel, setSel] = useState<Selection>({});

  // Preselect device when navigated from Home.
  useEffect(() => {
    if (params.device) setSel({ deviceType: params.device as DeviceType });
  }, [params.device]);

  if (loading || !catalog) {
    return (
      <Screen scroll={false}>
        <ScreenHeader title={t('services.title')} subtitle={t('services.subtitle')} />
        <LoadingState variant="gear" fullscreen label={t('common.loading')} />
      </Screen>
    );
  }

  const category = sel.deviceType ? getCategory(catalog, sel.deviceType) : undefined;
  const brand = getBrand(category, sel.brandId ?? '');

  const crumbs = (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm, marginBottom: theme.spacing.lg }}>
      <Chip label={t('services.chooseDevice')} selected={!sel.deviceType} onPress={() => setSel({})} />
      {sel.deviceType ? (
        <Chip
          label={t(`deviceTypes.${sel.deviceType}`)}
          selected={!sel.brandId}
          onPress={() => setSel({ deviceType: sel.deviceType })}
        />
      ) : null}
      {brand ? <Chip label={brand.name} selected onPress={() => {}} /> : null}
    </View>
  );

  return (
    <Screen>
      <StaggerItem index={0}>
        <ScreenHeader title={t('services.title')} subtitle={t('services.subtitle')} />
      </StaggerItem>

      <StaggerItem index={1}>{crumbs}</StaggerItem>

      {/* Level 1: device grid */}
      {!sel.deviceType ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.md }}>
          {catalog.categories.map((cat, i) => (
            <StaggerItem key={cat.deviceType} index={2 + i} style={{ width: '47%' }}>
              <PressableScale
                onPress={() => setSel({ deviceType: cat.deviceType })}
                accessibilityLabel={t(`deviceTypes.${cat.deviceType}`)}
                scaleTo={0.96}
              >
                <Card style={{ alignItems: 'center', gap: theme.spacing.sm }} padding="lg">
                  <Icon name={deviceIcon[cat.deviceType]} size={34} color="primary" />
                  <Text variant="bodyMedium">{t(`deviceTypes.${cat.deviceType}`)}</Text>
                </Card>
              </PressableScale>
            </StaggerItem>
          ))}
        </View>
      ) : null}

      {/* Level 2: brands */}
      {sel.deviceType && !sel.brandId && category ? (
        <View style={{ gap: theme.spacing.sm }}>
          <Text variant="overline" color="textMuted" uppercase>
            {t('services.chooseBrand')}
          </Text>
          <Card padding="none" style={{ paddingHorizontal: theme.spacing.lg }}>
            {category.brands.map((b) => (
              <ListRow
                key={b.id}
                icon="tag-outline"
                label={b.name}
                onPress={() => setSel({ deviceType: sel.deviceType, brandId: b.id })}
              />
            ))}
          </Card>
        </View>
      ) : null}

      {/* Level 3: models + their repairs */}
      {brand ? (
        <View style={{ gap: theme.spacing.lg }}>
          {brand.models.map((m) => (
            <View key={m.id} style={{ gap: theme.spacing.sm }}>
              <Text variant="heading">{m.name}</Text>
              <Card padding="none" style={{ paddingHorizontal: theme.spacing.lg }}>
                {m.repairs.map((rep) => (
                  <ListRow
                    key={rep.key}
                    icon={repairIcon[rep.key]}
                    label={t(`repairTypes.${rep.key}`)}
                    value={
                      rep.price.isDiagnosisRequired || rep.price.amount == null
                        ? t('services.diagnosisRequired')
                        : t('services.priceFrom', { price: formatPrice(rep.price, language) })
                    }
                    onPress={() =>
                      router.push({
                        pathname: '/(customer)/service-detail',
                        params: {
                          deviceType: sel.deviceType!,
                          brandId: brand.id,
                          modelId: m.id,
                          repairKey: rep.key,
                        },
                      })
                    }
                  />
                ))}
              </Card>
            </View>
          ))}
        </View>
      ) : null}
    </Screen>
  );
}
