import { describe, expect, it } from 'vitest';
import type {
  AnchorBatchResponse,
  VerificationResult,
} from '../types/blockchain';
import { getAnchorActionState } from './anchor-action-state';

const anchor = {
  id: 'batch-id',
  status: 'CONFIRMED',
  isCurrentDeployment: true,
} as AnchorBatchResponse;
const missing = {
  anchorBatchId: anchor.id,
  blockchainStatus: 'TRANSACTION_NOT_FOUND',
} as VerificationResult;

describe('anchor action state', () => {
  it('allows anchoring on Amoy without deleting a confirmed local anchor', () => {
    expect(
      getAnchorActionState(
        { ...anchor, isCurrentDeployment: false },
        null,
        false,
      ),
    ).toMatchObject({
      isHistoricalDeployment: true,
      canRecoverMissingAnchor: false,
      disabledReason: undefined,
    });
  });
  it('blocks duplicate transactions for a confirmed current anchor', () => {
    expect(
      getAnchorActionState(anchor, null, false).disabledReason,
    ).toBeTruthy();
  });
  it('allows explicit recovery only when the missing result belongs to that exact anchor', () => {
    expect(
      getAnchorActionState(anchor, missing, false).canRecoverMissingAnchor,
    ).toBe(true);
    expect(
      getAnchorActionState(
        anchor,
        { ...missing, anchorBatchId: 'another-batch' },
        false,
      ).canRecoverMissingAnchor,
    ).toBe(false);
  });
  it('never unlocks recovery merely because a file failed verification', () => {
    expect(
      getAnchorActionState(
        anchor,
        { ...missing, blockchainStatus: 'VERIFIED' },
        false,
      ).canRecoverMissingAnchor,
    ).toBe(false);
  });
  it('blocks sending when anchor state could not be loaded', () => {
    expect(getAnchorActionState(null, null, true).disabledReason).toBeTruthy();
  });
  it('preserves signing policy restrictions when changing networks', () => {
    expect(
      getAnchorActionState(
        { ...anchor, isCurrentDeployment: false },
        null,
        false,
        'Chưa ký đủ',
      ).disabledReason,
    ).toBe('Chưa ký đủ');
  });
});
