import type { ApiErrorBody, ApiErrorCode } from './types';

/** Error code used when the response body does not follow the contract error shape. */
export type ClientErrorCode = ApiErrorCode | 'UNKNOWN';

function isContractError(body: unknown): body is ApiErrorBody {
  return (
    typeof body === 'object' &&
    body !== null &&
    typeof (body as { code?: unknown }).code === 'string'
  );
}

/** The server answered with a non-2xx status. */
export class ApiError extends Error {
  readonly code: ClientErrorCode;
  readonly serverMessage: string | null;
  readonly fieldErrors: Record<string, string>;

  constructor(
    readonly status: number,
    readonly body: unknown,
  ) {
    super(`API request failed with status ${status}`);
    this.name = 'ApiError';
    if (isContractError(body)) {
      this.code = body.code;
      this.serverMessage = typeof body.message === 'string' ? body.message : null;
      this.fieldErrors = body.details?.fields ?? {};
    } else {
      this.code = 'UNKNOWN';
      this.serverMessage = null;
      this.fieldErrors = {};
    }
  }
}

/** The request never got a response (offline, DNS, timeout). */
export class NetworkError extends Error {
  constructor(readonly cause: unknown) {
    super('Network request failed');
    this.name = 'NetworkError';
  }
}

type FetchFn = (url: string, init: RequestInit) => Promise<Response>;

/** Supplies the access token and renews it after a 401. */
export interface TokenProvider {
  getAccessToken(): string | null;
  /** Returns the new access token, or null when the session cannot be renewed. */
  refreshAccessToken(): Promise<string | null>;
}

export type QueryValue = string | number | boolean | null | undefined;

export interface RequestOptions {
  query?: Record<string, QueryValue>;
  /** Attach the bearer token and refresh on 401. Defaults to true. */
  auth?: boolean;
}

export interface HttpClientOptions {
  baseUrl: string;
  fetchFn?: FetchFn;
  timeoutMs?: number;
  tokenProvider?: TokenProvider;
}

export interface HttpClient {
  get<T>(path: string, options?: RequestOptions): Promise<T>;
  post<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T>;
  put<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T>;
  patch<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T>;
  delete<T = void>(path: string, options?: RequestOptions): Promise<T>;
}

function buildQuery(query: Record<string, QueryValue> | undefined): string {
  if (!query) return '';
  const parts = Object.entries(query)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
  return parts.length ? `?${parts.join('&')}` : '';
}

export function createHttpClient({
  baseUrl,
  fetchFn = fetch,
  timeoutMs = 10_000,
  tokenProvider,
}: HttpClientOptions): HttpClient {
  const root = baseUrl.replace(/\/+$/, '');

  async function send(
    method: string,
    url: string,
    body: unknown,
    token: string | null,
  ): Promise<Response> {
    const headers: Record<string, string> = { Accept: 'application/json' };
    let payload: BodyInit | undefined;
    if (body instanceof FormData) {
      // Let fetch set the multipart boundary.
      payload = body;
    } else if (body !== undefined) {
      headers['Content-Type'] = 'application/json';
      payload = JSON.stringify(body);
    }
    if (token) headers.Authorization = `Bearer ${token}`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetchFn(url, { method, headers, body: payload, signal: controller.signal });
    } catch (error) {
      throw new NetworkError(error);
    } finally {
      clearTimeout(timer);
    }
  }

  async function request<T>(
    method: string,
    path: string,
    body: unknown,
    options: RequestOptions = {},
  ): Promise<T> {
    const url = `${root}/${path.replace(/^\/+/, '')}${buildQuery(options.query)}`;
    const useAuth = options.auth !== false && tokenProvider !== undefined;
    const token = useAuth ? tokenProvider.getAccessToken() : null;

    let response = await send(method, url, body, token);
    if (response.status === 401 && useAuth && token) {
      const renewed = await tokenProvider.refreshAccessToken();
      if (renewed) response = await send(method, url, body, renewed);
    }

    if (response.status === 204) return undefined as T;
    const parsed: unknown = await response.json().catch(() => null);
    if (!response.ok) {
      throw new ApiError(response.status, parsed);
    }
    return parsed as T;
  }

  return {
    get: (path, options) => request('GET', path, undefined, options),
    post: (path, body, options) => request('POST', path, body, options),
    put: (path, body, options) => request('PUT', path, body, options),
    patch: (path, body, options) => request('PATCH', path, body, options),
    delete: (path, options) => request('DELETE', path, undefined, options),
  };
}
