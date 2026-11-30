import { useLocalSearchParams } from 'expo-router';
import { StyleSheet } from 'react-native';

import { ScreenContainer } from '@/components/screen-container';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/features/auth/auth-provider';
import { ReviewForm } from '@/features/reviews/components/review-form';
import { useSubmitReview } from '@/features/reviews/hooks/use-submit-review';
import { canReview } from '@/features/reviews/review-rules';
import type { Booking } from '@/shared/api/types';
import { getErrorMessage } from '@/shared/api/error-messages';
import { ErrorState, InlineError, LoadingState } from '@/shared/ui/state-views';

import { allowedActions } from '../booking-rules';
import { BookingActions } from '../components/booking-actions';
import { BookingSummary } from '../components/booking-card';
import { useBookingAction } from '../hooks/use-booking-action';
import { useBooking } from '../hooks/use-bookings';

export function BookingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const booking = useBooking(id);
  const action = useBookingAction();
  const role = user?.role ?? 'client';

  if (booking.isPending) {
    return (
      <ScreenContainer title="Cita">
        <LoadingState />
      </ScreenContainer>
    );
  }
  if (booking.isError) {
    return (
      <ScreenContainer title="Cita">
        <ErrorState error={booking.error} onRetry={() => void booking.refetch()} />
      </ScreenContainer>
    );
  }

  const item = booking.data;
  return (
    <ScreenContainer title="Cita">
      <ThemedView type="backgroundElement" style={styles.card}>
        <BookingSummary booking={item} viewerRole={role} />
        {role === 'professional' && item.client.phoneWhatsapp ? (
          <ThemedText type="small" themeColor="textSecondary">
            WhatsApp del paciente: {item.client.phoneWhatsapp}
          </ThemedText>
        ) : null}
        {item.notes ? <ThemedText type="small">Notas: {item.notes}</ThemedText> : null}
      </ThemedView>
      <InlineError message={action.error ? getErrorMessage(action.error) : null} />
      <BookingActions
        actions={allowedActions(item, role)}
        onAction={(next) => action.run(item, next)}
        pendingAction={action.pending?.action ?? null}
      />
      {canReview(item, role) ? <ReviewSection booking={item} /> : null}
      {role === 'client' && item.hasReview ? (
        <ThemedText type="small" themeColor="textSecondary">
          Gracias por calificar esta cita.
        </ThemedText>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, padding: Spacing.three, gap: Spacing.one },
});

function ReviewSection({ booking }: { booking: Booking }) {
  const submit = useSubmitReview(booking);
  return (
    <ThemedView type="backgroundElement" style={styles.card}>
      <ReviewForm
        onSubmit={(review) => submit.mutate(review)}
        submitting={submit.isPending}
        serverError={submit.error ? getErrorMessage(submit.error) : null}
      />
    </ThemedView>
  );
}

