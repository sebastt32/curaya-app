import { api } from '@/shared/api';
import type { Booking, BookingStatus, Page, Review, Slot } from '@/shared/api/types';

export type BookingScope = 'upcoming' | 'past';

export type CreateBookingRequest = {
  serviceId: string;
  startAt: string;
  address?: string;
  notes?: string;
};

export type ReviewRequest = { rating: number; comment?: string };

export const bookingsApi = {
  slots: (professionalId: string, serviceId: string, date: string) =>
    api.get<Slot[]>(`/professionals/${professionalId}/slots`, {
      query: { serviceId, date },
      auth: false,
    }),
  create: (body: CreateBookingRequest) => api.post<Booking>('/bookings', body),
  mine: (scope: BookingScope, page: number, pageSize = 20) =>
    api.get<Page<Booking>>('/bookings/me', { query: { scope, page, pageSize } }),
  get: (id: string) => api.get<Booking>(`/bookings/${id}`),
  changeStatus: (id: string, status: BookingStatus, comment?: string) =>
    api.patch<Booking>(`/bookings/${id}/status`, comment ? { status, comment } : { status }),
  review: (id: string, body: ReviewRequest) => api.post<Review>(`/bookings/${id}/review`, body),
};

export const bookingKeys = {
  all: ['bookings'] as const,
  mine: (scope: BookingScope) => ['bookings', 'me', scope] as const,
  detail: (id: string) => ['bookings', 'detail', id] as const,
  slots: (professionalId: string, serviceId: string, date: string) =>
    ['slots', professionalId, serviceId, date] as const,
};
