import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  type PropsWithChildren,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { AUTH_SESSION_EXPIRED_EVENT } from '@/lib/api/api-client';
import { tokenStorage } from '@/lib/api/token-storage';

import { authKeys } from '../api/auth-keys';
import { getCurrentUser } from '../../users/api/profile-api';
import type { AuthResponse } from '../types/auth';
import {
  AuthContext,
  type AuthContextValue,
  type AuthStatus,
} from './auth-context';
import { clearSessionQueryCache } from './session-query-cache';

export function AuthProvider({ children }: PropsWithChildren) {
  const queryClient = useQueryClient();
  const [expectsSession, setExpectsSession] = useState(
    () => tokenStorage.read() !== null,
  );
  const sessionQuery = useQuery({
    queryKey: authKeys.session(),
    queryFn: getCurrentUser,
    enabled: expectsSession,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  const endSession = useCallback(() => {
    tokenStorage.clear();
    setExpectsSession(false);
    clearSessionQueryCache(queryClient);
  }, [queryClient]);

  const startSession = useCallback(
    (response: AuthResponse) => {
      clearSessionQueryCache(queryClient);
      tokenStorage.write({
        accessToken: response.accessToken,
        refreshToken: response.refreshToken,
        accessTokenExpiresAt: response.accessTokenExpiresAt,
        refreshTokenExpiresAt: response.refreshTokenExpiresAt,
      });
      queryClient.setQueryData(authKeys.session(), response.user);
      setExpectsSession(true);
    },
    [queryClient],
  );

  useEffect(() => {
    window.addEventListener(AUTH_SESSION_EXPIRED_EVENT, endSession);
    return () =>
      window.removeEventListener(AUTH_SESSION_EXPIRED_EVENT, endSession);
  }, [endSession]);

  const status: AuthStatus = !expectsSession
    ? 'unauthenticated'
    : sessionQuery.isPending
      ? 'loading'
      : sessionQuery.isError
        ? 'error'
        : 'authenticated';

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user: sessionQuery.data ?? null,
      startSession,
      endSession,
      retrySession: async () => {
        await sessionQuery.refetch();
      },
    }),
    [endSession, sessionQuery, startSession, status],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
