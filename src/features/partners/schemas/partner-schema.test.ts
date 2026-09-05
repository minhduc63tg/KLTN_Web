import { describe, expect, it } from 'vitest';

import { partnerSchema } from './partner-schema';

describe('partner schema', () => {
  it('accepts the required name with optional fields empty', () => {
    expect(
      partnerSchema.safeParse({
        name: 'Công ty Đối tác',
        email: '',
        phone: '',
        address: '',
      }).success,
    ).toBe(true);
  });

  it('accepts values that match the backend constraints', () => {
    expect(
      partnerSchema.safeParse({
        name: 'Công ty Đối tác',
        email: 'contact@example.com',
        phone: '+84901234567',
        address: 'Thành phố Hồ Chí Minh',
      }).success,
    ).toBe(true);
  });

  it('rejects invalid contact information', () => {
    expect(
      partnerSchema.safeParse({
        name: 'A',
        email: 'invalid',
        phone: '123',
        address: '',
      }).success,
    ).toBe(false);
  });
});
