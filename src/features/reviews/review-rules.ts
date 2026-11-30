import type { Booking, Role } from '@/shared/api/types';

export const COMMENT_MAX = 500;

/** Only the client can review, once, and only completed bookings. */
export function canReview(booking: Pick<Booking, 'status' | 'hasReview'>, role: Role): boolean {
  return role === 'client' && booking.status === 'completed' && !booking.hasReview;
}

export function validateReview(
  rating: number,
  comment: string,
): { rating?: string; comment?: string } {
  const errors: { rating?: string; comment?: string } = {};
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.rating = 'Elige de 1 a 5 estrellas.';
  }
  if (comment.length > COMMENT_MAX) {
    errors.comment = `El comentario puede tener máximo ${COMMENT_MAX} caracteres.`;
  }
  return errors;
}
