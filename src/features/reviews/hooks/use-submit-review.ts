import { useMutation, useQueryClient } from '@tanstack/react-query';

import { bookingKeys, bookingsApi, type ReviewRequest } from '@/features/bookings/api';
import { marketplaceKeys } from '@/features/marketplace/api';
import { hasErrorCode } from '@/shared/api/error-messages';
import type { Booking } from '@/shared/api/types';

export function useSubmitReview(booking: Booking) {
  const queryClient = useQueryClient();
  const markReviewed = () =>
    queryClient.setQueryData<Booking>(bookingKeys.detail(booking.id), (current) =>
      current ? { ...current, hasReview: true } : current,
    );

  return useMutation({
    mutationFn: (review: ReviewRequest) => bookingsApi.review(booking.id, review),
    onSuccess: () => {
      markReviewed();
      void queryClient.invalidateQueries({ queryKey: ['bookings', 'me'] });
      void queryClient.invalidateQueries({ queryKey: marketplaceKeys.professional(booking.professional.id) });
      void queryClient.invalidateQueries({ queryKey: marketplaceKeys.reviews(booking.professional.id) });
    },
    onError: (error) => {
      if (hasErrorCode(error, 'ALREADY_REVIEWED')) markReviewed();
    },
  });
}
