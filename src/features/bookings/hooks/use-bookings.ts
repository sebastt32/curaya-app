import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { Booking } from '@/shared/api/types';
import { getNextPageParam } from '@/shared/query/pagination';

import { ACTION_STATUS, type BookingAction } from '../booking-rules';
import { bookingKeys, bookingsApi, type BookingScope, type CreateBookingRequest } from '../api';

export function useSlots(professionalId: string | undefined, serviceId: string, date: string) {
  return useQuery({
    queryKey: bookingKeys.slots(professionalId ?? '', serviceId, date),
    queryFn: () => bookingsApi.slots(professionalId ?? '', serviceId, date),
    enabled: Boolean(professionalId),
    staleTime: 0,
  });
}

export function useCreateBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateBookingRequest) => bookingsApi.create(body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: bookingKeys.all }),
  });
}

export function useMyBookings(scope: BookingScope) {
  return useInfiniteQuery({
    queryKey: bookingKeys.mine(scope),
    queryFn: ({ pageParam }) => bookingsApi.mine(scope, pageParam),
    initialPageParam: 1,
    getNextPageParam,
  });
}

export function useBooking(id: string) {
  return useQuery({ queryKey: bookingKeys.detail(id), queryFn: () => bookingsApi.get(id) });
}

export function useChangeBookingStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ booking, action }: { booking: Booking; action: BookingAction }) =>
      bookingsApi.changeStatus(booking.id, ACTION_STATUS[action]),
    onSuccess: (updated) => {
      queryClient.setQueryData(bookingKeys.detail(updated.id), updated);
      return queryClient.invalidateQueries({ queryKey: ['bookings', 'me'] });
    },
  });
}
