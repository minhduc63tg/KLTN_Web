import type { AuthStatus } from '../context/auth-context';
import type { UserRole } from '../types/auth';

export type RouteAccessDecision =
  'allow' | 'loading' | 'error' | 'login' | 'dashboard';

export function getProtectedRouteDecision(
  status: AuthStatus,
): RouteAccessDecision {
  if (status === 'loading' || status === 'error') return status;
  return status === 'authenticated' ? 'allow' : 'login';
}

export function getPublicOnlyRouteDecision(
  status: AuthStatus,
): RouteAccessDecision {
  if (status === 'loading' || status === 'error') return status;
  return status === 'authenticated' ? 'dashboard' : 'allow';
}

export function getAdminRouteDecision(
  status: AuthStatus,
  role: UserRole | null | undefined,
): RouteAccessDecision {
  const protectedDecision = getProtectedRouteDecision(status);

  if (protectedDecision !== 'allow') return protectedDecision;
  return role === 'ADMIN' ? 'allow' : 'dashboard';
}
