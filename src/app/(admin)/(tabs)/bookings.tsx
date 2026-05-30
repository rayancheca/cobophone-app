import { View } from 'react-native';
import { router } from 'expo-router';

import { useTheme } from '@/theme';
import { useT } from '@/i18n/useT';
import { Badge, Button, Card, EmptyState, Icon, Screen, ScreenHeader, StaggerItem, Text } from '@/components/ui';
import { useDataStore } from '@/store/dataStore';
import { deviceIcon } from '@/lib/iconography';
import { formatMadridDate } from '@/lib/format';
import type { Booking, BookingStatus } from '@/types';

const tone: Record<BookingStatus, 'primary' | 'success' | 'neutral'> = {
  requested: 'primary',
  confirmed: 'success',
  cancelled: 'neutral',
};

export default function AdminBookings() {
  const theme = useTheme();
  const { t } = useT();
  const bookings = useDataStore((s) => s.bookings);

  return (
    <Screen>
      <StaggerItem index={0}>
        <ScreenHeader title={t('admin.bookingsTitle')} />
      </StaggerItem>

      {bookings.length === 0 ? (
        <StaggerItem index={1}>
          <EmptyState icon="calendar-blank-outline" title={t('empty.bookings')} />
        </StaggerItem>
      ) : (
        <View style={{ gap: theme.spacing.md }}>
          {bookings.map((b, i) => (
            <StaggerItem key={b.id} index={1 + i}>
              <BookingCard booking={b} />
            </StaggerItem>
          ))}
        </View>
      )}
    </Screen>
  );
}

function BookingCard({ booking }: { booking: Booking }) {
  const theme = useTheme();
  const { t, language } = useT();
  const confirmBooking = useDataStore((s) => s.confirmBooking);
  const cancelBooking = useDataStore((s) => s.cancelBooking);
  const convert = useDataStore((s) => s.convertBookingToRepair);

  const statusLabel = t(`admin.booking${booking.status.charAt(0).toUpperCase()}${booking.status.slice(1)}` as
    | 'admin.bookingRequested'
    | 'admin.bookingConfirmed'
    | 'admin.bookingCancelled');

  return (
    <Card>
      <View style={{ gap: theme.spacing.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: theme.radii.md,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: theme.colors.primarySoft,
            }}
          >
            <Icon name={deviceIcon[booking.deviceType]} size={22} color="primary" />
          </View>
          <View style={{ flex: 1 }}>
            <Text variant="bodyMedium">{booking.customerName}</Text>
            <Text variant="caption" color="textMuted">
              {booking.brand} {booking.model} · {t(`repairTypes.${booking.repairType}`)}
            </Text>
          </View>
          <Badge label={statusLabel} tone={tone[booking.status]} dot />
        </View>

        <View style={{ flexDirection: 'row', gap: theme.spacing.lg }}>
          <Text variant="caption" color="textMuted">
            {formatMadridDate(new Date(booking.preferredDate), language)} · {t(`booking.${booking.preferredTimeSlot}`)}
          </Text>
          <Text variant="caption" color="textMuted">
            {booking.contactPhone}
          </Text>
        </View>

        {booking.status !== 'cancelled' ? (
          <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
            {booking.status === 'requested' ? (
              <View style={{ flex: 1 }}>
                <Button title={t('admin.confirmBooking')} size="sm" fullWidth onPress={() => confirmBooking(booking.id)} />
              </View>
            ) : null}
            <View style={{ flex: 1 }}>
              <Button
                title={t('admin.convertToRepair')}
                size="sm"
                variant="secondary"
                fullWidth
                onPress={() => {
                  const id = convert(booking.id);
                  if (id) router.push({ pathname: '/(admin)/repair/[id]', params: { id } });
                }}
              />
            </View>
            <Button title={t('admin.cancelBooking')} size="sm" variant="ghost" onPress={() => cancelBooking(booking.id)} />
          </View>
        ) : null}
      </View>
    </Card>
  );
}
