import type { Page } from '@/shared/api/types';

/** Next page number for `useInfiniteQuery`, or undefined after the last page. */
export function getNextPageParam(last: Page<unknown>): number | undefined {
  return last.page * last.pageSize < last.total ? last.page + 1 : undefined;
}
