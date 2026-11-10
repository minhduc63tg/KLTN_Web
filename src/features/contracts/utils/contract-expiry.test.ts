import { describe, expect, it } from 'vitest';

import { getContractExpiryState } from './contract-expiry';

const now = new Date(2026, 10, 10, 9, 30);

describe('getContractExpiryState', () => {
  it('flags past expiry dates', () => {
    expect(getContractExpiryState('2026-11-09', 'ACTIVE', now)).toBe('expired');
  });

  it('flags dates within the next 30 days, including today', () => {
    expect(getContractExpiryState('2026-11-10', 'ACTIVE', now)).toBe('soon');
    expect(getContractExpiryState('2026-12-10', 'SIGNED', now)).toBe('soon');
  });

  it('ignores distant dates, missing dates and closed contracts', () => {
    expect(getContractExpiryState('2026-12-11', 'ACTIVE', now)).toBeNull();
    expect(getContractExpiryState(null, 'ACTIVE', now)).toBeNull();
    expect(getContractExpiryState('2025-01-01', 'CANCELLED', now)).toBeNull();
    expect(getContractExpiryState('not-a-date', 'ACTIVE', now)).toBeNull();
  });
});
