import { api } from '@/shared/api';
import type { QueryValue } from '@/shared/api/http-client';
import type {
  Page,
  PublicProfessional,
  Review,
  ServiceDetail,
  ServiceListItem,
} from '@/shared/api/types';

export const marketplaceApi = {
  search: (query: Record<string, QueryValue>) =>
    api.get<Page<ServiceListItem>>('/services', { query, auth: false }),
  service: (id: string) => api.get<ServiceDetail>(`/services/${id}`, { auth: false }),
  professional: (id: string) =>
    api.get<PublicProfessional>(`/professionals/${id}`, { auth: false }),
  reviews: (id: string, page: number, pageSize = 10) =>
    api.get<Page<Review>>(`/professionals/${id}/reviews`, {
      query: { page, pageSize },
      auth: false,
    }),
};

export const marketplaceKeys = {
  search: (q: string, filters: object) => ['services', 'search', q, filters] as const,
  service: (id: string) => ['services', id] as const,
  professional: (id: string) => ['professionals', id] as const,
  reviews: (id: string) => ['professionals', id, 'reviews'] as const,
};
