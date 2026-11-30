import { ApiError, NetworkError, createHttpClient } from './http-client';

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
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
});
