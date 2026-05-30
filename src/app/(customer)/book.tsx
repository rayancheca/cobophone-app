import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';

import { useTheme } from '@/theme';
import { useT } from '@/i18n/useT';
import {
  BackBar,
  Button,
  Card,
  Chip,
  Icon,
  Input,
  LoadingState,
  Screen,
  SegmentedControl,
  Text,
} from '@/components/ui';
import { useCatalog } from '@/hooks/useCatalog';
import { availableDeviceTypes, getBrand, getCategory, getModel, getRepair } from '@/lib/catalogSelectors';
import { useAuthStore } from '@/store/authStore';
import { useDataStore } from '@/store/dataStore';
import { upcomingOpenDays } from '@/config/businessHours';
import { deviceIcon, repairIcon } from '@/lib/iconography';
import { formatMadridDate, formatPrice } from '@/lib/format';
import { fireHaptic } from '@/lib/haptics';
import type { DeviceType, PriceEstimate, RepairTypeKey, TimeSlot } from '@/types';

type Step = 'device' | 'model' | 'repair' | 'when' | 'contact' | 'review';

interface Draft {
  deviceType?: DeviceType;
  brandId?: string;
  modelId?: string;
  repairKey?: RepairTypeKey;
  dateIso?: string;
  slot?: TimeSlot;
  phone: string;
  issue: string;
}

const DIAG_PRICE: PriceEstimate = { amount: null, currency: 'EUR', isDiagnosisRequired: true };

