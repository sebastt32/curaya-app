import { Alert } from 'react-native';

import type { Booking } from '@/shared/api/types';

import { ACTION_LABELS, type BookingAction } from '../booking-rules';
import { useChangeBookingStatus } from './use-bookings';

const CONFIRM_COPY: Partial<Record<BookingAction, string>> = {
  cancel: '¿Seguro que quieres cancelar esta cita? La otra persona recibirá una notificación.',
  no_show: '¿Confirmas que el paciente no asistió a la cita?',
};

/** Runs a status change, asking for confirmation on destructive actions. */
export function useBookingAction() {
  const change = useChangeBookingStatus();

  function run(booking: Booking, action: BookingAction) {
    const copy = CONFIRM_COPY[action];
    if (!copy) {
      change.mutate({ booking, action });
      return;
    }
    Alert.alert(ACTION_LABELS[action], copy, [
      { text: 'Volver', style: 'cancel' },
      { text: ACTION_LABELS[action], style: 'destructive', onPress: () => change.mutate({ booking, action }) },
    ]);
  }

  return {
    run,
    error: change.error,
    pending: change.isPending ? (change.variables ?? null) : null,
  };
}
