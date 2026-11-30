import { ApiError } from '@/shared/api/http-client';
import type { Booking, BookingStatus } from '@/shared/api/types';

import {
  BOOKING_STATUS,
  allowedActions,
  bookingErrorOutcome,
  validateBookingDetails,
} from './booking-rules';

const START = '2026-12-10T15:00:00.000Z';
const BEFORE = new Date('2026-12-10T14:59:00.000Z');
const AFTER = new Date('2026-12-10T15:00:00.000Z');

function booking(status: BookingStatus): Pick<Booking, 'status' | 'startAt'> {
  return { status, startAt: START };
}

describe('allowedActions', () => {
  describe('client', () => {
    it.each(['scheduled', 'confirmed'] as const)('can cancel a %s booking before it starts', (status) => {
      expect(allowedActions(booking(status), 'client', BEFORE)).toEqual(['cancel']);
    });

    it('cannot act after the start time', () => {
      expect(allowedActions(booking('scheduled'), 'client', AFTER)).toEqual([]);
    });

    it.each(['cancelled', 'completed', 'no_show'] as const)('cannot act on %s', (status) => {
      expect(allowedActions(booking(status), 'client', BEFORE)).toEqual([]);
    });
  });

  describe('professional', () => {
    it('can confirm or cancel a scheduled booking before it starts', () => {
      expect(allowedActions(booking('scheduled'), 'professional', BEFORE)).toEqual([
        'confirm',
        'cancel',
      ]);
    });

    it('can only cancel a confirmed booking before it starts', () => {
      expect(allowedActions(booking('confirmed'), 'professional', BEFORE)).toEqual(['cancel']);
    });

    it.each(['scheduled', 'confirmed'] as const)(
      'can complete or mark no-show a %s booking after it starts',
      (status) => {
        expect(allowedActions(booking(status), 'professional', AFTER)).toEqual([
          'complete',
          'no_show',
        ]);
      },
    );

    it.each(['cancelled', 'completed', 'no_show'] as const)('cannot act on %s', (status) => {
      expect(allowedActions(booking(status), 'professional', AFTER)).toEqual([]);
    });
  });

  it('gives admins no actions', () => {
    expect(allowedActions(booking('scheduled'), 'admin', BEFORE)).toEqual([]);
  });
});

describe('BOOKING_STATUS', () => {
  it('labels every status in Spanish', () => {
    expect(Object.values(BOOKING_STATUS).map((s) => s.label)).toEqual([
      'Agendada',
      'Confirmada',
      'Cancelada',
      'Completada',
      'No asistió',
    ]);
  });
});

describe('validateBookingDetails', () => {
  it('requires an address for home visits', () => {
    expect(validateBookingDetails('home_visit', ' ', '')).toEqual({
      address: 'Ingresa la dirección donde te atenderán.',
    });
    expect(validateBookingDetails('in_person', '', '')).toEqual({});
  });

  it('limits notes to 500 characters', () => {
    expect(validateBookingDetails('telehealth', '', 'x'.repeat(501))).toEqual({
      notes: 'Las notas pueden tener máximo 500 caracteres.',
    });
  });
});

describe('bookingErrorOutcome', () => {
  const err = (code: string, status: number) => new ApiError(status, { statusCode: status, code, message: '' });

  it('refreshes slots and explains SLOT_TAKEN', () => {
    expect(bookingErrorOutcome(err('SLOT_TAKEN', 409))).toEqual({
      refreshSlots: true,
      message:
        'Otra persona acaba de reservar este horario. Actualizamos los horarios disponibles: elige otro.',
    });
  });

  it('refreshes slots on SLOT_UNAVAILABLE', () => {
    expect(bookingErrorOutcome(err('SLOT_UNAVAILABLE', 422)).refreshSlots).toBe(true);
  });

  it('keeps slots for other errors', () => {
    expect(bookingErrorOutcome(err('VALIDATION_ERROR', 400)).refreshSlots).toBe(false);
  });
});
