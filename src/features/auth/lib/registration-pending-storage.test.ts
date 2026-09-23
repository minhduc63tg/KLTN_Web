import { afterEach, describe, expect, it, vi } from 'vitest';

import { registrationPendingStorage } from './registration-pending-storage';

function useSessionStorage(initialValue: string | null = null) {
  let storedValue = initialValue;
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

describe('registrationPendingStorage', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('keeps an expired challenge so the user can request another OTP', () => {
    const sessionStorage = useSessionStorage();
    const pending = {
      email: 'user@example.com',
      expiresAt: '2020-01-01T00:00:00.000Z',
      resendAvailableAt: '2020-01-01T00:00:00.000Z',
    };

    registrationPendingStorage.write(pending);

    expect(registrationPendingStorage.read()).toEqual(pending);
    expect(sessionStorage.removeItem).not.toHaveBeenCalled();
  });

  it('supports a login redirect before a replacement OTP is issued', () => {
    useSessionStorage();
    const pending = {
      email: 'user@example.com',
      expiresAt: null,
      resendAvailableAt: null,
    };

    registrationPendingStorage.write(pending);

    expect(registrationPendingStorage.read()).toEqual(pending);
  });

  it('clears malformed persisted data', () => {
    const sessionStorage = useSessionStorage('{"email":"user@example.com"}');

    expect(registrationPendingStorage.read()).toBeNull();
    expect(sessionStorage.removeItem).toHaveBeenCalledOnce();
  });
});
