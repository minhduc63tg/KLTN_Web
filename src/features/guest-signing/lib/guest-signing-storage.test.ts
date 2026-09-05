import { afterEach, describe, expect, it, vi } from 'vitest';

import type { GuestSigningAuthorization } from '../types/guest-signing';
import { guestSigningStorage } from './guest-signing-storage';

const authorization: GuestSigningAuthorization = {
  guestSigningToken: 'scoped-token',
  expiresAt: '2099-01-01T00:00:00.000Z',
  signerId: 'signer-id',
  contractId: 'contract-id',
  appendixId: null,
};

function useSessionStorage(initialValue?: string) {
  let storedValue = initialValue ?? null;
  const sessionStorage = {
    getItem: vi.fn(() => storedValue),
    setItem: vi.fn((_key: string, value: string) => {
      storedValue = value;
    }),
    removeItem: vi.fn(() => {
      storedValue = null;
    }),
  };
  vi.stubGlobal('window', { sessionStorage });
  return sessionStorage;
}

afterEach(() => vi.unstubAllGlobals());

describe('guest signing storage', () => {
  it('stores and restores only the scoped authorization in session storage', () => {
    const sessionStorage = useSessionStorage();

    guestSigningStorage.write(authorization);

    expect(sessionStorage.setItem).toHaveBeenCalledOnce();
    expect(guestSigningStorage.read()).toEqual(authorization);
  });

  it('clears an expired scoped authorization', () => {
    const sessionStorage = useSessionStorage(
      JSON.stringify({
        ...authorization,
        expiresAt: '2020-01-01T00:00:00.000Z',
      }),
    );

    expect(guestSigningStorage.read()).toBeNull();
    expect(sessionStorage.removeItem).toHaveBeenCalledOnce();
  });

  it('does not fail the in-memory flow when session storage is unavailable', () => {
    vi.stubGlobal('window', {
      sessionStorage: {
        getItem: vi.fn(() => {
          throw new Error('blocked');
        }),
        setItem: vi.fn(() => {
          throw new Error('blocked');
        }),
        removeItem: vi.fn(() => {
          throw new Error('blocked');
        }),
      },
    });

    expect(() => guestSigningStorage.write(authorization)).not.toThrow();
    expect(guestSigningStorage.read()).toBeNull();
    expect(() => guestSigningStorage.clear()).not.toThrow();
  });
});
