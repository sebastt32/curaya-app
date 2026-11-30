import type { AuthResponse, User } from '@/shared/api/types';
import { NetworkError } from '@/shared/api/http-client';

import { createSession, type TokenStorage } from './session';

const user: User = {
  id: 'u1',
  email: 'ana@example.com',
  role: 'client',
  firstName: 'Ana',
  lastName: 'Pérez',
  phoneWhatsapp: null,
  whatsappOptIn: false,
  professionalId: null,
};

function auth(n: number): AuthResponse {
  return { accessToken: `access-${n}`, refreshToken: `refresh-${n}`, user };
}

function memoryStorage(initial: Record<string, string> = {}): TokenStorage & {
  data: Record<string, string>;
} {
  const data = { ...initial };
  return {
    data,
    getItem: jest.fn(async (key: string) => data[key] ?? null),
    setItem: jest.fn(async (key: string, value: string) => {
      data[key] = value;
    }),
    removeItem: jest.fn(async (key: string) => {
      delete data[key];
    }),
  };
}

describe('createSession', () => {
  it('starts anonymous when storage is empty', async () => {
    const session = createSession({ storage: memoryStorage(), refreshRequest: jest.fn() });
    await session.load();
    expect(session.getState()).toEqual({ status: 'anonymous', user: null });
  });

  it('persists tokens and user on sign in and restores them on load', async () => {
    const storage = memoryStorage();
    const first = createSession({ storage, refreshRequest: jest.fn() });
    await first.setAuth(auth(1));
    expect(first.getAccessToken()).toBe('access-1');

    const second = createSession({ storage, refreshRequest: jest.fn() });
    await second.load();
    expect(second.getState()).toEqual({ status: 'authenticated', user });
    expect(second.getAccessToken()).toBe('access-1');
  });

  it('runs a single in-flight refresh for concurrent callers', async () => {
    let resolve!: (value: AuthResponse) => void;
    const refreshRequest = jest.fn(
      () => new Promise<AuthResponse>((r) => (resolve = r)),
    );
    const session = createSession({ storage: memoryStorage(), refreshRequest });
    await session.setAuth(auth(1));

    const a = session.refresh();
    const b = session.refresh();
    resolve(auth(2));

    await expect(Promise.all([a, b])).resolves.toEqual(['access-2', 'access-2']);
    expect(refreshRequest).toHaveBeenCalledTimes(1);
    expect(refreshRequest).toHaveBeenCalledWith('refresh-1');
    expect(session.getAccessToken()).toBe('access-2');
  });

  it('signs out when the refresh is rejected', async () => {
    const storage = memoryStorage();
    const refreshRequest = jest.fn().mockRejectedValue(new Error('expired'));
    const session = createSession({ storage, refreshRequest });
    await session.setAuth(auth(1));
    const listener = jest.fn();
    session.subscribe(listener);

    await expect(session.refresh()).resolves.toBeNull();
    expect(session.getState()).toEqual({ status: 'anonymous', user: null });
    expect(storage.data).toEqual({});
    expect(listener).toHaveBeenCalled();
  });

  it('keeps the session when the refresh fails because of the network', async () => {
    const refreshRequest = jest.fn().mockRejectedValue(new NetworkError(new Error('offline')));
    const session = createSession({ storage: memoryStorage(), refreshRequest });
    await session.setAuth(auth(1));

    await expect(session.refresh()).resolves.toBeNull();
    expect(session.getState().status).toBe('authenticated');
  });

  it('returns null without calling the server when there is no refresh token', async () => {
    const refreshRequest = jest.fn();
    const session = createSession({ storage: memoryStorage(), refreshRequest });
    await expect(session.refresh()).resolves.toBeNull();
    expect(refreshRequest).not.toHaveBeenCalled();
  });

  it('updates the stored user', async () => {
    const storage = memoryStorage();
    const session = createSession({ storage, refreshRequest: jest.fn() });
    await session.setAuth(auth(1));
    await session.setUser({ ...user, firstName: 'Ana María' });
    expect(session.getState().user?.firstName).toBe('Ana María');
    expect(JSON.parse(storage.data['curaya.user']).firstName).toBe('Ana María');
  });
});
