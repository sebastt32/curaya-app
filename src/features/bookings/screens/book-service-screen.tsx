import { useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet } from 'react-native';

import { ScreenContainer } from '@/components/screen-container';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useServiceDetail } from '@/features/marketplace/hooks/use-marketplace';
import { MODALITY_LABELS } from '@/features/practice/service-rules';
import { formatDateTime, nextBogotaDays } from '@/shared/format/date';
import { formatCop } from '@/shared/format/money';
import { Button } from '@/shared/ui/button';
import { EmptyState, ErrorState, InlineError, LoadingState } from '@/shared/ui/state-views';
import { TextField } from '@/shared/ui/text-field';

import { bookingKeys } from '../api';
import { NOTES_MAX, bookingErrorOutcome, validateBookingDetails } from '../booking-rules';
import { DayStrip } from '../components/day-strip';
import { SlotGrid } from '../components/slot-grid';
import { useCreateBooking, useSlots } from '../hooks/use-bookings';

const BOOKING_WINDOW_DAYS = 60;

export function BookServiceScreen() {
  const { serviceId } = useLocalSearchParams<{ serviceId: string }>();
  const queryClient = useQueryClient();
  const service = useServiceDetail(serviceId);
  const days = useMemo(() => nextBogotaDays(BOOKING_WINDOW_DAYS), []);
  const [day, setDay] = useState(days[0]);
  const [slot, setSlot] = useState<string | null>(null);
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<{ address?: string; notes?: string }>({});
  const [message, setMessage] = useState<string | null>(null);
  const professionalId = service.data?.professional.id;
  const slots = useSlots(professionalId, serviceId, day);
  const create = useCreateBooking();

  if (service.isPending) {
    return (
      <ScreenContainer title="Reservar">
        <LoadingState />
      </ScreenContainer>
    );
  }
  if (service.isError) {
    return (
      <ScreenContainer title="Reservar">
        <ErrorState error={service.error} onRetry={() => void service.refetch()} />
      </ScreenContainer>
    );
  }

  const item = service.data;

  function selectDay(next: string) {
    setDay(next);
    setSlot(null);
    setMessage(null);
  }

  function confirm() {
    if (!slot) return;
    const next = validateBookingDetails(item.modality, address, notes);
    setErrors(next);
    if (Object.keys(next).length) return;
    setMessage(null);
    create.mutate(
      {
        serviceId: item.id,
        startAt: slot,
        ...(address.trim() ? { address: address.trim() } : {}),
        ...(notes.trim() ? { notes: notes.trim() } : {}),
      },
      {
        onSuccess: (booking) =>
          router.replace({ pathname: '/booking/[id]', params: { id: booking.id } }),
        onError: (error) => {
          const outcome = bookingErrorOutcome(error);
          setMessage(outcome.message);
          if (outcome.refreshSlots) {
            setSlot(null);
            void queryClient.invalidateQueries({
              queryKey: bookingKeys.slots(item.professional.id, item.id, day),
            });
          }
        },
      },
    );
  }

  return (
    <ScreenContainer title="Reservar cita">
      <ThemedView type="backgroundElement" style={styles.card}>
        <ThemedText type="smallBold">{item.title}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {item.professional.firstName} {item.professional.lastName} ·{' '}
          {MODALITY_LABELS[item.modality]} · {item.durationMin} min · {formatCop(item.priceCop)}
        </ThemedText>
      </ThemedView>

      <ThemedText type="smallBold" accessibilityRole="header">
        1. Elige el día
      </ThemedText>
      <DayStrip days={days} selected={day} onSelect={selectDay} />

      <ThemedText type="smallBold" accessibilityRole="header">
        2. Elige la hora (hora de Colombia)
      </ThemedText>
      {slots.isPending ? (
        <LoadingState label="Buscando horarios…" />
      ) : slots.isError ? (
        <ErrorState error={slots.error} onRetry={() => void slots.refetch()} />
      ) : slots.data.length === 0 ? (
        <EmptyState
          title="No hay horarios disponibles este día"
          description="Prueba con otra fecha."
        />
      ) : (
        <SlotGrid
          slots={slots.data}
          selected={slot}
          onSelect={(startAt) => {
            setSlot(startAt);
            setMessage(null);
          }}
        />
      )}

      <InlineError message={message} />

      {slot ? (
        <>
          <ThemedText type="smallBold" accessibilityRole="header">
            3. Confirma los detalles
          </ThemedText>
          <ThemedText>{formatDateTime(slot)}</ThemedText>
          {item.modality === 'home_visit' ? (
            <TextField
              label="Dirección de la visita"
              value={address}
              onChangeText={setAddress}
              placeholder="Calle, número, apartamento, barrio"
              error={errors.address}
            />
          ) : null}
          <TextField
            label="Notas para el profesional (opcional)"
            value={notes}
            onChangeText={setNotes}
            multiline
            maxLength={NOTES_MAX}
            hint={`${notes.length}/${NOTES_MAX}`}
            error={errors.notes}
          />
          <Button label="Confirmar reserva" onPress={confirm} loading={create.isPending} />
        </>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, padding: Spacing.three, gap: Spacing.one },
});
