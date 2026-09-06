import { describe, expect, it } from 'vitest';

import {
  getAdminRouteDecision,
  getProtectedRouteDecision,
  getPublicOnlyRouteDecision,
} from './route-access';

describe('route access decisions', () => {
  it('preserves loading and recoverable session errors', () => {
    expect(getProtectedRouteDecision('loading')).toBe('loading');
    expect(getPublicOnlyRouteDecision('error')).toBe('error');
    expect(getAdminRouteDecision('error', 'ADMIN')).toBe('error');
  });

  it('redirects unauthenticated protected and admin routes to login', () => {
    expect(getProtectedRouteDecision('unauthenticated')).toBe('login');
    expect(getAdminRouteDecision('unauthenticated', null)).toBe('login');
  });

  it('only allows ADMIN accounts through the admin route', () => {
    expect(getAdminRouteDecision('authenticated', 'ADMIN')).toBe('allow');
    expect(getAdminRouteDecision('authenticated', 'USER')).toBe('dashboard');
    expect(getAdminRouteDecision('authenticated', null)).toBe('dashboard');
  });

  it('keeps authenticated accounts away from public-only routes', () => {
    expect(getPublicOnlyRouteDecision('authenticated')).toBe('dashboard');
    expect(getPublicOnlyRouteDecision('unauthenticated')).toBe('allow');
  });
});
