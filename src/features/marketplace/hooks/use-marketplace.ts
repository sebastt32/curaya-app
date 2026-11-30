import { useInfiniteQuery, useQuery } from '@tanstack/react-query';

import { getNextPageParam } from '@/shared/query/pagination';

import { marketplaceApi, marketplaceKeys } from '../api';
import { buildSearchQuery, type SearchFilters } from '../search';

export function useServiceSearch(text: string, filters: SearchFilters) {
  return useInfiniteQuery({
    queryKey: marketplaceKeys.search(text, filters),
    queryFn: ({ pageParam }) => marketplaceApi.search(buildSearchQuery(text, filters, pageParam)),
    initialPageParam: 1,
    getNextPageParam,
  });
}

export function useServiceDetail(id: string) {
  return useQuery({ queryKey: marketplaceKeys.service(id), queryFn: () => marketplaceApi.service(id) });
}

export function usePublicProfessional(id: string) {
  return useQuery({
    queryKey: marketplaceKeys.professional(id),
    queryFn: () => marketplaceApi.professional(id),
  });
}

export function useProfessionalReviews(id: string) {
  return useInfiniteQuery({
    queryKey: marketplaceKeys.reviews(id),
    queryFn: ({ pageParam }) => marketplaceApi.reviews(id, pageParam),
    initialPageParam: 1,
    getNextPageParam,
  });
}
