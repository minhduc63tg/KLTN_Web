import { describe, expect, it } from 'vitest';

import { getContractNextStep } from './contract-next-step';

describe('contract next step presentation', () => {
  it('requires the first version before signer setup', () => {
    expect(getContractNextStep('DRAFT', 0).route).toBe('versions/new');
    expect(getContractNextStep('DRAFT', 1).route).toBe('signers');
  });

  it('surfaces signing progress after the workflow starts', () => {
    expect(getContractNextStep('PENDING_SIGNATURE', 1).route).toBe('signers');
    expect(getContractNextStep('PARTIALLY_SIGNED', 1).route).toBe('signers');
  });

  it('falls back to the immutable document history for completed states', () => {
    expect(getContractNextStep('SIGNED', 1).route).toBe('versions');
    expect(getContractNextStep('ARCHIVED', 1).route).toBe('versions');
  });
});
