import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { authApi } from '@/features/auth/api';
import { useAuth } from '@/features/auth/auth-provider';
import { ApiError } from '@/shared/api/http-client';
import type { ProfessionalProfile } from '@/shared/api/types';

import {
  practiceApi,
  practiceKeys,
  type CredentialUpload,
  type ProfessionalProfileRequest,
} from '../api';

export function useSpecialties() {
  return useQuery({
    queryKey: practiceKeys.specialties,
    queryFn: practiceApi.specialties,
    staleTime: Infinity,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: practiceKeys.categories,
    queryFn: practiceApi.categories,
    staleTime: Infinity,
  });
}

/** The signed-in professional's profile, or null when it was not created yet. */
export function useProfessionalProfile() {
  return useQuery({
    queryKey: practiceKeys.profile,
    queryFn: async (): Promise<ProfessionalProfile | null> => {
      try {
        return await practiceApi.getProfile();
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) return null;
        throw error;
      }
    },
  });
}

export function useSaveProfessionalProfile(exists: boolean) {
  const queryClient = useQueryClient();
  const { setUser } = useAuth();
  return useMutation({
    mutationFn: (body: ProfessionalProfileRequest) =>
      exists ? practiceApi.updateProfile(body) : practiceApi.createProfile(body),
    onSuccess: async (profile) => {
      queryClient.setQueryData(practiceKeys.profile, profile);
      if (!exists) {
        // professionalId is now set on the user.
        try {
          await setUser(await authApi.me());
        } catch {
          // Best effort: the next app start refreshes the user anyway.
        }
      }
    },
  });
}

export function useCredentials() {
  return useQuery({ queryKey: practiceKeys.credentials, queryFn: practiceApi.credentials });
}

export function useUploadCredential() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (upload: CredentialUpload) => practiceApi.uploadCredential(upload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: practiceKeys.credentials }),
  });
}

export function useDeleteCredential() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: practiceApi.deleteCredential,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: practiceKeys.credentials }),
  });
}
