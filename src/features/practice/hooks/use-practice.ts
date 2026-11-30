import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { authApi } from '@/features/auth/api';
import { useAuth } from '@/features/auth/auth-provider';
import { ApiError } from '@/shared/api/http-client';
import type { AvailabilityBlock, ProfessionalProfile } from '@/shared/api/types';

import {
  practiceApi,
  practiceKeys,
  type CredentialUpload,
  type ProfessionalProfileRequest,
  type ServiceRequest,
  type ServiceUpdate,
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

export function useMyServices() {
  return useQuery({ queryKey: practiceKeys.services, queryFn: practiceApi.services });
}

export function useSaveService(id: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: ServiceRequest) =>
      id ? practiceApi.updateService(id, body) : practiceApi.createService(body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: practiceKeys.services }),
  });
}

export function useUpdateService() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: ServiceUpdate }) =>
      practiceApi.updateService(id, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: practiceKeys.services }),
  });
}

export function useDeleteService() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: practiceApi.deleteService,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: practiceKeys.services }),
  });
}

export function useAvailability() {
  return useQuery({ queryKey: practiceKeys.availability, queryFn: practiceApi.availability });
}

export function useSaveAvailability() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (blocks: AvailabilityBlock[]) => practiceApi.saveAvailability(blocks),
    onSuccess: (saved) => queryClient.setQueryData(practiceKeys.availability, saved),
  });
}
