import { createContext } from 'react';

import type { AuthResponse, CurrentUser } from '../types/auth';

export type AuthStatus =
  'loading' | 'authenticated' | 'unauthenticated' | 'error';

export interface AuthContextValue {
  status: AuthStatus;
  user: CurrentUser | null;
  startSession: (response: AuthResponse) => void;
  endSession: () => void;
  retrySession: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
