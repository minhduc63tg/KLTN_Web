import { describe, expect, it } from 'vitest';
import { signingDecisionSchema } from './lifecycle-schema';
describe('signing decision reason', () => {
  it.each(['', '   ', 'abcd', 'x'.repeat(1001)])(
    'rejects an invalid reason',
    (reason) => {
      expect(signingDecisionSchema.safeParse({ reason }).success).toBe(false);
    },
  );
  it('trims a valid reason before sending', () => {
    expect(
      signingDecisionSchema.parse({ reason: '  Không đồng ý điều khoản  ' })
        .reason,
    ).toBe('Không đồng ý điều khoản');
  });
});
