/**
 * Public runtime configuration. Only EXPO_PUBLIC_* variables are inlined into
 * the bundle, so never put secrets here.
 */
export const env = {
  apiUrl: process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000/api/v1',
} as const;