export default function Book() {
  const theme = useTheme();
  const { t, language } = useT();
  const { catalog, loading } = useCatalog();
  const user = useAuthStore((s) => s.user);
  const createBooking = useDataStore((s) => s.createBooking);
  const params = useLocalSearchParams<{ deviceType?: DeviceType; brand?: string; model?: string; repairKey?: RepairTypeKey }>();

  const prefilled = Boolean(params.deviceType && params.repairKey && params.model);
  const steps: Step[] = prefilled ? ['when', 'contact', 'review'] : ['device', 'model', 'repair', 'when', 'contact', 'review'];

  const [stepIndex, setStepIndex] = useState(0);
  const [draft, setDraft] = useState<Draft>({ phone: user?.phone ?? '', issue: '' });
  const [createdRepairId, setCreatedRepairId] = useState<string | null>(null);

  // Resolve prefill (names → ids) once the catalog is ready.
  useEffect(() => {
    if (!prefilled || !catalog) return;
    const category = getCategory(catalog, params.deviceType as DeviceType);
    const brand = category?.brands.find((b) => b.name === params.brand);
    const model = brand?.models.find((m) => m.name === params.model);
    setDraft((d) => ({
      ...d,
      deviceType: params.deviceType,
      brandId: brand?.id,
      modelId: model?.id,
      repairKey: params.repairKey,
    }));
  }, [prefilled, catalog, params.deviceType, params.brand, params.model, params.repairKey]);

  const openDays = useMemo(() => upcomingOpenDays(new Date(), 8), []);

  const category = catalog && draft.deviceType ? getCategory(catalog, draft.deviceType) : undefined;
  const brand = getBrand(category, draft.brandId ?? '');
  const model = getModel(brand, draft.modelId ?? '');
  const repair = getRepair(model, draft.repairKey ?? ('screen' as RepairTypeKey));

  const step = steps[stepIndex];
  const goPrev = () => (stepIndex === 0 ? close() : setStepIndex((i) => i - 1));
  const goNext = () => setStepIndex((i) => Math.min(i + 1, steps.length - 1));
  const close = () => (router.canGoBack() ? router.back() : router.replace('/(customer)/(tabs)/home'));

  const canNext = (() => {
    switch (step) {
      case 'device':
        return !!draft.deviceType;
      case 'model':
        return !!draft.modelId;
      case 'repair':
        return !!draft.repairKey;
      case 'when':
        return !!draft.dateIso && !!draft.slot;
      case 'contact':
        return draft.phone.trim().length >= 6;
      default:
        return true;
    }
  })();

  const confirm = () => {
    if (!user || !draft.deviceType || !draft.repairKey || !draft.dateIso || !draft.slot) return;
    const { repairId } = createBooking({
      customerUid: user.uid,
      customerName: user.displayName,
      contactPhone: draft.phone,
      deviceType: draft.deviceType,
      brand: brand?.name ?? '—',
      model: model?.name ?? '—',
      repairType: draft.repairKey,
      issueDescription: draft.issue || undefined,
      preferredDate: draft.dateIso,
      preferredTimeSlot: draft.slot,
      price: repair?.price ?? DIAG_PRICE,
    });
    fireHaptic('success');
    setCreatedRepairId(repairId);
  };

  if (createdRepairId) {
    return <BookingSuccess repairId={createdRepairId} />;
  }

  if (loading || !catalog) {
    return (
      <Screen scroll={false}>
        <BackBar onBack={close} title={t('booking.title')} />
        <LoadingState variant="gear" fullscreen />
      </Screen>
    );
  }

  return (
    <Screen
      footer={
        <View style={{ paddingVertical: theme.spacing.md }}>
          {step === 'review' ? (
            <Button title={t('booking.submit')} size="lg" fullWidth onPress={confirm} />
          ) : (
            <Button title={t('common.next')} size="lg" fullWidth disabled={!canNext} onPress={goNext} />
          )}
        </View>
      }
    >
      <BackBar onBack={goPrev} title={t('booking.title')} />
      <Text variant="caption" color="textMuted" style={{ marginBottom: theme.spacing.lg }}>
        {t('booking.step', { current: stepIndex + 1, total: steps.length })}
      </Text>

      {step === 'device' ? (
        <StepBlock title={t('booking.stepDevice')}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
            {availableDeviceTypes(catalog).map((d) => (
              <Chip
                key={d}
                label={t(`deviceTypes.${d}`)}
                selected={draft.deviceType === d}
                onPress={() => setDraft({ ...draft, deviceType: d, brandId: undefined, modelId: undefined, repairKey: undefined })}
              />
            ))}
          </View>
        </StepBlock>
      ) : null}

      {step === 'model' ? (
        <StepBlock title={t('booking.stepModel')}>
          <Text variant="caption" color="textMuted">
            {t('booking.brand')}
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
            {category?.brands.map((b) => (
              <Chip key={b.id} label={b.name} selected={draft.brandId === b.id} onPress={() => setDraft({ ...draft, brandId: b.id, modelId: undefined })} />
            ))}
          </View>
          {brand ? (
            <>
              <Text variant="caption" color="textMuted" style={{ marginTop: theme.spacing.md }}>
                {t('booking.model')}
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
                {brand.models.map((m) => (
                  <Chip key={m.id} label={m.name} selected={draft.modelId === m.id} onPress={() => setDraft({ ...draft, modelId: m.id, repairKey: undefined })} />
                ))}
              </View>
            </>
          ) : null}
        </StepBlock>
      ) : null}

      {step === 'repair' ? (
        <StepBlock title={t('booking.stepRepair')}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
            {model?.repairs.map((rep) => (
              <Chip
                key={rep.key}
                label={t(`repairTypes.${rep.key}`)}
                selected={draft.repairKey === rep.key}
                icon={<Icon name={repairIcon[rep.key]} size={16} color={draft.repairKey === rep.key ? 'primary' : 'textMuted'} />}
                onPress={() => setDraft({ ...draft, repairKey: rep.key })}
              />
            ))}
          </View>
        </StepBlock>
      ) : null}

      {step === 'when' ? (
        <StepBlock title={t('booking.stepWhen')}>
          <Text variant="caption" color="textMuted">
            {t('booking.preferredDate')}
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
            {openDays.map((d) => {
              const iso = d.toISOString();
              return (
                <Chip key={iso} label={formatMadridDate(d, language)} selected={draft.dateIso === iso} onPress={() => setDraft({ ...draft, dateIso: iso })} />
              );
            })}
          </View>
          <Text variant="caption" color="textMuted" style={{ marginTop: theme.spacing.md }}>
            {t('booking.preferredTime')}
          </Text>
          <SegmentedControl<TimeSlot>
            value={draft.slot ?? 'morning'}
            onChange={(slot) => setDraft({ ...draft, slot })}
            options={[
              { label: t('booking.morning'), value: 'morning' },
              { label: t('booking.afternoon'), value: 'afternoon' },
            ]}
          />
        </StepBlock>
      ) : null}

      {step === 'contact' ? (
        <StepBlock title={t('booking.stepContact')}>
          <Input
            label={t('booking.contactPhone')}
            value={draft.phone}
            onChangeText={(phone) => setDraft({ ...draft, phone })}
            placeholder="+34 600 000 000"
            keyboardType="phone-pad"
          />
          <Input
            label={t('booking.issue')}
            value={draft.issue}
            onChangeText={(issue) => setDraft({ ...draft, issue })}
            placeholder={t('booking.issuePlaceholder')}
            multiline
          />
        </StepBlock>
      ) : null}

      {step === 'review' ? (
        <StepBlock title={t('booking.confirmTitle')}>
          <Card>
            <ReviewRow label={t('booking.stepDevice')} value={draft.deviceType ? t(`deviceTypes.${draft.deviceType}`) : '—'} />
            <ReviewRow label={t('booking.model')} value={`${brand?.name ?? ''} ${model?.name ?? ''}`.trim() || '—'} />
            <ReviewRow label={t('booking.stepRepair')} value={draft.repairKey ? t(`repairTypes.${draft.repairKey}`) : '—'} />
            <ReviewRow
              label={t('repairs.priceLabel')}
              value={repair && !repair.price.isDiagnosisRequired && repair.price.amount != null ? formatPrice(repair.price, language) : t('services.diagnosisRequired')}
            />
            <ReviewRow label={t('booking.preferredDate')} value={draft.dateIso ? formatMadridDate(new Date(draft.dateIso), language) : '—'} />
            <ReviewRow label={t('booking.preferredTime')} value={draft.slot ? t(`booking.${draft.slot}`) : '—'} last />
          </Card>
        </StepBlock>
      ) : null}
    </Screen>
  );
}

