import type { BookingStatus } from '@/shared/api/types';

import { canReview, validateReview } from './review-rules';

const booking = (status: BookingStatus, hasReview = false) => ({ status, hasReview });

describe('canReview', () => {
  it('lets the client review a completed booking once', () => {
    expect(canReview(booking('completed'), 'client')).toBe(true);
    expect(canReview(booking('completed', true), 'client')).toBe(false);
  });

  it.each(['scheduled', 'confirmed', 'cancelled', 'no_show'] as const)('rejects %s bookings', (s) => {
    expect(canReview(booking(s), 'client')).toBe(false);
  });

  it('never lets professionals or admins review', () => {
    expect(canReview(booking('completed'), 'professional')).toBe(false);
    expect(canReview(booking('completed'), 'admin')).toBe(false);
  });
});

describe('validateReview', () => {
  it('requires a 1-5 rating', () => {
    expect(validateReview(0, '')).toEqual({ rating: 'Elige de 1 a 5 estrellas.' });
    expect(validateReview(6, '')).toEqual({ rating: 'Elige de 1 a 5 estrellas.' });
    expect(validateReview(4, '')).toEqual({});
  });

  it('limits the comment to 500 characters', () => {
    expect(validateReview(5, 'x'.repeat(501))).toEqual({
      comment: 'El comentario puede tener máximo 500 caracteres.',
    });
  });
});
