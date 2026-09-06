import { afterEach, describe, expect, it, vi } from 'vitest';

import type { TokenPair } from './token-storage';
import { tokenStorage } from './token-storage';

const validTokens: TokenPair = {
  accessToken: 'access-token',
  refreshToken: 'refresh-token',
  accessTokenExpiresAt: '2098-12-31T23:00:00.000Z',
  refreshTokenExpiresAt: '2099-01-01T00:00:00.000Z',
};

function useLocalStorage(initialValue?: string) {
  let storedValue = initialValue ?? null;
  const localStorage = {
    getItem: vi.fn(() => storedValue),
    setItem: vi.fn((_key: string, value: string) => {
      storedValue = value;
    }),
    removeItem: vi.fn(() => {
      storedValue = null;
    }),
  };
  vi.stubGlobal('window', { localStorage });
  return localStorage;
}

afterEach(() => vi.unstubAllGlobals());

describe('account token storage', () => {
  it('stores and restores a complete valid token pair', () => {
    const localStorage = useLocalStorage();

    tokenStorage.write(validTokens);

    expect(localStorage.setItem).toHaveBeenCalledOnce();
    expect(tokenStorage.read()).toEqual(validTokens);
  });

  it.each([
    { ...validTokens, accessToken: '' },
    { ...validTokens, refreshToken: '' },
    { ...validTokens, accessTokenExpiresAt: 'invalid' },
    { ...validTokens, refreshTokenExpiresAt: 'invalid' },
  ])('rejects malformed persisted credentials', (tokens) => {
    const localStorage = useLocalStorage(JSON.stringify(tokens));

    expect(tokenStorage.read()).toBeNull();
    expect(localStorage.removeItem).toHaveBeenCalledOnce();
  });

  it('clears an expired refresh token pair', () => {
    const localStorage = useLocalStorage(
      JSON.stringify({
        ...validTokens,
        refreshTokenExpiresAt: '2020-01-01T00:00:00.000Z',
      }),
    );

    expect(tokenStorage.read()).toBeNull();
    expect(localStorage.removeItem).toHaveBeenCalledOnce();
  });

  it('does not throw while reading or clearing blocked storage', () => {
    vi.stubGlobal('window', {
      localStorage: {
        getItem: vi.fn(() => {
          throw new Error('blocked');
        }),
        removeItem: vi.fn(() => {
          throw new Error('blocked');
        }),
      },
    });

    expect(tokenStorage.read()).toBeNull();
    expect(() => tokenStorage.clear()).not.toThrow();
  });
});
