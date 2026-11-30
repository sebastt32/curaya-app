/** The server answered with a non-2xx status. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly body: unknown,
  ) {
    super(`API request failed with status ${status}`);
    this.name = 'ApiError';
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

export interface HttpClientOptions {
  baseUrl: string;
  fetchFn?: FetchFn;
  timeoutMs?: number;
}

export interface HttpClient {
  get<T>(path: string): Promise<T>;
}

export function createHttpClient({
  baseUrl,
  fetchFn = fetch,
  timeoutMs = 10_000,
}: HttpClientOptions): HttpClient {
  const root = baseUrl.replace(/\/+$/, '');

  async function request<T>(method: string, path: string): Promise<T> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    let response: Response;
    try {
      response = await fetchFn(`${root}/${path.replace(/^\/+/, '')}`, {
        method,
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });
    } catch (error) {
      throw new NetworkError(error);
    } finally {
      clearTimeout(timer);
    }

    const body: unknown = await response.json().catch(() => null);
    if (!response.ok) {
      throw new ApiError(response.status, body);
    }
    return body as T;
  }

  return {
    get: (path) => request('GET', path),
  };
}
