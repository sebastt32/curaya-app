import { ApiError, NetworkError, createHttpClient, type TokenProvider } from './http-client';

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function emptyResponse(status: number): Response {
  return new Response(null, { status });
}

describe('createHttpClient', () => {
  it('joins the base URL and path and parses JSON', async () => {
    const fetchFn = jest.fn().mockResolvedValue(jsonResponse(200, { status: 'ok' }));
    const client = createHttpClient({ baseUrl: 'https://api.curaya.co/api/v1/', fetchFn });

    await expect(client.get('/health')).resolves.toEqual({ status: 'ok' });
    expect(fetchFn).toHaveBeenCalledWith(
      'https://api.curaya.co/api/v1/health',
      expect.objectContaining({ method: 'GET' }),
    );
  });

  it('throws ApiError with status and body on non-2xx responses', async () => {
    const fetchFn = jest
      .fn()
      .mockResolvedValue(jsonResponse(409, { message: 'Horario no disponible' }));
    const client = createHttpClient({ baseUrl: 'http://x', fetchFn });

    const error = await client.get('/bookings').catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 409, body: { message: 'Horario no disponible' } });
  });

  it('parses the contract error shape into code, message and field details', async () => {
    const fetchFn = jest.fn().mockResolvedValue(
      jsonResponse(400, {
        statusCode: 400,
        code: 'VALIDATION_ERROR',
        message: 'Datos inválidos',
        details: { fields: { email: 'Correo inválido' } },
      }),
    );
    const client = createHttpClient({ baseUrl: 'http://x', fetchFn });

    const error = (await client.post('/auth/register', {}).catch((e: unknown) => e)) as ApiError;
    expect(error.code).toBe('VALIDATION_ERROR');
    expect(error.serverMessage).toBe('Datos inválidos');
    expect(error.fieldErrors).toEqual({ email: 'Correo inválido' });
  });

  it('falls back to UNKNOWN code when the body is not a contract error', async () => {
    const fetchFn = jest.fn().mockResolvedValue(jsonResponse(502, 'bad gateway'));
    const client = createHttpClient({ baseUrl: 'http://x', fetchFn });

    const error = (await client.get('/x').catch((e: unknown) => e)) as ApiError;
    expect(error.code).toBe('UNKNOWN');
    expect(error.fieldErrors).toEqual({});
  });

  it('throws NetworkError when the request cannot be sent', async () => {
    const fetchFn = jest.fn().mockRejectedValue(new TypeError('Network request failed'));
    const client = createHttpClient({ baseUrl: 'http://x', fetchFn });

    await expect(client.get('/health')).rejects.toBeInstanceOf(NetworkError);
  });

  it('aborts and throws NetworkError after the timeout', async () => {
    jest.useFakeTimers();
    const fetchFn = jest.fn(
      (_url: string, init: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init.signal?.addEventListener('abort', () => reject(new Error('aborted')));
        }),
    );
    const client = createHttpClient({ baseUrl: 'http://x', fetchFn, timeoutMs: 1000 });

    const pending = client.get('/slow');
    jest.advanceTimersByTime(1000);
    await expect(pending).rejects.toBeInstanceOf(NetworkError);
    jest.useRealTimers();
  });

  it('sends JSON bodies with POST, PUT, PATCH and DELETE', async () => {
    const fetchFn = jest.fn().mockResolvedValue(jsonResponse(200, { ok: true }));
    const client = createHttpClient({ baseUrl: 'http://x', fetchFn });

    await client.post('/a', { a: 1 });
    await client.put('/b', [1]);
    await client.patch('/c', { c: true });
    await client.delete('/d');

    const calls = fetchFn.mock.calls.map(([url, init]: [string, RequestInit]) => [
      url,
      init.method,
      init.body,
      (init.headers as Record<string, string>)['Content-Type'],
    ]);
    expect(calls).toEqual([
      ['http://x/a', 'POST', '{"a":1}', 'application/json'],
      ['http://x/b', 'PUT', '[1]', 'application/json'],
      ['http://x/c', 'PATCH', '{"c":true}', 'application/json'],
      ['http://x/d', 'DELETE', undefined, undefined],
    ]);
  });

  it('builds query strings and skips empty values', async () => {
    const fetchFn = jest.fn().mockResolvedValue(jsonResponse(200, {}));
    const client = createHttpClient({ baseUrl: 'http://x', fetchFn });

    await client.get('/services', {
      query: { q: 'fisio terapia', page: 2, verifiedOnly: true, city: '', modality: undefined },
    });
    expect(fetchFn.mock.calls[0][0]).toBe(
      'http://x/services?q=fisio%20terapia&page=2&verifiedOnly=true',
    );
  });

  it('sends multipart bodies without forcing a Content-Type', async () => {
    const fetchFn = jest.fn().mockResolvedValue(jsonResponse(201, { id: '1' }));
    const client = createHttpClient({ baseUrl: 'http://x', fetchFn });
    const form = new FormData();
    form.append('title', 'Grado');

    await client.post('/upload', form);
    const init = fetchFn.mock.calls[0][1] as RequestInit;
    expect(init.body).toBe(form);
    expect((init.headers as Record<string, string>)['Content-Type']).toBeUndefined();
  });

  it('resolves undefined for 204 No Content', async () => {
    const fetchFn = jest.fn().mockResolvedValue(emptyResponse(204));
    const client = createHttpClient({ baseUrl: 'http://x', fetchFn });

    await expect(client.delete('/x')).resolves.toBeUndefined();
  });

  describe('authentication', () => {
    function provider(overrides: Partial<TokenProvider> = {}): TokenProvider {
      return {
        getAccessToken: jest.fn(() => 'access-1'),
        refreshAccessToken: jest.fn(async () => 'access-2'),
        ...overrides,
      };
    }

    it('injects the bearer token', async () => {
      const fetchFn = jest.fn().mockResolvedValue(jsonResponse(200, {}));
      const client = createHttpClient({ baseUrl: 'http://x', fetchFn, tokenProvider: provider() });

      await client.get('/me');
      const headers = fetchFn.mock.calls[0][1].headers as Record<string, string>;
      expect(headers.Authorization).toBe('Bearer access-1');
    });

    it('does not inject the token when auth is disabled for the request', async () => {
      const fetchFn = jest.fn().mockResolvedValue(jsonResponse(200, {}));
      const client = createHttpClient({ baseUrl: 'http://x', fetchFn, tokenProvider: provider() });

      await client.post('/auth/login', {}, { auth: false });
      const headers = fetchFn.mock.calls[0][1].headers as Record<string, string>;
      expect(headers.Authorization).toBeUndefined();
    });

    it('refreshes on 401 and retries once with the new token', async () => {
      const fetchFn = jest
        .fn()
        .mockResolvedValueOnce(jsonResponse(401, { statusCode: 401, code: 'UNAUTHORIZED' }))
        .mockResolvedValueOnce(jsonResponse(200, { id: 'u1' }));
      const tokens = provider();
      const client = createHttpClient({ baseUrl: 'http://x', fetchFn, tokenProvider: tokens });

      await expect(client.get('/me')).resolves.toEqual({ id: 'u1' });
      expect(tokens.refreshAccessToken).toHaveBeenCalledTimes(1);
      const retryHeaders = fetchFn.mock.calls[1][1].headers as Record<string, string>;
      expect(retryHeaders.Authorization).toBe('Bearer access-2');
    });

    it('throws the original 401 when the refresh fails', async () => {
      const fetchFn = jest
        .fn()
        .mockResolvedValue(jsonResponse(401, { statusCode: 401, code: 'UNAUTHORIZED' }));
      const tokens = provider({ refreshAccessToken: jest.fn(async () => null) });
      const client = createHttpClient({ baseUrl: 'http://x', fetchFn, tokenProvider: tokens });

      await expect(client.get('/me')).rejects.toMatchObject({ status: 401, code: 'UNAUTHORIZED' });
      expect(fetchFn).toHaveBeenCalledTimes(1);
    });

    it('does not refresh when there was no token to begin with', async () => {
      const fetchFn = jest
        .fn()
        .mockResolvedValue(jsonResponse(401, { statusCode: 401, code: 'UNAUTHORIZED' }));
      const tokens = provider({ getAccessToken: jest.fn(() => null) });
      const client = createHttpClient({ baseUrl: 'http://x', fetchFn, tokenProvider: tokens });

      await expect(client.get('/me')).rejects.toBeInstanceOf(ApiError);
      expect(tokens.refreshAccessToken).not.toHaveBeenCalled();
    });

    it('does not refresh on INVALID_CREDENTIALS from unauthenticated requests', async () => {
      const fetchFn = jest
        .fn()
        .mockResolvedValue(jsonResponse(401, { statusCode: 401, code: 'INVALID_CREDENTIALS' }));
      const tokens = provider();
      const client = createHttpClient({ baseUrl: 'http://x', fetchFn, tokenProvider: tokens });

      await expect(client.post('/auth/login', {}, { auth: false })).rejects.toMatchObject({
        code: 'INVALID_CREDENTIALS',
      });
      expect(tokens.refreshAccessToken).not.toHaveBeenCalled();
    });
  });
});
