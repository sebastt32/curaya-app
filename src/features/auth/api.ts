import { api } from '@/shared/api';
import type { AuthResponse, User } from '@/shared/api/types';

export type RegisterRequest = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: 'client' | 'professional';
  phoneWhatsapp?: string;
  whatsappOptIn: boolean;
  dataConsent: true;
};

export type UpdateMeRequest = {
  firstName?: string;
  lastName?: string;
  phoneWhatsapp?: string;
  whatsappOptIn?: boolean;
};

export const authApi = {
  register: (body: RegisterRequest) =>
    api.post<AuthResponse>('/auth/register', body, { auth: false }),
  login: (body: { email: string; password: string }) =>
    api.post<AuthResponse>('/auth/login', body, { auth: false }),
  me: () => api.get<User>('/me'),
  updateMe: (body: UpdateMeRequest) => api.patch<User>('/me', body),
  savePushToken: (token: string) => api.put<void>('/me/push-token', { token }),
};
