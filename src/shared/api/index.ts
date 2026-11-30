import { secureStorage } from '@/shared/auth/secure-storage';
import { createSession } from '@/shared/auth/session';
import { env } from '@/shared/config/env';

import { createHttpClient } from './http-client';
import type { AuthResponse } from './types';

export { ApiError, NetworkError } from './http-client';
export type { HttpClient } from './http-client';

/** Client without token handling; used only to renew the session. */
const anonymousClient = createHttpClient({ baseUrl: env.apiUrl });

/** The signed-in session (tokens in secure storage, single in-flight refresh). */
export const session = createSession({
  storage: secureStorage,
  refreshRequest: (refreshToken) =>
    anonymousClient.post<AuthResponse>('/auth/refresh', { refreshToken }, { auth: false }),
});

/** Shared client for the CuraYa backend (`curaya-backend`). */
export const api = createHttpClient({
  baseUrl: env.apiUrl,
  tokenProvider: {
    getAccessToken: () => session.getAccessToken(),
    refreshAccessToken: () => session.refresh(),
  },
});
