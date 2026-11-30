import { api } from '@/shared/api';
import type {
  AdminCredential,
  Credential,
  CredentialStatus,
  Page,
  SignedFileUrl,
} from '@/shared/api/types';

export type CredentialDecision =
  | { status: 'approved' }
  | { status: 'rejected'; rejectionReason: string };

export const adminApi = {
  credentials: (status: CredentialStatus, page: number, pageSize = 20) =>
    api.get<Page<AdminCredential>>('/admin/credentials', { query: { status, page, pageSize } }),
  fileUrl: (id: string) => api.get<SignedFileUrl>(`/admin/credentials/${id}/file-url`),
  decide: (id: string, decision: CredentialDecision) =>
    api.patch<Credential>(`/admin/credentials/${id}`, decision),
};

export const adminKeys = {
  credentials: (status: CredentialStatus) => ['admin', 'credentials', status] as const,
};
