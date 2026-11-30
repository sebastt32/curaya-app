import type { QueryValue } from '@/shared/api/http-client';
import type { Modality, Rating } from '@/shared/api/types';
import { parseCop } from '@/shared/format/money';

export type SortOption = 'relevance' | 'price_asc' | 'price_desc' | 'rating';

export type SearchFilters = {
  categoryId: number | null;
  specialtyId: number | null;
  city: string;
  modality: Modality | null;
  minPrice: string;
  maxPrice: string;
  verifiedOnly: boolean;
  sort: SortOption;
};

export const EMPTY_FILTERS: SearchFilters = {
  categoryId: null,
  specialtyId: null,
  city: '',
  modality: null,
  minPrice: '',
  maxPrice: '',
  verifiedOnly: false,
  sort: 'relevance',
};

export const SORT_LABELS: Record<SortOption, string> = {
  relevance: 'Relevancia',
  price_asc: 'Menor precio',
  price_desc: 'Mayor precio',
  rating: 'Mejor calificados',
};

export const PAGE_SIZE = 20;

/** Builds the `GET /services` query, omitting empty filters. */
export function buildSearchQuery(
  text: string,
  filters: SearchFilters,
  page: number,
): Record<string, QueryValue> {
  const query: Record<string, QueryValue> = {};
  const q = text.trim();
  const city = filters.city.trim();
  const minPrice = parseCop(filters.minPrice);
  const maxPrice = parseCop(filters.maxPrice);
  if (q) query.q = q;
  if (filters.categoryId != null) query.categoryId = filters.categoryId;
  if (filters.specialtyId != null) query.specialtyId = filters.specialtyId;
  if (city) query.city = city;
  if (filters.modality) query.modality = filters.modality;
  if (minPrice != null) query.minPrice = minPrice;
  if (maxPrice != null) query.maxPrice = maxPrice;
  if (filters.verifiedOnly) query.verifiedOnly = true;
  query.sort = filters.sort;
  query.page = page;
  query.pageSize = PAGE_SIZE;
  return query;
}

export function countActiveFilters(filters: SearchFilters): number {
  return [
    filters.categoryId != null,
    filters.specialtyId != null,
    filters.city.trim() !== '',
    filters.modality != null,
    filters.minPrice.trim() !== '',
    filters.maxPrice.trim() !== '',
    filters.verifiedOnly,
  ].filter(Boolean).length;
}

export function formatRating(rating: Rating): string {
  if (rating.average == null || rating.count === 0) return 'Sin reseñas';
  return `★ ${rating.average.toFixed(1).replace('.', ',')} (${rating.count})`;
}
