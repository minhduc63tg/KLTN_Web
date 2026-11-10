import { describe, expect, it } from 'vitest';

import { signerStatuses } from '../types/signer';
import { getSignerStatusPresentation } from './signer-status';

describe('signer status presentation', () => {
  it('maps every backend signer status to a label and icon', () => {
    for (const status of signerStatuses) {
      const presentation = getSignerStatusPresentation(status);
      expect(presentation.label).not.toBe('');
      expect(presentation.icon).toBeTruthy();
    }
  });

  it('highlights a pending signature the user can act on', () => {
    const action = getSignerStatusPresentation('PENDING', {
      label: 'Đang chờ bạn ký',
      kind: 'action',
    });
    const locked = getSignerStatusPresentation('PENDING', {
      label: 'Chưa thể ký',
      kind: 'locked',
    });
    expect(action.label).toBe('Đang chờ bạn ký');
    expect(action.tone).toBe('primary');
    expect(locked.tone).toBe('neutral');
    expect(action.icon).not.toBe(locked.icon);
  });

  it('ignores pending overrides for other statuses', () => {
    expect(
      getSignerStatusPresentation('SIGNED', { label: 'x', kind: 'action' })
        .label,
    ).toBe('Đã ký');
  });

  it('separates expired from waiting', () => {
    expect(getSignerStatusPresentation('EXPIRED').tone).not.toBe(
      getSignerStatusPresentation('PENDING').tone,
    );
  });
});
