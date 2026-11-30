import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import type { AdminCredential, CredentialStatus, Page } from '@/shared/api/types';
import { getNextPageParam } from '@/shared/query/pagination';

import { adminApi, adminKeys, type CredentialDecision } from '../api';

export function useAdminCredentials(status: CredentialStatus) {
  return useInfiniteQuery({
    queryKey: adminKeys.credentials(status),
    queryFn: ({ pageParam }) => adminApi.credentials(status, pageParam),
    initialPageParam: 1,
    getNextPageParam,
  });
}

/** Finds a credential already loaded by the queue (there is no single-item endpoint). */
export function useCachedAdminCredential(id: string): AdminCredential | undefined {
  const queryClient = useQueryClient();
  const queries = queryClient.getQueriesData<{ pages: Page<AdminCredential>[] }>({
    queryKey: ['admin', 'credentials'],
  });
  for (const [, data] of queries) {
    const found = data?.pages.flatMap((page) => page.items).find((item) => item.id === id);
    if (found) return found;
  }
  return undefined;
}

export function useDecideCredential(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (decision: CredentialDecision) => adminApi.decide(id, decision),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'credentials'] }),
  });
}

export function useOpenCredentialFile() {
  return useMutation({ mutationFn: adminApi.fileUrl });
}
