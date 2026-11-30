import { getErrorMessage, hasErrorCode } from '@/shared/api/error-messages';
import type { Booking, BookingStatus, Modality, Role } from '@/shared/api/types';
import type { BadgeTone } from '@/shared/ui/badge';

export type BookingAction = 'confirm' | 'cancel' | 'complete' | 'no_show';

/** Target status sent to PATCH /bookings/:id/status for each action. */
export const ACTION_STATUS: Record<BookingAction, BookingStatus> = {
  confirm: 'confirmed',
  cancel: 'cancelled',
  complete: 'completed',
  no_show: 'no_show',
};

export const ACTION_LABELS: Record<BookingAction, string> = {
  confirm: 'Confirmar',
  cancel: 'Cancelar cita',
  complete: 'Marcar completada',
  no_show: 'No asistió',
};

export const BOOKING_STATUS: Record<BookingStatus, { label: string; tone: BadgeTone }> = {
  scheduled: { label: 'Agendada', tone: 'warning' },
  confirmed: { label: 'Confirmada', tone: 'success' },
  cancelled: { label: 'Cancelada', tone: 'danger' },
  completed: { label: 'Completada', tone: 'neutral' },
  no_show: { label: 'No asistió', tone: 'danger' },
};

/**
 * Actions allowed by the contract transition rules:
 * - client: scheduled|confirmed → cancelled (only before startAt)
 * - professional: scheduled → confirmed; scheduled|confirmed → cancelled (before startAt);
 *   scheduled|confirmed → completed|no_show (only after startAt)
 */
export function allowedActions(
  booking: Pick<Booking, 'status' | 'startAt'>,
  role: Role,
  now: Date = new Date(),
): BookingAction[] {
  const open = booking.status === 'scheduled' || booking.status === 'confirmed';
  if (!open) return [];
  const started = now.getTime() >= new Date(booking.startAt).getTime();

  if (role === 'client') return started ? [] : ['cancel'];
  if (role === 'professional') {
    if (started) return ['complete', 'no_show'];
    return booking.status === 'scheduled' ? ['confirm', 'cancel'] : ['cancel'];
  }
  return [];
}

export const NOTES_MAX = 500;

export function validateBookingDetails(
  modality: Modality,
  address: string,
  notes: string,
): { address?: string; notes?: string } {
  const errors: { address?: string; notes?: string } = {};
  if (modality === 'home_visit' && !address.trim()) {
    errors.address = 'Ingresa la dirección donde te atenderán.';
  }
  if (notes.length > NOTES_MAX) {
    errors.notes = `Las notas pueden tener máximo ${NOTES_MAX} caracteres.`;
  }
  return errors;
}

/** How the booking screen reacts to a failed POST /bookings. */
export function bookingErrorOutcome(error: unknown): { message: string; refreshSlots: boolean } {
  return {
    message: getErrorMessage(error),
    refreshSlots: hasErrorCode(error, 'SLOT_TAKEN') || hasErrorCode(error, 'SLOT_UNAVAILABLE'),
  };
}
