import { describe, expect, it } from 'vitest';

import { formatChainTimestamp } from './blockchain-timestamp';

describe('chain timestamp formatter', () => {
  it('formats Unix seconds returned as a bigint-safe string', () => {
    expect(formatChainTimestamp('1789142400')).not.toBe('—');
  });

  it('handles missing and malformed values without throwing', () => {
    expect(formatChainTimestamp(null)).toBe('Chưa ghi nhận');
    expect(formatChainTimestamp('-1')).toBe('—');
    expect(formatChainTimestamp('not-a-timestamp')).toBe('—');
    expect(formatChainTimestamp('9007199254740992')).toBe('—');
  });
});
