import { api } from '@/shared/api';
import type {
  AvailabilityBlock,
  Category,
  Credential,
  CredentialType,
  Modality,
  ProfessionalProfile,
  Service,
  Specialty,
} from '@/shared/api/types';

export type ProfessionalProfileRequest = {
  specialtyId: number;
  licenseNumber: string;
  city: string;
  bio?: string;
};

export type CredentialUpload = {
  file: { uri: string; name: string; mimeType: string };
  type: CredentialType;
  title: string;
  institution: string;
  issuedYear: number;
};

export type ServiceRequest = {
  categoryId: number;
  title: string;
  description: string;
  priceCop: number;
  durationMin: number;
  modality: Modality;
};

export type ServiceUpdate = Partial<ServiceRequest> & { isActive?: boolean };

/** React Native's FormData accepts `{ uri, name, type }` file parts. */
export function buildCredentialFormData(upload: CredentialUpload): FormData {
  const form = new FormData();
  form.append('file', {
    uri: upload.file.uri,
    name: upload.file.name,
    type: upload.file.mimeType,
  } as unknown as Blob);
  form.append('type', upload.type);
  form.append('title', upload.title);
  form.append('institution', upload.institution);
  form.append('issuedYear', String(upload.issuedYear));
  return form;
}

export const practiceApi = {
  specialties: () => api.get<Specialty[]>('/specialties', { auth: false }),
  categories: () => api.get<Category[]>('/service-categories', { auth: false }),

  getProfile: () => api.get<ProfessionalProfile>('/professionals/me'),
  createProfile: (body: ProfessionalProfileRequest) =>
    api.post<ProfessionalProfile>('/professionals/me', body),
  updateProfile: (body: Partial<ProfessionalProfileRequest>) =>
    api.patch<ProfessionalProfile>('/professionals/me', body),

  credentials: () => api.get<Credential[]>('/professionals/me/credentials'),
  uploadCredential: (upload: CredentialUpload) =>
    api.post<Credential>('/professionals/me/credentials', buildCredentialFormData(upload)),
  deleteCredential: (id: string) => api.delete(`/professionals/me/credentials/${id}`),

  services: () => api.get<Service[]>('/professionals/me/services'),
  createService: (body: ServiceRequest) => api.post<Service>('/professionals/me/services', body),
  updateService: (id: string, body: ServiceUpdate) =>
    api.patch<Service>(`/professionals/me/services/${id}`, body),
  deleteService: (id: string) => api.delete(`/professionals/me/services/${id}`),

  availability: () => api.get<AvailabilityBlock[]>('/professionals/me/availability'),
  saveAvailability: (blocks: AvailabilityBlock[]) =>
    api.put<AvailabilityBlock[]>('/professionals/me/availability', blocks),
};

export const practiceKeys = {
  specialties: ['specialties'] as const,
  categories: ['service-categories'] as const,
  profile: ['professional', 'me'] as const,
  credentials: ['professional', 'me', 'credentials'] as const,
  services: ['professional', 'me', 'services'] as const,
  availability: ['professional', 'me', 'availability'] as const,
};
