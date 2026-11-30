import { env } from '@/shared/config/env';

import { createHttpClient } from './http-client';

export { ApiError, NetworkError } from './http-client';
export type { HttpClient } from './http-client';

/** Shared client for the CuraYa backend (`curaya-backend`). */
export const api = createHttpClient({ baseUrl: env.apiUrl });
