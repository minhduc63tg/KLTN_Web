import { describe, expect, it } from 'vitest';

import { profileSchema } from './profile-schema';

describe('profile schema', () => {
  it('accepts an empty optional phone for accounts without a phone', () => {
    expect(
      profileSchema.safeParse({ fullName: 'Nguyễn Văn A', phone: '' }).success,
    ).toBe(true);
  });

  it('rejects an invalid phone', () => {
    expect(
      profileSchema.safeParse({ fullName: 'Nguyễn Văn A', phone: '123' })
        .success,
    ).toBe(false);
  });
});
