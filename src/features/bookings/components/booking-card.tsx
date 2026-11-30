import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { MinTouchTarget, Spacing } from '@/constants/theme';
import { MODALITY_LABELS } from '@/features/practice/service-rules';
import { canReview } from '@/features/reviews/review-rules';
import { useTheme } from '@/hooks/use-theme';
import type { Booking, Role } from '@/shared/api/types';
import { formatDateTime } from '@/shared/format/date';
import { formatCop } from '@/shared/format/money';
import { Badge } from '@/shared/ui/badge';

import { BOOKING_STATUS } from '../booking-rules';

interface Props {
  booking: Booking;
  viewerRole: Role;
  onPress?: () => void;
}

/** Summary of a booking from the viewer's side (client sees the professional and vice versa). */
export function BookingSummary({ booking, viewerRole }: Omit<Props, 'onPress'>) {
  const status = BOOKING_STATUS[booking.status];
  const other =
    viewerRole === 'professional'
      ? `${booking.client.firstName} ${booking.client.lastName}`
      : `${booking.professional.firstName} ${booking.professional.lastName}`;
  return (
    <>
      <View style={styles.row}>
        <ThemedText type="smallBold" style={styles.flex}>
          {booking.service.title}
        </ThemedText>
        <Badge label={status.label} tone={status.tone} />
      </View>
      <ThemedText type="small">{formatDateTime(booking.startAt)}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {viewerRole === 'professional' ? 'Paciente' : 'Profesional'}: {other}
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {MODALITY_LABELS[booking.service.modality]} · {formatCop(booking.service.priceCop)}
      </ThemedText>
      {booking.address ? (
        <ThemedText type="small" themeColor="textSecondary">
          Dirección: {booking.address}
        </ThemedText>
      ) : null}
      {canReview(booking, viewerRole) ? (
        <ThemedText type="small" themeColor="primary">
          Toca para calificar esta cita
        </ThemedText>
      ) : null}
    </>
  );
}

export function BookingCard({ booking, viewerRole, onPress }: Props) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${booking.service.title}, ${BOOKING_STATUS[booking.status].label}, ${formatDateTime(booking.startAt)}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: pressed ? theme.backgroundSelected : theme.backgroundElement },
      ]}>
      <BookingSummary booking={booking} viewerRole={viewerRole} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { minHeight: MinTouchTarget, borderRadius: 16, padding: Spacing.three, gap: Spacing.one },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  flex: { flex: 1 },
});
