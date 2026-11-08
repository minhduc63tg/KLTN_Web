import { describe, expect, it } from 'vitest';

import { createPublicVerificationUrl } from './public-verification-url';
import {
  buildVerificationPath,
  extractVerificationCode,
} from './verification-code';

const code = 'Qk3_9mZx-A1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6Q7r';

describe('extractVerificationCode', () => {
  it('accepts a bare code and trims whitespace', () => {
    expect(extractVerificationCode(`  ${code}\n`)).toBe(code);
  });

  it('accepts a legacy hash-based code', () => {
    const legacy = `0x${'ab12'.repeat(16)}`;
    expect(extractVerificationCode(legacy)).toBe(legacy);
  });

  it('extracts the code from a whole verification link, with or without extras', () => {
    const link = createPublicVerificationUrl(code, 'https://app.example.com');
    expect(extractVerificationCode(link)).toBe(code);
    expect(extractVerificationCode(`${link}/`)).toBe(code);
    expect(extractVerificationCode(`${link}?utm=qr`)).toBe(code);
    expect(extractVerificationCode(`/verify/${code}`)).toBe(code);
  });

  it('rejects empty, too short and unrelated input', () => {
    expect(extractVerificationCode('')).toBeNull();
    expect(extractVerificationCode('   ')).toBeNull();
    expect(extractVerificationCode('abc')).toBeNull();
    expect(
      extractVerificationCode('https://example.com/other/page'),
    ).toBeNull();
    expect(extractVerificationCode('có dấu và khoảng trắng')).toBeNull();
  });

  it('never accepts an invitation link as a verification code', () => {
    expect(
      extractVerificationCode(
        `https://app.example.com/guest-signing#invitation=${code}`,
      ),
    ).toBeNull();
  });
});

describe('buildVerificationPath', () => {
  it('builds the public verification route for a code', () => {
    expect(buildVerificationPath(code)).toBe(`/verify/${code}`);
  });
});
