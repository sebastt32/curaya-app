import { NetworkError } from '@/shared/api/http-client';
import type { AuthResponse, User } from '@/shared/api/types';

/** Async key-value storage; backed by expo-secure-store in the app. */
export interface TokenStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

export type SessionStatus = 'loading' | 'anonymous' | 'authenticated';
export type SessionState = { status: SessionStatus; user: User | null };

export interface Session {
  load(): Promise<void>;
  getState(): SessionState;
  getAccessToken(): string | null;
  setAuth(auth: AuthResponse): Promise<void>;
  setUser(user: User): Promise<void>;
  /** Renews the access token. Concurrent callers share one request. */
  refresh(): Promise<string | null>;
  clear(): Promise<void>;
  subscribe(listener: () => void): () => void;
}

const KEYS = {
  access: 'curaya.accessToken',
  refresh: 'curaya.refreshToken',
  user: 'curaya.user',
} as const;

interface SessionOptions {
  storage: TokenStorage;
  refreshRequest: (refreshToken: string) => Promise<AuthResponse>;
}

export function createSession({ storage, refreshRequest }: SessionOptions): Session {
  let state: SessionState = { status: 'loading', user: null };
  let accessToken: string | null = null;
  let refreshToken: string | null = null;
  let inFlight: Promise<string | null> | null = null;
  const listeners = new Set<() => void>();

  function setState(next: SessionState) {
    state = next;
    listeners.forEach((listener) => listener());
  }

  async function clear() {
    accessToken = null;
    refreshToken = null;
    await Promise.all(Object.values(KEYS).map((key) => storage.removeItem(key)));
    setState({ status: 'anonymous', user: null });
  }

  async function setAuth(auth: AuthResponse) {
    accessToken = auth.accessToken;
    refreshToken = auth.refreshToken;
    await Promise.all([
      storage.setItem(KEYS.access, auth.accessToken),
      storage.setItem(KEYS.refresh, auth.refreshToken),
      storage.setItem(KEYS.user, JSON.stringify(auth.user)),
    ]);
    setState({ status: 'authenticated', user: auth.user });
  }

  async function doRefresh(): Promise<string | null> {
    if (!refreshToken) return null;
    try {
      const auth = await refreshRequest(refreshToken);
      await setAuth(auth);
      return auth.accessToken;
    } catch (error) {
      // Offline: keep the session so the user is not logged out by a flaky network.
      if (!(error instanceof NetworkError)) await clear();
      return null;
    }
  }

  return {
    async load() {
      try {
        const [access, refresh, rawUser] = await Promise.all([
          storage.getItem(KEYS.access),
          storage.getItem(KEYS.refresh),
          storage.getItem(KEYS.user),
        ]);
        const user = rawUser ? (JSON.parse(rawUser) as User) : null;
        if (refresh && user) {
          accessToken = access;
          refreshToken = refresh;
          setState({ status: 'authenticated', user });
          return;
        }
      } catch {
        // Corrupted storage: fall through to a clean anonymous session.
      }
      await clear();
    },
    getState: () => state,
    getAccessToken: () => accessToken,
    setAuth,
    async setUser(user) {
      await storage.setItem(KEYS.user, JSON.stringify(user));
      setState({ status: 'authenticated', user });
    },
    refresh() {
      if (!inFlight) {
        inFlight = doRefresh().finally(() => {
          inFlight = null;
        });
      }
      return inFlight;
    },
    clear,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
