import { describe, expect, it } from 'vitest';

import type {
  AppendixVerificationResponse,
  ContractVersionVerificationResponse,
} from '../types/blockchain';
import {
  getVerificationCheckItems,
  normalizeVerificationResult,
} from './verification-result';

const commonResponse = {
  verified: true,
  contractId: 'contract-id',
  anchorBatchId: 'anchor-id',
  fileHash: `0x${'a'.repeat(64)}`,
  uploadedFileHash: null,
  merkleRoot: `0x${'b'.repeat(64)}`,
  txHash: `0x${'c'.repeat(64)}`,
  chainBatchId: '1',
  chainTimestamp: '1789142400',
  executor: '0x0000000000000000000000000000000000000001',
};

describe('verification result adapter', () => {
  it('normalizes the contract-version-specific uploaded file check', () => {
    const response: ContractVersionVerificationResponse = {
      ...commonResponse,
      contractVersionId: 'version-id',
      checks: {
        uploadedFileMatchesVersion: null,
        fileHashMatchesAnchor: true,
        merkleProofValid: true,
        transactionConfirmed: true,
        onChainRootMatches: true,
      },
    };

    const result = normalizeVerificationResult(response);

    expect(result.targetType).toBe('CONTRACT_VERSION');
    expect(result.documentId).toBe('version-id');
    expect(result.checks.uploadedFileMatchesDocument).toBeNull();
    expect(getVerificationCheckItems(result)).toHaveLength(5);
  });

  it('preserves an appendix file mismatch as a valid response result', () => {
    const response: AppendixVerificationResponse = {
      ...commonResponse,
      verified: false,
      appendixId: 'appendix-id',
      uploadedFileHash: `0x${'d'.repeat(64)}`,
      checks: {
        uploadedFileMatchesAppendix: false,
        fileHashMatchesAnchor: true,
        merkleProofValid: false,
        transactionConfirmed: true,
        onChainRootMatches: true,
      },
    };

    const result = normalizeVerificationResult(response);

    expect(result.targetType).toBe('APPENDIX');
    expect(result.verified).toBe(false);
    expect(result.checks.uploadedFileMatchesDocument).toBe(false);
    expect(
      getVerificationCheckItems(result).find(
        ({ key }) => key === 'uploadedFileMatchesDocument',
      )?.value,
    ).toBe(false);
  });
});
