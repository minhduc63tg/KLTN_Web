import { describe, expect, it } from 'vitest';

import {
  formatOtpRemainingTime,
  getOtpRemainingSeconds,
  normalizeOtpInput,
} from './otp-expiry';

describe('OTP expiry presentation', () => {
  it('rounds partial seconds up and never returns a negative value', () => {
    const now = Date.parse('2026-09-07T00:00:00.000Z');
    expect(getOtpRemainingSeconds('2026-09-07T00:00:01.100Z', now)).toBe(2);
    expect(getOtpRemainingSeconds('2026-09-06T23:59:59.000Z', now)).toBe(0);
  });

  it('formats the countdown for screen and visual output', () => {
    expect(formatOtpRemainingTime(125)).toBe('2:05');
    expect(formatOtpRemainingTime(-1)).toBe('0:00');
  });

  it('accepts pasted OTP text as digits only and caps it at six digits', () => {
    expect(normalizeOtpInput(' 12-34 56 ')).toBe('123456');
    expect(normalizeOtpInput('123456789')).toBe('123456');
    expect(normalizeOtpInput('abc')).toBe('');
  });
});
