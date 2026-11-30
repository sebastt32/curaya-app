import { useQueryClient } from '@tanstack/react-query';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from 'react';

import { session } from '@/shared/api';
import type { AuthResponse, User } from '@/shared/api/types';
import type { SessionStatus } from '@/shared/auth/session';

import { authApi } from './api';

type AuthContextValue = {
  status: SessionStatus;
  user: User | null;
  signIn: (auth: AuthResponse) => Promise<void>;
  signOut: () => Promise<void>;
  setUser: (user: User) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const state = useSyncExternalStore(session.subscribe, session.getState);

  useEffect(() => {
    void session.load().then(async () => {
      if (session.getState().status !== 'authenticated') return;
      // Refresh the cached user (role or profile may have changed on the server).
      try {
        await session.setUser(await authApi.me());
      } catch {
        // Offline or expired: the http client already handled the session.
      }
    });
  }, []);

  const signIn = useCallback((auth: AuthResponse) => session.setAuth(auth), []);
  const signOut = useCallback(async () => {
    await session.clear();
    queryClient.clear();
  }, [queryClient]);
  const setUser = useCallback((user: User) => session.setUser(user), []);

  const value = useMemo(
    () => ({ status: state.status, user: state.user, signIn, signOut, setUser }),
    [state, signIn, signOut, setUser],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