function StepBlock({ title, children }: { title: string; children: React.ReactNode }) {
  const theme = useTheme();
  return (
    <Animated.View entering={FadeIn.duration(220)} style={{ gap: theme.spacing.md }}>
      <Text variant="title">{title}</Text>
      {children}
    </Animated.View>
  );
}

function ReviewRow({ label, value, last }: { label: string; value: string; last?: boolean }) {
  const theme = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 12,
        borderBottomWidth: last ? 0 : 1,
        borderBottomColor: theme.colors.border,
      }}
    >
      <Text variant="body" color="textMuted">
        {label}
      </Text>
      <Text variant="bodyMedium" style={{ flex: 1 }} align="right" numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

function BookingSuccess({ repairId }: { repairId: string }) {
  const theme = useTheme();
  const { t } = useT();
  const scale = useSharedValue(0);
  const ring = useSharedValue(0);

  useEffect(() => {
    scale.value = withDelay(80, withSpring(1, { mass: 0.5, damping: 9, stiffness: 160 }));
    ring.value = withTiming(1, { duration: 700 });
  }, [scale, ring]);

  const checkStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const ringStyle = useAnimatedStyle(() => ({ opacity: 0.4 * (1 - ring.value), transform: [{ scale: 1 + ring.value * 1.6 }] }));

  return (
    <Screen scroll={false} atmosphere padded edges={['top', 'bottom']}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: theme.spacing.lg }}>
        <View style={{ width: 120, height: 120, alignItems: 'center', justifyContent: 'center' }}>
          <Animated.View
            style={[{ position: 'absolute', width: 120, height: 120, borderRadius: 999, backgroundColor: theme.colors.success }, ringStyle]}
          />
          <Animated.View
            style={[
              {
                width: 96,
                height: 96,
                borderRadius: 999,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: theme.colors.success,
              },
              theme.shadows.glow(theme.colors.success),
              checkStyle,
            ]}
          >
            <Icon name="check-bold" size={52} rawColor={theme.colors.textOnAccent} />
          </Animated.View>
        </View>
        <Text variant="display" align="center">
          {t('booking.successTitle')}
        </Text>
        <Text variant="bodyLg" color="textMuted" align="center" style={{ maxWidth: 300 }}>
          {t('booking.successBody')}
        </Text>
        <View style={{ alignSelf: 'stretch', gap: theme.spacing.sm, marginTop: theme.spacing.lg }}>
          <Button
            title={t('booking.viewRepair')}
            size="lg"
            fullWidth
            onPress={() => router.replace({ pathname: '/(customer)/repair/[id]', params: { id: repairId } })}
          />
          <Button title={t('booking.backHome')} variant="ghost" fullWidth onPress={() => router.replace('/(customer)/(tabs)/home')} />
        </View>
      </View>
    </Screen>
  );
}
