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

  it('routes a signed contract to its exact frozen version', () => {
    expect(getContractNextStep('SIGNED', 2, 'version-id')).toMatchObject({
      route: 'versions/version-id',
      actionLabel: 'Mở phiên bản ký',
    });
    expect(getContractNextStep('ACTIVE', 2, 'version-id').route).toBe(
      'versions/version-id',
    );
  });

  it('falls back to the immutable document history without a frozen version', () => {
    expect(getContractNextStep('SIGNED', 1).route).toBe('versions');
    expect(getContractNextStep('ARCHIVED', 1).route).toBe('versions');
  });
  it('does not describe a request that expired while partially signed as fully signed', () => {
    const step = getContractNextStep('EXPIRED', 1, 'frozen-version', true);
    expect(step.title).toBe('Yêu cầu đã hết hạn khi chưa ký đủ');
    expect(step.actionLabel).not.toContain('Xác minh');
  });
});
